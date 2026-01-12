"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardBody, CardFooter } from "../ui/Card";

export interface AnimalFormData {
  name: string;
  species: string;
  breed?: string;
  age?: number;
  description?: string;
  imageUrl?: string;
  status: string;
}

interface AnimalFormProps {
  initialData?: Partial<AnimalFormData>;
  onSubmit: (data: AnimalFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

const speciesOptions = [
  { value: "dog", label: "Dog" },
  { value: "cat", label: "Cat" },
  { value: "other", label: "Other" },
];

const statusOptions = [
  { value: "available", label: "Available" },
  { value: "pending", label: "Pending" },
  { value: "adopted", label: "Adopted" },
  { value: "fostered", label: "Fostered" },
];

export function AnimalForm({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  error = null,
}: AnimalFormProps) {
  const [formData, setFormData] = useState<AnimalFormData>({
    name: initialData?.name || "",
    species: initialData?.species || "dog",
    breed: initialData?.breed || "",
    age: initialData?.age,
    description: initialData?.description || "",
    imageUrl: initialData?.imageUrl || "",
    status: initialData?.status || "available",
  });

  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const handleChange = (
    field: keyof AnimalFormData,
    value: string | number | undefined
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    } else if (formData.name.length > 100) {
      errors.name = "Name must be less than 100 characters";
    }

    if (!formData.species) {
      errors.species = "Species is required";
    }

    if (!formData.status) {
      errors.status = "Status is required";
    }

    if (formData.breed && formData.breed.length > 100) {
      errors.breed = "Breed must be less than 100 characters";
    }

    if (formData.age !== undefined && formData.age < 0) {
      errors.age = "Age must be a positive number";
    }

    if (formData.description && formData.description.length > 1000) {
      errors.description = "Description must be less than 1000 characters";
    }

    if (formData.imageUrl && formData.imageUrl.trim()) {
      try {
        new URL(formData.imageUrl);
      } catch {
        errors.imageUrl = "Please enter a valid URL";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    await onSubmit(formData);
  };

  return (
    <Card className="max-w-2xl">
      <form onSubmit={handleSubmit}>
        <CardBody className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                validationErrors.name ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Enter animal name"
            />
            {validationErrors.name && (
              <p className="mt-1 text-sm text-red-600">
                {validationErrors.name}
              </p>
            )}
          </div>

          {/* Species & Status (side by side) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="species"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Species <span className="text-red-500">*</span>
              </label>
              <select
                id="species"
                value={formData.species}
                onChange={(e) => handleChange("species", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  validationErrors.species ? "border-red-300" : "border-gray-300"
                }`}
              >
                {speciesOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {validationErrors.species && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.species}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Status <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  validationErrors.status ? "border-red-300" : "border-gray-300"
                }`}
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {validationErrors.status && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.status}
                </p>
              )}
            </div>
          </div>

          {/* Breed & Age (side by side) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="breed"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Breed
              </label>
              <input
                id="breed"
                type="text"
                value={formData.breed || ""}
                onChange={(e) => handleChange("breed", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  validationErrors.breed ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="e.g., Golden Retriever"
              />
              {validationErrors.breed && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.breed}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="age"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Age (years)
              </label>
              <input
                id="age"
                type="number"
                min="0"
                max="30"
                value={formData.age ?? ""}
                onChange={(e) =>
                  handleChange(
                    "age",
                    e.target.value ? parseInt(e.target.value, 10) : undefined
                  )
                }
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  validationErrors.age ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="e.g., 3"
              />
              {validationErrors.age && (
                <p className="mt-1 text-sm text-red-600">
                  {validationErrors.age}
                </p>
              )}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label
              htmlFor="imageUrl"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Image URL
            </label>
            <input
              id="imageUrl"
              type="text"
              value={formData.imageUrl || ""}
              onChange={(e) => handleChange("imageUrl", e.target.value)}
              placeholder="https://... (optional)"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                validationErrors.imageUrl ? "border-red-300" : "border-gray-300"
              }`}
            />
            {validationErrors.imageUrl && (
              <p className="mt-1 text-sm text-red-600">
                {validationErrors.imageUrl}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Describe the animal's personality, history, special needs, etc."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none ${
                validationErrors.description
                  ? "border-red-300"
                  : "border-gray-300"
              }`}
            />
            <div className="flex justify-between mt-1">
              {validationErrors.description ? (
                <p className="text-sm text-red-600">
                  {validationErrors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-gray-500">
                {formData.description?.length || 0}/1000
              </span>
            </div>
          </div>
        </CardBody>

        <CardFooter className="flex justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {initialData ? "Update Animal" : "Add Animal"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default AnimalForm;
