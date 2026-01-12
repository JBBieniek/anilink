import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import {
  paginationSchema,
  createAnimalSchema,
  updateAnimalSchema,
} from "@anilink/shared/schemas";
import { z } from "zod";

// Response types for this route (looser than shared types to handle Prisma null vs undefined)
interface AnimalResponse {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  age?: number | null;
  birthDate?: Date | null;
  weight?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  status: string;
  traits?: string[];
  shelterId: string;
  createdAt: Date;
  updatedAt: Date;
  shelter?: {
    id: string;
    name: string;
    city: string;
    address?: string;
    country?: string;
    phone?: string | null;
    email?: string;
  };
  recentActivities?: Array<{
    id: string;
    activityType: string;
    durationMinutes: number;
    notes: string | null;
    performedAt: Date;
    volunteerName: string;
  }>;
}

// Helper to parse traits from JSON string
function parseTraits(traitsJson: string | null): string[] | undefined {
  if (!traitsJson) return undefined;
  try {
    return JSON.parse(traitsJson);
  } catch {
    return undefined;
  }
}

export async function animalsRoutes(fastify: FastifyInstance) {
  // GET /api/animals - List all animals with pagination and filters
  fastify.get<{
    Querystring: {
      page?: string;
      pageSize?: string;
      shelterId?: string;
      species?: string;
      status?: string;
      traits?: string;
      search?: string;
      city?: string;
      country?: string;
    };
  }>("/", async (request, reply) => {
    try {
      const { page, pageSize, shelterId, species, status, traits, search, city, country } =
        request.query;
      const pagination = paginationSchema.parse({ page, pageSize });

      const where: Record<string, unknown> = {};
      if (shelterId) {
        where.shelterId = shelterId;
      }
      if (species) {
        where.species = species.toUpperCase();
      }
      if (status) {
        where.status = status.toUpperCase();
      }
      if (search) {
        where.OR = [
          { name: { contains: search } },
          { breed: { contains: search } },
        ];
      }
      // Location filters - filter by shelter's city/country
      if (city || country) {
        where.shelter = {
          ...(city ? { city } : {}),
          ...(country ? { country } : {}),
        };
      }

      // Get all animals first, then filter by traits in memory (SQLite JSON limitation)
      const [allAnimals, total] = await Promise.all([
        prisma.animal.findMany({
          where,
          include: {
            shelter: {
              select: {
                id: true,
                name: true,
                city: true,
              },
            },
          },
          orderBy: { name: "asc" },
        }),
        prisma.animal.count({ where }),
      ]);

      // Filter by traits if provided (AND logic - animal must have ALL selected traits)
      let filteredAnimals = allAnimals;
      if (traits) {
        const traitsList = traits.split(",").map((t) => t.trim().toLowerCase());
        filteredAnimals = allAnimals.filter((a) => {
          const animalTraits = parseTraits(a.traits);
          if (!animalTraits || animalTraits.length === 0) return false;
          return traitsList.every((t) => animalTraits.includes(t));
        });
      }

      // Apply pagination after trait filtering
      const paginatedAnimals = filteredAnimals.slice(
        (pagination.page - 1) * pagination.pageSize,
        pagination.page * pagination.pageSize
      );

      // Transform to lowercase enum values and parse traits
      const transformedAnimals: AnimalResponse[] = paginatedAnimals.map((a) => ({
        ...a,
        species: a.species.toLowerCase(),
        status: a.status.toLowerCase(),
        traits: parseTraits(a.traits),
      }));

      const filteredTotal = traits ? filteredAnimals.length : total;

      const response = {
        success: true as const,
        data: transformedAnimals,
        total: filteredTotal,
        page: pagination.page,
        pageSize: pagination.pageSize,
        totalPages: Math.ceil(filteredTotal / pagination.pageSize),
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/animals/:id - Get animal by ID with shelter info
  fastify.get<{
    Params: { id: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;

      const animal = await prisma.animal.findUnique({
        where: { id },
        include: {
          shelter: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              country: true,
              phone: true,
              email: true,
            },
          },
        },
      });

      if (!animal) {
        reply.status(404);
        return { success: false, error: "Animal not found" };
      }

      // Get recent activities for this animal
      const recentActivities = await prisma.activityHistory.findMany({
        where: { animalId: id },
        take: 5,
        orderBy: { performedAt: "desc" },
        include: {
          volunteer: {
            include: {
              user: {
                select: { name: true },
              },
            },
          },
        },
      });

      const transformedAnimal: AnimalResponse = {
        ...animal,
        species: animal.species.toLowerCase(),
        status: animal.status.toLowerCase(),
        traits: parseTraits(animal.traits),
        recentActivities: recentActivities.map((a) => ({
          id: a.id,
          activityType: a.activityType.toLowerCase(),
          durationMinutes: a.durationMinutes,
          notes: a.notes,
          performedAt: a.performedAt,
          volunteerName: a.volunteer.user.name,
        })),
      };

      const response = {
        success: true as const,
        data: transformedAnimal,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // GET /api/animals/species - Get list of species with counts
  fastify.get("/species", async (request, reply) => {
    try {
      const speciesCounts = await prisma.animal.groupBy({
        by: ["species"],
        _count: { id: true },
      });

      const response = {
        success: true as const,
        data: speciesCounts.map((s) => ({
          species: s.species.toLowerCase(),
          count: s._count.id,
        })),
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/animals - Create a new animal
  fastify.post<{
    Body: {
      name: string;
      species: string;
      breed?: string;
      age?: number;
      birthDate?: Date | string;
      weight?: number;
      description?: string;
      imageUrl?: string;
      status?: string;
      traits?: string[];
      shelterId: string;
    };
  }>("/", async (request, reply) => {
    try {
      const validation = createAnimalSchema.safeParse(request.body);

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Validation failed",
        };
      }

      const data = validation.data;

      // Verify shelter exists
      const shelter = await prisma.shelter.findUnique({
        where: { id: data.shelterId },
      });

      if (!shelter) {
        reply.status(400);
        return { success: false, error: "Shelter not found" };
      }

      const animal = await prisma.animal.create({
        data: {
          name: data.name,
          species: data.species.toUpperCase(),
          breed: data.breed,
          age: data.age,
          birthDate: data.birthDate,
          weight: data.weight,
          description: data.description,
          imageUrl: data.imageUrl,
          status: (data.status || "available").toUpperCase(),
          traits: data.traits ? JSON.stringify(data.traits) : null,
          shelterId: data.shelterId,
        },
        include: {
          shelter: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
        },
      });

      const transformedAnimal: AnimalResponse = {
        ...animal,
        species: animal.species.toLowerCase(),
        status: animal.status.toLowerCase(),
        traits: parseTraits(animal.traits),
      };

      reply.status(201);
      return {
        success: true,
        data: transformedAnimal,
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.status(400);
        return { success: false, error: error.errors[0]?.message };
      }
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // PUT /api/animals/:id - Update an animal
  fastify.put<{
    Params: { id: string };
    Body: Partial<{
      name: string;
      species: string;
      breed?: string;
      age?: number;
      birthDate?: Date | string;
      weight?: number;
      description?: string;
      imageUrl?: string;
      status: string;
      traits?: string[];
    }>;
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;
      const validation = updateAnimalSchema.safeParse(request.body);

      if (!validation.success) {
        reply.status(400);
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Validation failed",
        };
      }

      // Check if animal exists
      const existing = await prisma.animal.findUnique({ where: { id } });
      if (!existing) {
        reply.status(404);
        return { success: false, error: "Animal not found" };
      }

      const data = validation.data;

      // Build update object with proper case conversion
      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.species !== undefined)
        updateData.species = data.species.toUpperCase();
      if (data.breed !== undefined) updateData.breed = data.breed;
      if (data.age !== undefined) updateData.age = data.age;
      if (data.birthDate !== undefined) updateData.birthDate = data.birthDate;
      if (data.weight !== undefined) updateData.weight = data.weight;
      if (data.description !== undefined)
        updateData.description = data.description;
      if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
      if (data.status !== undefined)
        updateData.status = data.status.toUpperCase();
      if (data.traits !== undefined)
        updateData.traits = JSON.stringify(data.traits);

      const animal = await prisma.animal.update({
        where: { id },
        data: updateData,
        include: {
          shelter: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
        },
      });

      const transformedAnimal: AnimalResponse = {
        ...animal,
        species: animal.species.toLowerCase(),
        status: animal.status.toLowerCase(),
        traits: parseTraits(animal.traits),
      };

      return {
        success: true,
        data: transformedAnimal,
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.status(400);
        return { success: false, error: error.errors[0]?.message };
      }
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // DELETE /api/animals/:id - Delete an animal
  fastify.delete<{
    Params: { id: string };
  }>("/:id", async (request, reply) => {
    try {
      const { id } = request.params;

      // Check if animal exists
      const existing = await prisma.animal.findUnique({ where: { id } });
      if (!existing) {
        reply.status(404);
        return { success: false, error: "Animal not found" };
      }

      // Delete the animal (this will also cascade to related records based on schema)
      await prisma.animal.delete({ where: { id } });

      return { success: true, message: "Animal deleted successfully" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default animalsRoutes;
