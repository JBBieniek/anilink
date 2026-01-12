// Shared TypeScript types for AniLink
import { z } from "zod";
import {
  animalSpeciesSchema,
  animalStatusSchema,
  userRoleSchema,
  volunteerStatusSchema,
  offerTypeSchema,
  offerStatusSchema,
  errandStatusSchema,
  recurrenceTypeSchema,
  activityTypeSchema,
} from "../schemas/index.js";

// ============ Enum Types ============
// All enum types are derived from Zod schemas to ensure single source of truth

export type AnimalSpecies = z.infer<typeof animalSpeciesSchema>;
export type AnimalStatus = z.infer<typeof animalStatusSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type VolunteerStatus = z.infer<typeof volunteerStatusSchema>;
export type OfferType = z.infer<typeof offerTypeSchema>;
export type OfferStatus = z.infer<typeof offerStatusSchema>;
export type ErrandStatus = z.infer<typeof errandStatusSchema>;
export type RecurrenceType = z.infer<typeof recurrenceTypeSchema>;
export type ActivityType = z.infer<typeof activityTypeSchema>;

// ============ Core Entities ============

export interface Animal {
  id: string;
  name: string;
  species: AnimalSpecies;
  breed?: string;
  age?: number; // Deprecated: use birthDate instead
  birthDate?: Date;
  weight?: number;
  description?: string;
  imageUrl?: string;
  status: AnimalStatus;
  traits?: string[];
  minLevel?: number;
  requiredSkills?: string[];
  shelterId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Shelter {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone?: string;
  email: string;
  website?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  shelterId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============ Volunteer Management ============

export interface TimeSlot {
  start: string; // HH:MM format
  end: string;   // HH:MM format
}

export interface WeeklyAvailability {
  monday?: TimeSlot[];
  tuesday?: TimeSlot[];
  wednesday?: TimeSlot[];
  thursday?: TimeSlot[];
  friday?: TimeSlot[];
  saturday?: TimeSlot[];
  sunday?: TimeSlot[];
}

export interface Volunteer {
  id: string;
  userId: string;
  shelterId: string;
  status: VolunteerStatus;
  grade?: number; // 1-5 star rating, 0 = unrated
  skills?: string[];
  availability?: WeeklyAvailability;
  emergencyContact?: string;
  notes?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Offer {
  id: string;
  shelterId: string;
  type: OfferType;
  name: string;
  description?: string;
  requirements?: string;
  isPaid: boolean;
  hourlyRate?: number;
  estimatedMinutes?: number;
  maxVolunteers?: number;
  xpMultiplier: number;
  status: OfferStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Errand {
  id: string;
  volunteerId?: string;
  shelterId: string;
  offerId: string;
  animalId?: string;
  status: ErrandStatus;
  isPaid: boolean;
  hourlyRate?: number;
  recurrenceType: RecurrenceType;
  scheduledDate: Date;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  acceptDeadline?: Date;
  recurrenceEndDate?: Date;
  notes?: string;
  completedAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityHistory {
  id: string;
  volunteerId: string;
  shelterId: string;
  animalId?: string;
  errandId?: string;
  activityType: ActivityType;
  durationMinutes: number;
  notes?: string;
  performedAt: Date;
  rating?: number;
  feedback?: string;
  ratedAt?: Date;
  createdAt: Date;
}

// Note: SkillAttestation type is exported from schemas/index.ts

// ============ API Response Types ============

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============ Entities with Relations ============

export interface VolunteerWithRelations extends Volunteer {
  user?: User;
  shelter?: Shelter;
}

export interface ErrandWithRelations extends Errand {
  volunteer?: Volunteer;
  shelter?: Shelter;
  offer?: Offer;
  animal?: Animal;
}

export interface ActivityHistoryWithRelations extends ActivityHistory {
  volunteer?: Volunteer;
  shelter?: Shelter;
  animal?: Animal;
  errand?: Errand;
}
