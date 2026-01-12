"use client";

import { useState, useEffect, useCallback } from "react";
import { api, AnimalResponse, ApiError } from "../api";

interface UseAnimalsParams {
  page?: number;
  pageSize?: number;
  species?: string;
  status?: string;
  traits?: string[];
  shelterId?: string;
  search?: string;
  city?: string;
  country?: string;
}

interface UseAnimalsResult {
  animals: AnimalResponse[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  currentPage: number;
  refetch: () => void;
}

export function useAnimals(params: UseAnimalsParams = {}): UseAnimalsResult {
  const [animals, setAnimals] = useState<AnimalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { page = 1, pageSize = 20, species, status, traits, shelterId, search, city, country } = params;

  const fetchAnimals = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.animals.list({
        page,
        pageSize,
        species,
        status,
        traits: traits?.length ? traits.join(",") : undefined,
        shelterId,
        search,
        city,
        country,
      });

      if (response.success && response.data) {
        setAnimals(response.data);
        setTotal(response.total);
        setTotalPages(response.totalPages);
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
  }, [page, pageSize, species, status, traits, shelterId, search, city, country]);

  useEffect(() => {
    fetchAnimals();
  }, [fetchAnimals]);

  return {
    animals,
    loading,
    error,
    total,
    totalPages,
    currentPage: page,
    refetch: fetchAnimals,
  };
}

interface UseAnimalResult {
  animal: AnimalResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAnimal(id: string): UseAnimalResult {
  const [animal, setAnimal] = useState<AnimalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnimal = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.animals.get(id);
      if (response.success && response.data) {
        setAnimal(response.data);
      } else {
        setError(response.error || "Failed to fetch animal");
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
  }, [id]);

  useEffect(() => {
    fetchAnimal();
  }, [fetchAnimal]);

  return { animal, loading, error, refetch: fetchAnimal };
}

interface UseSpeciesResult {
  species: Array<{ species: string; count: number }>;
  loading: boolean;
  error: string | null;
}

export function useSpecies(): UseSpeciesResult {
  const [species, setSpecies] = useState<Array<{ species: string; count: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSpecies() {
      try {
        const response = await api.animals.species();
        if (response.success && response.data) {
          setSpecies(response.data);
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchSpecies();
  }, []);

  return { species, loading, error };
}

export default useAnimals;
