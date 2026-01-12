import { describe, it, expect } from "vitest";
import {
  volunteerGradeSchema,
  updateVolunteerGradeSchema,
} from "../schemas/index";

describe("Volunteer Grade Schemas", () => {
  describe("volunteerGradeSchema", () => {
    it("should accept grade 0 (unrated)", () => {
      expect(volunteerGradeSchema.parse(0)).toBe(0);
    });

    it("should accept grade 1", () => {
      expect(volunteerGradeSchema.parse(1)).toBe(1);
    });

    it("should accept grade 2", () => {
      expect(volunteerGradeSchema.parse(2)).toBe(2);
    });

    it("should accept grade 3", () => {
      expect(volunteerGradeSchema.parse(3)).toBe(3);
    });

    it("should accept grade 4", () => {
      expect(volunteerGradeSchema.parse(4)).toBe(4);
    });

    it("should accept grade 5", () => {
      expect(volunteerGradeSchema.parse(5)).toBe(5);
    });

    it("should reject negative grades", () => {
      expect(() => volunteerGradeSchema.parse(-1)).toThrow();
    });

    it("should reject grades above 5", () => {
      expect(() => volunteerGradeSchema.parse(6)).toThrow();
    });

    it("should reject non-integer grades", () => {
      expect(() => volunteerGradeSchema.parse(3.5)).toThrow();
    });

    it("should reject string grades", () => {
      expect(() => volunteerGradeSchema.parse("3")).toThrow();
    });
  });

  describe("updateVolunteerGradeSchema", () => {
    it("should accept valid grade 1", () => {
      const result = updateVolunteerGradeSchema.parse({ grade: 1 });
      expect(result.grade).toBe(1);
    });

    it("should accept valid grade 5", () => {
      const result = updateVolunteerGradeSchema.parse({ grade: 5 });
      expect(result.grade).toBe(5);
    });

    it("should reject grade 0 for updates (must be 1-5)", () => {
      expect(() => updateVolunteerGradeSchema.parse({ grade: 0 })).toThrow();
    });

    it("should reject grade 6", () => {
      expect(() => updateVolunteerGradeSchema.parse({ grade: 6 })).toThrow();
    });

    it("should reject missing grade field", () => {
      expect(() => updateVolunteerGradeSchema.parse({})).toThrow();
    });

    it("should reject null grade", () => {
      expect(() => updateVolunteerGradeSchema.parse({ grade: null })).toThrow();
    });

    it("should reject decimal grade", () => {
      expect(() => updateVolunteerGradeSchema.parse({ grade: 2.5 })).toThrow();
    });

    it("should reject negative grade", () => {
      expect(() => updateVolunteerGradeSchema.parse({ grade: -1 })).toThrow();
    });
  });
});
