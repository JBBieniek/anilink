"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError } from "@/components/ui/ErrorMessage";
import { AnimalCard } from "@/components/animal/AnimalCard";
import { Button } from "@/components/ui/Button";
import { useShelter } from "@/lib/hooks/useShelters";

interface ShelterDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ShelterDetailPage({ params }: ShelterDetailPageProps) {
  const { id } = use(params);
  const [statusFilter, setStatusFilter] = useState("");

  const { shelter, loading, error, refetch } = useShelter(id, {
    animalStatus: statusFilter || undefined,
  });

  if (loading) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={refetch} />;
  if (!shelter) return <PageError message="Shelter not found" />;

  const statusOptions = [
    { value: "", label: "All Animals" },
    { value: "available", label: "Available" },
    { value: "pending", label: "Pending" },
    { value: "adopted", label: "Adopted" },
    { value: "fostered", label: "Fostered" },
  ];

  return (
    <div>
      <PageHeader
        title={shelter.name}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Shelters", href: "/shelters" },
              { label: shelter.name },
            ]}
          />
        }
        actions={
          <div className="flex gap-2">
            <Link href={`/shelters/${id}/requests`}>
              <Button variant="outline">Manage Requests</Button>
            </Link>
            <Link href={`/shelters/${id}/errands`}>
              <Button>View Errands</Button>
            </Link>
          </div>
        }
      />

      {/* Shelter Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Info */}
        <Card className="lg:col-span-2">
          <CardBody>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-8 h-8 text-primary-600"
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
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">
                  {shelter.name}
                </h2>
                <p className="text-gray-600 mt-1">
                  {shelter.address}
                  <br />
                  {shelter.city}, {shelter.country}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {shelter.email && (
                <div>
                  <span className="text-sm text-gray-500">Email</span>
                  <p className="text-gray-900">
                    <a
                      href={`mailto:${shelter.email}`}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      {shelter.email}
                    </a>
                  </p>
                </div>
              )}
              {shelter.phone && (
                <div>
                  <span className="text-sm text-gray-500">Phone</span>
                  <p className="text-gray-900">
                    <a
                      href={`tel:${shelter.phone}`}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      {shelter.phone}
                    </a>
                  </p>
                </div>
              )}
              {shelter.website && (
                <div>
                  <span className="text-sm text-gray-500">Website</span>
                  <p className="text-gray-900">
                    <a
                      href={shelter.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700"
                    >
                      Visit website
                    </a>
                  </p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Stats */}
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900">Statistics</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Animals</span>
                <span className="text-2xl font-bold text-gray-900">
                  {shelter._count?.animals || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Volunteers</span>
                <span className="text-2xl font-bold text-gray-900">
                  {shelter._count?.volunteers || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Offers</span>
                <span className="text-2xl font-bold text-gray-900">
                  {shelter._count?.offers || 0}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Animals Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Animals</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {shelter.animals && shelter.animals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shelter.animals.map((animal) => (
              <AnimalCard
                key={animal.id}
                animal={animal}
                showShelter={false}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardBody className="text-center py-8 text-gray-500">
              No animals found matching the selected filter.
            </CardBody>
          </Card>
        )}
      </section>
    </div>
  );
}
