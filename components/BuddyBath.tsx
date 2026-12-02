"use client";
import Link from 'next/link';
import { CHARACTER_KEY, characterNames, readCharacter, type Character } from '@/lib/characters';
import BuddyRibbon from '@/components/BuddyRibbon';
import { recordGrowth } from '@/lib/growth-history';
import { useEffect, useState } from 'react';
import { CLEAN_KEY } from '@/lib/buddy-needs';
import { batheBuddy } from '@/lib/bath';
import { readDexStatus } from '@/lib/dex-profile';
import { SHOP_KEY, restoreShop, type ShopState } from '@/lib/shop';
import { INITIAL_TAMAGOTCHI_STATE, type TamagotchiState } from '@/lib/tamagotchi';
import styles from './BuddyBath.module.css';

const CARE_KEY = 'dear-buddy.tamagotchi.v1';
export default function BuddyBath() {
  const [character, setCharacter] = useState<Character>('seal');
  const [shop, setShop] = useState<ShopState>(() => restoreShop(null));
  const [buddy, setBuddy] = useState<TamagotchiState>(INITIAL_TAMAGOTCHI_STATE);
  const [ready, setReady] = useState(false);
  const [washing, setWashing] = useState(false);
  const [message, setMessage] = useState('비누로 버디를 뽀송하게 씻겨주세요.');
  useEffect(() => { let active = true; Promise.resolve().then(() => { if (!active) return; try { setCharacter(readCharacter(localStorage.getItem(CHARACTER_KEY)) ?? 'seal'); setShop(restoreShop(localStorage.getItem(SHOP_KEY))); setBuddy(readDexStatus(localStorage.getItem(CARE_KEY), Date.now())); } catch { setMessage('저장된 정보를 불러오지 못했어요.'); } setReady(true); }); return () => { active = false; }; }, []);
  useEffect(() => { if (!washing) return; const timer = setTimeout(() => setWashing(false), 2400); return () => clearTimeout(timer); }, [washing]);
  function wash() {
    if (!ready || washing) return;
    try {
      const oldCare = localStorage.getItem(CARE_KEY);
      const oldShop = localStorage.getItem(SHOP_KEY);
      const now = Date.now();
      const result = batheBuddy(restoreShop(oldShop), readDexStatus(oldCare, now));
      if (!result.ok) { setShop(result.shop); setMessage(result.message); return; }
      try {
        localStorage.setItem(CARE_KEY, JSON.stringify({ food: result.buddy.food, affection: result.buddy.affection, energy: result.buddy.energy, lastUpdated: now }));
        localStorage.setItem(SHOP_KEY, JSON.stringify(result.shop));
      } catch {
        if (oldCare === null) localStorage.removeItem(CARE_KEY); else localStorage.setItem(CARE_KEY, oldCare);
        throw new Error('storage failed');
      }
      try { localStorage.setItem(CLEAN_KEY, '100'); } catch { setMessage('청결 상태를 저장하지 못했어요.'); }
      recordGrowth('bath');
      setBuddy(result.buddy); setShop(result.shop); setMessage(result.message); setWashing(true);
    } catch { setMessage('목욕 정보를 저장하지 못했어요. 다시 시도해 주세요.'); }
  }
  const soap = shop.owned.soap ?? 0;
  return <main className={styles.page}>
    <header className={styles.header}><Link href="/" className={styles.back} aria-label="홈으로 돌아가기">←</Link><h1><span>✿</span> 목욕하기 <span>✿</span></h1><span className={styles.heart}>♥ {ready ? buddy.affection : '—'}</span></header>
    <p className={styles.intro}>따뜻한 물로 버디를 깨끗하게 씻겨주세요!</p>
    <section className={styles.device} aria-label="목욕 화면"><div className={styles.bezel}><div className={styles.scene}>
      <span className={`${styles.bubble} ${styles.bubble1}`} /><span className={`${styles.bubble} ${styles.bubble2}`} /><span className={`${styles.bubble} ${styles.bubble3}`} /><span className={`${styles.bubble} ${styles.bubble4}`} />
      <div className={`${styles.buddy} ${styles[`character_${character}`]} ${washing ? styles.washing : ''}`} role="img" aria-label={washing ? `목욕하며 기뻐하는 ${characterNames[character]} 버디` : `목욕을 기다리는 ${characterNames[character]} 버디`}><BuddyRibbon /></div>
      <div className={styles.tub}><div className={styles.water}/><span>♥</span></div>
      {washing && <div className={styles.sparkle} aria-hidden="true">✦ ✧ ✦</div>}
    </div></div></section>
    <section className={styles.panel}><div className={styles.soapArt} role="img" aria-label="뽀송 비누"/><div className={styles.soapInfo}><h2>뽀송 비누</h2><p>보유 {ready ? soap : '—'}개</p></div><Link href="/shop" className={styles.shopLink}>상점 가기</Link></section>
    <p className={styles.message} role="status" aria-live="polite">{message}</p>
    {soap > 0 ? <button type="button" className={styles.action} onClick={wash} disabled={!ready || washing}>{washing ? '뽀송뽀송 씻는 중' : '비누로 목욕하기'}</button> : <Link href="/shop" className={styles.action}>상점에서 비누 준비하기</Link>}
    <p className={styles.help}>목욕할 때마다 비누 1개를 사용해요.</p>
    <nav className={styles.nav} aria-label="화면 이동"><Link href="/">⌂ 홈</Link><Link href="/shop">▣ 상점</Link><Link href="/decorate">✿ 꾸미기</Link></nav>
  </main>;
}
