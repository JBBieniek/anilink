import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import { errandFilterSchema, createErrandSchema, claimErrandSchema } from "@anilink/shared/schemas";
import type { ApiResponse, PaginatedResponse, Errand } from "@anilink/shared";
import { calculateTotalXp, calculateLevel, getLevelTitle } from "../lib/xp.js";
import { checkVolunteerSkills, updateAttestationForActivity } from "../services/autoVerify.js";
import { checkOverlapWithMultiple, formatTimeSlot, type ErrandTimeSlot } from "@anilink/shared";

// Helper to parse JSON array from string
function parseJsonArray(json: string | null): string[] {
  if (!json) return [];
  try {
    return JSON.parse(json);
  } catch {
    return [];
  }
}

/**
 * Validate if a volunteer can claim an errand based on animal requirements
 */
async function validateVolunteerEligibility(
  volunteerId: string,
  animal: { minLevel: number | null; requiredSkills: string | null } | null
): Promise<{ eligible: boolean; reason?: string; volunteerLevel?: number }> {
  // No animal or no requirements = eligible
  if (!animal) {
    return { eligible: true };
  }

  const minLevel = animal.minLevel || 0;
  const requiredSkills = parseJsonArray(animal.requiredSkills);

  // Get volunteer's activities to calculate XP
  const activities = await prisma.activityHistory.findMany({
    where: { volunteerId },
    select: {
      durationMinutes: true,
      activityType: true,
    },
  });

  const totalXp = calculateTotalXp(activities);
  const levelInfo = calculateLevel(totalXp);

  // Check level requirement
  if (levelInfo.level < minLevel) {
    return {
      eligible: false,
      reason: `This animal requires volunteer level ${minLevel} or higher. You are level ${levelInfo.level}.`,
      volunteerLevel: levelInfo.level,
    };
  }

  // Check skill requirements
  if (requiredSkills.length > 0) {
    const skillCheck = await checkVolunteerSkills(volunteerId, requiredSkills);
    if (!skillCheck.eligible) {
      const missingList = skillCheck.missingSkills.join(", ").replace(/_/g, " ");
      return {
        eligible: false,
        reason: `This animal requires verified skills: ${missingList}`,
        volunteerLevel: levelInfo.level,
      };
    }
  }

  return { eligible: true, volunteerLevel: levelInfo.level };
}

// Extended errand type with relations
interface ErrandWithRelations extends Errand {
  volunteer?: {
    id: string;
    user?: {
      id: string;
      name: string;
      email: string;
    };
  };
  animal?: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  };
  offer?: {
    id: string;
    type: string;
    name: string;
    description?: string | null;
    estimatedMinutes?: number | null;
  };
  shelter?: {
    id: string;
    name: string;
  };
}

export async function errandsRoutes(fastify: FastifyInstance) {
  // GET /api/errands - List errands with filters
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      shelterId?: string;
      animalId?: string;
      volunteerId?: string;
      status?: string;
      offerType?: string;
      fromDate?: string;
      toDate?: string;
      available?: string;
      history?: string;
      includeShelterwideForAnimal?: string;
      upcoming?: string;
      past?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const queryParams = request.query;
      const validation = errandFilterSchema.safeParse({
        page: queryParams.page,
        pageSize: queryParams.pageSize,
        shelterId: queryParams.shelterId,
        animalId: queryParams.animalId,
        volunteerId: queryParams.volunteerId,
        status: queryParams.status,
        offerType: queryParams.offerType,
        fromDate: queryParams.fromDate,
        toDate: queryParams.toDate,
      });

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid query parameters",
        };
      }

      const { page, pageSize, shelterId, animalId, volunteerId, status, offerType, fromDate, toDate } = validation.data;

      // Parse special filters
      const available = queryParams.available === "true";
      const history = queryParams.history === "true";
      const includeShelterwideForAnimal = queryParams.includeShelterwideForAnimal === "true";
      const upcoming = queryParams.upcoming === "true";
      const past = queryParams.past === "true";

      const where: Record<string, unknown> = {};
      if (shelterId) where.shelterId = shelterId;

      // Handle animalId with optional shelter-wide inclusion
      if (animalId) {
        if (includeShelterwideForAnimal && shelterId) {
          // Include both animal-specific AND shelter-wide errands (animalId = null)
          where.OR = [
            { animalId: animalId },
            { animalId: null, shelterId: shelterId },
          ];
        } else {
          where.animalId = animalId;
        }
      }

      if (volunteerId) where.volunteerId = volunteerId;
      if (status) where.status = status.toUpperCase();
      if (offerType) {
        where.offer = { type: offerType.toUpperCase() };
      }
      if (fromDate || toDate) {
        where.scheduledDate = {};
        if (fromDate) (where.scheduledDate as Record<string, Date>).gte = fromDate;
        if (toDate) (where.scheduledDate as Record<string, Date>).lte = toDate;
      }

      // Upcoming filter: SCHEDULED errands with date >= today
      if (upcoming) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        where.status = "SCHEDULED";
        where.scheduledDate = { ...(where.scheduledDate as Record<string, Date> || {}), gte: today };
      }

      // Past filter: completed/cancelled OR scheduled with date < today
      if (past) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        where.OR = [
          ...(where.OR as Array<Record<string, unknown>> || []),
          { status: { in: ["COMPLETED", "CANCELLED", "NO_SHOW"] } },
          { status: "SCHEDULED", scheduledDate: { lt: today } },
        ];
        // Remove any top-level status filter since we're using OR
        delete where.status;
      }

      // Available filter: unclaimed errands with scheduled status
      if (available) {
        where.volunteerId = null;
        where.status = "SCHEDULED";
      }

      // History filter: completed or cancelled errands (legacy)
      if (history) {
        where.status = { in: ["COMPLETED", "CANCELLED", "NO_SHOW"] };
      }

      const [errands, total] = await Promise.all([
        prisma.errand.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: {
            volunteer: {
              select: {
                id: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
            animal: {
              select: {
                id: true,
                name: true,
                species: true,
                imageUrl: true,
              },
            },
            offer: {
              select: {
                id: true,
                type: true,
                name: true,
                description: true,
                estimatedMinutes: true,
              },
            },
            shelter: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: [
            { scheduledDate: "asc" },
            { startTime: "asc" },
          ],
        }),
        prisma.errand.count({ where }),
      ]);

      // Transform to match API types (lowercase enums)
      const transformedErrands = errands.map((e) => ({
        ...e,
        status: e.status.toLowerCase(),
        recurrenceType: e.recurrenceType.toLowerCase(),
        animal: e.animal
          ? {
              ...e.animal,
              species: e.animal.species.toLowerCase(),
            }
          : null,
        offer: e.offer
          ? {
              ...e.offer,
              type: e.offer.type.toLowerCase(),
            }
          : null,
      }));

      const response: PaginatedResponse<ErrandWithRelations> = {
        success: true,
        data: transformedErrands as ErrandWithRelations[],
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/errands/:id - Get single errand with relations
  fastify.get<{
    Params: { id: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;

      const errand = await prisma.errand.findUnique({
        where: { id },
        include: {
          volunteer: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          animal: {
            select: {
              id: true,
              name: true,
              species: true,
              imageUrl: true,
            },
          },
          offer: {
            select: {
              id: true,
              type: true,
              name: true,
              description: true,
              estimatedMinutes: true,
              requirements: true,
            },
          },
          shelter: {
            select: {
              id: true,
              name: true,
              city: true,
              country: true,
            },
          },
        },
      });

      if (!errand) {
        reply.status(404);
        return { success: false, error: "Errand not found" };
      }

      const transformedErrand = {
        ...errand,
        status: errand.status.toLowerCase(),
        recurrenceType: errand.recurrenceType.toLowerCase(),
        animal: errand.animal
          ? {
              ...errand.animal,
              species: errand.animal.species.toLowerCase(),
            }
          : null,
        offer: errand.offer
          ? {
              ...errand.offer,
              type: errand.offer.type.toLowerCase(),
            }
          : null,
      };

      const response: ApiResponse<ErrandWithRelations> = {
        success: true,
        data: transformedErrand as ErrandWithRelations,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/errands/:id/claim - Volunteer claims an errand
  fastify.post<{
    Params: { id: string };
    Body: { volunteerId: string };
  }>("/:id/claim", async (request, reply) => {
    try {
      const { id } = request.params;
      const { volunteerId } = request.body;

      if (!volunteerId) {
        reply.status(400);
        return { success: false, error: "volunteerId is required" };
      }

      // Use transaction to prevent race conditions when claiming errands
      const result = await prisma.$transaction(async (tx) => {
        // Check if errand exists and is available (scheduled status, no volunteer assigned)
        const errand = await tx.errand.findUnique({
          where: { id },
          include: {
            offer: { select: { maxVolunteers: true } },
            animal: { select: { id: true, minLevel: true, requiredSkills: true } },
          },
        });

        if (!errand) {
          throw new Error("Errand not found");
        }

        if (errand.status !== "SCHEDULED") {
          throw new Error("Errand is not available for claiming");
        }

        if (errand.volunteerId) {
          throw new Error("Errand has already been claimed");
        }

        // Check if volunteer exists
        const volunteer = await tx.volunteer.findUnique({
          where: { id: volunteerId },
        });

        if (!volunteer) {
          throw new Error("Volunteer not found");
        }

        // Validate volunteer eligibility based on animal requirements
        const eligibility = await validateVolunteerEligibility(volunteerId, errand.animal);
        if (!eligibility.eligible) {
          const error: { message: string; volunteerLevel?: number } = {
            message: eligibility.reason || "Not eligible to claim this errand",
          };
          if (eligibility.volunteerLevel) {
            error.volunteerLevel = eligibility.volunteerLevel;
          }
          throw error;
        }

        // Check for time overlaps with volunteer's existing errands
        const volunteerErrands = await tx.errand.findMany({
          where: {
            volunteerId,
            status: {
              in: ["SCHEDULED", "IN_PROGRESS"],
            },
          },
          select: {
            id: true,
            scheduledDate: true,
            startTime: true,
            endTime: true,
          },
        });

        const newErrandSlot: ErrandTimeSlot = {
          date: errand.scheduledDate,
          startTime: errand.startTime,
          endTime: errand.endTime,
        };

        const existingSlots: ErrandTimeSlot[] = volunteerErrands.map((e) => ({
          date: e.scheduledDate,
          startTime: e.startTime,
          endTime: e.endTime,
        }));

        const overlapCheck = checkOverlapWithMultiple(newErrandSlot, existingSlots);
        if (overlapCheck.hasOverlap) {
          throw new Error(
            `This errand overlaps with another errand you have scheduled. Conflicting time: ${
              overlapCheck.conflictingSlot ? formatTimeSlot(overlapCheck.conflictingSlot) : "unknown"
            }`
          );
        }

        // Update the errand with the volunteer - use WHERE clause to ensure it's still unclaimed
        const updatedErrand = await tx.errand.updateMany({
          where: {
            id,
            volunteerId: null, // Only update if still unclaimed
            status: "SCHEDULED",
          },
          data: { volunteerId },
        });

        if (updatedErrand.count === 0) {
          throw new Error("Errand was claimed by another volunteer");
        }

        // Return the updated errand with relations
        return await tx.errand.findUnique({
          where: { id },
          include: {
            volunteer: {
              select: {
                id: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
            animal: {
              select: {
                id: true,
                name: true,
                species: true,
              },
            },
            offer: {
              select: {
                id: true,
                type: true,
                name: true,
              },
            },
          },
        });
      });

      if (!result) {
        reply.status(500);
        return { success: false, error: "Failed to claim errand" };
      }

      const transformedErrand = {
        ...result,
        status: result.status.toLowerCase(),
        recurrenceType: result.recurrenceType.toLowerCase(),
        animal: result.animal
          ? {
              ...result.animal,
              species: result.animal.species.toLowerCase(),
            }
          : null,
        offer: result.offer
          ? {
              ...result.offer,
              type: result.offer.type.toLowerCase(),
            }
          : null,
      };

      const response: ApiResponse<ErrandWithRelations> = {
        success: true,
        data: transformedErrand as ErrandWithRelations,
        message: "Errand claimed successfully",
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/errands - Create a new errand (admin use)
  fastify.post<{
    Body: {
      shelterId: string;
      offerId: string;
      animalId?: string;
      volunteerId?: string;
      isPaid?: boolean;
      hourlyRate?: number;
      recurrenceType?: string;
      scheduledDate: string;
      startTime: string;
      endTime: string;
      recurrenceEndDate?: string;
      notes?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const validation = createErrandSchema.safeParse(request.body);

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid request body",
        };
      }

      const data = validation.data;

      // Verify shelter exists
      const shelter = await prisma.shelter.findUnique({
        where: { id: data.shelterId },
      });
      if (!shelter) {
        reply.status(404);
        return { success: false, error: "Shelter not found" };
      }

      // Verify offer exists and belongs to shelter
      const offer = await prisma.offer.findUnique({
        where: { id: data.offerId },
      });
      if (!offer || offer.shelterId !== data.shelterId) {
        reply.status(404);
        return { success: false, error: "Offer not found or doesn't belong to this shelter" };
      }

      // Verify animal if provided
      if (data.animalId) {
        const animal = await prisma.animal.findUnique({
          where: { id: data.animalId },
        });
        if (!animal || animal.shelterId !== data.shelterId) {
          reply.status(404);
          return { success: false, error: "Animal not found or doesn't belong to this shelter" };
        }

        // Check for time overlaps with animal's existing errands
        const animalErrands = await prisma.errand.findMany({
          where: {
            animalId: data.animalId,
            status: {
              in: ["SCHEDULED", "IN_PROGRESS"],
            },
          },
          select: {
            id: true,
            scheduledDate: true,
            startTime: true,
            endTime: true,
          },
        });

        const newErrandSlot: ErrandTimeSlot = {
          date: new Date(data.scheduledDate),
          startTime: data.startTime,
          endTime: data.endTime,
        };

        const existingSlots: ErrandTimeSlot[] = animalErrands.map((e) => ({
          date: e.scheduledDate,
          startTime: e.startTime,
          endTime: e.endTime,
        }));

        const overlapCheck = checkOverlapWithMultiple(newErrandSlot, existingSlots);
        if (overlapCheck.hasOverlap) {
          reply.status(409); // Conflict status code
          return {
            success: false,
            error: `This animal already has an errand scheduled during this time. Conflicting time: ${
              overlapCheck.conflictingSlot ? formatTimeSlot(overlapCheck.conflictingSlot) : "unknown"
            }`,
          };
        }
      }

      // Verify volunteer if provided
      if (data.volunteerId) {
        const volunteer = await prisma.volunteer.findUnique({
          where: { id: data.volunteerId },
        });
        if (!volunteer) {
          reply.status(404);
          return { success: false, error: "Volunteer not found" };
        }
      }

      const errand = await prisma.errand.create({
        data: {
          shelterId: data.shelterId,
          offerId: data.offerId,
          animalId: data.animalId,
          volunteerId: data.volunteerId,
          isPaid: data.isPaid ?? false,
          hourlyRate: data.hourlyRate,
          recurrenceType: (data.recurrenceType || "once").toUpperCase(),
          scheduledDate: data.scheduledDate,
          startTime: data.startTime,
          endTime: data.endTime,
          recurrenceEndDate: data.recurrenceEndDate,
          notes: data.notes,
          status: "SCHEDULED",
        },
        include: {
          volunteer: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          animal: {
            select: {
              id: true,
              name: true,
              species: true,
              imageUrl: true,
            },
          },
          offer: {
            select: {
              id: true,
              type: true,
              name: true,
              description: true,
              estimatedMinutes: true,
            },
          },
          shelter: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      const transformedErrand = {
        ...errand,
        status: errand.status.toLowerCase(),
        recurrenceType: errand.recurrenceType.toLowerCase(),
        animal: errand.animal
          ? {
              ...errand.animal,
              species: errand.animal.species.toLowerCase(),
            }
          : null,
        offer: errand.offer
          ? {
              ...errand.offer,
              type: errand.offer.type.toLowerCase(),
            }
          : null,
      };

      const response: ApiResponse<ErrandWithRelations> = {
        success: true,
        data: transformedErrand as ErrandWithRelations,
        message: "Errand created successfully",
      };

      reply.status(201);
      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // PUT /api/errands/:id/complete - Mark errand as completed and create activity history
  fastify.put<{
    Params: { id: string };
    Body: {
      notes?: string;
      rating?: number;
      feedback?: string;
    };
  }>("/:id/complete", async (request, reply) => {
    try {
      const { id } = request.params;
      const { notes, rating, feedback } = request.body;

      // Validate rating if provided
      if (rating !== undefined && (rating < 0 || rating > 10)) {
        reply.status(400);
        return { success: false, error: "Rating must be between 0 and 10" };
      }

      // Find the errand
      const errand = await prisma.errand.findUnique({
        where: { id },
        include: {
          volunteer: true,
          offer: {
            select: {
              type: true,
              xpMultiplier: true,
              estimatedMinutes: true,
            },
          },
        },
      });

      if (!errand) {
        reply.status(404);
        return { success: false, error: "Errand not found" };
      }

      if (!errand.volunteerId) {
        reply.status(400);
        return { success: false, error: "Errand must have an assigned volunteer to be completed" };
      }

      if (errand.status === "COMPLETED") {
        reply.status(400);
        return { success: false, error: "Errand is already completed" };
      }

      if (errand.status === "CANCELLED" || errand.status === "NO_SHOW") {
        reply.status(400);
        return { success: false, error: "Cannot complete a cancelled or no-show errand" };
      }

      // Calculate duration from start and end time
      const [startH, startM] = errand.startTime.split(":").map(Number);
      const [endH, endM] = errand.endTime.split(":").map(Number);
      const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);

      // Map offer type to activity type
      const activityTypeMap: Record<string, string> = {
        WALK: "WALK",
        CLEAN: "CLEAN",
        FEED: "FEED",
        GROOM: "GROOM",
        SOCIALIZE: "PLAY",
        TRANSPORT: "TRANSPORT",
        ADMIN: "OTHER",
        EVENT: "OTHER",
        OTHER: "OTHER",
        MEDICAL: "MEDICAL",
        TRAINING: "TRAINING",
      };

      const activityType = activityTypeMap[errand.offer.type] || "OTHER";

      // Update errand to completed
      const updatedErrand = await prisma.errand.update({
        where: { id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      // Create activity history record
      const activity = await prisma.activityHistory.create({
        data: {
          volunteerId: errand.volunteerId,
          shelterId: errand.shelterId,
          animalId: errand.animalId,
          errandId: errand.id,
          activityType,
          durationMinutes,
          notes: notes || null,
          performedAt: errand.scheduledDate,
          rating: rating || null,
          feedback: feedback || null,
          ratedAt: rating ? new Date() : null,
        },
      });

      // Update skill attestation and check for auto-verification
      const attestationUpdate = await updateAttestationForActivity(
        errand.volunteerId,
        activityType
      );

      let message = "Errand completed successfully";
      if (attestationUpdate?.autoVerified) {
        message += `. The volunteer has earned the "${attestationUpdate.skill.replace(/_/g, " ")}" skill!`;
      }

      return {
        success: true,
        data: {
          errand: {
            ...updatedErrand,
            status: updatedErrand.status.toLowerCase(),
            recurrenceType: updatedErrand.recurrenceType.toLowerCase(),
          },
          activity: {
            id: activity.id,
            activityType: activity.activityType.toLowerCase(),
            durationMinutes: activity.durationMinutes,
            performedAt: activity.performedAt,
          },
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

  // PUT /api/errands/:id/cancel - Cancel an errand
  fastify.put<{
    Params: { id: string };
    Body: { reason?: string };
  }>("/:id/cancel", async (request, reply) => {
    try {
      const { id } = request.params;
      const { reason } = request.body;

      const errand = await prisma.errand.findUnique({
        where: { id },
      });

      if (!errand) {
        reply.status(404);
        return { success: false, error: "Errand not found" };
      }

      if (errand.status === "COMPLETED") {
        reply.status(400);
        return { success: false, error: "Cannot cancel a completed errand" };
      }

      if (errand.status === "CANCELLED") {
        return {
          success: true,
          message: "Errand is already cancelled",
        };
      }

      const updatedErrand = await prisma.errand.update({
        where: { id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancellationReason: reason || "No reason provided",
        },
      });

      return {
        success: true,
        data: {
          ...updatedErrand,
          status: updatedErrand.status.toLowerCase(),
          recurrenceType: updatedErrand.recurrenceType.toLowerCase(),
        },
        message: "Errand cancelled successfully",
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default errandsRoutes;
