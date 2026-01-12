import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, VolunteerResponse, ApiError } from "../lib/api";

const VOLUNTEER_ID_KEY = "@anilink/current_volunteer_id";

interface VolunteerContextType {
  currentVolunteer: VolunteerResponse | null;
  allVolunteers: VolunteerResponse[];
  loading: boolean;
  error: string | null;
  switchVolunteer: (volunteerId: string) => Promise<void>;
  refetch: () => void;
}

const VolunteerContext = createContext<VolunteerContextType | undefined>(undefined);

export function VolunteerProvider({ children }: { children: ReactNode }) {
  const [currentVolunteer, setCurrentVolunteer] = useState<VolunteerResponse | null>(null);
  const [allVolunteers, setAllVolunteers] = useState<VolunteerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllVolunteers = useCallback(async () => {
    try {
      const response = await api.volunteers.list({ pageSize: 100, status: "active" });
      if (response.success && response.data) {
        setAllVolunteers(response.data);
        return response.data;
      }
      return [];
    } catch (err) {
      console.error("Failed to fetch volunteers:", err);
      return [];
    }
  }, []);

  const fetchVolunteerDetails = useCallback(async (id: string) => {
    try {
      const response = await api.volunteers.get(id);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (err) {
      console.error("Failed to fetch volunteer details:", err);
      return null;
    }
  }, []);

  const initialize = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch all volunteers first
      const volunteers = await fetchAllVolunteers();

      if (volunteers.length === 0) {
        setError("No active volunteers found");
        setLoading(false);
        return;
      }

      // Check for saved volunteer ID
      const savedId = await AsyncStorage.getItem(VOLUNTEER_ID_KEY);
      let targetId = savedId;

      // Validate saved ID exists in the list
      if (savedId && !volunteers.find((v) => v.id === savedId)) {
        targetId = null;
      }

      // Default to first volunteer if no valid saved ID
      if (!targetId) {
        targetId = volunteers[0].id;
        await AsyncStorage.setItem(VOLUNTEER_ID_KEY, targetId);
      }

      // Fetch full details for current volunteer
      const details = await fetchVolunteerDetails(targetId);
      if (details) {
        setCurrentVolunteer(details);
      } else {
        // Fallback to list data
        setCurrentVolunteer(volunteers.find((v) => v.id === targetId) || volunteers[0]);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to initialize volunteer context");
      }
    } finally {
      setLoading(false);
    }
  }, [fetchAllVolunteers, fetchVolunteerDetails]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const switchVolunteer = useCallback(
    async (volunteerId: string) => {
      setLoading(true);
      setError(null);

      try {
        const details = await fetchVolunteerDetails(volunteerId);
        if (details) {
          setCurrentVolunteer(details);
          await AsyncStorage.setItem(VOLUNTEER_ID_KEY, volunteerId);
        } else {
          setError("Failed to switch volunteer");
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Failed to switch volunteer");
        }
      } finally {
        setLoading(false);
      }
    },
    [fetchVolunteerDetails]
  );

  return (
    <VolunteerContext.Provider
      value={{
        currentVolunteer,
        allVolunteers,
        loading,
        error,
        switchVolunteer,
        refetch: initialize,
      }}
    >
      {children}
    </VolunteerContext.Provider>
  );
}

export function useVolunteerContext() {
  const context = useContext(VolunteerContext);
  if (context === undefined) {
    throw new Error("useVolunteerContext must be used within a VolunteerProvider");
  }
  return context;
}

// Convenience hook for components that just need the current volunteer
export function useCurrentVolunteer() {
  const { currentVolunteer, loading, error, refetch } = useVolunteerContext();
  return { volunteer: currentVolunteer, loading, error, refetch };
}
