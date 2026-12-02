"use client";
import { useRef } from 'react';
import { CATALOG, clampItemCenter, moveItem, type ItemId, type RoomState } from '@/lib/decor-catalog';
import DecorArt from './DecorArt';
import styles from './DecorRoomItems.module.css';

export default function DecorRoomItems({ room, setRoom, selected, onSelect, onMove, editable = false }: { room: RoomState; setRoom?: (value: RoomState | ((previous: RoomState) => RoomState)) => void; selected?: ItemId | null; onSelect?: (id: ItemId) => void; onMove?: () => void; editable?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: ItemId; pointer: number; x: number; y: number; startX: number; startY: number } | null>(null);
  return <div className={styles.layer} ref={container}>
    {room.items.map(({id, position}) => {
      const item = CATALOG.find(entry => entry.id === id)!;
      if (item.kind === 'wall' || item.kind === 'floor') return <div key={id} className={item.kind === 'wall' ? `${styles.wall} ${id === 'wall-pastel' ? styles.floral : ''}` : styles.floor} style={{ backgroundColor: item.color }} />;
      return <button key={id} type="button" aria-label={`${item.label} 이동`} aria-pressed={selected === id} disabled={!editable} className={`${styles.item} ${styles[item.kind] || ''}`} style={{left: `${position.x * 100}%`, top: `${position.y * 100}%`}}
        onPointerDown={event => { if (!editable) return; event.currentTarget.setPointerCapture(event.pointerId); drag.current = { id, pointer: event.pointerId, x: event.clientX, y: event.clientY, startX: position.x, startY: position.y }; onSelect?.(id); }}
        onPointerMove={event => { const current = drag.current; const box = container.current?.getBoundingClientRect(); if (!current || current.pointer !== event.pointerId || !box || !box.width || !box.height || !setRoom) return; onMove?.(); const target = event.currentTarget.getBoundingClientRect(); const halfX = target.width / box.width / 2; const halfY = target.height / box.height / 2; setRoom(previous => moveItem(previous, current.id, clampItemCenter({ x: current.startX + (event.clientX-current.x)/box.width, y: current.startY + (event.clientY-current.y)/box.height }, { x: halfX, y: halfY }))); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={event => { const delta: Record<string, [number,number]> = { ArrowLeft:[-.02,0], ArrowRight:[.02,0], ArrowUp:[0,-.02], ArrowDown:[0,.02] }; const step = delta[event.key]; if (!step || !setRoom) return; const box = container.current?.getBoundingClientRect(); if (!box || !box.width || !box.height) return; const target = event.currentTarget.getBoundingClientRect(); const halfSize = { x: target.width / box.width / 2, y: target.height / box.height / 2 }; event.preventDefault(); onSelect?.(id); onMove?.(); setRoom(previous => { const current = previous.items.find(entry => entry.id === id); if (!current) return previous; return moveItem(previous, id, clampItemCenter({ x: current.position.x + step[0], y: current.position.y + step[1] }, halfSize)); }); }}><DecorArt id={id} /></button>;
    })}
  </div>;
}
