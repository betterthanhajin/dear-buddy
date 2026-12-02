"use client";
import Link from 'next/link';
import { CHARACTER_KEY, characterNames, readCharacter, type Character } from '@/lib/characters';
import { useEffect, useState } from 'react';
import RoomDecor from '@/components/RoomDecor';
import BuddyRibbon from '@/components/BuddyRibbon';
import DecorArt from '@/components/DecorArt';
import DecorRoomItems from '@/components/DecorRoomItems';
import { SHOP_KEY, restoreShop, type ShopState } from '@/lib/shop';
import { CATALOG, ROOM_KEY, addItem, removeItem, restoreRoom, type ItemId, type RoomState } from '@/lib/decor-catalog';
import styles from './DecorEditor.module.css';
import device from './TamagotchiDevice.module.css';

const categories = ['전체', '벽지', '바닥', '러그', '가구', '장식', '조명', '장난감'] as const;
export default function DecorEditor() {
  const [room, setRoom] = useState<RoomState>({items: []});
  const [character, setCharacter] = useState<Character>('seal');
  const [shop, setShop] = useState<ShopState>(() => restoreShop(null));
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [category, setCategory] = useState<string>('전체');
  const [message, setMessage] = useState('아이템을 눌러 배치하고, 방 안에서 끌어 옮겨보세요.');
  useEffect(() => { let active = true; Promise.resolve().then(() => { if (!active) return; try { setCharacter(readCharacter(localStorage.getItem(CHARACTER_KEY)) ?? 'seal'); setRoom(restoreRoom(localStorage.getItem(ROOM_KEY))); setShop(restoreShop(localStorage.getItem(SHOP_KEY))); } catch { setMessage('저장된 방을 불러오지 못했어요.'); } setLoaded(true); }); return () => { active = false; }; }, []);
  useEffect(() => { if (!loaded) return; try { localStorage.setItem(ROOM_KEY, JSON.stringify(room)); } catch { Promise.resolve().then(() => setMessage('방을 저장하지 못했어요.')); } }, [room, loaded]);
  const chosen = CATALOG.find(item => item.id === selected);
  const visible = CATALOG.filter(item => (!('shopItem' in item) || !!shop.owned[item.shopItem as keyof typeof shop.owned]) && (category === '전체' || item.category === category));
  function choose(id: ItemId) { const item = CATALOG.find(entry => entry.id === id)!; setSelected(id); setRoom(previous => addItem(previous, id)); setMessage(['wall','floor'].includes(item.kind) ? `${item.label}를 적용했어요.` : `${item.label}를 방에서 끌어 옮겨보세요.`); }
  return <main className={styles.page}>
    <header className={styles.header}><Link href="/" className={styles.back} aria-label="홈으로 돌아가기">←</Link><h1><span>✣</span> 꾸미기 <span>✣</span></h1><span /></header>
    <p className={styles.intro}>가구와 소품을 배치해서 방을 꾸며보세요!</p>
    <section className={styles.device} aria-label="방 미리보기"><div className={styles.bezel}><div className={`${device.stage} ${styles.room}`}>
      <RoomDecor alwaysVisible enabled onInteract={() => setMessage('기존 소품도 방 안에서 끌어 옮길 수 있어요.')} onMove={() => setMessage('소품을 놓으면 위치가 저장돼요.')} onStorageError={() => setMessage('소품 위치를 저장하지 못했어요.')} />
      <DecorRoomItems room={room} setRoom={setRoom} selected={selected} onSelect={setSelected} editable />
      <div className={`${styles.buddy} ${styles[`character_${character}`]}`} role="img" aria-label={`방에 있는 ${characterNames[character]} 버디`}><BuddyRibbon /></div>
    </div></div></section>
    <section className={styles.catalog} aria-label="꾸미기 아이템"><div className={styles.categories} aria-label="아이템 종류">{categories.map(name => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div>
      <div className={styles.itemPanel}><h2>{category === '전체' ? '꾸미기 아이템' : category}</h2><div className={styles.items}>{visible.map(item => <button type="button" key={item.id} aria-label={item.label} aria-pressed={selected === item.id} onClick={() => choose(item.id)}><span className={styles.art}><DecorArt id={item.id} /></span><span className={styles.itemName}>{item.label}</span>{room.items.some(entry => entry.id === item.id) && <span className={styles.check} aria-hidden="true">✓</span>}</button>)}</div>
        <div className={styles.itemDetail}><span>{chosen?.label ?? '아이템을 골라보세요'}</span><span className={styles.placed}>{chosen && room.items.some(item => item.id === chosen.id) ? '배치 중' : '선택'}</span></div>
      </div></section>
    <section className={styles.placedPanel} aria-labelledby="placed-heading"><h2 id="placed-heading">현재 배치된 아이템</h2><div className={styles.placedItems}>{room.items.map(({id}) => { const item = CATALOG.find(entry => entry.id === id)!; return <div className={styles.placedEntry} key={id}><button type="button" aria-label={`${item.label} 선택`} onClick={() => setSelected(id)}><DecorArt id={id}/></button><button type="button" className={styles.remove} aria-label={`${item.label} 치우기`} onClick={() => { setRoom(previous => removeItem(previous,id)); if (selected === id) setSelected(null); setMessage(`${item.label}를 치웠어요.`); }}>×</button></div>; })}{room.items.length === 0 && <span className={styles.empty}>아직 배치한 아이템이 없어요.</span>}</div><p role="status">{message}</p></section>
    <nav className={styles.nav} aria-label="화면 이동"><Link href="/">⌂ <span>홈</span></Link><span aria-current="page">✿ <span>꾸미기</span></span><Link href="/dex">▤ <span>도감</span></Link><Link href="/shop">▣ <span>상점</span></Link></nav>
  </main>;
}
