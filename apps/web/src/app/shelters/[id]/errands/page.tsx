"use client";

import { use, useState } from "react";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { AnimalErrandsGroup } from "@/components/errand/AnimalErrandsGroup";
import { ErrandFilters } from "@/components/errand/ErrandFilters";
import { ErrandHistory } from "@/components/errand/ErrandHistory";
import { useShelter } from "@/lib/hooks/useShelters";
import {
  useErrandsByAnimal,
  useClaimErrand,
  useErrandHistory,
} from "@/lib/hooks/useErrands";
import { useCurrentVolunteer } from "@/contexts/VolunteerContext";

interface PageProps {
  params: Promise<{ id: string }>;
}

type Tab = "available" | "history";

export default function ShelterErrandsPage({ params }: PageProps) {
  const { id: shelterId } = use(params);

  // Tab state
  const [activeTab, setActiveTab] = useState<Tab>("available");

  // Filters state
  const [offerType, setOfferType] = useState("");

  // Fetch shelter details
  const {
    shelter,
    loading: shelterLoading,
    error: shelterError,
  } = useShelter(shelterId);

  // Fetch current volunteer (for claiming and skill matching)
  const { volunteer } = useCurrentVolunteer();

  // Fetch available errands (unclaimed, scheduled)
  const {
    groups: availableGroups,
    loading: availableLoading,
    error: availableError,
    refetch: refetchAvailable,
  } = useErrandsByAnimal(shelterId, { offerType, available: true });

  // Fetch errand history
  const {
    errands: historyErrands,
    stats: historyStats,
    loading: historyLoading,
    error: historyError,
    refetch: refetchHistory,
  } = useErrandHistory(shelterId, { offerType });

  // Claim errand mutation
  const { claimErrand } = useClaimErrand();
  const [claimingErrandId, setClaimingErrandId] = useState<string | null>(null);

  const handleClaimErrand = async (errandId: string) => {
    if (!volunteer) {
      alert("You must be logged in as a volunteer to claim errands");
      return;
    }

    setClaimingErrandId(errandId);
    const result = await claimErrand(errandId, volunteer.id);
    setClaimingErrandId(null);

    if (result) {
      refetchAvailable();
      refetchHistory();
    }
  };

  const loading = shelterLoading;
  const error = shelterError;

  if (loading && !shelter) {
    return <PageLoading />;
  }

  if (error) {
    return <PageError message={error} onRetry={refetchAvailable} />;
  }

  if (!shelter) {
    return (
      <EmptyState
        title="Shelter Not Found"
        message="The shelter you're looking for doesn't exist."
        icon={
          <svg
            className="w-12 h-12"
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
        }
      />
    );
  }

  const totalAvailable = availableGroups.reduce(
    (sum, g) => sum + g.errands.length,
    0
  );

  return (
    <div>
      <PageHeader
        title={`Errands at ${shelter.name}`}
        description={
          totalAvailable > 0
            ? `${totalAvailable} errand${totalAvailable !== 1 ? "s" : ""} available to claim`
            : "No errands available right now"
        }
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Shelters", href: "/shelters" },
              { label: shelter.name, href: `/shelters/${shelterId}` },
              { label: "Errands" },
            ]}
          />
        }
      />

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("available")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "available"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Available Errands
            {totalAvailable > 0 && (
              <span className="ml-2 bg-primary-100 text-primary-600 py-0.5 px-2 rounded-full text-xs">
                {totalAvailable}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "history"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            History
            {historyStats.totalErrands > 0 && (
              <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                {historyStats.totalErrands}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Filters - only show for available tab */}
      {activeTab === "available" && (
        <ErrandFilters
          status=""
          onStatusChange={() => {}}
          offerType={offerType}
          onOfferTypeChange={setOfferType}
          volunteerSkills={volunteer?.skills || undefined}
          hideStatusFilter
        />
      )}

      {/* Available Errands Tab */}
      {activeTab === "available" && (
        <>
          {availableLoading ? (
            <PageLoading />
          ) : availableError ? (
            <PageError message={availableError} onRetry={refetchAvailable} />
          ) : availableGroups.length === 0 ? (
            <EmptyState
              title="No Available Errands"
              message={
                offerType
                  ? "No errands match your current filter. Try adjusting it."
                  : "There are no errands available to claim at this shelter right now."
              }
              icon={
                <svg
                  className="w-12 h-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              }
            />
          ) : (
            <div className="space-y-6">
              {availableGroups.map((group) => (
                <AnimalErrandsGroup
                  key={group.animal?.id || "shelter-wide"}
                  animal={group.animal}
                  errands={group.errands}
                  onClaimErrand={handleClaimErrand}
                  claimingErrandId={claimingErrandId}
                  currentVolunteerId={volunteer?.id}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <>
          {historyLoading ? (
            <PageLoading />
          ) : historyError ? (
            <PageError message={historyError} onRetry={refetchHistory} />
          ) : (
            <ErrandHistory
              errands={historyErrands}
              stats={historyStats}
              loading={historyLoading}
            />
          )}
        </>
      )}
    </div>
  );
}
