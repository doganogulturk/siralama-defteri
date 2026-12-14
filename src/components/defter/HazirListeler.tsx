'use client';

import React from 'react';
import { OyunSimgesi, Simge } from '@/components/Simge';
import { messages } from '@/lib/i18n';
import { sablonGruplari, sablonOrnekleri, type Sablon, type SablonGrubu } from '@/lib/sablonlar';

/** Grubun tonu: simge kutusunun zemini ve çizgisi. */
const GRUP_RENGI: Record<SablonGrubu, string> = {
  icecek: '#0e7490',
  atistirmalik: '#b45309',
  yemek: '#c2410c',
  fikir: '#7c3aed',
};

/**
 * Hiç listesi olmayan kullanıcının ana ekranı (Hedef'in boş Bugün ekranından): hazır listeler
 * gruplarıyla, hepsi açık; altta "Kendin oluştur". Bir karta dokununca yeni liste penceresi o
 * şablonla dolu açılıyor (`onSec(sablon)`), "Kendin oluştur" boş (`onSec(null)`).
 */
export default function HazirListeler({ onSec }: { onSec: (s: Sablon | null) => void }) {
  const t = messages().ana.hazir;
  return (
    <section className="hazir" aria-labelledby="hazir-baslik">
      <div className="hazir-bas">
        <h2 id="hazir-baslik">{t.baslik}</h2>
        <p>{t.alt}</p>
      </div>
      {sablonGruplari().map(({ grup, sablonlar }) => (
        <section key={grup} className="hazir-grup" style={{ '--kor': GRUP_RENGI[grup] } as React.CSSProperties}>
          <h3>{t.gruplar[grup]}</h3>
          <ul className="hazir-kartlar">
            {sablonlar.map(s => {
              const ornekler = sablonOrnekleri(s);
              return (
                <li key={s.kimlik}>
                  <button type="button" className="hazir-kart" onClick={() => onSec(s)} aria-label={t.sec(s.ad)}>
                    <span className="hazir-simge"><OyunSimgesi simge={s.simge} boyut={24} /></span>
                    <span className="hazir-metin">
                      <strong>{s.ad}</strong>
                      <em>{ornekler.length ? ornekler.join(' · ') : t.fikirAlt}</em>
                    </span>
                    <span className="hazir-arti"><Simge ad="arti" boyut={16} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <button type="button" className="hazir-kart is-kendin" onClick={() => onSec(null)}>
        <span className="hazir-simge"><Simge ad="arti" boyut={22} /></span>
        <span className="hazir-metin">
          <strong>{t.kendin}</strong>
          <em>{t.kendinAlt}</em>
        </span>
      </button>
    </section>
  );
}
