"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_DECOR_OFFSETS, moveDecor, restoreDecorOffsets, type DecorBounds, type DecorItem, type DecorOffset } from "@/lib/decor-placement";
import styles from "./TamagotchiDevice.module.css";

const STORAGE_KEY = "dear-buddy.room-decor.v1";
type Drag = { item: DecorItem; pointerId: number; x: number; y: number; start: DecorOffset; bounds: DecorBounds; width: number; height: number; moved: boolean };

export default function RoomDecor({ enabled, alwaysVisible = false, selectedItem, onInteract, onMove, onStorageError }: {
  enabled: boolean;
  alwaysVisible?: boolean;
  selectedItem?: DecorItem | null;
  onInteract: (item: "flower" | "star" | "plush") => void;
  onMove: () => void;
  onStorageError: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [offsets, setOffsets] = useState(DEFAULT_DECOR_OFFSETS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try { setOffsets(restoreDecorOffsets(localStorage.getItem(STORAGE_KEY))); }
      catch { onStorageError(); }
      setLoaded(true);
    });
    return () => { active = false; };
  // The warning callback belongs to the parent; loading happens only on mount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(offsets)); }
    catch { onStorageError(); }
  // Avoid rewriting positions when the parent renders.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offsets, loaded]);

  function measure(item: DecorItem, target: HTMLElement) {
    const overlay = container.current;
    const stage = overlay?.parentElement;
    if (!overlay || !stage) return null;
    const size = overlay.getBoundingClientRect();
    const room = stage.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    if (!size.width || !size.height) return null;
    const start = offsets[item];
    return { start, width: size.width, height: size.height, bounds: {
      minX: Math.max(-1, start.x + (room.left - rect.left) / size.width),
      maxX: Math.min(1, start.x + (room.right - rect.right) / size.width),
      minY: Math.max(-1, start.y + (room.top - rect.top) / size.height),
      maxY: Math.min(1, start.y + (room.bottom - rect.bottom) / size.height),
    }};
  }

  function pointerDown(event: React.PointerEvent<HTMLButtonElement>, item: DecorItem) {
    if (!enabled || !loaded || !event.isPrimary || event.button !== 0) return;
    const measured = measure(item, event.currentTarget);
    if (!measured) return;
    suppressClick.current = false;
    drag.current = { item, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false, ...measured };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved && Math.hypot(dx, dy) < 6) return;
    if (!current.moved) onMove();
    current.moved = true;
    const position = moveDecor(current.start, { x: dx / current.width, y: dy / current.height }, current.bounds);
    setOffsets((previous) => ({ ...previous, [current.item]: position }));
  }

  function pointerEnd(event: React.PointerEvent<HTMLButtonElement>, cancelled = false) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (cancelled && current.moved) setOffsets((previous) => ({ ...previous, [current.item]: current.start }));
    suppressClick.current = current.moved && !cancelled;
    drag.current = null;
  }

  function keyboardMove(event: React.KeyboardEvent<HTMLButtonElement>, item: DecorItem) {
    const direction: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = direction[event.key];
    if (!step) return;
    const measured = measure(item, event.currentTarget);
    if (!measured) return;
    event.preventDefault();
    onMove();
    const next = moveDecor(measured.start, { x: step[0] * 8 / measured.width, y: step[1] * 8 / measured.height }, measured.bounds);
    setOffsets((previous) => ({ ...previous, [item]: next }));
  }

  const items = [
    { id: "flower", label: "꽃 액자 살펴보기", action: "flower" },
    { id: "star", label: "별 액자 살펴보기", action: "star" },
    { id: "shelf", label: "인형과 놀기", action: "plush" },
  ] as const;

  return (
    <div className={`${styles.wallDecor} ${alwaysVisible ? styles.wallDecorEditor : ""}`} ref={container}>
      <span id="decor-instructions" className={styles.srOnly}>소품을 길게 누르고 끌거나 방향키로 옮길 수 있어요.</span>
      {items.map(({ id, label, action }) => (
        <div key={id} className={`${styles.decorLayer} ${styles[`${id}Layer`]}`} style={{ transform: `translate(${offsets[id].x * 100}%, ${offsets[id].y * 100}%)` }}>
          <button type="button" className={`${styles.decorButton} ${styles[`${id}Target`]}`} aria-label={label} aria-describedby="decor-instructions" data-selected={selectedItem === id || undefined} disabled={!enabled || !loaded}
            onPointerDown={(event) => pointerDown(event, id)} onPointerMove={pointerMove}
            onPointerUp={(event) => pointerEnd(event)} onPointerCancel={(event) => pointerEnd(event, true)}
            onKeyDown={(event) => keyboardMove(event, id)}
            onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } onInteract(action); }} />
        </div>
      ))}
    </div>
  );
}
