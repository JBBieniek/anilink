"use client";

import { useState, useEffect, useCallback } from "react";
import { api, VolunteerResponse, ApiError } from "../api";

interface UseVolunteerResult {
  volunteer: VolunteerResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useVolunteer(id: string | null): UseVolunteerResult {
  const [volunteer, setVolunteer] = useState<VolunteerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVolunteer = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.volunteers.get(id);
      if (response.success && response.data) {
        setVolunteer(response.data);
      } else {
        setError(response.error || "Failed to fetch volunteer");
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
  }, [id]);

  useEffect(() => {
    fetchVolunteer();
  }, [fetchVolunteer]);

  return { volunteer, loading, error, refetch: fetchVolunteer };
}

// Hook for updating volunteer profile
interface VolunteerProfileData {
  skills?: string[];
  availability?: Record<string, Array<{ start: string; end: string }>>;
  emergencyContact?: string;
  notes?: string;
}

interface UseUpdateVolunteerResult {
  updateVolunteer: (id: string, data: VolunteerProfileData) => Promise<VolunteerResponse | null>;
  loading: boolean;
  error: string | null;
}

export function useUpdateVolunteer(): UseUpdateVolunteerResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateVolunteer = useCallback(async (id: string, data: VolunteerProfileData) => {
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
  }, []);

  return { updateVolunteer, loading, error };
}

// Fetch the first volunteer from the list
// In a real app, this would come from authentication
export function useFirstVolunteer(): UseVolunteerResult {
  const [volunteerId, setVolunteerId] = useState<string | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  // First, fetch the list to get an ID
  useEffect(() => {
    async function fetchFirstVolunteerId() {
      try {
        const response = await api.volunteers.list({ pageSize: 1 });
        if (response.success && response.data && response.data.length > 0) {
          setVolunteerId(response.data[0].id);
        } else {
          setListError("No volunteers found");
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setListError(err.message);
        } else {
          setListError("Failed to fetch volunteers");
        }
      } finally {
        setListLoading(false);
      }
    }
    fetchFirstVolunteerId();
  }, []);

  // Then fetch the full volunteer details
  const { volunteer, loading: detailLoading, error: detailError, refetch } = useVolunteer(volunteerId);

  return {
    volunteer,
    loading: listLoading || detailLoading,
    error: listError || detailError,
    refetch,
  };
}

export default useVolunteer;
