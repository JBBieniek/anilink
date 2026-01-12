"use client";

import { Card, CardBody } from "../ui/Card";
import { Button } from "../ui/Button";

interface AnimalManagementCardProps {
  animal: {
    id: string;
    name: string;
    species: string;
    breed?: string | null;
    age?: number | null;
    status: string;
    imageUrl?: string | null;
    description?: string | null;
  };
  onEdit: () => void;
  onDelete: () => void;
}

const statusColors: Record<string, string> = {
  available: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  adopted: "bg-blue-100 text-blue-800",
  fostered: "bg-purple-100 text-purple-800",
};

const speciesIcons: Record<string, string> = {
  dog: "dog",
  cat: "cat",
  other: "other",
};

function SpeciesIcon({ species }: { species: string }) {
  const icons: Record<string, React.ReactNode> = {
    dog: (
      <svg
        className="w-8 h-8 text-gray-400"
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
    ),
    cat: (
      <svg
        className="w-8 h-8 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    other: (
      <svg
        className="w-8 h-8 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    ),
  };

  return icons[species.toLowerCase()] || icons.other;
}

export function AnimalManagementCard({
  animal,
  onEdit,
  onDelete,
}: AnimalManagementCardProps) {
  const statusClass =
    statusColors[animal.status.toLowerCase()] || statusColors.available;

  return (
    <Card>
      <CardBody>
        <div className="flex items-start gap-4">
          {/* Image/Icon */}
          <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {animal.imageUrl ? (
              <img
                src={animal.imageUrl}
                alt={animal.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Hide broken image and show icon instead
                  e.currentTarget.style.display = "none";
                  e.currentTarget.parentElement?.classList.add("show-icon");
                }}
              />
            ) : (
              <SpeciesIcon species={animal.species} />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-gray-900 truncate">
                {animal.name}
              </h3>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusClass}`}
              >
                {animal.status}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              <span className="capitalize">{animal.species}</span>
              {animal.breed && ` - ${animal.breed}`}
              {animal.age !== null &&
                animal.age !== undefined &&
                ` - ${animal.age} ${animal.age === 1 ? "year" : "years"} old`}
            </p>
            {animal.description && (
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                {animal.description}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete}>
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

export default AnimalManagementCard;
