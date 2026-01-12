"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "../ui/Button";
import { api, ApiError, OfferResponse, AnimalResponse } from "@/lib/api";
import { useOffers } from "@/lib/hooks/useOffers";
import { getOfferTypeConfig, recurrenceTypeConfig } from "@/lib/constants";

interface ErrandCreationFormProps {
  shelterId: string;
  shelterName: string;
  animals?: AnimalResponse[];
  preselectedAnimalId?: string;
  onSuccess?: () => void;
  onCancel: () => void;
}

export function ErrandCreationForm({
  shelterId,
  shelterName,
  animals = [],
  preselectedAnimalId,
  onSuccess,
  onCancel,
}: ErrandCreationFormProps) {
  const { offers, loading: offersLoading, error: offersError } = useOffers(shelterId);

  const [offerId, setOfferId] = useState("");
  const [animalId, setAnimalId] = useState(preselectedAnimalId || "");
  const [scheduledDate, setScheduledDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [recurrenceType, setRecurrenceType] = useState("once");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Set minimum date to today
  const today = new Date().toISOString().split("T")[0];

  const selectedOffer = offers.find((o) => o.id === offerId);
  const isRecurring = recurrenceType !== "once";

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    },
    [onCancel, loading]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [handleEscape]);

  // Auto-calculate end time based on offer's estimated minutes
  useEffect(() => {
    if (startTime && selectedOffer?.estimatedMinutes && !endTime) {
      const [hours, minutes] = startTime.split(":").map(Number);
      const totalMinutes = hours * 60 + minutes + selectedOffer.estimatedMinutes;
      const endHours = Math.floor(totalMinutes / 60) % 24;
      const endMins = totalMinutes % 60;
      setEndTime(
        `${String(endHours).padStart(2, "0")}:${String(endMins).padStart(2, "0")}`
      );
    }
  }, [startTime, selectedOffer?.estimatedMinutes, endTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!offerId) {
      setError("Please select an offer type");
      return;
    }
    if (!scheduledDate) {
      setError("Please select a date");
      return;
    }
    if (!startTime) {
      setError("Please select a start time");
      return;
    }
    if (!endTime) {
      setError("Please select an end time");
      return;
    }
    if (isRecurring && !recurrenceEndDate) {
      setError("Please select an end date for the recurring errand");
      return;
    }
    if (isRecurring && recurrenceEndDate && recurrenceEndDate <= scheduledDate) {
      setError("Recurrence end date must be after the scheduled date");
      return;
    }

    setLoading(true);

    try {
      const response = await api.errands.create({
        shelterId,
        offerId,
        animalId: animalId || undefined,
        scheduledDate,
        startTime,
        endTime,
        recurrenceType,
        recurrenceEndDate: isRecurring ? recurrenceEndDate : undefined,
        notes: notes || undefined,
        isPaid: selectedOffer?.isPaid || false,
        hourlyRate: selectedOffer?.hourlyRate || undefined,
      });

      if (response.success) {
        onSuccess?.();
      } else {
        setError(response.error || "Failed to create errand");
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

  const getOfferLabel = (offer: OfferResponse) => {
    const config = getOfferTypeConfig(offer.type);
    return `${config.emoji} ${offer.name}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 transition-opacity"
        onClick={loading ? undefined : onCancel}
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 id="modal-title" className="text-xl font-semibold text-gray-900">
                Create Errand
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                For {shelterName}
              </p>
            </div>
            <button
              onClick={onCancel}
              disabled={loading}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {(error || offersError) && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error || offersError}
            </div>
          )}

          {offersLoading ? (
            <div className="text-center py-8 text-gray-500">
              Loading available offers...
            </div>
          ) : offers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="font-medium">No active offers available</p>
              <p className="text-sm mt-1">Create offers in the shelter settings first.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Offer Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Offer Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={offerId}
                  onChange={(e) => setOfferId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={loading}
                >
                  <option value="">Select an offer...</option>
                  {offers.map((offer) => (
                    <option key={offer.id} value={offer.id}>
                      {getOfferLabel(offer)}
                      {offer.estimatedMinutes && ` (~${offer.estimatedMinutes} min)`}
                    </option>
                  ))}
                </select>
                {selectedOffer?.description && (
                  <p className="mt-1 text-sm text-gray-500">{selectedOffer.description}</p>
                )}
              </div>

              {/* Animal (optional) */}
              {animals.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Animal (optional)
                  </label>
                  <select
                    value={animalId}
                    onChange={(e) => setAnimalId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={loading}
                  >
                    <option value="">Shelter-wide (no specific animal)</option>
                    {animals.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {animal.name} ({animal.species})
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Leave empty for shelter-wide tasks that aren&apos;t animal-specific
                  </p>
                </div>
              )}

              {/* Scheduled Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scheduled Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={today}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={loading}
                />
              </div>

              {/* Time range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Recurrence Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recurrence
                </label>
                <select
                  value={recurrenceType}
                  onChange={(e) => setRecurrenceType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={loading}
                >
                  {Object.entries(recurrenceTypeConfig).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.label} - {config.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recurrence End Date (conditional) */}
              {isRecurring && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Repeat Until <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={recurrenceEndDate}
                    onChange={(e) => setRecurrenceEndDate(e.target.value)}
                    min={scheduledDate || today}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={loading}
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special instructions or details..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                  disabled={loading}
                />
              </div>

              {/* Offer info badge */}
              {selectedOffer && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    {selectedOffer.isPaid && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                        Paid - ${selectedOffer.hourlyRate}/hr
                      </span>
                    )}
                    {selectedOffer.estimatedMinutes && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                        ~{selectedOffer.estimatedMinutes} min
                      </span>
                    )}
                    {selectedOffer.maxVolunteers && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                        Max {selectedOffer.maxVolunteers} volunteers
                      </span>
                    )}
                  </div>
                </div>
              )}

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
                  Create Errand
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ErrandCreationForm;
