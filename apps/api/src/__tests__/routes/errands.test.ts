import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Fastify, { FastifyInstance } from "fastify";
import errandsRoutes from "../../routes/errands.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    errand: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    shelter: {
      findUnique: vi.fn(),
    },
    offer: {
      findUnique: vi.fn(),
    },
    animal: {
      findUnique: vi.fn(),
    },
    volunteer: {
      findUnique: vi.fn(),
    },
    activityHistory: {
      findMany: vi.fn(),
    },
    skillAttestation: {
      findMany: vi.fn(),
    },
  },
}));

import prisma from "../../lib/prisma.js";

const mockPrisma = prisma as unknown as {
  errand: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  shelter: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  offer: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  animal: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  volunteer: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  activityHistory: {
    findMany: ReturnType<typeof vi.fn>;
  };
  skillAttestation: {
    findMany: ReturnType<typeof vi.fn>;
  };
};

describe("Errands API Routes", () => {
  let app: FastifyInstance;

  // Use valid UUIDs for all IDs
  const SHELTER_ID = "00000000-0000-0000-0000-000000000001";
  const OFFER_ID = "00000000-0000-0000-0000-000000000002";
  const ANIMAL_ID = "00000000-0000-0000-0000-000000000003";
  const ERRAND_ID = "00000000-0000-0000-0000-000000000004";
  const ERRAND_ID_2 = "00000000-0000-0000-0000-000000000005";
  const ERRAND_ID_3 = "00000000-0000-0000-0000-000000000006";
  const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000007";
  const USER_ID = "00000000-0000-0000-0000-000000000008";

  const mockErrand = {
    id: ERRAND_ID,
    volunteerId: null,
    shelterId: SHELTER_ID,
    offerId: OFFER_ID,
    animalId: ANIMAL_ID,
    status: "SCHEDULED",
    isPaid: false,
    hourlyRate: null,
    recurrenceType: "ONCE",
    scheduledDate: new Date("2025-01-15"),
    startTime: "09:00",
    endTime: "10:00",
    recurrenceEndDate: null,
    notes: "Morning walk",
    completedAt: null,
    cancelledAt: null,
    cancellationReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    volunteer: null,
    animal: {
      id: ANIMAL_ID,
      name: "Buddy",
      species: "DOG",
      imageUrl: null,
    },
    offer: {
      id: OFFER_ID,
      type: "WALK",
      name: "Dog Walking",
      description: "Take dogs for a walk",
      estimatedMinutes: 30,
    },
    shelter: {
      id: SHELTER_ID,
      name: "Happy Paws",
    },
  };

  const mockClaimedErrand = {
    ...mockErrand,
    id: ERRAND_ID_2,
    volunteerId: VOLUNTEER_ID,
    volunteer: {
      id: VOLUNTEER_ID,
      user: {
        id: USER_ID,
        name: "John Doe",
        email: "john@example.com",
      },
    },
  };

  const mockShelterWideErrand = {
    ...mockErrand,
    id: ERRAND_ID_3,
    animalId: null,
    animal: null,
  };

  beforeAll(async () => {
    app = Fastify();
    await app.register(errandsRoutes, { prefix: "/api/errands" });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/errands", () => {
    it("should return paginated list of errands", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand, mockClaimedErrand]);
      mockPrisma.errand.count.mockResolvedValue(2);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(2);
    });

    it("should transform status and types to lowercase", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand]);
      mockPrisma.errand.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].status).toBe("scheduled");
      expect(body.data[0].recurrenceType).toBe("once");
      expect(body.data[0].animal.species).toBe("dog");
      expect(body.data[0].offer.type).toBe("walk");
    });

    it("should filter by shelterId", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand]);
      mockPrisma.errand.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: `/api/errands?shelterId=${SHELTER_ID}`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
    });

    it("should filter by animalId including shelter-wide errands when flag is set", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand, mockShelterWideErrand]);
      mockPrisma.errand.count.mockResolvedValue(2);

      const response = await app.inject({
        method: "GET",
        url: `/api/errands?animalId=${ANIMAL_ID}&shelterId=${SHELTER_ID}&includeShelterwideForAnimal=true`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(2);
    });

    it("should filter for available errands", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand]);
      mockPrisma.errand.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands?available=true",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.length).toBe(1);
      expect(body.data[0].volunteerId).toBeNull();
    });

    it("should filter upcoming errands", async () => {
      mockPrisma.errand.findMany.mockResolvedValue([mockErrand]);
      mockPrisma.errand.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands?upcoming=true",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data[0].status).toBe("scheduled");
    });

    it("should filter past errands", async () => {
      const completedErrand = {
        ...mockErrand,
        status: "COMPLETED",
        completedAt: new Date(),
      };
      mockPrisma.errand.findMany.mockResolvedValue([completedErrand]);
      mockPrisma.errand.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands?past=true",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data[0].status).toBe("completed");
    });
  });

  describe("GET /api/errands/:id", () => {
    it("should return errand by ID with relations", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrand);

      const response = await app.inject({
        method: "GET",
        url: `/api/errands/${ERRAND_ID}`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe(ERRAND_ID);
      expect(body.data.animal.name).toBe("Buddy");
      expect(body.data.offer.name).toBe("Dog Walking");
    });

    it("should return 404 for non-existent errand", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/errands/00000000-0000-0000-0000-000000000099",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Errand not found");
    });
  });

  describe("POST /api/errands", () => {
    const NEW_ERRAND_ID = "00000000-0000-0000-0000-000000000010";

    it("should create a one-shot errand", async () => {
      const newErrand = {
        ...mockErrand,
        id: NEW_ERRAND_ID,
      };

      mockPrisma.shelter.findUnique.mockResolvedValue({ id: SHELTER_ID });
      mockPrisma.offer.findUnique.mockResolvedValue({ id: OFFER_ID, shelterId: SHELTER_ID });
      mockPrisma.animal.findUnique.mockResolvedValue({ id: ANIMAL_ID, shelterId: SHELTER_ID });
      mockPrisma.errand.create.mockResolvedValue(newErrand);

      const response = await app.inject({
        method: "POST",
        url: "/api/errands",
        payload: {
          shelterId: SHELTER_ID,
          offerId: OFFER_ID,
          animalId: ANIMAL_ID,
          scheduledDate: "2025-01-15",
          startTime: "09:00",
          endTime: "10:00",
          recurrenceType: "once",
          isPaid: false,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe(NEW_ERRAND_ID);
    });

    it("should create a recurring errand with end date", async () => {
      const recurringErrand = {
        ...mockErrand,
        id: "00000000-0000-0000-0000-000000000011",
        recurrenceType: "WEEKLY",
        recurrenceEndDate: new Date("2025-03-15"),
      };

      mockPrisma.shelter.findUnique.mockResolvedValue({ id: SHELTER_ID });
      mockPrisma.offer.findUnique.mockResolvedValue({ id: OFFER_ID, shelterId: SHELTER_ID });
      mockPrisma.errand.create.mockResolvedValue(recurringErrand);

      const response = await app.inject({
        method: "POST",
        url: "/api/errands",
        payload: {
          shelterId: SHELTER_ID,
          offerId: OFFER_ID,
          scheduledDate: "2025-01-15",
          startTime: "09:00",
          endTime: "10:00",
          recurrenceType: "weekly",
          recurrenceEndDate: "2025-03-15",
          isPaid: false,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.recurrenceType).toBe("weekly");
    });

    it("should return 404 when shelter not found", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "POST",
        url: "/api/errands",
        payload: {
          shelterId: "00000000-0000-0000-0000-000000000000",
          offerId: "00000000-0000-0000-0000-000000000001",
          scheduledDate: "2025-01-15",
          startTime: "09:00",
          endTime: "10:00",
          recurrenceType: "once",
          isPaid: false,
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Shelter not found");
    });

    it("should return 404 when offer not found or doesn't belong to shelter", async () => {
      mockPrisma.shelter.findUnique.mockResolvedValue({ id: "00000000-0000-0000-0000-000000000000" });
      mockPrisma.offer.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "POST",
        url: "/api/errands",
        payload: {
          shelterId: "00000000-0000-0000-0000-000000000000",
          offerId: "00000000-0000-0000-0000-000000000001",
          scheduledDate: "2025-01-15",
          startTime: "09:00",
          endTime: "10:00",
          recurrenceType: "once",
          isPaid: false,
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Offer not found or doesn't belong to this shelter");
    });
  });

  describe("POST /api/errands/:id/claim", () => {
    it("should claim an available errand", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue({
        ...mockErrand,
        offer: { maxVolunteers: 1 },
        animal: {
          ...mockErrand.animal,
          minLevel: 0,
          requiredSkills: null,
        },
      });
      mockPrisma.volunteer.findUnique.mockResolvedValue({ id: VOLUNTEER_ID });
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue(mockClaimedErrand);

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: {
          volunteerId: VOLUNTEER_ID,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.message).toBe("Errand claimed successfully");
    });

    it("should return 404 for non-existent errand", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "POST",
        url: "/api/errands/00000000-0000-0000-0000-000000000099/claim",
        payload: {
          volunteerId: VOLUNTEER_ID,
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Errand not found");
    });

    it("should return 400 when errand is not available", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue({
        ...mockErrand,
        status: "COMPLETED",
        offer: { maxVolunteers: 1 },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: {
          volunteerId: VOLUNTEER_ID,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Errand is not available for claiming");
    });

    it("should return 404 when volunteer not found", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue({
        ...mockErrand,
        offer: { maxVolunteers: 1 },
      });
      mockPrisma.volunteer.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: {
          volunteerId: "00000000-0000-0000-0000-000000000099",
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Volunteer not found");
    });

    it("should return 400 when volunteerId is missing", async () => {
      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: {},
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("volunteerId is required");
    });
  });
});
