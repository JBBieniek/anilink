"use client";

import { useRouter } from "next/navigation";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import {
  VolunteerProfileForm,
  VolunteerProfileFormData,
} from "@/components/volunteer/VolunteerProfileForm";
import { useCurrentVolunteer } from "@/contexts/VolunteerContext";
import { useUpdateVolunteer } from "@/lib/hooks/useVolunteer";

export default function EditProfilePage() {
  const router = useRouter();
  const { volunteer, loading, error, refetch } = useCurrentVolunteer();
  const {
    updateVolunteer,
    loading: updating,
    error: updateError,
  } = useUpdateVolunteer();

  const handleSubmit = async (data: VolunteerProfileFormData) => {
    if (!volunteer) return;

    const result = await updateVolunteer(volunteer.id, data);
    if (result) {
      router.push("/profile");
    }
  };

  const handleCancel = () => {
    router.push("/profile");
  };

  if (loading) return <PageLoading />;

  if (error) {
    return <PageError message={error} onRetry={refetch} />;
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
        title="Edit Profile"
        description="Update your volunteer information"
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "My Profile", href: "/profile" },
              { label: "Edit" },
            ]}
          />
        }
      />

      <div className="max-w-3xl">
        <VolunteerProfileForm
          initialData={{
            skills: volunteer.skills || [],
            availability: volunteer.availability || {},
            emergencyContact: volunteer.emergencyContact || "",
            notes: volunteer.notes || "",
          }}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={updating}
          error={updateError}
        />
      </div>
    </div>
  );
}
