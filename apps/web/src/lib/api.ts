const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error(
    'NEXT_PUBLIC_API_URL environment variable is required. ' +
    'Please create a .env.local file with NEXT_PUBLIC_API_URL=http://localhost:3001'
  );
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | undefined>;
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
  const { params, ...fetchOptions } = options;

  let url = `${API_BASE_URL}${endpoint}`;

  // Add query parameters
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

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorData.error || `HTTP error ${response.status}`
    );
  }

  return response.json();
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
interface VolunteerResponse {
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
    address?: string;
    city: string;
    country: string;
    phone?: string | null;
    email?: string;
    website?: string | null;
  };
  _count?: {
    errands: number;
    activities: number;
  };
  totalHoursVolunteered?: number;
}

// Shelter types
interface ShelterResponse {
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

// Offer types
interface OfferResponse {
  id: string;
  shelterId: string;
  type: string;
  name: string;
  description?: string | null;
  requirements?: string[] | null;
  isPaid: boolean;
  hourlyRate?: number | null;
  estimatedMinutes?: number | null;
  maxVolunteers?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Errand types
interface ErrandResponse {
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
  };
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

// Animal types
interface AnimalResponse {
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

// Location types
interface LocationResponse {
  city: string;
  country: string;
  displayName: string;
  shelterCount: number;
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

    updateGrade: (id: string, grade: number) =>
      fetchApi<ApiResponse<{ id: string; grade: number }>>(
        `/api/volunteers/${id}/grade`,
        {
          method: "PATCH",
          body: JSON.stringify({ grade }),
        }
      ),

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
      search?: string;
    }) =>
      fetchApi<PaginatedResponse<ShelterResponse>>("/api/shelters", { params }),

    stats: (id: string) =>
      fetchApi<
        ApiResponse<{
          shelterId: string;
          shelterName: string;
          animalsByStatus: Record<string, number>;
          animalsBySpecies: Record<string, number>;
          volunteersByStatus: Record<string, number>;
        }>
      >(`/api/shelters/${id}/stats`),

    offers: (id: string) =>
      fetchApi<ApiResponse<OfferResponse[]>>(`/api/shelters/${id}/offers`),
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
      search?: string;
      city?: string;
      country?: string;
    }) =>
      fetchApi<PaginatedResponse<AnimalResponse>>("/api/animals", { params }),

    species: () =>
      fetchApi<ApiResponse<Array<{ species: string; count: number }>>>(
        "/api/animals/species"
      ),

    create: (data: {
      name: string;
      species: string;
      breed?: string;
      age?: number;
      description?: string;
      imageUrl?: string;
      status?: string;
      traits?: string[];
      shelterId: string;
    }) =>
      fetchApi<ApiResponse<AnimalResponse>>("/api/animals", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (
      id: string,
      data: Partial<{
        name: string;
        species: string;
        breed?: string;
        age?: number;
        description?: string;
        imageUrl?: string;
        status: string;
        traits?: string[];
      }>
    ) =>
      fetchApi<ApiResponse<AnimalResponse>>(`/api/animals/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchApi<ApiResponse<{ message: string }>>(`/api/animals/${id}`, {
        method: "DELETE",
      }),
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
      fromDate?: string;
      toDate?: string;
      available?: boolean;
      history?: boolean;
      includeShelterwideForAnimal?: boolean;
      upcoming?: boolean;
      past?: boolean;
    }) =>
      fetchApi<PaginatedResponse<ErrandResponse>>("/api/errands", {
        params: params
          ? {
              ...params,
              available: params.available ? "true" : undefined,
              history: params.history ? "true" : undefined,
              includeShelterwideForAnimal: params.includeShelterwideForAnimal ? "true" : undefined,
              upcoming: params.upcoming ? "true" : undefined,
              past: params.past ? "true" : undefined,
            }
          : undefined,
      }),

    claim: (id: string, volunteerId: string) =>
      fetchApi<ApiResponse<ErrandResponse>>(`/api/errands/${id}/claim`, {
        method: "POST",
        body: JSON.stringify({ volunteerId }),
      }),

    create: (data: {
      shelterId: string;
      offerId: string;
      animalId?: string;
      volunteerId?: string;
      isPaid?: boolean;
      hourlyRate?: number;
      recurrenceType?: string;
      scheduledDate: string;
      startTime: string;
      endTime: string;
      recurrenceEndDate?: string;
      notes?: string;
    }) =>
      fetchApi<ApiResponse<ErrandResponse>>("/api/errands", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  // Locations
  locations: {
    search: (params?: { query?: string; limit?: number }) =>
      fetchApi<ApiResponse<LocationResponse[]>>("/api/locations", { params }),
  },

  // Activities
  activities: {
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

    animalHistory: (
      animalId: string,
      params?: { page?: number; pageSize?: number }
    ) =>
      fetchApi<ApiResponse<AnimalActivityHistoryResponse>>(
        `/api/activities/animal/${animalId}`,
        { params }
      ),
  },

  // Volunteer Requests
  volunteerRequests: {
    create: (data: {
      volunteerId: string;
      animalId?: string;
      activityType: string;
      message?: string;
      proposedDate: string;
      proposedTime: string;
      estimatedMinutes: number;
    }) =>
      fetchApi<ApiResponse<VolunteerRequestResponse>>("/api/volunteer-requests", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    list: (params?: {
      page?: number;
      pageSize?: number;
      volunteerId?: string;
      shelterId?: string;
      animalId?: string;
      status?: string;
    }) =>
      fetchApi<PaginatedResponse<VolunteerRequestResponse>>("/api/volunteer-requests", {
        params,
      }),

    get: (id: string) =>
      fetchApi<ApiResponse<VolunteerRequestResponse>>(`/api/volunteer-requests/${id}`),

    approve: (id: string, data?: { reviewerId?: string; notes?: string }) =>
      fetchApi<ApiResponse<{ id: string; status: string; errand?: { id: string } }>>(
        `/api/volunteer-requests/${id}/approve`,
        {
          method: "POST",
          body: JSON.stringify(data || {}),
        }
      ),

    reject: (id: string, data?: { reviewerId?: string; reason?: string }) =>
      fetchApi<ApiResponse<{ id: string; status: string; rejectionReason?: string }>>(
        `/api/volunteer-requests/${id}/reject`,
        {
          method: "POST",
          body: JSON.stringify(data || {}),
        }
      ),

    cancel: (id: string, volunteerId?: string) =>
      fetchApi<ApiResponse<{ message: string }>>(`/api/volunteer-requests/${id}`, {
        method: "DELETE",
        params: volunteerId ? { volunteerId } : undefined,
      }),
  },
};

// Activity history types
interface ActivityHistoryItem {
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
}

interface WeeklyHoursData {
  week: string;
  weekLabel: string;
  hours: number;
  minutes: number;
  paidHours: number;
  paidMinutes: number;
  unpaidHours: number;
  unpaidMinutes: number;
}

interface MonthlyHoursData {
  month: string;
  monthLabel: string;
  hours: number;
  minutes: number;
  paidHours: number;
  paidMinutes: number;
  unpaidHours: number;
  unpaidMinutes: number;
}

interface ActivityTypeStats {
  type: string;
  label: string;
  count: number;
  minutes: number;
  hours: number;
}

interface IncomeByWeek {
  week: string;
  weekLabel: string;
  income: number;
}

interface IncomeByMonth {
  month: string;
  monthLabel: string;
  income: number;
}

interface VolunteerXpInfo {
  total: number;
  level: number;
  title: string;
  currentLevelXp: number;
  xpInCurrentLevel: number;
  xpRequiredForNextLevel: number;
  nextLevelXp: number;
  progress: number;
}

interface VolunteerActivityHistoryResponse {
  volunteer: {
    id: string;
    name: string;
  };
  activities: ActivityHistoryItem[];
  stats: {
    totalActivities: number;
    totalMinutes: number;
    totalHours: number;
    byType: ActivityTypeStats[];
    uniqueAnimals: number;
    uniqueShelters: number;
    weeklyHours: WeeklyHoursData[];
    monthlyHours: MonthlyHoursData[];
    totalIncome: number;
    incomeByWeek: IncomeByWeek[];
    incomeByMonth: IncomeByMonth[];
    xp: VolunteerXpInfo;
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

// Volunteer request types
interface VolunteerRequestResponse {
  id: string;
  volunteerId: string;
  shelterId: string;
  animalId: string | null;
  activityType: string;
  message: string | null;
  proposedDate: string;
  proposedTime: string;
  estimatedMinutes: number;
  status: string;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  volunteer: {
    id: string;
    name: string;
    email?: string;
  };
  animal: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  } | null;
  shelter: {
    id: string;
    name: string;
    city?: string;
  };
  errand?: {
    id: string;
    status: string;
    scheduledDate: string;
  } | null;
}

// Animal activity history types
interface AnimalActivityItem {
  id: string;
  activityType: string;
  durationMinutes: number;
  notes: string | null;
  performedAt: string;
  volunteer: {
    id: string;
    name: string;
  };
}

interface AnimalActivityHistoryResponse {
  animal: {
    id: string;
    name: string;
    species: string;
    breed: string | null;
    age: number | null;
    imageUrl: string | null;
    status: string;
    traits: string[] | null;
    shelter: {
      id: string;
      name: string;
      city: string;
    };
  };
  activities: AnimalActivityItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export { ApiError };
export type {
  ApiResponse,
  PaginatedResponse,
  VolunteerResponse,
  ShelterResponse,
  AnimalResponse,
  ErrandResponse,
  OfferResponse,
  LocationResponse,
  ActivityHistoryItem,
  VolunteerActivityHistoryResponse,
  AnimalActivityItem,
  AnimalActivityHistoryResponse,
  VolunteerRequestResponse,
  WeeklyHoursData,
  MonthlyHoursData,
  ActivityTypeStats,
  IncomeByWeek,
  IncomeByMonth,
  VolunteerXpInfo,
};
