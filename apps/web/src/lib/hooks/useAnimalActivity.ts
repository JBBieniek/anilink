"use client";

import { useState, useEffect, useCallback } from "react";
import { api, ApiError, AnimalActivityHistoryResponse } from "../api";

interface UseAnimalActivityParams {
  animalId: string;
  page?: number;
  pageSize?: number;
}

interface UseAnimalActivityResult {
  data: AnimalActivityHistoryResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  loadMore: () => void;
  hasMore: boolean;
}

export function useAnimalActivity({
  animalId,
  page = 1,
  pageSize = 10,
}: UseAnimalActivityParams): UseAnimalActivityResult {
  const [data, setData] = useState<AnimalActivityHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(page);

  const fetchData = useCallback(async (pageNum: number, append: boolean = false) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.activities.animalHistory(animalId, {
        page: pageNum,
        pageSize,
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
        setCurrentPage(pageNum);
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
  }, [animalId, pageSize, data]);

  useEffect(() => {
    fetchData(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animalId, pageSize]);

  const refetch = useCallback(() => {
    setData(null);
    fetchData(1);
  }, [fetchData]);

  const loadMore = useCallback(() => {
    if (data && currentPage < data.totalPages) {
      fetchData(currentPage + 1, true);
    }
  }, [data, currentPage, fetchData]);

  const hasMore = data ? currentPage < data.totalPages : false;

  return { data, loading, error, refetch, loadMore, hasMore };
}
