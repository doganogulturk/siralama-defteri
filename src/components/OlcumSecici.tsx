'use client';

import React from 'react';
import { useOlcumAcik } from '@/hooks/useOlcumAcik';
import { olcumuAc } from '@/lib/olcum';
import { useMesajlar } from '@/lib/i18n/DilBaglami';

/**
 * Kullanım istatistikleri Açık / Kapalı (`lib/olcum.ts`): Profil'de, temanın altında; görünümü dil seçicininki.
 * Kapatılınca bu cihazdan hiçbir olay gönderilmez, bekleyenler silinir.
 */
export default function OlcumSecici() {
  const acik = useOlcumAcik();
  const m = useMesajlar().profil;
  const secenekler = [
    { deger: true, ad: m.olcumSecenekleri.acik },
    { deger: false, ad: m.olcumSecenekleri.kapali },
  ];
  return (
    <div className="dil-secici" role="group" aria-label={m.olcum}>
      {secenekler.map(s => (
        <button
          key={s.ad}
          type="button"
          className={s.deger === acik ? 'is-on' : ''}
          aria-pressed={s.deger === acik}
          onClick={() => olcumuAc(s.deger)}
        >
          {s.ad}
        </button>
      ))}
    </div>
  );
}
