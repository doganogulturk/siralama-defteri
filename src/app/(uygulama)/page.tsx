'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from 'react';
import Hesap from '@/components/Hesap';
import Marka from '@/components/Marka';
import { BosSahne } from '@/components/Sahne';
import { IskeletKartlar } from '@/components/Iskelet';
import Link from 'next/link';
import { useListeler, siralanan } from '@/hooks/useListeler';
import ListeEkleModal from '@/components/ListeEkleModal';
import MobilMenu from '@/components/MobilMenu';
import { useAuth } from '@/hooks/useAuth';
import { brandInitials } from '@/types/item';
import { getSonEklenen, type OzetKayit, type SonEklenen } from '@/lib/items';
import { messages } from '@/lib/i18n';
import { BugunKartlari, OyunSeridi } from '@/components/oyna/OyunKartlari';
import { KendiListelerin } from '@/components/oyna/OynaMerkezi';
import ListeRayi from '@/components/ListeRayi';
import { listeAdresi } from '@/lib/site';
import { sonAcilanaGore, ziyaretleriOku, type Ziyaretler } from '@/lib/son-acilan';

/**
 * Rafın küçük podyumu: ilk üçün fotoğrafları yan yana, birinci biraz daha büyük. Fotoğraflar kırpılmadan
 * (ürün fotoğrafları); fotoğrafsız madde baş harfleriyle, boş yer silik.
 */
function MiniPodyum({ ilkUc }: { ilkUc: OzetKayit[] }) {
  return (
    <span className="raf-podyum" aria-hidden="true">
      {[0, 1, 2].map(n => {
        const k = ilkUc[n];
        return (
          <span key={n} className={`raf-pano${k ? '' : ' is-bos'}`} data-sira={n + 1}>
            {k?.fotograf_url ? <img src={k.fotograf_url} alt="" loading="lazy" /> : k && brandInitials(k.ad)}
          </span>
        );
      })}
    </span>
  );
}

export default function ListelerPage() {
  const { listeler, sayilar, loading, error, load } = useListeler();
  const { user } = useAuth();

  const [formAcik, setFormAcik] = useState(false);
  /** Son açılan listeler üstte (`lib/son-acilan.ts`). Depo yalnızca tarayıcıda: ilk çizimde boş,
   *  efektte okunuyor ki sunucu ve istemci aynı şeyi çizsin. */
  const [ziyaretler, setZiyaretler] = useState<Ziyaretler>({});
  // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposu yalnızca istemcide okunabiliyor
  useEffect(() => { setZiyaretler(ziyaretleriOku()); }, []);
  const siraliListeler = useMemo(() => sonAcilanaGore(listeler, ziyaretler), [listeler, ziyaretler]);

  /** "Son eklenen" kartı (`lib/son-eklenen.ts`): ikincil, hata verirse sessizce yok. */
  const [sonEklenen, setSonEklenen] = useState<SonEklenen | null>(null);
  useEffect(() => {
    let iptal = false;
    getSonEklenen().then(s => { if (!iptal) setSonEklenen(s); }).catch(() => {});
    return () => { iptal = true; };
  }, []);

  // Özet sayılar tüm listelerin toplamı.
  const toplamKayit = Object.values(sayilar).reduce((a, s) => a + s.toplam, 0);
  const bekleyen = Object.values(sayilar).reduce((a, s) => a + s.bekleyen, 0);
  const siralananToplam = toplamKayit - bekleyen;

  // Selamlamada yalnızca ilk ad: Google adı yoksa e-postanın kullanıcı adı kısmı.
  const meta = user?.user_metadata as { full_name?: string; name?: string } | undefined;
  // Apple'ın gizli e-postasında (…@privaterelay.appleid.com) kullanıcı adı rastgele: selamlamada yok.
  const gizliEposta = user?.email?.endsWith('@privaterelay.appleid.com');
  const adTam = meta?.full_name ?? meta?.name ?? (gizliEposta ? '' : user?.email?.split('@')[0]) ?? '';
  const ilkAd = adTam.trim().split(/\s+/)[0] ?? '';
  const m = messages();
  const a = m.ana;

  return (
    <div className="app app-ana">
      {/* Masaüstünde sol ray: künye, Listelerim · Oyna, liste ağacı (liste ekranıyla aynı). */}
      <ListeRayi aktifSayfa="listeler" />
      <main className="list">
        {/* Üst çubuk (telefon): marka solda, hesap sağda. Masaüstünde bu işler rayda. */}
        <div className="home-bar">
          <Marka />
          <div className="home-head-yan">
            {/* Masaüstünde yüzen düğme gizli; ekleme üst çubuğa geçiyor. */}
            <div className="list-head-actions">
              <Link href="/oyna" className="btn-quiet">{m.menu.kor}</Link>
              <button type="button" className="btn-primary" onClick={() => setFormAcik(true)}>
                <span aria-hidden="true">+</span> {m.menu.yeniListe}
              </button>
            </div>
            {user && <Hesap user={user} className="home-hesap" />}
          </div>
        </div>

        {/* Yalnızca ad italik: "Merhaba *Doğan*,". */}
        {ilkAd && <p className="home-hello">{a.merhaba[0]}<em>{ilkAd}</em>{a.merhaba[1]}</p>}

        <header className="home-head">
          <h1 className="home-title">{a.baslik}</h1>
          {listeler.length > 0 && <p className="home-ozet">{a.ozet(listeler.length, siralananToplam)}</p>}
        </header>

        {error && (
          <div className="alert">
            {error}
            <button type="button" onClick={load}>{a.tekrarDene}</button>
          </div>
        )}

        {/* Son eklenen: uygulamayı açınca son yaptığın şey; dokununca o liste. */}
        {sonEklenen && listeler.length > 0 && (
          <Link href={listeAdresi(sonEklenen.liste.slug)} className="son-eklenen">
            {sonEklenen.madde.fotograf_url
              ? <img src={sonEklenen.madde.fotograf_url} alt="" className="son-eklenen-foto" />
              : <span className="son-eklenen-foto pt-bas-harf" aria-hidden="true">{brandInitials(sonEklenen.madde.ad)}</span>}
            <span className="son-eklenen-metin">
              <em>{a.sonEklenen}</em>
              <strong>{sonEklenen.madde.ad}{sonEklenen.madde.alt_ad && <small> {sonEklenen.madde.alt_ad}</small>}</strong>
              <span>
                {sonEklenen.durum.tur === 'sirada'
                  ? a.sonEklenenSira(sonEklenen.liste.ad, sonEklenen.durum.sira)
                  : sonEklenen.durum.tur === 'bekliyor'
                    ? a.sonEklenenBekliyor(sonEklenen.liste.ad)
                    : a.sonEklenenAsla(sonEklenen.liste.ad)}
              </span>
            </span>
            {sonEklenen.durum.tur === 'sirada' && <b className="son-eklenen-sira" aria-hidden="true">{sonEklenen.durum.sira}</b>}
          </Link>
        )}

        {loading ? (
          <IskeletKartlar />
        ) : listeler.length === 0 ? (
          <div className="state-empty">
            <BosSahne tur="listeler" />
            <p className="state-empty-title">{a.bosBaslik}</p>
            <p>{a.bosMetin}</p>
            <button type="button" className="btn-primary" onClick={() => setFormAcik(true)}>
              {a.ilkListe}
            </button>
          </div>
        ) : (
          // Defterim rafı (Kasım 2026): her liste kısa bir satır; solda küçük podyum, son açılan üstte.
          <ul className="raf">
            {siraliListeler.map((l) => {
              const adet = siralanan(sayilar[l.id]);
              const bekleyenAdet = sayilar[l.id]?.bekleyen ?? 0;
              const ilkUc = sayilar[l.id]?.ilkUc ?? [];
              return (
                <li key={l.id}>
                  <Link href={listeAdresi(l.slug)} className="raf-satir">
                    <MiniPodyum ilkUc={ilkUc} />
                    <span className="raf-metin">
                      <strong>{l.ad}</strong>
                      <em>{ilkUc.length ? m.defter.altBaslik(adet, bekleyenAdet) : a.siralamaYok}</em>
                    </span>
                    <svg className="raf-ok" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {/* Defter önde (Kasım 2026 kararı): oyunlar listelerin altında; günün oyunları ve modların şeridi. */}
        <section className="home-oyun" aria-label={m.oyna.oyunlar}>
          <div className="home-oyun-grup">
            <div className="home-oyun-bas">
              <h2>{m.oyna.bugun}</h2>
            </div>
            <BugunKartlari />
          </div>
          <div className="home-oyun-grup">
            <div className="home-oyun-bas">
              <h2>{m.oyna.oyunlar}</h2>
              <Link href="/oyna">{m.oyna.tumu}</Link>
            </div>
            <OyunSeridi />
          </div>
        </section>

        {/* Listeler oyuna dönüşüyor: on kayıtlı listeyi arkadaşına kör sıralat. */}
        <KendiListelerin bosGizle />
      </main>

      {/* Telefonda yeni liste, Kör Sıralama ve profil alt menüde; masaüstünde üst çubukta. */}
      <MobilMenu aktif="listeler" />

      <ListeEkleModal
        isOpen={formAcik}
        onClose={() => setFormAcik(false)}
        onCreated={load}
      />
    </div>
  );
}
