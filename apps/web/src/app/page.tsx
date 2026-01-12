"use client";

import Link from "next/link";
import { Card, CardBody } from "@/components/ui/Card";
import { PageLoading } from "@/components/ui/LoadingSpinner";
import { PageError } from "@/components/ui/ErrorMessage";
import { ShelterCard } from "@/components/shelter/ShelterCard";
import { useShelters } from "@/lib/hooks/useShelters";

export default function HomePage() {
  const { shelters, loading, error, refetch } = useShelters({ pageSize: 3 });

  if (loading) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={refetch} />;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold text-gray-900">
          Welcome to AniLink
        </h1>
        <p className="mt-4 text-xl text-gray-600">
          Your volunteer portal for animal shelters
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/profile">
          <Card hoverable className="h-full">
            <CardBody className="text-center py-8">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                My Profile
              </h3>
              <p className="mt-2 text-gray-600">
                View your volunteer profile, skills, and availability
              </p>
            </CardBody>
          </Card>
        </Link>

        <Link href="/shelters">
          <Card hoverable className="h-full">
            <CardBody className="text-center py-8">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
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
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                Browse Shelters
              </h3>
              <p className="mt-2 text-gray-600">
                Discover animal shelters in your area
              </p>
            </CardBody>
          </Card>
        </Link>

        <Link href="/animals">
          <Card hoverable className="h-full">
            <CardBody className="text-center py-8">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-red-600"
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
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                Meet the Animals
              </h3>
              <p className="mt-2 text-gray-600">
                Browse animals looking for help and love
              </p>
            </CardBody>
          </Card>
        </Link>
      </div>

      {/* Featured Shelters */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Featured Shelters</h2>
          <Link
            href="/shelters"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shelters.map((shelter) => (
            <ShelterCard key={shelter.id} shelter={shelter} />
          ))}
        </div>
      </section>
    </div>
  );
}
