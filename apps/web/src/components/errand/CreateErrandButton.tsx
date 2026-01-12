"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { ErrandCreationForm } from "./ErrandCreationForm";
import type { AnimalResponse } from "@/lib/api";

interface CreateErrandButtonProps {
  shelterId: string;
  shelterName: string;
  animals?: AnimalResponse[];
  preselectedAnimalId?: string;
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  onSuccess?: () => void;
}

export function CreateErrandButton({
  shelterId,
  shelterName,
  animals = [],
  preselectedAnimalId,
  variant = "primary",
  size = "md",
  onSuccess,
}: CreateErrandButtonProps) {
  const [showModal, setShowModal] = useState(false);

  const handleSuccess = () => {
    setShowModal(false);
    onSuccess?.();
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setShowModal(true)}
      >
        <svg
          className="w-4 h-4 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        Create Errand
      </Button>

      {showModal && (
        <ErrandCreationForm
          shelterId={shelterId}
          shelterName={shelterName}
          animals={animals}
          preselectedAnimalId={preselectedAnimalId}
          onSuccess={handleSuccess}
          onCancel={() => setShowModal(false)}
        />
      )}
    </>
  );
}

export default CreateErrandButton;
