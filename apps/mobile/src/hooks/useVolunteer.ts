import { useState, useEffect, useCallback } from "react";
import { api, VolunteerResponse, ApiError } from "../lib/api";

interface UseVolunteerResult {
  volunteer: VolunteerResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// For now, get the first volunteer from the list as the "current" user
// In a real app, this would use authentication context
export function useFirstVolunteer(): UseVolunteerResult {
  const [volunteer, setVolunteer] = useState<VolunteerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVolunteer = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.volunteers.list({ pageSize: 1 });

      if (response.success && response.data && response.data.length > 0) {
        // Fetch full details for the volunteer
        const detailResponse = await api.volunteers.get(response.data[0].id);
        if (detailResponse.success && detailResponse.data) {
          setVolunteer(detailResponse.data);
        } else {
          setVolunteer(response.data[0]);
        }
      } else {
        setError("No volunteer found");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVolunteer();
  }, [fetchVolunteer]);

  return { volunteer, loading, error, refetch: fetchVolunteer };
}

interface UseUpdateVolunteerResult {
  updateVolunteer: (
    id: string,
    data: {
      skills?: string[];
      availability?: Record<string, Array<{ start: string; end: string }>>;
      emergencyContact?: string;
      notes?: string;
    }
  ) => Promise<VolunteerResponse | null>;
  loading: boolean;
  error: string | null;
}

export function useUpdateVolunteer(): UseUpdateVolunteerResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateVolunteer = useCallback(
    async (
      id: string,
      data: {
        skills?: string[];
        availability?: Record<string, Array<{ start: string; end: string }>>;
        emergencyContact?: string;
        notes?: string;
      }
    ) => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.volunteers.update(id, data);
        if (response.success && response.data) {
          return response.data;
        } else {
          setError(response.error || "Failed to update profile");
          return null;
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred");
        }
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { updateVolunteer, loading, error };
}
