"use client";

import { Card, CardBody, CardHeader } from "../ui/Card";
import { StatusBadge, SkillBadge } from "../ui/Badge";
import { StarRating } from "../ui/StarRating";

interface VolunteerData {
  id: string;
  status: string;
  grade?: number | null;
  skills?: string[] | null;
  availability?: Record<string, Array<{ start: string; end: string }>> | null;
  emergencyContact?: string | null;
  notes?: string | null;
  verifiedAt?: string | null;
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
  shelter?: {
    id: string;
    name: string;
    city: string;
    country: string;
  } | null;
  _count?: {
    errands: number;
    activities: number;
  } | null;
  totalHoursVolunteered?: number | null;
}

interface XpData {
  total: number;
  level: number;
  title: string;
  currentLevelXp: number;
  xpInCurrentLevel: number;
  xpRequiredForNextLevel: number;
  nextLevelXp: number;
  progress: number;
}

interface VolunteerProfileProps {
  volunteer: VolunteerData;
  xp?: XpData | null;
  className?: string;
}

const weekdays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export function VolunteerProfile({
  volunteer,
  xp,
  className = "",
}: VolunteerProfileProps) {
  const formatTimeSlots = (
    slots: Array<{ start: string; end: string }> | undefined
  ) => {
    if (!slots || slots.length === 0) return "Not available";
    return slots.map((slot) => `${slot.start} - ${slot.end}`).join(", ");
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Section */}
      <Card>
        <CardBody className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar with Level Badge */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-3xl font-semibold text-primary-600">
                {volunteer.user?.name?.charAt(0).toUpperCase() || "V"}
              </span>
            </div>
            {xp && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold border-2 border-white">
                {xp.level}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">
                {volunteer.user?.name || "Unknown Volunteer"}
              </h2>
              <StatusBadge status={volunteer.status} />
              {xp && (
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                  {xp.title}
                </span>
              )}
            </div>
            <p className="text-gray-600 mt-1">{volunteer.user?.email}</p>

            {/* Star Rating */}
            <div className="mt-3">
              <span className="text-sm text-gray-500 mr-2">Rating:</span>
              <StarRating
                rating={volunteer.grade || 0}
                maxRating={10}
                showLabel
                size="sm"
              />
            </div>

            {/* XP Progress Bar */}
            {xp && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>{xp.xpInCurrentLevel.toLocaleString()} / {xp.xpRequiredForNextLevel.toLocaleString()} XP</span>
                  <span>Level {xp.level + 1} at {xp.nextLevelXp.toLocaleString()} XP</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full h-2 transition-all duration-500"
                    style={{ width: `${xp.progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Skills - Inline in header */}
            {volunteer.skills && volunteer.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {volunteer.skills.map((skill) => (
                  <SkillBadge key={skill} skill={skill} />
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="flex gap-6 text-center">
            {xp && (
              <div>
                <div className="text-2xl font-bold text-indigo-600">
                  {xp.level}
                </div>
                <div className="text-sm text-gray-500">Level</div>
              </div>
            )}
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {volunteer._count?.errands || 0}
              </div>
              <div className="text-sm text-gray-500">Errands</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {volunteer.totalHoursVolunteered || 0}
              </div>
              <div className="text-sm text-gray-500">Hours</div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* About Me */}
      {volunteer.notes && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900">About Me</h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 whitespace-pre-wrap">{volunteer.notes}</p>
          </CardBody>
        </Card>
      )}


      {/* Availability Section */}
      {volunteer.availability && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900">Weekly Availability</h3>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {weekdays.map((day) => {
                const slots = volunteer.availability?.[day];
                const isAvailable = slots && slots.length > 0;

                return (
                  <div
                    key={day}
                    className={`p-3 rounded-lg ${
                      isAvailable ? "bg-green-50" : "bg-gray-50"
                    }`}
                  >
                    <div className="font-medium text-gray-900 capitalize">
                      {day}
                    </div>
                    <div
                      className={`text-sm ${
                        isAvailable ? "text-green-700" : "text-gray-500"
                      }`}
                    >
                      {formatTimeSlots(slots)}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Shelter Association */}
      {volunteer.shelter && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900">Associated Shelter</h3>
          </CardHeader>
          <CardBody>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <div>
                <div className="font-medium text-gray-900">
                  {volunteer.shelter.name}
                </div>
                <div className="text-sm text-gray-500">
                  {volunteer.shelter.city}, {volunteer.shelter.country}
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Contact Info */}
      {volunteer.emergencyContact && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900">Emergency Contact</h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600">{volunteer.emergencyContact}</p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

export default VolunteerProfile;
