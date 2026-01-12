"use client";

import { useState, useEffect, useCallback } from "react";
import { api, ErrandResponse, ApiError } from "../api";

interface UseAnimalErrandsResult {
  upcomingErrands: ErrandResponse[];
  pastErrands: ErrandResponse[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAnimalErrands(
  animalId: string | null,
  shelterId: string | null
): UseAnimalErrandsResult {
  const [upcomingErrands, setUpcomingErrands] = useState<ErrandResponse[]>([]);
  const [pastErrands, setPastErrands] = useState<ErrandResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchErrands = useCallback(async () => {
    if (!animalId || !shelterId) {
      setUpcomingErrands([]);
      setPastErrands([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch upcoming and past errands in parallel
      const [upcomingResponse, pastResponse] = await Promise.all([
        api.errands.list({
          animalId,
          shelterId,
          includeShelterwideForAnimal: true,
          upcoming: true,
          pageSize: 100,
        }),
        api.errands.list({
          animalId,
          shelterId,
          includeShelterwideForAnimal: true,
          past: true,
          pageSize: 100,
        }),
      ]);

      if (upcomingResponse.success && upcomingResponse.data) {
        setUpcomingErrands(upcomingResponse.data);
      } else {
        setError(upcomingResponse.error || "Failed to fetch upcoming errands");
        setUpcomingErrands([]);
      }

      if (pastResponse.success && pastResponse.data) {
        setPastErrands(pastResponse.data);
      } else if (!error) {
        setError(pastResponse.error || "Failed to fetch past errands");
        setPastErrands([]);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
      setUpcomingErrands([]);
      setPastErrands([]);
    } finally {
      setLoading(false);
    }
  }, [animalId, shelterId]);

  useEffect(() => {
    fetchErrands();
  }, [fetchErrands]);

  return { upcomingErrands, pastErrands, loading, error, refetch: fetchErrands };
}

export default useAnimalErrands;
