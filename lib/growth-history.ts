import { PROGRESS_KEY, readCareCount } from './progress.ts';
export type GrowthAction = 'pet' | 'feed' | 'play' | 'rest' | 'bath';
export type GrowthEntry = { action: GrowthAction; at: number };
export const GROWTH_KEY = 'dear-buddy.growth.v1';
export const GROWTH_LABELS: Record<GrowthAction, string> = { pet: '쓰다듬었어요', feed: '밥을 먹었어요', play: '함께 놀았어요', rest: '푹 쉬었어요', bath: '목욕했어요' };
export function readGrowth(raw: string | null): GrowthEntry[] {
  try { const data: unknown = JSON.parse(raw ?? '[]'); if (!Array.isArray(data)) return []; return data.filter((x): x is GrowthEntry => !!x && typeof x === 'object' && typeof x.action === 'string' && Object.hasOwn(GROWTH_LABELS, x.action) && typeof x.at === 'number' && Number.isFinite(x.at) && x.at > 0 && x.at <= 8640000000000000).slice(-100); } catch { return []; }
}
export function recordGrowth(action: GrowthAction) { try { const entries = readGrowth(localStorage.getItem(GROWTH_KEY)); localStorage.setItem(GROWTH_KEY, JSON.stringify([...entries, { action, at: Date.now() }].slice(-100))); const count = readCareCount(localStorage.getItem(PROGRESS_KEY), entries.length); localStorage.setItem(PROGRESS_KEY, JSON.stringify({ count: count + 1 })); } catch { /* Care continues if history storage is unavailable. */ } }
