// Test age calculation utilities
import { calculateAge, calculateAgeInMonths, formatAge } from '../packages/shared/dist/index.js';

console.log('🧪 Testing Age Calculation Utilities\n');

// Test 1: Animal born 2021-01-15 (should be ~5 years old in 2026-01-06)
const birthDate1 = new Date('2021-01-15');
const age1 = calculateAge(birthDate1);
const months1 = calculateAgeInMonths(birthDate1);
const formatted1 = formatAge(birthDate1);

console.log('Test 1: Dog born 2021-01-15');
console.log(`  Age in years: ${age1} years`);
console.log(`  Age in months: ${months1} months`);
console.log(`  Formatted: ${formatted1}`);
console.log(`  ${age1 === 4 || age1 === 5 ? '✅' : '❌'} Age calculation correct (expected 4-5 years)`);
console.log('');

// Test 2: Young animal (8 months old)
const birthDate2 = new Date();
birthDate2.setMonth(birthDate2.getMonth() - 8);
const age2 = calculateAge(birthDate2);
const months2 = calculateAgeInMonths(birthDate2);
const formatted2 = formatAge(birthDate2);

console.log('Test 2: Animal 8 months old');
console.log(`  Age in years: ${age2} years`);
console.log(`  Age in months: ${months2} months`);
console.log(`  Formatted: ${formatted2}`);
console.log(`  ${age2 === 0 && months2 === 8 ? '✅' : '❌'} Age calculation correct (expected 0 years, 8 months)`);
console.log('');

// Test 3: Very young animal (3 weeks old)
const birthDate3 = new Date();
birthDate3.setDate(birthDate3.getDate() - 21);
const age3 = calculateAge(birthDate3);
const months3 = calculateAgeInMonths(birthDate3);
const formatted3 = formatAge(birthDate3);

console.log('Test 3: Animal 3 weeks old');
console.log(`  Age in years: ${age3} years`);
console.log(`  Age in months: ${months3} months`);
console.log(`  Formatted: ${formatted3}`);
console.log(`  ${formatted3 === '3 weeks' ? '✅' : '❌'} Format correct (expected "3 weeks")`);
console.log('');

// Test 4: Exactly 1 year old
const birthDate4 = new Date();
birthDate4.setFullYear(birthDate4.getFullYear() - 1);
const age4 = calculateAge(birthDate4);
const formatted4 = formatAge(birthDate4);

console.log('Test 4: Animal exactly 1 year old');
console.log(`  Age in years: ${age4} years`);
console.log(`  Formatted: ${formatted4}`);
console.log(`  ${age4 === 1 && formatted4 === '1 year' ? '✅' : '❌'} Age correct (expected 1 year)`);
console.log('');

console.log('🎉 Age calculation testing complete!');
