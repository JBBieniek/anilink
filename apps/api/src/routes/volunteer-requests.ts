import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import { paginationSchema } from "@anilink/shared/schemas";

export async function volunteerRequestsRoutes(fastify: FastifyInstance) {
  // POST /api/volunteer-requests - Create a new help request
  fastify.post<{
    Body: {
      volunteerId: string;
      animalId?: string;
      activityType: string;
      message?: string;
      proposedDate: string;
      proposedTime: string;
      estimatedMinutes: number;
    };
  }>("/", async (request, reply) => {
    try {
      const {
        volunteerId,
        animalId,
        activityType,
        message,
        proposedDate,
        proposedTime,
        estimatedMinutes,
      } = request.body;

      // Validate volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
        include: { shelter: true },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // If animalId is provided, validate it exists and belongs to the same shelter
      let shelterId = volunteer.shelterId;
      if (animalId) {
        const animal = await prisma.animal.findUnique({
          where: { id: animalId },
        });
        if (!animal) {
          reply.status(404);
          return { success: false, error: "Animal not found" };
        }
        shelterId = animal.shelterId;
      }

      // Check for duplicate pending requests
      const existingRequest = await prisma.volunteerRequest.findFirst({
        where: {
          volunteerId,
          animalId: animalId || null,
          status: "PENDING",
          proposedDate: new Date(proposedDate),
        },
      });

      if (existingRequest) {
        reply.status(400);
        return {
          success: false,
          error: "You already have a pending request for this date",
        };
      }

      // Create the request
      const volunteerRequest = await prisma.volunteerRequest.create({
        data: {
          volunteerId,
          shelterId,
          animalId: animalId || null,
          activityType: activityType.toUpperCase(),
          message,
          proposedDate: new Date(proposedDate),
          proposedTime,
          estimatedMinutes,
          status: "PENDING",
        },
        include: {
          volunteer: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
          animal: { select: { id: true, name: true, species: true } },
          shelter: { select: { id: true, name: true } },
        },
      });

      return {
        success: true,
        data: {
          id: volunteerRequest.id,
          volunteerId: volunteerRequest.volunteerId,
          shelterId: volunteerRequest.shelterId,
          animalId: volunteerRequest.animalId,
          activityType: volunteerRequest.activityType.toLowerCase(),
          message: volunteerRequest.message,
          proposedDate: volunteerRequest.proposedDate,
          proposedTime: volunteerRequest.proposedTime,
          estimatedMinutes: volunteerRequest.estimatedMinutes,
          status: volunteerRequest.status.toLowerCase(),
          createdAt: volunteerRequest.createdAt,
          volunteer: {
            id: volunteerRequest.volunteer.id,
            name: volunteerRequest.volunteer.user.name,
          },
          animal: volunteerRequest.animal,
          shelter: volunteerRequest.shelter,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/volunteer-requests - List requests (filter by volunteer, shelter, status)
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      volunteerId?: string;
      shelterId?: string;
      animalId?: string;
      status?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const { page, pageSize, volunteerId, shelterId, animalId, status } =
        request.query;

      const pagination = paginationSchema.parse({ page, pageSize });

      const where: Record<string, unknown> = {};
      if (volunteerId) where.volunteerId = volunteerId;
      if (shelterId) where.shelterId = shelterId;
      if (animalId) where.animalId = animalId;
      if (status) where.status = status.toUpperCase();

      const [requests, total] = await Promise.all([
        prisma.volunteerRequest.findMany({
          where,
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          include: {
            volunteer: {
              include: {
                user: { select: { id: true, name: true, email: true } },
              },
            },
            animal: {
              select: { id: true, name: true, species: true, imageUrl: true },
            },
            shelter: { select: { id: true, name: true, city: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.volunteerRequest.count({ where }),
      ]);

      return {
        success: true,
        data: requests.map((r) => ({
          id: r.id,
          volunteerId: r.volunteerId,
          shelterId: r.shelterId,
          animalId: r.animalId,
          activityType: r.activityType.toLowerCase(),
          message: r.message,
          proposedDate: r.proposedDate,
          proposedTime: r.proposedTime,
          estimatedMinutes: r.estimatedMinutes,
          status: r.status.toLowerCase(),
          rejectionReason: r.rejectionReason,
          reviewedAt: r.reviewedAt,
          createdAt: r.createdAt,
          volunteer: {
            id: r.volunteer.id,
            name: r.volunteer.user.name,
            email: r.volunteer.user.email,
          },
          animal: r.animal
            ? {
                id: r.animal.id,
                name: r.animal.name,
                species: r.animal.species.toLowerCase(),
                imageUrl: r.animal.imageUrl,
              }
            : null,
          shelter: r.shelter,
        })),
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

  // GET /api/volunteer-requests/:id - Get single request
  fastify.get<{
    Params: { id: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;

      const volunteerRequest = await prisma.volunteerRequest.findUnique({
        where: { id },
        include: {
          volunteer: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
          animal: {
            select: {
              id: true,
              name: true,
              species: true,
              breed: true,
              imageUrl: true,
            },
          },
          shelter: { select: { id: true, name: true, city: true } },
          errand: { select: { id: true, status: true, scheduledDate: true } },
        },
      });

      if (!volunteerRequest) {
        reply.status(404);
        return { success: false, error: "Request not found" };
      }

      return {
        success: true,
        data: {
          id: volunteerRequest.id,
          volunteerId: volunteerRequest.volunteerId,
          shelterId: volunteerRequest.shelterId,
          animalId: volunteerRequest.animalId,
          activityType: volunteerRequest.activityType.toLowerCase(),
          message: volunteerRequest.message,
          proposedDate: volunteerRequest.proposedDate,
          proposedTime: volunteerRequest.proposedTime,
          estimatedMinutes: volunteerRequest.estimatedMinutes,
          status: volunteerRequest.status.toLowerCase(),
          rejectionReason: volunteerRequest.rejectionReason,
          reviewedAt: volunteerRequest.reviewedAt,
          createdAt: volunteerRequest.createdAt,
          volunteer: {
            id: volunteerRequest.volunteer.id,
            name: volunteerRequest.volunteer.user.name,
            email: volunteerRequest.volunteer.user.email,
          },
          animal: volunteerRequest.animal
            ? {
                id: volunteerRequest.animal.id,
                name: volunteerRequest.animal.name,
                species: volunteerRequest.animal.species.toLowerCase(),
                breed: volunteerRequest.animal.breed,
                imageUrl: volunteerRequest.animal.imageUrl,
              }
            : null,
          shelter: volunteerRequest.shelter,
          errand: volunteerRequest.errand,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/volunteer-requests/:id/approve - Approve a request (creates an errand)
  fastify.post<{
    Params: { id: string };
    Body: { reviewerId?: string; notes?: string };
  }>("/:id/approve", async (request, reply) => {
    try {
      const { id } = request.params;
      const { reviewerId, notes } = request.body;

      const volunteerRequest = await prisma.volunteerRequest.findUnique({
        where: { id },
        include: {
          volunteer: true,
          shelter: true,
        },
      });

      if (!volunteerRequest) {
        reply.status(404);
        return { success: false, error: "Request not found" };
      }

      if (volunteerRequest.status !== "PENDING") {
        reply.status(400);
        return { success: false, error: "Request has already been reviewed" };
      }

      // Find or create an offer for this activity type
      let offer = await prisma.offer.findFirst({
        where: {
          shelterId: volunteerRequest.shelterId,
          type: volunteerRequest.activityType,
          status: "ACTIVE",
        },
      });

      if (!offer) {
        // Create a generic offer for this activity type
        offer = await prisma.offer.create({
          data: {
            shelterId: volunteerRequest.shelterId,
            type: volunteerRequest.activityType,
            name: `${volunteerRequest.activityType.charAt(0) + volunteerRequest.activityType.slice(1).toLowerCase()} (Volunteer Request)`,
            description: "Created from volunteer request",
            status: "ACTIVE",
          },
        });
      }

      // Calculate end time
      const [hours, minutes] = volunteerRequest.proposedTime.split(":").map(Number);
      const endMinutes = hours * 60 + minutes + volunteerRequest.estimatedMinutes;
      const endHours = Math.floor(endMinutes / 60) % 24;
      const endMins = endMinutes % 60;
      const endTime = `${String(endHours).padStart(2, "0")}:${String(endMins).padStart(2, "0")}`;

      // Create the errand
      const errand = await prisma.errand.create({
        data: {
          volunteerId: volunteerRequest.volunteerId,
          shelterId: volunteerRequest.shelterId,
          offerId: offer.id,
          animalId: volunteerRequest.animalId,
          status: "SCHEDULED",
          scheduledDate: volunteerRequest.proposedDate,
          startTime: volunteerRequest.proposedTime,
          endTime,
          notes,
        },
      });

      // Update the request
      const updatedRequest = await prisma.volunteerRequest.update({
        where: { id },
        data: {
          status: "APPROVED",
          reviewedAt: new Date(),
          reviewedBy: reviewerId,
          errandId: errand.id,
        },
        include: {
          volunteer: {
            include: {
              user: { select: { id: true, name: true } },
            },
          },
          animal: { select: { id: true, name: true, species: true } },
          shelter: { select: { id: true, name: true } },
          errand: { select: { id: true, status: true, scheduledDate: true } },
        },
      });

      return {
        success: true,
        data: {
          id: updatedRequest.id,
          status: updatedRequest.status.toLowerCase(),
          reviewedAt: updatedRequest.reviewedAt,
          errand: updatedRequest.errand,
          message: "Request approved and errand created",
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/volunteer-requests/:id/reject - Reject a request
  fastify.post<{
    Params: { id: string };
    Body: { reviewerId?: string; reason?: string };
  }>("/:id/reject", async (request, reply) => {
    try {
      const { id } = request.params;
      const { reviewerId, reason } = request.body;

      const volunteerRequest = await prisma.volunteerRequest.findUnique({
        where: { id },
      });

      if (!volunteerRequest) {
        reply.status(404);
        return { success: false, error: "Request not found" };
      }

      if (volunteerRequest.status !== "PENDING") {
        reply.status(400);
        return { success: false, error: "Request has already been reviewed" };
      }

      const updatedRequest = await prisma.volunteerRequest.update({
        where: { id },
        data: {
          status: "REJECTED",
          rejectionReason: reason,
          reviewedAt: new Date(),
          reviewedBy: reviewerId,
        },
        include: {
          volunteer: {
            include: {
              user: { select: { id: true, name: true } },
            },
          },
          animal: { select: { id: true, name: true, species: true } },
          shelter: { select: { id: true, name: true } },
        },
      });

      return {
        success: true,
        data: {
          id: updatedRequest.id,
          status: updatedRequest.status.toLowerCase(),
          rejectionReason: updatedRequest.rejectionReason,
          reviewedAt: updatedRequest.reviewedAt,
          message: "Request rejected",
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // DELETE /api/volunteer-requests/:id - Cancel a request (volunteer can cancel their own pending request)
  fastify.delete<{
    Params: { id: string };
    Querystring: { volunteerId?: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;
      const { volunteerId } = request.query;

      const volunteerRequest = await prisma.volunteerRequest.findUnique({
        where: { id },
      });

      if (!volunteerRequest) {
        reply.status(404);
        return { success: false, error: "Request not found" };
      }

      if (volunteerRequest.status !== "PENDING") {
        reply.status(400);
        return { success: false, error: "Can only cancel pending requests" };
      }

      if (volunteerId && volunteerRequest.volunteerId !== volunteerId) {
        reply.status(403);
        return { success: false, error: "Not authorized to cancel this request" };
      }

      await prisma.volunteerRequest.delete({
        where: { id },
      });

      return {
        success: true,
        data: { message: "Request cancelled" },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default volunteerRequestsRoutes;
