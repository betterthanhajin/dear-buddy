"use client";

import type { CareScreen } from "@/lib/tamagotchi";
import styles from "./TamagotchiDevice.module.css";

const content = {
  feed: { title: "밥주기", description: "맛있는 밥을 함께 먹어요", action: "밥 주기" },
  play: { title: "놀아주기", description: "버디와 신나게 놀아요", action: "놀아주기" },
  rest: { title: "잠자기", description: "푹 쉬고 기운을 채워요", action: "잘 자" },
} as const;

export default function CareScreenView({ view, feedback, disabled, onAction }: {
  view: CareScreen;
  feedback: string;
  disabled: boolean;
  onAction: () => void;
}) {
  const selected = content[view];
  return (
    <section className={`${styles.careScreen} ${styles[`careScreen_${view}`]}`} aria-label={`${selected.title} 화면`}>
      <p className={styles.careDescription}>{selected.description}</p>
      <div className={`${styles.careIllustration} ${styles[`careIllustration_${view}`]}`} role="img" aria-label={`${selected.title} 중인 버디`} />
      <p className={styles.careScreenMessage} aria-live="polite">{feedback || " "}</p>
      <button className={styles.careAction} type="button" onClick={onAction} disabled={disabled}>{selected.action}</button>
    </section>
  );
}
