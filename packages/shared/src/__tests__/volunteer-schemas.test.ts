import { describe, it, expect } from "vitest";
import {
  volunteerSchema,
  createVolunteerSchema,
  updateVolunteerSchema,
  updateVolunteerStatusSchema,
  timeSlotSchema,
  weeklyAvailabilitySchema,
} from "../schemas/index.js";

describe("Time Slot Schema", () => {
  it("should validate valid time slots", () => {
    const slot = { start: "09:00", end: "17:00" };
    const result = timeSlotSchema.safeParse(slot);
    expect(result.success).toBe(true);
  });

  it("should reject invalid time format", () => {
    const slot = { start: "9:00", end: "17:00" }; // Missing leading zero
    const result = timeSlotSchema.safeParse(slot);
    expect(result.success).toBe(false);
  });

  it("should reject invalid hour", () => {
    const slot = { start: "25:00", end: "17:00" };
    const result = timeSlotSchema.safeParse(slot);
    expect(result.success).toBe(false);
  });

  it("should reject invalid minute", () => {
    const slot = { start: "09:60", end: "17:00" };
    const result = timeSlotSchema.safeParse(slot);
    expect(result.success).toBe(false);
  });
});

describe("Weekly Availability Schema", () => {
  it("should validate availability with time slots", () => {
    const availability = {
      monday: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
      wednesday: [{ start: "10:00", end: "16:00" }],
    };
    const result = weeklyAvailabilitySchema.safeParse(availability);
    expect(result.success).toBe(true);
  });

  it("should allow empty availability", () => {
    const result = weeklyAvailabilitySchema.safeParse({});
    expect(result.success).toBe(true);
  });
});

describe("Volunteer Schema", () => {
  const validVolunteer = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    shelterId: "550e8400-e29b-41d4-a716-446655440002",
    status: "active",
    skills: ["dog_walking", "cat_care"],
    availability: {
      monday: [{ start: "09:00", end: "17:00" }],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it("should validate a valid volunteer", () => {
    const result = volunteerSchema.safeParse(validVolunteer);
    expect(result.success).toBe(true);
  });

  it("should validate volunteer without optional fields", () => {
    const volunteer = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      userId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = volunteerSchema.safeParse(volunteer);
    expect(result.success).toBe(true);
  });

  it("should reject invalid status", () => {
    const volunteer = { ...validVolunteer, status: "unknown" };
    const result = volunteerSchema.safeParse(volunteer);
    expect(result.success).toBe(false);
  });

  it("should reject invalid UUID for userId", () => {
    const volunteer = { ...validVolunteer, userId: "not-a-uuid" };
    const result = volunteerSchema.safeParse(volunteer);
    expect(result.success).toBe(false);
  });

  it("should validate all volunteer statuses", () => {
    const statuses = ["pending", "active", "inactive", "suspended", "terminated"];
    for (const status of statuses) {
      const volunteer = { ...validVolunteer, status };
      const result = volunteerSchema.safeParse(volunteer);
      expect(result.success).toBe(true);
    }
  });
});

describe("Create Volunteer Schema", () => {
  it("should not require id, status, verifiedAt, timestamps", () => {
    const input = {
      userId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
    };
    const result = createVolunteerSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should accept optional skills and availability", () => {
    const input = {
      userId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      skills: ["cleaning", "feeding"],
      availability: { tuesday: [{ start: "10:00", end: "14:00" }] },
      emergencyContact: "+1234567890",
    };
    const result = createVolunteerSchema.safeParse(input);
    expect(result.success).toBe(true);
  });
});

describe("Update Volunteer Schema", () => {
  it("should allow partial updates", () => {
    const update = { skills: ["new_skill"] };
    const result = updateVolunteerSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow empty update", () => {
    const result = updateVolunteerSchema.safeParse({});
    expect(result.success).toBe(true);
  });
});

describe("Update Volunteer Status Schema", () => {
  it("should accept valid status update", () => {
    const update = { status: "active" };
    const result = updateVolunteerStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should accept status update with notes", () => {
    const update = { status: "suspended", notes: "Temporary suspension" };
    const result = updateVolunteerStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should reject invalid status", () => {
    const update = { status: "invalid" };
    const result = updateVolunteerStatusSchema.safeParse(update);
    expect(result.success).toBe(false);
  });
});
