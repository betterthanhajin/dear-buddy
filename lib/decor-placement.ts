export type DecorItem = "flower" | "star" | "shelf";
export type DecorOffset = { x: number; y: number };
export type DecorOffsets = Record<DecorItem, DecorOffset>;
export type DecorBounds = { minX: number; maxX: number; minY: number; maxY: number };

export const DEFAULT_DECOR_OFFSETS: DecorOffsets = {
  flower: { x: 0, y: 0 },
  star: { x: 0, y: 0 },
  shelf: { x: 0, y: 0 },
};

export function moveDecor(start: DecorOffset, delta: DecorOffset, bounds: DecorBounds): DecorOffset {
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, start.x + delta.x)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, start.y + delta.y)),
  };
}

export function restoreDecorOffsets(value: string | null): DecorOffsets {
  try {
    const parsed: unknown = JSON.parse(value ?? "null");
    if (!parsed || typeof parsed !== "object") return DEFAULT_DECOR_OFFSETS;
    const result = { ...DEFAULT_DECOR_OFFSETS };
    for (const item of ["flower", "star", "shelf"] as const) {
      const candidate = (parsed as Record<string, unknown>)[item];
      if (!candidate || typeof candidate !== "object") continue;
      const { x, y } = candidate as Record<string, unknown>;
      if (typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= 1 &&
          typeof y === "number" && Number.isFinite(y) && Math.abs(y) <= 1) {
        result[item] = { x, y };
      }
    }
    return result;
  } catch {
    return DEFAULT_DECOR_OFFSETS;
  }
}
