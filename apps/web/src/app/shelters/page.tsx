"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError, EmptyState } from "@/components/ui/ErrorMessage";
import { Pagination } from "@/components/ui/Pagination";
import { ShelterCard } from "@/components/shelter/ShelterCard";
import { useShelters } from "@/lib/hooks/useShelters";

export default function SheltersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { shelters, loading, error, totalPages, total, refetch } = useShelters({
    page,
    pageSize: 12,
    search: searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(search);
    setPage(1);
  };

  if (loading && shelters.length === 0) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Shelters"
        description={`${total} shelters available`}
      />

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search shelters by name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Results */}
      {shelters.length === 0 ? (
        <EmptyState
          title="No shelters found"
          message={
            searchQuery
              ? "Try adjusting your search terms"
              : "No shelters are available at the moment"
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5"
              />
            </svg>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {shelters.map((shelter) => (
              <ShelterCard key={shelter.id} shelter={shelter} />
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
