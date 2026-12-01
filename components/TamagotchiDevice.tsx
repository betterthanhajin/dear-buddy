"use client";

import Image from "next/image";
import Link from "next/link";
import RoomDecor from "@/components/RoomDecor";
import SavedDecor from "@/components/SavedDecor";
import BuddyRibbon from "@/components/BuddyRibbon";
import { recordGrowth } from "@/lib/growth-history";
import CareScreenView from "@/components/CareScreenView";
import { useEffect, useState } from "react";

import { INITIAL_TAMAGOTCHI_STATE, applyCareDecay, applyCareScreenAction, getCareStatus, interactWithDecor, petBuddy, restoreTamagotchiState, type CareScreen } from "@/lib/tamagotchi";

import styles from "./TamagotchiDevice.module.css";

const stats = [
  { label: "포만감", key: "food", tone: "food" },
  { label: "애정", key: "affection", tone: "love" },
  { label: "기운", key: "energy", tone: "rest" },
] as const;

export default function TamagotchiDevice() {
  const [state, setState] = useState(INITIAL_TAMAGOTCHI_STATE);
  const [lastAction, setLastAction] = useState<"pet" | "feed" | "play" | "rest" | "decor">("pet");
  const [ready, setReady] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<"home" | CareScreen>("home");
  const [viewFeedback, setViewFeedback] = useState("");
  const [showDecorHint, setShowDecorHint] = useState(true);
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

  const selectView = (nextView: "home" | CareScreen) => {
    setView(nextView);
    setViewFeedback("");
    setMenuOpen(false);
  };

  const handleScreenAction = () => {
    if (view === "home") return;
    const result = applyCareScreenAction(state, view);
    if (result.state !== state) recordGrowth(view);
    setState(result.state);
    setLastAction(view);
    setViewFeedback(result.message);
    if (view === "feed") {
      setFeedMessage(result.message);
      setFeedSequence((sequence) => sequence + 1);
    } else {
      setCareMessage(result.message);
      setCareSequence((sequence) => sequence + 1);
      if (view === "rest" && state.energy < 100) setResting(true);
    }
  };

  const handleDecor = (item: "flower" | "star" | "plush") => {
    const result = interactWithDecor(state, item);
    setLastAction("decor");
    setCareMessage(result.message);
    setCareSequence((sequence) => sequence + 1);
    setState(result.state);
    setShowDecorHint(false);
  };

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
            {view === "home" ? <span>Lv.01</span> : <button className={styles.backHome} type="button" onClick={() => selectView("home")}>홈</button>}
            {view !== "home" ? <strong className={styles.viewTitle}>{view === "feed" ? "밥주기" : view === "play" ? "놀아주기" : "잠자기"}</strong> : null}
            <span>LOVE {state.affection}</span>
            <span className={styles.careHint}>{ready ? getCareStatus(state) : "버디를 살펴보고 있어요"}</span>
          </header>

          <span
            aria-atomic="true"
            aria-live="polite"
            className={styles.srOnly}
            role="status"
          >
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0
              ? lastAction === "feed" ? `${feedMessage} 포만감 ${state.food}` : lastAction === "pet" ? `애정 수치가 ${state.affection}로 올랐어요` : lastAction === "decor" ? careMessage : `${careMessage} 기운 ${state.energy}`
              : ""}
          </span>

          {view === "home" ? (
          <div className={styles.roomCanvas}><div className={`${styles.stage} ${styles.sharedRoom}`}>
            {showDecorHint ? <span className={styles.decorHint}>소품을 눌러보거나 끌어보세요</span> : null}
            <SavedDecor enabled={ready && !resting} onMove={() => setShowDecorHint(false)} onStorageError={() => setStorageWarning("소품 위치를 저장하지 못했어요.")} />
            <RoomDecor alwaysVisible enabled={ready && !resting} onInteract={handleDecor} onMove={() => setShowDecorHint(false)} onStorageError={() => setStorageWarning("소품 위치를 저장하지 못했어요.")} />
            <div className={resting ? `${styles.idleMotion} ${styles.restingMotion}` : styles.idleMotion}>
              <div
                aria-label="분홍 잎사귀를 머리에 얹은 하얀 버디가 걸어 다녀요"
                role="img"
                className={resting ? `${styles.pet} ${styles.sleeping}` : state.reactionId > 0 ? `${styles.pet} ${styles.petReacting}` : styles.pet}
                key={`pet-${state.reactionId}`}
              ><BuddyRibbon /></div>
            </div>
            {lastAction === "feed" && feedSequence > 0 && feedMessage !== "배불러요!" ? (
              <span aria-hidden="true" className={styles.foodTreat} key={`food-${feedSequence}`} />
            ) : null}
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0 ? (
              <span
                aria-hidden="true"
                className={lastAction === "decor" ? `${styles.reaction} ${styles.decorReaction}` : styles.reaction}
                key={`reaction-${state.reactionId}-${feedSequence}-${careSequence}`}
              >
                {lastAction === "feed" ? feedMessage : lastAction === "pet" ? "LOVE +1" : careMessage}
              </span>
            ) : null}
            {menuOpen ? (
              <div className={styles.careMenu} role="group" aria-label="돌봄 선택">
                <button type="button" onClick={() => {
                  selectView("play");
                }}>놀아주기</button>
                <button type="button" onClick={() => {
                  selectView("rest");
                }}>재우기</button>
                <Link href="/bath">목욕하기</Link>
              </div>
            ) : null}
          </div></div>

          ) : (
            <CareScreenView view={view} feedback={viewFeedback} disabled={!ready || resting} onAction={handleScreenAction} />
          )}

          <div aria-label="버디 상태" className={styles.stats}>
            {stats.map((stat) => {
              const currentValue = state[stat.key];

              return (
                <div className={styles.stat} key={stat.label}>
                  <span className={styles.statHeader}><span>{stat.label}</span><span>{currentValue}</span></span>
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
          <nav className={styles.careNav} aria-label="돌봄 화면">
            {([
              ["home", "홈"], ["feed", "밥"], ["play", "놀이"], ["rest", "잠"],
            ] as const).map(([key, label]) => (
              <button key={key} type="button" aria-current={view === key ? "page" : undefined} disabled={resting} onClick={() => selectView(key)}>{label}</button>
            ))}
            <Link href="/decorate">꾸미기</Link>
            <Link href="/shop">상점</Link>
          </nav>
        </div>

        <button
          aria-label="밥주기"
          className={`${styles.control} ${styles.menuControl}`}
          disabled={!ready || resting}
          onClick={() => selectView("feed")}
          type="button"
        >
          <span aria-hidden="true" className={styles.foodIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h16c-.4 4-2.8 6-8 6s-7.6-2-8-6Z" />
              <path d="M7 20h10M9 8c-1-1-1-2 0-3m5 3c-1-1-1-2 0-3" />
            </svg>
          </span>
          <span className={styles.controlLabel}>밥주기</span>
        </button>
        <button
          aria-label="버디 쓰다듬기"
          className={`${styles.control} ${styles.loveControl}`}
          disabled={!ready || resting}
          onClick={() => { selectView("home"); setLastAction("pet"); if (state.affection < 99) recordGrowth("pet"); setState(petBuddy); }}
          type="button"
        ><span className={styles.controlLabel}>쓰다듬기</span></button>
        <button
          aria-label="돌봄 메뉴"
          aria-expanded={menuOpen}
          className={`${styles.control} ${styles.moreControl}`}
          disabled={!ready || resting}
          onClick={() => { setView("home"); setMenuOpen((open) => !open); }}
          type="button"
        ><span className={styles.controlLabel}>놀이·잠</span></button>
      </section>
      {storageWarning ? <p role="alert">{storageWarning}</p> : null}
    </main>
  );
}
