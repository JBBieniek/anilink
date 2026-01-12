import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import { paginationSchema } from "@anilink/shared/schemas";
import type { ApiResponse, PaginatedResponse, Shelter } from "@anilink/shared";

// Extended shelter type with counts
interface ShelterWithCounts extends Shelter {
  _count?: {
    animals: number;
    volunteers: number;
    offers: number;
  };
}

interface ShelterWithAnimals extends Shelter {
  animals?: Array<{
    id: string;
    name: string;
    species: string;
    breed: string | null;
    age: number | null;
    status: string;
    imageUrl: string | null;
  }>;
  _count?: {
    animals: number;
    volunteers: number;
    offers: number;
  };
}

export async function sheltersRoutes(fastify: FastifyInstance) {
  // GET /api/shelters - List all shelters with pagination
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      city?: string;
      country?: string;
      search?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const { page, pageSize, city, country, search } = request.query;
      const pagination = paginationSchema.parse({ page, pageSize });

      const where: Record<string, unknown> = {};
      // Exact match for city/country when selected from autocomplete
      if (city) {
        where.city = city;
      }
      if (country) {
        where.country = country;
      }
      if (search) {
        where.OR = [
          { name: { contains: search } },
          { city: { contains: search } },
        ];
      }

      const [shelters, total] = await Promise.all([
        prisma.shelter.findMany({
          where,
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          include: {
            _count: {
              select: {
                animals: true,
                volunteers: true,
                offers: true,
              },
            },
          },
          orderBy: { name: "asc" },
        }),
        prisma.shelter.count({ where }),
      ]);

      const response: PaginatedResponse<ShelterWithCounts> = {
        success: true,
        data: shelters as ShelterWithCounts[],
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

  
  // GET /api/shelters/:id - Get shelter by ID with animals
  fastify.get<{
    Params: { id: string };
    Querystring: {
      animalStatus?: string;
      animalSpecies?: string;
    };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;
      const { animalStatus, animalSpecies } = request.query;

      // Build animal filter
      const animalWhere: Record<string, unknown> = {};
      if (animalStatus) {
        animalWhere.status = animalStatus.toUpperCase();
      }
      if (animalSpecies) {
        animalWhere.species = animalSpecies.toUpperCase();
      }

      const shelter = await prisma.shelter.findUnique({
        where: { id },
        include: {
          animals: {
            where: animalWhere,
            select: {
              id: true,
              name: true,
              species: true,
              breed: true,
              age: true,
              status: true,
              imageUrl: true,
            },
            orderBy: { name: "asc" },
          },
          _count: {
            select: {
              animals: true,
              volunteers: true,
              offers: true,
            },
          },
        },
      });

      if (!shelter) {
        reply.status(404);
        return { success: false, error: "Shelter not found" };
      }

      // Transform animal statuses to lowercase
      const transformedShelter = {
        ...shelter,
        animals: shelter.animals.map((a) => ({
          ...a,
          species: a.species.toLowerCase(),
          status: a.status.toLowerCase(),
        })),
      };

      const response: ApiResponse<ShelterWithAnimals> = {
        success: true,
        data: transformedShelter as ShelterWithAnimals,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/shelters/:id/stats - Get shelter statistics
  fastify.get<{
    Params: { id: string };
  }>("/:id/stats", async (request, reply) => {
    try {
      const { id } = request.params;

      const shelter = await prisma.shelter.findUnique({
        where: { id },
        select: { id: true, name: true },
      });

      if (!shelter) {
        reply.status(404);
        return { success: false, error: "Shelter not found" };
      }

      // Get various counts
      const [animalsByStatus, animalsBySpecies, volunteersByStatus] =
        await Promise.all([
          prisma.animal.groupBy({
            by: ["status"],
            where: { shelterId: id },
            _count: { id: true },
          }),
          prisma.animal.groupBy({
            by: ["species"],
            where: { shelterId: id },
            _count: { id: true },
          }),
          prisma.volunteer.groupBy({
            by: ["status"],
            where: { shelterId: id },
            _count: { id: true },
          }),
        ]);

      const response: ApiResponse<{
        shelterId: string;
        shelterName: string;
        animalsByStatus: Record<string, number>;
        animalsBySpecies: Record<string, number>;
        volunteersByStatus: Record<string, number>;
      }> = {
        success: true,
        data: {
          shelterId: id,
          shelterName: shelter.name,
          animalsByStatus: Object.fromEntries(
            animalsByStatus.map((s) => [s.status.toLowerCase(), s._count.id])
          ),
          animalsBySpecies: Object.fromEntries(
            animalsBySpecies.map((s) => [s.species.toLowerCase(), s._count.id])
          ),
          volunteersByStatus: Object.fromEntries(
            volunteersByStatus.map((s) => [s.status.toLowerCase(), s._count.id])
          ),
        },
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default sheltersRoutes;
