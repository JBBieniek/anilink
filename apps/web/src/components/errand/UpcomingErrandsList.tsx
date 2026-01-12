"use client";

import { useState } from "react";
import { Card, CardBody } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import type { ErrandResponse } from "@/lib/api";
import { useClaimErrand } from "@/lib/hooks/useErrands";
import { getOfferTypeConfig } from "@/lib/constants";

interface UpcomingErrandsListProps {
  errands: ErrandResponse[];
  loading: boolean;
  error: string | null;
  currentVolunteerId?: string;
  onClaimSuccess?: () => void;
  emptyMessage?: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}

export function UpcomingErrandsList({
  errands,
  loading,
  error,
  currentVolunteerId,
  onClaimSuccess,
  emptyMessage = "No upcoming errands scheduled.",
}: UpcomingErrandsListProps) {
  const { claimErrand, loading: claimLoading, error: claimError } = useClaimErrand();
  const [claimingErrandId, setClaimingErrandId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleClaim = async (errandId: string) => {
    if (!currentVolunteerId) return;

    setClaimingErrandId(errandId);
    setLocalError(null);

    const result = await claimErrand(errandId, currentVolunteerId);

    if (result) {
      onClaimSuccess?.();
    } else {
      setLocalError(claimError || "Failed to claim errand");
    }

    setClaimingErrandId(null);
  };

  if (loading && errands.length === 0) {
    return (
      <Card>
        <CardBody>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-3 text-gray-500">Loading upcoming errands...</span>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-8 text-red-600">{error}</div>
        </CardBody>
      </Card>
    );
  }

  if (errands.length === 0) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📅</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Upcoming Errands</h4>
            <p className="text-gray-500">{emptyMessage}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {(localError || claimError) && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
          {localError || claimError}
        </div>
      )}

      {errands.map((errand) => {
        const offerConfig = getOfferTypeConfig(errand.offer?.type || "other");
        const isAvailable = !errand.volunteerId;
        const isClaiming = claimingErrandId === errand.id;
        const isOwnErrand = currentVolunteerId && errand.volunteerId === currentVolunteerId;
        const isShelterWide = !errand.animalId;

        return (
          <Card key={errand.id} hoverable>
            <CardBody>
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">
                  {offerConfig.emoji}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900">
                      {errand.offer?.name || offerConfig.label}
                    </span>
                    {isAvailable ? (
                      <Badge variant="success" size="sm">Available</Badge>
                    ) : isOwnErrand ? (
                      <Badge variant="info" size="sm">Your Errand</Badge>
                    ) : (
                      <Badge variant="default" size="sm">Claimed</Badge>
                    )}
                    {isShelterWide && (
                      <Badge variant="warning" size="sm">Shelter-wide</Badge>
                    )}
                    {errand.isPaid && (
                      <Badge variant="success" size="sm">
                        ${errand.hourlyRate}/hr
                      </Badge>
                    )}
                  </div>

                  <div className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">{formatDate(errand.scheduledDate)}</span>
                    {" "}
                    {formatTime(errand.startTime)} - {formatTime(errand.endTime)}
                  </div>

                  {errand.volunteer?.user && !isOwnErrand && (
                    <p className="text-sm text-gray-500 mt-1">
                      Assigned to {errand.volunteer.user.name}
                    </p>
                  )}

                  {errand.notes && (
                    <p className="text-sm text-gray-500 mt-2 italic">{errand.notes}</p>
                  )}
                </div>

                {/* Action */}
                <div className="flex-shrink-0">
                  {isAvailable && currentVolunteerId && (
                    <Button
                      size="sm"
                      onClick={() => handleClaim(errand.id)}
                      loading={isClaiming}
                      disabled={claimLoading}
                    >
                      Claim
                    </Button>
                  )}
                  {isOwnErrand && (
                    <span className="text-sm text-green-600 font-medium">
                      You&apos;re assigned
                    </span>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}

export default UpcomingErrandsList;
