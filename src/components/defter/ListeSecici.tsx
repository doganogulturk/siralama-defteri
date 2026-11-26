'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { brandInitials } from '@/types/item';
import { useListeler, siralanan } from '@/hooks/useListeler';
import { sonAcilanaGore, ziyaretleriOku, type Ziyaretler } from '@/lib/son-acilan';
import { listeAdresi } from '@/lib/site';
import { messages } from '@/lib/i18n';
import Sheet from '../Sheet';

/**
 * Alt menüdeki ortak "Ekle"nin ilk adımı (Kasım 2026): "Hangi listeye ekliyorsun?". Listeler son
 * açılandan başlayarak (`lib/son-acilan.ts`), her satırda şampiyonun fotoğrafı, ad ve sayı. Seçince
 * listenin görünümü `&ekle=1` ile açılıyor ve ekle akışı kendiliğinden başlıyor; böylece kişi ekledikten
 * sonra listesinin içinde kalıyor. En altta "Yeni liste".
 */
export default function ListeSecici({ onKapat, onYeniListe }: {
  onKapat: () => void;
  onYeniListe: () => void;
}) {
  const router = useRouter();
  const d = messages().defter;
  const { listeler, sayilar } = useListeler();
  const [ziyaretler, setZiyaretler] = useState<Ziyaretler>({});
  // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposu yalnızca istemcide okunabiliyor
  useEffect(() => { setZiyaretler(ziyaretleriOku()); }, []);
  const sirali = useMemo(() => sonAcilanaGore(listeler, ziyaretler), [listeler, ziyaretler]);

  const sec = (slug: string) => {
    onKapat();
    router.push(`${listeAdresi(slug)}&ekle=1`);
  };

  return (
    <Sheet onClose={onKapat} className="form-screen-short" label={d.hangiListe}>
      <header className="form-screen-header">
        <span className="form-screen-header-spacer" />
        <h2 className="form-screen-title">{d.hangiListe}</h2>
        <span className="form-screen-header-spacer" />
      </header>
      <div className="form-screen-body liste-secici">
        <ul>
          {sirali.map(l => {
            const sampiyon = sayilar[l.id]?.ilkUc?.[0];
            return (
              <li key={l.id}>
                <button type="button" className="liste-secici-satir" onClick={() => sec(l.slug)}>
                  {sampiyon?.fotograf_url
                    ? <img src={sampiyon.fotograf_url} alt="" className="liste-secici-foto" />
                    : <span className="liste-secici-foto pt-bas-harf" aria-hidden="true">{brandInitials(l.ad)}</span>}
                  <span className="liste-secici-ad">{l.ad}</span>
                  <span className="liste-secici-sayi">{siralanan(sayilar[l.id])}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="liste-secici-yeni" onClick={onYeniListe}>
          <span aria-hidden="true">+</span> {d.yeniListe}
        </button>
      </div>
    </Sheet>
  );
}
