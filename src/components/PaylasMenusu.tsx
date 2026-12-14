'use client';

import React, { useEffect, useRef, useState } from 'react';
import Sheet from './Sheet';
import { Liste } from '@/types/item';
import { paylasimAdresi, paylasimMetni } from '@/lib/paylasim';
import { slugify } from '@/lib/slug';
import { KOR_ADET, korBaglantisiGonder, korUygun } from '@/lib/kor-liste';
import { DIL_PARAMETRE, messages, simdikiDil } from '@/lib/i18n';
import { paylasimKoku, sunucuAdresi } from '@/lib/site';
import { kaydet as olcumKaydet } from '@/lib/olcum';
import { paylasimKoduHazirla } from '@/lib/items';
import { uyar } from '@/lib/pencere';
import { hataMetni } from '@/lib/hata';
import { Simge } from '@/components/Simge';

/**
 * Başlıktaki "Paylaş"ın menüsü: kör sıralatmak, bağlantıyı göndermek ya da story görseli
 * (`/p/[kod]/hikaye`). Liste henüz paylaşılmıyorsa da açılıyor: seçeneklerden biri
 * paylaşımı o an açıyor (`paylasimKoduHazirla`), kişiye ayrıca "önce paylaşımı aç"
 * denmiyor; altta tek satır, bağlantıyı alanın sıralamayı göreceğini söylüyor.
 * Görsel, kod yazılınca hazırlanıyor: iOS Safari paylaşım menüsünü yalnızca dokunuşun
 * hemen ardından açıyor, dokunuştan sonra indirmeye başlamak menüyü engellerdi. Paylaşım
 * kapalıyken görsel ilk dokunuşta hazırlanıyor, ikinci dokunuşta paylaşılıyor.
 */
export default function PaylasMenusu({ liste, korAdet, onClose, onAyarlar, onBildirim, onPaylasimAcildi }: {
  liste: Liste;
  /** Paylaşımda görünen kayıt sayısı (sıralama + "Bir daha asla"): kör sıralama en az on ister. */
  korAdet: number;
  onClose: () => void;
  onAyarlar: () => void;
  onBildirim: (mesaj: string) => void;
  /** Paylaşım menüden açıldı (kod yazıldı): sayfa listeyi tazelesin. */
  onPaylasimAcildi: () => void;
}) {
  /** Veritabanına yazılmış kod; paylaşım kapalıyken null. */
  const [kod, setKod] = useState<string | null>(liste.paylasim_kodu ?? null);
  /** Yazılmakta olan yeni kod: iki dokunuş iki ayrı kod üretmesin. */
  const bekleyen = useRef<string | null>(null);
  const [aciliyor, setAciliyor] = useState(false);
  const m = messages();
  const t = m.paylasim;
  const [gorsel, setGorsel] = useState<File | null>(null);
  const [gorselHata, setGorselHata] = useState(false);

  /** Paylaşılacak kod: yoksa paylaşım şimdi açılıyor; dönen kod hemen kullanılabilir. */
  const kodAl = (): string => {
    if (kod) return kod;
    if (bekleyen.current) return bekleyen.current;
    const { kod: yeni, yazim } = paylasimKoduHazirla(liste);
    bekleyen.current = yeni;
    setAciliyor(true);
    yazim.then(
      () => { setKod(yeni); setAciliyor(false); onPaylasimAcildi(); },
      (e: unknown) => { bekleyen.current = null; setAciliyor(false); void uyar(t.acilamadi(hataMetni(e))); },
    );
    return yeni;
  };

  useEffect(() => {
    if (!kod) return;
    let iptal = false;
    fetch(sunucuAdresi(`/p/${kod}/hikaye?${DIL_PARAMETRE}=${simdikiDil()}`))
      .then(y => (y.ok ? y.blob() : Promise.reject(new Error(String(y.status)))))
      .then(b => {
        if (!iptal) setGorsel(new File([b], `${t.dosyaAdi(slugify(liste.ad) || 'liste')}.png`, { type: 'image/png' }));
      })
      .catch(() => { if (!iptal) setGorselHata(true); });
    return () => { iptal = true; };
  }, [kod, liste.ad, t]);

  const baglanti = async () => {
    const url = paylasimAdresi(kodAl(), paylasimKoku());
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: liste.ad, text: paylasimMetni(liste.ad), url });
        olcumKaydet('paylasildi', { nereden: 'liste', yol: 'menu' });
        onClose();
      } catch { /* Menü kapatıldı. */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      olcumKaydet('paylasildi', { nereden: 'liste', yol: 'kopya' });
      onBildirim(t.baglantiKopyalandi);
      onClose();
    } catch {
      onAyarlar();   // Pano kapalı: bağlantı ayarlarda seçilip kopyalanabilir.
    }
  };

  const story = async () => {
    if (!kod) { kodAl(); return; }   // Paylaşım açılıyor; görsel hazırlanınca ikinci dokunuşta paylaşılır.
    if (!gorsel) return;
    if (navigator.canShare?.({ files: [gorsel] })) {
      try {
        await navigator.share({ files: [gorsel] });
        olcumKaydet('paylasildi', { nereden: 'story', yol: 'dosya' });
        onClose();
      } catch { /* Menü kapatıldı. */ }
      return;
    }
    // Dosya paylaşamayan tarayıcı (çoğunlukla masaüstü): indir.
    const url = URL.createObjectURL(gorsel);
    const a = document.createElement('a');
    a.href = url;
    a.download = gorsel.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    olcumKaydet('paylasildi', { nereden: 'story', yol: 'dosya' });
    onBildirim(t.gorselIndirildi);
    onClose();
  };

  return (
    <Sheet onClose={onClose} className="form-screen-short" label={t.paylas}>
      <header className="form-screen-header">
        <button type="button" className="form-screen-back" onClick={onClose} aria-label={m.genel.kapat}>
          <Simge ad="kapat" boyut={15} />
        </button>
        <h2 className="form-screen-title">{t.menuBaslik(liste.ad)}</h2>
        <span className="form-screen-header-spacer" />
      </header>
      <div className="form-screen-body paylas-menu">
        {/* Kör sıralat: arkadaş listeyi sahibinin sırasını görmeden diziyor (`/p/[kod]/kor`).
            On kayıttan kısa listede görünüyor ama kapalı, nedeniyle. */}
        <button
          type="button"
          className="paylas-secenek"
          disabled={!korUygun(korAdet)}
          onClick={async () => {
            const sonuc = await korBaglantisiGonder(kodAl(), liste.ad);
            if (sonuc === 'kopyalandi') onBildirim(t.baglantiKopyalandi);
            if (sonuc !== 'olmadi') onClose();
          }}
        >
          <strong>{t.korSiralat}</strong>
          <em>{korUygun(korAdet) ? t.korAciklama : t.korKisa(korAdet)}</em>
          {!korUygun(korAdet) && <span className="paylas-secenek-cubuk" aria-hidden="true"><span style={{ width: `${(korAdet / KOR_ADET) * 100}%` }} /></span>}
        </button>
        <button type="button" className="paylas-secenek" onClick={baglanti}>
          <strong>{t.baglantiyiGonder}</strong>
          <em>{t.baglantiAciklama}</em>
        </button>
        <button type="button" className="paylas-secenek" onClick={story} disabled={(!!kod && !gorsel) || aciliyor}>
          <strong>{t.story}</strong>
          <em>
            {gorselHata
              ? t.storyHata
              : gorsel || (!kod && !aciliyor)
                ? (liste.kademeler?.length ? t.storyKademeAciklama : t.storyAciklama)
                : t.hazirlaniyor}
          </em>
        </button>
        {!kod && <p className="paylas-menu-not">{t.kapaliMenuNot}</p>}
        <button type="button" className="btn-quiet" onClick={onAyarlar}>{t.ayarlar}</button>
      </div>
    </Sheet>
  );
}
