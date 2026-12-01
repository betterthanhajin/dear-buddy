export const SHOP_KEY = 'dear-buddy.shop.v1';
export const SHOP_ITEMS = [
  { id: 'fish-snack', label: '생선 간식', description: '신선한 생선으로 만든 맛있는 간식이에요!', price: 120, category: '식품', available: true },
  { id: 'ball', label: '토실볼', description: '버디가 좋아할 폭신한 분홍 공이에요!', price: 180, category: '장난감', available: true },
  { id: 'soap', label: '뽀송 비누', description: '목욕할 때 쓰는 향기로운 비누예요!', price: 150, category: '생활', available: true },
  { id: 'wall-pastel', label: '파스텔 벽지', description: '방을 아늑하고 사랑스럽게 꾸며줘요!', price: 220, category: '꾸미기', available: true },
  { id: 'cloud-bed', label: '구름 침대', description: '폭신한 구름 위에서 달콤한 꿈을 꿔요!', price: 300, category: '꾸미기', available: true },
  { id: 'ribbon', label: '나비 리본', description: '나비 모양의 사랑스러운 분홍 리본이에요!', price: 200, category: '액세서리', available: true },
] as const;
export type ShopId = (typeof SHOP_ITEMS)[number]['id'];
export type ShopState = { coins: number; owned: Partial<Record<ShopId, number>>; lastGift: string | null; ribbonEquipped: boolean };
export function restoreShop(raw: string | null): ShopState {
  const fallback: ShopState = { coins: 2530, owned: {}, lastGift: null, ribbonEquipped: false };
  try {
    const value: unknown = JSON.parse(raw ?? 'null');
    if (!value || typeof value !== 'object') return fallback;
    const data = value as Record<string, unknown>;
    if (typeof data.coins !== 'number' || !Number.isSafeInteger(data.coins) || data.coins < 0) return fallback;
    const owned: ShopState['owned'] = {};
    if (data.owned && typeof data.owned === 'object') for (const item of SHOP_ITEMS) {
      const n = (data.owned as Record<string, unknown>)[item.id];
      if (typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 9999) owned[item.id] = n;
    }
    return { coins: data.coins, owned, ribbonEquipped: data.ribbonEquipped === true && !!owned.ribbon, lastGift: typeof data.lastGift === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.lastGift) ? data.lastGift : null };
  } catch { return fallback; }
}
export function buyItem(state: ShopState, id: ShopId) {
  const item = SHOP_ITEMS.find(entry => entry.id === id)!;
  if (!item.available) return { state, message: '준비 중인 아이템이에요.' };
  if (id !== 'fish-snack' && id !== 'soap' && state.owned[id]) return { state, message: '이미 보유한 아이템이에요.' };
  if (state.coins < item.price) return { state, message: '코인이 부족해요.' };
  return { state: { ...state, coins: state.coins - item.price, owned: { ...state.owned, [id]: (state.owned[id] ?? 0) + 1 } }, message: `${item.label} 구매 완료!` };
}
export function claimGift(state: ShopState, today: string) {
  if (state.lastGift === today) return { state, message: '오늘 선물은 이미 받았어요.' };
  return { state: { ...state, lastGift: today, owned: { ...state.owned, 'fish-snack': (state.owned['fish-snack'] ?? 0) + 1 } }, message: '오늘의 선물로 생선 간식을 받았어요!' };
}
export function consumeSnack(state: ShopState, food: number) {
  if (!(state.owned['fish-snack'] ?? 0)) return { state, food, message: '보유한 생선 간식이 없어요.' };
  if (food >= 100) return { state, food, message: '버디가 배불러요.' };
  return { state: { ...state, owned: { ...state.owned, 'fish-snack': (state.owned['fish-snack'] ?? 0) - 1 } }, food: Math.min(100, food + 25), message: '맛있게 먹었어요! 포만감이 올랐어요.' };
}
export function localDay(date: Date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }

export function setRibbonEquipped(state: ShopState, equipped: boolean): ShopState {
  if (equipped && !state.owned.ribbon) return state;
  return { ...state, ribbonEquipped: equipped };
}
