"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { INITIAL_TAMAGOTCHI_STATE, applyCareDecay, feedBuddy, getFeedFeedback, petBuddy, playBuddy, restBuddy, restoreTamagotchiState } from "@/lib/tamagotchi";

import styles from "./TamagotchiDevice.module.css";

const stats = [
  { label: "FOOD", value: 72, tone: "food" },
  { label: "LOVE", value: 87, tone: "love" },
  { label: "REST", value: 64, tone: "rest" },
] as const;

export default function TamagotchiDevice() {
  const [state, setState] = useState(INITIAL_TAMAGOTCHI_STATE);
  const [lastAction, setLastAction] = useState<"pet" | "feed" | "play" | "rest">("pet");
  const [ready, setReady] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resting, setResting] = useState(false);
  const [careMessage, setCareMessage] = useState("");
  const [careSequence, setCareSequence] = useState(0);
  useEffect(() => {
    if (!resting) return;
    const timer = setTimeout(() => setResting(false), 2200);
    return () => clearTimeout(timer);
  }, [resting]);
  const [feedMessage, setFeedMessage] = useState("");
  const [feedSequence, setFeedSequence] = useState(0);
  const [storageWarning, setStorageWarning] = useState("");
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem("dear-buddy.tamagotchi.v1");
        let timestamp: number | undefined;
        try {
          const parsed: unknown = JSON.parse(saved ?? "null");
          if (parsed && typeof parsed === "object" && "lastUpdated" in parsed && typeof parsed.lastUpdated === "number") timestamp = parsed.lastUpdated;
        } catch { /* Invalid saves use the default state. */ }
        const restored = applyCareDecay(restoreTamagotchiState(saved), timestamp, Date.now());
        setState(restored.state);
        setLastUpdated(restored.updatedAt);
      } catch {
        setStorageWarning("이 브라우저에서는 상태를 저장할 수 없어요.");
        setLastUpdated(Date.now());
      }
      setReady(true);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("dear-buddy.tamagotchi.v1", JSON.stringify({ food: state.food, affection: state.affection, energy: state.energy, lastUpdated }));
    } catch {
      Promise.resolve().then(() => setStorageWarning("버디 상태를 저장하지 못했어요."));
    }
  }, [state.food, state.affection, state.energy, lastUpdated, ready]);

  useEffect(() => {
    if (!ready) return;
    const updateCare = () => {
      const now = Date.now();
      const checkpoint = applyCareDecay(INITIAL_TAMAGOTCHI_STATE, lastUpdated, now).updatedAt;
      if (checkpoint === lastUpdated) return;
      setState((current) => applyCareDecay(current, lastUpdated, now).state);
      setLastUpdated(checkpoint);
    };
    const timer = setInterval(updateCare, 60_000);
    document.addEventListener("visibilitychange", updateCare);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", updateCare);
    };
  }, [lastUpdated, ready]);

  return (
    <main className={styles.page}>
      <section aria-label="디어 버디 다마고치" className={styles.device}>
        <Image
          alt="핑크색 다마고치 TV 프레임"
          className={`${styles.frame} ${styles.desktopFrame}`}
          fill
          priority
          sizes="(max-width: 536px) calc(100vw - 16px), 520px"
          src="/tamagotchi/tv-frame.png"
        />
        <Image
          alt="핑크색 다마고치 TV 프레임"
          className={`${styles.frame} ${styles.mobileFrame}`}
          fill
          priority
          sizes="(max-width: 767px) calc(100vw - 16px), 520px"
          src="/tamagotchi/tv-frame-mobile.png"
        />

        <div className={styles.screen}>
          <header className={styles.hud}>
            <span>Lv.01</span>
            <span>LOVE {state.affection}</span>
          </header>

          <span
            aria-atomic="true"
            aria-live="polite"
            className={styles.srOnly}
            role="status"
          >
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0
              ? lastAction === "feed" ? `${feedMessage} 포만감 ${state.food}` : lastAction === "pet" ? `애정 수치가 ${state.affection}로 올랐어요` : `${careMessage} 기운 ${state.energy}`
              : ""}
          </span>

          <div className={styles.stage}>
            <div aria-hidden="true" className={styles.wallDecor} />
            <div className={resting ? `${styles.idleMotion} ${styles.restingMotion}` : styles.idleMotion}>
              <div
                aria-label="분홍 잎사귀를 머리에 얹은 하얀 버디가 걸어 다녀요"
                role="img"
                className={resting ? `${styles.pet} ${styles.sleeping}` : state.reactionId > 0 ? `${styles.pet} ${styles.petReacting}` : styles.pet}
                key={`pet-${state.reactionId}`}
              />
            </div>
            {lastAction === "feed" && feedSequence > 0 && feedMessage !== "배불러요!" ? (
              <span aria-hidden="true" className={styles.foodTreat} key={`food-${feedSequence}`} />
            ) : null}
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0 ? (
              <span
                aria-hidden="true"
                className={styles.reaction}
                key={`reaction-${state.reactionId}-${feedSequence}-${careSequence}`}
              >
                {lastAction === "feed" ? feedMessage : lastAction === "pet" ? "LOVE +1" : careMessage}
              </span>
            ) : null}
            {menuOpen ? (
              <div className={styles.careMenu} role="group" aria-label="돌봄 선택">
                <button type="button" onClick={() => {
                  setLastAction("play");
                  setCareMessage(state.energy < 10 ? "기운이 없어요" : "신나게 놀아요!");
                  setCareSequence((value) => value + 1);
                  setState(playBuddy);
                  setMenuOpen(false);
                }}>놀아주기</button>
                <button type="button" onClick={() => {
                  setLastAction("rest");
                  setCareMessage(state.energy >= 100 ? "기운이 가득해요" : "잘 자요!");
                  setCareSequence((value) => value + 1);
                  if (state.energy < 100) setResting(true);
                  setState(restBuddy);
                  setMenuOpen(false);
                }}>재우기</button>
              </div>
            ) : null}
          </div>

          <div aria-label="버디 상태" className={styles.stats}>
            {stats.map((stat) => {
              const currentValue =
                stat.label === "LOVE" ? state.affection : stat.label === "FOOD" ? state.food : state.energy;

              return (
                <div className={styles.stat} key={stat.label}>
                  <span>{stat.label}</span>
                  <i
                    aria-label={`${stat.label} ${currentValue}%`}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={currentValue}
                    role="progressbar"
                  >
                    <b
                      aria-hidden="true"
                      className={styles[stat.tone]}
                      style={{ width: `${currentValue}%` }}
                    />
                  </i>
                </div>
              );
            })}
          </div>
        </div>

        <button
          aria-label="밥주기"
          className={`${styles.control} ${styles.menuControl}`}
          disabled={!ready || resting}
          onClick={() => {
            setLastAction("feed");
            setFeedMessage(getFeedFeedback(state.food).message);
            setFeedSequence((sequence) => sequence + 1);
            setState(feedBuddy);
          }}
          type="button"
        ><span className={styles.controlLabel}>밥주기</span></button>
        <button
          aria-label="버디 쓰다듬기"
          className={`${styles.control} ${styles.loveControl}`}
          disabled={!ready || resting}
          onClick={() => { setLastAction("pet"); setState(petBuddy); }}
          type="button"
        />
        <button
          aria-label="돌봄 메뉴"
          aria-expanded={menuOpen}
          className={`${styles.control} ${styles.moreControl}`}
          disabled={!ready || resting}
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        ><span className={styles.controlLabel}>돌봄</span></button>
      </section>
      {storageWarning ? <p role="alert">{storageWarning}</p> : null}
    </main>
  );
}
