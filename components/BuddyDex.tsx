"use client";
import Link from 'next/link';
import BuddyRibbon from '@/components/BuddyRibbon';
import { CHARACTER_KEY, characters, characterNames, readCharacter, type Character } from '@/lib/characters';
import { PROGRESS_KEY, readCareCount, levelForCare } from '@/lib/progress';
import BackupControls from '@/components/BackupControls';
import { GROWTH_KEY, GROWTH_LABELS, readGrowth, type GrowthEntry } from '@/lib/growth-history';
import { useEffect, useState } from 'react';
import { INITIAL_TAMAGOTCHI_STATE } from '@/lib/tamagotchi';
import { readDexStatus } from '@/lib/dex-profile';
import styles from './BuddyDex.module.css';

type Tab = '프로필' | '수집' | '성장기록';
const tabs: Tab[] = ['프로필', '수집', '성장기록'];
const actions = [{label:'홈', kind:'home'}, {label:'밥주기', kind:'feed'}, {label:'놀아주기', kind:'play'}, {label:'잠자기', kind:'rest'}] as const;

export default function BuddyDex() {
  const [character, setCharacter] = useState<Character>('seal');
  const [selectionMessage, setSelectionMessage] = useState('');
  const chooseCharacter = (choice: Character) => { try { localStorage.setItem(CHARACTER_KEY, JSON.stringify({ character: choice })); setCharacter(choice); setSelectionMessage(`${characterNames[choice]} 친구와 함께해요! 홈에서 만날 수 있어요.`); } catch { setSelectionMessage('친구 선택을 저장하지 못했어요. 다시 시도해 주세요.'); } };
  const [tab, setTab] = useState<Tab>('프로필');
  const [status, setStatus] = useState(INITIAL_TAMAGOTCHI_STATE);
  const [history, setHistory] = useState<GrowthEntry[]>([]);
  const [level, setLevel] = useState(1);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { let active = true; Promise.resolve().then(() => { if (!active) return; try { setCharacter(readCharacter(localStorage.getItem(CHARACTER_KEY)) ?? 'seal'); setStatus(readDexStatus(localStorage.getItem('dear-buddy.tamagotchi.v1'), Date.now())); setHistory(readGrowth(localStorage.getItem(GROWTH_KEY))); setLevel(levelForCare(readCareCount(localStorage.getItem(PROGRESS_KEY), readGrowth(localStorage.getItem(GROWTH_KEY)).length))); } catch { /* Use the default status when storage is unavailable. */ } setLoaded(true); }); return () => { active = false; }; }, []);
  return <main className={styles.page}>
    <header className={styles.header}><Link href="/" className={styles.back} aria-label="홈으로 돌아가기">←</Link><h1><span>✿</span> 도감 <span>✿</span></h1><div className={styles.heart} aria-label={`애정 ${status.affection}`}>♥ {loaded ? status.affection : '—'}</div></header>
    <nav className={styles.tabs} aria-label="도감 메뉴">{tabs.map((label, index) => <button type="button" key={label} aria-current={tab === label ? 'page' : undefined} onClick={() => setTab(label)}><span aria-hidden="true">{['◉','▣','▤'][index]}</span> {label}</button>)}</nav>
    {tab === '프로필' && <div className={styles.content}>
      <section className={styles.profile} aria-label="버디 프로필">
        <div className={styles.monitor}><div className={styles.monitorInner}><div className={styles.screenTop}><span>Lv.{String(level).padStart(2,"0")}</span><span>♥ {loaded ? status.affection : '—'}</span></div><div className={`${styles.buddy} ${styles[`character_${character}`]}`} role="img" aria-label={`${characterNames[character]} 버디`}><BuddyRibbon /></div><div className={styles.screenBottom}><span>●</span><i/><span>♥</span><i/><span>☾</span><i/></div></div></div>
        <div className={styles.details}><h2>우리 버디</h2><p className={styles.description}>매일 함께하는 소중한 친구</p><dl><div><dt>종류</dt><dd>아기 {characterNames[character]}</dd></div><div><dt>만난 곳</dt><dd>우리의 작은 방</dd></div></dl>
          <div className={styles.statuses}>{([{label:'애정', icon:'♥', value:status.affection, tone:'pink'}, {label:'포만감',icon:'●',value:status.food,tone:'yellow'}, {label:'기운',icon:'☾',value:status.energy,tone:'blue'}] as const).map(({label,icon,value,tone}) => <div className={`${styles.status} ${styles[tone]}`} key={label}><div><span><b aria-hidden="true">{icon}</b> {label}</span><span>{loaded ? value : '—'} / 100</span></div><div className={styles.track} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={loaded ? value : undefined}><i style={{width:`${loaded ? value : 0}%`}}/></div></div>)}</div>
        </div>
      </section>
      <section className={styles.card}><h2><span>✿</span> 함께하는 하루 <span>✿</span></h2><div className={styles.actionRow}>{actions.map((action,index) => <div className={styles.actionWrap} key={action.kind}><div className={styles.action}><div className={`${styles.actionArt} ${styles[action.kind]} ${styles[`actionCharacter_${character}`]}`}/><span>{action.label}</span></div>{index < actions.length - 1 && <span className={styles.arrow} aria-hidden="true">›</span>}</div>)}</div></section>
      <div className={styles.grid}><section className={styles.card}><h2><span>✿</span> 도감 정보</h2><dl className={styles.info}><div><dt>이름</dt><dd>우리 버디</dd></div><div><dt>사는 곳</dt><dd>우리의 작은 방</dd></div><div><dt>함께할 수 있는 일</dt><dd>밥·놀이·휴식</dd></div></dl></section><section className={styles.card}><h2><span>✿</span> 함께하는 활동</h2><div className={styles.favorites}><div><span>♥</span>쓰다듬기</div><div><span>●</span>밥 먹기</div><div><span>✿</span>함께 놀기</div></div></section></div>
      <Collection character={character} onSelect={chooseCharacter} loaded={loaded} />
    </div>}
    {tab === '수집' && <div className={styles.content}><Collection character={character} onSelect={chooseCharacter} loaded={loaded} /><section className={styles.card}><h2><span>✿</span> 버디를 만나보세요</h2><p className={styles.empty}>원하는 친구를 골라 함께해요.<br/>돌봄 상태와 성장 기록은 함께 유지돼요.</p></section></div>}
    {tab === '성장기록' && <div className={styles.content}><section className={styles.card}><h2><span>✿</span> 성장기록</h2>{history.length ? <ol className={styles.history}>{[...history].reverse().map((entry, index) => <li key={`${entry.at}-${index}`}><span>{GROWTH_LABELS[entry.action]}</span><time dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleString("ko-KR")}</time></li>)}</ol> : <><div className={styles.emptyArt}>✿</div><p className={styles.empty}>아직 기록된 성장 이야기가 없어요.<br/>앞으로 함께하는 돌봄이 여기에 기록돼요.</p></>}</section></div>}
    <p className={styles.selectionMessage} role="status">{selectionMessage}</p>
    <BackupControls />
    <nav className={styles.bottomNav} aria-label="화면 이동"><Link href="/">⌂ <span>홈</span></Link><Link href="/decorate">▧ <span>꾸미기</span></Link><Link href="/shop">▣ <span>상점</span></Link><span aria-current="page">✿ <span>도감</span></span></nav>
  </main>;
}
function Collection({ character, onSelect, loaded }: { character: Character; onSelect: (choice: Character) => void; loaded: boolean }) { return <section className={styles.card}><div className={styles.cardTitle}><h2><span>✿</span> 함께할 친구 선택</h2><span>3마리</span></div><div className={styles.collection}>{characters.map(choice => <button type="button" key={choice} disabled={!loaded} aria-pressed={character === choice} onClick={() => onSelect(choice)} className={`${styles.tile} ${character === choice ? styles.activeTile : ''}`}><span className={`${styles.tileBuddy} ${styles[`character_${choice}`]}`} aria-hidden="true" /><span>{characterNames[choice]}</span><small>{character === choice ? '함께하는 중' : '선택하기'}</small></button>)}</div><p className={styles.characterHint}>친구를 바꿔도 돌봄 상태와 성장 기록은 유지돼요.</p></section>; }
