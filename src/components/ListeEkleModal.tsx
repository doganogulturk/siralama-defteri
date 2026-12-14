'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KATEGORI_PALET, createKategori, createListe, getListeler } from '@/lib/items';
import { benzersizSlug, slugify } from '@/lib/slug';
import { topluAyristir, topluKaydet, topluKayitSayisi, topluSorun } from '@/lib/toplu';
import { hataMetni } from '@/lib/hata';
import { SINIR } from '@/lib/sinirlar';
import { sablonlar, Sablon } from '@/lib/sablonlar';
import { Kategori } from '@/types/item';
import TopluAlan from './TopluAlan';
import Sheet from './Sheet';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { uyar } from '@/lib/pencere';
import { dilEtiketi, messages } from '@/lib/i18n';
import { listeAdresi } from '@/lib/site';
import { kaydet as olcumKaydet } from '@/lib/olcum';
import { OyunSimgesi, Simge } from '@/components/Simge';

/** Şablonun kategorisi ya da maddesi varsa ek alanlar açık doğuyor (görünsün, düzeltilebilsin). */
const sablonDolu = (s: Sablon | null) => !!s && (s.kategoriler.length > 0 || s.metin.trim() !== '');

const trAnahtar = (s: string) => s.trim().toLocaleLowerCase(dilEtiketi());

/**
 * Eklenmiş kategori adlarına kutudaki metni katar. Metin virgülle ayrılmış birden
 * çok ad olabilir ("Şekerli, Şekersiz"); boşlar ve büyük-küçük harf farkıyla
 * tekrarlar atılıyor — veritabanında (list_id, ad) benzersiz.
 */
const kategoriListesi = (mevcut: string[], metin: string): string[] => {
  const sonuc = [...mevcut];
  for (const parca of metin.split(',')) {
    const ad = parca.trim();
    if (ad && !sonuc.some(x => trAnahtar(x) === trAnahtar(ad))) sonuc.push(ad);
  }
  return sonuc;
};

interface ListeEkleModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Liste oluşturulduktan sonra çağrılır — açan sayfa listesini tazeleyebilsin. */
  onCreated?: () => void;
  /** Form bu şablonla dolu açılır (boş ana ekrandaki hazır listeler). Yalnızca ilk çizimde okunur:
   *  açan sayfa şablon değişince `key` ile formu yeniden kuruyor. */
  ilkSablon?: Sablon | null;
}

/**
 * Yeni liste formu. Hem ana ekrandan hem sol raydan açıldığı için bileşen;
 * slug çakışmasını önlemek için mevcut slug'ları kaydetme anında okuyor.
 */
export default function ListeEkleModal({ isOpen, onClose, onCreated, ilkSablon = null }: ListeEkleModalProps) {
  const router = useRouter();
  /** Telefonda ad alanına odaklanmak klavyeyi açıp şablonları ve formu örtüyordu. */
  const isDesktop = useIsDesktop();
  const [ad, setAd] = useState(ilkSablon?.ad ?? '');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  /** Kategoriler ve toplu giriş bilerek kapalı doğuyor: liste açmak yalnızca bir ad istesin.
   *  Şablon seçilince açılıyor; şablonun kategorileri ve kayıtları orada görünüp düzeltilebiliyor. */
  const [gelismisAcik, setGelismisAcik] = useState(() => sablonDolu(ilkSablon));
  const [toplu, setToplu] = useState(ilkSablon?.metin ?? '');
  const bloklar = useMemo(() => topluAyristir(toplu), [toplu]);
  /** Liste oluşurken açılacak kategoriler — sırası kategori sırası ve renk sırası. */
  const [kategoriAdlari, setKategoriAdlari] = useState<string[]>(ilkSablon?.kategoriler ?? []);
  const [kategoriGiris, setKategoriGiris] = useState('');
  /** Şablondan doldurulduysa kayıtlar "Denenmemiş"e düşer (`lib/sablonlar.ts`). */
  const [sablon, setSablon] = useState<string | null>(ilkSablon?.kimlik ?? null);

  if (!isOpen) return null;
  const m = messages();
  const t = m.yeniListe;

  const sablonSec = (s: Sablon) => {
    setAd(s.ad);
    setKategoriAdlari(s.kategoriler);
    setKategoriGiris('');
    setToplu(s.metin);
    setGelismisAcik(sablonDolu(s));
    setSablon(s.kimlik);
  };

  const topluAdet = topluKayitSayisi(bloklar);
  const topluEngel = topluSorun(bloklar, 0);

  const kategoriEkle = () => {
    setKategoriAdlari(prev => kategoriListesi(prev, kategoriGiris));
    setKategoriGiris('');
  };
  const kategoriCikar = (ad: string) => setKategoriAdlari(prev => prev.filter(x => x !== ad));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ad.trim() || kaydediliyor || topluEngel) return;
    setKaydediliyor(true);
    try {
      const mevcut = await getListeler();
      const olusan = await createListe({
        ad: ad.trim(),
        slug: benzersizSlug(slugify(ad), mevcut.map(l => l.slug)),
        sira: mevcut.length,
      });
      // Kutuda yazılı kalıp eklenmemiş ad da sayılıyor: Enter'a basmayı unutmak kolay.
      const adlar = kategoriListesi(kategoriAdlari, kategoriGiris);
      const olusanKategoriler: Kategori[] = [];
      for (const [i, kategoriAdi] of adlar.entries()) {
        olusanKategoriler.push(await createKategori({
          list_id: olusan.id,
          ad: kategoriAdi,
          renk: KATEGORI_PALET[i % KATEGORI_PALET.length],
          sira: i,
        }));
      }
      if (topluAdet > 0) {
        // Toplu metindeki başlıklar yeni kategorilerle aynı adı taşıyorsa onlara bağlanıyor.
        await topluKaydet({
          liste: olusan, kategoriler: olusanKategoriler, bloklar, baslangicSira: 0, denendi: !sablon,
        });
      }
      olcumKaydet('liste_olusturuldu', { sablon: !!sablon, adet: topluAdet });
      onCreated?.();
      // Kişi her durumda listesine düşüyor: boş listede "İlk Kaydı Ekle" bekliyor. Eskiden boş liste
      // ayarları açıyordu; yeni kullanıcının ilk gördüğü şey ek alanlar ve kademeler olmasın.
      router.push(
        sablon && topluAdet > 0 ? `${listeAdresi(olusan.slug)}&sekme=denenmemis` : listeAdresi(olusan.slug),
      );
    } catch (err: unknown) {
      void uyar(t.olusturulamadi(hataMetni(err)));
      setKaydediliyor(false);
    }
  };

  return (
    <Sheet onClose={onClose} className="form-screen-short form-screen-form">
      <header className="form-screen-header">
        <button type="button" className="form-screen-back" onClick={onClose} aria-label={m.genel.kapat}>
          <Simge ad="kapat" boyut={15} />
        </button>
        <h2 className="form-screen-title">{t.baslik}</h2>
        <span className="form-screen-header-spacer" />
      </header>

      <form onSubmit={handleSubmit} className="form-screen-body">
        <div className="field">
          <span className="field-label">{t.sablonla}</span>
          <div className="sablonlar">
            {/* Fikir şablonları yalnızca ad: pencerede hap kalabalığı yapmasın, ana ekranda duruyorlar. */}
            {sablonlar().filter(s => s.grup !== 'fikir' || s.kimlik === sablon).map(s => (
              <button
                key={s.kimlik}
                type="button"
                className={`sablon-hap${sablon === s.kimlik ? ' is-on' : ''}`}
                aria-pressed={sablon === s.kimlik}
                onClick={() => sablonSec(s)}
              >
                <OyunSimgesi simge={s.simge} boyut={16} /> {s.ad}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field-label">{t.listeAdi}</span>
          <input
            type="text"
            className="field-input"
            placeholder={t.listeAdiIpucu}
            value={ad}
            onChange={(e) => setAd(e.target.value)}
            maxLength={SINIR.listeAdi}
            required
            data-autofocus={isDesktop || undefined}
          />
        </label>

        {gelismisAcik ? (
          <>
            <div className="field">
              <span className="field-label">{t.kategoriler}</span>
              {/* Haplar ve giriş aynı kutuda: Enter ya da virgül adı hapa çeviriyor. */}
              <div className="yeni-kat">
                {kategoriAdlari.map((kategoriAdi, i) => (
                  <span className="yeni-kat-hap" key={kategoriAdi}>
                    <i style={{ background: KATEGORI_PALET[i % KATEGORI_PALET.length] }} aria-hidden="true" />
                    {kategoriAdi}
                    <button
                      type="button"
                      onClick={() => kategoriCikar(kategoriAdi)}
                      aria-label={t.kategoriyiCikar(kategoriAdi)}
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  className="yeni-kat-giris"
                  placeholder={kategoriAdlari.length > 0 ? t.birDaha : t.kategoriIpucu}
                  value={kategoriGiris}
                  maxLength={SINIR.kategoriAdi}
                  onChange={(e) => {
                    // Virgül yazıldığı an ad hapa dönüşüyor; yapıştırılan "a, b, c" de böyle bölünüyor.
                    if (e.target.value.includes(',')) {
                      setKategoriAdlari(prev => kategoriListesi(prev, e.target.value));
                      setKategoriGiris('');
                    } else {
                      setKategoriGiris(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // Formu göndermesin: Enter burada "kategoriyi ekle" demek.
                      e.preventDefault();
                      kategoriEkle();
                    } else if (e.key === 'Backspace' && !kategoriGiris && kategoriAdlari.length > 0) {
                      setKategoriAdlari(prev => prev.slice(0, -1));
                    }
                  }}
                  onBlur={() => { if (kategoriGiris.trim()) kategoriEkle(); }}
                  aria-label={t.yeniKategoriAdi}
                />
              </div>
              <p className="field-hint">{t.kategoriAciklama}</p>
            </div>

            <TopluAlan deger={toplu} onChange={setToplu} bloklar={bloklar} autoFocus={isDesktop} sorun={topluEngel} />

            {topluAdet > 0 && <p className="field-hint">{sablon ? t.sablonIpucu : t.topluIpucu}</p>}
          </>
        ) : (
          <button type="button" className="acilir" onClick={() => setGelismisAcik(true)}>
            + {t.dahaFazla}
          </button>
        )}

        <div className="form-screen-actions">
          <button type="button" className="btn-quiet" onClick={onClose}>{m.genel.vazgec}</button>
          <button type="submit" className="btn-primary" disabled={kaydediliyor || !!topluEngel}>
            {kaydediliyor
              ? t.olusturuluyor
              : topluAdet > 0 ? t.olusturAdet(topluAdet) : t.olustur}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
