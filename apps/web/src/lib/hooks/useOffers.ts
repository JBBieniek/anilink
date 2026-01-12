"use client";

import { useState, useEffect, useCallback } from "react";
import { api, OfferResponse, ApiError } from "../api";

interface UseOffersResult {
  offers: OfferResponse[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useOffers(shelterId: string | null): UseOffersResult {
  const [offers, setOffers] = useState<OfferResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOffers = useCallback(async () => {
    if (!shelterId) {
      setOffers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.shelters.offers(shelterId);

      if (response.success && response.data) {
        setOffers(response.data);
      } else {
        setError(response.error || "Failed to fetch offers");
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
  }, [shelterId]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  return { offers, loading, error, refetch: fetchOffers };
}

export default useOffers;
