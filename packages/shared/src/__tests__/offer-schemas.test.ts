import { describe, it, expect } from "vitest";
import {
  offerSchema,
  createOfferSchema,
  updateOfferSchema,
  offerTypeSchema,
  offerStatusSchema,
} from "../schemas/index.js";

describe("Offer Type Schema", () => {
  it("should validate all offer types", () => {
    const types = ["walk", "clean", "feed", "groom", "socialize", "transport", "admin", "event", "other"];
    for (const type of types) {
      const result = offerTypeSchema.safeParse(type);
      expect(result.success).toBe(true);
    }
  });

  it("should reject invalid type", () => {
    const result = offerTypeSchema.safeParse("invalid_type");
    expect(result.success).toBe(false);
  });
});

describe("Offer Status Schema", () => {
  it("should validate all offer statuses", () => {
    const statuses = ["active", "paused", "archived"];
    for (const status of statuses) {
      const result = offerStatusSchema.safeParse(status);
      expect(result.success).toBe(true);
    }
  });
});

describe("Offer Schema", () => {
  const validOffer = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    shelterId: "550e8400-e29b-41d4-a716-446655440001",
    type: "walk",
    name: "Dog Walking",
    description: "Walk dogs in the park",
    isPaid: false,
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it("should validate a valid unpaid offer", () => {
    const result = offerSchema.safeParse(validOffer);
    expect(result.success).toBe(true);
  });

  it("should validate a valid paid offer with hourlyRate", () => {
    const paidOffer = {
      ...validOffer,
      isPaid: true,
      hourlyRate: 15.50,
    };
    const result = offerSchema.safeParse(paidOffer);
    expect(result.success).toBe(true);
  });

  it("should validate offer with all optional fields", () => {
    const fullOffer = {
      ...validOffer,
      description: "Detailed description",
      requirements: "Must be comfortable with large dogs",
      estimatedMinutes: 60,
      maxVolunteers: 3,
    };
    const result = offerSchema.safeParse(fullOffer);
    expect(result.success).toBe(true);
  });

  it("should reject estimatedMinutes over 480", () => {
    const offer = { ...validOffer, estimatedMinutes: 500 };
    const result = offerSchema.safeParse(offer);
    expect(result.success).toBe(false);
  });

  it("should reject maxVolunteers over 100", () => {
    const offer = { ...validOffer, maxVolunteers: 150 };
    const result = offerSchema.safeParse(offer);
    expect(result.success).toBe(false);
  });
});

describe("Create Offer Schema", () => {
  it("should validate unpaid offer without hourlyRate", () => {
    const input = {
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      type: "clean",
      name: "Kennel Cleaning",
      isPaid: false,
      status: "active",
    };
    const result = createOfferSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should validate paid offer with hourlyRate", () => {
    const input = {
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      type: "groom",
      name: "Pet Grooming",
      isPaid: true,
      hourlyRate: 20,
      status: "active",
    };
    const result = createOfferSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("should reject paid offer without hourlyRate", () => {
    const input = {
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      type: "groom",
      name: "Pet Grooming",
      isPaid: true,
      // Missing hourlyRate
      status: "active",
    };
    const result = createOfferSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("hourlyRate");
    }
  });

  it("should not require id and timestamps", () => {
    const input = {
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      type: "feed",
      name: "Animal Feeding",
      isPaid: false,
      status: "active",
    };
    const result = createOfferSchema.safeParse(input);
    expect(result.success).toBe(true);
  });
});

describe("Update Offer Schema", () => {
  it("should allow partial updates", () => {
    const update = { name: "Updated Name" };
    const result = updateOfferSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow updating isPaid and hourlyRate", () => {
    const update = { isPaid: true, hourlyRate: 25 };
    const result = updateOfferSchema.safeParse(update);
    expect(result.success).toBe(true);
  });

  it("should allow status update", () => {
    const update = { status: "paused" };
    const result = updateOfferSchema.safeParse(update);
    expect(result.success).toBe(true);
  });
});
