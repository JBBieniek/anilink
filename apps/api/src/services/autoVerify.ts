/**
 * Auto-verification service for volunteer skills
 *
 * Skills are automatically verified after completing a threshold number of
 * activities of the corresponding type.
 */

import prisma from "../lib/prisma.js";
import { activityToSkillMap } from "@anilink/shared/schemas";

// Auto-verification thresholds - number of activities required to auto-verify a skill
export const AUTO_VERIFY_THRESHOLDS: Record<string, number> = {
  dog_walking: 5, // 5 walks to verify dog walking skill
  cat_care: 5,
  small_animal_care: 8,
  bird_care: 8,
  cleaning: 3, // Easier to verify
  feeding: 3,
  grooming: 10, // Requires more practice
  transport: 5,
  medical_assistance: 15, // Requires significant experience
  training: 10,
  photography: 5,
  socialization: 5,
};

/**
 * Get the skill type associated with an activity type
 *
 * @param activityType - Activity type (WALK, FEED, etc.)
 * @returns Corresponding skill type or null
 */
export function getSkillForActivity(activityType: string): string | null {
  const normalizedType = activityType.toLowerCase();
  return activityToSkillMap[normalizedType] || null;
}

/**
 * Update attestation activity count and check for auto-verification
 *
 * Called after an activity is completed to:
 * 1. Create or update the skill attestation with incremented activity count
 * 2. Auto-verify the skill if threshold is met
 *
 * @param volunteerId - ID of the volunteer
 * @param activityType - Type of activity completed (WALK, FEED, etc.)
 * @returns Updated attestation or null if no skill mapping exists
 */
export async function updateAttestationForActivity(
  volunteerId: string,
  activityType: string
): Promise<{ skill: string; activityCount: number; autoVerified: boolean } | null> {
  const skill = getSkillForActivity(activityType);

  if (!skill) {
    return null;
  }

  const threshold = AUTO_VERIFY_THRESHOLDS[skill] || 10;

  // Find or create the attestation
  const existingAttestation = await prisma.skillAttestation.findUnique({
    where: {
      volunteerId_skill: {
        volunteerId,
        skill,
      },
    },
  });

  if (existingAttestation) {
    // Already verified (manually or auto) - just increment count
    if (existingAttestation.verified) {
      const updated = await prisma.skillAttestation.update({
        where: { id: existingAttestation.id },
        data: {
          activityCount: existingAttestation.activityCount + 1,
        },
      });
      return {
        skill,
        activityCount: updated.activityCount,
        autoVerified: false,
      };
    }

    // Check if we should auto-verify
    const newCount = existingAttestation.activityCount + 1;
    const shouldAutoVerify = newCount >= threshold;

    const updated = await prisma.skillAttestation.update({
      where: { id: existingAttestation.id },
      data: {
        activityCount: newCount,
        verified: shouldAutoVerify ? true : existingAttestation.verified,
        autoVerified: shouldAutoVerify ? true : existingAttestation.autoVerified,
        verifiedAt: shouldAutoVerify ? new Date() : existingAttestation.verifiedAt,
      },
    });

    return {
      skill,
      activityCount: updated.activityCount,
      autoVerified: shouldAutoVerify,
    };
  }

  // Create new attestation
  const shouldAutoVerify = 1 >= threshold; // Very unlikely but handle edge case

  const created = await prisma.skillAttestation.create({
    data: {
      volunteerId,
      skill,
      activityCount: 1,
      verified: shouldAutoVerify,
      autoVerified: shouldAutoVerify,
      verifiedAt: shouldAutoVerify ? new Date() : null,
    },
  });

  return {
    skill,
    activityCount: created.activityCount,
    autoVerified: shouldAutoVerify,
  };
}

/**
 * Check if a volunteer has all required skills (verified)
 *
 * @param volunteerId - ID of the volunteer
 * @param requiredSkills - Array of required skill types
 * @returns Object with eligible status and missing skills
 */
export async function checkVolunteerSkills(
  volunteerId: string,
  requiredSkills: string[]
): Promise<{
  eligible: boolean;
  verifiedSkills: string[];
  missingSkills: string[];
}> {
  if (!requiredSkills || requiredSkills.length === 0) {
    return {
      eligible: true,
      verifiedSkills: [],
      missingSkills: [],
    };
  }

  const attestations = await prisma.skillAttestation.findMany({
    where: {
      volunteerId,
      skill: { in: requiredSkills },
      verified: true,
    },
    select: {
      skill: true,
    },
  });

  const verifiedSkills = attestations.map((a) => a.skill);
  const missingSkills = requiredSkills.filter((skill) => !verifiedSkills.includes(skill));

  return {
    eligible: missingSkills.length === 0,
    verifiedSkills,
    missingSkills,
  };
}

/**
 * Get all attestations for a volunteer with progress info
 *
 * @param volunteerId - ID of the volunteer
 * @returns Array of attestations with verification progress
 */
export async function getVolunteerAttestations(volunteerId: string): Promise<
  Array<{
    skill: string;
    verified: boolean;
    verifiedAt: Date | null;
    autoVerified: boolean;
    verifiedByShelterId: string | null;
    activityCount: number;
    threshold: number;
    progressPercent: number;
  }>
> {
  const attestations = await prisma.skillAttestation.findMany({
    where: { volunteerId },
    orderBy: [{ verified: "desc" }, { activityCount: "desc" }],
  });

  return attestations.map((a) => {
    const threshold = AUTO_VERIFY_THRESHOLDS[a.skill] || 10;
    const progressPercent = a.verified
      ? 100
      : Math.min(100, Math.round((a.activityCount / threshold) * 100));

    return {
      skill: a.skill,
      verified: a.verified,
      verifiedAt: a.verifiedAt,
      autoVerified: a.autoVerified,
      verifiedByShelterId: a.verifiedByShelterId,
      activityCount: a.activityCount,
      threshold,
      progressPercent,
    };
  });
}
