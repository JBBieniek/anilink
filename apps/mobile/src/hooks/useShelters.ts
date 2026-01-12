import { useState, useEffect, useCallback } from "react";
import { api, ShelterResponse, ApiError } from "../lib/api";

interface UseSheltersResult {
  shelters: ShelterResponse[];
  loading: boolean;
  error: string | null;
  total: number;
  refetch: () => void;
}

export function useShelters(params?: {
  search?: string;
  city?: string;
  country?: string;
}): UseSheltersResult {
  const [shelters, setShelters] = useState<ShelterResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchShelters = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.shelters.list({
        pageSize: 50,
        search: params?.search,
        city: params?.city,
        country: params?.country,
      });

      if (response.success && response.data) {
        setShelters(response.data);
        setTotal(response.total || 0);
      } else {
        setError(response.error || "Failed to fetch shelters");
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
  }, [params?.search, params?.city, params?.country]);

  useEffect(() => {
    fetchShelters();
  }, [fetchShelters]);

  return { shelters, loading, error, total, refetch: fetchShelters };
}

interface UseShelterResult {
  shelter: ShelterResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useShelter(
  id: string,
  params?: { animalStatus?: string }
): UseShelterResult {
  const [shelter, setShelter] = useState<ShelterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShelter = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.shelters.get(id, {
        animalStatus: params?.animalStatus,
      });

      if (response.success && response.data) {
        setShelter(response.data);
      } else {
        setError(response.error || "Failed to fetch shelter");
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
  }, [id, params?.animalStatus]);

  useEffect(() => {
    fetchShelter();
  }, [fetchShelter]);

  return { shelter, loading, error, refetch: fetchShelter };
}
