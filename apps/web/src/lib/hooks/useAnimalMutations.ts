"use client";

import { useState, useCallback } from "react";
import { api, AnimalResponse, ApiError } from "../api";

interface MutationState {
  loading: boolean;
  error: string | null;
}

interface CreateAnimalData {
  name: string;
  species: string;
  breed?: string;
  age?: number;
  description?: string;
  imageUrl?: string;
  status?: string;
  shelterId: string;
}

interface UpdateAnimalData {
  name?: string;
  species?: string;
  breed?: string;
  age?: number;
  description?: string;
  imageUrl?: string;
  status?: string;
}

export function useCreateAnimal() {
  const [state, setState] = useState<MutationState>({
    loading: false,
    error: null,
  });

  const createAnimal = useCallback(
    async (data: CreateAnimalData): Promise<AnimalResponse | null> => {
      setState({ loading: true, error: null });

      try {
        const response = await api.animals.create(data);
        if (response.success && response.data) {
          setState({ loading: false, error: null });
          return response.data;
        } else {
          setState({
            loading: false,
            error: response.error || "Failed to create animal",
          });
          return null;
        }
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : "An unexpected error occurred";
        setState({ loading: false, error: message });
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ loading: false, error: null });
  }, []);

  return { createAnimal, reset, ...state };
}

export function useUpdateAnimal() {
  const [state, setState] = useState<MutationState>({
    loading: false,
    error: null,
  });

  const updateAnimal = useCallback(
    async (
      id: string,
      data: UpdateAnimalData
    ): Promise<AnimalResponse | null> => {
      setState({ loading: true, error: null });

      try {
        const response = await api.animals.update(id, data);
        if (response.success && response.data) {
          setState({ loading: false, error: null });
          return response.data;
        } else {
          setState({
            loading: false,
            error: response.error || "Failed to update animal",
          });
          return null;
        }
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : "An unexpected error occurred";
        setState({ loading: false, error: message });
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ loading: false, error: null });
  }, []);

  return { updateAnimal, reset, ...state };
}

export function useDeleteAnimal() {
  const [state, setState] = useState<MutationState>({
    loading: false,
    error: null,
  });

  const deleteAnimal = useCallback(async (id: string): Promise<boolean> => {
    setState({ loading: true, error: null });

    try {
      const response = await api.animals.delete(id);
      if (response.success) {
        setState({ loading: false, error: null });
        return true;
      } else {
        setState({
          loading: false,
          error: response.error || "Failed to delete animal",
        });
        return false;
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "An unexpected error occurred";
      setState({ loading: false, error: message });
      return false;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ loading: false, error: null });
  }, []);

  return { deleteAnimal, reset, ...state };
}
