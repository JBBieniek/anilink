"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { api, ErrandResponse, ApiError } from "../api";

interface UseErrandsParams {
  shelterId?: string;
  animalId?: string;
  volunteerId?: string;
  status?: string;
  offerType?: string;
  page?: number;
  pageSize?: number;
}

interface UseErrandsResult {
  errands: ErrandResponse[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  refetch: () => void;
}

export function useErrands(params: UseErrandsParams = {}): UseErrandsResult {
  const [errands, setErrands] = useState<ErrandResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchErrands = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.errands.list({
        page: params.page || 1,
        pageSize: params.pageSize || 50,
        shelterId: params.shelterId,
        animalId: params.animalId,
        volunteerId: params.volunteerId,
        status: params.status,
        offerType: params.offerType,
      });

      if (response.success && response.data) {
        setErrands(response.data);
        setTotal(response.total || 0);
        setTotalPages(response.totalPages || 0);
      } else {
        setError(response.error || "Failed to fetch errands");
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
  }, [
    params.shelterId,
    params.animalId,
    params.volunteerId,
    params.status,
    params.offerType,
    params.page,
    params.pageSize,
  ]);

  useEffect(() => {
    fetchErrands();
  }, [fetchErrands]);

  return { errands, loading, error, total, totalPages, refetch: fetchErrands };
}

// Group errands by animal for display
interface AnimalWithErrands {
  animal: {
    id: string;
    name: string;
    species: string;
    imageUrl?: string | null;
  } | null;
  errands: ErrandResponse[];
}

interface UseErrandsByAnimalResult {
  groups: AnimalWithErrands[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useErrandsByAnimal(
  shelterId: string,
  filters: { status?: string; offerType?: string; available?: boolean } = {}
): UseErrandsByAnimalResult {
  const [errands, setErrands] = useState<ErrandResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchErrands = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.errands.list({
        shelterId,
        status: filters.status,
        offerType: filters.offerType,
        available: filters.available,
        pageSize: 100,
      });

      if (response.success && response.data) {
        setErrands(response.data);
      } else {
        setError(response.error || "Failed to fetch errands");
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
  }, [shelterId, filters.status, filters.offerType, filters.available]);

  useEffect(() => {
    fetchErrands();
  }, [fetchErrands]);

  const refetch = fetchErrands;

  const groups = useMemo(() => {
    const animalMap = new Map<string | null, AnimalWithErrands>();

    // Group errands by animal
    for (const errand of errands) {
      const animalId = errand.animalId || null;

      if (!animalMap.has(animalId)) {
        animalMap.set(animalId, {
          animal: errand.animal || null,
          errands: [],
        });
      }

      animalMap.get(animalId)!.errands.push(errand);
    }

    // Convert to array and sort: animals first (alphabetically), then shelter-wide (null) last
    const result = Array.from(animalMap.values());
    result.sort((a, b) => {
      if (a.animal === null) return 1;
      if (b.animal === null) return -1;
      return a.animal.name.localeCompare(b.animal.name);
    });

    return result;
  }, [errands]);

  return { groups, loading, error, refetch };
}

// Mutation hook for claiming errands
interface UseClaimErrandResult {
  claimErrand: (errandId: string, volunteerId: string) => Promise<ErrandResponse | null>;
  loading: boolean;
  error: string | null;
}

export function useClaimErrand(): UseClaimErrandResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const claimErrand = useCallback(async (errandId: string, volunteerId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.errands.claim(errandId, volunteerId);
      if (response.success && response.data) {
        return response.data;
      } else {
        setError(response.error || "Failed to claim errand");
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

  return { claimErrand, loading, error };
}

// Hook for fetching errand history with stats
interface ErrandHistoryStats {
  totalErrands: number;
  completedErrands: number;
  cancelledErrands: number;
  noShowErrands: number;
  totalMinutes: number;
  byType: Record<string, number>;
}

interface UseErrandHistoryResult {
  errands: ErrandResponse[];
  stats: ErrandHistoryStats;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useErrandHistory(
  shelterId: string,
  filters: { animalId?: string; offerType?: string } = {}
): UseErrandHistoryResult {
  const [errands, setErrands] = useState<ErrandResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.errands.list({
        shelterId,
        animalId: filters.animalId,
        offerType: filters.offerType,
        history: true,
        pageSize: 100,
      });

      if (response.success && response.data) {
        setErrands(response.data);
      } else {
        setError(response.error || "Failed to fetch errand history");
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
  }, [shelterId, filters.animalId, filters.offerType]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const stats = useMemo<ErrandHistoryStats>(() => {
    const byType: Record<string, number> = {};
    let completedErrands = 0;
    let cancelledErrands = 0;
    let noShowErrands = 0;
    let totalMinutes = 0;

    for (const errand of errands) {
      // Count by status
      if (errand.status === "completed") completedErrands++;
      else if (errand.status === "cancelled") cancelledErrands++;
      else if (errand.status === "no_show") noShowErrands++;

      // Count by type
      const type = errand.offer?.type || "other";
      byType[type] = (byType[type] || 0) + 1;

      // Calculate duration for completed errands
      if (errand.status === "completed" && errand.startTime && errand.endTime) {
        const [startH, startM] = errand.startTime.split(":").map(Number);
        const [endH, endM] = errand.endTime.split(":").map(Number);
        const duration = (endH * 60 + endM) - (startH * 60 + startM);
        if (duration > 0) totalMinutes += duration;
      }
    }

    return {
      totalErrands: errands.length,
      completedErrands,
      cancelledErrands,
      noShowErrands,
      totalMinutes,
      byType,
    };
  }, [errands]);

  return { errands, stats, loading, error, refetch: fetchHistory };
}

export default useErrands;
