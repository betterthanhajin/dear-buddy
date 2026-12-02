"use client";
import Link from 'next/link';
import { CHARACTER_KEY, characterNames, readCharacter, type Character } from '@/lib/characters';
import { recordGrowth } from '@/lib/growth-history';
import { writeStorageTransaction } from '@/lib/storage-transaction';
import { useEffect, useState } from 'react';
import { readDexStatus } from '@/lib/dex-profile';
import { SHOP_ITEMS, SHOP_KEY, buyItem, claimGift, localDay, restoreShop, consumeSnack, setRibbonEquipped, type ShopId, type ShopState } from '@/lib/shop';
import styles from './BuddyShop.module.css';

const categories = ['전체', '식품', '장난감', '생활', '꾸미기', '액세서리'] as const;
export default function BuddyShop() {
  const [character, setCharacter] = useState<Character>('seal');
  const [shop, setShop] = useState<ShopState>(() => restoreShop(null));
  const [heart, setHeart] = useState<number | null>(null);
  const [category, setCategory] = useState<string>('전체');
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState('버디에게 필요한 아이템을 골라보세요.');
  const today = localDay(new Date());
  useEffect(() => { let active = true; Promise.resolve().then(() => { if (!active) return; try { setCharacter(readCharacter(localStorage.getItem(CHARACTER_KEY)) ?? 'seal'); setShop(restoreShop(localStorage.getItem(SHOP_KEY))); setHeart(readDexStatus(localStorage.getItem('dear-buddy.tamagotchi.v1'), Date.now()).affection); } catch { setMessage('저장된 상점 정보를 불러오지 못했어요.'); } setLoaded(true); }); return () => { active = false; }; }, []);
  function save(next: ShopState) { try { localStorage.setItem(SHOP_KEY, JSON.stringify(next)); setShop(next); return true; } catch { setMessage('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.'); return false; } }
  function purchase(id: ShopId) { const result = buyItem(shop, id); if (result.state === shop || save(result.state)) setMessage(result.message); }
  function toggleRibbon() { const equipped = !shop.ribbonEquipped; if (save(setRibbonEquipped(shop, equipped))) setMessage(equipped ? '버디에게 리본을 착용했어요.' : '리본을 잠시 벗었어요.'); }
  function gift() { const result = claimGift(shop, localDay(new Date())); if (result.state === shop || save(result.state)) setMessage(result.message); }
  function feed() {
    try {
      const key = 'dear-buddy.tamagotchi.v1'; const now = Date.now();
      const current = readDexStatus(localStorage.getItem(key), now);
      const result = consumeSnack(shop, current.food);
      if (result.state === shop) { setMessage(result.message); return; }
      writeStorageTransaction(localStorage, [[key, JSON.stringify({food:result.food, affection:current.affection, energy:current.energy, lastUpdated:now})], [SHOP_KEY, JSON.stringify(result.state)]]);
      setShop(result.state); recordGrowth('feed'); setMessage(result.message);
    } catch { setMessage('간식을 사용하지 못했어요.'); }
  }
  return <main className={styles.page}>
    <header className={styles.top}><Link href="/" className={styles.back} aria-label="홈으로 돌아가기">←</Link><div className={styles.topRight}><span className={styles.heart}>♥ {heart ?? '—'}</span><span className={styles.coins}><b>●</b> {loaded ? shop.coins.toLocaleString() : '—'}</span></div></header>
    <section className={styles.hero}><div className={`${styles.buddy} ${styles[`character_${character}`]}`} role="img" aria-label={`${characterNames[character]} 버디`}/><div className={styles.heroText}><h1>상점</h1><p>우리 버디에게 필요한<br/>아이템을 만나보세요!</p></div><div className={styles.recommend}><span>오늘의 추천</span><div className={`${styles.icon} ${styles['fish-snack']}`} aria-hidden="true"/><small>생선 간식</small></div></section>
    <nav className={styles.categories} aria-label="상점 카테고리">{categories.map((name,index) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}><span aria-hidden="true">{['▣','♨','◉','▤','✿','♡'][index]}</span> {name}</button>)}</nav>
    <div className={styles.live} role="status" aria-live="polite">{message}</div>
    <section className={styles.grid} aria-label="아이템 목록">{SHOP_ITEMS.filter(item => category === '전체' || category === item.category).map(item => {
      const count = shop.owned[item.id] ?? 0; const owned = item.id !== 'fish-snack' && item.id !== 'soap' && count > 0;
      return <article className={styles.card} key={item.id}><h2>{item.label}</h2><div className={`${styles.icon} ${styles[item.id]}`} role="img" aria-label={item.label}/>{(item.id === 'fish-snack' || item.id === 'soap') && count > 0 && <span className={styles.quantity}>보유 {count}개</span>}<p>{item.description}</p><div className={styles.purchase}><div className={styles.price}><b>●</b> {item.price}</div><button type="button" disabled={!loaded || !item.available || owned || shop.coins < item.price} onClick={() => purchase(item.id)}>{!item.available ? '준비 중' : owned ? '보유 중' : '▤ 구매'}</button></div>{item.id === 'fish-snack' && count > 0 && <button type="button" className={styles.use} onClick={feed}>간식 주기</button>}{item.id === 'soap' && count > 0 && <Link className={styles.use} href="/bath">목욕하러 가기</Link>}{item.id === 'ribbon' && owned && <button type="button" className={styles.use} aria-pressed={shop.ribbonEquipped} onClick={toggleRibbon}>{shop.ribbonEquipped ? '리본 벗기' : '리본 착용하기'}</button>}{owned && item.id !== 'ribbon' && <Link className={styles.use} href="/decorate">꾸미기에서 사용</Link>}</article>;
    })}</section>
    <section className={styles.gift}><div className={styles.giftIcon} aria-hidden="true">▣</div><div><h2>매일 무료 선물</h2><p>하루에 한 번 생선 간식을 받아요!</p></div><button type="button" disabled={!loaded || shop.lastGift === today} onClick={gift}>{shop.lastGift === today ? '오늘 받았어요' : '무료 받기'}</button></section>
    <nav className={styles.bottom} aria-label="화면 이동"><Link href="/">⌂ <span>홈</span></Link><span aria-current="page">▣ <span>상점</span></span><Link href="/decorate">✿ <span>꾸미기</span></Link><Link href="/dex">▤ <span>도감</span></Link></nav>
  </main>;
}
