"use client";

import { Card, CardBody } from "../ui/Card";
import { Button } from "../ui/Button";
import type { ErrandResponse } from "@/lib/api";

interface ErrandCardProps {
  errand: ErrandResponse;
  onClaim?: (errandId: string) => void;
  claiming?: boolean;
  currentVolunteerId?: string;
}

const offerTypeIcons: Record<string, string> = {
  walk: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10m10 0l-4 4m4-4l4 4M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2",
  feed: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
  clean: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  groom: "M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z",
  socialize: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  transport: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4",
  admin: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  event: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  other: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
};

const offerTypeLabels: Record<string, string> = {
  walk: "Walking",
  feed: "Feeding",
  clean: "Cleaning",
  groom: "Grooming",
  socialize: "Socializing",
  transport: "Transport",
  admin: "Admin",
  event: "Event",
  other: "Other",
};

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
  no_show: "bg-red-100 text-red-800",
};

export function ErrandCard({
  errand,
  onClaim,
  claiming = false,
  currentVolunteerId,
}: ErrandCardProps) {
  const offerType = errand.offer?.type || "other";
  const iconPath = offerTypeIcons[offerType] || offerTypeIcons.other;
  const typeLabel = offerTypeLabels[offerType] || "Task";

  const scheduledDate = new Date(errand.scheduledDate);
  const dateStr = scheduledDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const isAvailable = errand.status === "scheduled" && !errand.volunteerId;
  const isAssignedToMe = errand.volunteerId === currentVolunteerId;
  const volunteerName = errand.volunteer?.user?.name;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardBody className="flex items-start gap-4">
        {/* Task type icon */}
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
          <svg
            className="w-5 h-5 text-primary-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={iconPath}
            />
          </svg>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-medium text-gray-900">
              {errand.offer?.name || typeLabel}
            </h4>
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[errand.status] || statusColors.scheduled}`}
            >
              {errand.status.replace("_", " ")}
            </span>
          </div>

          <div className="mt-1 text-sm text-gray-600">
            <span className="font-medium">{dateStr}</span>
            <span className="mx-2">·</span>
            <span>
              {errand.startTime} - {errand.endTime}
            </span>
            {errand.offer?.estimatedMinutes && (
              <>
                <span className="mx-2">·</span>
                <span>{errand.offer.estimatedMinutes} min</span>
              </>
            )}
          </div>

          {errand.offer?.description && (
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">
              {errand.offer.description}
            </p>
          )}

          {/* Volunteer assignment */}
          <div className="mt-2">
            {isAvailable ? (
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                <svg
                  className="w-3 h-3 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Available
              </span>
            ) : isAssignedToMe ? (
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-primary-100 text-primary-800">
                Assigned to you
              </span>
            ) : volunteerName ? (
              <span className="text-xs text-gray-500">
                Assigned to {volunteerName}
              </span>
            ) : null}
          </div>
        </div>

        {/* Claim button */}
        {isAvailable && onClaim && (
          <div className="flex-shrink-0">
            <Button
              size="sm"
              onClick={() => onClaim(errand.id)}
              loading={claiming}
            >
              Claim
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

export default ErrandCard;
