import { describe, it, expect } from "vitest";
import { animalSchema, createAnimalSchema, paginationSchema } from "../schemas/index.js";

describe("Animal Schema", () => {
  it("should validate a valid animal", () => {
    const animal = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Max",
      species: "dog",
      status: "available",
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = animalSchema.safeParse(animal);
    expect(result.success).toBe(true);
  });

  it("should reject invalid species", () => {
    const animal = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Max",
      species: "unicorn",
      status: "available",
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = animalSchema.safeParse(animal);
    expect(result.success).toBe(false);
  });
});

describe("Create Animal Schema", () => {
  it("should not require id, createdAt, updatedAt", () => {
    const input = {
      name: "Max",
      species: "dog",
      status: "available",
      shelterId: "550e8400-e29b-41d4-a716-446655440001",
    };
    const result = createAnimalSchema.safeParse(input);
    expect(result.success).toBe(true);
  });
});

describe("Pagination Schema", () => {
  it("should have defaults", () => {
    const result = paginationSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
  });

  it("should coerce strings to numbers", () => {
    const result = paginationSchema.parse({ page: "2", pageSize: "10" });
    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(10);
  });
});
