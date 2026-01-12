"use client";

interface ErrandFiltersProps {
  status: string;
  onStatusChange: (status: string) => void;
  offerType: string;
  onOfferTypeChange: (type: string) => void;
  volunteerSkills?: string[];
  hideStatusFilter?: boolean;
}

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const offerTypeOptions = [
  { value: "", label: "All Task Types" },
  { value: "walk", label: "Walking" },
  { value: "feed", label: "Feeding" },
  { value: "clean", label: "Cleaning" },
  { value: "groom", label: "Grooming" },
  { value: "socialize", label: "Socializing" },
  { value: "transport", label: "Transport" },
  { value: "admin", label: "Admin" },
  { value: "event", label: "Event" },
  { value: "other", label: "Other" },
];

// Map volunteer skills to offer types for matching
const skillToOfferType: Record<string, string[]> = {
  dog_walking: ["walk"],
  cat_walking: ["walk"],
  walking: ["walk"],
  feeding: ["feed"],
  cleaning: ["clean"],
  grooming: ["groom"],
  socialization: ["socialize"],
  transport: ["transport"],
  admin: ["admin"],
  events: ["event"],
  foster_care: ["socialize", "feed", "clean"],
  cat_care: ["feed", "clean", "groom", "socialize"],
  dog_care: ["walk", "feed", "clean", "groom", "socialize"],
};

export function ErrandFilters({
  status,
  onStatusChange,
  offerType,
  onOfferTypeChange,
  volunteerSkills,
  hideStatusFilter,
}: ErrandFiltersProps) {
  // Get matching offer types for volunteer's skills
  const matchingOfferTypes = volunteerSkills
    ? new Set(
        volunteerSkills.flatMap((skill) => skillToOfferType[skill] || [])
      )
    : null;

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      {/* Status filter */}
      {!hideStatusFilter && (
        <div className="flex-1 min-w-[200px]">
          <label
            htmlFor="status-filter"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Status
          </label>
          <select
            id="status-filter"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Task type filter */}
      <div className="flex-1 min-w-[200px]">
        <label
          htmlFor="type-filter"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Task Type
          {matchingOfferTypes && matchingOfferTypes.size > 0 && (
            <span className="ml-1 text-xs text-gray-500">
              (matching your skills highlighted)
            </span>
          )}
        </label>
        <select
          id="type-filter"
          value={offerType}
          onChange={(e) => onOfferTypeChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {offerTypeOptions.map((opt) => {
            const isMatching =
              matchingOfferTypes && matchingOfferTypes.has(opt.value);
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
                {isMatching ? " ★" : ""}
              </option>
            );
          })}
        </select>
      </div>

      {/* Quick filter for matching skills */}
      {matchingOfferTypes && matchingOfferTypes.size > 0 && (
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              // Cycle through matching types or show all
              const matchingTypes = Array.from(matchingOfferTypes);
              const currentIndex = matchingTypes.indexOf(offerType);
              if (currentIndex === -1 || currentIndex === matchingTypes.length - 1) {
                onOfferTypeChange("");
              } else {
                onOfferTypeChange(matchingTypes[currentIndex + 1]);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
          >
            Show My Skills
          </button>
        </div>
      )}
    </div>
  );
}

export default ErrandFilters;
