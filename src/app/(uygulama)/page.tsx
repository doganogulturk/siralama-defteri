'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Hesap from '@/components/Hesap';
import HazirListeler from '@/components/defter/HazirListeler';
import type { Sablon } from '@/lib/sablonlar';
import { IskeletKartlar } from '@/components/Iskelet';
import Link from 'next/link';
import { useListeler, siralanan } from '@/hooks/useListeler';
import ListeEkleModal from '@/components/ListeEkleModal';
import MobilMenu from '@/components/MobilMenu';
import { Simge } from '@/components/Simge';
import Foto from '@/components/defter/Foto';
import { useAuth } from '@/hooks/useAuth';
import { messages } from '@/lib/i18n';
import { BugunSeridi } from '@/components/oyna/OyunKartlari';
import ListeRayi from '@/components/ListeRayi';
import { ilkUcAdlari } from '@/lib/ilk-uc';
import { listeAdresi } from '@/lib/site';
import { sonAcilanaGore, ziyaretleriOku, type Ziyaretler } from '@/lib/son-acilan';

export default function ListelerPage() {
  const { listeler, sayilar, loading, error, load } = useListeler();
  const { user } = useAuth();

  const [formAcik, setFormAcik] = useState(false);
  /** Hazır listeden açılınca form o şablonla dolu doğuyor; her açılışta yeni sayaç formu sıfırlıyor. */
  const [form, setForm] = useState<{ sablon: Sablon | null; no: number }>({ sablon: null, no: 0 });
  const formuAc = (sablon: Sablon | null) => {
    setForm(f => ({ sablon, no: f.no + 1 }));
    setFormAcik(true);
  };
  /** Son açılan listeler üstte (`lib/son-acilan.ts`). Depo yalnızca tarayıcıda: ilk çizimde boş,
   *  efektte okunuyor ki sunucu ve istemci aynı şeyi çizsin. */
  const [ziyaretler, setZiyaretler] = useState<Ziyaretler>({});
  // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposu yalnızca istemcide okunabiliyor
  useEffect(() => { setZiyaretler(ziyaretleriOku()); }, []);
  const siraliListeler = useMemo(() => sonAcilanaGore(listeler, ziyaretler), [listeler, ziyaretler]);

  // Özet sayılar tüm listelerin toplamı.
  const siralananToplam = Object.values(sayilar).reduce((a, s) => a + siralanan(s), 0);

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
        <header className="home-head">
          <div>
            {ilkAd && <p className="home-hello">{a.merhaba[0]}{ilkAd}{a.merhaba[1]}</p>}
            <h1 className="home-title">{a.baslik}</h1>
            {listeler.length > 0 && <p className="home-ozet">{a.ozet(listeler.length, siralananToplam)}</p>}
          </div>
          {/* Masaüstünde hesap rayın dibinde. */}
          {user && <Hesap user={user} className="home-hesap" />}
        </header>

        {/* Günün oyunları ince bir şerit: listeleri aşağı itmiyor. Gerisi Oyna'da. */}
        <section className="home-oyun" aria-labelledby="home-bugun">
          <div className="home-oyun-bas">
            <h2 id="home-bugun">{m.oyna.bugun}</h2>
            <Link href="/oyna">{m.oyna.tumu}</Link>
          </div>
          <BugunSeridi />
        </section>

        {error && (
          <div className="alert">
            {error}
            <button type="button" onClick={load}>{a.tekrarDene}</button>
          </div>
        )}

        {loading ? (
          <IskeletKartlar />
        ) : listeler.length === 0 ? (
          <HazirListeler onSec={formuAc} />
        ) : (
          // Defterim rafı: her liste ayrı bir kart; solda şampiyon, sağda o listeye ekleyen artı. Son açılan üstte.
          <ul className="raf">
            {siraliListeler.map((l, i) => {
              const adet = siralanan(sayilar[l.id]);
              const bekleyenAdet = sayilar[l.id]?.bekleyen ?? 0;
              const ilkUc = sayilar[l.id]?.ilkUc ?? [];
              const sampiyon = ilkUc[0];
              return (
                <li key={l.id} className="raf-kart" style={{ '--i': i } as React.CSSProperties}>
                  <Foto item={sampiyon ?? { ad: l.ad, fotograf_url: null }} className="raf-foto" />
                  <span className="raf-metin">
                    <strong><Link href={listeAdresi(l.slug)} className="raf-ac">{l.ad}</Link></strong>
                    <em>{sampiyon ? m.defter.altBaslik(adet, bekleyenAdet) : a.siralamaYok}</em>
                  </span>
                  <Link href={`${listeAdresi(l.slug)}&ekle=1`} className="raf-ekle" aria-label={m.defter.ekle(l.ad)}>
                    <Simge ad="arti" boyut={16} />
                  </Link>
                  {ilkUc.length > 0 && (
                    <ol className="raf-ilk-uc">
                      {ilkUcAdlari(ilkUc).map((ad, n) => <li key={ilkUc[n].id}><b>{n + 1}.</b> {ad}</li>)}
                    </ol>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {/* Telefonda yeni liste, Kör Sıralama ve profil alt menüde; masaüstünde üst çubukta. */}
      <MobilMenu aktif="listeler" />

      <ListeEkleModal
        key={form.no}
        ilkSablon={form.sablon}
        isOpen={formAcik}
        onClose={() => setFormAcik(false)}
        onCreated={load}
      />
    </div>
  );
}
