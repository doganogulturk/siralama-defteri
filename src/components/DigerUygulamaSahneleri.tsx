/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import type { DigerUygulamaId } from '@/lib/diger-uygulamalar';
import type { Dil, Mesajlar } from '@/lib/i18n';

/*
 * "Diğer uygulamalarım"daki sahneler: her uygulamanın kendi ekranından, kendi renkleriyle küçük bir an. Süs: ekran
 * okuyucudan gizli, dokununca bir şey yapmaz. Görünüşleri globals.css'te (`.diger-…`).
 */
type SahneOzellikleri = { dil: Dil; m: Mesajlar['digerUygulamalar']['sahne'] };

/** Harita Avcısı: Türkçede Konya, öbür dillerde Teksas (haritalar Natural Earth ve US Census, kamu malı). */
function HaritaSahnesi({ dil, m }: SahneOzellikleri) {
  return (
    <div className="diger-harita">
      {dil === 'tr'
        ? <img src="/uygulamalar/harita-tr.svg" alt="" style={{ objectPosition: '50% 55%' }} />
        : <img src="/uygulamalar/harita-us.svg" alt="" style={{ objectPosition: '50% 100%' }} />}
      <span>{m.harita}</span>
    </div>
  );
}

/** Sence: tahmin sorusu ve kaydırıcı. Yalnızca Türkçede göründüğü için sorusu sözlükte değil burada. */
function SenceSahnesi() {
  return (
    <div className="diger-sence">
      <div>
        <p>Van Gölü’nün yüzölçümü kaç km²?</p>
        <i />
      </div>
    </div>
  );
}

const KUYULAR = [
  { tas: 4, renk: '#efe2c4' },
  { tas: 4, renk: '#6d8fcc' },
  { tas: 4, renk: '#6fb39c' },
  { tas: 1, renk: '#c65460' },
  { tas: 5, renk: '#d9875a', sirada: true },
  { tas: 3, renk: '#efe2c4' },
];
const HAZINE = 7;

/** Mangala: tahtanın alt sırası, sıradaki hamle yeşil çerçeveli; en sağda hazine. */
function MangalaSahnesi() {
  return (
    <div className="diger-mangala">
      {KUYULAR.map((k, i) => (
        <div key={i}>
          <div className={`diger-kuyu${k.sirada ? ' sirada' : ''}`} style={{ '--tas': k.renk } as CSSProperties}>
            <div>{Array.from({ length: k.tas }, (_, t) => <i key={t} />)}</div>
          </div>
          {k.tas}
        </div>
      ))}
      <div>
        <div className="diger-kuyu hazine">
          <div>{Array.from({ length: HAZINE }, (_, t) => <i key={t} />)}</div>
        </div>
        {HAZINE}
      </div>
    </div>
  );
}

/** Gün, hafta, ay ve yıl halkaları. */
const HALKALAR = [
  { yaricap: 52, oran: 84, renk: '#e0526a' },
  { yaricap: 40.5, oran: 67, renk: '#24a878' },
  { yaricap: 29, oran: 73, renk: '#7a64e6' },
  { yaricap: 17.5, oran: 92, renk: '#3f8ade' },
];

function Hedef({ ad, deger, kalan, oran, dolgu, dugme }: { ad: string; deger: number; kalan: string; oran: number; dolgu: string; dugme: string }) {
  return (
    <div className="diger-hedef" style={{ '--dolgu': dolgu, '--oran': `${oran}%`, '--dugme': dugme } as CSSProperties}>
      <p>
        <b>{ad}</b>
        <strong>{deger}</strong> {kalan}
      </p>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
    </div>
  );
}

/** Ringful: dönem halkaları ve iki hedef kartı. */
function RingfulSahnesi({ m }: SahneOzellikleri) {
  return (
    <div className="diger-ringful">
      <svg viewBox="0 0 116 116">
        <g fill="none" strokeWidth={9} strokeLinecap="round" transform="rotate(-90 58 58)">
          {HALKALAR.map(h => (
            <g key={h.yaricap}>
              <circle cx={58} cy={58} r={h.yaricap} stroke="#d5dae3" />
              <circle cx={58} cy={58} r={h.yaricap} stroke={h.renk} pathLength={100} strokeDasharray={`${h.oran} 100`} />
            </g>
          ))}
        </g>
      </svg>
      <div>
        <Hedef ad={m.su} deger={6} kalan={`/ 8 ${m.bardak}`} oran={75} dolgu="#f8d5da" dugme="#d93a55" />
        <Hedef ad={m.spor} deger={2} kalan="/ 3" oran={67} dolgu="#cfeadf" dugme="#0e8a61" />
      </div>
    </div>
  );
}

export const DIGER_SAHNELER: Record<DigerUygulamaId, (ozellikler: SahneOzellikleri) => ReactNode> = {
  harita: HaritaSahnesi,
  sence: SenceSahnesi,
  mangala: MangalaSahnesi,
  ringful: RingfulSahnesi,
};
