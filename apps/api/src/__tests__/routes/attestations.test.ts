import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Fastify, { FastifyInstance } from "fastify";
import attestationsRoutes from "../../routes/attestations.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    volunteer: {
      findUnique: vi.fn(),
    },
    shelter: {
      findUnique: vi.fn(),
    },
    skillAttestation: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

// Mock autoVerify service
vi.mock("../../services/autoVerify.js", () => ({
  getVolunteerAttestations: vi.fn(),
  AUTO_VERIFY_THRESHOLDS: {
    dog_walking: 5,
    cat_care: 5,
    cleaning: 3,
    feeding: 3,
    grooming: 10,
    medical_assistance: 15,
    socialization: 5,
    training: 10,
    transport: 5,
    photography: 5,
    small_animal_care: 8,
    bird_care: 8,
  },
}));

import prisma from "../../lib/prisma.js";
import { getVolunteerAttestations } from "../../services/autoVerify.js";

const mockPrisma = prisma as unknown as {
  volunteer: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  shelter: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  skillAttestation: {
    findUnique: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
};

const mockGetVolunteerAttestations = getVolunteerAttestations as ReturnType<typeof vi.fn>;

describe("Attestations API Routes", () => {
  let app: FastifyInstance;

  const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000001";
  const SHELTER_ID = "00000000-0000-0000-0000-000000000002";
  const USER_ID = "00000000-0000-0000-0000-000000000003";
  const ATTESTATION_ID = "00000000-0000-0000-0000-000000000004";

  const mockVolunteer = {
    id: VOLUNTEER_ID,
    user: { id: USER_ID, name: "John Doe" },
  };

  const mockShelter = {
    id: SHELTER_ID,
    name: "Happy Paws Shelter",
  };

  beforeAll(async () => {
    app = Fastify();
    await app.register(attestationsRoutes, { prefix: "/api" });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/volunteers/:id/attestations", () => {
    it("should return all attestations for a volunteer", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockGetVolunteerAttestations.mockResolvedValue([
        {
          skill: "dog_walking",
          verified: true,
          verifiedAt: new Date(),
          autoVerified: true,
          verifiedByShelterId: null,
          activityCount: 7,
          threshold: 5,
          progressPercent: 100,
        },
        {
          skill: "feeding",
          verified: false,
          verifiedAt: null,
          autoVerified: false,
          verifiedByShelterId: null,
          activityCount: 2,
          threshold: 3,
          progressPercent: 67,
        },
      ]);

      const response = await app.inject({
        method: "GET",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.volunteer.id).toBe(VOLUNTEER_ID);
      expect(body.data.attestations).toHaveLength(12); // All skill types
      expect(body.data.summary.total).toBe(12);
      expect(body.data.summary.verified).toBe(1);
    });

    it("should return 404 for non-existent volunteer", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers/00000000-0000-0000-0000-000000000099/attestations",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Volunteer not found");
    });

    it("should include all skill types even without attestations", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockGetVolunteerAttestations.mockResolvedValue([]);

      const response = await app.inject({
        method: "GET",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.attestations).toHaveLength(12);
      body.data.attestations.forEach((att: { verified: boolean; progressPercent: number }) => {
        expect(att.verified).toBe(false);
        expect(att.progressPercent).toBe(0);
      });
    });
  });

  describe("POST /api/volunteers/:id/attestations", () => {
    it("should create a new attestation", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.skillAttestation.findUnique.mockResolvedValue(null);
      mockPrisma.skillAttestation.create.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 0,
        verified: false,
        autoVerified: false,
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations`,
        payload: {
          skill: "dog_walking",
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.skill).toBe("dog_walking");
      expect(body.data.progressPercent).toBe(0);
    });

    it("should return existing attestation if already exists", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 3,
        verified: false,
        autoVerified: false,
      });

      const response = await app.inject({
        method: "POST",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations`,
        payload: {
          skill: "dog_walking",
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.message).toBe("Attestation already exists");
      expect(body.data.activityCount).toBe(3);
    });

    it("should return 400 for invalid skill type", async () => {
      const response = await app.inject({
        method: "POST",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations`,
        payload: {
          skill: "invalid_skill",
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toContain("Invalid skill type");
    });

    it("should return 404 for non-existent volunteer", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "POST",
        url: "/api/volunteers/00000000-0000-0000-0000-000000000099/attestations",
        payload: {
          skill: "dog_walking",
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Volunteer not found");
    });
  });

  describe("PUT /api/volunteers/:id/attestations/:skill/verify", () => {
    it("should verify a skill by shelter", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.shelter.findUnique.mockResolvedValue(mockShelter);
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2,
        verified: false,
        autoVerified: false,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2,
        verified: true,
        autoVerified: false,
        verifiedByShelterId: SHELTER_ID,
        verifiedAt: new Date(),
      });

      const response = await app.inject({
        method: "PUT",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
        payload: {
          shelterId: SHELTER_ID,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.verified).toBe(true);
      expect(body.data.autoVerified).toBe(false);
      expect(body.message).toBe("Skill verified successfully");
    });

    it("should create and verify attestation if it doesn't exist", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.shelter.findUnique.mockResolvedValue(mockShelter);
      mockPrisma.skillAttestation.findUnique.mockResolvedValue(null);
      mockPrisma.skillAttestation.create.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "grooming",
        activityCount: 0,
        verified: true,
        autoVerified: false,
        verifiedByShelterId: SHELTER_ID,
        verifiedAt: new Date(),
      });

      const response = await app.inject({
        method: "PUT",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/grooming/verify`,
        payload: {
          shelterId: SHELTER_ID,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.verified).toBe(true);
    });

    it("should return message if already shelter-verified", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.shelter.findUnique.mockResolvedValue(mockShelter);
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 5,
        verified: true,
        autoVerified: false, // Shelter verified
        verifiedByShelterId: SHELTER_ID,
      });

      const response = await app.inject({
        method: "PUT",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
        payload: {
          shelterId: SHELTER_ID,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.message).toBe("Skill already verified by shelter");
    });

    it("should return 404 for non-existent shelter", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.shelter.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "PUT",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
        payload: {
          shelterId: "00000000-0000-0000-0000-000000000099",
        },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Shelter not found");
    });

    it("should return 400 for invalid skill", async () => {
      const response = await app.inject({
        method: "PUT",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/invalid_skill/verify`,
        payload: {
          shelterId: SHELTER_ID,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain("Invalid skill type");
    });
  });

  describe("DELETE /api/volunteers/:id/attestations/:skill/verify", () => {
    it("should revoke shelter verification", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2, // Below threshold
        verified: true,
        autoVerified: false,
        verifiedByShelterId: SHELTER_ID,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2,
        verified: false,
        autoVerified: false,
        verifiedByShelterId: null,
        verifiedAt: null,
      });

      const response = await app.inject({
        method: "DELETE",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.verified).toBe(false);
      expect(body.message).toBe("Skill verification revoked");
    });

    it("should keep verified if meets auto-verify threshold after revocation", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 7, // Above threshold of 5
        verified: true,
        autoVerified: false, // Originally shelter verified
        verifiedByShelterId: SHELTER_ID,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 7,
        verified: true, // Still verified due to threshold
        autoVerified: true, // Now auto-verified
        verifiedByShelterId: null,
        verifiedAt: expect.any(Date),
      });

      const response = await app.inject({
        method: "DELETE",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.verified).toBe(true);
      expect(body.data.autoVerified).toBe(true);
      expect(body.message).toContain("remains verified due to activity threshold");
    });

    it("should not allow revoking auto-verified skills", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 10,
        verified: true,
        autoVerified: true, // Auto-verified
        verifiedByShelterId: null,
      });

      const response = await app.inject({
        method: "DELETE",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain("Cannot revoke auto-verified skills");
    });

    it("should return 404 for non-existent attestation", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "DELETE",
        url: `/api/volunteers/${VOLUNTEER_ID}/attestations/dog_walking/verify`,
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Attestation not found");
    });
  });
});
