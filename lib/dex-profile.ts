import { applyCareDecay, restoreTamagotchiState } from './tamagotchi.ts';

export function readDexStatus(raw: string | null, now: number) {
  const state = restoreTamagotchiState(raw);
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null');
    const timestamp = parsed && typeof parsed === 'object' && 'lastUpdated' in parsed && typeof parsed.lastUpdated === 'number' ? parsed.lastUpdated : undefined;
    return applyCareDecay(state, timestamp, now).state;
  } catch {
    return state;
  }
}
