// Test time overlap utility functions
import { checkTimeOverlap, checkOverlapWithMultiple, formatTimeSlot } from '../packages/shared/dist/index.js';

console.log('🧪 Testing Time Overlap Utilities\n');

// Test 1: Same date, overlapping times
const slot1 = {
  date: new Date('2026-01-10'),
  startTime: '09:00',
  endTime: '11:00'
};

const slot2 = {
  date: new Date('2026-01-10'),
  startTime: '10:00',
  endTime: '12:00'
};

console.log('Test 1: Same date, overlapping times');
console.log(`  Slot 1: ${formatTimeSlot(slot1)}`);
console.log(`  Slot 2: ${formatTimeSlot(slot2)}`);
const overlap1 = checkTimeOverlap(slot1, slot2);
console.log(`  Overlaps: ${overlap1}`);
console.log(`  ${overlap1 ? '✅' : '❌'} Expected: true (10:00-11:00 overlap)\n`);

// Test 2: Same date, non-overlapping times
const slot3 = {
  date: new Date('2026-01-10'),
  startTime: '09:00',
  endTime: '11:00'
};

const slot4 = {
  date: new Date('2026-01-10'),
  startTime: '11:00',
  endTime: '13:00'
};

console.log('Test 2: Same date, adjacent but non-overlapping times');
console.log(`  Slot 1: ${formatTimeSlot(slot3)}`);
console.log(`  Slot 2: ${formatTimeSlot(slot4)}`);
const overlap2 = checkTimeOverlap(slot3, slot4);
console.log(`  Overlaps: ${overlap2}`);
console.log(`  ${!overlap2 ? '✅' : '❌'} Expected: false (adjacent, no overlap)\n`);

// Test 3: Different dates, overlapping times (should not overlap)
const slot5 = {
  date: new Date('2026-01-10'),
  startTime: '09:00',
  endTime: '11:00'
};

const slot6 = {
  date: new Date('2026-01-11'),
  startTime: '10:00',
  endTime: '12:00'
};

console.log('Test 3: Different dates, same times');
console.log(`  Slot 1: ${formatTimeSlot(slot5)}`);
console.log(`  Slot 2: ${formatTimeSlot(slot6)}`);
const overlap3 = checkTimeOverlap(slot5, slot6);
console.log(`  Overlaps: ${overlap3}`);
console.log(`  ${!overlap3 ? '✅' : '❌'} Expected: false (different dates)\n`);

// Test 4: Check multiple slots
const newSlot = {
  date: new Date('2026-01-10'),
  startTime: '14:00',
  endTime: '16:00'
};

const existingSlots = [
  {
    date: new Date('2026-01-10'),
    startTime: '09:00',
    endTime: '11:00'
  },
  {
    date: new Date('2026-01-10'),
    startTime: '12:00',
    endTime: '13:00'
  },
  {
    date: new Date('2026-01-10'),
    startTime: '15:00', // This overlaps!
    endTime: '17:00'
  }
];

console.log('Test 4: Check overlap with multiple existing slots');
console.log(`  New slot: ${formatTimeSlot(newSlot)}`);
console.log(`  Existing slots: ${existingSlots.length}`);
const multiResult = checkOverlapWithMultiple(newSlot, existingSlots);
console.log(`  Has overlap: ${multiResult.hasOverlap}`);
if (multiResult.conflictingSlot) {
  console.log(`  Conflicting slot: ${formatTimeSlot(multiResult.conflictingSlot)}`);
}
console.log(`  ${multiResult.hasOverlap ? '✅' : '❌'} Expected: true (conflicts with 15:00-17:00)\n`);

// Test 5: No overlap with multiple slots
const newSlot2 = {
  date: new Date('2026-01-10'),
  startTime: '18:00',
  endTime: '20:00'
};

console.log('Test 5: No overlap with multiple existing slots');
console.log(`  New slot: ${formatTimeSlot(newSlot2)}`);
const multiResult2 = checkOverlapWithMultiple(newSlot2, existingSlots);
console.log(`  Has overlap: ${multiResult2.hasOverlap}`);
console.log(`  ${!multiResult2.hasOverlap ? '✅' : '❌'} Expected: false (no conflicts)\n`);

// Test 6: Exact same time slot (complete overlap)
const slot7 = {
  date: new Date('2026-01-10'),
  startTime: '10:00',
  endTime: '12:00'
};

const slot8 = {
  date: new Date('2026-01-10'),
  startTime: '10:00',
  endTime: '12:00'
};

console.log('Test 6: Exact same time slot');
console.log(`  Slot 1: ${formatTimeSlot(slot7)}`);
console.log(`  Slot 2: ${formatTimeSlot(slot8)}`);
const overlap6 = checkTimeOverlap(slot7, slot8);
console.log(`  Overlaps: ${overlap6}`);
console.log(`  ${overlap6 ? '✅' : '❌'} Expected: true (complete overlap)\n`);

console.log('🎉 Time overlap testing complete!');
