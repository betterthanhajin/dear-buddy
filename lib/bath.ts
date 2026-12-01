import type { ShopState } from './shop.ts';
import type { TamagotchiState } from './tamagotchi.ts';

export function batheBuddy(shop: ShopState, buddy: TamagotchiState) {
  const count = shop.owned.soap ?? 0;
  if (count < 1) return { ok: false, shop, buddy, message: '비누가 필요해요. 상점에서 준비해 주세요.' };
  const increase = Math.min(3, 99 - buddy.affection);
  return {
    ok: true,
    shop: { ...shop, owned: { ...shop.owned, soap: count - 1 } },
    buddy: { ...buddy, affection: buddy.affection + increase, reactionId: buddy.reactionId + 1 },
    message: increase ? `뽀송뽀송! 애정이 ${increase} 올랐어요.` : '뽀송뽀송! 기분 좋은 목욕이었어요.',
  };
}
