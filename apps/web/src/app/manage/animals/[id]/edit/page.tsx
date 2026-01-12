"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { useShelterContext } from "@/contexts/ShelterContext";
import { useAnimal } from "@/lib/hooks/useAnimals";
import { useUpdateAnimal } from "@/lib/hooks/useAnimalMutations";
import { AnimalForm, AnimalFormData } from "@/components/animal/AnimalForm";

export default function EditAnimalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { selectedShelter } = useShelterContext();
  const {
    animal,
    loading: fetchLoading,
    error: fetchError,
    refetch,
  } = useAnimal(id);
  const { updateAnimal, loading: updateLoading, error: updateError } =
    useUpdateAnimal();

  if (fetchLoading) {
    return <PageLoading />;
  }

  if (fetchError) {
    return <PageError message={fetchError} onRetry={refetch} />;
  }

  if (!animal) {
    return <PageError message="Animal not found" />;
  }

  // Verify the animal belongs to the selected shelter
  if (selectedShelter && animal.shelterId !== selectedShelter.id) {
    return (
      <div>
        <PageHeader title="Access Denied" />
        <EmptyState
          title="Wrong Shelter"
          message="This animal does not belong to your selected shelter. Please select the correct shelter to edit this animal."
          icon={
            <svg
              className="w-full h-full"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (data: AnimalFormData) => {
    const result = await updateAnimal(id, data);

    if (result) {
      router.push("/manage");
    }
  };

  return (
    <div>
      <PageHeader
        title={`Edit ${animal.name}`}
        description="Update animal information"
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Manage", href: "/manage" },
              { label: animal.name },
            ]}
          />
        }
      />

      <AnimalForm
        initialData={{
          name: animal.name,
          species: animal.species,
          breed: animal.breed || undefined,
          age: animal.age || undefined,
          description: animal.description || undefined,
          imageUrl: animal.imageUrl || undefined,
          status: animal.status,
        }}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/manage")}
        loading={updateLoading}
        error={updateError}
      />
    </div>
  );
}
