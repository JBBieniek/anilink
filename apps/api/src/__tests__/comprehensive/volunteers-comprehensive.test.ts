/**
 * COMPREHENSIVE VOLUNTEER TESTS
 * Tests all volunteer functionality, edge cases, error handling, and business logic
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PrismaClient } from "../../generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: "file:./prisma/test.db",
});

const prisma = new PrismaClient({ adapter });

describe("Volunteers - Comprehensive Tests", () => {
  let shelterId: string;
  let userId1: string;
  let userId2: string;

  beforeAll(async () => {
    // Clean test data
    await prisma.volunteer.deleteMany();
    await prisma.user.deleteMany({ where: { role: "VOLUNTEER" } });
    await prisma.shelter.deleteMany({ where: { name: { contains: "TEST_" } } });

    // Create test shelter
    const shelter = await prisma.shelter.create({
      data: {
        name: "TEST_Volunteer_Shelter",
        address: "123 Test St",
        city: "Test City",
        country: "USA",
        email: "test@shelter.com",
      },
    });
    shelterId = shelter.id;

    // Create test users
    const user1 = await prisma.user.create({
      data: {
        email: "volunteer1@test.com",
        name: "Test Volunteer 1",
        role: "VOLUNTEER",
      },
    });
    userId1 = user1.id;

    const user2 = await prisma.user.create({
      data: {
        email: "volunteer2@test.com",
        name: "Test Volunteer 2",
        role: "VOLUNTEER",
      },
    });
    userId2 = user2.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.volunteer.deleteMany();
    await prisma.user.deleteMany({ where: { id: { in: [userId1, userId2] } } });
    await prisma.shelter.deleteMany({ where: { id: shelterId } });
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean volunteers between tests
    await prisma.volunteer.deleteMany();
  });

  describe("Volunteer Creation", () => {
    it("should create volunteer with minimal required fields", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "PENDING",
          grade: 0,
        },
      });

      expect(volunteer).toBeDefined();
      expect(volunteer.status).toBe("PENDING");
      expect(volunteer.grade).toBe(0);
      expect(volunteer.skills).toBeNull();
      expect(volunteer.availability).toBeNull();
    });

    it("should create volunteer with all optional fields", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 5,
          skills: JSON.stringify(["dog_walking", "cat_care", "feeding"]),
          availability: JSON.stringify({
            monday: [{ start: "09:00", end: "17:00" }],
            wednesday: [{ start: "09:00", end: "17:00" }],
          }),
          emergencyContact: "+1-555-1234",
          notes: "Experienced with large dogs",
        },
      });

      expect(volunteer).toBeDefined();
      expect(volunteer.status).toBe("ACTIVE");
      expect(volunteer.grade).toBe(5);
      expect(volunteer.emergencyContact).toBe("+1-555-1234");
      expect(volunteer.notes).toBe("Experienced with large dogs");
    });

    it("should prevent duplicate volunteer for same user-shelter combination", async () => {
      await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      // Attempt to create duplicate
      await expect(
        prisma.volunteer.create({
          data: {
            userId: userId1,
            shelterId,
            status: "PENDING",
            grade: 0,
          },
        })
      ).rejects.toThrow();
    });

    it("should allow same user to volunteer at different shelters", async () => {
      const shelter2 = await prisma.shelter.create({
        data: {
          name: "TEST_Second_Shelter",
          address: "456 Test Ave",
          city: "Test City 2",
          country: "USA",
          email: "test2@shelter.com",
        },
      });

      const vol1 = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      const vol2 = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId: shelter2.id,
          status: "PENDING",
          grade: 0,
        },
      });

      expect(vol1.id).not.toBe(vol2.id);
      expect(vol1.shelterId).not.toBe(vol2.shelterId);

      // Cleanup
      await prisma.shelter.delete({ where: { id: shelter2.id } });
    });
  });

  describe("Volunteer Status Transitions", () => {
    it("should transition from PENDING to ACTIVE", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "PENDING",
          grade: 0,
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "ACTIVE",
          verifiedAt: new Date(),
        },
      });

      expect(updated.status).toBe("ACTIVE");
      expect(updated.verifiedAt).not.toBeNull();
    });

    it("should transition from ACTIVE to INACTIVE", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "INACTIVE",
          notes: "Temporarily unavailable",
        },
      });

      expect(updated.status).toBe("INACTIVE");
    });

    it("should transition from ACTIVE to SUSPENDED with reason", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "SUSPENDED",
          notes: "Policy violation - missed 3 scheduled errands",
        },
      });

      expect(updated.status).toBe("SUSPENDED");
      expect(updated.notes).toContain("Policy violation");
    });

    it("should allow INACTIVE to return to ACTIVE", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "INACTIVE",
          grade: 0,
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "ACTIVE",
        },
      });

      expect(updated.status).toBe("ACTIVE");
    });
  });

  describe("Volunteer Skills Management", () => {
    it("should store and retrieve skills as JSON", async () => {
      const skills = ["dog_walking", "cat_care", "feeding", "grooming"];
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          skills: JSON.stringify(skills),
        },
      });

      const retrieved = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
      });

      const parsedSkills = JSON.parse(retrieved!.skills as string);
      expect(parsedSkills).toEqual(skills);
      expect(parsedSkills).toHaveLength(4);
    });

    it("should handle empty skills array", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          skills: JSON.stringify([]),
        },
      });

      const retrieved = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
      });

      const parsedSkills = JSON.parse(retrieved!.skills as string);
      expect(parsedSkills).toEqual([]);
      expect(parsedSkills).toHaveLength(0);
    });

    it("should update skills correctly", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          skills: JSON.stringify(["dog_walking"]),
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          skills: JSON.stringify(["dog_walking", "cat_care", "medical_assistance"]),
        },
      });

      const parsedSkills = JSON.parse(updated.skills as string);
      expect(parsedSkills).toHaveLength(3);
      expect(parsedSkills).toContain("medical_assistance");
    });
  });

  describe("Volunteer Availability Management", () => {
    it("should store complex availability schedule", async () => {
      const availability = {
        monday: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "18:00" }],
        wednesday: [{ start: "09:00", end: "17:00" }],
        friday: [{ start: "10:00", end: "15:00" }],
        saturday: [{ start: "08:00", end: "16:00" }],
      };

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          availability: JSON.stringify(availability),
        },
      });

      const retrieved = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
      });

      const parsedAvailability = JSON.parse(retrieved!.availability as string);
      expect(parsedAvailability).toEqual(availability);
      expect(parsedAvailability.monday).toHaveLength(2);
      expect(parsedAvailability.saturday[0].start).toBe("08:00");
    });

    it("should handle weekend-only availability", async () => {
      const availability = {
        saturday: [{ start: "08:00", end: "18:00" }],
        sunday: [{ start: "08:00", end: "18:00" }],
      };

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          availability: JSON.stringify(availability),
        },
      });

      const parsedAvailability = JSON.parse(volunteer.availability as string);
      expect(Object.keys(parsedAvailability)).toHaveLength(2);
      expect(parsedAvailability.saturday).toBeDefined();
      expect(parsedAvailability.monday).toBeUndefined();
    });

    it("should update availability schedule", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          availability: JSON.stringify({
            monday: [{ start: "09:00", end: "17:00" }],
          }),
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          availability: JSON.stringify({
            tuesday: [{ start: "10:00", end: "16:00" }],
            thursday: [{ start: "10:00", end: "16:00" }],
          }),
        },
      });

      const parsedAvailability = JSON.parse(updated.availability as string);
      expect(parsedAvailability.monday).toBeUndefined();
      expect(parsedAvailability.tuesday).toBeDefined();
      expect(parsedAvailability.thursday).toBeDefined();
    });
  });

  describe("Volunteer Grade/Level System", () => {
    it("should start with grade 0 for new volunteers", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "PENDING",
          grade: 0,
        },
      });

      expect(volunteer.grade).toBe(0);
    });

    it("should allow grade progression from 0 to 10", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      for (let grade = 1; grade <= 10; grade++) {
        const updated = await prisma.volunteer.update({
          where: { id: volunteer.id },
          data: { grade },
        });

        expect(updated.grade).toBe(grade);
      }
    });

    it("should handle grade 10 (maximum)", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 10,
        },
      });

      expect(volunteer.grade).toBe(10);
    });

    it("should not allow negative grades", async () => {
      await expect(
        prisma.volunteer.create({
          data: {
            userId: userId1,
            shelterId,
            status: "ACTIVE",
            grade: -1,
          },
        })
      ).rejects.toThrow();
    });
  });

  describe("Volunteer Queries and Filters", () => {
    beforeEach(async () => {
      // Create test volunteers with various states
      await prisma.volunteer.createMany({
        data: [
          { userId: userId1, shelterId, status: "ACTIVE", grade: 5 },
          { userId: userId2, shelterId, status: "PENDING", grade: 0 },
        ],
      });
    });

    it("should filter volunteers by status", async () => {
      const activeVolunteers = await prisma.volunteer.findMany({
        where: { status: "ACTIVE" },
      });

      expect(activeVolunteers).toHaveLength(1);
      expect(activeVolunteers[0].status).toBe("ACTIVE");
    });

    it("should filter volunteers by shelter", async () => {
      const shelterVolunteers = await prisma.volunteer.findMany({
        where: { shelterId },
      });

      expect(shelterVolunteers.length).toBeGreaterThanOrEqual(2);
    });

    it("should filter volunteers by grade range", async () => {
      const experiencedVolunteers = await prisma.volunteer.findMany({
        where: {
          grade: {
            gte: 5,
          },
        },
      });

      expect(experiencedVolunteers).toHaveLength(1);
      expect(experiencedVolunteers[0].grade).toBeGreaterThanOrEqual(5);
    });

    it("should combine multiple filters", async () => {
      const results = await prisma.volunteer.findMany({
        where: {
          shelterId,
          status: "ACTIVE",
          grade: {
            gte: 3,
          },
        },
      });

      expect(results).toHaveLength(1);
      results.forEach((v) => {
        expect(v.status).toBe("ACTIVE");
        expect(v.grade).toBeGreaterThanOrEqual(3);
      });
    });
  });

  describe("Volunteer Emergency Contact", () => {
    it("should store emergency contact information", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          emergencyContact: "+1-555-9876",
        },
      });

      expect(volunteer.emergencyContact).toBe("+1-555-9876");
    });

    it("should allow null emergency contact", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      expect(volunteer.emergencyContact).toBeNull();
    });

    it("should update emergency contact", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          emergencyContact: "+1-555-1111",
        },
      });

      const updated = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          emergencyContact: "+1-555-2222",
        },
      });

      expect(updated.emergencyContact).toBe("+1-555-2222");
    });
  });

  describe("Volunteer Notes", () => {
    it("should store volunteer notes", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          notes: "Prefers working with large dogs. Allergic to cats.",
        },
      });

      expect(volunteer.notes).toContain("large dogs");
      expect(volunteer.notes).toContain("Allergic to cats");
    });

    it("should handle long notes", async () => {
      const longNote = "A".repeat(1000);
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          notes: longNote,
        },
      });

      expect(volunteer.notes).toHaveLength(1000);
    });

    it("should allow null notes", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      expect(volunteer.notes).toBeNull();
    });
  });

  describe("Volunteer Relations", () => {
    it("should include user information when queried", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      const withUser = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
        include: {
          user: true,
        },
      });

      expect(withUser?.user).toBeDefined();
      expect(withUser?.user.email).toBe("volunteer1@test.com");
      expect(withUser?.user.name).toBe("Test Volunteer 1");
    });

    it("should include shelter information when queried", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      const withShelter = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
        include: {
          shelter: true,
        },
      });

      expect(withShelter?.shelter).toBeDefined();
      expect(withShelter?.shelter.name).toBe("TEST_Volunteer_Shelter");
    });

    it("should cascade delete when user is deleted", async () => {
      const tempUser = await prisma.user.create({
        data: {
          email: "temp@test.com",
          name: "Temp User",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: tempUser.id,
          shelterId,
          status: "ACTIVE",
          grade: 0,
        },
      });

      // Delete user
      await prisma.user.delete({ where: { id: tempUser.id } });

      // Volunteer should be deleted
      const deletedVolunteer = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
      });

      expect(deletedVolunteer).toBeNull();
    });
  });

  describe("Volunteer Verification", () => {
    it("should track verification timestamp", async () => {
      const beforeVerification = new Date();

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "PENDING",
          grade: 0,
        },
      });

      expect(volunteer.verifiedAt).toBeNull();

      const verified = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "ACTIVE",
          verifiedAt: new Date(),
        },
      });

      expect(verified.verifiedAt).not.toBeNull();
      expect(verified.verifiedAt!.getTime()).toBeGreaterThanOrEqual(
        beforeVerification.getTime()
      );
    });

    it("should allow unverifying a volunteer", async () => {
      const volunteer = await prisma.volunteer.create({
        data: {
          userId: userId1,
          shelterId,
          status: "ACTIVE",
          grade: 0,
          verifiedAt: new Date(),
        },
      });

      const unverified = await prisma.volunteer.update({
        where: { id: volunteer.id },
        data: {
          status: "PENDING",
          verifiedAt: null,
        },
      });

      expect(unverified.verifiedAt).toBeNull();
      expect(unverified.status).toBe("PENDING");
    });
  });
});
