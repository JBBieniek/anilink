import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import { paginationSchema, activityFilterSchema } from "@anilink/shared/schemas";
import {
  calculateActivityXp,
  calculateTotalXp,
  calculateLevel,
  getLevelTitle,
  getXpForLevel,
  ACTIVITY_XP_MULTIPLIERS,
  LEVEL_THRESHOLDS,
} from "../lib/xp.js";
import { updateAttestationForActivity } from "../services/autoVerify.js";

// Helper to parse traits from JSON string
function parseTraits(traitsJson: string | null): string[] | undefined {
  if (!traitsJson) return undefined;
  try {
    return JSON.parse(traitsJson);
  } catch {
    return undefined;
  }
}

// Activity type labels for stats
const activityTypeLabels: Record<string, string> = {
  WALK: "Walk",
  FEED: "Feed",
  CLEAN: "Clean",
  GROOM: "Groom",
  PLAY: "Play",
  MEDICAL: "Medical",
  TRANSPORT: "Transport",
  TRAINING: "Training",
  PHOTO: "Photo",
  OTHER: "Other",
};

export async function activitiesRoutes(fastify: FastifyInstance) {
  // GET /api/activities - List activities with filters
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      volunteerId?: string;
      animalId?: string;
      shelterId?: string;
      activityType?: string;
      fromDate?: string;
      toDate?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const {
        page,
        pageSize,
        volunteerId,
        animalId,
        shelterId,
        activityType,
        fromDate,
        toDate,
      } = request.query;

      const pagination = paginationSchema.parse({ page, pageSize });

      const where: Record<string, unknown> = {};
      if (volunteerId) where.volunteerId = volunteerId;
      if (animalId) where.animalId = animalId;
      if (shelterId) where.shelterId = shelterId;
      if (activityType) where.activityType = activityType.toUpperCase();

      if (fromDate || toDate) {
        where.performedAt = {};
        if (fromDate) {
          (where.performedAt as Record<string, unknown>).gte = new Date(fromDate);
        }
        if (toDate) {
          (where.performedAt as Record<string, unknown>).lte = new Date(toDate);
        }
      }

      const [activities, total] = await Promise.all([
        prisma.activityHistory.findMany({
          where,
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          include: {
            volunteer: {
              include: {
                user: {
                  select: { id: true, name: true },
                },
              },
            },
            animal: {
              select: { id: true, name: true, species: true, imageUrl: true },
            },
            shelter: {
              select: { id: true, name: true, city: true },
            },
          },
          orderBy: { performedAt: "desc" },
        }),
        prisma.activityHistory.count({ where }),
      ]);

      const transformedActivities = activities.map((a) => ({
        id: a.id,
        volunteerId: a.volunteerId,
        animalId: a.animalId,
        shelterId: a.shelterId,
        errandId: a.errandId,
        activityType: a.activityType.toLowerCase(),
        durationMinutes: a.durationMinutes,
        notes: a.notes,
        performedAt: a.performedAt,
        createdAt: a.createdAt,
        volunteer: a.volunteer
          ? {
              id: a.volunteer.id,
              name: a.volunteer.user.name,
            }
          : undefined,
        animal: a.animal
          ? {
              id: a.animal.id,
              name: a.animal.name,
              species: a.animal.species.toLowerCase(),
              imageUrl: a.animal.imageUrl,
            }
          : undefined,
        shelter: a.shelter
          ? {
              id: a.shelter.id,
              name: a.shelter.name,
              city: a.shelter.city,
            }
          : undefined,
      }));

      return {
        success: true,
        data: transformedActivities,
        total,
        page: pagination.page,
        pageSize: pagination.pageSize,
        totalPages: Math.ceil(total / pagination.pageSize),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/activities/my-animals/:volunteerId - Get animals volunteer has worked with + their activity history
  fastify.get<{
    Params: { volunteerId: string };
  }>("/my-animals/:volunteerId", async (request, reply) => {
    try {
      const { volunteerId } = request.params;

      // Verify volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Find all errands for this volunteer with animals
      const errands = await prisma.errand.findMany({
        where: {
          volunteerId,
          animalId: { not: null },
        },
        select: {
          animalId: true,
          scheduledDate: true,
        },
        orderBy: { scheduledDate: "desc" },
      });

      // Group errands by animal
      const animalErrandMap = new Map<
        string,
        { count: number; lastDate: Date }
      >();

      for (const errand of errands) {
        if (!errand.animalId) continue;
        const existing = animalErrandMap.get(errand.animalId);
        if (existing) {
          existing.count++;
          if (errand.scheduledDate > existing.lastDate) {
            existing.lastDate = errand.scheduledDate;
          }
        } else {
          animalErrandMap.set(errand.animalId, {
            count: 1,
            lastDate: errand.scheduledDate,
          });
        }
      }

      const animalIds = Array.from(animalErrandMap.keys());

      if (animalIds.length === 0) {
        return {
          success: true,
          data: [],
        };
      }

      // Fetch animals with their details
      const animals = await prisma.animal.findMany({
        where: { id: { in: animalIds } },
        include: {
          shelter: {
            select: { id: true, name: true, city: true },
          },
        },
      });

      // Fetch recent activities and total count for each animal
      const animalsWithActivities = await Promise.all(
        animals.map(async (animal) => {
          const [recentActivities, totalActivities] = await Promise.all([
            prisma.activityHistory.findMany({
              where: { animalId: animal.id },
              take: 5,
              orderBy: { performedAt: "desc" },
              include: {
                volunteer: {
                  include: {
                    user: {
                      select: { id: true, name: true },
                    },
                  },
                },
              },
            }),
            prisma.activityHistory.count({
              where: { animalId: animal.id },
            }),
          ]);

          const errandInfo = animalErrandMap.get(animal.id)!;

          return {
            id: animal.id,
            name: animal.name,
            species: animal.species.toLowerCase(),
            breed: animal.breed,
            imageUrl: animal.imageUrl,
            status: animal.status.toLowerCase(),
            traits: parseTraits(animal.traits),
            shelter: animal.shelter,
            myErrandCount: errandInfo.count,
            lastErrandDate: errandInfo.lastDate.toISOString(),
            recentActivities: recentActivities.map((a) => ({
              id: a.id,
              activityType: a.activityType.toLowerCase(),
              durationMinutes: a.durationMinutes,
              notes: a.notes,
              performedAt: a.performedAt,
              volunteer: {
                id: a.volunteer.id,
                name: a.volunteer.user.name,
              },
            })),
            totalActivities,
          };
        })
      );

      // Sort by last errand date (most recent first)
      animalsWithActivities.sort(
        (a, b) =>
          new Date(b.lastErrandDate).getTime() -
          new Date(a.lastErrandDate).getTime()
      );

      return {
        success: true,
        data: animalsWithActivities,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/activities/animal/:animalId - Get full activity history for an animal
  fastify.get<{
    Params: { animalId: string };
    Querystring: { page?: string; pageSize?: string };
  }>("/animal/:animalId", async (request, reply) => {
    try {
      const { animalId } = request.params;
      const { page, pageSize } = request.query;

      const pagination = paginationSchema.parse({ page, pageSize });

      // Verify animal exists
      const animal = await prisma.animal.findUnique({
        where: { id: animalId },
        include: {
          shelter: {
            select: { id: true, name: true, city: true },
          },
        },
      });

      if (!animal) {
        reply.status(404);
        return { success: false, error: "Animal not found" };
      }

      const [activities, total] = await Promise.all([
        prisma.activityHistory.findMany({
          where: { animalId },
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          orderBy: { performedAt: "desc" },
          include: {
            volunteer: {
              include: {
                user: {
                  select: { id: true, name: true },
                },
              },
            },
          },
        }),
        prisma.activityHistory.count({ where: { animalId } }),
      ]);

      return {
        success: true,
        data: {
          animal: {
            id: animal.id,
            name: animal.name,
            species: animal.species.toLowerCase(),
            breed: animal.breed,
            age: animal.age,
            imageUrl: animal.imageUrl,
            status: animal.status.toLowerCase(),
            traits: parseTraits(animal.traits),
            shelter: animal.shelter,
          },
          activities: activities.map((a) => ({
            id: a.id,
            activityType: a.activityType.toLowerCase(),
            durationMinutes: a.durationMinutes,
            notes: a.notes,
            performedAt: a.performedAt,
            volunteer: {
              id: a.volunteer.id,
              name: a.volunteer.user.name,
            },
          })),
          total,
          page: pagination.page,
          pageSize: pagination.pageSize,
          totalPages: Math.ceil(total / pagination.pageSize),
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/activities/volunteer/:volunteerId/history - Volunteer's cumulative activity history with filters and stats
  fastify.get<{
    Params: { volunteerId: string };
    Querystring: {
      page?: string;
      pageSize?: string;
      activityType?: string;
      shelterId?: string;
      animalId?: string;
    };
  }>("/volunteer/:volunteerId/history", async (request, reply) => {
    try {
      const { volunteerId } = request.params;
      const { page, pageSize, activityType, shelterId, animalId } = request.query;

      const pagination = paginationSchema.parse({ page, pageSize });

      // Verify volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Build filter conditions
      const where: Record<string, unknown> = { volunteerId };
      if (activityType) where.activityType = activityType.toUpperCase();
      if (shelterId) where.shelterId = shelterId;
      if (animalId) where.animalId = animalId;

      // Fetch activities with pagination
      const [activities, total] = await Promise.all([
        prisma.activityHistory.findMany({
          where,
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          include: {
            animal: {
              select: { id: true, name: true, species: true, breed: true, imageUrl: true },
            },
            shelter: {
              select: { id: true, name: true, city: true, country: true },
            },
          },
          orderBy: { performedAt: "desc" },
        }),
        prisma.activityHistory.count({ where }),
      ]);

      // Get all activities for this volunteer to calculate stats and filter options
      const allActivities = await prisma.activityHistory.findMany({
        where: { volunteerId },
        select: {
          id: true,
          activityType: true,
          durationMinutes: true,
          performedAt: true,
          shelterId: true,
          animalId: true,
          errandId: true,
          animal: {
            select: { id: true, name: true, species: true },
          },
          shelter: {
            select: { id: true, name: true },
          },
        },
      });

      // Get completed paid errands for income calculation
      const completedPaidErrands = await prisma.errand.findMany({
        where: {
          volunteerId,
          status: "COMPLETED",
          isPaid: true,
          hourlyRate: { not: null },
        },
        select: {
          id: true,
          scheduledDate: true,
          startTime: true,
          endTime: true,
          hourlyRate: true,
          completedAt: true,
        },
      });

      // Calculate stats
      const totalActivities = allActivities.length;
      const totalMinutes = allActivities.reduce((sum, a) => sum + a.durationMinutes, 0);

      // Calculate XP using the xp module
      const totalXp = calculateTotalXp(allActivities);
      const levelInfo = calculateLevel(totalXp);
      const levelTitle = getLevelTitle(levelInfo.level);

      // Count by activity type
      const byType: Record<string, number> = {};
      // Minutes by activity type (for chart)
      const minutesByType: Record<string, number> = {};
      for (const a of allActivities) {
        const type = a.activityType;
        byType[type] = (byType[type] || 0) + 1;
        minutesByType[type] = (minutesByType[type] || 0) + a.durationMinutes;
      }

      // Calculate weekly hours for the last 12 weeks
      const getWeekStart = (date: Date): string => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday as start of week
        const weekStart = new Date(d.setDate(diff));
        weekStart.setHours(0, 0, 0, 0);
        return weekStart.toISOString().split('T')[0];
      };

      // Calculate paid hours from paid errands (using errand duration)
      const calculateErrandDurationMinutes = (startTime: string, endTime: string): number => {
        const [startH, startM] = startTime.split(':').map(Number);
        const [endH, endM] = endTime.split(':').map(Number);
        return (endH * 60 + endM) - (startH * 60 + startM);
      };

      // Calculate weekly paid minutes from completed paid errands
      const weeklyPaidMinutes: Record<string, number> = {};
      for (const errand of completedPaidErrands) {
        const date = errand.completedAt || errand.scheduledDate;
        const weekStart = getWeekStart(date);
        const duration = calculateErrandDurationMinutes(errand.startTime, errand.endTime);
        weeklyPaidMinutes[weekStart] = (weeklyPaidMinutes[weekStart] || 0) + duration;
      }

      // Calculate weekly unpaid minutes from activities (excluding time already counted as paid)
      const weeklyUnpaidMinutes: Record<string, number> = {};
      for (const a of allActivities) {
        const weekStart = getWeekStart(a.performedAt);
        weeklyUnpaidMinutes[weekStart] = (weeklyUnpaidMinutes[weekStart] || 0) + a.durationMinutes;
      }

      // Get last 12 weeks including current week
      const today = new Date();
      const weeklyHours: Array<{
        week: string;
        weekLabel: string;
        hours: number;
        minutes: number;
        paidHours: number;
        paidMinutes: number;
        unpaidHours: number;
        unpaidMinutes: number;
      }> = [];
      for (let i = 11; i >= 0; i--) {
        const weekDate = new Date(today);
        weekDate.setDate(weekDate.getDate() - (i * 7));
        const weekStart = getWeekStart(weekDate);
        const paidMinutes = weeklyPaidMinutes[weekStart] || 0;
        const unpaidMinutes = weeklyUnpaidMinutes[weekStart] || 0;
        const totalMinutes = paidMinutes + unpaidMinutes;

        // Create a readable week label (e.g., "Jan 6")
        const weekStartDate = new Date(weekStart);
        const weekLabel = weekStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        weeklyHours.push({
          week: weekStart,
          weekLabel,
          hours: Math.round(totalMinutes / 60 * 10) / 10,
          minutes: totalMinutes,
          paidHours: Math.round(paidMinutes / 60 * 10) / 10,
          paidMinutes,
          unpaidHours: Math.round(unpaidMinutes / 60 * 10) / 10,
          unpaidMinutes,
        });
      }

      // Calculate income from paid errands
      const getMonthStart = (date: Date): string => {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
      };

      // Calculate monthly hours (paid and unpaid) for last 12 months
      const monthlyPaidMinutes: Record<string, number> = {};
      const monthlyUnpaidMinutes: Record<string, number> = {};

      for (const errand of completedPaidErrands) {
        const date = errand.completedAt || errand.scheduledDate;
        const monthStart = getMonthStart(date);
        const duration = calculateErrandDurationMinutes(errand.startTime, errand.endTime);
        monthlyPaidMinutes[monthStart] = (monthlyPaidMinutes[monthStart] || 0) + duration;
      }

      for (const a of allActivities) {
        const monthStart = getMonthStart(a.performedAt);
        monthlyUnpaidMinutes[monthStart] = (monthlyUnpaidMinutes[monthStart] || 0) + a.durationMinutes;
      }

      const monthlyHours: Array<{
        month: string;
        monthLabel: string;
        hours: number;
        minutes: number;
        paidHours: number;
        paidMinutes: number;
        unpaidHours: number;
        unpaidMinutes: number;
      }> = [];

      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(today);
        monthDate.setMonth(monthDate.getMonth() - i);
        const monthStart = getMonthStart(monthDate);
        const paidMinutes = monthlyPaidMinutes[monthStart] || 0;
        const unpaidMinutes = monthlyUnpaidMinutes[monthStart] || 0;
        const totalMonthMinutes = paidMinutes + unpaidMinutes;

        const monthStartDate = new Date(monthStart);
        const monthLabel = monthStartDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

        monthlyHours.push({
          month: monthStart,
          monthLabel,
          hours: Math.round(totalMonthMinutes / 60 * 10) / 10,
          minutes: totalMonthMinutes,
          paidHours: Math.round(paidMinutes / 60 * 10) / 10,
          paidMinutes,
          unpaidHours: Math.round(unpaidMinutes / 60 * 10) / 10,
          unpaidMinutes,
        });
      }

      // Calculate total income
      let totalIncome = 0;
      const weeklyIncome: Record<string, number> = {};
      const monthlyIncome: Record<string, number> = {};

      for (const errand of completedPaidErrands) {
        if (!errand.hourlyRate) continue;
        const durationMinutes = calculateErrandDurationMinutes(errand.startTime, errand.endTime);
        const income = (durationMinutes / 60) * errand.hourlyRate;
        totalIncome += income;

        // Use completedAt date if available, otherwise scheduledDate
        const date = errand.completedAt || errand.scheduledDate;
        const weekStart = getWeekStart(date);
        const monthStart = getMonthStart(date);

        weeklyIncome[weekStart] = (weeklyIncome[weekStart] || 0) + income;
        monthlyIncome[monthStart] = (monthlyIncome[monthStart] || 0) + income;
      }

      // Get last 12 weeks of income data
      const incomeByWeek: Array<{ week: string; weekLabel: string; income: number }> = [];
      for (let i = 11; i >= 0; i--) {
        const weekDate = new Date(today);
        weekDate.setDate(weekDate.getDate() - (i * 7));
        const weekStart = getWeekStart(weekDate);
        const income = weeklyIncome[weekStart] || 0;

        const weekStartDate = new Date(weekStart);
        const weekLabel = weekStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        incomeByWeek.push({
          week: weekStart,
          weekLabel,
          income: Math.round(income * 100) / 100,
        });
      }

      // Get last 12 months of income data
      const incomeByMonth: Array<{ month: string; monthLabel: string; income: number }> = [];
      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(today);
        monthDate.setMonth(monthDate.getMonth() - i);
        const monthStart = getMonthStart(monthDate);
        const income = monthlyIncome[monthStart] || 0;

        const monthStartDate = new Date(monthStart);
        const monthLabel = monthStartDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

        incomeByMonth.push({
          month: monthStart,
          monthLabel,
          income: Math.round(income * 100) / 100,
        });
      }

      // Get unique shelters and animals for filter options
      const shelterMap = new Map<string, { id: string; name: string; count: number }>();
      const animalMap = new Map<string, { id: string; name: string; species: string; count: number }>();

      for (const a of allActivities) {
        if (a.shelter) {
          const existing = shelterMap.get(a.shelter.id);
          if (existing) {
            existing.count++;
          } else {
            shelterMap.set(a.shelter.id, { id: a.shelter.id, name: a.shelter.name, count: 1 });
          }
        }
        if (a.animal) {
          const existing = animalMap.get(a.animal.id);
          if (existing) {
            existing.count++;
          } else {
            animalMap.set(a.animal.id, {
              id: a.animal.id,
              name: a.animal.name,
              species: a.animal.species.toLowerCase(),
              count: 1,
            });
          }
        }
      }

      // Sort filter options by count (most frequent first)
      const shelterOptions = Array.from(shelterMap.values()).sort((a, b) => b.count - a.count);
      const animalOptions = Array.from(animalMap.values()).sort((a, b) => b.count - a.count);

      // Activity type options
      const activityTypeOptions = Object.entries(byType)
        .map(([type, count]) => ({
          value: type.toLowerCase(),
          label: activityTypeLabels[type] || type,
          count,
        }))
        .sort((a, b) => b.count - a.count);

      return {
        success: true,
        data: {
          volunteer: {
            id: volunteer.id,
            name: volunteer.user.name,
          },
          activities: activities.map((a) => ({
            id: a.id,
            activityType: a.activityType.toLowerCase(),
            durationMinutes: a.durationMinutes,
            notes: a.notes,
            performedAt: a.performedAt,
            rating: a.rating,
            feedback: a.feedback,
            ratedAt: a.ratedAt,
            animal: a.animal
              ? {
                  id: a.animal.id,
                  name: a.animal.name,
                  species: a.animal.species.toLowerCase(),
                  breed: a.animal.breed,
                  imageUrl: a.animal.imageUrl,
                }
              : null,
            shelter: a.shelter
              ? {
                  id: a.shelter.id,
                  name: a.shelter.name,
                  city: a.shelter.city,
                  country: a.shelter.country,
                }
              : null,
          })),
          stats: {
            totalActivities,
            totalMinutes,
            totalHours: Math.round(totalMinutes / 60 * 10) / 10,
            byType: Object.entries(byType).map(([type, count]) => ({
              type: type.toLowerCase(),
              label: activityTypeLabels[type] || type,
              count,
              minutes: minutesByType[type] || 0,
              hours: Math.round((minutesByType[type] || 0) / 60 * 10) / 10,
            })).sort((a, b) => b.count - a.count),
            uniqueAnimals: animalMap.size,
            uniqueShelters: shelterMap.size,
            weeklyHours,
            monthlyHours,
            totalIncome: Math.round(totalIncome * 100) / 100,
            incomeByWeek,
            incomeByMonth,
            xp: {
              total: totalXp,
              level: levelInfo.level,
              title: levelTitle,
              currentLevelXp: getXpForLevel(levelInfo.level),
              xpInCurrentLevel: levelInfo.currentLevelXp,
              xpRequiredForNextLevel: levelInfo.nextLevelXp,
              nextLevelXp: getXpForLevel(levelInfo.level + 1),
              progress: levelInfo.progressPercent,
            },
          },
          filterOptions: {
            activityTypes: activityTypeOptions,
            shelters: shelterOptions,
            animals: animalOptions,
          },
          pagination: {
            total,
            page: pagination.page,
            pageSize: pagination.pageSize,
            totalPages: Math.ceil(total / pagination.pageSize),
          },
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/activities - Create a new activity
  fastify.post<{
    Body: {
      volunteerId: string;
      shelterId: string;
      animalId?: string;
      errandId?: string;
      activityType: string;
      durationMinutes: number;
      notes?: string;
      performedAt?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const {
        volunteerId,
        shelterId,
        animalId,
        errandId,
        activityType,
        durationMinutes,
        notes,
        performedAt,
      } = request.body;

      // Validate volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Validate shelter exists
      const shelter = await prisma.shelter.findUnique({
        where: { id: shelterId },
      });

      if (!shelter) {
        reply.status(404);
        return { success: false, error: "Shelter not found" };
      }

      // Validate animal if provided
      if (animalId) {
        const animal = await prisma.animal.findUnique({
          where: { id: animalId },
        });

        if (!animal) {
          reply.status(404);
          return { success: false, error: "Animal not found" };
        }
      }

      // Validate errand if provided
      if (errandId) {
        const errand = await prisma.errand.findUnique({
          where: { id: errandId },
        });

        if (!errand) {
          reply.status(404);
          return { success: false, error: "Errand not found" };
        }
      }

      // Validate activity type
      const validActivityTypes = [
        "WALK",
        "FEED",
        "CLEAN",
        "GROOM",
        "PLAY",
        "MEDICAL",
        "TRANSPORT",
        "TRAINING",
        "PHOTO",
        "OTHER",
      ];
      const normalizedActivityType = activityType.toUpperCase();
      if (!validActivityTypes.includes(normalizedActivityType)) {
        reply.status(400);
        return {
          success: false,
          error: `Invalid activity type. Must be one of: ${validActivityTypes.join(", ")}`,
        };
      }

      // Validate duration
      if (durationMinutes <= 0) {
        reply.status(400);
        return { success: false, error: "Duration must be greater than 0" };
      }

      // Create the activity
      const activity = await prisma.activityHistory.create({
        data: {
          volunteerId,
          shelterId,
          animalId: animalId || null,
          errandId: errandId || null,
          activityType: normalizedActivityType,
          durationMinutes,
          notes: notes || null,
          performedAt: performedAt ? new Date(performedAt) : new Date(),
        },
        include: {
          volunteer: {
            include: {
              user: {
                select: { id: true, name: true },
              },
            },
          },
          animal: {
            select: { id: true, name: true, species: true, imageUrl: true },
          },
          shelter: {
            select: { id: true, name: true, city: true },
          },
        },
      });

      // Update skill attestation and check for auto-verification
      const attestationUpdate = await updateAttestationForActivity(
        volunteerId,
        normalizedActivityType
      );

      let message = "Activity created successfully";
      if (attestationUpdate?.autoVerified) {
        message += `. Congratulations! You've earned the "${attestationUpdate.skill.replace(/_/g, " ")}" skill!`;
      }

      reply.status(201);
      return {
        success: true,
        data: {
          id: activity.id,
          volunteerId: activity.volunteerId,
          animalId: activity.animalId,
          shelterId: activity.shelterId,
          errandId: activity.errandId,
          activityType: activity.activityType.toLowerCase(),
          durationMinutes: activity.durationMinutes,
          notes: activity.notes,
          performedAt: activity.performedAt,
          createdAt: activity.createdAt,
          volunteer: activity.volunteer
            ? {
                id: activity.volunteer.id,
                name: activity.volunteer.user.name,
              }
            : undefined,
          animal: activity.animal
            ? {
                id: activity.animal.id,
                name: activity.animal.name,
                species: activity.animal.species.toLowerCase(),
                imageUrl: activity.animal.imageUrl,
              }
            : undefined,
          shelter: activity.shelter
            ? {
                id: activity.shelter.id,
                name: activity.shelter.name,
                city: activity.shelter.city,
              }
            : undefined,
        },
        message,
        skillProgress: attestationUpdate
          ? {
              skill: attestationUpdate.skill,
              activityCount: attestationUpdate.activityCount,
              autoVerified: attestationUpdate.autoVerified,
            }
          : null,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default activitiesRoutes;
