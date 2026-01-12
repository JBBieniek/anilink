"use client";

import { useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { Pagination } from "@/components/ui/Pagination";
import { AnimalCard } from "@/components/animal/AnimalCard";
import { AnimalFilters } from "@/components/animal/AnimalFilters";
import { useAnimals } from "@/lib/hooks/useAnimals";
import { useShelters } from "@/lib/hooks/useShelters";
import { LocationResponse } from "@/lib/api";

interface FilterState {
  species: string;
  status: string;
  traits: string[];
  shelterId: string;
  search: string;
  location: LocationResponse | null;
}

export default function AnimalsPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    species: "",
    status: "",
    traits: [],
    shelterId: "",
    search: "",
    location: null,
  });

  const { animals, loading, error, totalPages, total, refetch } = useAnimals({
    page,
    pageSize: 12,
    species: filters.species || undefined,
    status: filters.status || undefined,
    traits: filters.traits.length > 0 ? filters.traits : undefined,
    shelterId: filters.shelterId || undefined,
    search: filters.search || undefined,
    city: filters.location?.city || undefined,
    country: filters.location?.country || undefined,
  });

  const { shelters } = useShelters({ pageSize: 100 });

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  if (loading && animals.length === 0) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Animals"
        description={`${total} animals looking for help`}
      />

      {/* Filters */}
      <AnimalFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        shelters={shelters.map((s) => ({ id: s.id, name: s.name }))}
        className="mb-6"
      />

      {/* Results */}
      {animals.length === 0 ? (
        <EmptyState
          title="No animals found"
          message="Try adjusting your filters to see more results"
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {animals.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
