export const CHARACTER_KEY = 'dear-buddy.character.v1';
export const characters = ['seal', 'rabbit', 'penguin'] as const;
export type Character = typeof characters[number];
export const characterNames: Record<Character, string> = { seal: '물개', rabbit: '토끼', penguin: '펭귄' };
export function readCharacter(value: string | null): Character | null {
  try { const parsed = JSON.parse(value ?? 'null'); return characters.includes(parsed?.character) ? parsed.character : null; } catch { return null; }
}
