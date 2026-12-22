'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Marka from '../Marka';
import Hesap from '../Hesap';
import Foto from '../defter/Foto';
import MobilMenu from '../MobilMenu';
import { gorunenKatalog } from '@/lib/katalog';
import { SAYILAR_RENK } from '@/lib/sayilar';
import { BugunSeridi, MOD_IDLERI, useModlar, type ModId } from './OyunKartlari';
import DilSecici from '../DilSecici';
import { korBaglantisiGonder, korUygun } from '@/lib/kor-liste';
import { guvenliFoto } from '@/lib/paylasim';
import { useAuth } from '@/hooks/useAuth';
import { useListeler, korAdedi, listeleriTazele } from '@/hooks/useListeler';
import { paylasimKoduHazirla } from '@/lib/items';
import { uyar } from '@/lib/pencere';
import { hataMetni } from '@/lib/hata';
import ListeRayi from '../ListeRayi';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';
import { OyunSimgesi, Simge } from '@/components/Simge';

/**
 * Oyna: giriş istemeyen oyunların merkezi (`/oyna`; giriş yapmamış ziyaretçiye ana sayfada
 * da). Önce günün oyunları, sonra iki tür oyun:
 *   • Zevkine göre (doğru cevap yok): mod seçici (Kör Sıralama, Tier, Kör Tier) ve zevk
 *     listeleri bir kez; seçili mod kataloğun hangi oyuna açılacağını belirliyor. Seçim
 *     adreste (`?mod=tier`); eski `#tier` bağlantıları da aynı modu açıyor.
 *   • Doğrusunu bul (doğru cevap var): Sayılar ve Doğru Sıra listeleri, seçicisiz (`#dogru-sira`).
 * Doğru cevabı olan listeler Kör Sıralama ve Tier'de de oynanıyor (sonuçtaki "başka modda
 * oyna", doğrudan adres); yalnızca zevk kataloğunda görünmüyorlar. En altta kendi listeleri.
 * `misafir` verilirse (giriş yapmamış, ana sayfa) en üstte kendi defterini kurma çağrısı.
 */
export default function OynaMerkezi({ misafir }: { misafir?: React.ReactNode }) {
  const dil = useDilim();
  const mesajlar = useMesajlar();
  const t = mesajlar.kor;
  const o = mesajlar.oyna;
  const { user, loading } = useAuth();
  /** Zevk modları seçicide; Doğru Sıra kendi bölümünde. */
  const modlar = useModlar().filter(x => !x.yalnizcaDogru);
  const [modId, setModId] = useState<ModId>('kor');
  const mod = modlar.find(x => x.id === modId) ?? modlar[0];

  // Adresteki mod: sunucu çizimi varsayılanla, tarayıcı adresi okuyunca düzeltiyor.
  // Doğru Sıra (`?mod=dogru-sira`, eski `#dogru-sira`) artık bir bölüm: oraya kaydırıyor.
  useEffect(() => {
    const adres = new URL(window.location.href);
    const aday = adres.searchParams.get('mod') ?? adres.hash.slice(1);
    if (aday === 'dogru-sira') {
      document.getElementById('dogru-sira')?.scrollIntoView({ block: 'start' });
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if ((MOD_IDLERI as string[]).includes(aday)) setModId(aday as ModId);
  }, []);

  const sec = (id: ModId) => {
    setModId(id);
    const adres = new URL(window.location.href);
    adres.searchParams.set('mod', id);
    adres.hash = '';
    window.history.replaceState(window.history.state, '', adres);
  };

  const tum = gorunenKatalog(dil);
  const zevkListeleri = tum.filter(l => !l.dogru);
  // İşlemler Sayılar'ın hemen yanında (ikisi de sayı oyunu), sonra veri listeleri.
  const dogruListeleri = tum.filter(l => l.dogru).sort((x, y) => Number(y.slug === 'islemler') - Number(x.slug === 'islemler'));
  return (
    <div className={user ? 'oyna-kabuk' : undefined}>
      {/* Giriş yapmışa masaüstünde ana ekranla aynı sol ray. */}
      {user && <ListeRayi aktifSayfa="oyna" />}
      <div className="kor-sayfa oyna">
        {/* Giriş yapmışa başlık ana ekrandaki gibi (marka yerine profil); ziyaretçiye marka çubuğu. */}
        {(misafir || (!user && !loading)) && (
          <header className="paylasim-bar">
            <Link href="/" className="paylasim-marka" aria-label={t.anaSayfa}>
              <Marka />
            </Link>
            {misafir && <DilSecici />}
          </header>
        )}
        <main>
          <header className="home-head">
            <div>
              <h1 className="home-title">{o.baslik}</h1>
              <p className="home-ozet">{user || loading ? o.altUye : o.alt}</p>
            </div>
            {user && <Hesap user={user} className="home-hesap" />}
          </header>

          <section className="home-oyun" aria-labelledby="oyna-bugun">
            <div className="home-oyun-bas"><h2 id="oyna-bugun">{o.bugun}</h2></div>
            <BugunSeridi />
          </section>

          {misafir && (
            <section className="oyna-misafir">
              <h2>{o.misafirBaslik}</h2>
              <p>{o.misafirAlt}</p>
              <div className="oyna-misafir-islem">
                {misafir}
              </div>
            </section>
          )}

          <section className="oyna-katalog" aria-labelledby="oyna-zevk">
            <h2 id="oyna-zevk" className="oyna-bolum-baslik">{o.zevkBaslik}</h2>
            <div className="mod-secici" role="tablist" aria-label={o.modSecici}>
              {modlar.map(x => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  id={`mod-${x.id}`}
                  aria-selected={x.id === mod.id}
                  aria-controls="oyna-katalog"
                  className={`mod-sekme${x.id === mod.id ? ' is-secili' : ''}`}
                  onClick={() => sec(x.id)}
                >
                  <OyunSimgesi simge={x.simge} boyut={19} />
                  {x.ad}
                </button>
              ))}
            </div>
            <div id="oyna-katalog" role="tabpanel" aria-labelledby={`mod-${mod.id}`}>
              <p className="oyna-bolum-alt">{mod.alt}</p>
              <ul className="raf">
                {zevkListeleri.map(l => (
                  <KatalogKarti key={l.slug} href={`/oyna/${mod.id}/${l.slug}`} simge={l.simge} renk={l.renk} ad={l.ad}
                                alt={t.kayitAdet(l.havuz.length)} ornekler={l.havuz.slice(0, 3)} />
                ))}
              </ul>
            </div>
          </section>

          {/* Doğru cevabı olan oyunlar: mod seçicisiz, Sayılar ve Doğru Sıra listeleri. */}
          <section id="dogru-sira" className="oyna-katalog" aria-labelledby="oyna-dogru">
            <h2 id="oyna-dogru" className="oyna-bolum-baslik">{o.dogruBaslik}</h2>
            <p className="oyna-bolum-alt">{o.dogruAlt}</p>
            <ul className="raf">
              <KatalogKarti href="/oyna/sayilar" simge="🔢" renk={SAYILAR_RENK} ad={mesajlar.sayilar.ad} alt={o.sayilarKisa} />
              {dogruListeleri.map(l => (
                <KatalogKarti key={l.slug} href={`/oyna/dogru-sira/${l.slug}`} simge={l.simge} renk={l.renk} ad={l.ad}
                              alt={l.dogru ? `${l.dogru.ust} → ${l.dogru.alt}` : ''} />
              ))}
            </ul>
          </section>

          {user && <KendiListelerin />}
        </main>
        <MobilMenu aktif="kor" />
      </div>
    </div>
  );
}

const OynaIkon = (
  <Simge ad="oynat" boyut={16} />
);

/**
 * Katalogda bir liste, ana ekranın liste kartıyla aynı tasarımda (`.raf-kart`): solda listenin renginde
 * simge, ad ve tanıtan satır (havuzun büyüklüğü ya da sıranın yönü), sağda oynat; zevk listelerinde altta
 * üç örnek madde. Kartın tamamı tek bağlantı; sağdaki oynat yalnızca gösterge (`.raf-oynat`).
 */
function KatalogKarti({ href, simge, renk, ad, alt, ornekler }: {
  href: string; simge: string; renk: string; ad: string; alt: string; ornekler?: string[];
}) {
  return (
    <li className="raf-kart" style={{ '--kor': renk } as React.CSSProperties}>
      <span className="raf-simge" aria-hidden="true"><OyunSimgesi simge={simge} boyut={26} /></span>
      <span className="raf-metin">
        <strong><Link href={href} className="raf-ac">{ad}</Link></strong>
        {alt && <em>{alt}</em>}
      </span>
      <span className="raf-oynat" aria-hidden="true">{OynaIkon}</span>
      {ornekler && <ul className="raf-ilk-uc is-ornek">{ornekler.map(x => <li key={x}>{x}</li>)}</ul>}
    </li>
  );
}

/**
 * Giriş yapmış kullanıcının kör sıralatılabilecek listeleri: en az on kayıtlı olanlar.
 * Her listede tek "Paylaş": kör sıralama bağlantısını yolluyor; liste paylaşılmıyorsa
 * paylaşımı o an açıyor (`paylasimKoduHazirla`), kişiye "önce paylaşımı aç" denmiyor. Liste Paylaş
 * menüsündeki "Kör sıralat"la aynı iş, keşfedilsin diye burada da: "liste
 * ekleyince ne olacak?" sorusunun cevabı, listenin arkadaşa oyun olması.
 */
function KendiListelerin() {
  const mesajlar = useMesajlar();
  const t = mesajlar.kor;
  const paylasimMetinleri = mesajlar.paylasim;
  const { listeler, sayilar, loading } = useListeler();
  const [bildirim, setBildirim] = useState<string | null>(null);
  const [hepsi, setHepsi] = useState(false);
  // Satırlar kısa; yine de uzun bir defter oyunları aşağı itmesin diye ilk beşi açık.
  const uygunlar = listeler.filter(l => korUygun(korAdedi(sayilar[l.id])));
  const gorunen = hepsi ? uygunlar : uygunlar.slice(0, 5);

  useEffect(() => {
    if (!bildirim) return;
    const z = setTimeout(() => setBildirim(null), 2400);
    return () => clearTimeout(z);
  }, [bildirim]);

  if (loading) return null;
  return (
    <section className="kor-kendi-bolum oyna-kendi">
      <h2 className="oyna-bolum-baslik">{t.kendiListelerin}</h2>
      <p className="oyna-bolum-alt">{uygunlar.length ? t.kendiAlt : t.kendiBos}</p>
      {uygunlar.length > 0 && (
        <ul className="kor-kendi-satirlar">
          {gorunen.map(l => {
            const sampiyon = sayilar[l.id]?.ilkUc[0];
            return (
              <li key={l.id} className="kor-kendi-satir">
                <Foto item={{ ad: sampiyon?.ad ?? l.ad, fotograf_url: guvenliFoto(sampiyon?.fotograf_url) }} className="kor-kendi-foto" />
                <span className="kor-kendi-metin">
                  <strong>{l.ad}</strong>
                  <em>{t.kayitAdet(korAdedi(sayilar[l.id]))}</em>
                </span>
                <button
                  type="button"
                  className="kor-kendi-gonder"
                  onClick={async () => {
                    const { kod, yeni, yazim } = paylasimKoduHazirla(l);
                    if (yeni) {
                      yazim.then(listeleriTazele, (e: unknown) => void uyar(paylasimMetinleri.acilamadi(hataMetni(e))));
                    }
                    if (await korBaglantisiGonder(kod, l.ad) === 'kopyalandi') setBildirim(t.kopyalandi);
                  }}
                >
                  {t.gonder}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {uygunlar.length > gorunen.length && (
        <button type="button" className="kor-kendi-daha" onClick={() => setHepsi(true)}>
          {t.dahaFazla(uygunlar.length - gorunen.length)}
        </button>
      )}
      {bildirim && <div className="toast" role="status">{bildirim}</div>}
    </section>
  );
}
