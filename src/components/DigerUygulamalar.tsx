'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { DIGER_SAHNELER } from '@/components/DigerUygulamaSahneleri';
import { digerUygulamalar, magazaAdresi, magazaRozeti, uygulamaAdi } from '@/lib/diger-uygulamalar';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';

const abonelikYok = () => () => {};
/** Uygulamalar yalnızca App Store'da: Android'de bölüm görünmez. */
const appStoreVar = () => !/android/i.test(navigator.userAgent);

/**
 * Profil'deki "Diğer uygulamalarım": üstte simgeler, ortada seçilen uygulamadan küçük bir sahne, altta kısa tanıtımı ve
 * App Store rozeti. Uygulama simgeye dokunarak ya da sahneyi kaydırarak seçiliyor. Rozet tek ve yerinde duruyor, seçili
 * uygulamanın sayfasını açıyor (Apple bir düzende tek rozet istiyor; `lib/diger-uygulamalar.ts`). O dilde tek uygulama
 * varsa (Korece) simge satırı çizilmiyor.
 */
export default function DigerUygulamalar() {
  const dil = useDilim();
  const m = useMesajlar().digerUygulamalar;
  const gorunur = useSyncExternalStore(abonelikYok, appStoreVar, () => false);
  const [secili, setSecili] = useState(0);
  const serit = useRef<HTMLDivElement>(null);
  // Seçim, sahneyi yalnızca parmakla (ya da tekerlekle) kaydırınca izler. Simgeye dokununca ve ekran dönünce şerit
  // kendiliğinden kayar; yoldaki sahneler seçimi değiştirmesin.
  const parmakla = useRef(false);
  const uygulamalar = digerUygulamalar(dil);
  const uygulama = uygulamalar[secili] ?? uygulamalar[0];

  // Ekran dönünce ya da yazı boyutu değişince şeridin genişliği değişir; iOS sahneyi kendisi hizalamadığı için seçili
  // sahne yerine alınır.
  useEffect(() => {
    const el = serit.current;
    if (!el) return;
    let genislik = el.clientWidth;
    const gozcu = new ResizeObserver(() => {
      if (el.clientWidth === genislik) return;
      genislik = el.clientWidth;
      parmakla.current = false;
      el.scrollLeft = secili * genislik;
    });
    gozcu.observe(el);
    return () => gozcu.disconnect();
  }, [gorunur, secili]);

  if (!gorunur || !uygulama) return null;

  const sec = (i: number) => {
    setSecili(i);
    parmakla.current = false;
    const el = serit.current;
    if (!el) return;
    const left = i * el.clientWidth;
    el.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const kaydi = () => {
    const el = serit.current;
    if (!parmakla.current || !el || el.clientWidth === 0) return;
    const yer = el.scrollLeft / el.clientWidth;
    setSecili(Math.min(uygulamalar.length - 1, Math.max(0, Math.round(yer))));
  };

  const kaydirmaBasladi = () => {
    parmakla.current = true;
  };

  const ad = uygulamaAdi(uygulama, dil);
  return (
    <section className="profil-satirlar diger" aria-labelledby="diger-uygulamalar">
      <div className="diger-bas">
        <h2 id="diger-uygulamalar">{m.baslik}</h2>
        <p>{m.alt}</p>
      </div>

      {uygulamalar.length > 1 && (
        <div className="diger-simgeler">
          {uygulamalar.map((u, i) => (
            <button key={u.id} type="button" className="diger-simge" aria-pressed={u === uygulama} onClick={() => sec(i)}>
              <img src={`/uygulamalar/${u.id}.png`} alt="" width={52} height={52} />
              {uygulamaAdi(u, dil)}
            </button>
          ))}
        </div>
      )}

      {/* Sahneler süs: ekran okuyucu uygulamanın adını ve tanıtımını aşağıdan okuyor. */}
      <div
        ref={serit}
        className="diger-serit"
        aria-hidden="true"
        tabIndex={-1}
        onScroll={kaydi}
        onPointerDown={kaydirmaBasladi}
        onWheel={kaydirmaBasladi}
      >
        {uygulamalar.map(u => {
          const Sahne = DIGER_SAHNELER[u.id];
          return <div key={u.id} className="diger-yuva"><Sahne dil={dil} m={m.sahne} /></div>;
        })}
      </div>

      <div className="diger-bilgi">
        <p aria-live="polite">
          <strong>{ad}</strong>
          <small>{m.sloganlar[uygulama.id]}</small>
        </p>
        <a href={magazaAdresi(uygulama)} target="_blank" rel="noreferrer" aria-label={m.magazadaAc(ad)}>
          <img src={magazaRozeti(dil)} alt="" height={40} />
        </a>
      </div>
    </section>
  );
}
