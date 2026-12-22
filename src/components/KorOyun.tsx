'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import OyunSahnesi from '@/components/oyna/OyunSahnesi';
import OyunGeri from '@/components/oyna/OyunGeri';
import { KorListe, sonucYaz, yerindeUyum } from '@/lib/kor';
import { katalogListesi, korOyunListesi, oyunSecimi, tohumGerekli } from '@/lib/katalog';
import { degerYaz, puanla, yuzde } from '@/lib/dogru-sira';
import { rastgeleTohum } from '@/lib/sayilar';
import { DIL_PARAMETRE } from '@/lib/i18n';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';
import { uyumEtiketi } from '@/lib/kiyas';
import { titret } from '@/lib/his';
import { useAuth } from '@/hooks/useAuth';
import KorKamera, { KameraDugmesi, useKameraVar } from './KorKamera';
import ModGecisi from './oyna/ModGecisi';
import { paylasimKoku, sunucuAdresi } from '@/lib/site';
import { kaydet as olcumKaydet } from '@/lib/olcum';
import { useDegerlendirmeAni } from '@/hooks/useDegerlendirmeAni';
import { useOyunOlcumu } from '@/hooks/useOyunOlcumu';
import { OyunSimgesi } from '@/components/Simge';

type Asama = 'giris' | 'oyun' | 'sonuc';

/** Fisher–Yates. */
function karistir<T>(dizi: T[]): T[] {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Kör Sıralama: kayıtlar birer birer, karışık sırayla geliyor; her biri hemen boş bir
 * sıraya yerleştiriliyor ve sonradan yeri değişmiyor. Sıradakinin ne olduğu bilinmiyor
 * — oyunun bütün gerilimi bu. On kayıt yerleşince sonuç: sıralama, paylaşılabilir
 * görsel ve (bağlantı bir arkadaştan geldiyse) onunla uyum yüzdesi.
 *
 * Karıştırma "Başla"da yapılıyor, ilk çizimde değil: sayfa sunucuda da çiziliyor,
 * rastgele bir sıra iki tarafta farklı çıkardı.
 *
 * Katalogdaki her liste oynanıyor (`lib/katalog.ts`). Havuzu ondan büyük listede (doğru
 * cevabı olanlar) on madde tohumdan seçiliyor: tohum adreste (`?t=`), yoksa "Başla"da
 * rastgele. O listelerde sonuçta gerçek sırayla uyum ve her maddenin gerçek yeri de var.
 */
export default function KorOyun({ slug, tohum: adresTohumu, arkadas }: {
  slug: string; tohum: string | null; arkadas: number[] | null;
}) {
  const dil = useDilim();
  const katalogda = katalogListesi(slug, dil)!;
  const tohumlu = tohumGerekli(katalogda);
  const [tohum, setTohum] = useState<string | null>(adresTohumu);
  /** Oyunun on maddesi; tohum gereken listede ilk "Başla"ya kadar yer tutucu (havuzun ilk onu). */
  const liste = useMemo(
    () => korOyunListesi(slug, tohum, dil)
      ?? { slug, simge: katalogda.simge, renk: katalogda.renk, ad: katalogda.ad, kayitlar: katalogda.havuz.slice(0, 10) },
    [slug, tohum, dil, katalogda],
  );
  const t = useMesajlar().kor;
  const n = liste.kayitlar.length;
  const [asama, setAsama] = useState<Asama>('giris');
  const [gelis, setGelis] = useState<number[]>([]);
  const [adim, setAdim] = useState(0);
  const [yuvalar, setYuvalar] = useState<(number | null)[]>(() => new Array(n).fill(null));
  /** Az önce dolan yuva: kısa bir parlama için. */
  const [yeniYuva, setYeniYuva] = useState<number | null>(null);
  const [kilit, setKilit] = useState(false);
  /** Kameralı oyun açık mı; anahtar "Yeniden çek"te kamerayı baştan kuruyor. */
  const [kamera, setKamera] = useState(false);
  const [kameraAnahtari, setKameraAnahtari] = useState(0);
  const kameraVar = useKameraVar();
  useOyunOlcumu(asama, { mod: 'kor', liste: slug, kamera, arkadas: !!arkadas });
  useDegerlendirmeAni(asama, !kamera);

  /** `yeni`: tekrar oynarken tohum gereken listede yeni on madde (arkadaşın bağlantısında aynı on madde kalıyor). */
  const basla = (yeni = false) => {
    titret('dokunus');
    // Tohumsuz arkadaş bağlantısı (havuzlar büyümeden önceki) ilk onla oynanıyor: tohum üretme.
    if (tohumlu && (yeni || (!tohum && !arkadas))) setTohum(rastgeleTohum());
    setGelis(karistir(Array.from({ length: n }, (_, i) => i)));
    setAdim(0);
    setYuvalar(new Array(n).fill(null));
    setYeniYuva(null);
    setAsama('oyun');
  };

  const yerlestir = (yuva: number) => {
    if (kilit || yuvalar[yuva] !== null || asama !== 'oyun') return;
    const kayit = gelis[adim];
    const yeni = [...yuvalar];
    yeni[yuva] = kayit;
    setYuvalar(yeni);
    setYeniYuva(yuva);
    titret(yuva === 0 ? 'sampiyon' : 'dokunus');
    // Kart çıkış animasyonu bitsin, sonra sıradaki gelsin.
    setKilit(true);
    setTimeout(() => {
      setKilit(false);
      if (adim + 1 >= n) {
        setAsama('sonuc');
        titret('basari');
      } else {
        setAdim(a => a + 1);
      }
    }, 380);
  };

  const sira = asama === 'sonuc' ? (yuvalar as number[]) : null;

  const kameraylaBasla = () => {
    basla(asama === 'sonuc' && !arkadas);
    setKameraAnahtari(n => n + 1);
    setKamera(true);
  };

  return (
    <div className="kor" style={{ '--kor': liste.renk } as React.CSSProperties}>
      <header className="kor-bar">
        <OyunGeri etiket={t.listeler} />
        {/* Girişte liste adı ortada büyük; başlıkta tekrarlanmasın. */}
        <span className="kor-bar-ad">
          <em>{t.ad}</em>
          {asama !== 'giris' && <strong><OyunSimgesi simge={liste.simge} boyut={18} /> {liste.ad}</strong>}
        </span>
        <span className="kor-bar-sayac" aria-live="polite">
          {asama === 'oyun' ? `${adim + 1}/${n}` : ''}
        </span>
      </header>

      {asama === 'giris' && (
        <KorGiris liste={liste} arkadas={arkadas} onBasla={() => basla()} onKamera={kameraVar ? kameraylaBasla : null} />
      )}

      {asama === 'oyun' && (
        <main className="kor-oyun">
          <div className="kor-sahne">
            {/* Anahtar her adımda değişiyor: kart yeniden doğup giriş animasyonunu oynatıyor. */}
            <div key={adim} className={`kor-kart${kilit ? ' is-gidiyor' : ''}`}>
              <span className="kor-kart-no">{t.kacinciKayit(adim + 1)}</span>
              <strong>{liste.kayitlar[gelis[adim]]}</strong>
            </div>
            <p className="kor-soru">{t.soru}</p>
          </div>

          <ol className="kor-yuvalar" aria-label={t.siralama}>
            {yuvalar.map((k, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={`kor-yuva${k !== null ? ' is-dolu' : ''}${yeniYuva === i ? ' is-yeni' : ''}${i === 0 ? ' is-bir' : ''}`}
                  onClick={() => yerlestir(i)}
                  disabled={k !== null || kilit}
                  aria-label={k !== null ? `${i + 1}. ${liste.kayitlar[k]}` : t.siraya(i + 1)}
                >
                  <i>{i + 1}</i>
                  <span>{k !== null ? liste.kayitlar[k] : ''}</span>
                </button>
              </li>
            ))}
          </ol>
        </main>
      )}

      {asama === 'sonuc' && sira && (
        <KorSonuc liste={liste} tohum={tohumlu ? tohum : null} sira={sira} arkadas={arkadas} onTekrar={() => basla(!arkadas)} />
      )}

      {kamera && asama !== 'giris' && (
        <KorKamera
          key={kameraAnahtari}
          etiket={liste.ad}
          renk={liste.renk}
          kayitlar={gelis.map(k => ({ ad: liste.kayitlar[k] }))}
          yuvalar={yuvalar.map(k => (k === null ? null : gelis.indexOf(k)))}
          adim={adim}
          kilit={kilit}
          bitti={asama === 'sonuc'}
          onYerlestir={yerlestir}
          adres={`${window.location.host}/oyna/kor/${liste.slug}`}
          dosyaAdi={t.kamera.dosyaAdi(liste.slug)}
          paylasimMetni={`${t.paylasimDuz(liste.ad)} ${paylasimKoku()}/oyna/kor/${liste.slug}${tohumlu && tohum ? `?t=${tohum}${dil === 'tr' ? '' : `&${DIL_PARAMETRE}=${dil}`}` : dil === 'tr' ? '' : `?${DIL_PARAMETRE}=${dil}`}`}
          onSonuc={() => setKamera(false)}
          onYenidenCek={kameraylaBasla}
          onKapat={() => setKamera(false)}
        />
      )}
    </div>
  );
}

function KorGiris({ liste, arkadas, onBasla, onKamera }: {
  liste: KorListe; arkadas: number[] | null; onBasla: () => void; onKamera: (() => void) | null;
}) {
  const t = useMesajlar().kor;
  return (
    <main className="kor-giris">
      <OyunSahnesi tur="kor" renk={liste.renk} simge={liste.simge} etiket={t.ad} maddeler={liste.kayitlar.slice(0, 4)} />
      <h1 className="kor-giris-baslik">{liste.ad}</h1>
      {arkadas && (
        <p className="kor-arkadas">
          {t.arkadas}
        </p>
      )}
      <ul className="kor-kurallar">
        <li><b>1</b><span>{t.kural1}</span></li>
        <li><b>2</b><span>{t.kural2[0]}<strong>{t.kural2[1]}</strong>{t.kural2[2]}</span></li>
        <li><b>3</b><span>{t.kural3}</span></li>
      </ul>
      <button type="button" className="btn-primary kor-basla" onClick={onBasla}>{t.basla}</button>
      {onKamera && <KameraDugmesi onKamera={onKamera} />}
    </main>
  );
}

function KorSonuc({ liste, tohum, sira, arkadas, onTekrar }: {
  liste: KorListe;
  /** Tohum gereken listede (doğru cevabı olanlar) oyunun tohumu; adrese ve görsele giriyor. */
  tohum: string | null;
  sira: number[];
  arkadas: number[] | null;
  onTekrar: () => void;
}) {
  const s = sonucYaz(sira);
  /** Adresin sorgusu: tohum (varsa) ve sonuç. */
  const sorgu = `${tohum ? `t=${tohum}&` : ''}s=${s}`;
  const t = useMesajlar().kor;
  /** Paylaşılan bağlantı ve görsel paylaşanın dilinde. */
  const dil = useDilim();
  const dilEki = dil === 'tr' ? '' : `&${DIL_PARAMETRE}=${dil}`;
  const { user } = useAuth();
  const [gorsel, setGorsel] = useState<File | null>(null);
  const [bildirim, setBildirim] = useState<string | null>(null);

  /** Doğru cevabı olan listede gerçek sıra: puan (yerindeki her madde 10) ve her maddenin gerçek yeri ile değeri. */
  const gercek = useMemo(() => {
    const k = katalogListesi(liste.slug, dil);
    if (!k?.dogru || !tohum) return null;
    const secim = oyunSecimi(k, tohum);
    const p = puanla(k.dogru, secim, sira);
    const yer = new Map(sira.map((m, i) => [m, p.gercekYer[i]]));
    const dogru = k.dogru;
    return {
      uyum: p.uyum,
      tamYerinde: p.tamYerinde,
      yer: (m: number) => (yer.get(m) ?? 0) + 1,
      deger: (m: number) => degerYaz(dogru.bicim, dogru.maddeler[secim[m]].deger, dil),
    };
  }, [liste.slug, tohum, sira, dil]);

  const uyum = useMemo(() => {
    if (!arkadas) return null;
    // Aynı on kayıt: aynı yere konan her kayıt 10 puan (`yerindeUyum`).
    return yerindeUyum(sira, arkadas);
  }, [sira, arkadas]);

  // Görsel sonuç ekranı açılınca hazırlanıyor: iOS paylaşım menüsünü yalnızca dokunuşun
  // hemen ardından açıyor, dokunuştan sonra indirmeye başlamak menüyü engellerdi.
  useEffect(() => {
    let iptal = false;
    fetch(sunucuAdresi(`/oyna/kor/${liste.slug}/gorsel?${sorgu}&${DIL_PARAMETRE}=${dil}`))
      .then(y => (y.ok ? y.blob() : Promise.reject(new Error(String(y.status)))))
      .then(b => { if (!iptal) setGorsel(new File([b], `${t.dosyaAdi(liste.slug)}.png`, { type: 'image/png' })); })
      .catch(() => { /* görsel yoksa yalnızca bağlantı paylaşılır */ });
    return () => { iptal = true; };
  }, [liste.slug, sorgu, dil, t]);

  useEffect(() => {
    if (!bildirim) return;
    const t = setTimeout(() => setBildirim(null), 2400);
    return () => clearTimeout(t);
  }, [bildirim]);

  const paylas = async () => {
    const url = `${paylasimKoku()}/oyna/kor/${liste.slug}?${sorgu}${dilEki}`;
    const metin = uyum !== null ? t.paylasimUyum(liste.ad, uyum) : t.paylasimDuz(liste.ad);
    try {
      if (gorsel && navigator.canShare?.({ files: [gorsel] })) {
        await navigator.share({ files: [gorsel], text: `${metin} ${url}` });
        olcumKaydet('paylasildi', { nereden: 'oyun', yol: 'dosya' });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: t.baslik(liste.ad), text: metin, url });
        olcumKaydet('paylasildi', { nereden: 'oyun', yol: 'menu' });
        return;
      }
      await navigator.clipboard.writeText(`${metin} ${url}`);
      olcumKaydet('paylasildi', { nereden: 'oyun', yol: 'kopya' });
      setBildirim(t.kopyalandi);
    } catch { /* menü kapatıldı */ }
  };

  const indir = () => {
    if (!gorsel) return;
    const u = URL.createObjectURL(gorsel);
    const a = document.createElement('a');
    a.href = u;
    a.download = gorsel.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <main className="kor-sonuc">
      <h1 className="kor-sonuc-baslik">{t.seninSiralaman}</h1>

      {uyum !== null && (
        <div className="kor-uyum">
          <strong>%{uyum}</strong>
          <span>
            <b>{uyumEtiketi(uyum)}</b>
            {t.uyumMetni(uyum)}
          </span>
        </div>
      )}

      {gercek && (
        <div className="kor-uyum">
          <strong>{yuzde(gercek.uyum, dil)}</strong>
          <span>
            <b>{t.gercekSirayla}</b>
            {t.gercekMetni(gercek.tamYerinde)}
          </span>
        </div>
      )}

      {(arkadas || gercek) && <p className="kor-lejant">{gercek ? t.gercekLejant : t.lejant}</p>}
      <ol className="kor-liste">
        {sira.map((k, i) => {
          const onun = arkadas ? arkadas.indexOf(k) + 1 : null;
          return (
            <li key={k} className={i === 0 ? 'is-bir' : ''} style={{ '--i': i } as React.CSSProperties}>
              <i>{i + 1}</i>
              <span>
                {liste.kayitlar[k]}
                {gercek && <small className="kor-liste-deger">{gercek.deger(k)}</small>}
              </span>
              {gercek
                ? <em className={gercek.yer(k) === i + 1 ? 'is-yerinde' : ''} title={t.gercekSirasi}>{gercek.yer(k) === i + 1 ? '✓' : `${gercek.yer(k)}.`}</em>
                : onun !== null && <em title={t.arkadasinSirasi}>{onun}.</em>}
            </li>
          );
        })}
      </ol>

      <div className="kor-islemler">
        <button type="button" className="btn-primary" onClick={paylas}>{t.paylas}</button>
        {gorsel && <button type="button" className="btn-quiet kor-indir" onClick={indir}>{t.gorseliIndir}</button>}
        <button type="button" className="btn-quiet" onClick={onTekrar}>{t.tekrar}</button>
        <Link href="/oyna" className="btn-quiet">{t.baskaListe}</Link>
      </div>

      <ModGecisi slug={liste.slug} simdiki="kor" />

      {/* Oturum açıksa kayıt çağrısı yerine listelere dönüş. */}
      <Link href="/" className="kor-davet">
        {user ? (
          <>
            <strong>{t.listelerimeDon}</strong>
            <span>{t.listelerimeDonAlt}</span>
          </>
        ) : (
          <>
            <strong>{t.listeKur}</strong>
            <span>{t.listeKurAlt}</span>
          </>
        )}
      </Link>

      {bildirim && <div className="toast" role="status">{bildirim}</div>}
    </main>
  );
}
