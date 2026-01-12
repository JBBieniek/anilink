import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Fastify, { FastifyInstance } from "fastify";
import animalsRoutes from "../../routes/animals.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    animal: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      groupBy: vi.fn(),
    },
    activityHistory: {
      findMany: vi.fn(),
    },
  },
}));

import prisma from "../../lib/prisma.js";

const mockPrisma = prisma as unknown as {
  animal: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
    groupBy: ReturnType<typeof vi.fn>;
  };
  activityHistory: {
    findMany: ReturnType<typeof vi.fn>;
  };
};

describe("Animals API Routes", () => {
  let app: FastifyInstance;

  const mockAnimal = {
    id: "animal-1",
    name: "Buddy",
    species: "DOG",
    breed: "Golden Retriever",
    age: 3,
    description: "A friendly dog",
    imageUrl: "https://example.com/buddy.jpg",
    status: "AVAILABLE",
    shelterId: "shelter-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    shelter: {
      id: "shelter-1",
      name: "Happy Paws",
      city: "New York",
    },
  };

  const mockAnimal2 = {
    ...mockAnimal,
    id: "animal-2",
    name: "Whiskers",
    species: "CAT",
    breed: "Persian",
    age: 2,
  };

  beforeAll(async () => {
    app = Fastify();
    await app.register(animalsRoutes, { prefix: "/api/animals" });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/animals", () => {
    it("should return paginated list of animals", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal, mockAnimal2]);
      mockPrisma.animal.count.mockResolvedValue(2);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(2);
      expect(body.page).toBe(1);
      expect(body.total).toBe(2);
    });

    it("should filter animals by shelterId", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals?shelterId=shelter-1",
      });

      expect(response.statusCode).toBe(200);
      expect(mockPrisma.animal.findMany).toHaveBeenCalled();
    });

    it("should filter animals by species", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals?species=dog",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data[0].species).toBe("dog");
    });

    it("should filter animals by status", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals?status=available",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data[0].status).toBe("available");
    });

    it("should search animals by name", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals?search=Buddy",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
    });

    it("should include shelter info in response", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].shelter).toBeDefined();
      expect(body.data[0].shelter.name).toBe("Happy Paws");
      expect(body.data[0].shelter.city).toBe("New York");
    });

    it("should respect pagination parameters", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(10);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals?page=2&pageSize=5",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.page).toBe(2);
      expect(body.pageSize).toBe(5);
      expect(body.totalPages).toBe(2);
    });

    it("should transform species and status to lowercase", async () => {
      mockPrisma.animal.findMany.mockResolvedValue([mockAnimal]);
      mockPrisma.animal.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].species).toBe("dog");
      expect(body.data[0].status).toBe("available");
    });
  });

  describe("GET /api/animals/:id", () => {
    it("should return animal by ID", async () => {
      mockPrisma.animal.findUnique.mockResolvedValue({
        ...mockAnimal,
        shelter: {
          id: "shelter-1",
          name: "Happy Paws",
          address: "123 Main St",
          city: "New York",
          country: "USA",
          phone: "555-1234",
          email: "happy@paws.com",
        },
      });
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/animal-1",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe("animal-1");
      expect(body.data.name).toBe("Buddy");
    });

    it("should return 404 for non-existent animal", async () => {
      mockPrisma.animal.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/non-existent-id",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Animal not found");
    });

    it("should include recent activities", async () => {
      mockPrisma.animal.findUnique.mockResolvedValue({
        ...mockAnimal,
        shelter: {
          id: "shelter-1",
          name: "Happy Paws",
          address: "123 Main St",
          city: "New York",
          country: "USA",
          phone: null,
          email: "happy@paws.com",
        },
      });
      mockPrisma.activityHistory.findMany.mockResolvedValue([
        {
          id: "activity-1",
          activityType: "WALKING",
          durationMinutes: 30,
          notes: "Great walk!",
          performedAt: new Date(),
          volunteer: {
            user: { name: "Test Volunteer" },
          },
        },
      ]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/animal-1",
      });

      const body = JSON.parse(response.body);
      expect(body.data.recentActivities).toBeDefined();
      expect(body.data.recentActivities).toBeInstanceOf(Array);
      expect(body.data.recentActivities.length).toBe(1);
      expect(body.data.recentActivities[0].activityType).toBe("walking");
    });

    it("should include full shelter details", async () => {
      mockPrisma.animal.findUnique.mockResolvedValue({
        ...mockAnimal,
        shelter: {
          id: "shelter-1",
          name: "Happy Paws",
          address: "123 Main St",
          city: "New York",
          country: "USA",
          phone: "555-1234",
          email: "happy@paws.com",
        },
      });
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/animal-1",
      });

      const body = JSON.parse(response.body);
      expect(body.data.shelter).toBeDefined();
      expect(body.data.shelter.name).toBe("Happy Paws");
      expect(body.data.shelter.address).toBe("123 Main St");
    });
  });

  describe("GET /api/animals/species", () => {
    it("should return species with counts", async () => {
      mockPrisma.animal.groupBy.mockResolvedValue([
        { species: "DOG", _count: { id: 5 } },
        { species: "CAT", _count: { id: 3 } },
        { species: "OTHER", _count: { id: 2 } },
      ]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/species",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
    });

    it("should include correct species counts", async () => {
      mockPrisma.animal.groupBy.mockResolvedValue([
        { species: "DOG", _count: { id: 5 } },
        { species: "CAT", _count: { id: 3 } },
      ]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/species",
      });

      const body = JSON.parse(response.body);
      const dogCount = body.data.find(
        (s: { species: string }) => s.species === "dog"
      );
      const catCount = body.data.find(
        (s: { species: string }) => s.species === "cat"
      );

      expect(dogCount.count).toBe(5);
      expect(catCount.count).toBe(3);
    });

    it("should return species in lowercase", async () => {
      mockPrisma.animal.groupBy.mockResolvedValue([
        { species: "DOG", _count: { id: 5 } },
      ]);

      const response = await app.inject({
        method: "GET",
        url: "/api/animals/species",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].species).toBe("dog");
    });
  });
});
