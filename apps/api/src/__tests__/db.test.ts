import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client.js";

// Create Prisma adapter with SQLite file config
const adapter = new PrismaLibSql({
  url: "file:./prisma/test.db",
});

// Create Prisma client with adapter
const prisma = new PrismaClient({ adapter });

describe("Database Integration Tests", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await prisma.activityHistory.deleteMany();
    await prisma.errand.deleteMany();
    await prisma.offer.deleteMany();
    await prisma.volunteer.deleteMany();
    await prisma.animal.deleteMany();
    await prisma.user.deleteMany();
    await prisma.shelter.deleteMany();
  });

  describe("Shelter CRUD", () => {
    it("should create and fetch a shelter", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Happy Paws Shelter",
          address: "123 Main St",
          city: "New York",
          country: "USA",
          email: "contact@happypaws.org",
          phone: "+1234567890",
          website: "https://happypaws.org",
        },
      });

      expect(shelter.id).toBeDefined();
      expect(shelter.name).toBe("Happy Paws Shelter");

      const fetched = await prisma.shelter.findUnique({
        where: { id: shelter.id },
      });

      expect(fetched).not.toBeNull();
      expect(fetched?.city).toBe("New York");
    });
  });

  describe("User CRUD", () => {
    it("should create a user with shelter relation", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Test Shelter",
          address: "456 Oak Ave",
          city: "Boston",
          country: "USA",
          email: "test@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "admin@shelter.org",
          name: "John Admin",
          role: "SHELTER_ADMIN",
          shelterId: shelter.id,
        },
        include: {
          shelter: true,
        },
      });

      expect(user.id).toBeDefined();
      expect(user.role).toBe("SHELTER_ADMIN");
      expect(user.shelter?.name).toBe("Test Shelter");
    });
  });

  describe("Animal CRUD", () => {
    it("should create an animal with shelter relation", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Animal Haven",
          address: "789 Pet Lane",
          city: "Chicago",
          country: "USA",
          email: "info@animalhaven.org",
        },
      });

      const animal = await prisma.animal.create({
        data: {
          name: "Max",
          species: "DOG",
          breed: "Labrador",
          age: 3,
          description: "Friendly and playful",
          status: "AVAILABLE",
          shelterId: shelter.id,
        },
        include: {
          shelter: true,
        },
      });

      expect(animal.id).toBeDefined();
      expect(animal.name).toBe("Max");
      expect(animal.species).toBe("DOG");
      expect(animal.shelter.name).toBe("Animal Haven");
    });
  });

  describe("Volunteer CRUD", () => {
    it("should create a volunteer with user and shelter relations", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Volunteer Shelter",
          address: "100 Help St",
          city: "Seattle",
          country: "USA",
          email: "volunteer@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "volunteer@example.com",
          name: "Jane Volunteer",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
          skills: JSON.stringify(["dog_walking", "cat_care"]),
          availability: JSON.stringify({
            monday: [{ start: "09:00", end: "17:00" }],
            wednesday: [{ start: "10:00", end: "14:00" }],
          }),
          emergencyContact: "+1987654321",
        },
        include: {
          user: true,
          shelter: true,
        },
      });

      expect(volunteer.id).toBeDefined();
      expect(volunteer.status).toBe("ACTIVE");
      expect(volunteer.user.name).toBe("Jane Volunteer");
      expect(volunteer.shelter.name).toBe("Volunteer Shelter");

      // Parse stored JSON
      const skills = JSON.parse(volunteer.skills || "[]");
      expect(skills).toContain("dog_walking");
    });
  });

  describe("Offer CRUD", () => {
    it("should create paid and unpaid offers", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Offer Shelter",
          address: "200 Task Rd",
          city: "Portland",
          country: "USA",
          email: "offers@shelter.org",
        },
      });

      const unpaidOffer = await prisma.offer.create({
        data: {
          shelterId: shelter.id,
          type: "WALK",
          name: "Morning Dog Walk",
          description: "Walk dogs in the morning",
          isPaid: false,
          estimatedMinutes: 60,
          status: "ACTIVE",
        },
      });

      const paidOffer = await prisma.offer.create({
        data: {
          shelterId: shelter.id,
          type: "GROOM",
          name: "Professional Grooming",
          description: "Full grooming service",
          isPaid: true,
          hourlyRate: 25.0,
          estimatedMinutes: 120,
          status: "ACTIVE",
        },
      });

      expect(unpaidOffer.isPaid).toBe(false);
      expect(unpaidOffer.hourlyRate).toBeNull();

      expect(paidOffer.isPaid).toBe(true);
      expect(paidOffer.hourlyRate).toBe(25.0);
    });
  });

  describe("Errand CRUD", () => {
    it("should create errand with all relations (shelter-wide)", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Errand Shelter",
          address: "300 Work Ave",
          city: "Denver",
          country: "USA",
          email: "errands@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "worker@example.com",
          name: "Bob Worker",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
        },
      });

      const offer = await prisma.offer.create({
        data: {
          shelterId: shelter.id,
          type: "CLEAN",
          name: "Kennel Cleaning",
          isPaid: false,
          status: "ACTIVE",
        },
      });

      const errand = await prisma.errand.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: shelter.id,
          offerId: offer.id,
          // No animalId - shelter-wide errand
          status: "SCHEDULED",
          isPaid: false,
          recurrenceType: "ONCE",
          scheduledDate: new Date("2024-12-31"),
          startTime: "09:00",
          endTime: "11:00",
        },
        include: {
          volunteer: { include: { user: true } },
          shelter: true,
          offer: true,
          animal: true,
        },
      });

      expect(errand.id).toBeDefined();
      expect(errand.animal).toBeNull(); // Shelter-wide, no animal
      expect(errand.volunteer?.user.name).toBe("Bob Worker");
      expect(errand.offer.type).toBe("CLEAN");
    });

    it("should create errand with animal relation (animal-specific)", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Animal Errand Shelter",
          address: "400 Pet Blvd",
          city: "Miami",
          country: "USA",
          email: "animals@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "dogwalker@example.com",
          name: "Alice Walker",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
        },
      });

      const animal = await prisma.animal.create({
        data: {
          name: "Buddy",
          species: "DOG",
          breed: "Golden Retriever",
          status: "AVAILABLE",
          shelterId: shelter.id,
        },
      });

      const offer = await prisma.offer.create({
        data: {
          shelterId: shelter.id,
          type: "WALK",
          name: "Dog Walking",
          isPaid: false,
          status: "ACTIVE",
        },
      });

      const errand = await prisma.errand.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: shelter.id,
          offerId: offer.id,
          animalId: animal.id, // Animal-specific errand
          status: "SCHEDULED",
          isPaid: false,
          recurrenceType: "WEEKLY",
          scheduledDate: new Date("2024-12-31"),
          startTime: "10:00",
          endTime: "11:00",
          recurrenceEndDate: new Date("2025-03-31"),
        },
        include: {
          animal: true,
        },
      });

      expect(errand.animal).not.toBeNull();
      expect(errand.animal?.name).toBe("Buddy");
      expect(errand.recurrenceType).toBe("WEEKLY");
    });
  });

  describe("ActivityHistory CRUD", () => {
    it("should create activity history with relations", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Activity Shelter",
          address: "500 Log Lane",
          city: "Austin",
          country: "USA",
          email: "activities@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "active@example.com",
          name: "Charlie Active",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
        },
      });

      const animal = await prisma.animal.create({
        data: {
          name: "Whiskers",
          species: "CAT",
          status: "AVAILABLE",
          shelterId: shelter.id,
        },
      });

      const activity = await prisma.activityHistory.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: shelter.id,
          animalId: animal.id,
          activityType: "FEED",
          durationMinutes: 15,
          notes: "Fed morning meal",
          performedAt: new Date(),
        },
        include: {
          volunteer: { include: { user: true } },
          animal: true,
          shelter: true,
        },
      });

      expect(activity.id).toBeDefined();
      expect(activity.activityType).toBe("FEED");
      expect(activity.volunteer.user.name).toBe("Charlie Active");
      expect(activity.animal?.name).toBe("Whiskers");
    });

    it("should create activity without animal (shelter-wide activity)", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "General Activity Shelter",
          address: "600 Clean St",
          city: "Phoenix",
          country: "USA",
          email: "general@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "cleaner@example.com",
          name: "Dave Cleaner",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
        },
      });

      const activity = await prisma.activityHistory.create({
        data: {
          volunteerId: volunteer.id,
          shelterId: shelter.id,
          // No animalId
          activityType: "CLEAN",
          durationMinutes: 120,
          notes: "Deep cleaned all kennels",
          performedAt: new Date(),
        },
      });

      expect(activity.animalId).toBeNull();
      expect(activity.durationMinutes).toBe(120);
    });
  });

  describe("Complex Queries", () => {
    it("should fetch volunteer with all errands and activities", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Complex Shelter",
          address: "700 Query Rd",
          city: "San Francisco",
          country: "USA",
          email: "complex@shelter.org",
        },
      });

      const user = await prisma.user.create({
        data: {
          email: "busy@example.com",
          name: "Busy Volunteer",
          role: "VOLUNTEER",
        },
      });

      const volunteer = await prisma.volunteer.create({
        data: {
          userId: user.id,
          shelterId: shelter.id,
          status: "ACTIVE",
        },
      });

      const offer = await prisma.offer.create({
        data: {
          shelterId: shelter.id,
          type: "WALK",
          name: "Walking",
          isPaid: false,
          status: "ACTIVE",
        },
      });

      // Create multiple errands
      await prisma.errand.createMany({
        data: [
          {
            volunteerId: volunteer.id,
            shelterId: shelter.id,
            offerId: offer.id,
            status: "COMPLETED",
            isPaid: false,
            recurrenceType: "ONCE",
            scheduledDate: new Date("2024-12-01"),
            startTime: "09:00",
            endTime: "10:00",
          },
          {
            volunteerId: volunteer.id,
            shelterId: shelter.id,
            offerId: offer.id,
            status: "SCHEDULED",
            isPaid: false,
            recurrenceType: "ONCE",
            scheduledDate: new Date("2024-12-15"),
            startTime: "14:00",
            endTime: "15:00",
          },
        ],
      });

      // Create multiple activities
      await prisma.activityHistory.createMany({
        data: [
          {
            volunteerId: volunteer.id,
            shelterId: shelter.id,
            activityType: "WALK",
            durationMinutes: 60,
            performedAt: new Date("2024-12-01"),
          },
          {
            volunteerId: volunteer.id,
            shelterId: shelter.id,
            activityType: "FEED",
            durationMinutes: 15,
            performedAt: new Date("2024-12-02"),
          },
        ],
      });

      const fetchedVolunteer = await prisma.volunteer.findUnique({
        where: { id: volunteer.id },
        include: {
          user: true,
          shelter: true,
          errands: {
            include: { offer: true },
          },
          activities: true,
        },
      });

      expect(fetchedVolunteer).not.toBeNull();
      expect(fetchedVolunteer?.errands.length).toBe(2);
      expect(fetchedVolunteer?.activities.length).toBe(2);
      expect(fetchedVolunteer?.user.name).toBe("Busy Volunteer");
    });

    it("should fetch shelter with all related data", async () => {
      const shelter = await prisma.shelter.create({
        data: {
          name: "Full Shelter",
          address: "800 Everything Ave",
          city: "Los Angeles",
          country: "USA",
          email: "full@shelter.org",
        },
      });

      // Create users
      await prisma.user.create({
        data: {
          email: "staff@shelter.org",
          name: "Staff Member",
          role: "SHELTER_ADMIN",
          shelterId: shelter.id,
        },
      });

      // Create animals
      await prisma.animal.createMany({
        data: [
          { name: "Dog1", species: "DOG", status: "AVAILABLE", shelterId: shelter.id },
          { name: "Cat1", species: "CAT", status: "AVAILABLE", shelterId: shelter.id },
        ],
      });

      // Create offers
      await prisma.offer.createMany({
        data: [
          { shelterId: shelter.id, type: "WALK", name: "Walk", isPaid: false, status: "ACTIVE" },
          { shelterId: shelter.id, type: "FEED", name: "Feed", isPaid: false, status: "ACTIVE" },
        ],
      });

      const fetchedShelter = await prisma.shelter.findUnique({
        where: { id: shelter.id },
        include: {
          users: true,
          animals: true,
          offers: true,
          volunteers: true,
          errands: true,
          activities: true,
        },
      });

      expect(fetchedShelter).not.toBeNull();
      expect(fetchedShelter?.users.length).toBe(1);
      expect(fetchedShelter?.animals.length).toBe(2);
      expect(fetchedShelter?.offers.length).toBe(2);
    });
  });
});
