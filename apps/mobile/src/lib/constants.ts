// Color palette
export const colors = {
  primary: {
    50: "#eff6ff",
    100: "#dbeafe",
    200: "#bfdbfe",
    500: "#3b82f6",
    600: "#2563eb",
    700: "#1d4ed8",
  },
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },
  green: {
    50: "#f0fdf4",
    100: "#dcfce7",
    500: "#22c55e",
    600: "#16a34a",
  },
  yellow: {
    50: "#fefce8",
    500: "#eab308",
    600: "#ca8a04",
  },
  red: {
    50: "#fef2f2",
    500: "#ef4444",
    600: "#dc2626",
  },
  blue: {
    50: "#eff6ff",
    500: "#3b82f6",
    600: "#2563eb",
  },
};

// Status colors
export const statusColors: Record<string, { bg: string; text: string }> = {
  available: { bg: colors.green[100], text: colors.green[600] },
  pending: { bg: colors.yellow[50], text: colors.yellow[600] },
  adopted: { bg: colors.blue[50], text: colors.blue[600] },
  fostered: { bg: colors.primary[100], text: colors.primary[600] },
  scheduled: { bg: colors.blue[50], text: colors.blue[600] },
  in_progress: { bg: colors.yellow[50], text: colors.yellow[600] },
  completed: { bg: colors.green[100], text: colors.green[600] },
  cancelled: { bg: colors.gray[100], text: colors.gray[600] },
  no_show: { bg: colors.red[50], text: colors.red[600] },
  active: { bg: colors.green[100], text: colors.green[600] },
  inactive: { bg: colors.gray[100], text: colors.gray[600] },
};

// Offer type labels and icons
export const offerTypeLabels: Record<string, string> = {
  walk: "Walking",
  clean: "Cleaning",
  feed: "Feeding",
  groom: "Grooming",
  socialize: "Socializing",
  transport: "Transport",
  admin: "Admin",
  event: "Event",
  other: "Other",
};

// Species configuration - emojis and pastel card background colors
export const speciesConfig: Record<
  string,
  { emoji: string; cardBg: string; accentBg: string; text: string; label: string }
> = {
  dog: {
    emoji: "🐕",
    cardBg: "#eff6ff", // blue-50
    accentBg: "#dbeafe", // blue-100
    text: "#1d4ed8", // blue-700
    label: "Dog",
  },
  cat: {
    emoji: "🐈",
    cardBg: "#faf5ff", // purple-50
    accentBg: "#f3e8ff", // purple-100
    text: "#7c3aed", // purple-600
    label: "Cat",
  },
  bird: {
    emoji: "🐦",
    cardBg: "#fffbeb", // amber-50
    accentBg: "#fef3c7", // amber-100
    text: "#b45309", // amber-700
    label: "Bird",
  },
  rabbit: {
    emoji: "🐰",
    cardBg: "#fdf2f8", // pink-50
    accentBg: "#fce7f3", // pink-100
    text: "#be185d", // pink-700
    label: "Rabbit",
  },
  mouse: {
    emoji: "🐁",
    cardBg: "#fff7ed", // orange-50
    accentBg: "#ffedd5", // orange-100
    text: "#c2410c", // orange-700
    label: "Mouse",
  },
  reptile: {
    emoji: "🦎",
    cardBg: "#f0fdf4", // green-50
    accentBg: "#dcfce7", // green-100
    text: "#15803d", // green-700
    label: "Reptile",
  },
  horse: {
    emoji: "🐴",
    cardBg: "#fefce8", // yellow-50
    accentBg: "#fef9c3", // yellow-100
    text: "#854d0e", // yellow-800
    label: "Horse",
  },
  other: {
    emoji: "🐾",
    cardBg: "#f9fafb", // gray-50
    accentBg: "#f3f4f6", // gray-100
    text: "#374151", // gray-700
    label: "Other",
  },
};

// Helper to get species config with fallback
export function getSpeciesConfig(species: string) {
  return speciesConfig[species.toLowerCase()] || speciesConfig.other;
}

// Legacy export for backward compatibility
export const speciesEmoji: Record<string, string> = Object.fromEntries(
  Object.entries(speciesConfig).map(([k, v]) => [k, v.emoji])
);

// Days of week
export const daysOfWeek = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export const dayLabels: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

// Animal traits
export const animalTraits = [
  "friendly",
  "energetic",
  "calm",
  "shy",
  "playful",
  "independent",
  "affectionate",
  "good_with_kids",
  "good_with_dogs",
  "good_with_cats",
  "needs_training",
  "senior_friendly",
  "high_energy",
  "low_maintenance",
] as const;

export const traitLabels: Record<string, string> = {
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

// Activity types
export const activityTypes = [
  "walk",
  "feed",
  "clean",
  "groom",
  "play",
  "medical",
  "transport",
  "training",
  "photo",
  "other",
] as const;

export const activityTypeLabels: Record<string, string> = {
  walk: "Walk",
  feed: "Feeding",
  clean: "Cleaning",
  groom: "Grooming",
  play: "Play Time",
  medical: "Medical",
  transport: "Transport",
  training: "Training",
  photo: "Photo Session",
  other: "Other",
};

export const activityTypeEmoji: Record<string, string> = {
  walk: "🚶",
  feed: "🍖",
  clean: "🧹",
  groom: "✂️",
  play: "🎾",
  medical: "💊",
  transport: "🚗",
  training: "🎓",
  photo: "📷",
  other: "📝",
};
