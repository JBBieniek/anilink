// API client for AniLink mobile app
import { API_URL } from "./config";

const API_BASE_URL = API_URL;

// Export for debugging
export const getApiUrl = () => API_BASE_URL;

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  timeout?: number;
}

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, timeout = 10000, ...fetchOptions } = options;

  let url = `${API_BASE_URL}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // Add timeout using AbortController
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    console.log(`[API] Fetching: ${url}`);
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "Bypass-Tunnel-Reminder": "true",
        ...fetchOptions.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.error || `HTTP error ${response.status}`
      );
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(0, `Request timeout after ${timeout}ms - URL: ${url}`);
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, `Network error: ${error instanceof Error ? error.message : "Unknown"} - URL: ${url}`);
  }
}

// API Response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Volunteer types
export interface VolunteerResponse {
  id: string;
  userId: string;
  shelterId: string;
  status: string;
  grade?: number | null;
  skills?: string[];
  availability?: Record<string, Array<{ start: string; end: string }>>;
  emergencyContact?: string | null;
  notes?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  shelter?: {
    id: string;
    name: string;
    city: string;
    country: string;
  };
  _count?: {
    errands: number;
    activities: number;
  };
  totalHoursVolunteered?: number;
}

// Shelter types
export interface ShelterResponse {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone?: string | null;
  email: string;
  website?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    animals: number;
    volunteers: number;
    offers: number;
  };
  animals?: AnimalResponse[];
}

// Animal types
export interface AnimalResponse {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  age?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  status: string;
  traits?: string[];
  shelterId: string;
  createdAt: string;
  updatedAt: string;
  shelter?: {
    id: string;
    name: string;
    city: string;
  };
}

// Errand types
export interface ErrandResponse {
  id: string;
  volunteerId?: string | null;
  shelterId: string;
  offerId: string;
  animalId?: string | null;
  status: string;
  isPaid: boolean;
  hourlyRate?: number | null;
  recurrenceType: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  recurrenceEndDate?: string | null;
  notes?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
  volunteer?: {
    id: string;
    user?: {
      id: string;
      name: string;
      email: string;
    };
  } | null;
  animal?: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  } | null;
  offer?: {
    id: string;
    type: string;
    name: string;
    description?: string | null;
    estimatedMinutes?: number | null;
  } | null;
  shelter?: {
    id: string;
    name: string;
  };
}

// Activity types
export interface ActivityResponse {
  id: string;
  volunteerId: string;
  animalId?: string | null;
  shelterId: string;
  errandId?: string | null;
  activityType: string;
  durationMinutes: number;
  notes?: string | null;
  performedAt: string;
  createdAt: string;
  volunteer?: {
    id: string;
    name: string;
  };
  animal?: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  };
  shelter?: {
    id: string;
    name: string;
    city: string;
  };
}

export interface MyAnimalResponse {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  imageUrl?: string | null;
  status: string;
  traits?: string[];
  shelter: {
    id: string;
    name: string;
    city: string;
  };
  myErrandCount: number;
  lastErrandDate: string;
  recentActivities: Array<{
    id: string;
    activityType: string;
    durationMinutes: number;
    notes?: string | null;
    performedAt: string;
    volunteer: {
      id: string;
      name: string;
    };
  }>;
  totalActivities: number;
}

export interface AnimalActivityResponse {
  animal: {
    id: string;
    name: string;
    species: string;
    breed?: string | null;
    age?: number | null;
    imageUrl?: string | null;
    status: string;
    traits?: string[];
    shelter: {
      id: string;
      name: string;
      city: string;
    };
  };
  activities: Array<{
    id: string;
    activityType: string;
    durationMinutes: number;
    notes?: string | null;
    performedAt: string;
    volunteer: {
      id: string;
      name: string;
    };
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Location types
export interface LocationResponse {
  city: string;
  country: string;
  displayName: string;
  shelterCount: number;
}

// Volunteer Activity History types
export interface VolunteerActivityHistoryResponse {
  volunteer: {
    id: string;
    name: string;
  };
  activities: Array<{
    id: string;
    activityType: string;
    durationMinutes: number;
    notes: string | null;
    performedAt: string;
    rating: number | null;
    feedback: string | null;
    ratedAt: string | null;
    animal: {
      id: string;
      name: string;
      species: string;
      breed: string | null;
      imageUrl: string | null;
    } | null;
    shelter: {
      id: string;
      name: string;
      city: string;
      country: string;
    } | null;
  }>;
  stats: {
    totalActivities: number;
    totalMinutes: number;
    totalHours: number;
    byType: Array<{ type: string; label: string; count: number; minutes: number; hours: number }>;
    uniqueAnimals: number;
    uniqueShelters: number;
    weeklyHours: Array<{ week: string; weekLabel: string; hours: number; minutes: number; paidHours: number; paidMinutes: number; unpaidHours: number; unpaidMinutes: number }>;
    monthlyHours: Array<{ month: string; monthLabel: string; hours: number; minutes: number; paidHours: number; paidMinutes: number; unpaidHours: number; unpaidMinutes: number }>;
    totalIncome: number;
    incomeByWeek: Array<{ week: string; weekLabel: string; income: number }>;
    incomeByMonth: Array<{ month: string; monthLabel: string; income: number }>;
    xp: {
      total: number;
      level: number;
      title: string;
      currentLevelXp: number;
      xpInCurrentLevel: number;
      xpRequiredForNextLevel: number;
      nextLevelXp: number;
      progress: number;
    };
  };
  filterOptions: {
    activityTypes: Array<{ value: string; label: string; count: number }>;
    shelters: Array<{ id: string; name: string; count: number }>;
    animals: Array<{ id: string; name: string; species: string; count: number }>;
  };
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

// API functions
export const api = {
  // Volunteers
  volunteers: {
    get: (id: string) =>
      fetchApi<ApiResponse<VolunteerResponse>>(`/api/volunteers/${id}`),

    list: (params?: {
      page?: number;
      pageSize?: number;
      shelterId?: string;
      status?: string;
    }) =>
      fetchApi<PaginatedResponse<VolunteerResponse>>("/api/volunteers", {
        params,
      }),

    update: (
      id: string,
      data: {
        skills?: string[];
        availability?: Record<string, Array<{ start: string; end: string }>>;
        emergencyContact?: string;
        notes?: string;
      }
    ) =>
      fetchApi<ApiResponse<VolunteerResponse>>(`/api/volunteers/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },

  // Shelters
  shelters: {
    get: (
      id: string,
      params?: { animalStatus?: string; animalSpecies?: string }
    ) =>
      fetchApi<ApiResponse<ShelterResponse>>(`/api/shelters/${id}`, { params }),

    list: (params?: {
      page?: number;
      pageSize?: number;
      city?: string;
      country?: string;
      search?: string;
    }) =>
      fetchApi<PaginatedResponse<ShelterResponse>>("/api/shelters", { params }),
  },

  // Animals
  animals: {
    get: (id: string) =>
      fetchApi<ApiResponse<AnimalResponse>>(`/api/animals/${id}`),

    list: (params?: {
      page?: number;
      pageSize?: number;
      shelterId?: string;
      species?: string;
      status?: string;
      traits?: string;
      city?: string;
      country?: string;
    }) =>
      fetchApi<PaginatedResponse<AnimalResponse>>("/api/animals", { params }),
  },

  // Errands
  errands: {
    get: (id: string) =>
      fetchApi<ApiResponse<ErrandResponse>>(`/api/errands/${id}`),

    list: (params?: {
      page?: number;
      pageSize?: number;
      shelterId?: string;
      animalId?: string;
      volunteerId?: string;
      status?: string;
      offerType?: string;
      available?: boolean;
      history?: boolean;
    }) =>
      fetchApi<PaginatedResponse<ErrandResponse>>("/api/errands", {
        params: params
          ? {
              ...params,
              available: params.available ? "true" : undefined,
              history: params.history ? "true" : undefined,
            }
          : undefined,
      }),

    claim: (id: string, volunteerId: string) =>
      fetchApi<ApiResponse<ErrandResponse>>(`/api/errands/${id}/claim`, {
        method: "POST",
        body: JSON.stringify({ volunteerId }),
      }),
  },

  // Activities
  activities: {
    list: (params?: {
      page?: number;
      pageSize?: number;
      volunteerId?: string;
      animalId?: string;
      shelterId?: string;
      activityType?: string;
      fromDate?: string;
      toDate?: string;
    }) =>
      fetchApi<PaginatedResponse<ActivityResponse>>("/api/activities", {
        params,
      }),

    myAnimals: (volunteerId: string) =>
      fetchApi<ApiResponse<MyAnimalResponse[]>>(
        `/api/activities/my-animals/${volunteerId}`
      ),

    animalHistory: (
      animalId: string,
      params?: { page?: number; pageSize?: number }
    ) =>
      fetchApi<ApiResponse<AnimalActivityResponse>>(
        `/api/activities/animal/${animalId}`,
        { params }
      ),

    volunteerHistory: (
      volunteerId: string,
      params?: {
        page?: number;
        pageSize?: number;
        activityType?: string;
        shelterId?: string;
        animalId?: string;
      }
    ) =>
      fetchApi<ApiResponse<VolunteerActivityHistoryResponse>>(
        `/api/activities/volunteer/${volunteerId}/history`,
        { params }
      ),
  },

  // Locations
  locations: {
    search: (params?: { query?: string; limit?: number }) =>
      fetchApi<ApiResponse<LocationResponse[]>>("/api/locations", { params }),
  },
};

export { ApiError };
export type { ApiResponse, PaginatedResponse };
