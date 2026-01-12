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

// Mock autoVerify service
vi.mock("../../services/autoVerify.js", () => ({
  checkVolunteerSkills: vi.fn(),
}));

import prisma from "../../lib/prisma.js";
import { checkVolunteerSkills } from "../../services/autoVerify.js";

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

const mockCheckVolunteerSkills = checkVolunteerSkills as ReturnType<typeof vi.fn>;

describe("Errand Claim Validation", () => {
  let app: FastifyInstance;

  const SHELTER_ID = "00000000-0000-0000-0000-000000000001";
  const OFFER_ID = "00000000-0000-0000-0000-000000000002";
  const ANIMAL_ID = "00000000-0000-0000-0000-000000000003";
  const ERRAND_ID = "00000000-0000-0000-0000-000000000004";
  const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000005";
  const USER_ID = "00000000-0000-0000-0000-000000000006";

  // Base errand without animal requirements
  const mockErrandNoRequirements = {
    id: ERRAND_ID,
    volunteerId: null,
    shelterId: SHELTER_ID,
    offerId: OFFER_ID,
    animalId: ANIMAL_ID,
    status: "SCHEDULED",
    recurrenceType: "ONCE",
    isPaid: false,
    scheduledDate: new Date("2025-02-01"),
    startTime: "09:00",
    endTime: "10:00",
    offer: { maxVolunteers: 1 },
    animal: {
      id: ANIMAL_ID,
      name: "Buddy",
      species: "DOG",
      minLevel: 0,
      requiredSkills: null,
    },
  };

  // Errand with level requirement
  const mockErrandWithLevel = {
    ...mockErrandNoRequirements,
    animal: {
      id: ANIMAL_ID,
      name: "Max",
      species: "DOG",
      minLevel: 5,
      requiredSkills: null,
    },
  };

  // Errand with skill requirements
  const mockErrandWithSkills = {
    ...mockErrandNoRequirements,
    animal: {
      id: ANIMAL_ID,
      name: "Rocky",
      species: "DOG",
      minLevel: 0,
      requiredSkills: JSON.stringify(["dog_walking", "training"]),
    },
  };

  // Errand with both level and skill requirements
  const mockErrandWithBoth = {
    ...mockErrandNoRequirements,
    animal: {
      id: ANIMAL_ID,
      name: "Duke",
      species: "DOG",
      minLevel: 7,
      requiredSkills: JSON.stringify(["dog_walking", "medical_assistance"]),
    },
  };

  // Shelter-wide errand (no animal)
  const mockShelterWideErrand = {
    ...mockErrandNoRequirements,
    animalId: null,
    animal: null,
  };

  const mockVolunteer = {
    id: VOLUNTEER_ID,
    userId: USER_ID,
    shelterId: SHELTER_ID,
    status: "ACTIVE",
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
    // Default: volunteer exists
    mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
    // Default: no skills required or volunteer has all skills
    mockCheckVolunteerSkills.mockResolvedValue({
      eligible: true,
      verifiedSkills: [],
      missingSkills: [],
    });
  });

  describe("Level validation", () => {
    it("should allow claiming errand with no level requirement", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandNoRequirements);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...mockErrandNoRequirements,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });

    it("should reject claim when volunteer level is too low", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithLevel);
      // Return activities that give ~300 XP (level 2)
      mockPrisma.activityHistory.findMany.mockResolvedValue([
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
      ]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toContain("level 5");
      expect(body.error).toContain("level 2");
    });

    it("should allow claim when volunteer meets level requirement", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithLevel);
      // Return activities that give ~1800 XP (level 5+)
      const activities = [];
      for (let i = 0; i < 30; i++) {
        activities.push({ durationMinutes: 60, activityType: "WALK" });
      }
      mockPrisma.activityHistory.findMany.mockResolvedValue(activities);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...mockErrandWithLevel,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });
  });

  describe("Skill validation", () => {
    it("should reject claim when volunteer is missing required skills", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithSkills);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      // Mock skill check to return ineligible
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: false,
        verifiedSkills: ["dog_walking"],
        missingSkills: ["training"],
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toContain("training");
    });

    it("should allow claim when volunteer has all required skills", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithSkills);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      // Mock skill check to return eligible
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: true,
        verifiedSkills: ["dog_walking", "training"],
        missingSkills: [],
      });
      mockPrisma.errand.update.mockResolvedValue({
        ...mockErrandWithSkills,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });

    it("should reject claim when volunteer has no verified skills", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithSkills);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      // Mock skill check to return ineligible with all missing
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: false,
        verifiedSkills: [],
        missingSkills: ["dog_walking", "training"],
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toContain("dog walking");
      expect(body.error).toContain("training");
    });
  });

  describe("Combined level and skill validation", () => {
    it("should reject when level is met but skills are missing", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithBoth);
      // High XP for level 7+
      const activities = [];
      for (let i = 0; i < 50; i++) {
        activities.push({ durationMinutes: 60, activityType: "WALK" });
      }
      mockPrisma.activityHistory.findMany.mockResolvedValue(activities);
      // Mock skill check to return ineligible
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: false,
        verifiedSkills: ["dog_walking"],
        missingSkills: ["medical_assistance"],
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain("medical assistance");
    });

    it("should reject when skills are met but level is too low", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithBoth);
      // Low XP
      mockPrisma.activityHistory.findMany.mockResolvedValue([
        { durationMinutes: 60, activityType: "WALK" },
      ]);
      // Skills would be fine, but level check happens first
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: true,
        verifiedSkills: ["dog_walking", "medical_assistance"],
        missingSkills: [],
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain("level 7");
    });

    it("should allow claim when both level and skills are met", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockErrandWithBoth);
      // High XP for level 7+ (~4200 XP = level 8)
      const activities = [];
      for (let i = 0; i < 70; i++) {
        activities.push({ durationMinutes: 60, activityType: "WALK" });
      }
      mockPrisma.activityHistory.findMany.mockResolvedValue(activities);
      // Mock skill check to return eligible
      mockCheckVolunteerSkills.mockResolvedValue({
        eligible: true,
        verifiedSkills: ["dog_walking", "medical_assistance"],
        missingSkills: [],
      });
      mockPrisma.errand.update.mockResolvedValue({
        ...mockErrandWithBoth,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });
  });

  describe("Shelter-wide errands (no animal)", () => {
    it("should allow claiming shelter-wide errand without validation", async () => {
      mockPrisma.errand.findUnique.mockResolvedValue(mockShelterWideErrand);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...mockShelterWideErrand,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "CLEAN", name: "Facility Cleaning" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });
  });

  describe("Edge cases", () => {
    it("should handle minLevel of 0 (no requirement)", async () => {
      const errandLevel0 = {
        ...mockErrandNoRequirements,
        animal: {
          ...mockErrandNoRequirements.animal,
          minLevel: 0,
        },
      };
      mockPrisma.errand.findUnique.mockResolvedValue(errandLevel0);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...errandLevel0,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
    });

    it("should handle empty requiredSkills array", async () => {
      const errandEmptySkills = {
        ...mockErrandNoRequirements,
        animal: {
          ...mockErrandNoRequirements.animal,
          requiredSkills: JSON.stringify([]),
        },
      };
      mockPrisma.errand.findUnique.mockResolvedValue(errandEmptySkills);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...errandEmptySkills,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
    });

    it("should handle null minLevel", async () => {
      const errandNullLevel = {
        ...mockErrandNoRequirements,
        animal: {
          ...mockErrandNoRequirements.animal,
          minLevel: null,
        },
      };
      mockPrisma.errand.findUnique.mockResolvedValue(errandNullLevel);
      mockPrisma.activityHistory.findMany.mockResolvedValue([]);
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);
      mockPrisma.errand.update.mockResolvedValue({
        ...errandNullLevel,
        volunteerId: VOLUNTEER_ID,
        volunteer: {
          id: VOLUNTEER_ID,
          user: { id: USER_ID, name: "Test User", email: "test@example.com" },
        },
        offer: { id: OFFER_ID, type: "WALK", name: "Dog Walking" },
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/errands/${ERRAND_ID}/claim`,
        payload: { volunteerId: VOLUNTEER_ID },
      });

      expect(response.statusCode).toBe(200);
    });
  });
});
