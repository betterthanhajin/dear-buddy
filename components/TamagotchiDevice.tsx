"use client";

import Image from "next/image";
import Link from "next/link";
import RoomDecor from "@/components/RoomDecor";
import SavedDecor from "@/components/SavedDecor";
import BuddyRibbon from "@/components/BuddyRibbon";
import { CHARACTER_KEY, characters, characterNames, readCharacter, type Character } from "@/lib/characters";
import { CLEAN_KEY, afterPlay, getNeed, readCleanliness } from "@/lib/buddy-needs";
import { PROGRESS_KEY, readCareCount, levelForCare } from "@/lib/progress";
import { GROWTH_KEY, readGrowth } from "@/lib/growth-history";
import { recordGrowth } from "@/lib/growth-history";
import CareScreenView from "@/components/CareScreenView";
import { useEffect, useRef, useState } from "react";

import { INITIAL_TAMAGOTCHI_STATE, applyCareDecay, applyCareScreenAction, getCareStatus, interactWithDecor, getPetFeedback, petBuddy, restoreTamagotchiState, type CareScreen } from "@/lib/tamagotchi";

import styles from "./TamagotchiDevice.module.css";

const stats = [
  { label: "포만감", key: "food", tone: "food" },
  { label: "애정", key: "affection", tone: "love" },
  { label: "기운", key: "energy", tone: "rest" },
] as const;

function MenuIcon({ name }: { name: "home" | "feed" | "play" | "rest" | "bath" | "decorate" | "shop" }) {
  const paths = {
    home: <><path d="M3 10 12 3l9 7"/><path d="M5 9v11h14V9M10 20v-6h4v6"/></>,
    feed: <><path d="M3 12h18c-.5 5-3 7-9 7s-8.5-2-9-7ZM7 21h10"/><path d="M9 8c-1-1-1-2 0-3m5 3c-1-1-1-2 0-3"/></>,
    play: <><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/></>,
    rest: <><path d="M19 16A8 8 0 0 1 9 5a8 8 0 1 0 10 11Z"/><path d="M17 4v4m-2-2h4"/></>,
    bath: <><path d="M3 13h18c0 4-2 6-5 6H8c-3 0-5-2-5-6ZM6 13V7a2 2 0 0 1 4 0"/><path d="M7 21v-2m10 2v-2M14 7h.01M18 9h.01"/></>,
    decorate: <><path d="M12 3 14 9l6 1-4.5 4 1 6-4.5-3-4.5 3 1-6L4 10l6-1 2-6Z"/></>,
    shop: <><path d="M4 10h16v10H4zM3 10l2-6h14l2 6M3 10c0 3 3 3 4 1 1 2 4 2 5 0 1 2 4 2 5 0 1 2 4 2 4-1M10 20v-6h4v6"/></>,
  };
  return <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function TamagotchiDevice() {
  const [character, setCharacter] = useState<Character>("seal");
  const [choosing, setChoosing] = useState(false);
  const chooserRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (choosing) chooserRef.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus(); }, [choosing]);
  const [state, setState] = useState(INITIAL_TAMAGOTCHI_STATE);
  const [lastAction, setLastAction] = useState<"pet" | "feed" | "play" | "rest" | "decor">("pet");
  const [level, setLevel] = useState(1);
  const [cleanliness, setCleanliness] = useState(100);
  const [ready, setReady] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [view, setView] = useState<"home" | CareScreen>("home");
  const [viewFeedback, setViewFeedback] = useState("");
  const [showDecorHint, setShowDecorHint] = useState(true);
  const [resting, setResting] = useState(false);
  const [actionPose, setActionPose] = useState<"feed" | "play" | null>(null);
  const [poseSequence, setPoseSequence] = useState(0);
  const [petMessage, setPetMessage] = useState("");
  const [petSequence, setPetSequence] = useState(0);
  const [careMessage, setCareMessage] = useState("");
  const [careSequence, setCareSequence] = useState(0);
  useEffect(() => {
    if (!resting) return;
    const timer = setTimeout(() => setResting(false), 2200);
    return () => clearTimeout(timer);
  }, [resting]);
  useEffect(() => {
    if (!actionPose) return;
    const timer = setTimeout(() => setActionPose(null), 1400);
    return () => clearTimeout(timer);
  }, [actionPose, poseSequence]);
  const [feedMessage, setFeedMessage] = useState("");
  const [feedSequence, setFeedSequence] = useState(0);
  const [storageWarning, setStorageWarning] = useState("");
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        setLevel(levelForCare(readCareCount(localStorage.getItem(PROGRESS_KEY), readGrowth(localStorage.getItem(GROWTH_KEY)).length)));
        setCleanliness(readCleanliness(localStorage.getItem(CLEAN_KEY)));
        const saved = localStorage.getItem("dear-buddy.tamagotchi.v1");
        const existingCharacter = readCharacter(localStorage.getItem(CHARACTER_KEY));
        if (existingCharacter) setCharacter(existingCharacter);
        else if (saved) { setCharacter("seal"); localStorage.setItem(CHARACTER_KEY, JSON.stringify({ character: "seal" })); }
        else { setCharacter(characters[Math.floor(Math.random() * characters.length)]); setChoosing(true); }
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
    if (!ready || choosing) return;
    try {
      localStorage.setItem("dear-buddy.tamagotchi.v1", JSON.stringify({ food: state.food, affection: state.affection, energy: state.energy, lastUpdated }));
    } catch {
      Promise.resolve().then(() => setStorageWarning("버디 상태를 저장하지 못했어요."));
    }
  }, [state.food, state.affection, state.energy, lastUpdated, ready, choosing]);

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
    setDrawerOpen(nextView === "home");
  };

  const handleScreenAction = (action: CareScreen) => {
    setView("home");
    setMenuOpen(false);
    const result = applyCareScreenAction(state, action);
    if (result.state !== state && (action === "feed" || action === "play")) { setActionPose(action); setPoseSequence((sequence) => sequence + 1); } else { setActionPose(null); }
    if (result.state !== state) { recordGrowth(action); try { setLevel(levelForCare(readCareCount(localStorage.getItem(PROGRESS_KEY)))); } catch {} if (action === "play") { const next = afterPlay(cleanliness); setCleanliness(next); try { localStorage.setItem(CLEAN_KEY, String(next)); } catch { setStorageWarning("청결 상태를 저장하지 못했어요."); } } }
    setState(result.state);
    setLastAction(action);
    setViewFeedback(result.message);
    if (action === "feed") {
      setFeedMessage(result.message);
      setFeedSequence((sequence) => sequence + 1);
    } else {
      setCareMessage(result.message);
      setCareSequence((sequence) => sequence + 1);
      if (action === "rest" && state.energy < 100) setResting(true);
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

  const need = getNeed(state.food, state.energy, cleanliness);
  return (
    <main className={styles.page}>
      {choosing && <div className={styles.chooserBackdrop}><section ref={chooserRef} className={styles.chooser} role="dialog" aria-modal="true" aria-label="첫 친구 선택" onKeyDown={(event) => { if (event.key !== "Tab") return; const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")); const first = buttons[0], last = buttons[buttons.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }}><h1>함께할 친구를 만나보세요</h1><p>마음에 드는 친구를 골라주세요</p><div className={styles.characterChoices}>{characters.map((choice) => <button key={choice} type="button" aria-pressed={character === choice} onClick={() => setCharacter(choice)}><span className={`${styles.choiceImage} ${styles[`choice_${choice}`]}`} /><span>{characterNames[choice]}</span></button>)}</div><button type="button" onClick={() => { try { localStorage.setItem(CHARACTER_KEY, JSON.stringify({ character })); setChoosing(false); requestAnimationFrame(() => menuButtonRef.current?.focus()); } catch { setStorageWarning("친구 선택을 저장하지 못했어요."); } }}>이 친구와 시작하기</button>{storageWarning ? <p role="alert">{storageWarning}</p> : null}</section></div>}
      <section aria-label="디어 버디 다마고치" className={styles.device} inert={choosing}>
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
            {view === "home" ? <span>Lv.{String(level).padStart(2,"0")}</span> : <button className={styles.backHome} type="button" onClick={() => selectView("home")}>홈</button>}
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
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0 || petSequence > 0
              ? lastAction === "feed" ? `${feedMessage} 포만감 ${state.food}` : lastAction === "pet" ? petMessage : lastAction === "decor" ? careMessage : `${careMessage} 기운 ${state.energy}`
              : ""}
          </span>

          {view === "home" ? (
          <div className={styles.roomCanvas}><div className={`${styles.stage} ${styles.sharedRoom}`}>
            {ready && need !== "content" && <span className={styles.needBubble} role="status">{need === "hungry" ? "배가 고파요" : need === "sleepy" ? "졸려요" : "씻고 싶어요"}</span>}
            {showDecorHint && need === "content" ? <span className={styles.decorHint}>소품을 눌러보거나 끌어보세요</span> : null}
            <SavedDecor enabled={ready && !resting} onMove={() => setShowDecorHint(false)} onStorageError={() => setStorageWarning("소품 위치를 저장하지 못했어요.")} />
            <RoomDecor alwaysVisible enabled={ready && !resting} onInteract={handleDecor} onMove={() => setShowDecorHint(false)} onStorageError={() => setStorageWarning("소품 위치를 저장하지 못했어요.")} />
            <div className={resting || need === "sleepy" ? `${styles.idleMotion} ${styles.restingMotion}` : actionPose && character !== "seal" ? `${styles.idleMotion} ${styles.poseMotion}` : styles.idleMotion}>
              <div
                aria-label={`${resting || need === "sleepy" ? "잠자는 " : ""}${characterNames[character]} 버디`}
                role="img"
                className={`${resting || need === "sleepy" ? `${styles.pet} ${styles.sleeping}` : (state.reactionId > 0 || petSequence > 0) ? `${styles.pet} ${styles.petReacting}` : styles.pet} ${actionPose && character !== "seal" ? styles.actionPose : ""}`}
                data-character={character}
                data-pose={actionPose ?? undefined}
                key={`pet-${state.reactionId}-${petSequence}`}
              ><BuddyRibbon />{need === "dirty" && <span className={styles.dirtMarks} aria-label="목욕이 필요한 버디" />}</div>
            </div>
            {character === "seal" && lastAction === "feed" && feedSequence > 0 && feedMessage !== "배불러요!" ? (
              <span aria-hidden="true" className={styles.foodTreat} key={`food-${feedSequence}`} />
            ) : null}
            {state.reactionId > 0 || feedSequence > 0 || careSequence > 0 || petSequence > 0 ? (
              <span
                aria-hidden="true"
                className={lastAction === "decor" ? `${styles.reaction} ${styles.decorReaction}` : styles.reaction}
                key={`reaction-${state.reactionId}-${feedSequence}-${careSequence}-${petSequence}`}
              >
                {lastAction === "feed" ? feedMessage : lastAction === "pet" ? petMessage : careMessage}
              </span>
            ) : null}
          </div></div>

          ) : (
            <CareScreenView view={view} feedback={viewFeedback} disabled={!ready || resting} onAction={() => handleScreenAction(view)} reactionKey={feedSequence} />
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
          <nav id="care-drawer" className={styles.careNav} aria-label={menuOpen ? "돌봄 선택" : "돌봄 화면"} hidden={!drawerOpen} onKeyDown={(event) => { if (event.key === "Escape") { if (menuOpen) setMenuOpen(false); else setDrawerOpen(false); } }}>
            {menuOpen ? <>
              <button type="button" onClick={() => handleScreenAction("play")}><MenuIcon name="play" /><span>놀아주기</span></button>
              <button type="button" onClick={() => handleScreenAction("rest")}><MenuIcon name="rest" /><span>재우기</span></button>
              <Link href="/bath"><MenuIcon name="bath" /><span>목욕하기</span></Link>
            </> : <>{([
              ["home", "홈"], ["feed", "밥"], ["play", "놀이"], ["rest", "잠"],
            ] as const).map(([key, label]) => (
              <button key={key} type="button" aria-current={view === key ? "page" : undefined} disabled={resting} onClick={() => key === "home" ? selectView("home") : handleScreenAction(key)}><MenuIcon name={key} /><span>{label}</span></button>
            ))}
            <Link href="/decorate"><MenuIcon name="decorate" /><span>꾸미기</span></Link>
            <Link href="/shop"><MenuIcon name="shop" /><span>상점</span></Link>
            </>}
          </nav>
        </div>

        <button
          ref={menuButtonRef}
          aria-label="메뉴 열기"
          aria-expanded={drawerOpen}
          aria-controls="care-drawer"
          className={`${styles.control} ${styles.menuControl}`}
          disabled={!ready || resting}
          onClick={() => { setMenuOpen(false); setDrawerOpen((open) => !open); }}
          type="button"
        >
          <span aria-hidden="true" className={styles.foodIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 7h14M5 12h14M5 17h14" />
            </svg>
          </span>
        </button>
        <button
          aria-label="버디 쓰다듬기"
          className={`${styles.control} ${styles.loveControl}`}
          disabled={!ready || resting}
          onClick={() => { selectView("home"); setLastAction("pet"); setActionPose(null); setPetMessage(getPetFeedback(state.affection)); setPetSequence((sequence) => sequence + 1); if (state.affection < 99) { recordGrowth("pet"); try { setLevel(levelForCare(readCareCount(localStorage.getItem(PROGRESS_KEY)))); } catch {} } setState(petBuddy); }}
          type="button"
        ></button>
        <button
          aria-label="돌봄 메뉴"
          aria-expanded={menuOpen}
          aria-controls="care-drawer"
          className={`${styles.control} ${styles.moreControl}`}
          disabled={!ready || resting}
          onClick={() => { setView("home"); setDrawerOpen(true); setMenuOpen((open) => !open); }}
          type="button"
        ></button>
      </section>
      {storageWarning && !choosing ? <p role="alert">{storageWarning}</p> : null}
    </main>
  );
}
