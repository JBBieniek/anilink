"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "../ui/Button";
import { LocationAutocomplete } from "../ui/LocationAutocomplete";
import { LocationResponse } from "../../lib/api";

interface FilterState {
  species: string;
  status: string;
  traits: string[];
  shelterId: string;
  search: string;
  location: LocationResponse | null;
}

interface AnimalFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  shelters?: Array<{ id: string; name: string }>;
  className?: string;
}

const speciesOptions = [
  { value: "", label: "All Species" },
  { value: "dog", label: "🐕 Dogs" },
  { value: "cat", label: "🐈 Cats" },
  { value: "bird", label: "🐦 Birds" },
  { value: "rabbit", label: "🐰 Rabbits" },
  { value: "mouse", label: "🐁 Mice" },
  { value: "reptile", label: "🦎 Reptiles" },
  { value: "horse", label: "🐴 Horses" },
  { value: "other", label: "🐾 Other" },
];

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "available", label: "Available" },
  { value: "pending", label: "Pending" },
  { value: "adopted", label: "Adopted" },
  { value: "fostered", label: "Fostered" },
];

const traitOptions = [
  { value: "friendly", label: "Friendly" },
  { value: "energetic", label: "Energetic" },
  { value: "calm", label: "Calm" },
  { value: "shy", label: "Shy" },
  { value: "playful", label: "Playful" },
  { value: "independent", label: "Independent" },
  { value: "affectionate", label: "Affectionate" },
  { value: "good_with_kids", label: "Good with Kids" },
  { value: "good_with_dogs", label: "Good with Dogs" },
  { value: "good_with_cats", label: "Good with Cats" },
  { value: "needs_training", label: "Needs Training" },
  { value: "senior_friendly", label: "Senior Friendly" },
  { value: "high_energy", label: "High Energy" },
  { value: "low_maintenance", label: "Low Maintenance" },
];

export function AnimalFilters({
  filters,
  onFilterChange,
  shelters = [],
  className = "",
}: AnimalFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);
  const [traitsOpen, setTraitsOpen] = useState(false);
  const traitsRef = useRef<HTMLDivElement>(null);

  // Close traits dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (traitsRef.current && !traitsRef.current.contains(event.target as Node)) {
        setTraitsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFilterChange = useCallback(
    (key: keyof FilterState, value: string | string[]) => {
      onFilterChange({ ...filters, [key]: value });
    },
    [filters, onFilterChange]
  );

  const handleTraitToggle = useCallback(
    (trait: string) => {
      const newTraits = filters.traits.includes(trait)
        ? filters.traits.filter((t) => t !== trait)
        : [...filters.traits, trait];
      handleFilterChange("traits", newTraits);
    },
    [filters.traits, handleFilterChange]
  );

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleFilterChange("search", localSearch);
    },
    [localSearch, handleFilterChange]
  );

  const handleClearFilters = useCallback(() => {
    setLocalSearch("");
    onFilterChange({
      species: "",
      status: "",
      traits: [],
      shelterId: "",
      search: "",
      location: null,
    });
  }, [onFilterChange]);

  const hasActiveFilters =
    filters.species || filters.status || filters.traits.length > 0 || filters.shelterId || filters.search || filters.location;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex-1">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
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
        </form>

        {/* Species Filter */}
        <div>
          <select
            value={filters.species}
            onChange={(e) => handleFilterChange("species", e.target.value)}
            className="w-full lg:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            aria-label="Filter by species"
          >
            {speciesOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="w-full lg:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            aria-label="Filter by status"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Traits Filter */}
        <div className="relative" ref={traitsRef}>
          <button
            type="button"
            onClick={() => setTraitsOpen(!traitsOpen)}
            className="w-full lg:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-left flex items-center justify-between gap-2"
            aria-label="Filter by traits"
          >
            <span className="text-gray-700">
              {filters.traits.length === 0
                ? "All Traits"
                : `${filters.traits.length} trait${filters.traits.length > 1 ? "s" : ""}`}
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${traitsOpen ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {traitsOpen && (
            <div className="absolute z-10 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
              <div className="p-2">
                {traitOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={filters.traits.includes(option.value)}
                      onChange={() => handleTraitToggle(option.value)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Shelter Filter */}
        {shelters.length > 0 && (
          <div>
            <select
              value={filters.shelterId}
              onChange={(e) => handleFilterChange("shelterId", e.target.value)}
              className="w-full lg:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
              aria-label="Filter by shelter"
            >
              <option value="">All Shelters</option>
              {shelters.map((shelter) => (
                <option key={shelter.id} value={shelter.id}>
                  {shelter.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Location Filter */}
        <LocationAutocomplete
          value={filters.location}
          onChange={(location) => onFilterChange({ ...filters, location })}
          className="w-full lg:w-64"
        />

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="md" onClick={handleClearFilters}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

export { traitOptions };
export default AnimalFilters;
