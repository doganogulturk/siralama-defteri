'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { SAYILAR_RENK, gununTohumu, puanla as sayiPuanla, sayilariUret, yerlesimCoz } from '@/lib/sayilar';
import { dogruSiraListesi, gununListesi, maddeleriSec, puanla, yuzde } from '@/lib/dogru-sira';
import type { Mod } from './ModGecisi';
import type { Dil } from '@/lib/i18n';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';
import { OyunSimgesi } from '@/components/Simge';

/*
 * Oyunların ana ekranda ve Oyna sayfasında kartları:
 *   • `BugunSeridi` — günün üç oyunu (Sayılar, Doğru Sıra, İşlemler) ince haplar hâlinde; oynandıysa puan.
 *   • `useModlar` — kataloglu modların tanımı (Oyna'nın mod seçicisi de kullanıyor).
 * Oyunlar kendi renkleriyle (`--kor`); kişisel listeler uygulamanın tek vurgu rengiyle.
 */

/** Günlük sonuçların bu cihazdaki anahtarları (SayiOyun, DogruSiraOyun yazıyor). */
const sayilarAnahtari = (tohum: string) => `siralama-defteri:sayilar:${tohum}`;
const dogruSiraAnahtari = (tohum: string, slug: string) => `siralama-defteri:dogru-sira:${tohum}:${slug}`;

interface Gunun {
  tohum: string;
  dogruSiraSlug: string;
  sayilarPuani: number | null;
  dogruSiraUyumu: number | null;
  islemlerUyumu: number | null;
}

/**
 * Bugünün tohumu ve bu cihazda oynanmış sonuçlar. Tarayıcıda hesaplanıyor (ilk çizimde
 * null): sayfa sunucuda da çiziliyor, gece yarısı iki taraf farklı gün görebilirdi.
 */
function useGunun(dil: Dil): Gunun | null {
  const [gunun, setGunun] = useState<Gunun | null>(null);
  useEffect(() => {
    const tohum = gununTohumu();
    const slug = gununListesi(tohum, dil)!;
    let sayilarPuani: number | null = null;
    let dogruSiraUyumu: number | null = null;
    let islemlerUyumu: number | null = null;
    try {
      const s = yerlesimCoz(localStorage.getItem(sayilarAnahtari(tohum)));
      if (s) sayilarPuani = sayiPuanla(s.map(i => sayilariUret(tohum)[i])).puan;
      const d = yerlesimCoz(localStorage.getItem(dogruSiraAnahtari(tohum, slug)));
      if (d) dogruSiraUyumu = puanla(dogruSiraListesi(slug, 'tr')!, maddeleriSec(slug, tohum), d).uyum;
      const i = yerlesimCoz(localStorage.getItem(dogruSiraAnahtari(tohum, 'islemler')));
      if (i) islemlerUyumu = puanla(dogruSiraListesi('islemler', 'tr')!, maddeleriSec('islemler', tohum), i).uyum;
    } catch { /* depolama kapalı */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGunun({ tohum, dogruSiraSlug: slug, sayilarPuani, dogruSiraUyumu, islemlerUyumu });
  }, [dil]);
  return gunun;
}

/** Ana ekranın ve Oyna'nın ince şeridi: günün üç oyunu hap olarak, oynandıysa puanıyla. Telefonda yatay kayıyor. */
export function BugunSeridi() {
  const dil = useDilim();
  const m = useMesajlar();
  const gunun = useGunun(dil);
  // Yükseklik yer tutuyor: haplar gelince listeler aşağı sıçramasın.
  if (!gunun) return <div className="bugun-seridi" aria-hidden="true" />;
  const ds = dogruSiraListesi(gunun.dogruSiraSlug, dil)!;
  const islemler = dogruSiraListesi('islemler', dil)!;
  const oyunlar = [
    { href: '/oyna/sayilar', simge: '🔢', renk: SAYILAR_RENK, ad: m.sayilar.ad, puan: gunun.sayilarPuani !== null ? `${gunun.sayilarPuani}/10` : null },
    { href: `/oyna/dogru-sira/${ds.slug}?t=${gunun.tohum}`, simge: 'dogruSira', renk: ds.renk, ad: m.dogruSira.ad, puan: gunun.dogruSiraUyumu !== null ? yuzde(gunun.dogruSiraUyumu, dil) : null },
    { href: `/oyna/dogru-sira/islemler?t=${gunun.tohum}`, simge: islemler.simge, renk: islemler.renk, ad: islemler.ad, puan: gunun.islemlerUyumu !== null ? yuzde(gunun.islemlerUyumu, dil) : null },
  ];
  return (
    <ul className="bugun-seridi">
      {oyunlar.map(o => (
        <li key={o.href} style={{ '--kor': o.renk } as React.CSSProperties}>
          <Link href={o.href} className="bugun-hap" aria-label={o.puan ? `${o.ad}, ${m.oyna.oynandi(o.puan)}` : undefined}>
            <OyunSimgesi simge={o.simge} boyut={19} />
            {o.ad}
            {o.puan && <b>✓ {o.puan}</b>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Kataloglu modların kimliği; Oyna adresinde `?mod=` ve oyun yolu (`/oyna/<id>/<liste>`). */
export type ModId = Mod;
export const MOD_IDLERI: ModId[] = ['kor', 'tier', 'kor-tier', 'dogru-sira'];

export interface ModTanimi {
  id: ModId;
  simge: string;
  renk: string;
  ad: string;
  /** Oyna'da seçiliyken görünen uzun tanım. */
  alt: string;
  /** Yalnızca doğru cevabı olan listelerle mi oynanıyor. */
  yalnizcaDogru: boolean;
}

/** Kataloglu modlar, sırasıyla. Oyna'nın seçicisi kullanıyor. */
export function useModlar(): ModTanimi[] {
  const m = useMesajlar();
  return [
    { id: 'kor', simge: '🙈', renk: 'var(--accent)', ad: m.kor.ad, alt: m.oyna.korAlt, yalnizcaDogru: false },
    { id: 'tier', simge: '🏆', renk: '#b45309', ad: m.tier.ad, alt: m.tier.alt, yalnizcaDogru: false },
    { id: 'kor-tier', simge: '🎲', renk: '#7c3aed', ad: m.tier.korAd, alt: m.tier.korAlt, yalnizcaDogru: false },
    { id: 'dogru-sira', simge: '🎯', renk: '#0f766e', ad: m.dogruSira.ad, alt: m.dogruSira.bolumAlt, yalnizcaDogru: true },
  ];
}
