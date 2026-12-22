'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from 'react';
import { Item, Kategori } from '@/types/item';
import { deleteFotograf, uploadFotograf } from '@/lib/items';
import {
  hangisiBaslat, hangisiCevapla, hangisiGeriAl, hangisiKalanEnFazla, hangisiSiradaki, hangisiSonuc,
} from '@/lib/hangisi';
import { komsular } from '@/lib/podyum';
import { titret } from '@/lib/his';
import { hataMetni } from '@/lib/hata';
import { uyar } from '@/lib/pencere';
import { SINIR } from '@/lib/sinirlar';
import { messages } from '@/lib/i18n';
import { isBitti } from '@/lib/degerlendirme';
import { kaydet as olcumKaydet } from '@/lib/olcum';
import { maddeDurumu, type YerOzellikleri } from '@/lib/olcum-olaylar';
import Sheet from '../Sheet';
import Foto from './Foto';

/** Seçilen kart parlayıp öteki geri çekilirken geçen süre; sonra sıradaki soru. */
const SECIM_MS = 400;

type Adim = 'kimlik' | 'duello' | 'sonuc';

interface Sonuc {
  item: Item;
  /** Sıralamadaki konum (0'dan); bekleyenlere eklendiyse null. */
  konum: number | null;
  /** Madde girmeden önceki sıralama: komşuları göstermek için. */
  onceki: Item[];
}

/**
 * Ekle akışı (Kasım 2026, prototipten geldi): uygulamanın kalbi olan "dene, ekle, yerini bul" anı tam ekran ve
 * üç adım. 1) Fotoğraf ve ad (kategori varsa tek satır hap) — "Sırala" ya da "Sonraya bırak".
 * 2) "Hangisi daha iyi?" düellosu (`lib/hangisi.ts`); "Kendim yerleştireyim" en üst / en alt.
 * 3) Sonuç: kaçıncı oldu, komşuları; "Bir tane daha", "Not, kategori ekle" (eski form), "Bitti".
 * Bekleyen bir madde sıralamaya alınırken (`donusen`) ilk adım atlanıyor; sıralama boşsa akış hiç
 * açılmıyor (soracak bir şey yok), sayfa maddeyi doğrudan birinci yapıyor.
 */
export default function EkleAkisi({
  listeAdi, kategoriler, siralama, donusen, baslangicKategori, onKaydet, onAyrinti, onKapat,
}: {
  listeAdi: string;
  kategoriler: Kategori[];
  /** Sıralamanın şu anki hâli ("Bir daha asla" hariç), birinciden sona. */
  siralama: Item[];
  donusen?: Item | null;
  baslangicKategori?: string | null;
  onKaydet: (entry: Item, duzenlenen: Item | null, konum?: number) => Promise<Item>;
  onAyrinti: (item: Item) => void;
  onKapat: () => void;
}) {
  const p = messages().defter;
  const dosyaRef = useRef<HTMLInputElement>(null);

  const [adim, setAdim] = useState<Adim>(donusen ? 'duello' : 'kimlik');
  const [ad, setAd] = useState('');
  const [altAd, setAltAd] = useState('');
  const [foto, setFoto] = useState('');
  const [kategoriId, setKategoriId] = useState<string | null>(baslangicKategori ?? null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  /** Düelloya giren madde ve o anki sıralama (sorular sürerken sıralama değişmesin). */
  const [taslak, setTaslak] = useState<Item | null>(donusen ? { ...donusen, denendi: true } : null);
  const [anlik, setAnlik] = useState<Item[]>(siralama);
  const [durum, setDurum] = useState(() => hangisiBaslat(siralama.length));
  const [elle, setElle] = useState(false);
  /** Az önce dokunulan kart: kısa bir an parlıyor. */
  const [secim, setSecim] = useState<'yeni' | 'rakip' | null>(null);
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (zamanlayici.current) clearTimeout(zamanlayici.current); }, []);
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);

  /** Yüklenip kaydedilmeyen fotoğraf kapanışta siliniyor. */
  const kaydedilenFoto = useRef<string | null>(null);
  const kapat = () => {
    // Kayıt sürerken kapanırsa fotoğraf silinir, madde fotoğrafsız kalırdı.
    if (kaydediliyor) return;
    if (foto && foto !== kaydedilenFoto.current) void deleteFotograf(foto);
    onKapat();
  };

  const fotoSec = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setYukleniyor(true);
    try {
      const url = await uploadFotograf(file);
      if (foto && foto !== kaydedilenFoto.current) void deleteFotograf(foto);
      setFoto(url);
    } catch (err: unknown) {
      void uyar(messages().form.fotoHatasi(hataMetni(err)));
    } finally {
      setYukleniyor(false);
    }
  };

  const yeniMadde = (denendi: boolean): Item => ({
    id: '',
    list_id: '',
    category_id: kategoriId,
    ad: ad.trim(),
    alt_ad: altAd.trim() || null,
    fotograf_url: foto || null,
    notlar: null,
    ozellikler: {},
    denendi,
  });

  /** `yer`: düellodan geldiyse kaç soru soruldu, elle mi yerleştirildi (ölçüm). */
  const kaydet = async (madde: Item, konum: number | null, onceki: Item[], yer?: YerOzellikleri) => {
    setKaydediliyor(true);
    try {
      const kayit = await onKaydet(madde, donusen ?? null, konum ?? undefined);
      if (donusen) {
        olcumKaydet('bekleyen_siralandi', yer ?? { soru: 0, elle: false });
      } else {
        olcumKaydet('madde_eklendi', { yol: 'akis', durum: maddeDurumu(kayit), foto: !!kayit.fotograf_url });
        if (yer) olcumKaydet('yer_bulundu', yer);
      }
      kaydedilenFoto.current = kayit.fotograf_url ?? null;
      titret(konum === 0 && onceki.length > 0 ? 'sampiyon' : 'basari');
      setSonuc({ item: kayit, konum, onceki });
      setAdim('sonuc');
    } catch (err: unknown) {
      void uyar(messages().liste.hata(hataMetni(err)));
    } finally {
      setKaydediliyor(false);
    }
  };

  const siralaBasla = () => {
    if (!ad.trim()) return;
    const madde = yeniMadde(true);
    // Sıralama boşsa soracak bir şey yok: doğrudan birinci.
    if (siralama.length === 0) { void kaydet(madde, 0, []); return; }
    setTaslak(madde);
    setAnlik(siralama);
    setDurum(hangisiBaslat(siralama.length));
    setElle(false);
    setAdim('duello');
  };

  const sonrayaBirak = () => {
    if (!ad.trim()) return;
    void kaydet(yeniMadde(false), null, siralama);
  };

  const cevapla = (yeniDahaIyi: boolean) => {
    if (!taslak || kaydediliyor || secim || hangisiSiradaki(durum) === null) return;
    titret('dokunus');
    setSecim(yeniDahaIyi ? 'yeni' : 'rakip');
    zamanlayici.current = setTimeout(() => {
      const sonraki = hangisiCevapla(durum, yeniDahaIyi);
      setSecim(null);
      setDurum(sonraki);
      const konum = hangisiSonuc(sonraki);
      if (konum !== null) void kaydet(taslak, konum, anlik, { soru: sonraki.gecmis.length, elle: false });
    }, SECIM_MS);
  };

  const birDaha = () => {
    setAd(''); setAltAd(''); setFoto(''); setTaslak(null); setSonuc(null); setElle(false);
    kaydedilenFoto.current = null;
    setAdim('kimlik');
  };

  /** Madde yerini buldu, "Bitti": puan isteği için iyi bir an (`lib/degerlendirme.ts`). */
  const bitir = () => {
    isBitti();
    onKapat();
  };

  const orta = hangisiSiradaki(durum);
  const rakip = orta === null ? null : anlik[orta];
  const sorulan = durum.gecmis.length + 1;
  const enFazla = durum.gecmis.length + Math.max(1, hangisiKalanEnFazla(durum));

  const kart = (k: Pick<Item, 'ad' | 'alt_ad' | 'fotograf_url'>, yeniMi: boolean, sira?: number) => (
    <button
      type="button"
      className={`pt-duello-kart${yeniMi ? ' is-yeni' : ''}`}
      onClick={() => cevapla(yeniMi)}
      disabled={kaydediliyor}
      data-durum={secim ? ((secim === 'yeni') === yeniMi ? 'secildi' : 'geride') : undefined}
      key={yeniMi ? 'yeni' : `r-${orta}`}
    >
      <Foto item={k} className="pt-duello-foto" />
      <span className="pt-duello-etiket">{yeniMi ? p.yeni : `${(sira ?? 0) + 1}.`}</span>
      <span className="pt-duello-ad">{k.ad}{k.alt_ad && <small> {k.alt_ad}</small>}</span>
    </button>
  );

  return (
    <Sheet onClose={kapat} className="pt-akis" label={p.neDenedin(listeAdi)}>
      <header className="pt-akis-ust">
        <button type="button" className="pt-ikon" onClick={kapat} aria-label={p.akisKapat}>
          <i className="pt-x" aria-hidden="true">×</i>
        </button>
        <span className="pt-akis-baslik">
          {adim === 'duello' ? `${listeAdi} · ${p.soru(sorulan, enFazla)}` : listeAdi}
        </span>
        <span className="pt-ikon-yer" />
      </header>

      {adim === 'duello' && (
        <div className="pt-ilerleme" aria-hidden="true">
          <i style={{ width: `${Math.round((durum.gecmis.length / enFazla) * 100)}%` }} />
        </div>
      )}

      {adim === 'kimlik' && (
        <form className="pt-kimlik" onSubmit={(e) => { e.preventDefault(); siralaBasla(); }}>
          <h2 className="pt-akis-soru">{p.neDenedin(listeAdi)}</h2>
          <button
            type="button"
            className={`pt-foto-alan${foto ? ' has-foto' : ''}`}
            onClick={() => !yukleniyor && dosyaRef.current?.click()}
          >
            {foto
              ? <img src={foto} alt="" />
              : <span>{yukleniyor ? messages().genel.yukleniyor : p.fotoCek}</span>}
            {foto && <em>{p.fotoDegistir}</em>}
          </button>
          <input
            ref={dosyaRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files?.[0] && void fotoSec(e.target.files[0])}
          />
          <input
            className="pt-ad"
            placeholder={p.adIpucu}
            value={ad}
            onChange={(e) => setAd(e.target.value)}
            maxLength={SINIR.kayitAdi}
            aria-label={p.adIpucu}
          />
          <input
            className="pt-alt-ad"
            placeholder={p.altAdIpucu}
            value={altAd}
            onChange={(e) => setAltAd(e.target.value)}
            maxLength={SINIR.altAd}
            aria-label={p.altAdIpucu}
          />
          {kategoriler.length > 0 && (
            <div className="pt-haplar" role="group" aria-label={p.kategori}>
              {kategoriler.map(k => (
                <button
                  key={k.id}
                  type="button"
                  className={`pt-hap${kategoriId === k.id ? ' is-on' : ''}`}
                  aria-pressed={kategoriId === k.id}
                  onClick={() => setKategoriId(kategoriId === k.id ? null : k.id)}
                >
                  <i style={{ background: k.renk }} aria-hidden="true" />{k.ad}
                </button>
              ))}
            </div>
          )}
          <div className="pt-akis-alt">
            <button type="button" className="btn-quiet" onClick={sonrayaBirak} disabled={!ad.trim() || kaydediliyor || yukleniyor}>
              {p.sonrayaBirak}
            </button>
            <button type="submit" className="btn-primary" disabled={!ad.trim() || kaydediliyor || yukleniyor}>
              {kaydediliyor ? p.kaydediliyor : p.simdiSirala}
            </button>
          </div>
        </form>
      )}

      {adim === 'duello' && taslak && (
        <div className="pt-duello">
          <h2 className="pt-akis-soru">{p.hangisi}</h2>
          <p className="pt-akis-ipucu">{kaydediliyor ? p.kaydediliyor : p.dokun}</p>
          <div className="pt-duello-ikili">
            {/* Son cevaptan sonra rakip kalmıyor; kayıt bitene kadar yeni madde tek başına. */}
            {kart(taslak, true)}
            {rakip && kart(rakip, false, orta ?? 0)}
          </div>
          {elle ? (
            <div className="pt-elle">
              <button type="button" className="btn-quiet" onClick={() => void kaydet(taslak, 0, anlik, { soru: durum.gecmis.length, elle: true })} disabled={kaydediliyor || !!secim}>{p.enUste}</button>
              <button type="button" className="btn-quiet" onClick={() => void kaydet(taslak, anlik.length, anlik, { soru: durum.gecmis.length, elle: true })} disabled={kaydediliyor || !!secim}>{p.enAlta}</button>
            </div>
          ) : null}
          <div className="pt-duello-alt">
            {/* İlk soruda geri alınacak cevap yok: yer tutucu, "Kendim yerleştireyim" sağda kalsın. */}
            {durum.gecmis.length > 0
              ? <button type="button" className="acilir" onClick={() => setDurum(hangisiGeriAl)} disabled={kaydediliyor || !!secim}>{p.oncekiSoru}</button>
              : <span />}
            {!elle && <button type="button" className="acilir" onClick={() => setElle(true)}>{p.kendim}</button>}
          </div>
        </div>
      )}

      {adim === 'sonuc' && sonuc && (() => {
        if (sonuc.konum === null) {
          return (
            <div className="pt-sonuc">
              <p className="pt-sonuc-ad">{sonuc.item.ad}</p>
              <p className="pt-akis-ipucu">{p.bekleyeneGirdi}</p>
              <div className="pt-akis-alt">
                <button type="button" className="btn-quiet" onClick={onKapat}>{p.bitti}</button>
                <button type="button" className="btn-primary" onClick={birDaha}>{p.birDaha}</button>
              </div>
            </div>
          );
        }
        const yeniSiralama = [...sonuc.onceki];
        yeniSiralama.splice(sonuc.konum, 0, sonuc.item);
        const { ust, alt } = komsular(yeniSiralama, sonuc.konum);
        return (
          <div className="pt-sonuc">
            <div className={`pt-sonuc-kart${sonuc.konum === 0 && sonuc.onceki.length > 0 ? ' is-sampiyon' : ''}`}>
              <Foto item={sonuc.item} className="pt-sonuc-foto" />
              <p className="pt-sonuc-sira">{sonuc.konum + 1}.</p>
              {sonuc.konum === 0 && sonuc.onceki.length > 0 && <p className="pt-sonuc-sampiyon">{p.sampiyon}</p>}
              <p className="pt-sonuc-ad">{sonuc.item.ad}</p>
              <p className="pt-akis-ipucu">{p.girdi(listeAdi, sonuc.konum + 1)}</p>
            </div>
            {(ust || alt) && (
              <ul className="pt-komsular">
                {ust && <li><b>{sonuc.konum}.</b> {ust.ad}</li>}
                <li className="is-yeni"><b>{sonuc.konum + 1}.</b> {sonuc.item.ad}</li>
                {alt && <li><b>{sonuc.konum + 2}.</b> {alt.ad}</li>}
              </ul>
            )}
            <button type="button" className="acilir" onClick={() => onAyrinti(sonuc.item)}>{p.ayrintiEkle}</button>
            <div className="pt-akis-alt">
              <button type="button" className="btn-quiet" onClick={bitir}>{p.bitti}</button>
              {!donusen && <button type="button" className="btn-primary" onClick={birDaha}>{p.birDaha}</button>}
            </div>
          </div>
        );
      })()}
    </Sheet>
  );
}
