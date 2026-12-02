export const CATALOG = [
  { id: 'wall-pink', label: '핑크 체크 벽지', category: '벽지', kind: 'wall', color: '#f7d8cd' },
  { id: 'wall-pastel', label: '파스텔 꽃 벽지', category: '벽지', kind: 'wall', color: '#f7cbd0', shopItem: 'wall-pastel' },
  { id: 'wall-cream', label: '크림 벽지', category: '벽지', kind: 'wall', color: '#f9ebd5' },
  { id: 'floor-wood', label: '우드 바닥', category: '바닥', kind: 'floor', color: '#d5a38b' },
  { id: 'floor-cream', label: '크림 바닥', category: '바닥', kind: 'floor', color: '#e7c9a9' },
  { id: 'rug-pink', label: '폭신한 핑크 러그', category: '러그', kind: 'rug', color: '#eaa9ab' },
  { id: 'rug-blue', label: '하트 러그', category: '러그', kind: 'rug', color: '#9eb9d5' },
  { id: 'rug-star', label: '별 러그', category: '러그', kind: 'rug', color: '#f3cf88' },
  { id: 'rug-flower', label: '꽃 러그', category: '러그', kind: 'rug', color: '#b7c79c' },
  { id: 'rug-lavender', label: '라벤더 러그', category: '러그', kind: 'rug', color: '#cdb6d5' },
  { id: 'bed', label: '포근한 집', category: '가구', kind: 'bed', color: '#e6a4a4' },
  { id: 'cloud-bed', label: '구름 침대', category: '가구', kind: 'cloudbed', color: '#f5d5d4', shopItem: 'cloud-bed' },
  { id: 'cabinet', label: '하트 서랍장', category: '가구', kind: 'cabinet', color: '#c59373' },
  { id: 'shelf-new', label: '장식 선반', category: '가구', kind: 'shelf', color: '#c59473' },
  { id: 'aquarium', label: '금붕어 어항', category: '장식', kind: 'aquarium', color: '#a3cddb' },
  { id: 'plant', label: '초록 화분', category: '장식', kind: 'plant', color: '#8daa76' },
  { id: 'lamp', label: '핑크 조명', category: '조명', kind: 'lamp', color: '#e7a6a5' },
  { id: 'ball', label: '분홍 공', category: '장난감', kind: 'ball', color: '#eda4ad' },
  { id: 'shop-ball', label: '토실볼', category: '장난감', kind: 'ball', color: '#eda4ad', shopItem: 'ball' },
  { id: 'duck', label: '노란 오리', category: '장난감', kind: 'duck', color: '#f0c676' },
  { id: 'fish', label: '물고기 장난감', category: '장난감', kind: 'fish', color: '#8eb2c2' },
] as const;
export type ItemId = (typeof CATALOG)[number]['id'];
export type Point = { x: number; y: number };
export function clampItemCenter(position: Point, halfSize: Point): Point {
  const x = Math.max(0, Math.min(.5, halfSize.x));
  const y = Math.max(0, Math.min(.5, halfSize.y));
  return { x: Math.max(x, Math.min(1 - x, position.x)), y: Math.max(y, Math.min(1 - y, position.y)) };
}
export type RoomState = { items: { id: ItemId; position: Point }[] };
export const ROOM_KEY = 'dear-buddy.decor-room.v1';
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const find = (id: string) => CATALOG.find(item => item.id === id);
export function restoreRoom(raw: string | null): RoomState {
  try {
    const input = JSON.parse(raw ?? 'null');
    if (!input || !Array.isArray(input.items)) return { items: [] };
    const items: RoomState['items'] = [];
    for (const entry of input.items) {
      if (!entry || !find(entry.id) || items.some(item => item.id === entry.id) || typeof entry.position?.x !== 'number' || !Number.isFinite(entry.position.x) || typeof entry.position?.y !== 'number' || !Number.isFinite(entry.position.y)) continue;
      items.push({ id: entry.id, position: { x: clamp(entry.position.x), y: clamp(entry.position.y) } });
    }
    return { items };
  } catch { return { items: [] }; }
}
export function addItem(room: RoomState, id: ItemId): RoomState {
  const item = find(id)!;
  if (room.items.some(entry => entry.id === id)) return room;
  const exclusive = ['wall', 'floor', 'rug'].includes(item.kind);
  const items = room.items.filter(entry => !exclusive || find(entry.id)?.kind !== item.kind);
  const positions: Record<string, Point> = { wall: {x:.5,y:.3}, floor: {x:.5,y:.85}, rug: {x:.5,y:.78}, bed: {x:.8,y:.69}, cloudbed: {x:.8,y:.78}, cabinet: {x:.16,y:.7}, shelf: {x:.18,y:.31}, aquarium: {x:.2,y:.52}, plant: {x:.85,y:.8}, lamp: {x:.34,y:.18}, ball: {x:.78,y:.85}, duck: {x:.2,y:.85}, fish: {x:.3,y:.9} };
  return { items: [...items, { id, position: positions[item.kind] ?? {x:.5,y:.5} }] };
}
export function moveItem(room: RoomState, id: ItemId, position: Point): RoomState {
  return { items: room.items.map(item => item.id === id ? { ...item, position: {x:clamp(position.x), y:clamp(position.y)} } : item) };
}
export function removeItem(room: RoomState, id: ItemId): RoomState { return {items: room.items.filter(item => item.id !== id)}; }
