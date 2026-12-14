'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Item } from '@/types/item';
import { useListStore } from '@/hooks/useListStore';
import { listeleriTazele } from '@/hooks/useListeler';
import { useBildirim } from '@/hooks/useBildirim';
import { bosFiltre, filtreBos, filtreUygula, kategoriSayilari, bayrakSayilari } from '@/lib/filtre';
import { podyumaAyir } from '@/lib/podyum';
import { kademeBolumleri, kademeliMi } from '@/lib/kademe';
import { ziyaretiKaydet } from '@/lib/son-acilan';
import { duzenleAdresi } from '@/lib/site';
import { hataMetni } from '@/lib/hata';
import { onayla, uyar } from '@/lib/pencere';
import { messages } from '@/lib/i18n';
import FilterPanel from '../FilterPanel';
import ItemForm, { FormMode } from '../ItemForm';
import ListeAyarlariModal from '../ListeAyarlariModal';
import PaylasMenusu from '../PaylasMenusu';
import AramaKutusu from '../liste/AramaKutusu';
import { PaylasIkon } from '../liste/Ikonlar';
import Sheet from '../Sheet';
import ListeRayi from '../ListeRayi';
import EkleAkisi from './EkleAkisi';
import Foto from './Foto';
import { KademeRozet } from '../kademe/KademeParcalari';

const Ikon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const GERI = 'M15 5l-7 7 7 7';
const FILTRE = 'M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6';
const AYAR = 'M5 12h.01M12 12h.01M19 12h.01';
const KALEM = 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4';

/**
 * Listenin görünümü (`/liste?s=`; Kasım 2026'da prototipten geldi): sıralamanın kendisi içerik. Üstte
 * iri ad ve tek satırlık sayı, ilk üç fotoğraflı podyum, gerisi tek gruplu kartta numaralı satırlar
 * (tier list açıksa kademe başına bir kart); Bekleyenler katlı,
 * "Bir daha asla" açık. Kategori, arama, paylaşım, ayarlar ve düzenleme başlıktaki ikonların arkasında.
 * Ekleme yüzen düğmeden tam ekran akışa (`EkleAkisi`). Sürükleyerek sıralama, Tier, seçim ve toplu
 * işlemler düzenleme ekranında (`/liste/duzenle`, kalem ikonu). Masaüstünde sol ray.
 */
export default function ListeGorunumu({ slug }: { slug: string }) {
  const m = messages();
  const p = m.defter;
  const magaza = useListStore(slug);
  const { liste, kategoriler, items, loading, error, load, saveEntry, removeEntry } = magaza;
  const siralama = magaza.denenenler;
  const asla = magaza.aslaListesi;
  const bekleyen = magaza.istekListesi;
  const alanlar = useMemo(() => liste?.alanlar ?? [], [liste]);
  const listeAdi = liste?.ad ?? m.liste.yedekAd;

  const [filtre, setFiltre] = useState(bosFiltre);
  const [filtreAcik, setFiltreAcik] = useState(false);
  const [ayarlarAcik, setAyarlarAcik] = useState(false);
  const [paylasAcik, setPaylasAcik] = useState(false);
  const [akis, setAkis] = useState<{ donusen: Item | null } | null>(null);
  const [form, setForm] = useState<{ item: Item; mode: FormMode } | null>(null);
  const [bildirim, setBildirim] = useBildirim();
  /** Adresle gelen istekler: `&sekme=denenmemis` Bekleyenler'i açık getiriyor, `&ayarlar=1` ayarları açıyor,
   *  `&ekle=1` (alt menüdeki "Ekle" → `ListeSecici`) liste yüklenince ekle akışını açıyor. Tek seferlik
   *  olanlar adresten siliniyor ki yenilemede tekrar açılmasın. */
  const [bekleyenAcik, setBekleyenAcik] = useState(false);
  const [ekleIstegi, setEkleIstegi] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- adres yalnızca istemcide okunabiliyor
    if (params.get('sekme') === 'denenmemis') setBekleyenAcik(true);
    if (params.has('ayarlar')) setAyarlarAcik(true);
    if (params.has('ekle')) setEkleIstegi(true);
    if (params.has('ayarlar') || params.has('ekle')) {
      params.delete('ayarlar');
      params.delete('ekle');
      window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
    }
  }, []);
  const hazir = !!liste;
  useEffect(() => {
    if (!ekleIstegi || !hazir) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- liste yüklenince bir kez
    setAkis({ donusen: null });
    setEkleIstegi(false);
  }, [ekleIstegi, hazir]);

  const listeId = liste?.id;
  useEffect(() => { if (listeId) ziyaretiKaydet(listeId); }, [listeId]);

  const denenenTum = useMemo(() => [...siralama, ...asla], [siralama, asla]);
  const filtreli = !filtreBos(filtre);
  const siraNo = useMemo(() => new Map(siralama.map((i, n) => [i.id, n + 1])), [siralama]);
  const gorunen = useMemo(() => filtreUygula(siralama, filtre), [siralama, filtre]);
  const { podyum, kalan } = useMemo(() => podyumaAyir(siralama), [siralama]);
  const kademeler = liste?.kademeler;
  /** Tier list açıksa podyumun altı kademe başına bir kart; değilse tek bölüm, başlıksız. */
  const bolumler = useMemo(
    () => kademeliMi(kademeler) ? kademeBolumleri(kalan, kademeler) : [{ kademe: null, yerler: kalan }],
    [kalan, kademeler],
  );
  const gorunenAsla = useMemo(() => filtreUygula(asla, filtre), [asla, filtre]);
  const gorunenBekleyen = useMemo(() => filtreUygula(bekleyen, filtre), [bekleyen, filtre]);

  const kaydet = async (entry: Item, duzenlenen: Item | null, konum?: number) => {
    const kayit = await saveEntry(entry, duzenlenen, konum);
    listeleriTazele();
    return kayit;
  };

  /** Bekleyeni sıralamaya alma: sıralama boşsa soracak bir şey yok, doğrudan birinci. */
  const siralaBekleyen = async (item: Item) => {
    if (siralama.length > 0) { setAkis({ donusen: item }); return; }
    try {
      await kaydet({ ...item, denendi: true }, item, 0);
      setBildirim(m.liste.siralamayaEklendi(item.ad));
    } catch (e: unknown) {
      void uyar(m.liste.hata(hataMetni(e)));
    }
  };

  const sil = async (item: Item) => {
    if (!(await onayla({ metin: p.silinsinMi(item.ad), onay: p.sil, tehlikeli: true }))) return;
    try {
      await removeEntry(item);
      listeleriTazele();
      setForm(null);
    } catch (e: unknown) {
      void uyar(m.liste.silmeHatasi(hataMetni(e)));
    }
  };

  const paylas = () => {
    if (!liste) return;
    if (liste.paylasim_kodu) setPaylasAcik(true);
    else setAyarlarAcik(true);
  };

  const satir = (item: Item, sira: number | null, ek?: React.ReactNode) => (
    <li key={item.id} className="pt-satir">
      <button type="button" className="pt-satir-ana" onClick={() => setForm({ item, mode: item.denendi ? 'siralama' : 'istek' })}>
        {sira !== null && <span className="pt-sira">{sira}</span>}
        <Foto item={item} className="pt-kucuk-foto" />
        <span className="pt-satir-ad">{item.ad}{item.alt_ad && <small> {item.alt_ad}</small>}</span>
      </button>
      {ek}
    </li>
  );

  return (
    <div className="app app-ana pt-app">
      {/* Masaüstünde sol ray (ana ekranla aynı); telefonda CSS gizliyor. */}
      <ListeRayi aktifSlug={slug} />
      <div className="pt-sayfa">
        <header className="pt-ust">
          <Link href="/" className="pt-ikon" aria-label={p.geri}><Ikon d={GERI} /></Link>
          <span className="pt-ust-yan">
            <button type="button" className={`pt-ikon${filtreli ? ' is-on' : ''}`} onClick={() => setFiltreAcik(true)} aria-label={p.filtre}><Ikon d={FILTRE} /></button>
            <button type="button" className="pt-ikon" onClick={paylas} aria-label={p.paylas}>{PaylasIkon}</button>
            <Link href={duzenleAdresi(slug)} className="pt-ikon" aria-label={p.duzenle} title={p.duzenle}><Ikon d={KALEM} /></Link>
            <button type="button" className="pt-ikon" onClick={() => setAyarlarAcik(true)} aria-label={p.ayarlar}><Ikon d={AYAR} /></button>
          </span>
        </header>

        <div className="pt-bas">
          <h1 className="pt-baslik">{listeAdi}</h1>
          {liste && <p className="pt-alt-baslik">{p.altBaslik(siralama.length, bekleyen.length)}</p>}
        </div>

        {error && <div className="alert">{error}<button type="button" onClick={load}>{m.ana.tekrarDene}</button></div>}

        {!loading && liste && siralama.length === 0 && (
          <div className="pt-bos">
            <p className="pt-bos-baslik">{p.bosBaslik}</p>
            <p>{p.bosMetin}</p>
          </div>
        )}

        {filtreli ? (
          <>
            <p className="pt-filtre-not">
              {p.filtreliNot(gorunen.length, siralama.length)}
              <button type="button" className="acilir" onClick={() => setFiltre(bosFiltre())}>{p.filtreTemizle}</button>
            </p>
            <ol className="pt-satirlar">{gorunen.map(i => satir(i, siraNo.get(i.id) ?? null))}</ol>
          </>
        ) : (
          <>
            {podyum.length > 0 && (
              <ol className="pt-podyum">
                {podyum.map(({ kayit, sira }) => (
                  <li key={kayit.id} className="pt-podyum-yer" data-sira={sira}>
                    <button type="button" onClick={() => setForm({ item: kayit, mode: 'siralama' })}>
                      <span className="pt-podyum-basamak">
                        <Foto item={kayit} className="pt-podyum-foto" />
                        <span className="pt-podyum-sira">{sira}</span>
                      </span>
                      <span className="pt-podyum-ad">{kayit.ad}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {bolumler.map(({ kademe, yerler }) => (
              <section key={kademe?.anahtar ?? '-'} className="pt-bolum">
                {kademeliMi(kademeler) && (
                  <h2 className="pt-bolum-baslik">
                    <KademeRozet kademe={kademe} kademeler={kademeler} boyut="kucuk" />
                    {!kademe && <span>{m.kademe.kademesiz}</span>}
                  </h2>
                )}
                <ol className="pt-satirlar" start={yerler[0]?.sira}>{yerler.map(({ kayit, sira }) => satir(kayit, sira))}</ol>
              </section>
            ))}
          </>
        )}

        {gorunenBekleyen.length > 0 && (
          <details className="pt-katli" open={filtreli || bekleyenAcik || undefined}>
            <summary>{p.bekleyenler(gorunenBekleyen.length)}</summary>
            <ul className="pt-satirlar">
              {gorunenBekleyen.map(i => satir(i, null,
                <button type="button" className="pt-sirala" onClick={() => void siralaBekleyen(i)}>{p.sirala}</button>))}
            </ul>
          </details>
        )}

        {gorunenAsla.length > 0 && (
          // Açık doğuyor (sahibinin önerisi): sıralamanın doğal devamı, sevmediklerin de görünsün.
          <details className="pt-katli" open>
            <summary>{p.asla(gorunenAsla.length)}</summary>
            <ul className="pt-satirlar is-asla">{gorunenAsla.map(i => satir(i, null))}</ul>
          </details>
        )}

        {liste && (
          <button type="button" className="pt-ekle" onClick={() => setAkis({ donusen: null })}>
            <span aria-hidden="true">+</span> {p.ekle(listeAdi)}
          </button>
        )}

        {akis && liste && (
          <EkleAkisi
            listeAdi={listeAdi}
            kategoriler={kategoriler}
            siralama={siralama}
            donusen={akis.donusen}
            baslangicKategori={filtre.kategoriler.size === 1 ? [...filtre.kategoriler][0] : null}
            onKaydet={kaydet}
            onAyrinti={(item) => { setAkis(null); setForm({ item, mode: item.denendi ? 'siralama' : 'istek' }); }}
            onKapat={() => setAkis(null)}
          />
        )}

        {filtreAcik && (
          <Sheet onClose={() => setFiltreAcik(false)} className="form-screen-short" label={p.filtreBaslik}>
            <header className="form-screen-header">
              <span className="form-screen-header-spacer" />
              <h2 className="form-screen-title">{p.filtreBaslik}</h2>
              <span className="form-screen-header-spacer" />
            </header>
            <div className="form-screen-body pt-filtre-govde">
              <AramaKutusu metin={filtre.metin} onChange={(metin) => setFiltre(f => ({ ...f, metin }))} />
              <FilterPanel
                instanceId="pt-filtre"
                layout="stack"
                kategoriler={kategoriler}
                alanlar={alanlar}
                filtre={filtre}
                onChange={setFiltre}
                kategoriSayilari={kategoriSayilari(denenenTum)}
                bayrakSayilari={bayrakSayilari(denenenTum, alanlar)}
                kategorisizAdet={denenenTum.filter(i => !i.category_id).length}
              />
              <div className="form-screen-actions">
                <button type="button" className="btn-quiet" onClick={() => setFiltre(bosFiltre())}>{p.filtreTemizle}</button>
                <button type="button" className="btn-primary" onClick={() => setFiltreAcik(false)}>{p.bitti}</button>
              </div>
            </div>
          </Sheet>
        )}

        {form && (
          <ItemForm
            key={form.item.id}
            isOpen
            editingItem={form.item}
            mode={form.mode}
            listeAdi={listeAdi}
            kategoriler={kategoriler}
            alanlar={alanlar}
            existingItems={siralama}
            kayitSayisi={items.length}
            onClose={() => setForm(null)}
            onSave={async (entry, konum) => {
              try {
                await kaydet(entry, form.item, konum);
                setForm(null);
              } catch (e: unknown) {
                void uyar(m.liste.hata(hataMetni(e)));
              }
            }}
            onDelete={() => void sil(form.item)}
          />
        )}

        {paylasAcik && liste && (
          <PaylasMenusu
            liste={liste}
            korAdet={siralama.length + asla.length}
            onClose={() => setPaylasAcik(false)}
            onAyarlar={() => { setPaylasAcik(false); setAyarlarAcik(true); }}
            onBildirim={setBildirim}
          />
        )}

        {ayarlarAcik && liste && (
          <ListeAyarlariModal
            liste={liste}
            kategoriler={kategoriler}
            items={items}
            onChanged={load}
            onClose={() => setAyarlarAcik(false)}
          />
        )}

        {bildirim && <div className="toast" role="status">{bildirim}</div>}
      </div>
    </div>
  );
}
