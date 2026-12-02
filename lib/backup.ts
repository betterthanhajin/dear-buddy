export const BACKUP_KEYS = ['dear-buddy.character.v1','dear-buddy.tamagotchi.v1','dear-buddy.shop.v1','dear-buddy.room-decor.v1','dear-buddy.decor-room.v1','dear-buddy.growth.v1','dear-buddy.cleanliness.v1','dear-buddy.progress.v1'] as const;
export function parseBackup(text: string): Record<string,string> {
  const data: unknown = JSON.parse(text);
  if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 1 || !('values' in data) || !data.values || typeof data.values !== 'object' || Array.isArray(data.values)) throw new Error('올바른 백업 파일이 아니에요.');
  const values = data.values as Record<string,unknown>; const result: Record<string,string> = {};
  for (const key of BACKUP_KEYS) { const value = values[key]; if (value === undefined) continue; if (typeof value !== 'string' || value.length > 1000000) throw new Error('백업 데이터가 올바르지 않아요.'); if (key === 'dear-buddy.cleanliness.v1') { const n = Number(value); if (!value.trim() || !Number.isFinite(n) || n < 0 || n > 100) throw new Error('청결 데이터가 올바르지 않아요.'); } else { const parsed: unknown = JSON.parse(value); if (!parsed || typeof parsed !== 'object') throw new Error('백업 데이터가 올바르지 않아요.'); if (key === 'dear-buddy.growth.v1' && !Array.isArray(parsed)) throw new Error('기록 데이터가 올바르지 않아요.'); if (key !== 'dear-buddy.growth.v1' && Array.isArray(parsed)) throw new Error('백업 데이터가 올바르지 않아요.'); } result[key] = value; }
  if (!Object.keys(result).length) throw new Error('복원할 데이터가 없어요.'); return result;
}
