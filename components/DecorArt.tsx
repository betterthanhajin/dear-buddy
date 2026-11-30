import type { ItemId } from '@/lib/decor-catalog';
import { CATALOG } from '@/lib/decor-catalog';

export default function DecorArt({ id }: { id: ItemId }) {
  if (id === 'cloud-bed' || id === 'shop-ball') {
    const y = id === 'cloud-bed' ? -512 : 0;
    return <svg viewBox="0 0 512 512" aria-hidden="true"><image href="/tamagotchi/shop-items.png" x={-512} y={y} width={1536} height={1024} /></svg>;
  }
  const item = CATALOG.find(entry => entry.id === id)!;
  const color = item.color;
  const common = { stroke: '#845b4d', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return <svg viewBox="0 0 100 100" aria-hidden="true" {...common}>
    {item.kind === 'wall' && <><rect x="15" y="8" width="70" height="84" rx="4" fill={color}/><path d="M33 10v80M58 10v80M16 32h68M16 61h68" stroke="#eac1b7" strokeWidth="2"/><path d="M48 42h2m-1-1v2M68 72h2m-1-1v2" stroke="#dba29a"/></>}
    {item.kind === 'floor' && <><rect x="10" y="16" width="80" height="68" rx="5" fill={color}/><path d="M10 34h80M10 52h80M10 70h80M35 16v18m30 0v18M36 52v18m28 0v14" stroke="#b98970" strokeWidth="2"/></>}
    {item.kind === 'rug' && (id === 'rug-blue' ? <path d="M50 82C42 73 11 56 11 37 11 19 33 13 50 31 67 13 89 19 89 37c0 19-31 36-39 45Z" fill={color}/> : id === 'rug-star' ? <path d="m50 11 11 24 27 3-20 18 6 27-24-13-24 13 6-27-20-18 27-3Z" fill={color}/> : id === 'rug-flower' ? <path d="M50 20C57 8 72 13 71 27c16-4 23 10 12 20 12 10 5 24-11 22 1 15-15 20-22 9-7 11-23 6-22-9-16 2-23-12-11-22C6 37 13 23 29 27c-1-14 14-19 21-7Z" fill={color}/> : <ellipse cx="50" cy="53" rx="41" ry="29" fill={color}/>)}
    {item.kind === 'bed' && <><path d="M13 82V53C13 28 28 13 50 13s37 15 37 40v29Z" fill={color}/><path d="M26 82V58c0-15 9-25 24-25s24 10 24 25v24Z" fill="#936c60"/><ellipse cx="50" cy="77" rx="23" ry="8" fill="#f6d4b9"/></>}
    {item.kind === 'cabinet' && <><path d="M15 28h70v54H15z" fill={color}/><path d="M11 24h78v10H11zM20 82v8m60-8v8M19 55h62" fill={color}/><path d="M48 44c-5-5-9 1 2 7 11-6 7-12 2-7l-2 2Z" fill="#f4c2bc" strokeWidth="2"/></>}
    {item.kind === 'shelf' && <><path d="M8 69h84v9H8zM18 78v8m64-8v8" fill={color}/><rect x="22" y="43" width="18" height="26" rx="3" fill="#f2d9bb"/><path d="M30 43c-13-10-3-21 1-8 4-13 14-2 2 8" fill="#9ab77c"/><rect x="55" y="40" width="20" height="29" rx="2" fill="#f3d8c6"/><path d="M61 48h8v12h-8z" fill="#e7a8a5"/></>}
    {item.kind === 'aquarium' && <><path d="M28 25h44l-5 9c25 17 18 49-17 49S8 51 33 34Z" fill={color}/><path d="M25 54q25 9 50 0" fill="none" stroke="#e4f4f2"/><path d="M44 59q10-10 18 0-8 10-18 0l-7 5V54Z" fill="#ed9c87" strokeWidth="2"/><path d="M30 22h40v7H30z" fill="#e8e4d2"/></>}
    {item.kind === 'plant' && <><path d="M32 62h36l-5 27H37Z" fill="#d99c97"/><path d="M50 63C28 57 18 37 27 29c13 3 19 15 23 30-6-29 4-45 11-44 9 11 3 29-9 44 9-20 22-24 29-18-2 12-13 20-31 22Z" fill={color}/></>}
    {item.kind === 'lamp' && <><path d="M50 4v24" fill="none"/><path d="M27 61q0-28 23-30 23 2 23 30Z" fill={color}/><path d="M23 61h54v8H23z" fill="#f4c8bb"/><path d="M39 70q11 16 22 0" fill="#f4d887"/></>}
    {item.kind === 'ball' && <><circle cx="50" cy="52" r="35" fill={color}/><path d="M50 17v70M15 52h70" fill="none" stroke="#fff2e9" strokeWidth="8"/><circle cx="50" cy="52" r="10" fill="#fff0df" strokeWidth="2"/></>}
    {item.kind === 'duck' && <><ellipse cx="49" cy="62" rx="30" ry="21" fill={color}/><circle cx="57" cy="37" r="17" fill={color}/><path d="m72 39 13 5-13 5" fill="#e89b75"/><circle cx="62" cy="34" r="2" fill="#503b35" stroke="none"/><path d="M35 58q10 13 22 2" fill="none"/></>}
    {item.kind === 'fish' && <><path d="M15 50q24-30 57-10l16-13v46L72 60Q39 80 15 50Z" fill={color}/><circle cx="31" cy="48" r="3" fill="#503b35" stroke="none"/><path d="M47 36q10 14 0 28" fill="none"/></>}
    {/* Small highlights and stitch marks give the furniture a softer, lived-in finish. */}
    {item.kind === 'rug' && <><path d="M27 48h3m7-9h3m19 0h3m8 9h3M32 63h3m15 6h3m14-6h3" fill="none" stroke="#fff8e8" strokeWidth="2" opacity=".7"/><path d="M29 72q21 11 42 0" fill="none" stroke="#9d756b" strokeWidth="1.5" strokeDasharray="2 4" opacity=".65"/></>}
    {item.kind === 'bed' && <><path d="M19 52q3-29 29-33M22 62v14" fill="none" stroke="#ffe1d6" strokeWidth="3"/><path d="M32 80q18-7 36 0" fill="none" stroke="#d9ad98" strokeWidth="2"/><path d="M36 29h3m10-5h3m9 5h3" stroke="#bc7e7e" strokeWidth="2"/></>}
    {item.kind === 'cabinet' && <><path d="M19 37h62M20 58h60M20 77h60" fill="none" stroke="#e8bfa2" strokeWidth="2"/><path d="M24 40v9m52-9v9M25 64h13m24 0h13" fill="none" stroke="#a9795f" strokeWidth="1.5"/><circle cx="25" cy="29" r="1" fill="#ffe3cc" stroke="none"/><circle cx="75" cy="29" r="1" fill="#ffe3cc" stroke="none"/></>}
    {item.kind === 'shelf' && <><path d="M12 72h75M24 82h5m42 0h5" fill="none" stroke="#edc6aa" strokeWidth="2"/><path d="M26 53h9m-8 5h7M58 43h14v22H58z" fill="none" stroke="#fff0dc" strokeWidth="1.5"/></>}
    {item.kind === 'aquarium' && <><path d="M27 42q-7 12-3 23M70 39q7 11 5 20" fill="none" stroke="#f8fffa" strokeWidth="3" opacity=".85"/><circle cx="58" cy="45" r="2" fill="#fafff5" stroke="none"/><circle cx="63" cy="40" r="1.5" fill="#fafff5" stroke="none"/><circle cx="53" cy="57" r="1" fill="#523f39" stroke="none"/></>}
    {item.kind === 'plant' && <><path d="M37 68h26M40 82h20" fill="none" stroke="#f4c6b5" strokeWidth="2"/><path d="M50 60 32 35M51 59l10-37M53 59l22-15" fill="none" stroke="#c4d4a5" strokeWidth="1.5"/></>}
    {item.kind === 'lamp' && <><path d="M34 56q2-14 13-18M29 64h42" fill="none" stroke="#ffe1d2" strokeWidth="2"/><path d="M48 74v3m-14-1-2 2m34-2 2 2" stroke="#e8b879" strokeWidth="2"/></>}
    {item.kind === 'ball' && <><path d="M26 34q6-9 16-11" fill="none" stroke="#fff8ec" strokeWidth="4"/><circle cx="67" cy="69" r="2" fill="#d88291" stroke="none"/></>}
    {item.kind === 'duck' && <><path d="M30 66q8 8 19 7M48 26q5-5 10-4" fill="none" stroke="#ffe6ad" strokeWidth="3"/><circle cx="55" cy="44" r="3" fill="#e99e8c" stroke="none"/></>}
    {item.kind === 'fish' && <><path d="M33 40q8-5 14-3M56 43v3m0 7v3M64 46v3m0 6v3" fill="none" stroke="#d6ece7" strokeWidth="2"/><path d="M74 47l8-8m-8 16 8 8" fill="none" stroke="#648c9d" strokeWidth="2"/></>}
  </svg>;
}
