import { RouletteColor, SpinRecord } from '../types/roulette';

export const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
export const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];
export const GREEN_NUMBERS = [0];

// European cylinder physical order (clockwise starting from 0)
export const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23,
  10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

// Racetrack sectors
export const VOISINS_NUMBERS = [22, 18, 29, 7, 28, 12, 35, 3, 26, 0, 32, 15, 19, 4, 21, 2, 25];
export const TIERS_NUMBERS = [27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33];
export const ORPHELINS_NUMBERS = [1, 20, 14, 31, 9, 17, 34, 6];

export function getSpinDetails(number: number, timestamp: number = Date.now(), id: string = Math.random().toString(36).substring(2, 9)): SpinRecord {
  let color: RouletteColor = 'green';
  if (RED_NUMBERS.includes(number)) color = 'red';
  else if (BLACK_NUMBERS.includes(number)) color = 'black';

  let dozen: 1 | 2 | 3 | 0 = 0;
  if (number >= 1 && number <= 12) dozen = 1;
  else if (number >= 13 && number <= 24) dozen = 2;
  else if (number >= 25 && number <= 36) dozen = 3;

  let column: 1 | 2 | 3 | 0 = 0;
  if (number !== 0) {
    const rem = number % 3;
    column = rem === 0 ? 3 : (rem as 1 | 2);
  }

  let parity: 'even' | 'odd' | 'zero' = 'zero';
  if (number !== 0) {
    parity = number % 2 === 0 ? 'even' : 'odd';
  }

  let range: 'low' | 'high' | 'zero' = 'zero';
  if (number >= 1 && number <= 18) range = 'low';
  else if (number >= 19 && number <= 36) range = 'high';

  let sector: 'voisins' | 'tiers' | 'orphelins' | 'zero' = 'zero';
  if (VOISINS_NUMBERS.includes(number)) sector = 'voisins';
  else if (TIERS_NUMBERS.includes(number)) sector = 'tiers';
  else if (ORPHELINS_NUMBERS.includes(number)) sector = 'orphelins';

  return {
    id,
    number,
    color,
    timestamp,
    dozen,
    column,
    parity,
    range,
    sector,
  };
}

export function parseSpinsInput(input: string): number[] {
  // Parses comma-separated or whitespace/newline separated numbers from 0 to 36
  const parts = input.split(/[\s,]+/);
  const numbers: number[] = [];
  for (const p of parts) {
    const trimmed = p.trim();
    if (trimmed === '') continue;
    const n = parseInt(trimmed, 10);
    if (!isNaN(n) && n >= 0 && n <= 36) {
      numbers.push(n);
    }
  }
  return numbers;
}
