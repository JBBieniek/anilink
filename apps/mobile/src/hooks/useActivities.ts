import { useState, useEffect, useCallback } from "react";
import {
  api,
  MyAnimalResponse,
  AnimalActivityResponse,
  ApiError,
} from "../lib/api";

interface UseMyAnimalsResult {
  animals: MyAnimalResponse[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMyAnimals(volunteerId?: string): UseMyAnimalsResult {
  const [animals, setAnimals] = useState<MyAnimalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnimals = useCallback(async () => {
    if (!volunteerId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.activities.myAnimals(volunteerId);

      if (response.success && response.data) {
        setAnimals(response.data);
      } else {
        setError(response.error || "Failed to fetch animals");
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
  }, [volunteerId]);

  useEffect(() => {
    fetchAnimals();
  }, [fetchAnimals]);

  return { animals, loading, error, refetch: fetchAnimals };
}

interface UseAnimalActivityResult {
  data: AnimalActivityResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  loadMore: () => void;
  hasMore: boolean;
}

export function useAnimalActivity(animalId?: string): UseAnimalActivityResult {
  const [data, setData] = useState<AnimalActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchActivity = useCallback(
    async (pageNum: number = 1, append: boolean = false) => {
      if (!animalId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await api.activities.animalHistory(animalId, {
          page: pageNum,
          pageSize: 20,
        });

        if (response.success && response.data) {
          if (append && data) {
            setData({
              ...response.data,
              activities: [...data.activities, ...response.data.activities],
            });
          } else {
            setData(response.data);
          }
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
    },
    [animalId, data]
  );

  useEffect(() => {
    setPage(1);
    fetchActivity(1, false);
  }, [animalId]);

  const refetch = useCallback(() => {
    setPage(1);
    fetchActivity(1, false);
  }, [fetchActivity]);

  const loadMore = useCallback(() => {
    if (data && page < data.totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchActivity(nextPage, true);
    }
  }, [data, page, fetchActivity]);

  const hasMore = data ? page < data.totalPages : false;

  return { data, loading, error, refetch, loadMore, hasMore };
}
