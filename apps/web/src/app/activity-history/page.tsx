"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { useActivityHistory } from "@/lib/hooks/useActivityHistory";
import { useCurrentVolunteer } from "@/contexts/VolunteerContext";
import { getSpeciesConfig } from "@/lib/constants";
import { ActivityCharts, IncomeChart, CumulativeHoursChart } from "@/components/charts/ActivityCharts";

// Activity type emoji map
const activityTypeEmoji: Record<string, string> = {
  walk: "🚶",
  feed: "🍽️",
  clean: "🧹",
  groom: "✂️",
  play: "🎾",
  medical: "💊",
  transport: "🚗",
  training: "🎓",
  photo: "📸",
  other: "📝",
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = days[date.getDay()];
  const month = months[date.getMonth()];
  const dayNum = date.getDate();
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day}, ${month} ${dayNum}, ${year}, ${hours}:${minutes}`;
}

function formatShortDate(dateString: string): string {
  const date = new Date(dateString);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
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

function formatTimeRange(startDateString: string, durationMinutes: number): string {
  const startDate = new Date(startDateString);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  return `${formatTime(startDate)} - ${formatTime(endDate)}`;
}

export default function ActivityHistoryPage() {
  const { volunteer, loading: volunteerLoading } = useCurrentVolunteer();
  const [mounted, setMounted] = useState(false);

  // Filters
  const [activityType, setActivityType] = useState("");
  const [shelterId, setShelterId] = useState("");
  const [animalId, setAnimalId] = useState("");
  const [page, setPage] = useState(1);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [activityType, shelterId, animalId]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, loading, error, refetch } = useActivityHistory({
    volunteerId: volunteer?.id || null,
    activityType,
    shelterId,
    animalId,
    page,
    pageSize: 20,
  });

  const clearFilters = () => {
    setActivityType("");
    setShelterId("");
    setAnimalId("");
    setPage(1);
  };

  const hasActiveFilters = activityType || shelterId || animalId;

  if (!mounted || volunteerLoading) {
    return <PageLoading />;
  }

  if (!volunteer) {
    return (
      <EmptyState
        title="No Volunteer Selected"
        message="Please select a volunteer to view activity history."
        icon={
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        }
      />
    );
  }

  if (loading && !data) {
    return <PageLoading />;
  }

  if (error) {
    return <PageError message={error} onRetry={refetch} />;
  }

  return (
    <div>
      <PageHeader
        title="Activity History"
        description={`View all activities performed by ${volunteer.user?.name || "volunteer"}`}
      />

      {/* Level Card */}
      {data?.stats?.xp && (
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-6">
            {/* Level Badge */}
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold">{data.stats.xp.level}</div>
                  <div className="text-xs uppercase tracking-wider opacity-80">Level</div>
                </div>
              </div>
            </div>

            {/* Level Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xl font-bold">{data.stats.xp.title}</span>
                {volunteer.grade !== null && volunteer.grade !== undefined && (
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-sm flex items-center gap-1">
                    <span className="text-yellow-300">★</span>
                    <span>{volunteer.grade}/10</span>
                  </span>
                )}
              </div>
              <div className="text-sm opacity-80 mb-3">
                {data.stats.xp.total.toLocaleString()} XP total
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-white/20 rounded-full h-3">
                <div
                  className="bg-white rounded-full h-3 transition-all duration-500"
                  style={{ width: `${data.stats.xp.progress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs mt-1 opacity-80">
                <span>{data.stats.xp.xpInCurrentLevel.toLocaleString()} / {data.stats.xp.xpRequiredForNextLevel.toLocaleString()} XP</span>
                <span>Level {data.stats.xp.level + 1} at {data.stats.xp.nextLevelXp.toLocaleString()} XP</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Overview */}
      {data?.stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{data.stats.totalActivities}</div>
            <div className="text-sm text-gray-500">Total Activities</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-primary-600">{data.stats.totalHours}h</div>
            <div className="text-sm text-gray-500">Total Time</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-green-600">{data.stats.uniqueAnimals}</div>
            <div className="text-sm text-gray-500">Animals Helped</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-blue-600">{data.stats.uniqueShelters}</div>
            <div className="text-sm text-gray-500">Shelters Visited</div>
          </div>
        </div>
      )}

      {/* Activity Charts */}
      {data?.stats?.weeklyHours && data?.stats?.byType && (
        <ActivityCharts
          weeklyData={data.stats.weeklyHours}
          monthlyData={data.stats.monthlyHours}
          typeData={data.stats.byType}
        />
      )}

      {/* Second Row of Charts: Cumulative Hours + Income */}
      {data?.stats?.weeklyHours && data?.stats?.monthlyHours && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Cumulative Hours Chart */}
          <CumulativeHoursChart
            weeklyData={data.stats.weeklyHours}
            monthlyData={data.stats.monthlyHours}
          />

          {/* Income Chart */}
          {data?.stats?.incomeByWeek && data?.stats?.incomeByMonth && (
            <IncomeChart
              weeklyData={data.stats.incomeByWeek}
              monthlyData={data.stats.incomeByMonth}
              totalIncome={data.stats.totalIncome || 0}
            />
          )}
        </div>
      )}

      {/* Fallback Income Chart (if no monthly hours data) */}
      {(!data?.stats?.monthlyHours) && data?.stats?.incomeByWeek && data?.stats?.incomeByMonth && (
        <div className="mb-6">
          <IncomeChart
            weeklyData={data.stats.incomeByWeek}
            monthlyData={data.stats.incomeByMonth}
            totalIncome={data.stats.totalIncome || 0}
          />
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Activity Type</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Types</option>
              {data?.filterOptions?.activityTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Shelter</label>
            <select
              value={shelterId}
              onChange={(e) => setShelterId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Shelters</option>
              {data?.filterOptions?.shelters.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Animal</label>
            <select
              value={animalId}
              onChange={(e) => setAnimalId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Animals</option>
              {data?.filterOptions?.animals.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {getSpeciesConfig(opt.species).emoji} {opt.name} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 mt-6"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Activity List */}
      {data?.activities && data.activities.length > 0 ? (
        <div className="space-y-3">
          {data.activities.map((activity) => {
            const speciesConfig = activity.animal
              ? getSpeciesConfig(activity.animal.species)
              : null;

            return (
              <div
                key={activity.id}
                className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* Activity Type Icon */}
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                    {activityTypeEmoji[activity.activityType] || "📝"}
                  </div>

                  {/* Activity Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900 capitalize">
                        {activity.activityType.replace("_", " ")}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDuration(activity.durationMinutes)}
                      </span>
                    </div>

                    {activity.animal && (
                      <div className="flex items-center gap-2 text-sm text-gray-700 mb-1">
                        <span>{speciesConfig?.emoji}</span>
                        <span className="font-medium">{activity.animal.name}</span>
                        {activity.animal.breed && (
                          <span className="text-gray-500">({activity.animal.breed})</span>
                        )}
                      </div>
                    )}

                    {activity.shelter && (
                      <div className="text-sm text-gray-500 mb-1">
                        {activity.shelter.name} - {activity.shelter.city}
                      </div>
                    )}

                    {activity.notes && (
                      <p className="text-sm text-gray-600 mt-2 italic">{activity.notes}</p>
                    )}

                    {/* Shelter Rating & Feedback */}
                    {activity.rating !== null && (
                      <div className="mt-3 p-2 bg-amber-50 rounded-lg border border-amber-100">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-600 font-medium text-sm">Shelter Rating:</span>
                          <div className="flex items-center gap-1">
                            <span className="text-amber-500">★</span>
                            <span className="font-semibold text-amber-700">{activity.rating}/10</span>
                          </div>
                        </div>
                        {activity.feedback && (
                          <p className="text-sm text-amber-800 mt-1">{activity.feedback}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Date and Time */}
                  <div className="flex-shrink-0 text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatRelativeDate(activity.performedAt)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatTimeRange(activity.performedAt, activity.durationMinutes)}
                    </div>
                    <div className="text-xs text-gray-400">
                      {formatShortDate(activity.performedAt)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {data.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <div className="text-sm text-gray-500">
                Showing {(data.pagination.page - 1) * data.pagination.pageSize + 1} -{" "}
                {Math.min(
                  data.pagination.page * data.pagination.pageSize,
                  data.pagination.total
                )}{" "}
                of {data.pagination.total}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
                  disabled={page >= data.pagination.totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title="No Activities Found"
          message={
            hasActiveFilters
              ? "No activities match your current filters. Try adjusting them."
              : "No activity history recorded yet."
          }
          icon={
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          }
        />
      )}
    </div>
  );
}
