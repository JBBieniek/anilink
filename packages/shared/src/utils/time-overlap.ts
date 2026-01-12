/**
 * Utility functions for checking time overlaps between errands
 */

export interface ErrandTimeSlot {
  date: Date;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
}

/**
 * Convert HH:MM time string to minutes since midnight
 * @param time Time in HH:MM format
 * @returns Minutes since midnight
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Check if two time slots overlap on the same date
 * @param slot1 First time slot
 * @param slot2 Second time slot
 * @returns True if the slots overlap
 */
export function checkTimeOverlap(slot1: ErrandTimeSlot, slot2: ErrandTimeSlot): boolean {
  // First check if they're on the same date
  const date1 = new Date(slot1.date).toDateString();
  const date2 = new Date(slot2.date).toDateString();

  if (date1 !== date2) {
    return false; // Different dates, no overlap
  }

  // Convert times to minutes for easier comparison
  const start1 = timeToMinutes(slot1.startTime);
  const end1 = timeToMinutes(slot1.endTime);
  const start2 = timeToMinutes(slot2.startTime);
  const end2 = timeToMinutes(slot2.endTime);

  // Check for overlap: two intervals overlap if one starts before the other ends
  // and the other starts before the first one ends
  return start1 < end2 && start2 < end1;
}

/**
 * Check if a new time slot overlaps with any in a list of existing slots
 * @param newSlot The new time slot to check
 * @param existingSlots Array of existing time slots
 * @returns Object with overlap status and conflicting slot if any
 */
export function checkOverlapWithMultiple(
  newSlot: ErrandTimeSlot,
  existingSlots: ErrandTimeSlot[]
): { hasOverlap: boolean; conflictingSlot?: ErrandTimeSlot } {
  for (const slot of existingSlots) {
    if (checkTimeOverlap(newSlot, slot)) {
      return {
        hasOverlap: true,
        conflictingSlot: slot,
      };
    }
  }

  return { hasOverlap: false };
}

/**
 * Format a time slot for display in error messages
 * @param slot The time slot to format
 * @returns Formatted string like "2024-01-15 from 09:00 to 11:00"
 */
export function formatTimeSlot(slot: ErrandTimeSlot): string {
  const date = new Date(slot.date);
  const dateStr = date.toISOString().split('T')[0];
  return `${dateStr} from ${slot.startTime} to ${slot.endTime}`;
}
