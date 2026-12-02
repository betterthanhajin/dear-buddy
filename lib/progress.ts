export const PROGRESS_KEY = 'dear-buddy.progress.v1';
export function readCareCount(raw: string | null, oldCount = 0): number { try { const x = JSON.parse(raw ?? 'null'); return x && Number.isSafeInteger(x.count) && x.count >= 0 ? x.count : Math.max(0, oldCount); } catch { return Math.max(0, oldCount); } }
export function levelForCare(count: number) { return Math.floor(Math.max(0, count) / 10) + 1; }
