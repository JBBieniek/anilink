"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "../ui/Button";
import { Card, CardBody } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { api, ApiError, ErrandResponse } from "@/lib/api";
import { useClaimErrand } from "@/lib/hooks/useErrands";
import { activityTypeConfig, getOfferTypeConfig } from "@/lib/constants";

interface VolunteerRequestFormProps {
  animalId: string;
  animalName: string;
  shelterId?: string;
  volunteerId: string;
  onSuccess?: () => void;
  onCancel: () => void;
}

const activityTypes = Object.entries(activityTypeConfig).map(([key, config]) => ({
  value: key.toUpperCase(),
  label: config.label,
  emoji: config.emoji,
}));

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

export function VolunteerRequestForm({
  animalId,
  animalName,
  shelterId,
  volunteerId,
  onSuccess,
  onCancel,
}: VolunteerRequestFormProps) {
  const [activeTab, setActiveTab] = useState<"errands" | "custom">("errands");

  // Available errands state
  const [availableErrands, setAvailableErrands] = useState<ErrandResponse[]>([]);
  const [errandsLoading, setErrandsLoading] = useState(true);
  const [errandsError, setErrandsError] = useState<string | null>(null);
  const { claimErrand, loading: claimLoading, error: claimError } = useClaimErrand();
  const [claimingErrandId, setClaimingErrandId] = useState<string | null>(null);

  // Custom request form state
  const [activityType, setActivityType] = useState("");
  const [message, setMessage] = useState("");
  const [proposedDate, setProposedDate] = useState("");
  const [proposedTime, setProposedTime] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Set minimum date to today
  const today = new Date().toISOString().split("T")[0];

  // Fetch available errands
  const fetchAvailableErrands = useCallback(async () => {
    if (!shelterId) {
      setErrandsLoading(false);
      return;
    }

    setErrandsLoading(true);
    setErrandsError(null);

    try {
      const response = await api.errands.list({
        shelterId,
        animalId,
        includeShelterwideForAnimal: true,
        available: true,
        upcoming: true,
        pageSize: 50,
      });

      if (response.success && response.data) {
        setAvailableErrands(response.data);
      } else {
        setErrandsError(response.error || "Failed to fetch available errands");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrandsError(err.message);
      } else {
        setErrandsError("An unexpected error occurred");
      }
    } finally {
      setErrandsLoading(false);
    }
  }, [shelterId, animalId]);

  useEffect(() => {
    fetchAvailableErrands();
  }, [fetchAvailableErrands]);

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading && !claimLoading) {
        onCancel();
      }
    },
    [onCancel, loading, claimLoading]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [handleEscape]);

  const handleClaimErrand = async (errandId: string) => {
    setClaimingErrandId(errandId);
    setErrandsError(null);

    const result = await claimErrand(errandId, volunteerId);

    if (result) {
      onSuccess?.();
    } else {
      setErrandsError(claimError || "Failed to claim errand");
      setClaimingErrandId(null);
    }
  };

  const handleSubmitCustomRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!activityType) {
      setError("Please select an activity type");
      return;
    }
    if (!proposedDate) {
      setError("Please select a date");
      return;
    }
    if (!proposedTime) {
      setError("Please select a time");
      return;
    }

    setLoading(true);

    try {
      const response = await api.volunteerRequests.create({
        volunteerId,
        animalId,
        activityType,
        message: message || undefined,
        proposedDate,
        proposedTime,
        estimatedMinutes,
      });

      if (response.success) {
        onSuccess?.();
      } else {
        setError(response.error || "Failed to submit request");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 transition-opacity"
        onClick={loading || claimLoading ? undefined : onCancel}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-lg shadow-xl max-w-lg w-full animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 id="modal-title" className="text-xl font-semibold text-gray-900">
              Help {animalName}
            </h3>
            <button
              onClick={onCancel}
              disabled={loading || claimLoading}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-4">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab("errands")}
                className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
                  activeTab === "errands"
                    ? "text-primary-600 border-b-2 border-primary-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Available Errands
                {availableErrands.length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary-100 text-primary-600 rounded-full">
                    {availableErrands.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("custom")}
                className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
                  activeTab === "custom"
                    ? "text-primary-600 border-b-2 border-primary-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Custom Request
              </button>
            </div>
          </div>

          {/* Available Errands Tab */}
          {activeTab === "errands" && (
            <div>
              {errandsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner />
                  <span className="ml-3 text-gray-500">Loading available errands...</span>
                </div>
              ) : errandsError ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
                  {errandsError}
                </div>
              ) : availableErrands.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-gray-600 mb-2">No available errands right now</p>
                  <p className="text-sm text-gray-500">
                    Try the Custom Request tab to propose your own time
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {availableErrands.map((errand) => {
                    const offerConfig = getOfferTypeConfig(errand.offer?.type || "other");
                    const isClaiming = claimingErrandId === errand.id;
                    const isShelterWide = !errand.animalId;

                    return (
                      <Card key={errand.id} className="border border-gray-200">
                        <CardBody className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-xl">
                              {offerConfig.emoji}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-gray-900">
                                  {errand.offer?.name || offerConfig.label}
                                </span>
                                {isShelterWide && (
                                  <Badge variant="warning" size="sm">Shelter-wide</Badge>
                                )}
                                {errand.isPaid && (
                                  <Badge variant="success" size="sm">${errand.hourlyRate}/hr</Badge>
                                )}
                              </div>

                              <div className="text-sm text-gray-600 mt-1">
                                {formatDate(errand.scheduledDate)} at {formatTime(errand.startTime)} - {formatTime(errand.endTime)}
                              </div>

                              {errand.notes && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{errand.notes}</p>
                              )}
                            </div>

                            <Button
                              size="sm"
                              onClick={() => handleClaimErrand(errand.id)}
                              loading={isClaiming}
                              disabled={claimLoading}
                            >
                              Claim
                            </Button>
                          </div>
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              )}

              {/* Switch to custom tab hint */}
              {availableErrands.length > 0 && (
                <p className="text-center text-sm text-gray-500 mt-4">
                  Can&apos;t find what you&apos;re looking for?{" "}
                  <button
                    onClick={() => setActiveTab("custom")}
                    className="text-primary-600 hover:underline font-medium"
                  >
                    Submit a custom request
                  </button>
                </p>
              )}
            </div>
          )}

          {/* Custom Request Tab */}
          {activeTab === "custom" && (
            <div>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmitCustomRequest} className="space-y-4">
                {/* Activity Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Activity Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={loading}
                  >
                    <option value="">Select activity type...</option>
                    {activityTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.emoji} {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Proposed Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={proposedDate}
                      onChange={(e) => setProposedDate(e.target.value)}
                      min={today}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={proposedTime}
                      onChange={(e) => setProposedTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Duration: {estimatedMinutes} minutes
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="180"
                    step="15"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    disabled={loading}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>15 min</span>
                    <span>1 hour</span>
                    <span>2 hours</span>
                    <span>3 hours</span>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message to Shelter (optional)
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell the shelter why you'd like to help with this animal..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                    disabled={loading}
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" loading={loading}>
                    Submit Request
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VolunteerRequestForm;
