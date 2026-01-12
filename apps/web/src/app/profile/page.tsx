"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { Button } from "@/components/ui/Button";
import { VolunteerProfile } from "@/components/volunteer/VolunteerProfile";
import { useCurrentVolunteer } from "@/contexts/VolunteerContext";
import { useActivityHistory } from "@/lib/hooks/useActivityHistory";

export default function ProfilePage() {
  const { volunteer, loading, error, refetch } = useCurrentVolunteer();

  // Fetch XP data
  const { data: activityData } = useActivityHistory({
    volunteerId: volunteer?.id || null,
    page: 1,
    pageSize: 1, // We only need stats, not activities
  });

  if (loading) return <PageLoading />;

  if (error) {
    return (
      <PageError
        message={error}
        onRetry={refetch}
      />
    );
  }

  if (!volunteer) {
    return (
      <EmptyState
        title="No Profile Found"
        message="Your volunteer profile has not been set up yet."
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
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        }
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="My Profile"
        description="View and manage your volunteer profile"
        actions={
          <Link href="/profile/edit">
            <Button>Edit Profile</Button>
          </Link>
        }
      />

      <VolunteerProfile volunteer={volunteer} xp={activityData?.stats?.xp} />
    </div>
  );
}
