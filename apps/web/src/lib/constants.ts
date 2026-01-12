// Species configuration with emojis and Tailwind classes
export const speciesConfig: Record<
  string,
  {
    emoji: string;
    cardBgClass: string;
    accentBgClass: string;
    textClass: string;
    label: string;
  }
> = {
  dog: {
    emoji: "🐕",
    cardBgClass: "bg-blue-50",
    accentBgClass: "bg-blue-100",
    textClass: "text-blue-700",
    label: "Dog",
  },
  cat: {
    emoji: "🐈",
    cardBgClass: "bg-purple-50",
    accentBgClass: "bg-purple-100",
    textClass: "text-purple-700",
    label: "Cat",
  },
  bird: {
    emoji: "🐦",
    cardBgClass: "bg-amber-50",
    accentBgClass: "bg-amber-100",
    textClass: "text-amber-700",
    label: "Bird",
  },
  rabbit: {
    emoji: "🐰",
    cardBgClass: "bg-pink-50",
    accentBgClass: "bg-pink-100",
    textClass: "text-pink-700",
    label: "Rabbit",
  },
  mouse: {
    emoji: "🐁",
    cardBgClass: "bg-orange-50",
    accentBgClass: "bg-orange-100",
    textClass: "text-orange-700",
    label: "Mouse",
  },
  reptile: {
    emoji: "🦎",
    cardBgClass: "bg-green-50",
    accentBgClass: "bg-green-100",
    textClass: "text-green-700",
    label: "Reptile",
  },
  horse: {
    emoji: "🐴",
    cardBgClass: "bg-yellow-50",
    accentBgClass: "bg-yellow-100",
    textClass: "text-yellow-800",
    label: "Horse",
  },
  other: {
    emoji: "🐾",
    cardBgClass: "bg-gray-50",
    accentBgClass: "bg-gray-100",
    textClass: "text-gray-700",
    label: "Other",
  },
};

// Helper to get species config with fallback
export function getSpeciesConfig(species: string) {
  return speciesConfig[species.toLowerCase()] || speciesConfig.other;
}

// Activity type configuration
export const activityTypeConfig: Record<
  string,
  { emoji: string; label: string; color: string }
> = {
  walk: { emoji: "🚶", label: "Walk", color: "text-blue-600" },
  feed: { emoji: "🍽️", label: "Feed", color: "text-orange-600" },
  clean: { emoji: "🧹", label: "Clean", color: "text-green-600" },
  groom: { emoji: "✂️", label: "Groom", color: "text-purple-600" },
  play: { emoji: "🎾", label: "Play", color: "text-pink-600" },
  medical: { emoji: "💊", label: "Medical", color: "text-red-600" },
  transport: { emoji: "🚗", label: "Transport", color: "text-indigo-600" },
  training: { emoji: "🎓", label: "Training", color: "text-yellow-600" },
  photo: { emoji: "📸", label: "Photo", color: "text-cyan-600" },
  other: { emoji: "📝", label: "Other", color: "text-gray-600" },
};

// Helper to get activity type config with fallback
export function getActivityTypeConfig(activityType: string) {
  return activityTypeConfig[activityType.toLowerCase()] || activityTypeConfig.other;
}

// Offer type configuration (for shelter errands)
export const offerTypeConfig: Record<
  string,
  { emoji: string; label: string; color: string }
> = {
  walk: { emoji: "🚶", label: "Walk", color: "text-blue-600" },
  clean: { emoji: "🧹", label: "Clean", color: "text-green-600" },
  feed: { emoji: "🍽️", label: "Feed", color: "text-orange-600" },
  groom: { emoji: "✂️", label: "Groom", color: "text-purple-600" },
  socialize: { emoji: "🤝", label: "Socialize", color: "text-pink-600" },
  transport: { emoji: "🚗", label: "Transport", color: "text-indigo-600" },
  admin: { emoji: "📋", label: "Admin", color: "text-gray-600" },
  event: { emoji: "🎉", label: "Event", color: "text-yellow-600" },
  other: { emoji: "📝", label: "Other", color: "text-gray-500" },
};

// Helper to get offer type config with fallback
export function getOfferTypeConfig(offerType: string) {
  return offerTypeConfig[offerType.toLowerCase()] || offerTypeConfig.other;
}

// Recurrence type configuration
export const recurrenceTypeConfig: Record<
  string,
  { label: string; description: string }
> = {
  once: { label: "One-time", description: "Occurs only once" },
  daily: { label: "Daily", description: "Repeats every day" },
  weekly: { label: "Weekly", description: "Repeats every week" },
  biweekly: { label: "Bi-weekly", description: "Repeats every two weeks" },
  monthly: { label: "Monthly", description: "Repeats every month" },
};
