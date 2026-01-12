"use client";

import { useState } from "react";
import { Card, CardHeader, CardBody } from "../ui/Card";
import { ErrandCard } from "./ErrandCard";
import type { ErrandResponse } from "@/lib/api";

interface AnimalErrandsGroupProps {
  animal: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  } | null;
  errands: ErrandResponse[];
  onClaimErrand?: (errandId: string) => void;
  claimingErrandId?: string | null;
  currentVolunteerId?: string;
}

const speciesIcons: Record<string, string> = {
  dog: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8",
  cat: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8",
  other: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8",
};

export function AnimalErrandsGroup({
  animal,
  errands,
  onClaimErrand,
  claimingErrandId,
  currentVolunteerId,
}: AnimalErrandsGroupProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const availableCount = errands.filter(
    (e) => e.status === "scheduled" && !e.volunteerId
  ).length;

  return (
    <Card>
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Animal image or icon */}
            {animal ? (
              animal.imageUrl ? (
                <img
                  src={animal.imageUrl}
                  alt={animal.name}
                  className="w-12 h-12 rounded-lg object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                  <span className="text-xl">
                    {animal.species === "dog"
                      ? "🐕"
                      : animal.species === "cat"
                        ? "🐈"
                        : "🐾"}
                  </span>
                </div>
              )
            ) : (
              <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-primary-600"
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
            )}

            {/* Animal info */}
            <div>
              <h3 className="font-semibold text-gray-900">
                {animal ? animal.name : "Shelter-wide Tasks"}
              </h3>
              <p className="text-sm text-gray-500">
                {animal ? (
                  <span className="capitalize">{animal.species}</span>
                ) : (
                  "Tasks not specific to any animal"
                )}
                <span className="mx-2">·</span>
                {errands.length} errand{errands.length !== 1 ? "s" : ""}
                {availableCount > 0 && (
                  <span className="ml-2 text-green-600">
                    ({availableCount} available)
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Expand/collapse indicator */}
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardBody className="pt-0">
          <div className="space-y-3">
            {errands.map((errand) => (
              <ErrandCard
                key={errand.id}
                errand={errand}
                onClaim={onClaimErrand}
                claiming={claimingErrandId === errand.id}
                currentVolunteerId={currentVolunteerId}
              />
            ))}
          </div>
        </CardBody>
      )}
    </Card>
  );
}

export default AnimalErrandsGroup;
