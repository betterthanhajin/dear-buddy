"use client";
import { useRef, useState } from 'react';
import { BACKUP_KEYS, parseBackup } from '@/lib/backup';
import styles from './BuddyDex.module.css';
export default function BackupControls() {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  function download() { try { const values: Record<string,string> = {}; for (const key of BACKUP_KEYS) { const value = localStorage.getItem(key); if (value !== null) values[key] = value; } if (!Object.keys(values).length) { setMessage('저장된 데이터가 아직 없어요.'); return; } const url = URL.createObjectURL(new Blob([JSON.stringify({version:1,values})],{type:'application/json'})); const a = document.createElement('a'); a.href=url; a.download='dear-buddy-backup.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); setMessage('백업 파일을 저장했어요.'); } catch { setMessage('백업 파일을 만들지 못했어요.'); } }
  async function restore(file: File | undefined) { if (!file) return; try { if (file.size > 2_000_000) throw new Error('파일이 너무 커요.'); const values=parseBackup(await file.text()); if (!window.confirm('이 기기에 저장된 버디와 아이템을 백업 내용으로 바꿀까요?')) return; const old = BACKUP_KEYS.map(key=>[key,localStorage.getItem(key)] as const); try { for (const key of BACKUP_KEYS) { if (key in values) localStorage.setItem(key, values[key]); else localStorage.removeItem(key); } } catch { for (const [key,value] of old) { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key,value); } throw new Error('복원하지 못했어요.'); } window.location.reload(); } catch (error) { setMessage(error instanceof Error ? error.message : '복원하지 못했어요.'); } finally { if (input.current) input.current.value=''; } }
  return <section className={styles.backup}><h2>버디 데이터</h2><p>이 기기의 기록과 아이템을 파일로 옮길 수 있어요.</p><div><button type="button" onClick={download}>백업 저장</button><button type="button" onClick={()=>input.current?.click()}>백업 복원</button><input ref={input} type="file" accept="application/json,.json" hidden onChange={e=>void restore(e.target.files?.[0])}/></div><span role="status">{message}</span></section>;
}
