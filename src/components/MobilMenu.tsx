'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { listeleriTazele } from '@/hooks/useListeler';
import ListeEkleModal from './ListeEkleModal';
import ListeSecici from './defter/ListeSecici';
import { useMesajlar } from '@/lib/i18n/DilBaglami';
import { Simge } from '@/components/Simge';

export const ListelerIkon = (
  <Simge ad="listeler" boyut={22} />
);

export const KorIkon = (
  <Simge ad="oyna" boyut={22} />
);

export const ArtiIkon = (
  <Simge ad="arti" boyut={22} />
);

/**
 * Telefonda üst düzey ekranların alt menüsü (ana ekran ve Oyna): Listelerim · Ekle · Oyna.
 * Ortadaki "Ekle" (Kasım 2026; eskiden "Yeni liste") uygulamanın ana eylemi: "Hangi listeye?"
 * (`ListeSecici`) sorup listenin ekle akışını açıyor; en alttaki "Yeni liste" eski formu. Profil sağ üstte
 * (`Hesap`). Masaüstünde gizli (CSS); orada aynı işler üst çubukta ve rayda. Bir
 * listenin içinde ve oyun sırasında yok: alt kısım oralarda "Kayıt ekle"ye ve on
 * yuvaya ait.
 *
 * Kendi yeni liste formunu taşıyor ki her sayfada aynı çalışsın; oturum yoksa
 * (Kör Sıralama girişsiz oynanabiliyor) hiç çizilmiyor.
 */
export default function MobilMenu({ aktif }: { aktif: 'listeler' | 'kor' }) {
  const { user } = useAuth();
  const [formAcik, setFormAcik] = useState(false);
  const [seciciAcik, setSeciciAcik] = useState(false);
  const m = useMesajlar().menu;
  if (!user) return null;

  return (
    <>
      <nav className="mobil-menu" aria-label={m.ana}>
        <Link
          href="/"
          className={`mobil-menu-oge${aktif === 'listeler' ? ' is-on' : ''}`}
          aria-current={aktif === 'listeler' ? 'page' : undefined}
        >
          {ListelerIkon}
          <span>{m.listelerim}</span>
        </Link>
        <button type="button" className="mobil-menu-oge mobil-menu-ekle" onClick={() => setSeciciAcik(true)}>
          <i>{ArtiIkon}</i>
          <span>{m.ekle}</span>
        </button>
        <Link
          href="/oyna"
          className={`mobil-menu-oge${aktif === 'kor' ? ' is-on' : ''}`}
          aria-current={aktif === 'kor' ? 'page' : undefined}
        >
          {KorIkon}
          <span>{m.kor}</span>
        </Link>
      </nav>

      {seciciAcik && (
        <ListeSecici
          onKapat={() => setSeciciAcik(false)}
          onYeniListe={() => { setSeciciAcik(false); setFormAcik(true); }}
        />
      )}
      <ListeEkleModal isOpen={formAcik} onClose={() => setFormAcik(false)} onCreated={listeleriTazele} />
    </>
  );
}
