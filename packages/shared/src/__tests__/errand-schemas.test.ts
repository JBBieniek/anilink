import { describe, it, expect } from "vitest";
import {
  errandSchema,
  createErrandSchema,
  updateErrandSchema,
  updateErrandStatusSchema,
  errandStatusSchema,
  recurrenceTypeSchema,
} from "../schemas/index.js";

describe("Errand Status Schema", () => {
  it("should validate all errand statuses", () => {
    const statuses = ["scheduled", "in_progress", "completed", "cancelled", "no_show"];
    for (const status of statuses) {
      const result = errandStatusSchema.safeParse(status);
      expect(result.success).toBe(true);
    }
  });
});

describe("Recurrence Type Schema", () => {
  it("should validate all recurrence types", () => {
    const types = ["once", "daily", "weekly", "biweekly", "monthly"];
    for (const type of types) {
      const result = recurrenceTypeSchema.safeParse(type);
      expect(result.success).toBe(true);
    }
  });
});

describe("Errand Schema", () => {
  const validErrand = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    volunteerId: "550e8400-e29b-41d4-a716-446655440001",
    shelterId: "550e8400-e29b-41d4-a716-446655440002",
    offerId: "550e8400-e29b-41d4-a716-446655440003",
    status: "scheduled",
    isPaid: false,
    recurrenceType: "once",
    scheduledDate: new Date(),
    startTime: "09:00",
    endTime: "11:00",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it("should validate errand without animalId (shelter-wide)", () => {
    const result = errandSchema.safeParse(validErrand);
    expect(result.success).toBe(true);
  });

  it("should validate errand with animalId (animal-specific)", () => {
    const errand = {
      ...validErrand,
      animalId: "550e8400-e29b-41d4-a716-446655440004",
    };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(true);
  });

  it("should validate recurring errand with recurrenceEndDate", () => {
    const errand = {
      ...validErrand,
      recurrenceType: "weekly",
      recurrenceEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(true);
  });

  it("should validate paid errand with hourlyRate", () => {
    const errand = {
      ...validErrand,
      isPaid: true,
      hourlyRate: 15,
    };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(true);
  });

  it("should validate completed errand with completedAt", () => {
    const errand = {
      ...validErrand,
      status: "completed",
      completedAt: new Date(),
    };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(true);
  });

  it("should validate cancelled errand with reason", () => {
    const errand = {
      ...validErrand,
      status: "cancelled",
      cancelledAt: new Date(),
      cancellationReason: "Volunteer unavailable",
    };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(true);
  });

  it("should reject invalid time format", () => {
    const errand = { ...validErrand, startTime: "9:00" };
    const result = errandSchema.safeParse(errand);
    expect(result.success).toBe(false);
  });
});

describe("Create Errand Schema", () => {
  const validInput = {
    volunteerId: "550e8400-e29b-41d4-a716-446655440001",
    shelterId: "550e8400-e29b-41d4-a716-446655440002",
    offerId: "550e8400-e29b-41d4-a716-446655440003",
    isPaid: false,
    recurrenceType: "once",
    scheduledDate: new Date(),
    startTime: "09:00",
    endTime: "11:00",
  };

  it("should validate one-time errand without recurrenceEndDate", () => {
    const result = createErrandSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("should validate daily recurrence with recurrenceEndDate", () => {
    const input = {
      ...validInput,
      recurrenceType: "daily",
      recurrenceEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };
    const result = createErrandSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should validate weekly recurrence with recurrenceEndDate", () => {
    const input = {
      ...validInput,
      recurrenceType: "weekly",
      recurrenceEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
    const result = createErrandSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should reject daily recurrence without recurrenceEndDate", () => {
    const input = {
      ...validInput,
      recurrenceType: "daily",
      // Missing recurrenceEndDate
    };
    const result = createErrandSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("recurrenceEndDate");
    }
  });

  it("should reject weekly recurrence without recurrenceEndDate", () => {
    const input = {
      ...validInput,
      recurrenceType: "weekly",
    };
    const result = createErrandSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("should validate errand with optional animalId", () => {
    const input = {
      ...validInput,
      animalId: "550e8400-e29b-41d4-a716-446655440004",
    };
    const result = createErrandSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should not require status, completedAt, cancelledAt, cancellationReason", () => {
    const result = createErrandSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });
});

describe("Update Errand Schema", () => {
  it("should allow partial updates", () => {
    const update = { notes: "Updated notes" };
    const result = updateErrandSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow updating scheduled date and time", () => {
    const update = {
      scheduledDate: new Date(),
      startTime: "10:00",
      endTime: "12:00",
    };
    const result = updateErrandSchema.safeParse(update);
    expect(result.success).toBe(true);
  });
});

describe("Update Errand Status Schema", () => {
  it("should accept valid status without cancellationReason", () => {
    const update = { status: "in_progress" };
    const result = updateErrandStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should accept completed status", () => {
    const update = { status: "completed" };
    const result = updateErrandStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should require cancellationReason when status is cancelled", () => {
    const update = { status: "cancelled" };
    const result = updateErrandStatusSchema.safeParse(update);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("cancellationReason");
    }
  });

  it("should accept cancelled status with cancellationReason", () => {
    const update = {
      status: "cancelled",
      cancellationReason: "Weather conditions",
    };
    const result = updateErrandStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should not require cancellationReason for no_show status", () => {
    const update = { status: "no_show" };
    const result = updateErrandStatusSchema.safeParse(update);
    expect(result.success).toBe(true);
  });
});
