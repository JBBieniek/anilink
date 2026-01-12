"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { PageLoading, LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PageError } from "@/components/ui/ErrorMessage";
import { Button } from "@/components/ui/Button";
import { useAnimal } from "@/lib/hooks/useAnimals";
import { useAnimalActivity } from "@/lib/hooks/useAnimalActivity";
import { useAnimalErrands } from "@/lib/hooks/useAnimalErrands";
import { getSpeciesConfig, getActivityTypeConfig } from "@/lib/constants";
import { useCurrentVolunteer } from "@/contexts/VolunteerContext";
import VolunteerRequestForm from "@/components/volunteer/VolunteerRequestForm";
import UpcomingErrandsList from "@/components/errand/UpcomingErrandsList";

interface AnimalDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

export default function AnimalDetailPage({ params }: AnimalDetailPageProps) {
  const { id } = use(params);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const { volunteer: currentVolunteer } = useCurrentVolunteer();

  const { animal, loading, error, refetch } = useAnimal(id);
  const {
    data: activityData,
    loading: activityLoading,
    error: activityError,
    loadMore,
    hasMore,
  } = useAnimalActivity({ animalId: id, pageSize: 10 });

  // Fetch errands once we have the animal data with shelter info
  const shelterId = animal?.shelter?.id || null;
  const {
    upcomingErrands,
    pastErrands: _pastErrands,
    loading: errandsLoading,
    error: errandsError,
    refetch: refetchErrands,
  } = useAnimalErrands(id, shelterId);

  if (loading) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={refetch} />;
  if (!animal) return <PageError message="Animal not found" />;

  const speciesConfig = getSpeciesConfig(animal.species);

  return (
    <div>
      <PageHeader
        title={animal.name}
        breadcrumb={
          <Breadcrumb
            items={[{ label: "Animals", href: "/animals" }, { label: animal.name }]}
          />
        }
      />

      {/* Animal Info Card */}
      <Card className={speciesConfig.cardBgClass}>
        <CardBody>
          <div className="flex items-start gap-6">
            <div className={`w-32 h-32 rounded-xl flex items-center justify-center flex-shrink-0 ${speciesConfig.accentBgClass}`}>
              {animal.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={animal.imageUrl} alt={animal.name} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <span className="text-5xl">{speciesConfig.emoji}</span>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-2xl font-bold text-gray-900">{animal.name}</h2>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${speciesConfig.accentBgClass} ${speciesConfig.textClass}`}>
                  {speciesConfig.emoji} {speciesConfig.label}
                </span>
                <StatusBadge status={animal.status} />
              </div>

              <p className="text-gray-600 mt-2">
                {animal.breed || "Unknown breed"}
                {animal.age && ` - ${animal.age} ${animal.age === 1 ? "year" : "years"} old`}
              </p>

              {animal.shelter && (
                <p className="mt-3">
                  <span className="text-gray-500">Located at </span>
                  <Link href={`/shelters/${animal.shelter.id}`} className="text-primary-600 hover:underline font-medium">
                    {animal.shelter.name}
                  </Link>
                  {animal.shelter.city && (
                    <span className="text-gray-500">, {animal.shelter.city}</span>
                  )}
                </p>
              )}

              {animal.description && (
                <p className="text-gray-700 mt-4">{animal.description}</p>
              )}

              {/* Traits */}
              {animal.traits && animal.traits.length > 0 && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {animal.traits.map((trait) => (
                      <Badge key={trait} variant="default" size="sm">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Request to Help Button */}
              {currentVolunteer && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  {requestSubmitted ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">Request submitted! The shelter will review it soon.</span>
                    </div>
                  ) : (
                    <Button onClick={() => setShowRequestForm(true)}>
                      Request to Help {animal.name}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Volunteer Request Form Modal */}
      {showRequestForm && currentVolunteer && (
        <VolunteerRequestForm
          animalId={animal.id}
          animalName={animal.name}
          shelterId={animal.shelter?.id}
          volunteerId={currentVolunteer.id}
          onSuccess={() => {
            setShowRequestForm(false);
            setRequestSubmitted(true);
            refetchErrands();
          }}
          onCancel={() => setShowRequestForm(false)}
        />
      )}

      {/* Upcoming Errands Section */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Upcoming Errands</h3>
          <span className="text-sm text-gray-500">
            {upcomingErrands.length} {upcomingErrands.length === 1 ? "errand" : "errands"} scheduled
          </span>
        </div>

        <UpcomingErrandsList
          errands={upcomingErrands}
          loading={errandsLoading}
          error={errandsError}
          currentVolunteerId={currentVolunteer?.id}
          onClaimSuccess={refetchErrands}
          emptyMessage="No upcoming errands for this animal. Check back later or request to help!"
        />
      </div>

      {/* Past Activities Section */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Past Activities</h3>
          {activityData && (
            <span className="text-sm text-gray-500">
              {activityData.total} {activityData.total === 1 ? "activity" : "activities"}
            </span>
          )}
        </div>

        {activityLoading && !activityData ? (
          <Card>
            <CardBody>
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
                <span className="ml-3 text-gray-500">Loading activity history...</span>
              </div>
            </CardBody>
          </Card>
        ) : activityError ? (
          <Card>
            <CardBody>
              <div className="text-center py-8 text-red-600">{activityError}</div>
            </CardBody>
          </Card>
        ) : activityData && activityData.activities.length > 0 ? (
          <div className="space-y-3">
            {activityData.activities.map((activity) => {
              const activityConfig = getActivityTypeConfig(activity.activityType);
              return (
                <Card key={activity.id} hoverable>
                  <CardBody>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">
                        {activityConfig.emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            {activityConfig.label}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDuration(activity.durationMinutes)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          by <span className="font-medium">{activity.volunteer.name}</span>
                        </p>
                        {activity.notes && (
                          <p className="text-sm text-gray-600 mt-2 italic">{activity.notes}</p>
                        )}
                      </div>

                      <div className="flex-shrink-0 text-right">
                        <div className="text-sm font-medium text-gray-700">
                          {formatRelativeDate(activity.performedAt)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatDate(activity.performedAt)}
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              );
            })}

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  onClick={loadMore}
                  loading={activityLoading}
                >
                  Load More Activities
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Card>
            <CardBody>
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📋</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">No Activity History</h4>
                <p className="text-gray-500">Activities with this animal will appear here.</p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
