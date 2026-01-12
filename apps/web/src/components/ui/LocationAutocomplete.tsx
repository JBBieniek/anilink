"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useLocationSearch } from "../../lib/hooks/useLocations";
import { LocationResponse } from "../../lib/api";

interface LocationAutocompleteProps {
  value: LocationResponse | null;
  onChange: (location: LocationResponse | null) => void;
  placeholder?: string;
  className?: string;
}

export function LocationAutocomplete({
  value,
  onChange,
  placeholder = "Filter by location...",
  className = "",
}: LocationAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value?.displayName || "");
  const [isOpen, setIsOpen] = useState(false);
  const { locations, loading, search, clear } = useLocationSearch();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update input when value changes externally
  useEffect(() => {
    setInputValue(value?.displayName || "");
  }, [value]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      setIsOpen(true);
      search(val);

      // Clear selection if input is modified
      if (value && val !== value.displayName) {
        onChange(null);
      }
    },
    [value, onChange, search]
  );

  const handleSelect = useCallback(
    (location: LocationResponse) => {
      setInputValue(location.displayName);
      onChange(location);
      setIsOpen(false);
      clear();
    },
    [onChange, clear]
  );

  const handleClear = useCallback(() => {
    setInputValue("");
    onChange(null);
    setIsOpen(false);
    clear();
    inputRef.current?.focus();
  }, [onChange, clear]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    },
    []
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => inputValue && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          aria-label="Filter by location"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        />
        {/* Location pin icon */}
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
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        {/* Clear button */}
        {(inputValue || value) && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 focus:outline-none"
            aria-label="Clear location"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (inputValue || loading) && (
        <div
          className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto"
          role="listbox"
        >
          {loading && (
            <div className="px-4 py-3 text-gray-500 text-sm flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Searching...
            </div>
          )}
          {!loading && locations.length === 0 && inputValue && (
            <div className="px-4 py-3 text-gray-500 text-sm">
              No locations found for "{inputValue}"
            </div>
          )}
          {!loading &&
            locations.map((location) => (
              <button
                key={`${location.city}-${location.country}`}
                type="button"
                onClick={() => handleSelect(location)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none flex items-center justify-between"
                role="option"
              >
                <span className="text-gray-900">{location.displayName}</span>
                <span className="text-xs text-gray-400">
                  {location.shelterCount} shelter
                  {location.shelterCount !== 1 ? "s" : ""}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default LocationAutocomplete;
