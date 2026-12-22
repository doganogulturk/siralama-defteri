'use client';

import React from 'react';
import { Simge } from '@/components/Simge';
import { DILLER, DIL_ADLARI, dilMi, diliSec } from '@/lib/i18n';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';

/**
 * Dil seçimi: hap görünümünde, cihazın kendi seçim listesini açan `<select>` (dokuz dil düğmelere sığmıyor). Her dil
 * kendi adıyla yazılıyor. Profil'de; oturum yokken Profil açılamadığı için misafirin Oyna ekranında ve yasal sayfalarda
 * da. Tanıtımda ve Hakkında'da yok. Seçim hatırlanıyor ve bütün sayfa o dilde yeniden kuruluyor.
 */
export default function DilSecici({ className = '' }: { className?: string }) {
  const dil = useDilim();
  const m = useMesajlar();
  return (
    <span className={`dil-liste ${className}`}>
      <select value={dil} aria-label={m.dil.baslik} onChange={e => { if (dilMi(e.target.value)) diliSec(e.target.value); }}>
        {DILLER.map(d => <option key={d} value={d} lang={d}>{DIL_ADLARI[d]}</option>)}
      </select>
      <Simge ad="asagi" boyut={14} />
    </span>
  );
}
