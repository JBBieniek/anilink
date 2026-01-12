"use client";

import Link from "next/link";
import { Card, CardBody } from "../ui/Card";
import { StatusBadge } from "../ui/Badge";
import { getSpeciesConfig } from "@/lib/constants";

interface AnimalData {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  age?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  status: string;
  traits?: string[];
  shelter?: {
    id: string;
    name: string;
    city: string;
  };
}

const traitLabels: Record<string, string> = {
  friendly: "Friendly",
  energetic: "Energetic",
  calm: "Calm",
  shy: "Shy",
  playful: "Playful",
  independent: "Independent",
  affectionate: "Affectionate",
  good_with_kids: "Good with Kids",
  good_with_dogs: "Good with Dogs",
  good_with_cats: "Good with Cats",
  needs_training: "Needs Training",
  senior_friendly: "Senior Friendly",
  high_energy: "High Energy",
  low_maintenance: "Low Maintenance",
};

interface AnimalCardProps {
  animal: AnimalData;
  showShelter?: boolean;
  className?: string;
}

// Species configuration is imported from @/lib/constants to avoid duplication

export function AnimalCard({
  animal,
  showShelter = true,
  className = "",
}: AnimalCardProps) {
  const species = getSpeciesConfig(animal.species);

  return (
    <Link href={`/animals/${animal.id}`}>
      <Card hoverable className={`${species.cardBgClass} ${className}`}>
        <CardBody>
          <div className="flex items-start gap-4">
            {/* Image/Icon with species color */}
            <div className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${species.accentBgClass}`}>
              {animal.imageUrl ? (
                <img
                  src={animal.imageUrl}
                  alt={animal.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-3xl">{species.emoji}</span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900">{animal.name}</h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${species.accentBgClass} ${species.textClass}`}>
                  {species.emoji} {species.label}
                </span>
                <StatusBadge status={animal.status} />
              </div>

              <p className="text-sm text-gray-600 mt-1">
                {animal.breed || "Unknown breed"}
                {animal.age && ` - ${animal.age} ${animal.age === 1 ? "year" : "years"} old`}
              </p>

              {showShelter && animal.shelter && (
                <p className="text-sm text-gray-500 mt-1">
                  {animal.shelter.name}
                </p>
              )}

              {animal.traits && animal.traits.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {animal.traits.slice(0, 4).map((trait) => (
                    <span
                      key={trait}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700"
                    >
                      {traitLabels[trait] || trait}
                    </span>
                  ))}
                  {animal.traits.length > 4 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                      +{animal.traits.length - 4} more
                    </span>
                  )}
                </div>
              )}

              {animal.description && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                  {animal.description}
                </p>
              )}
            </div>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

export default AnimalCard;
