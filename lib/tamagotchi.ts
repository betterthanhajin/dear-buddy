export type TamagotchiState = {
  affection: number;
  food: number;
  energy: number;
  reactionId: number;
};

export const INITIAL_TAMAGOTCHI_STATE: TamagotchiState = {
  affection: 87,
  food: 72,
  energy: 64,
  reactionId: 0,
};

export function getPetFeedback(affection: number): string {
  return affection < 99 ? "애정 +1" : "사랑이 가득해요!";
}

export function petBuddy(state: TamagotchiState): TamagotchiState {
  if (state.affection >= 99) {
    return state;
  }

  return {
    ...state,
    affection: state.affection + 1,
    reactionId: state.reactionId + 1,
  };
}

export function feedBuddy(state: TamagotchiState): TamagotchiState {
  if (state.food >= 100) return state;
  return { ...state, food: Math.min(100, state.food + 10), reactionId: state.reactionId + 1 };
}

export function restoreTamagotchiState(value: string | null): TamagotchiState {
  try {
    const saved: unknown = JSON.parse(value ?? "null");
    if (!saved || typeof saved !== "object") return INITIAL_TAMAGOTCHI_STATE;
    const { food, affection, energy = 64 } = saved as Record<string, unknown>;
    if (typeof food !== "number" || !Number.isFinite(food) || food < 0 || food > 100 ||
        typeof affection !== "number" || !Number.isFinite(affection) || affection < 0 || affection > 99) {
      return INITIAL_TAMAGOTCHI_STATE;
    }
    if (typeof energy !== "number" || !Number.isFinite(energy) || energy < 0 || energy > 100) return INITIAL_TAMAGOTCHI_STATE;
    return { food, affection, energy, reactionId: 0 };
  } catch {
    return INITIAL_TAMAGOTCHI_STATE;
  }
}

export function getFeedFeedback(food: number) {
  const increase = Math.min(10, Math.max(0, 100 - food));
  return { increase, message: increase ? `냠냠! +${increase}` : "배불러요!" };
}

export function playBuddy(state: TamagotchiState): TamagotchiState {
  if (state.energy < 10) return state;
  return { ...state, energy: state.energy - 10, affection: Math.min(99, state.affection + 2), reactionId: state.reactionId + 1 };
}

export function restBuddy(state: TamagotchiState): TamagotchiState {
  if (state.energy >= 100) return state;
  return { ...state, energy: Math.min(100, state.energy + 20), reactionId: state.reactionId + 1 };
}

export function applyCareDecay(state: TamagotchiState, lastUpdated: number | undefined, now: number) {
  if (typeof lastUpdated !== "number" || !Number.isFinite(lastUpdated) || lastUpdated < 0 || lastUpdated > now) {
    return { state, updatedAt: now };
  }
  const hours = Math.floor((now - lastUpdated) / 3_600_000);
  if (hours === 0) return { state, updatedAt: lastUpdated };
  const decrease = (value: number) => Math.min(value, Math.max(10, value - hours));
  return {
    state: { ...state, food: decrease(state.food), energy: decrease(state.energy) },
    updatedAt: lastUpdated + hours * 3_600_000,
  };
}

export function getCareStatus(state: TamagotchiState): string {
  if (state.energy <= 30 && state.energy <= state.food) return "쉬고 싶어요";
  if (state.food <= 30) return "배가 고파요";
  if (state.affection <= 30) return "관심이 필요해요";
  return "함께 있어서 좋아요";
}

export function interactWithDecor(state: TamagotchiState, item: "flower" | "star" | "plush") {
  if (item === "flower") return { state, message: "꽃이 예뻐요!" };
  if (item === "star") return { state, message: "반짝반짝!" };
  if (state.energy < 10) return { state, message: "기운이 없어요" };
  return { state: playBuddy(state), message: "인형과 놀아요!" };
}

export type CareScreen = "feed" | "play" | "rest";

export function applyCareScreenAction(state: TamagotchiState, action: CareScreen) {
  if (action === "feed") return { state: feedBuddy(state), message: getFeedFeedback(state.food).message };
  if (action === "play") return { state: playBuddy(state), message: state.energy < 10 ? "기운이 없어요" : "신나게 놀아요!" };
  return { state: restBuddy(state), message: state.energy >= 100 ? "기운이 가득해요" : "잘 자요!" };
}
