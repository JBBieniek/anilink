import { describe, it, expect } from "vitest";
import {
  activityHistorySchema,
  createActivityHistorySchema,
  updateActivityHistorySchema,
  activityTypeSchema,
  activityFilterSchema,
} from "../schemas/index.js";

describe("Activity Type Schema", () => {
  it("should validate all activity types", () => {
    const types = ["walk", "feed", "clean", "groom", "play", "medical", "transport", "training", "photo", "other"];
    for (const type of types) {
      const result = activityTypeSchema.safeParse(type);
      expect(result.success).toBe(true);
    }
  });

  it("should reject invalid activity type", () => {
    const result = activityTypeSchema.safeParse("invalid_activity");
    expect(result.success).toBe(false);
  });
});

describe("Activity History Schema", () => {
  const validActivity = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    volunteerId: "550e8400-e29b-41d4-a716-446655440001",
    shelterId: "550e8400-e29b-41d4-a716-446655440002",
    activityType: "walk",
    durationMinutes: 30,
    performedAt: new Date(),
    createdAt: new Date(),
  };

  it("should validate activity without animal", () => {
    const result = activityHistorySchema.safeParse(validActivity);
    expect(result.success).toBe(true);
  });

  it("should validate activity with animal", () => {
    const activity = {
      ...validActivity,
      animalId: "550e8400-e29b-41d4-a716-446655440003",
    };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(true);
  });

  it("should validate activity linked to errand", () => {
    const activity = {
      ...validActivity,
      errandId: "550e8400-e29b-41d4-a716-446655440004",
    };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(true);
  });

  it("should validate standalone activity (no errand)", () => {
    const result = activityHistorySchema.safeParse(validActivity);
    expect(result.success).toBe(true);
  });

  it("should validate activity with notes", () => {
    const activity = {
      ...validActivity,
      notes: "Dog was very energetic today",
    };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(true);
  });

  it("should reject duration over 480 minutes", () => {
    const activity = { ...validActivity, durationMinutes: 500 };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(false);
  });

  it("should reject zero duration", () => {
    const activity = { ...validActivity, durationMinutes: 0 };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(false);
  });

  it("should reject negative duration", () => {
    const activity = { ...validActivity, durationMinutes: -10 };
    const result = activityHistorySchema.safeParse(activity);
    expect(result.success).toBe(false);
  });
});

describe("Create Activity History Schema", () => {
  it("should require volunteerId and shelterId", () => {
    const input = {
      volunteerId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      activityType: "feed",
      durationMinutes: 15,
      performedAt: new Date(),
    };
    const result = createActivityHistorySchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should make animalId and errandId optional", () => {
    const input = {
      volunteerId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      activityType: "clean",
      durationMinutes: 45,
      performedAt: new Date(),
    };
    const result = createActivityHistorySchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should accept all optional fields", () => {
    const input = {
      volunteerId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      animalId: "550e8400-e29b-41d4-a716-446655440003",
      errandId: "550e8400-e29b-41d4-a716-446655440004",
      activityType: "groom",
      durationMinutes: 60,
      notes: "Full grooming session",
      performedAt: new Date(),
    };
    const result = createActivityHistorySchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should not require id and createdAt", () => {
    const input = {
      volunteerId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      activityType: "play",
      durationMinutes: 20,
      performedAt: new Date(),
    };
    const result = createActivityHistorySchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should reject missing required fields", () => {
    const input = {
      activityType: "walk",
      durationMinutes: 30,
      performedAt: new Date(),
      // Missing volunteerId and shelterId
    };
    const result = createActivityHistorySchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});

describe("Update Activity History Schema", () => {
  it("should allow partial updates", () => {
    const update = { durationMinutes: 45 };
    const result = updateActivityHistorySchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow updating notes", () => {
    const update = { notes: "Updated observation" };
    const result = updateActivityHistorySchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow updating activity type", () => {
    const update = { activityType: "medical" };
    const result = updateActivityHistorySchema.safeParse(update);
    expect(result.success).toBe(true);
  });
});

describe("Activity Filter Schema", () => {
  it("should have pagination defaults", () => {
    const result = activityFilterSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
  });

  it("should accept all filter options", () => {
    const filter = {
      volunteerId: "550e8400-e29b-41d4-a716-446655440001",
      shelterId: "550e8400-e29b-41d4-a716-446655440002",
      animalId: "550e8400-e29b-41d4-a716-446655440003",
      activityType: "walk",
      fromDate: new Date("2024-01-01"),
      toDate: new Date("2024-12-31"),
      page: 2,
      pageSize: 50,
    };
    const result = activityFilterSchema.safeParse(filter);
    expect(result.success).toBe(true);
  });

  it("should coerce date strings to dates", () => {
    const filter = {
      fromDate: "2024-01-01",
      toDate: "2024-12-31",
    };
    const result = activityFilterSchema.parse(filter);
    expect(result.fromDate).toBeInstanceOf(Date);
    expect(result.toDate).toBeInstanceOf(Date);
  });
});
