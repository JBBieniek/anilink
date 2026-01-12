import { describe, it, expect } from "vitest";
import {
  ACTIVITY_XP_MULTIPLIERS,
  LEVEL_THRESHOLDS,
  calculateActivityXp,
  calculateTotalXp,
  calculateLevel,
  getLevelTitle,
} from "../../lib/xp.js";

describe("XP System", () => {
  describe("ACTIVITY_XP_MULTIPLIERS", () => {
    it("should have all expected activity types", () => {
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("WALK");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("FEED");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("CLEAN");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("GROOM");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("PLAY");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("MEDICAL");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("TRANSPORT");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("TRAINING");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("PHOTO");
      expect(ACTIVITY_XP_MULTIPLIERS).toHaveProperty("OTHER");
    });

    it("should have MEDICAL as highest multiplier", () => {
      const values = Object.values(ACTIVITY_XP_MULTIPLIERS);
      expect(ACTIVITY_XP_MULTIPLIERS.MEDICAL).toBe(Math.max(...values));
    });

    it("should have PHOTO as lowest multiplier", () => {
      const values = Object.values(ACTIVITY_XP_MULTIPLIERS);
      expect(ACTIVITY_XP_MULTIPLIERS.PHOTO).toBe(Math.min(...values));
    });
  });

  describe("LEVEL_THRESHOLDS", () => {
    it("should have 20 levels", () => {
      expect(LEVEL_THRESHOLDS).toHaveLength(20);
    });

    it("should start at 0", () => {
      expect(LEVEL_THRESHOLDS[0]).toBe(0);
    });

    it("should be in ascending order", () => {
      for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
        expect(LEVEL_THRESHOLDS[i]).toBeGreaterThan(LEVEL_THRESHOLDS[i - 1]);
      }
    });

    it("should have max level at 36000", () => {
      expect(LEVEL_THRESHOLDS[19]).toBe(36000);
    });
  });

  describe("calculateActivityXp", () => {
    it("should calculate XP for a standard walk", () => {
      const xp = calculateActivityXp(60, "WALK", 1.0);
      expect(xp).toBe(60); // 60 min * 1.0 * 1.0
    });

    it("should calculate XP with higher activity multiplier", () => {
      const xp = calculateActivityXp(60, "MEDICAL", 1.0);
      expect(xp).toBe(90); // 60 min * 1.5 * 1.0
    });

    it("should calculate XP with offer multiplier", () => {
      const xp = calculateActivityXp(60, "WALK", 1.5);
      expect(xp).toBe(90); // 60 min * 1.0 * 1.5
    });

    it("should calculate XP with both multipliers", () => {
      const xp = calculateActivityXp(60, "MEDICAL", 2.0);
      expect(xp).toBe(180); // 60 min * 1.5 * 2.0
    });

    it("should handle lowercase activity type", () => {
      const xp = calculateActivityXp(60, "walk", 1.0);
      expect(xp).toBe(60);
    });

    it("should round to nearest integer", () => {
      const xp = calculateActivityXp(45, "GROOM", 1.0);
      expect(xp).toBe(59); // 45 * 1.3 = 58.5 -> 59
    });

    it("should default to 1.0 for unknown activity types", () => {
      const xp = calculateActivityXp(60, "UNKNOWN", 1.0);
      expect(xp).toBe(60); // Uses default 1.0 multiplier
    });

    it("should handle zero duration", () => {
      const xp = calculateActivityXp(0, "WALK", 1.0);
      expect(xp).toBe(0);
    });

    it("should handle low offer multiplier", () => {
      const xp = calculateActivityXp(60, "WALK", 0.5);
      expect(xp).toBe(30); // 60 * 1.0 * 0.5
    });
  });

  describe("calculateTotalXp", () => {
    it("should calculate total XP from multiple activities", () => {
      const activities = [
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "FEED" },
        { durationMinutes: 60, activityType: "CLEAN" },
      ];
      const total = calculateTotalXp(activities);
      // 60 * 1.0 + 60 * 0.8 + 60 * 1.2 = 60 + 48 + 72 = 180
      expect(total).toBe(180);
    });

    it("should return 0 for empty array", () => {
      const total = calculateTotalXp([]);
      expect(total).toBe(0);
    });

    it("should handle single activity", () => {
      const activities = [{ durationMinutes: 30, activityType: "WALK" }];
      const total = calculateTotalXp(activities);
      expect(total).toBe(30);
    });

    it("should handle activities with mixed types", () => {
      const activities = [
        { durationMinutes: 60, activityType: "MEDICAL" },
        { durationMinutes: 60, activityType: "PHOTO" },
      ];
      const total = calculateTotalXp(activities);
      // 60 * 1.5 + 60 * 0.7 = 90 + 42 = 132
      expect(total).toBe(132);
    });
  });

  describe("calculateLevel", () => {
    it("should return level 0 for 0 XP", () => {
      const result = calculateLevel(0);
      expect(result.level).toBe(0);
      expect(result.currentLevelXp).toBe(0);
      expect(result.nextLevelXp).toBe(100);
      expect(result.progressPercent).toBe(0);
    });

    it("should return level 0 for 50 XP", () => {
      const result = calculateLevel(50);
      expect(result.level).toBe(0);
      expect(result.currentLevelXp).toBe(50);
      expect(result.nextLevelXp).toBe(100);
      expect(result.progressPercent).toBe(50);
    });

    it("should return level 1 for exactly 100 XP", () => {
      const result = calculateLevel(100);
      expect(result.level).toBe(1);
      expect(result.currentLevelXp).toBe(0);
      expect(result.nextLevelXp).toBe(200);
      expect(result.progressPercent).toBe(0);
    });

    it("should return level 1 for 150 XP", () => {
      const result = calculateLevel(150);
      expect(result.level).toBe(1);
      expect(result.currentLevelXp).toBe(50);
      expect(result.nextLevelXp).toBe(200);
      expect(result.progressPercent).toBe(25);
    });

    it("should return level 5 for 1500 XP", () => {
      const result = calculateLevel(1500);
      expect(result.level).toBe(5);
      expect(result.currentLevelXp).toBe(0);
    });

    it("should return level 10 for 6600 XP", () => {
      const result = calculateLevel(6600);
      expect(result.level).toBe(10);
    });

    it("should return max level 19 for very high XP", () => {
      const result = calculateLevel(100000);
      expect(result.level).toBe(19);
      expect(result.nextLevelXp).toBe(0); // No more levels
      expect(result.progressPercent).toBe(100);
    });

    it("should return level 19 for exactly 36000 XP", () => {
      const result = calculateLevel(36000);
      expect(result.level).toBe(19);
    });

    it("should calculate progress correctly mid-level", () => {
      // Level 2 is at 300 XP, level 3 is at 600 XP (300 XP range)
      const result = calculateLevel(450);
      expect(result.level).toBe(2);
      expect(result.currentLevelXp).toBe(150);
      expect(result.nextLevelXp).toBe(300);
      expect(result.progressPercent).toBe(50);
    });
  });

  describe("getLevelTitle", () => {
    it("should return Newcomer for level 0", () => {
      expect(getLevelTitle(0)).toBe("Newcomer");
    });

    it("should return Helper for level 1-2", () => {
      expect(getLevelTitle(1)).toBe("Helper");
      expect(getLevelTitle(2)).toBe("Helper");
    });

    it("should return Caretaker for level 3-4", () => {
      expect(getLevelTitle(3)).toBe("Caretaker");
      expect(getLevelTitle(4)).toBe("Caretaker");
    });

    it("should return Guardian for level 5-6", () => {
      expect(getLevelTitle(5)).toBe("Guardian");
      expect(getLevelTitle(6)).toBe("Guardian");
    });

    it("should return Protector for level 7-9", () => {
      expect(getLevelTitle(7)).toBe("Protector");
      expect(getLevelTitle(8)).toBe("Protector");
      expect(getLevelTitle(9)).toBe("Protector");
    });

    it("should return Champion for level 10-12", () => {
      expect(getLevelTitle(10)).toBe("Champion");
      expect(getLevelTitle(11)).toBe("Champion");
      expect(getLevelTitle(12)).toBe("Champion");
    });

    it("should return Hero for level 13-15", () => {
      expect(getLevelTitle(13)).toBe("Hero");
      expect(getLevelTitle(14)).toBe("Hero");
      expect(getLevelTitle(15)).toBe("Hero");
    });

    it("should return Legend for level 16-18", () => {
      expect(getLevelTitle(16)).toBe("Legend");
      expect(getLevelTitle(17)).toBe("Legend");
      expect(getLevelTitle(18)).toBe("Legend");
    });

    it("should return Master for level 19", () => {
      expect(getLevelTitle(19)).toBe("Master");
    });
  });

  describe("Realistic XP scenarios", () => {
    it("weekend volunteer should reach level 5-7 in ~3 months", () => {
      // 4 hours/week = ~2 walks + 1 cleaning
      // 60 + 60 + 108 = 228 XP/week * 12 weeks = ~2736 XP → Level 6
      const weeklyActivities = [
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 90, activityType: "CLEAN" },
      ];
      const weeklyXp = calculateTotalXp(weeklyActivities);
      const threeMonthXp = weeklyXp * 12;

      const result = calculateLevel(threeMonthXp);
      expect(result.level).toBeGreaterThanOrEqual(5);
      expect(result.level).toBeLessThanOrEqual(7);
    });

    it("dedicated volunteer should reach level 9-11 in ~3 months", () => {
      // 8 hours/week = ~4 walks + 2 cleanings + 2 plays
      // 240 + 216 + 108 = 564 XP/week * 12 weeks = ~6768 XP → Level 10
      const weeklyActivities = [
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 60, activityType: "WALK" },
        { durationMinutes: 90, activityType: "CLEAN" },
        { durationMinutes: 90, activityType: "CLEAN" },
        { durationMinutes: 60, activityType: "PLAY" },
        { durationMinutes: 60, activityType: "PLAY" },
      ];
      const weeklyXp = calculateTotalXp(weeklyActivities);
      const threeMonthXp = weeklyXp * 12;

      const result = calculateLevel(threeMonthXp);
      expect(result.level).toBeGreaterThanOrEqual(9);
      expect(result.level).toBeLessThanOrEqual(11);
    });
  });
});
