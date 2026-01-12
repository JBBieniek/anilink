import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Fastify, { FastifyInstance } from "fastify";
import sheltersRoutes from "../../routes/shelters.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    shelter: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    animal: {
      groupBy: vi.fn(),
    },
    volunteer: {
      groupBy: vi.fn(),
    },
    offer: {
      findMany: vi.fn(),
    },
  },
}));

import prisma from "../../lib/prisma.js";

const mockPrisma = prisma as unknown as {
  shelter: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
  };
  animal: {
    groupBy: ReturnType<typeof vi.fn>;
  };
  volunteer: {
    groupBy: ReturnType<typeof vi.fn>;
  };
  offer: {
    findMany: ReturnType<typeof vi.fn>;
  };
};

describe("Shelters API Routes", () => {
  let app: FastifyInstance;

  const mockShelter = {
    id: "shelter-1",
    name: "Happy Paws Shelter",
    address: "123 Main St",
    city: "New York",
    country: "USA",
    phone: "555-1234",
    email: "happy@paws.com",
    website: "https://happypaws.com",
    createdAt: new Date(),
    updatedAt: new Date(),
    _count: {
      animals: 10,
      volunteers: 5,
      offers: 3,
    },
  };

  const mockShelter2 = {
    ...mockShelter,
    id: "shelter-2",
    name: "Furry Friends",
    city: "Los Angeles",
  };

  const mockAnimals = [
    {
      id: "animal-1",
      name: "Buddy",
      species: "DOG",
      breed: "Golden Retriever",
      age: 3,
      status: "AVAILABLE",
      imageUrl: null,
    },
    {
      id: "animal-2",
      name: "Whiskers",
      species: "CAT",
      breed: "Persian",
      age: 2,
      status: "AVAILABLE",
      imageUrl: null,
    },
  ];

  beforeAll(async () => {
    app = Fastify();
    await app.register(sheltersRoutes, { prefix: "/api/shelters" });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/shelters", () => {
    it("should return paginated list of shelters", async () => {
      mockPrisma.shelter.findMany.mockResolvedValue([mockShelter, mockShelter2]);
      mockPrisma.shelter.count.mockResolvedValue(2);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(2);
      expect(body.page).toBe(1);
      expect(body.total).toBe(2);
    });

    it("should filter shelters by city", async () => {
      mockPrisma.shelter.findMany.mockResolvedValue([mockShelter]);
      mockPrisma.shelter.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters?city=New York",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
    });

    it("should search shelters by name", async () => {
      mockPrisma.shelter.findMany.mockResolvedValue([mockShelter]);
      mockPrisma.shelter.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters?search=Happy",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
    });

    it("should include animal, volunteer, and offer counts", async () => {
      mockPrisma.shelter.findMany.mockResolvedValue([mockShelter]);
      mockPrisma.shelter.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0]._count).toBeDefined();
      expect(body.data[0]._count.animals).toBe(10);
      expect(body.data[0]._count.volunteers).toBe(5);
    });

    it("should respect pagination parameters", async () => {
      mockPrisma.shelter.findMany.mockResolvedValue([mockShelter]);
      mockPrisma.shelter.count.mockResolvedValue(10);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters?page=1&pageSize=1",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
      expect(body.total).toBe(10);
      expect(body.totalPages).toBe(10);
    });
  });

  describe("GET /api/shelters/:id", () => {
    it("should return shelter by ID with animals", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({
        ...mockShelter,
        animals: mockAnimals,
      });

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe("shelter-1");
      expect(body.data.name).toBe("Happy Paws Shelter");
      expect(body.data.animals).toBeInstanceOf(Array);
      expect(body.data.animals.length).toBe(2);
    });

    it("should return 404 for non-existent shelter", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/non-existent-id",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Shelter not found");
    });

    it("should transform animal species and status to lowercase", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({
        ...mockShelter,
        animals: mockAnimals,
      });

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1",
      });

      const body = JSON.parse(response.body);
      expect(body.data.animals[0].species).toBe("dog");
      expect(body.data.animals[0].status).toBe("available");
    });
  });

  describe("GET /api/shelters/:id/stats", () => {
    it("should return shelter statistics", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({
        id: "shelter-1",
        name: "Happy Paws Shelter",
      });
      mockPrisma.animal.groupBy.mockResolvedValueOnce([
        { status: "AVAILABLE", _count: { id: 5 } },
        { status: "ADOPTED", _count: { id: 3 } },
      ]);
      mockPrisma.animal.groupBy.mockResolvedValueOnce([
        { species: "DOG", _count: { id: 4 } },
        { species: "CAT", _count: { id: 4 } },
      ]);
      mockPrisma.volunteer.groupBy.mockResolvedValue([
        { status: "ACTIVE", _count: { id: 5 } },
      ]);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1/stats",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.shelterId).toBe("shelter-1");
      expect(body.data.shelterName).toBe("Happy Paws Shelter");
    });

    it("should return animals grouped by status", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({
        id: "shelter-1",
        name: "Happy Paws Shelter",
      });
      mockPrisma.animal.groupBy.mockResolvedValueOnce([
        { status: "AVAILABLE", _count: { id: 2 } },
        { status: "ADOPTED", _count: { id: 1 } },
      ]);
      mockPrisma.animal.groupBy.mockResolvedValueOnce([
        { species: "DOG", _count: { id: 2 } },
        { species: "CAT", _count: { id: 1 } },
      ]);
      mockPrisma.volunteer.groupBy.mockResolvedValue([]);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1/stats",
      });

      const body = JSON.parse(response.body);
      expect(body.data.animalsByStatus).toBeDefined();
      expect(body.data.animalsByStatus.available).toBe(2);
      expect(body.data.animalsByStatus.adopted).toBe(1);
    });

    it("should return 404 for non-existent shelter", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/non-existent-id/stats",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Shelter not found");
    });
  });

  describe("GET /api/shelters/:id/offers", () => {
    const mockOffers = [
      {
        id: "offer-1",
        shelterId: "shelter-1",
        type: "WALK",
        name: "Dog Walking",
        description: "Take our dogs for a walk",
        isPaid: false,
        hourlyRate: null,
        estimatedMinutes: 30,
        maxVolunteers: 5,
        status: "ACTIVE",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "offer-2",
        shelterId: "shelter-1",
        type: "CLEAN",
        name: "Kennel Cleaning",
        description: "Help clean the kennels",
        isPaid: true,
        hourlyRate: 15,
        estimatedMinutes: 60,
        maxVolunteers: 3,
        status: "ACTIVE",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    it("should return active offers for a shelter", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({ id: "shelter-1" });
      mockPrisma.offer.findMany.mockResolvedValue(mockOffers);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1/offers",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(2);
    });

    it("should transform offer types and status to lowercase", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({ id: "shelter-1" });
      mockPrisma.offer.findMany.mockResolvedValue(mockOffers);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1/offers",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].type).toBe("walk");
      expect(body.data[0].status).toBe("active");
      expect(body.data[1].type).toBe("clean");
    });

    it("should return 404 for non-existent shelter", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/non-existent-id/offers",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Shelter not found");
    });

    it("should return empty array when no active offers exist", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({ id: "shelter-1" });
      mockPrisma.offer.findMany.mockResolvedValue([]);

      const response = await app.inject({
        method: "GET",
        url: "/api/shelters/shelter-1/offers",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(0);
    });
  });
});
