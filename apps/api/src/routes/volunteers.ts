import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import {
  paginationSchema,
  updateVolunteerGradeSchema,
  updateVolunteerProfileSchema,
} from "@anilink/shared/schemas";
import type { ApiResponse, PaginatedResponse, Volunteer } from "@anilink/shared";

// Extended volunteer type with relations
interface VolunteerWithRelations extends Volunteer {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  shelter?: {
    id: string;
    name: string;
    city: string;
    country: string;
  };
  _count?: {
    errands: number;
    activities: number;
  };
}

export async function volunteersRoutes(fastify: FastifyInstance) {
  // GET /api/volunteers - List all volunteers with pagination
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      shelterId?: string;
      status?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const { page, pageSize, shelterId, status } = request.query;
      const pagination = paginationSchema.parse({ page, pageSize });

      const where: Record<string, unknown> = {};
      if (shelterId) where.shelterId = shelterId;
      if (status) where.status = status.toUpperCase();

      const [volunteers, total] = await Promise.all([
        prisma.volunteer.findMany({
          where,
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                role: true,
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
            _count: {
              select: {
                errands: true,
                activities: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.volunteer.count({ where }),
      ]);

      // Transform to match API types
      const transformedVolunteers = volunteers.map((v) => ({
        ...v,
        status: v.status.toLowerCase(),
        skills: v.skills ? JSON.parse(v.skills) : undefined,
        availability: v.availability ? JSON.parse(v.availability) : undefined,
      }));

      const response: PaginatedResponse<VolunteerWithRelations> = {
        success: true,
        data: transformedVolunteers as VolunteerWithRelations[],
        total,
        page: pagination.page,
        pageSize: pagination.pageSize,
        totalPages: Math.ceil(total / pagination.pageSize),
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/volunteers/:id - Get volunteer by ID with relations
  fastify.get<{
    Params: { id: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;

      const volunteer = await prisma.volunteer.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
            },
          },
          shelter: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              country: true,
              phone: true,
              email: true,
              website: true,
            },
          },
          _count: {
            select: {
              errands: true,
              activities: true,
            },
          },
        },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Calculate total hours from activities
      const totalMinutes = await prisma.activityHistory.aggregate({
        where: { volunteerId: id },
        _sum: { durationMinutes: true },
      });

      const transformedVolunteer = {
        ...volunteer,
        status: volunteer.status.toLowerCase(),
        skills: volunteer.skills ? JSON.parse(volunteer.skills) : undefined,
        availability: volunteer.availability
          ? JSON.parse(volunteer.availability)
          : undefined,
        totalHoursVolunteered: Math.round(
          (totalMinutes._sum.durationMinutes || 0) / 60
        ),
      };

      const response: ApiResponse<VolunteerWithRelations> = {
        success: true,
        data: transformedVolunteer as VolunteerWithRelations,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // PATCH /api/volunteers/:id/grade - Update volunteer grade
  fastify.patch<{
    Params: { id: string };
    Body: { grade: number };
  }>("/:id/grade", async (request, reply) => {
    try {
      const { id } = request.params;
      const validation = updateVolunteerGradeSchema.safeParse(request.body);

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid grade",
        };
      }

      const volunteer = await prisma.volunteer.update({
        where: { id },
        data: { grade: validation.data.grade },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      const response: ApiResponse<{ id: string; grade: number | null }> = {
        success: true,
        data: { id: volunteer.id, grade: volunteer.grade },
        message: `Grade updated to ${validation.data.grade} stars`,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      if (message.includes("Record to update not found")) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // PUT /api/volunteers/:id - Update volunteer profile (self-service)
  fastify.put<{
    Params: { id: string };
    Body: {
      skills?: string[];
      availability?: Record<string, { start: string; end: string }[]>;
      emergencyContact?: string;
      notes?: string;
    };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;
      const validation = updateVolunteerProfileSchema.safeParse(request.body);

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid input",
        };
      }

      // Check if volunteer exists
      const existing = await prisma.volunteer.findUnique({ where: { id } });
      if (!existing) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Prepare update data - stringify JSON fields for SQLite
      const updateData: Record<string, unknown> = {};
      if (validation.data.skills !== undefined) {
        updateData.skills = JSON.stringify(validation.data.skills);
      }
      if (validation.data.availability !== undefined) {
        updateData.availability = JSON.stringify(validation.data.availability);
      }
      if (validation.data.emergencyContact !== undefined) {
        updateData.emergencyContact = validation.data.emergencyContact;
      }
      if (validation.data.notes !== undefined) {
        updateData.notes = validation.data.notes;
      }

      const volunteer = await prisma.volunteer.update({
        where: { id },
        data: updateData,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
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

      const transformedVolunteer = {
        ...volunteer,
        status: volunteer.status.toLowerCase(),
        skills: volunteer.skills ? JSON.parse(volunteer.skills) : undefined,
        availability: volunteer.availability
          ? JSON.parse(volunteer.availability)
          : undefined,
      };

      const response: ApiResponse<VolunteerWithRelations> = {
        success: true,
        data: transformedVolunteer as VolunteerWithRelations,
        message: "Profile updated successfully",
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default volunteersRoutes;
