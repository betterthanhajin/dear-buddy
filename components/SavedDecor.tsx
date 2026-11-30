"use client";
import { useEffect, useState } from 'react';
import { ROOM_KEY, restoreRoom, type RoomState } from '@/lib/decor-catalog';
import DecorRoomItems from './DecorRoomItems';

export default function SavedDecor({ enabled, onMove, onStorageError }: { enabled: boolean; onMove: () => void; onStorageError: () => void }) {
  const [room, setRoom] = useState<RoomState>({ items: [] });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try { setRoom(restoreRoom(localStorage.getItem(ROOM_KEY))); }
      catch { onStorageError(); }
      setLoaded(true);
    });
    return () => { active = false; };
    // Storage is restored once, when the home room is mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(ROOM_KEY, JSON.stringify(room)); }
    catch { onStorageError(); }
    // Persist only when the room changes, not when callbacks are recreated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, loaded]);
  return <DecorRoomItems room={room} setRoom={setRoom} editable={enabled && loaded} onMove={onMove} />;
}
