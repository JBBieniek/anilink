"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardBody, CardFooter, CardHeader } from "../ui/Card";

export interface VolunteerProfileFormData {
  skills: string[];
  availability: Record<string, Array<{ start: string; end: string }>>;
  emergencyContact: string;
  notes: string;
}

interface VolunteerProfileFormProps {
  initialData: Partial<VolunteerProfileFormData>;
  onSubmit: (data: VolunteerProfileFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

const weekdays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export function VolunteerProfileForm({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  error = null,
}: VolunteerProfileFormProps) {
  const [formData, setFormData] = useState<VolunteerProfileFormData>({
    skills: initialData.skills || [],
    availability: initialData.availability || {},
    emergencyContact: initialData.emergencyContact || "",
    notes: initialData.notes || "",
  });

  const [newSkill, setNewSkill] = useState("");
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const handleAddSkill = () => {
    const skill = newSkill.trim();
    if (skill && !formData.skills.includes(skill) && skill.length <= 50) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skill],
      }));
      setNewSkill("");
      if (validationErrors.skills) {
        setValidationErrors((prev) => {
          const next = { ...prev };
          delete next.skills;
          return next;
        });
      }
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleAvailabilityChange = (
    day: string,
    index: number,
    field: "start" | "end",
    value: string
  ) => {
    setFormData((prev) => {
      const daySlots = [...(prev.availability[day] || [])];
      daySlots[index] = { ...daySlots[index], [field]: value };
      return {
        ...prev,
        availability: { ...prev.availability, [day]: daySlots },
      };
    });
  };

  const handleAddTimeSlot = (day: string) => {
    setFormData((prev) => {
      const daySlots = prev.availability[day] || [];
      return {
        ...prev,
        availability: {
          ...prev.availability,
          [day]: [...daySlots, { start: "09:00", end: "17:00" }],
        },
      };
    });
  };

  const handleRemoveTimeSlot = (day: string, index: number) => {
    setFormData((prev) => {
      const daySlots = [...(prev.availability[day] || [])];
      daySlots.splice(index, 1);
      const newAvailability = { ...prev.availability };
      if (daySlots.length === 0) {
        delete newAvailability[day];
      } else {
        newAvailability[day] = daySlots;
      }
      return { ...prev, availability: newAvailability };
    });
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (formData.emergencyContact && formData.emergencyContact.length > 200) {
      errors.emergencyContact =
        "Emergency contact must be less than 200 characters";
    }

    if (formData.notes && formData.notes.length > 1000) {
      errors.notes = "Notes must be less than 1000 characters";
    }

    // Validate time slots
    for (const day of weekdays) {
      const slots = formData.availability[day];
      if (slots) {
        for (const slot of slots) {
          if (slot.start >= slot.end) {
            errors.availability = "End time must be after start time";
            break;
          }
        }
      }
      if (errors.availability) break;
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
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Skills Section */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900">Skills</h3>
          <p className="text-sm text-gray-500 mt-1">
            Add skills that describe what you can help with
          </p>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a skill and press Enter"
              maxLength={50}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <Button type="button" variant="outline" onClick={handleAddSkill}>
              Add
            </Button>
          </div>
          {formData.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="ml-1 text-primary-500 hover:text-primary-700"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}
          {validationErrors.skills && (
            <p className="text-sm text-red-600">{validationErrors.skills}</p>
          )}
        </CardBody>
      </Card>

      {/* Availability Section */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900">Weekly Availability</h3>
          <p className="text-sm text-gray-500 mt-1">
            Set your available time slots for each day
          </p>
        </CardHeader>
        <CardBody className="space-y-4">
          {weekdays.map((day) => {
            const slots = formData.availability[day] || [];
            return (
              <div key={day} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900 capitalize">
                    {day}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddTimeSlot(day)}
                  >
                    + Add slot
                  </Button>
                </div>
                {slots.length === 0 ? (
                  <p className="text-sm text-gray-500">Not available</p>
                ) : (
                  <div className="space-y-2">
                    {slots.map((slot, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="time"
                          value={slot.start}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              day,
                              index,
                              "start",
                              e.target.value
                            )
                          }
                          className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="time"
                          value={slot.end}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              day,
                              index,
                              "end",
                              e.target.value
                            )
                          }
                          className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveTimeSlot(day, index)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {validationErrors.availability && (
            <p className="text-sm text-red-600">
              {validationErrors.availability}
            </p>
          )}
        </CardBody>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900">Emergency Contact</h3>
        </CardHeader>
        <CardBody>
          <input
            type="text"
            value={formData.emergencyContact}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                emergencyContact: e.target.value,
              }))
            }
            placeholder="Name and phone number"
            maxLength={200}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
              validationErrors.emergencyContact
                ? "border-red-300"
                : "border-gray-300"
            }`}
          />
          {validationErrors.emergencyContact && (
            <p className="mt-1 text-sm text-red-600">
              {validationErrors.emergencyContact}
            </p>
          )}
        </CardBody>
      </Card>

      {/* About Me */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900">About Me</h3>
          <p className="text-sm text-gray-500 mt-1">
            Introduce yourself to shelters you&apos;ll be volunteering with
          </p>
        </CardHeader>
        <CardBody>
          <textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, notes: e.target.value }))
            }
            rows={4}
            maxLength={1000}
            placeholder="Share your background, experience with animals, why you want to volunteer, and any relevant skills or certifications..."
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none ${
              validationErrors.notes ? "border-red-300" : "border-gray-300"
            }`}
          />
          <div className="flex justify-between mt-1">
            {validationErrors.notes ? (
              <p className="text-sm text-red-600">{validationErrors.notes}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-500">
              {formData.notes.length}/1000
            </span>
          </div>
        </CardBody>
      </Card>

      {/* Form Actions */}
      <Card>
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
            Save Changes
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}

export default VolunteerProfileForm;
