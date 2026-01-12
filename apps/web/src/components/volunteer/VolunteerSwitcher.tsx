"use client";

import { useState, useRef, useEffect } from "react";
import { useVolunteerContext } from "@/contexts/VolunteerContext";

export function VolunteerSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { currentVolunteer, allVolunteers, loading, switchVolunteer } =
    useVolunteerContext();

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = async (volunteerId: string) => {
    await switchVolunteer(volunteerId);
    setIsOpen(false);
  };

  // Show placeholder during SSR and initial hydration
  if (!mounted) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 bg-primary-50 border border-primary-200 rounded-lg">
        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold text-sm">
          ?
        </div>
        <div className="text-left">
          <div className="text-xs text-primary-600 font-medium">Testing as:</div>
          <div className="text-sm font-semibold text-gray-900">Loading...</div>
        </div>
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 transition-colors"
        disabled={loading}
      >
        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold text-sm">
          {currentVolunteer?.user?.name?.charAt(0).toUpperCase() || "?"}
        </div>
        <div className="text-left">
          <div className="text-xs text-primary-600 font-medium">Testing as:</div>
          <div className="text-sm font-semibold text-gray-900">
            {currentVolunteer?.user?.name || "Select Volunteer"}
          </div>
        </div>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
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
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">
              Switch Volunteer
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Select a volunteer to test the app as that user
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="py-2">
              {allVolunteers.map((volunteer) => {
                const isSelected = currentVolunteer?.id === volunteer.id;
                return (
                  <button
                    key={volunteer.id}
                    onClick={() => handleSelect(volunteer.id)}
                    className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      isSelected ? "bg-primary-50" : ""
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                        isSelected ? "bg-primary-600" : "bg-gray-400"
                      }`}
                    >
                      {volunteer.user?.name?.charAt(0).toUpperCase() || "V"}
                    </div>
                    <div className="flex-1 text-left">
                      <div
                        className={`text-sm font-semibold ${
                          isSelected ? "text-primary-700" : "text-gray-900"
                        }`}
                      >
                        {volunteer.user?.name || "Unknown Volunteer"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {volunteer.shelter?.name || "No shelter"} - Grade:{" "}
                        {volunteer.grade ?? "Unrated"}
                      </div>
                      <div className="text-xs text-gray-400">
                        {volunteer._count?.errands || 0} errands -{" "}
                        {volunteer._count?.activities || 0} activities
                      </div>
                    </div>
                    {isSelected && (
                      <svg
                        className="w-5 h-5 text-primary-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
