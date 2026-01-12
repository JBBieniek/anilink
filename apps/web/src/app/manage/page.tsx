"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { useShelterContext } from "@/contexts/ShelterContext";
import { useAnimals } from "@/lib/hooks/useAnimals";
import { useDeleteAnimal } from "@/lib/hooks/useAnimalMutations";
import { AnimalManagementCard } from "@/components/animal/AnimalManagementCard";
import { DeleteConfirmModal } from "@/components/ui/Modal";

export default function ManageAnimalsPage() {
  const router = useRouter();
  const { selectedShelter, isLoading: shelterLoading } = useShelterContext();
  const [page, setPage] = useState(1);
  const [deleteModalAnimal, setDeleteModalAnimal] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { deleteAnimal, loading: deleteLoading } = useDeleteAnimal();

  const {
    animals,
    loading,
    error,
    totalPages,
    total,
    refetch,
  } = useAnimals({
    page,
    pageSize: 12,
    shelterId: selectedShelter?.id,
  });

  const handleDelete = async () => {
    if (!deleteModalAnimal) return;

    const success = await deleteAnimal(deleteModalAnimal.id);
    if (success) {
      setDeleteModalAnimal(null);
      refetch();
    }
  };

  if (shelterLoading) {
    return <PageLoading />;
  }

  if (!selectedShelter) {
    return (
      <div>
        <PageHeader title="Manage Animals" />
        <EmptyState
          title="No Shelter Selected"
          message="Please select a shelter from the dropdown in the navigation bar to manage animals."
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

  if (loading && animals.length === 0) {
    return <PageLoading />;
  }

  if (error) {
    return <PageError message={error} onRetry={refetch} />;
  }

  return (
    <div>
      <PageHeader
        title="Manage Animals"
        description={`${total} animal${total !== 1 ? "s" : ""} at ${selectedShelter.name}`}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: selectedShelter.name },
              { label: "Manage Animals" },
            ]}
          />
        }
        actions={
          <Button onClick={() => router.push("/manage/animals/new")}>
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Animal
          </Button>
        }
      />

      {animals.length === 0 ? (
        <EmptyState
          title="No animals yet"
          message="Add your first animal to get started managing your shelter."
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          }
          action={
            <Button onClick={() => router.push("/manage/animals/new")}>
              Add Your First Animal
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {animals.map((animal) => (
              <AnimalManagementCard
                key={animal.id}
                animal={animal}
                onEdit={() => router.push(`/manage/animals/${animal.id}/edit`)}
                onDelete={() =>
                  setDeleteModalAnimal({ id: animal.id, name: animal.name })
                }
              />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {deleteModalAnimal && (
        <DeleteConfirmModal
          title="Delete Animal"
          message={`Are you sure you want to delete "${deleteModalAnimal.name}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModalAnimal(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}
