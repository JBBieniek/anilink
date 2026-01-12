"use client";

import { useRouter } from "next/navigation";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/ErrorMessage";
import { useShelterContext } from "@/contexts/ShelterContext";
import { useCreateAnimal } from "@/lib/hooks/useAnimalMutations";
import { AnimalForm, AnimalFormData } from "@/components/animal/AnimalForm";

export default function NewAnimalPage() {
  const router = useRouter();
  const { selectedShelter, isLoading } = useShelterContext();
  const { createAnimal, loading, error } = useCreateAnimal();

  if (isLoading) {
    return <PageLoading />;
  }

  if (!selectedShelter) {
    return (
      <div>
        <PageHeader title="Add New Animal" />
        <EmptyState
          title="No Shelter Selected"
          message="Please select a shelter to add animals."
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (data: AnimalFormData) => {
    const result = await createAnimal({
      ...data,
      shelterId: selectedShelter.id,
    });

    if (result) {
      router.push("/manage");
    }
  };

  return (
    <div>
      <PageHeader
        title="Add New Animal"
        description={`Adding to ${selectedShelter.name}`}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Manage", href: "/manage" },
              { label: "Add Animal" },
            ]}
          />
        }
      />

      <AnimalForm
        onSubmit={handleSubmit}
        onCancel={() => router.push("/manage")}
        loading={loading}
        error={error}
      />
    </div>
  );
}
