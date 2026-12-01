"use client";

import RoomDecor from "@/components/RoomDecor";
import SavedDecor from "@/components/SavedDecor";
import type { CareScreen } from "@/lib/tamagotchi";
import styles from "./TamagotchiDevice.module.css";

const content = {
  feed: { title: "밥주기", description: "맛있는 밥을 함께 먹어요", action: "밥 주기" },
  play: { title: "놀아주기", description: "버디와 신나게 놀아요", action: "놀아주기" },
  rest: { title: "잠자기", description: "푹 쉬고 기운을 채워요", action: "잘 자" },
} as const;

export default function CareScreenView({ view, feedback, disabled, onAction, reactionKey = 0 }: {
  view: CareScreen;
  feedback: string;
  disabled: boolean;
  onAction: () => void;
  reactionKey?: number;
}) {
  const selected = content[view];
  return (
    <section className={`${styles.careScreen} ${styles[`careScreen_${view}`]}`} aria-label={`${selected.title} 화면`}>
      <p className={styles.careDescription}>{selected.description}</p>
      {view === "feed" ? <div className={styles.feedRoomCanvas}><div className={`${styles.stage} ${styles.sharedRoom}`}><SavedDecor enabled={false} onMove={() => {}} onStorageError={() => {}} /><RoomDecor alwaysVisible enabled={false} onInteract={() => {}} onMove={() => {}} onStorageError={() => {}} /><div className={styles.feedScene}>
        <span className={styles.feedBowl} aria-hidden="true" />
        <span className={styles.feedHeart} aria-hidden="true" key={`heart-${reactionKey}`}>♥</span>
        <div className={`${styles.careIllustration} ${styles.careIllustration_feed} ${styles.feedBuddy} ${reactionKey > 0 ? styles.feedEating : ""}`} key={`buddy-${reactionKey}`} role="img" aria-label="밥을 먹는 버디" />
        <span className={styles.feedMat} aria-hidden="true" />
      </div></div></div> : <div className={`${styles.careIllustration} ${styles[`careIllustration_${view}`]}`} role="img" aria-label={`${selected.title} 중인 버디`} />}
      <p className={styles.careScreenMessage} aria-live="polite">{feedback || " "}</p>
      <button className={styles.careAction} type="button" onClick={onAction} disabled={disabled}>{selected.action}</button>
    </section>
  );
}
