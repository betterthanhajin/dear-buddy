"use client";
import { useEffect, useState } from 'react';
import { SHOP_KEY, restoreShop } from '@/lib/shop';
import styles from './BuddyRibbon.module.css';

export default function BuddyRibbon() {
  const [equipped, setEquipped] = useState(false);
  useEffect(() => {
    let active = true;
    function read() { try { if (active) setEquipped(restoreShop(localStorage.getItem(SHOP_KEY)).ribbonEquipped); } catch { if (active) setEquipped(false); } }
    Promise.resolve().then(read);
    window.addEventListener('storage', read);
    window.addEventListener('pageshow', read);
    return () => { active = false; window.removeEventListener('storage', read); window.removeEventListener('pageshow', read); };
  }, []);
  return equipped ? <span className={styles.ribbon} aria-label="나비 리본 착용 중" role="img" /> : null;
}
