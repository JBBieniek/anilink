import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  AUTO_VERIFY_THRESHOLDS,
  getSkillForActivity,
  updateAttestationForActivity,
  checkVolunteerSkills,
  getVolunteerAttestations,
} from "../../services/autoVerify.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    skillAttestation: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

import prisma from "../../lib/prisma.js";

const mockPrisma = prisma as unknown as {
  skillAttestation: {
    findUnique: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
};

describe("Auto-Verify Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("AUTO_VERIFY_THRESHOLDS", () => {
    it("should have thresholds for all expected skills", () => {
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("dog_walking");
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("cat_care");
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("cleaning");
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("feeding");
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("grooming");
      expect(AUTO_VERIFY_THRESHOLDS).toHaveProperty("medical_assistance");
    });

    it("should have cleaning and feeding as easiest to verify", () => {
      expect(AUTO_VERIFY_THRESHOLDS.cleaning).toBe(3);
      expect(AUTO_VERIFY_THRESHOLDS.feeding).toBe(3);
    });

    it("should have medical_assistance as hardest to verify", () => {
      const values = Object.values(AUTO_VERIFY_THRESHOLDS);
      expect(AUTO_VERIFY_THRESHOLDS.medical_assistance).toBe(Math.max(...values));
    });
  });

  describe("getSkillForActivity", () => {
    it("should map WALK to dog_walking", () => {
      expect(getSkillForActivity("WALK")).toBe("dog_walking");
      expect(getSkillForActivity("walk")).toBe("dog_walking");
    });

    it("should map FEED to feeding", () => {
      expect(getSkillForActivity("FEED")).toBe("feeding");
      expect(getSkillForActivity("feed")).toBe("feeding");
    });

    it("should map CLEAN to cleaning", () => {
      expect(getSkillForActivity("CLEAN")).toBe("cleaning");
      expect(getSkillForActivity("clean")).toBe("cleaning");
    });

    it("should map GROOM to grooming", () => {
      expect(getSkillForActivity("GROOM")).toBe("grooming");
      expect(getSkillForActivity("groom")).toBe("grooming");
    });

    it("should map PLAY to socialization", () => {
      expect(getSkillForActivity("PLAY")).toBe("socialization");
      expect(getSkillForActivity("play")).toBe("socialization");
    });

    it("should map MEDICAL to medical_assistance", () => {
      expect(getSkillForActivity("MEDICAL")).toBe("medical_assistance");
      expect(getSkillForActivity("medical")).toBe("medical_assistance");
    });

    it("should map TRANSPORT to transport", () => {
      expect(getSkillForActivity("TRANSPORT")).toBe("transport");
    });

    it("should map TRAINING to training", () => {
      expect(getSkillForActivity("TRAINING")).toBe("training");
    });

    it("should map PHOTO to photography", () => {
      expect(getSkillForActivity("PHOTO")).toBe("photography");
    });

    it("should map OTHER to socialization", () => {
      expect(getSkillForActivity("OTHER")).toBe("socialization");
    });

    it("should return null for unknown activity types", () => {
      expect(getSkillForActivity("UNKNOWN")).toBeNull();
      expect(getSkillForActivity("random")).toBeNull();
    });
  });

  describe("updateAttestationForActivity", () => {
    const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000001";
    const ATTESTATION_ID = "00000000-0000-0000-0000-000000000002";

    it("should return null for unmapped activity types", async () => {
      const result = await updateAttestationForActivity(VOLUNTEER_ID, "UNKNOWN");
      expect(result).toBeNull();
      expect(mockPrisma.skillAttestation.findUnique).not.toHaveBeenCalled();
    });

    it("should create new attestation if none exists", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue(null);
      mockPrisma.skillAttestation.create.mockResolvedValue({
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 1,
        verified: false,
        autoVerified: false,
      });

      const result = await updateAttestationForActivity(VOLUNTEER_ID, "WALK");

      expect(result).toEqual({
        skill: "dog_walking",
        activityCount: 1,
        autoVerified: false,
      });
      expect(mockPrisma.skillAttestation.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          volunteerId: VOLUNTEER_ID,
          skill: "dog_walking",
          activityCount: 1,
          verified: false,
          autoVerified: false,
        }),
      });
    });

    it("should increment activity count for existing attestation", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2,
        verified: false,
        autoVerified: false,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        activityCount: 3,
        verified: false,
        autoVerified: false,
      });

      const result = await updateAttestationForActivity(VOLUNTEER_ID, "WALK");

      expect(result).toEqual({
        skill: "dog_walking",
        activityCount: 3,
        autoVerified: false,
      });
    });

    it("should auto-verify when threshold is met", async () => {
      // dog_walking threshold is 5
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 4, // Will become 5 with this activity
        verified: false,
        autoVerified: false,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        activityCount: 5,
        verified: true,
        autoVerified: true,
      });

      const result = await updateAttestationForActivity(VOLUNTEER_ID, "WALK");

      expect(result?.autoVerified).toBe(true);
      expect(mockPrisma.skillAttestation.update).toHaveBeenCalledWith({
        where: { id: ATTESTATION_ID },
        data: expect.objectContaining({
          activityCount: 5,
          verified: true,
          autoVerified: true,
        }),
      });
    });

    it("should not auto-verify when below threshold", async () => {
      // dog_walking threshold is 5
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 2,
        verified: false,
        autoVerified: false,
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        activityCount: 3,
        verified: false,
        autoVerified: false,
      });

      const result = await updateAttestationForActivity(VOLUNTEER_ID, "WALK");

      expect(result?.autoVerified).toBe(false);
    });

    it("should just increment count for already verified skill", async () => {
      mockPrisma.skillAttestation.findUnique.mockResolvedValue({
        id: ATTESTATION_ID,
        volunteerId: VOLUNTEER_ID,
        skill: "dog_walking",
        activityCount: 10,
        verified: true,
        autoVerified: false, // Shelter verified
      });
      mockPrisma.skillAttestation.update.mockResolvedValue({
        activityCount: 11,
      });

      const result = await updateAttestationForActivity(VOLUNTEER_ID, "WALK");

      expect(result).toEqual({
        skill: "dog_walking",
        activityCount: 11,
        autoVerified: false,
      });
    });
  });

  describe("checkVolunteerSkills", () => {
    const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000001";

    it("should return eligible with no required skills", async () => {
      const result = await checkVolunteerSkills(VOLUNTEER_ID, []);

      expect(result.eligible).toBe(true);
      expect(result.verifiedSkills).toEqual([]);
      expect(result.missingSkills).toEqual([]);
    });

    it("should return eligible when all skills are verified", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([
        { skill: "dog_walking" },
        { skill: "feeding" },
      ]);

      const result = await checkVolunteerSkills(VOLUNTEER_ID, ["dog_walking", "feeding"]);

      expect(result.eligible).toBe(true);
      expect(result.verifiedSkills).toContain("dog_walking");
      expect(result.verifiedSkills).toContain("feeding");
      expect(result.missingSkills).toEqual([]);
    });

    it("should return ineligible with missing skills", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([
        { skill: "dog_walking" },
      ]);

      const result = await checkVolunteerSkills(VOLUNTEER_ID, ["dog_walking", "medical_assistance"]);

      expect(result.eligible).toBe(false);
      expect(result.verifiedSkills).toContain("dog_walking");
      expect(result.missingSkills).toContain("medical_assistance");
    });

    it("should return ineligible when no skills are verified", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);

      const result = await checkVolunteerSkills(VOLUNTEER_ID, ["grooming"]);

      expect(result.eligible).toBe(false);
      expect(result.verifiedSkills).toEqual([]);
      expect(result.missingSkills).toContain("grooming");
    });

    it("should query only required skills from database", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);

      await checkVolunteerSkills(VOLUNTEER_ID, ["dog_walking", "feeding"]);

      expect(mockPrisma.skillAttestation.findMany).toHaveBeenCalledWith({
        where: {
          volunteerId: VOLUNTEER_ID,
          skill: { in: ["dog_walking", "feeding"] },
          verified: true,
        },
        select: {
          skill: true,
        },
      });
    });
  });

  describe("getVolunteerAttestations", () => {
    const VOLUNTEER_ID = "00000000-0000-0000-0000-000000000001";

    it("should return empty array when no attestations", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([]);

      const result = await getVolunteerAttestations(VOLUNTEER_ID);

      expect(result).toEqual([]);
    });

    it("should return attestations with progress info", async () => {
      const mockDate = new Date("2025-01-01");
      mockPrisma.skillAttestation.findMany.mockResolvedValue([
        {
          skill: "dog_walking",
          verified: true,
          verifiedAt: mockDate,
          autoVerified: true,
          verifiedByShelterId: null,
          activityCount: 7,
        },
        {
          skill: "feeding",
          verified: false,
          verifiedAt: null,
          autoVerified: false,
          verifiedByShelterId: null,
          activityCount: 2,
        },
      ]);

      const result = await getVolunteerAttestations(VOLUNTEER_ID);

      expect(result).toHaveLength(2);

      // Verified skill
      const dogWalking = result.find(a => a.skill === "dog_walking");
      expect(dogWalking?.verified).toBe(true);
      expect(dogWalking?.progressPercent).toBe(100);
      expect(dogWalking?.threshold).toBe(5); // dog_walking threshold

      // In-progress skill
      const feeding = result.find(a => a.skill === "feeding");
      expect(feeding?.verified).toBe(false);
      expect(feeding?.activityCount).toBe(2);
      expect(feeding?.threshold).toBe(3); // feeding threshold
      expect(feeding?.progressPercent).toBe(67); // 2/3 = 66.67% -> 67%
    });

    it("should calculate progress correctly for unverified skills", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([
        {
          skill: "grooming",
          verified: false,
          verifiedAt: null,
          autoVerified: false,
          verifiedByShelterId: null,
          activityCount: 5, // threshold is 10
        },
      ]);

      const result = await getVolunteerAttestations(VOLUNTEER_ID);

      expect(result[0].progressPercent).toBe(50); // 5/10 = 50%
    });

    it("should cap progress at 100% for verified skills", async () => {
      mockPrisma.skillAttestation.findMany.mockResolvedValue([
        {
          skill: "dog_walking",
          verified: true,
          verifiedAt: new Date(),
          autoVerified: true,
          verifiedByShelterId: null,
          activityCount: 20, // Way over threshold of 5
        },
      ]);

      const result = await getVolunteerAttestations(VOLUNTEER_ID);

      expect(result[0].progressPercent).toBe(100);
    });
  });
});
