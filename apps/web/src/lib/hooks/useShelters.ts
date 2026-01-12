"use client";

import { useState, useEffect, useCallback } from "react";
import { api, ShelterResponse, ApiError } from "../api";

interface UseSheltersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  city?: string;
}

interface UseSheltersResult {
  shelters: ShelterResponse[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  currentPage: number;
  refetch: () => void;
}

export function useShelters(params: UseSheltersParams = {}): UseSheltersResult {
  const [shelters, setShelters] = useState<ShelterResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { page = 1, pageSize = 20, search, city } = params;

  const fetchShelters = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.shelters.list({
        page,
        pageSize,
        search,
        city,
      });

      if (response.success && response.data) {
        setShelters(response.data);
        setTotal(response.total);
        setTotalPages(response.totalPages);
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
  }, [page, pageSize, search, city]);

  useEffect(() => {
    fetchShelters();
  }, [fetchShelters]);

  return {
    shelters,
    loading,
    error,
    total,
    totalPages,
    currentPage: page,
    refetch: fetchShelters,
  };
}

interface UseShelterResult {
  shelter: ShelterResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useShelter(
  id: string,
  params?: { animalStatus?: string; animalSpecies?: string }
): UseShelterResult {
  const [shelter, setShelter] = useState<ShelterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShelter = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.shelters.get(id, params);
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
  }, [id, params?.animalStatus, params?.animalSpecies]);

  useEffect(() => {
    fetchShelter();
  }, [fetchShelter]);

  return { shelter, loading, error, refetch: fetchShelter };
}

export default useShelters;
