'use client';

import React, { useEffect, useState } from 'react';
import { Liste } from '@/types/item';
import { kodUret, paylasimAdresi, paylasimMetni } from '@/lib/paylasim';
import { useAuth } from '@/hooks/useAuth';
import { onayla } from '@/lib/pencere';
import { messages } from '@/lib/i18n';
import { paylasimKoku } from '@/lib/site';
import { kaydet as olcumKaydet } from '@/lib/olcum';

interface PaylasimBolumuProps {
  liste: Liste;
  busy: boolean;
  /** Kodu yazar (null: paylaşımı kapatır); ayarların ortak kayıt yolundan geçer. */
  kodKaydet: (kod: string | null) => Promise<void> | void;
}

/**
 * Liste ayarlarındaki salt okunur paylaşım: bağlantı oluştur, paylaş ya da
 * kopyala, yenile, kapat. Bağlantıyı alan herkes giriş yapmadan sıralamayı
 * görür; notlar ve denenmemişler görünmez (`supabase/schema.sql` → `paylasilan_liste`).
 */
export default function PaylasimBolumu({ liste, busy, kodKaydet }: PaylasimBolumuProps) {
  const { user } = useAuth();
  const meta = user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const ad = (meta?.full_name ?? meta?.name ?? '').trim();

  const [bildirim, setBildirim] = useState<string | null>(null);
  useEffect(() => {
    if (!bildirim) return;
    const id = window.setTimeout(() => setBildirim(null), 2200);
    return () => window.clearTimeout(id);
  }, [bildirim]);

  /* Paylaşım menüsü yalnızca destekleyen tarayıcılarda (çoğunlukla telefonlar). */
  const [paylasabilir, setPaylasabilir] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPaylasabilir(typeof navigator.share === 'function');
  }, []);

  const t = messages().paylasim;
  const kod = liste.paylasim_kodu;
  const adres = kod ? paylasimAdresi(kod, paylasimKoku()) : '';
  const mesaj = `${paylasimMetni(liste.ad)}: ${adres}`;

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(adres);
      olcumKaydet('paylasildi', { nereden: 'liste', yol: 'kopya' });
      setBildirim(t.kopyalandi);
    } catch {
      setBildirim(t.kopyalanamadi);
    }
  };

  const paylas = async () => {
    try {
      await navigator.share({ title: liste.ad, text: paylasimMetni(liste.ad), url: adres });
      olcumKaydet('paylasildi', { nereden: 'liste', yol: 'menu' });
    } catch {
      /* Kullanıcı menüyü kapattı: yapılacak bir şey yok. */
    }
  };

  const yenile = async () => {
    if (!(await onayla({
      metin: t.yenilensinMi,
      onay: t.yenile,
    }))) return;
    return kodKaydet(kodUret());
  };

  const kapat = async () => {
    if (!(await onayla({
      metin: t.kapatilsinMi,
      onay: t.kapat,
      tehlikeli: true,
    }))) return;
    return kodKaydet(null);
  };

  return (
    <section className="ayar-bolum">
      <h2 className="ayar-bolum-baslik">{t.bolum}</h2>

      {kod ? (
        <div className="paylas-acik">
          <div className="paylas-adres">
            <input
              className="field-input"
              value={adres}
              readOnly
              onFocus={(e) => e.currentTarget.select()}
              aria-label={t.baglantiEtiketi}
            />
          </div>
          <div className="paylas-islemler">
            {paylasabilir && (
              <button type="button" className="btn-primary" onClick={paylas}>{t.paylas}</button>
            )}
            <button
              type="button"
              className={paylasabilir ? 'btn-quiet' : 'btn-primary'}
              onClick={kopyala}
            >
              {t.kopyala}
            </button>
            <a
              className="btn-quiet"
              href={`https://wa.me/?text=${encodeURIComponent(mesaj)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
          <p className="paylas-not" aria-live="polite">
            {bildirim ?? (
              <>
                {t.acikNot[0]}
                {ad ? <>{t.acikNot[1]}<strong>{ad}</strong>{t.acikNot[2]}</> : null}{t.acikNot[3]}
              </>
            )}
          </p>
          <div className="paylas-islemler is-yonetim">
            <button type="button" className="btn-quiet" onClick={yenile} disabled={busy}>
              {t.baglantiyiYenile}
            </button>
            <button type="button" className="btn-danger" onClick={kapat} disabled={busy}>
              {t.paylasimiKapat}
            </button>
          </div>
        </div>
      ) : (
        <div className="paylas-acik">
          <p className="paylas-not">
            {t.kapaliNot[0]}
            {ad ? <>{t.kapaliNot[1]}<strong>{ad}</strong>{t.kapaliNot[2]}</> : null}
            {t.kapaliNot[3]}
          </p>
          <div className="paylas-islemler">
            <button type="button" className="btn-primary" onClick={() => kodKaydet(kodUret())} disabled={busy}>
              {t.olustur}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
