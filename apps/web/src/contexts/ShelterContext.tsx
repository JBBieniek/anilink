"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { ShelterResponse } from "@/lib/api";

interface ShelterContextType {
  selectedShelter: ShelterResponse | null;
  setSelectedShelter: (shelter: ShelterResponse | null) => void;
  isLoading: boolean;
}

const ShelterContext = createContext<ShelterContextType | undefined>(undefined);

const STORAGE_KEY = "anilink-selected-shelter";

export function ShelterProvider({ children }: { children: ReactNode }) {
  const [selectedShelter, setSelectedShelterState] =
    useState<ShelterResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSelectedShelterState(parsed);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsLoading(false);
  }, []);

  // Persist to localStorage on change
  const setSelectedShelter = useCallback(
    (shelter: ShelterResponse | null) => {
      setSelectedShelterState(shelter);
      if (shelter) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(shelter));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
    []
  );

  return (
    <ShelterContext.Provider
      value={{ selectedShelter, setSelectedShelter, isLoading }}
    >
      {children}
    </ShelterContext.Provider>
  );
}

export function useShelterContext() {
  const context = useContext(ShelterContext);
  if (context === undefined) {
    throw new Error("useShelterContext must be used within a ShelterProvider");
  }
  return context;
}
