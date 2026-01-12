import { useState, useEffect, useCallback, useMemo } from "react";
import { api, ErrandResponse, ApiError } from "../lib/api";

interface UseErrandsResult {
  errands: ErrandResponse[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAvailableErrands(
  shelterId?: string,
  offerType?: string
): UseErrandsResult {
  const [errands, setErrands] = useState<ErrandResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchErrands = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.errands.list({
        shelterId,
        offerType,
        available: true,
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
  }, [shelterId, offerType]);

  useEffect(() => {
    fetchErrands();
  }, [fetchErrands]);

  return { errands, loading, error, refetch: fetchErrands };
}

interface ErrandHistoryStats {
  totalErrands: number;
  completedErrands: number;
  cancelledErrands: number;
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
  shelterId?: string,
  offerType?: string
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
        offerType,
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
  }, [shelterId, offerType]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const stats = useMemo<ErrandHistoryStats>(() => {
    const byType: Record<string, number> = {};
    let completedErrands = 0;
    let cancelledErrands = 0;
    let totalMinutes = 0;

    for (const errand of errands) {
      if (errand.status === "completed") completedErrands++;
      else if (errand.status === "cancelled") cancelledErrands++;

      const type = errand.offer?.type || "other";
      byType[type] = (byType[type] || 0) + 1;

      if (errand.status === "completed" && errand.startTime && errand.endTime) {
        const [startH, startM] = errand.startTime.split(":").map(Number);
        const [endH, endM] = errand.endTime.split(":").map(Number);
        const duration = endH * 60 + endM - (startH * 60 + startM);
        if (duration > 0) totalMinutes += duration;
      }
    }

    return {
      totalErrands: errands.length,
      completedErrands,
      cancelledErrands,
      totalMinutes,
      byType,
    };
  }, [errands]);

  return { errands, stats, loading, error, refetch: fetchHistory };
}

interface UseClaimErrandResult {
  claimErrand: (
    errandId: string,
    volunteerId: string
  ) => Promise<ErrandResponse | null>;
  loading: boolean;
  error: string | null;
}

export function useClaimErrand(): UseClaimErrandResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const claimErrand = useCallback(
    async (errandId: string, volunteerId: string) => {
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
    },
    []
  );

  return { claimErrand, loading, error };
}
