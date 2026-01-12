"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { api, ApiError, LocationResponse } from "../api";

interface UseLocationSearchResult {
  locations: LocationResponse[];
  loading: boolean;
  error: string | null;
  search: (query: string) => void;
  clear: () => void;
}

export function useLocationSearch(debounceMs = 300): UseLocationSearchResult {
  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const search = useCallback(
    (query: string) => {
      // Clear previous debounce
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (!query.trim()) {
        setLocations([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      debounceRef.current = setTimeout(async () => {
        try {
          const response = await api.locations.search({ query, limit: 10 });
          if (response.success && response.data) {
            setLocations(response.data);
          } else {
            setError(response.error || "Failed to search locations");
            setLocations([]);
          }
        } catch (err) {
          if (err instanceof ApiError) {
            setError(err.message);
          } else {
            setError("An unexpected error occurred");
          }
          setLocations([]);
        } finally {
          setLoading(false);
        }
      }, debounceMs);
    },
    [debounceMs]
  );

  const clear = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setLocations([]);
    setLoading(false);
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return { locations, loading, error, search, clear };
}
