export const CLEAN_KEY = 'dear-buddy.cleanliness.v1';
export function readCleanliness(raw: string | null): number { const n = Number(raw); return raw !== null && Number.isFinite(n) && n >= 0 && n <= 100 ? n : 100; }
export function afterPlay(cleanliness: number): number { return Math.max(0, cleanliness - 25); }
export function getNeed(food: number, energy: number, cleanliness: number): 'hungry' | 'sleepy' | 'dirty' | 'content' {
  if (food <= 30 && food <= energy) return 'hungry';
  if (energy <= 30) return 'sleepy';
  if (food <= 30) return 'hungry';
  if (cleanliness <= 50) return 'dirty';
  return 'content';
}
