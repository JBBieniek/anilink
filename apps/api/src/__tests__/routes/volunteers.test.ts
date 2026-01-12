import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Fastify, { FastifyInstance } from "fastify";
import volunteersRoutes from "../../routes/volunteers.js";

// Mock Prisma
vi.mock("../../lib/prisma.js", () => ({
  default: {
    volunteer: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    activityHistory: {
      aggregate: vi.fn(),
    },
  },
}));

import prisma from "../../lib/prisma.js";

const mockPrisma = prisma as unknown as {
  volunteer: {
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
  };
  activityHistory: {
    aggregate: ReturnType<typeof vi.fn>;
  };
};

describe("Volunteers API Routes", () => {
  let app: FastifyInstance;

  const mockVolunteer = {
    id: "vol-1",
    userId: "user-1",
    shelterId: "shelter-1",
    status: "ACTIVE",
    grade: 4,
    skills: JSON.stringify(["dog_walking", "cat_care"]),
    availability: JSON.stringify({ monday: ["09:00", "17:00"] }),
    emergencyContact: "555-1234",
    verifiedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    user: {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "VOLUNTEER",
    },
    shelter: {
      id: "shelter-1",
      name: "Test Shelter",
      address: "123 Test St",
      city: "Test City",
      country: "Test Country",
      phone: null,
      email: "shelter@test.com",
      website: null,
    },
    _count: {
      errands: 5,
      activities: 10,
    },
  };

  beforeAll(async () => {
    app = Fastify();
    await app.register(volunteersRoutes, { prefix: "/api/volunteers" });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/volunteers", () => {
    it("should return paginated list of volunteers", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toBeInstanceOf(Array);
      expect(body.data.length).toBe(1);
      expect(body.page).toBe(1);
      expect(body.pageSize).toBe(20);
      expect(body.total).toBe(1);
    });

    it("should filter volunteers by shelterId", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers?shelterId=shelter-1",
      });

      expect(response.statusCode).toBe(200);
      expect(mockPrisma.volunteer.findMany).toHaveBeenCalled();
    });

    it("should filter volunteers by status", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers?status=active",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data[0].status).toBe("active");
    });

    it("should respect pagination parameters", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(10);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers?page=2&pageSize=5",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.page).toBe(2);
      expect(body.pageSize).toBe(5);
      expect(body.totalPages).toBe(2);
    });

    it("should include user and shelter relations", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].user).toBeDefined();
      expect(body.data[0].user.email).toBe("test@example.com");
      expect(body.data[0].shelter).toBeDefined();
      expect(body.data[0].shelter.name).toBe("Test Shelter");
    });

    it("should parse skills JSON correctly", async () => {
      mockPrisma.volunteer.findMany.mockResolvedValue([mockVolunteer]);
      mockPrisma.volunteer.count.mockResolvedValue(1);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers",
      });

      const body = JSON.parse(response.body);
      expect(body.data[0].skills).toEqual(["dog_walking", "cat_care"]);
    });
  });

  describe("GET /api/volunteers/:id", () => {
    it("should return volunteer by ID", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.activityHistory.aggregate.mockResolvedValue({
        _sum: { durationMinutes: 120 },
      });

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers/vol-1",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe("vol-1");
      expect(body.data.grade).toBe(4);
    });

    it("should return 404 for non-existent volunteer", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers/non-existent-id",
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Volunteer not found");
    });

    it("should calculate totalHoursVolunteered", async () => {
      mockPrisma.volunteer.findUnique.mockResolvedValue(mockVolunteer);
      mockPrisma.activityHistory.aggregate.mockResolvedValue({
        _sum: { durationMinutes: 180 },
      });

      const response = await app.inject({
        method: "GET",
        url: "/api/volunteers/vol-1",
      });

      const body = JSON.parse(response.body);
      expect(body.data.totalHoursVolunteered).toBe(3);
    });
  });

  describe("PATCH /api/volunteers/:id/grade", () => {
    it("should update volunteer grade successfully", async () => {
      mockPrisma.volunteer.update.mockResolvedValue({
        ...mockVolunteer,
        grade: 5,
      });

      const response = await app.inject({
        method: "PATCH",
        url: "/api/volunteers/vol-1/grade",
        payload: { grade: 5 },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.grade).toBe(5);
      expect(body.message).toContain("5 stars");
    });

    it("should reject grade 0", async () => {
      const response = await app.inject({
        method: "PATCH",
        url: "/api/volunteers/vol-1/grade",
        payload: { grade: 0 },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
    });

    it("should reject grade above 5", async () => {
      const response = await app.inject({
        method: "PATCH",
        url: "/api/volunteers/vol-1/grade",
        payload: { grade: 6 },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
    });

    it("should reject non-integer grade", async () => {
      const response = await app.inject({
        method: "PATCH",
        url: "/api/volunteers/vol-1/grade",
        payload: { grade: 3.5 },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
    });

    it("should return 404 for non-existent volunteer", async () => {
      mockPrisma.volunteer.update.mockRejectedValue(
        new Error("Record to update not found")
      );

      const response = await app.inject({
        method: "PATCH",
        url: "/api/volunteers/non-existent-id/grade",
        payload: { grade: 3 },
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Volunteer not found");
    });
  });
});
