'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Marka from './Marka';
import OyunSahnesi from './oyna/OyunSahnesi';
import { messages, simdikiDil } from '@/lib/i18n';

/*
 * Oturumsuz açılış: tek ekranlık, kaydırılabilir tanıtım. Beş adım yatayda yan yana
 * (scroll-snap — parmakla kaydırma tarayıcının kendisi), altta noktalar ve hep görünen
 * düğme. Ziyaretçide (`oyunOnde`) oyun adımları önce, düğme "Hemen oyna", giriş altındaki
 * satırda. Adımlar kendiliğinden ilerliyor; kullanıcı dokununca duruyor.
 * Sahneler genel ikon değil, uygulamanın kendi arayüzünden küçük, hareketli parçalar
 * (numaralar sözlükteki sıra; ekrandaki sıra `DEFTER_ONDE` / `OYUN_ONDE`):
 *   1. defter — sırayla öne geçen örnek listeler;
 *   2. Bugün — Günün İşlemleri'nin tanıtım kartı (Doğru Sıra'nın iki hamlesi);
 *   3. Kör Sıralama — oyunun tanıtım kartı ("ister 1'den 10'a…");
 *   4. Kör Tier — oyunun tanıtım kartı ("…ister S'den D'ye"; başlık 3 ile aynı, metin devamı);
 *   5. paylaş — iki şampiyon ve uyum halkası.
 * 2–4 oyunların giriş ekranındaki kartın kendisi (`OyunSahnesi`): oyun değişirse tanıtım da.
 */

interface OrnekKayit { ad: string; foto: string }

/**
 * Giriş destesinde sırayla öne geçen örnek listeler — her biri başka bir şey.
 * Her kart küçük bir sıralama ekranı: kategoriler, fotoğraflı ilk üç ve çizginin
 * altında bir "Bir daha asla". Adlar sözlükte (`tanitim.deste`); burada kartın
 * vurgu rengi ve fotoğraf yerine duran kutucukların renkleri, aynı sırayla.
 */
const DESTE_RENKLERI: { renk: string; sira: [string, string, string]; asla: string }[] = [
  { renk: '#e03c10', sira: ['#5a2d1a', '#b8321a', '#8c1f12'], asla: '#7a1f3d' },
  { renk: '#6b4fbb', sira: ['#6f4a2f', '#b07a4a', '#3d2a1f'], asla: '#8a8577' },
  { renk: '#127a5b', sira: ['#b8742f', '#8a4b22', '#d9a55a'], asla: '#c9b79c' },
  { renk: '#b45309', sira: ['#7c9a3a', '#c8932f', '#e6d6b0'], asla: '#b5a58a' },
  { renk: '#1f6feb', sira: ['#9b2d1f', '#c5501f', '#5e7d3a'], asla: '#b58a4a' },
  { renk: '#c2436f', sira: ['#b3421f', '#d0662e', '#8f3a1c'], asla: '#a39a8c' },
];

function deste() {
  return messages().tanitim.deste.map((kart, i) => {
    const r = DESTE_RENKLERI[i];
    return {
      ad: kart.ad,
      renk: r.renk,
      kategoriler: kart.kategoriler,
      sira: kart.sira.map((ad, n): OrnekKayit => ({ ad, foto: r.sira[n] })),
      asla: { ad: kart.asla, foto: r.asla } as OrnekKayit,
    };
  });
}
const DESTE_ARALIK_MS = 2800;

/**
 * Kartın destedeki yeri. Görünen üç yuva ön, sağ ve sol; `cikis` az önce öne
 * çıkıp savrulan kart, `bekle` sırasını bekleyenler. Konumları CSS çiziyor,
 * yuva değişince kart transform geçişiyle yeni yerine kayıyor.
 */
type Yuva = '1' | '2' | '3' | 'cikis' | 'bekle';

const yuvaBul = (i: number, adim: number, n: number): Yuva => {
  const fark = (((i - adim) % n) + n) % n;
  if (fark < 3) return String(fark + 1) as Yuva;
  return fark === n - 1 ? 'cikis' : 'bekle';
};

const OrnekSatir = ({ kayit, no }: { kayit: OrnekKayit; no: string }) => (
  <span className="gk-row">
    <i>{no}</i>
    <span className="gk-foto" style={{ '--f': kayit.foto } as React.CSSProperties} />
    <span className="gk-ad">{kayit.ad}</span>
  </span>
);

function GirisDestesi() {
  const [adim, setAdim] = useState(0);
  const kartlar = deste();
  const asla = messages().tanitim.birDahaAsla;

  useEffect(() => {
    // Hareketi azaltmak isteyen cihazda deste durağan kalıyor.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setAdim(a => a + 1), DESTE_ARALIK_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="gate-deste" aria-hidden="true">
      {kartlar.map((kart, i) => {
        const yuva = yuvaBul(i, adim, kartlar.length);
        return (
          <span
            key={kart.ad}
            className="gate-kart"
            data-yuva={yuva}
            style={{ '--k': kart.renk } as React.CSSProperties}
          >
            <b className="gk-bas">{kart.ad}</b>
            <span className="gk-kat">
              <em className="is-on">{kart.kategoriler[0]}</em><em>{kart.kategoriler[1]}</em>
            </span>
            <span className="gk-sira">
              {kart.sira.map((k, n) => <OrnekSatir key={k.ad} kayit={k} no={String(n + 1)} />)}
            </span>
            <span className="gk-cizgi">{asla}</span>
            <span className="gk-asla"><OrnekSatir kayit={kart.asla} no="✕" /></span>
          </span>
        );
      })}
    </div>
  );
}

/** Günün İşlemleri: dört işlem sonuca göre diziliyor. İşlemler iki dilde aynı. */
const ISLEM_ORNEGI = ['24 ÷ 2', '35 − 9', '6 × 8', '9 × 9'];

function BugunSahnesi() {
  const m = messages();
  return <OyunSahnesi tur="dogru-sira" renk="#9333ea" simge="🧮" etiket={m.oyna.gununIslemleri} maddeler={ISLEM_ORNEGI} />;
}

function KorSahnesi() {
  const m = messages();
  // Türkçede örnek çorbalar, öbür dillerde dondurma çeşitleri (sözlükteki korSahne ile aynı konu).
  const [simge, renk] = simdikiDil() === 'tr' ? ['🍲', '#c2410c'] : ['🍦', '#be185d'];
  return <OyunSahnesi tur="kor" renk={renk} simge={simge} etiket={m.kor.ad} maddeler={m.tanitim.korSahne} />;
}

function KorTierSahnesi() {
  const m = messages();
  return <OyunSahnesi tur="kor-tier" renk="#c2436f" simge="🍮" etiket={m.tier.korAd} maddeler={m.tanitim.korTierSahne} />;
}

/** Paylaş, karşılaştır: iki şampiyon ve dolan uyum halkası. */
function KarsilastirSahnesi() {
  const k = messages().tanitim.kiyas;
  return (
    <div className="tn-kiyas" aria-hidden="true">
      <span className="tn-kisi"><b style={{ '--f': '#b8742f' } as React.CSSProperties} /><em>{k.sen}</em><strong>{k.senin}</strong></span>
      <span className="tn-halka">
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" className="tn-halka-iz" /><circle cx="60" cy="60" r="52" className="tn-halka-dolu" /></svg>
        <strong>{messages().kiyas.yuzde(72)}</strong>
      </span>
      <span className="tn-kisi"><b style={{ '--f': '#8a4b22' } as React.CSSProperties} /><em>{k.arkadas}</em><strong>{k.onun}</strong></span>
      <span className="tn-etiket">{k.etiket}</span>
    </div>
  );
}

const SAHNELER = [GirisDestesi, BugunSahnesi, KorSahnesi, KorTierSahnesi, KarsilastirSahnesi];
const ADIM_SAYISI = SAHNELER.length;
/** Oyun adımlarında "Hemen oyna": oyunlar giriş istemiyor; Kör Sıralama ve Kör Tier kendi modunu açıyor. */
const OYUN_ADRESLERI: (string | null)[] = [null, '/oyna', '/oyna?mod=kor', '/oyna?mod=kor-tier', null];
/** Adımın ekranda kalma süresi; oyun kartlarının iki hamlesi 8 saniyede bitiyor. */
const SURELER_MS = [5200, 8400, 8400, 8400, 5200];

/** Adımların ekrandaki sırası: sözlüğün sırası, ya da oyunlar önde (Kör Sıralama, Kör Tier, Bugün, defter, paylaş). */
const DEFTER_ONDE = [0, 1, 2, 3, 4];
const OYUN_ONDE = [2, 3, 1, 0, 4];

function adimlar(sira: number[]) {
  const metinler = messages().tanitim.adimMetinleri;
  return sira.map(i => ({
    etiket: metinler[i].etiket,
    baslik: <>{metinler[i].baslik[0]}<em>{metinler[i].baslik[1]}</em>{metinler[i].baslik[2]}</>,
    metin: metinler[i].metin,
    sahne: SAHNELER[i],
    oyun: OYUN_ADRESLERI[i],
    sure: SURELER_MS[i],
  }));
}

/**
 * `girisDugmesi` yoksa (giriş yapmış kullanıcı Profil → "Nasıl çalışır?" ile açtı) altta
 * giriş yerine listelerine dönüş.
 *
 * `oyunOnde` (ilk açılış ve `/tanitim`): oyun adımları önce, ana düğme "Hemen oyna" ve öndeki
 * adımın oyununu açıyor; giriş altındaki satırda, dokununca düğmeler onun yerine geliyor.
 * Verilmezse (oturumsuz açılan bir liste bağlantısı) defter önce ve giriş açık: o sayfa giriş istiyor.
 * `onOyna`: oyuna geçerken (ilk açılışta tanıtım bir daha gösterilmesin diye).
 */
export default function Tanitim({ girisDugmesi, oyunOnde = false, onOyna }: {
  girisDugmesi?: React.ReactNode; oyunOnde?: boolean; onOyna?: () => void;
}) {
  const iz = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);
  const [girisAcik, setGirisAcik] = useState(!oyunOnde);
  /** Kullanıcı dokunduysa kendiliğinden ilerleme duruyor: elindekini kaydırmasın. */
  const [elle, setElle] = useState(false);
  const m = messages();
  const ADIMLAR = adimlar(oyunOnde ? OYUN_ONDE : DEFTER_ONDE);
  const sure = ADIMLAR[aktif].sure;
  const oyunAdresi = ADIMLAR[aktif].oyun ?? '/oyna?mod=kor';

  const git = (i: number) => {
    const el = iz.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  // Ekran dönünce (iPad) ya da pencere boyu değişince iz yarım kartta kalmasın: öndeki adıma otur.
  // Öndeki adım ref'te: dinleyici bir kez kuruluyor, adım değişince yeniden kurulmasın. Ref çizimde değil
  // efektte güncelleniyor (React çizim sırasında ref'e yazmayı yasaklıyor).
  const aktifRef = useRef(aktif);
  useEffect(() => {
    aktifRef.current = aktif;
  }, [aktif]);
  useEffect(() => {
    const otur = () => {
      const el = iz.current;
      if (el) el.scrollTo({ left: aktifRef.current * el.clientWidth, behavior: 'instant' });
    };
    window.addEventListener('resize', otur);
    return () => window.removeEventListener('resize', otur);
  }, []);

  useEffect(() => {
    if (elle || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => git((aktif + 1) % ADIM_SAYISI), sure);
    return () => window.clearTimeout(t);
  }, [aktif, elle, sure]);

  return (
    <div className={`tn${girisDugmesi && girisAcik ? ' is-giris' : ''}`}>
      <header className="tn-bar">
        <Marka />
        {/* Ziyaretçide oyun altta: ana düğme ya da girişin altındaki satır. */}
        {!girisDugmesi && <Link href="/oyna" className="tn-oyna">{m.tanitim.oyna}</Link>}
      </header>

      <div
        ref={iz}
        className="tn-iz"
        onPointerDown={() => setElle(true)}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== aktif) setAktif(i);
        }}
      >
        {ADIMLAR.map((a, i) => (
          <section
            key={a.etiket}
            className={`tn-adim${i === aktif ? ' is-aktif' : ''}`}
            aria-roledescription={m.tanitim.adim}
            aria-label={`${i + 1} / ${ADIMLAR.length}`}
          >
            {/* Adım öne gelince sahne baştan başlıyor: oyun kartı ilk hamleden oynasın. */}
            <div className="tn-sahne" key={i === aktif ? 'aktif' : 'bekle'}><a.sahne /></div>
            <div className="tn-yazi">
              <p className="tn-etiket-ust">{i + 1} / {ADIMLAR.length} · {a.etiket}</p>
              <h1 className="tn-baslik">{a.baslik}</h1>
              <p className="tn-metin">{a.metin}</p>
              {!girisDugmesi && a.oyun && <Link href={a.oyun} className="tn-kor-dugme">{m.tanitim.hemenOyna}</Link>}
            </div>
          </section>
        ))}
      </div>

      <footer className="tn-alt">
        <div className="tn-noktalar" role="tablist" aria-label={m.tanitim.adimlar}>
          {ADIMLAR.map((a, i) => (
            <button
              key={a.etiket}
              type="button"
              role="tab"
              aria-selected={i === aktif}
              aria-label={m.tanitim.adimEtiketi(i + 1, a.etiket)}
              className={i === aktif ? 'is-on' : ''}
              onClick={() => { setElle(true); git(i); }}
            />
          ))}
        </div>
        {girisDugmesi && !girisAcik ? (
          <>
            <Link href={oyunAdresi} className="btn-primary tn-hemen" onClick={onOyna}>{m.tanitim.hemenOyna}</Link>
            <button type="button" className="tn-satir" onClick={() => { setElle(true); setGirisAcik(true); }}>
              {m.tanitim.girisSatiri[0]}<b>{m.tanitim.girisSatiri[1]}</b>
            </button>
          </>
        ) : girisDugmesi ? (
          <>
            {girisDugmesi}
            <p className="gate-yasal">
              {m.giris.yasalOnay[0]}<a href="/kullanim-kosullari">{m.giris.kosullar}</a>{m.giris.yasalOnay[1]}
              <a href="/gizlilik">{m.giris.gizlilik}</a>{m.giris.yasalOnay[2]}
            </p>
            <Link href={oyunAdresi} className="tn-satir" onClick={onOyna}>
              {m.tanitim.oyunSatiri} <b>{m.tanitim.hemenOyna}</b>
            </Link>
          </>
        ) : (
          <Link href="/" className="gate-btn tn-don">{m.liste.listelerimeDon}</Link>
        )}
      </footer>
    </div>
  );
}
