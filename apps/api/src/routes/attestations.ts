/**
 * Skill Attestation API Routes
 *
 * Endpoints for managing volunteer skill attestations:
 * - GET /api/volunteers/:id/attestations - Get volunteer's skill attestations
 * - POST /api/volunteers/:id/attestations - Create a new skill attestation
 * - PUT /api/volunteers/:id/attestations/:skill/verify - Shelter verifies a skill
 */

import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import {
  createSkillAttestationSchema,
  verifySkillAttestationSchema,
  skillTypes,
} from "@anilink/shared/schemas";
import {
  getVolunteerAttestations,
  AUTO_VERIFY_THRESHOLDS,
} from "../services/autoVerify.js";

export async function attestationsRoutes(fastify: FastifyInstance) {
  // GET /api/volunteers/:id/attestations - Get all attestations for a volunteer
  fastify.get<{
    Params: { id: string };
  }>("/volunteers/:id/attestations", async (request, reply) => {
    try {
      const { id: volunteerId } = request.params;

      // Verify volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
        include: {
          user: { select: { id: true, name: true } },
        },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      const attestations = await getVolunteerAttestations(volunteerId);

      // Get all skill types with their status
      const allSkills = skillTypes.map((skill) => {
        const attestation = attestations.find((a) => a.skill === skill);
        const threshold = AUTO_VERIFY_THRESHOLDS[skill] || 10;

        if (attestation) {
          return attestation;
        }

        return {
          skill,
          verified: false,
          verifiedAt: null,
          autoVerified: false,
          verifiedByShelterId: null,
          activityCount: 0,
          threshold,
          progressPercent: 0,
        };
      });

      return {
        success: true,
        data: {
          volunteer: {
            id: volunteer.id,
            name: volunteer.user.name,
          },
          attestations: allSkills,
          summary: {
            total: skillTypes.length,
            verified: attestations.filter((a) => a.verified).length,
            inProgress: attestations.filter((a) => !a.verified && a.activityCount > 0).length,
          },
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // POST /api/volunteers/:id/attestations - Create a new skill attestation
  fastify.post<{
    Params: { id: string };
    Body: { skill: string };
  }>("/volunteers/:id/attestations", async (request, reply) => {
    try {
      const { id: volunteerId } = request.params;
      const { skill } = request.body;

      // Validate input
      const validSkill = skillTypes.includes(skill as (typeof skillTypes)[number]);
      if (!validSkill) {
        reply.status(400);
        return { success: false, error: `Invalid skill type: ${skill}` };
      }

      // Verify volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Check if attestation already exists
      const existing = await prisma.skillAttestation.findUnique({
        where: {
          volunteerId_skill: {
            volunteerId,
            skill,
          },
        },
      });

      if (existing) {
        return {
          success: true,
          data: {
            ...existing,
            threshold: AUTO_VERIFY_THRESHOLDS[skill] || 10,
            progressPercent: existing.verified
              ? 100
              : Math.min(
                  100,
                  Math.round(
                    (existing.activityCount / (AUTO_VERIFY_THRESHOLDS[skill] || 10)) * 100
                  )
                ),
          },
          message: "Attestation already exists",
        };
      }

      // Create new attestation
      const attestation = await prisma.skillAttestation.create({
        data: {
          volunteerId,
          skill,
          activityCount: 0,
          verified: false,
          autoVerified: false,
        },
      });

      reply.status(201);
      return {
        success: true,
        data: {
          ...attestation,
          threshold: AUTO_VERIFY_THRESHOLDS[skill] || 10,
          progressPercent: 0,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // PUT /api/volunteers/:id/attestations/:skill/verify - Shelter verifies a skill
  fastify.put<{
    Params: { id: string; skill: string };
    Body: { shelterId: string };
  }>("/volunteers/:id/attestations/:skill/verify", async (request, reply) => {
    try {
      const { id: volunteerId, skill } = request.params;
      const { shelterId } = request.body;

      // Validate skill
      const validSkill = skillTypes.includes(skill as (typeof skillTypes)[number]);
      if (!validSkill) {
        reply.status(400);
        return { success: false, error: `Invalid skill type: ${skill}` };
      }

      // Verify volunteer exists
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: volunteerId },
      });

      if (!volunteer) {
        reply.status(404);
        return { success: false, error: "Volunteer not found" };
      }

      // Verify shelter exists
      const shelter = await prisma.shelter.findUnique({
        where: { id: shelterId },
      });

      if (!shelter) {
        reply.status(404);
        return { success: false, error: "Shelter not found" };
      }

      // Find or create attestation
      let attestation = await prisma.skillAttestation.findUnique({
        where: {
          volunteerId_skill: {
            volunteerId,
            skill,
          },
        },
      });

      if (attestation) {
        // Check if already verified by shelter
        if (attestation.verified && !attestation.autoVerified) {
          return {
            success: true,
            data: attestation,
            message: "Skill already verified by shelter",
          };
        }

        // Update existing attestation
        attestation = await prisma.skillAttestation.update({
          where: { id: attestation.id },
          data: {
            verified: true,
            autoVerified: false, // Shelter verification takes precedence
            verifiedByShelterId: shelterId,
            verifiedAt: new Date(),
          },
        });
      } else {
        // Create new verified attestation
        attestation = await prisma.skillAttestation.create({
          data: {
            volunteerId,
            skill,
            verified: true,
            autoVerified: false,
            verifiedByShelterId: shelterId,
            verifiedAt: new Date(),
            activityCount: 0,
          },
        });
      }

      return {
        success: true,
        data: {
          ...attestation,
          threshold: AUTO_VERIFY_THRESHOLDS[skill] || 10,
          progressPercent: 100,
        },
        message: "Skill verified successfully",
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });

  // DELETE /api/volunteers/:id/attestations/:skill/verify - Revoke shelter verification
  fastify.delete<{
    Params: { id: string; skill: string };
  }>("/volunteers/:id/attestations/:skill/verify", async (request, reply) => {
    try {
      const { id: volunteerId, skill } = request.params;

      // Validate skill
      const validSkill = skillTypes.includes(skill as (typeof skillTypes)[number]);
      if (!validSkill) {
        reply.status(400);
        return { success: false, error: `Invalid skill type: ${skill}` };
      }

      // Find attestation
      const attestation = await prisma.skillAttestation.findUnique({
        where: {
          volunteerId_skill: {
            volunteerId,
            skill,
          },
        },
      });

      if (!attestation) {
        reply.status(404);
        return { success: false, error: "Attestation not found" };
      }

      // Can't revoke auto-verified skills
      if (attestation.autoVerified) {
        reply.status(400);
        return {
          success: false,
          error: "Cannot revoke auto-verified skills. The volunteer earned this through activity completion.",
        };
      }

      // Check if has met auto-verify threshold
      const threshold = AUTO_VERIFY_THRESHOLDS[skill] || 10;
      const meetsAutoVerifyThreshold = attestation.activityCount >= threshold;

      // Update attestation
      const updated = await prisma.skillAttestation.update({
        where: { id: attestation.id },
        data: {
          verified: meetsAutoVerifyThreshold,
          autoVerified: meetsAutoVerifyThreshold,
          verifiedByShelterId: null,
          verifiedAt: meetsAutoVerifyThreshold ? new Date() : null,
        },
      });

      return {
        success: true,
        data: {
          ...updated,
          threshold,
          progressPercent: updated.verified
            ? 100
            : Math.min(100, Math.round((updated.activityCount / threshold) * 100)),
        },
        message: meetsAutoVerifyThreshold
          ? "Shelter verification revoked, but skill remains verified due to activity threshold"
          : "Skill verification revoked",
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default attestationsRoutes;
