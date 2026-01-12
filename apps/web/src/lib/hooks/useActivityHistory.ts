"use client";

import { useState, useEffect, useCallback } from "react";
import { api, ApiError, VolunteerActivityHistoryResponse } from "../api";

interface UseActivityHistoryParams {
  volunteerId: string | null;
  activityType?: string;
  shelterId?: string;
  animalId?: string;
  page?: number;
  pageSize?: number;
}

interface UseActivityHistoryResult {
  data: VolunteerActivityHistoryResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useActivityHistory({
  volunteerId,
  activityType,
  shelterId,
  animalId,
  page = 1,
  pageSize = 20,
}: UseActivityHistoryParams): UseActivityHistoryResult {
  const [data, setData] = useState<VolunteerActivityHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!volunteerId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.activities.volunteerHistory(volunteerId, {
        page,
        pageSize,
        activityType: activityType || undefined,
        shelterId: shelterId || undefined,
        animalId: animalId || undefined,
      });

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error || "Failed to fetch activity history");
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
  }, [volunteerId, activityType, shelterId, animalId, page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
