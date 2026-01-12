// Shared Zod schemas for AniLink
import { z } from "zod";

// ============ Common Validators ============

const timeFormatRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ============ Enum Schemas ============

export const animalSpeciesSchema = z.enum([
  "dog",
  "cat",
  "bird",
  "rabbit",
  "mouse",
  "reptile",
  "horse",
  "other",
]);

export const animalStatusSchema = z.enum([
  "available",
  "adopted",
  "pending",
  "fostered",
  "sick",
]);

export const animalTraitSchema = z.enum([
  "friendly",
  "energetic",
  "calm",
  "shy",
  "playful",
  "independent",
  "affectionate",
  "good_with_kids",
  "good_with_dogs",
  "good_with_cats",
  "needs_training",
  "senior_friendly",
  "high_energy",
  "low_maintenance",
]);

export const animalTraitsSchema = z.array(animalTraitSchema);

export const userRoleSchema = z.enum([
  "admin",
  "shelter_admin",
  "volunteer",
  "user",
]);

export const volunteerStatusSchema = z.enum([
  "pending",
  "active",
  "inactive",
  "suspended",
  "terminated",
]);

export const offerTypeSchema = z.enum([
  "walk",
  "clean",
  "feed",
  "groom",
  "socialize",
  "transport",
  "admin",
  "event",
  "other",
]);

export const offerStatusSchema = z.enum(["active", "paused", "archived"]);

export const errandStatusSchema = z.enum([
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
  "no_show",
]);

export const recurrenceTypeSchema = z.enum([
  "once",
  "daily",
  "weekly",
  "biweekly",
  "monthly",
]);

export const activityTypeSchema = z.enum([
  "walk",
  "feed",
  "clean",
  "groom",
  "play",
  "medical",
  "transport",
  "training",
  "photo",
  "other",
]);

// ============ Skill Types ============

export const skillTypes = [
  "dog_walking",
  "cat_care",
  "small_animal_care",
  "bird_care",
  "cleaning",
  "feeding",
  "grooming",
  "transport",
  "medical_assistance",
  "training",
  "photography",
  "socialization",
] as const;

export const skillTypeSchema = z.enum(skillTypes);

// Mapping from activity types to skill types
export const activityToSkillMap: Record<string, string> = {
  walk: "dog_walking",
  feed: "feeding",
  clean: "cleaning",
  groom: "grooming",
  play: "socialization",
  medical: "medical_assistance",
  transport: "transport",
  training: "training",
  photo: "photography",
  other: "socialization",
};

// ============ Core Entity Schemas ============

export const animalRequiredSkillsSchema = z.array(skillTypeSchema);

export const animalSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  species: animalSpeciesSchema,
  breed: z.string().max(100).optional(),
  age: z.number().int().positive().optional(), // Deprecated: use birthDate
  birthDate: z.coerce.date().optional(), // Birth date for automatic age calculation
  weight: z.number().positive().optional(), // Weight in kilograms
  description: z.string().max(1000).optional(),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
  status: animalStatusSchema,
  traits: animalTraitsSchema.optional(),
  minLevel: z.number().int().min(0).max(20).optional(),
  requiredSkills: animalRequiredSkillsSchema.optional(),
  shelterId: z.string().uuid(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createAnimalSchema = animalSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateAnimalSchema = createAnimalSchema.partial();

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  role: userRoleSchema,
  shelterId: z.string().uuid().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createUserSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateUserSchema = createUserSchema.partial();

// ============ Volunteer Schemas ============

export const timeSlotSchema = z.object({
  start: z.string().regex(timeFormatRegex, "Must be HH:MM format"),
  end: z.string().regex(timeFormatRegex, "Must be HH:MM format"),
});

export const weeklyAvailabilitySchema = z.object({
  monday: z.array(timeSlotSchema).optional(),
  tuesday: z.array(timeSlotSchema).optional(),
  wednesday: z.array(timeSlotSchema).optional(),
  thursday: z.array(timeSlotSchema).optional(),
  friday: z.array(timeSlotSchema).optional(),
  saturday: z.array(timeSlotSchema).optional(),
  sunday: z.array(timeSlotSchema).optional(),
});

// ============ Shelter Schemas ============

export const shelterSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  address: z.string().min(1).max(500),
  city: z.string().min(1).max(100),
  country: z.string().min(1).max(100),
  phone: z.string().max(20).optional(),
  email: z.string().email(),
  website: z.string().url().optional(),
  workingHours: weeklyAvailabilitySchema.optional(), // Operating hours for each day
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createShelterSchema = shelterSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateShelterSchema = createShelterSchema.partial();

export const volunteerSkillsSchema = z.array(z.string().min(1).max(50));

export const volunteerGradeSchema = z.number().int().min(0).max(5); // 0 = unrated, 1-5 = star rating

export const volunteerSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  shelterId: z.string().uuid(),
  status: volunteerStatusSchema,
  grade: volunteerGradeSchema.optional(),
  skills: volunteerSkillsSchema.optional(),
  availability: weeklyAvailabilitySchema.optional(),
  emergencyContact: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
  verifiedAt: z.coerce.date().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createVolunteerSchema = volunteerSchema.omit({
  id: true,
  status: true,
  verifiedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const updateVolunteerSchema = createVolunteerSchema.partial();

export const updateVolunteerStatusSchema = z.object({
  status: volunteerStatusSchema,
  notes: z.string().max(500).optional(),
});

export const updateVolunteerGradeSchema = z.object({
  grade: z.number().int().min(1).max(5), // 1-5 star rating (no 0 when updating)
});

export const updateVolunteerProfileSchema = z.object({
  skills: volunteerSkillsSchema.optional(),
  availability: weeklyAvailabilitySchema.optional(),
  emergencyContact: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
});

// ============ Offer Schemas ============

export const xpMultiplierSchema = z.number().min(0.5).max(2.0).default(1.0);

export const offerSchema = z.object({
  id: z.string().uuid(),
  shelterId: z.string().uuid(),
  type: offerTypeSchema,
  name: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  requirements: z.string().max(500).optional(),
  isPaid: z.boolean(),
  hourlyRate: z.number().positive().optional(),
  estimatedMinutes: z.number().int().positive().max(480).optional(),
  maxVolunteers: z.number().int().positive().max(100).optional(),
  xpMultiplier: xpMultiplierSchema,
  status: offerStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createOfferSchema = offerSchema
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine(
    (data) => !data.isPaid || (data.isPaid && data.hourlyRate !== undefined),
    { message: "hourlyRate is required when isPaid is true", path: ["hourlyRate"] }
  );

export const updateOfferSchema = offerSchema
  .omit({
    id: true,
    shelterId: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

// ============ Errand Schemas ============

export const errandSchema = z.object({
  id: z.string().uuid(),
  volunteerId: z.string().uuid().optional(), // Optional - null means unclaimed/available
  shelterId: z.string().uuid(),
  offerId: z.string().uuid(),
  animalId: z.string().uuid().optional(),
  status: errandStatusSchema,
  isPaid: z.boolean(),
  hourlyRate: z.number().positive().optional(),
  recurrenceType: recurrenceTypeSchema,
  scheduledDate: z.coerce.date(),
  startTime: z.string().regex(timeFormatRegex, "Must be HH:MM format"),
  endTime: z.string().regex(timeFormatRegex, "Must be HH:MM format"),
  acceptDeadline: z.coerce.date().optional(), // Deadline for volunteers to accept
  recurrenceEndDate: z.coerce.date().optional(),
  notes: z.string().max(1000).optional(),
  completedAt: z.coerce.date().optional(),
  cancelledAt: z.coerce.date().optional(),
  cancellationReason: z.string().max(500).optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createErrandSchema = errandSchema
  .omit({
    id: true,
    status: true,
    completedAt: true,
    cancelledAt: true,
    cancellationReason: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine(
    (data) => data.recurrenceType === "once" || data.recurrenceEndDate !== undefined,
    { message: "recurrenceEndDate is required for recurring errands", path: ["recurrenceEndDate"] }
  );

export const updateErrandSchema = errandSchema
  .omit({
    id: true,
    volunteerId: true,
    shelterId: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

export const updateErrandStatusSchema = z
  .object({
    status: errandStatusSchema,
    cancellationReason: z.string().max(500).optional(),
  })
  .refine(
    (data) => data.status !== "cancelled" || data.cancellationReason !== undefined,
    { message: "cancellationReason is required when cancelling", path: ["cancellationReason"] }
  );

export const claimErrandSchema = z.object({
  volunteerId: z.string().uuid(),
  claimUntil: z.coerce.date().optional(), // For recurring errands, claim until this date
});

// ============ Activity History Schemas ============

export const activityHistorySchema = z.object({
  id: z.string().uuid(),
  volunteerId: z.string().uuid(),
  shelterId: z.string().uuid(),
  animalId: z.string().uuid().optional(),
  errandId: z.string().uuid().optional(),
  activityType: activityTypeSchema,
  durationMinutes: z.number().int().positive().max(480),
  notes: z.string().max(1000).optional(),
  performedAt: z.coerce.date(),
  createdAt: z.coerce.date(),
});

export const createActivityHistorySchema = activityHistorySchema.omit({
  id: true,
  createdAt: true,
});

export const updateActivityHistorySchema = activityHistorySchema
  .omit({
    id: true,
    volunteerId: true,
    shelterId: true,
    createdAt: true,
  })
  .partial();

// ============ Skill Attestation Schemas ============

export const skillAttestationSchema = z.object({
  id: z.string().uuid(),
  volunteerId: z.string().uuid(),
  skill: skillTypeSchema,
  verified: z.boolean(),
  verifiedByShelterId: z.string().uuid().optional(),
  verifiedAt: z.coerce.date().optional(),
  autoVerified: z.boolean(),
  activityCount: z.number().int().min(0),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const createSkillAttestationSchema = z.object({
  volunteerId: z.string().uuid(),
  skill: skillTypeSchema,
});

export const verifySkillAttestationSchema = z.object({
  shelterId: z.string().uuid(),
});

// ============ Query/Filter Schemas ============

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const volunteerFilterSchema = paginationSchema.extend({
  shelterId: z.string().uuid().optional(),
  status: volunteerStatusSchema.optional(),
  skill: z.string().optional(),
});

export const animalFilterSchema = paginationSchema.extend({
  shelterId: z.string().uuid().optional(),
  species: animalSpeciesSchema.optional(),
  status: animalStatusSchema.optional(),
  traits: z.string().optional(), // Comma-separated list of traits for filtering
  search: z.string().optional(),
});

export const offerFilterSchema = paginationSchema.extend({
  shelterId: z.string().uuid().optional(),
  type: offerTypeSchema.optional(),
  status: offerStatusSchema.optional(),
  isPaid: z.coerce.boolean().optional(),
});

export const errandFilterSchema = paginationSchema.extend({
  volunteerId: z.string().uuid().optional(),
  shelterId: z.string().uuid().optional(),
  animalId: z.string().uuid().optional(),
  status: errandStatusSchema.optional(),
  offerType: offerTypeSchema.optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
});

export const activityFilterSchema = paginationSchema.extend({
  volunteerId: z.string().uuid().optional(),
  shelterId: z.string().uuid().optional(),
  animalId: z.string().uuid().optional(),
  activityType: activityTypeSchema.optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
});

// ============ Location Search Schemas ============

export const locationSearchSchema = z.object({
  query: z.string().max(100).default(""),
  limit: z.coerce.number().int().positive().max(20).default(10),
});

export const locationSchema = z.object({
  city: z.string(),
  country: z.string(),
  displayName: z.string(),
  shelterCount: z.number().int().nonnegative(),
});

// ============ Type Exports ============

export type AnimalInput = z.infer<typeof createAnimalSchema>;
export type AnimalUpdate = z.infer<typeof updateAnimalSchema>;
export type ShelterInput = z.infer<typeof createShelterSchema>;
export type ShelterUpdate = z.infer<typeof updateShelterSchema>;
export type UserInput = z.infer<typeof createUserSchema>;
export type UserUpdate = z.infer<typeof updateUserSchema>;
export type VolunteerInput = z.infer<typeof createVolunteerSchema>;
export type VolunteerUpdate = z.infer<typeof updateVolunteerSchema>;
export type VolunteerGradeUpdate = z.infer<typeof updateVolunteerGradeSchema>;
export type VolunteerProfileUpdate = z.infer<typeof updateVolunteerProfileSchema>;
export type OfferInput = z.infer<typeof createOfferSchema>;
export type OfferUpdate = z.infer<typeof updateOfferSchema>;
export type ErrandInput = z.infer<typeof createErrandSchema>;
export type ErrandUpdate = z.infer<typeof updateErrandSchema>;
export type ClaimErrandInput = z.infer<typeof claimErrandSchema>;
export type ActivityHistoryInput = z.infer<typeof createActivityHistorySchema>;
export type ActivityHistoryUpdate = z.infer<typeof updateActivityHistorySchema>;
export type PaginationParams = z.infer<typeof paginationSchema>;
export type AnimalFilterParams = z.infer<typeof animalFilterSchema>;
export type VolunteerFilterParams = z.infer<typeof volunteerFilterSchema>;
export type OfferFilterParams = z.infer<typeof offerFilterSchema>;
export type ErrandFilterParams = z.infer<typeof errandFilterSchema>;
export type ActivityFilterParams = z.infer<typeof activityFilterSchema>;
export type AnimalTrait = z.infer<typeof animalTraitSchema>;
export type AnimalTraits = z.infer<typeof animalTraitsSchema>;
export type LocationSearchParams = z.infer<typeof locationSearchSchema>;
export type Location = z.infer<typeof locationSchema>;
export type SkillType = (typeof skillTypes)[number];
export type SkillAttestation = z.infer<typeof skillAttestationSchema>;
export type CreateSkillAttestationInput = z.infer<typeof createSkillAttestationSchema>;
export type VerifySkillAttestationInput = z.infer<typeof verifySkillAttestationSchema>;
export type AnimalRequiredSkills = z.infer<typeof animalRequiredSkillsSchema>;
