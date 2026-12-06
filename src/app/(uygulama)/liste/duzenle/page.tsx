'use client';

import React, { Suspense, useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Item } from '@/types/item';
import {
  KATEGORISIZ, bosFiltre, filtreBos, filtreUygula, kategoriSayilari, bayrakSayilari,
} from '@/lib/filtre';
import { useListStore } from '@/hooks/useListStore';
import { listeleriTazele } from '@/hooks/useListeler';
import { useGorunum, useKademeGorunumu } from '@/hooks/useGorunum';
import { kademeGruplari } from '@/lib/kademe';
import { KademeSecici, KademeTablosu } from '@/components/kademe/KademeParcalari';
import { useBildirim } from '@/hooks/useBildirim';
import { useSecim } from '@/hooks/useSecim';
import { TopluBlok, topluKaydet, topluKayitSayisi } from '@/lib/toplu';
import { hataMetni } from '@/lib/hata';
import { uploadFotograf, deleteFotograf, kademeleriAc } from '@/lib/items';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useTac } from '@/hooks/useTac';
import FilterPanel from '@/components/FilterPanel';
import DetailPane from '@/components/DetailPane';
import WishlistPanel from '@/components/WishlistPanel';
import ItemForm, { FormMode } from '@/components/ItemForm';
import ListeRayi, { RayKategorileri } from '@/components/ListeRayi';
import AramaKutusu from '@/components/liste/AramaKutusu';
import ListeAyarlariModal from '@/components/ListeAyarlariModal';
import PaylasMenusu from '@/components/PaylasMenusu';
import { BosSahne } from '@/components/Sahne';
import { IskeletSatirlar } from '@/components/Iskelet';
import SiralamaListesi from '@/components/liste/SiralamaListesi';
import SecimCubugu from '@/components/liste/SecimCubugu';
import { PaylasIkon } from '@/components/liste/Ikonlar';
import ListeBasligi from '@/components/liste/ListeBasligi';
import ListeAraci, { SiraTierSecici, type Sekme } from '@/components/liste/ListeAraci';
import ListeAltMenusu from '@/components/liste/ListeAltMenusu';
import { uyar } from '@/lib/pencere';
import { useGeriAlinabilirSilme } from '@/hooks/useGeriAlinabilirSilme';
import { messages } from '@/lib/i18n';
import { duzenleAdresi } from '@/lib/site';
import { ziyaretiKaydet } from '@/lib/son-acilan';
import { kaydet as olcumKaydet } from '@/lib/olcum';

/** Açık sekme adreste: Denenmemiş `&sekme=denenmemis`, sıralama yalın adres. */
const sekmeAdresi = (slug: string, sekme: Sekme) =>
  duzenleAdresi(slug) + (sekme === 'sirada' ? '&sekme=denenmemis' : '');

/**
 * Bir listenin düzenleme ekranı: `/liste/duzenle?s=<slug>` (Kasım 2026'ya kadar listenin tek ekranıydı).
 * Görünüm artık `/liste` (`components/defter/ListeGorunumu`); burada sürükleyerek sıralama, Tier,
 * seçim modu ve toplu işlemler. Başlıktaki geri görünüme dönüyor. Sorgu parametresi, çünkü uygulama paketi statik
 * (kullanıcının liste adları derlemede bilinemiyor); webde eski `/l/<slug>` buraya yönlendiriyor.
 * `useSearchParams` statik çizimde Suspense sınırı istiyor.
 */
export default function ListePage() {
  return (
    <Suspense fallback={null}>
      <ListeAnahtari />
    </Suspense>
  );
}

/**
 * Başka bir listeye geçince ekran baştan kuruluyor (eski `/l/[slug]` adresindeki gibi): sekme,
 * filtre, seçim ve açık pencereler önceki listeden taşınmasın.
 */
function ListeAnahtari() {
  const slug = useSearchParams().get('s') ?? '';
  return <ListeSayfasi key={slug} SLUG={slug} />;
}

function ListeSayfasi({ SLUG }: { SLUG: string }) {
  const isDesktop = useIsDesktop();
  const m = messages();
  const t = m.liste;
  const magaza = useListStore(SLUG);
  const {
    liste, kategoriler, kademeler, items,
    loading, error, isSaving,
    load, saveEntry, removeEntry, reorder, kademeTasi,
  } = magaza;

  /** Silinen kayıt birkaç saniye "Geri al" için bekliyor; o sürede hiçbir yerde görünmüyor. */
  const silme = useGeriAlinabilirSilme({
    sil: async (item: Item) => {
      try {
        await removeEntry(item);
        listeleriTazele();
      } catch (e: unknown) {
        void uyar(t.silmeHatasi(hataMetni(e)));
        void load();
      }
    },
    // Bekleme sırasında bir sürükleme kaydı yerel durumdan düşürmüş olabilir: geri gelsin diye baştan oku.
    geriAlindi: (item: Item) => { if (!items.some(i => i.id === item.id)) void load(); },
  });
  const silinenId = silme.bekleyen?.id;
  const ranked = useMemo(
    () => magaza.denenenler.filter(i => i.id !== silinenId), [magaza.denenenler, silinenId]);
  const aslaListesi = useMemo(
    () => magaza.aslaListesi.filter(i => i.id !== silinenId), [magaza.aslaListesi, silinenId]);
  const istekListesi = useMemo(
    () => magaza.istekListesi.filter(i => i.id !== silinenId), [magaza.istekListesi, silinenId]);

  const alanlar = useMemo(() => liste?.alanlar ?? [], [liste]);
  const taclanan = useTac(ranked[0]?.id, SLUG, !loading);

  const [filtre, setFiltre] = useState(bosFiltre);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** Bekleyenler ayrı bir route değil, aynı sayfanın ikinci sekmesi. */
  const [sekme, setSekme] = useState<Sekme>('siralama');

  const { gorunum, gorunumSec, kart: kartGorunum } = useGorunum(isDesktop);
  const [kademeGorunumuTercihi, kademeGorunumuSec] = useKademeGorunumu();
  /** "Dokun, kademeyi seç" penceresi açık olan kayıt. */
  const [kademesiSecilen, setKademesiSecilen] = useState<Item | null>(null);
  const [bildirim, setBildirim] = useBildirim();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('siralama');
  const [formSekmesi, setFormSekmesi] = useState<'tek' | 'toplu'>('tek');
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  /** Liste ayarları popup'ı. Başka bir listenin ayar simgesinden ya da yeni liste
   *  açılışından `?ayarlar=1` ile gelinirse açık doğuyor. `?sekme=denenmemis`
   *  ikinci sekmeyle açıyor; sekme değiştikçe adres de değişiyor (`sekmeSec`), böylece
   *  yenileme ve paylaşılan bağlantı aynı sekmede açılıyor. */
  const [ayarlarAcik, setAyarlarAcik] = useState(false);
  const [paylasMenusu, setPaylasMenusu] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('ayarlar') && !params.has('sekme')) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (params.has('ayarlar')) setAyarlarAcik(true);
    if (params.get('sekme') === 'denenmemis') setSekme('sirada');
    // `ayarlar` adreste kalırsa yenilemede popup yeniden açılırdı; `sekme` kalıyor.
    if (params.has('ayarlar')) window.history.replaceState(null, '', sekmeAdresi(SLUG, params.get('sekme') === 'denenmemis' ? 'sirada' : 'siralama'));
  }, [SLUG]);

  // Ana ekranda son açılan listeler üstte (`lib/son-acilan.ts`); ziyaret yalnızca bu cihazda.
  const listeId = liste?.id;
  useEffect(() => { if (listeId) ziyaretiKaydet(listeId); }, [listeId]);
  useEffect(() => { if (listeId) olcumKaydet('duzenleme_acildi', {}); }, [listeId]);

  /* ── Derived data ────────────────────────────────── */
  const visible = useMemo(() => filtreUygula(ranked, filtre), [ranked, filtre]);
  const visibleAsla = useMemo(() => filtreUygula(aslaListesi, filtre), [aslaListesi, filtre]);
  const gorunenIstek = useMemo(() => filtreUygula(istekListesi, filtre), [istekListesi, filtre]);
  const canReorder = filtreBos(filtre);

  /** Sayılar "Bir daha asla" bölümünü de sayıyor: onlar da denenmiş kayıtlar. */
  const denenenTum = useMemo(() => [...ranked, ...aslaListesi], [ranked, aslaListesi]);
  const total = denenenTum.length;
  const katSayilari = useMemo(() => kategoriSayilari(denenenTum), [denenenTum]);
  const baySayilari = useMemo(() => bayrakSayilari(denenenTum, alanlar), [denenenTum, alanlar]);


  const selectedItem = useMemo(
    () => [...denenenTum, ...istekListesi].find(i => i.id === selectedId) ?? null,
    [denenenTum, istekListesi, selectedId]
  );
  // Bekleyen kaydın sırası yok; panel #numarayı o zaman göstermiyor.
  const selectedRank = useMemo(() => {
    if (!selectedItem?.denendi) return null;
    const i = ranked.findIndex(r => r.id === selectedItem.id);
    return i === -1 ? null : i + 1;
  }, [ranked, selectedItem]);
  /** Detay panelindeki "Sıralamadaki yeri": seçili kaydın bir üstü ve bir altı. */
  const komsular = useMemo(() => {
    if (selectedRank === null) return null;
    return { ust: ranked[selectedRank - 2] ?? null, alt: ranked[selectedRank] ?? null };
  }, [ranked, selectedRank]);

  /** Seçim modunda "Tümünü seç"in kapsamı: açık sekmede filtreye uyan kayıtlar. */
  const gorunenKayitlar = sekme === 'sirada' ? gorunenIstek : [...visible, ...visibleAsla];
  const secimModu = useSecim({ magaza, gorunenKayitlar, bildir: setBildirim });
  const { secim } = secimModu;
  /** Açık sekmede kategorisi olmayan kayıtlar — filtre şeridindeki "Kategorisiz" hapının sayısı. */
  const kategorisizAdet = (sekme === 'sirada' ? istekListesi : denenenTum).filter(i => !i.category_id).length;
  const secili = (id: string) => (secim ? secim.has(id) : selectedId === id);
  /** Kademe görünümü: kademeler açık, sıralama sekmesi ve seçim modu kapalı. */
  const kademeGorunumu = !!kademeler && kademeGorunumuTercihi && sekme === 'siralama' && !secim;
  const [kademeAciliyor, setKademeAciliyor] = useState(false);

  /** "1→n / Tier" seçicisi. Kademeler kapalıyken "Tier" onları açıp sıralamayı S–D'ye dağıtıyor. */
  const siraTierSec = async (tier: boolean) => {
    if (!tier || kademeler) { kademeGorunumuSec(tier); return; }
    if (!liste || kademeAciliyor) return;
    setKademeAciliyor(true);
    try {
      await kademeleriAc(liste.id, items);
      await load();
      kademeGorunumuSec(true);
      setBildirim(m.kademe.acildi);
      listeleriTazele();
    } catch (e: unknown) {
      void uyar(m.kademe.acilamadi(hataMetni(e)));
    } finally {
      setKademeAciliyor(false);
    }
  };
  /** Seçicinin değeri: sıralama sekmesinde ve kayıt varken; kademeler kapalıysa "1→n". */
  const siraTierDegeri = sekme === 'siralama' && total > 0 ? !!kademeler && kademeGorunumuTercihi : undefined;

  const handleRowSelect = (item: Item) => {
    if (secim) { secimModu.degistir(item.id); return; }
    if (isDesktop) setSelectedId(prev => (prev === item.id ? null : item.id));
    else openForm(item.denendi ? 'siralama' : 'istek', item);
  };

  const sekmeSec = (next: Sekme) => {
    setSekme(next);
    window.history.replaceState(null, '', sekmeAdresi(SLUG, next));
    setSelectedId(null);
    // Seçim sekmeye ait: diğer sekmedeki görünmeyen kayıtlar yanlışlıkla taşınmasın.
    secimModu.temizle();
  };

  /* ── Form ────────────────────────────────────────── */
  const openForm = (mode: FormMode, item: Item | null = null, ilk: 'tek' | 'toplu' = 'tek') => {
    setFormMode(mode);
    setFormSekmesi(ilk);
    setEditingItem(item);
    setIsFormOpen(true);
  };
  const closeForm = () => { setIsFormOpen(false); setEditingItem(null); };
  const openAdd = () => openForm('siralama');

  const handleSave = async (entry: Item, targetIndex?: number) => {
    try {
      const saved = await saveEntry(entry, editingItem, targetIndex);
      if (saved.denendi && !editingItem?.denendi) setSelectedId(saved.id);
      // Formda "Denedim / Henüz denemedim" seçildiği için yeni kayıt açık olmayan sekmeye de
      // düşebiliyor: nereye gittiği söylensin, kayıt kaybolmuş gibi görünmesin.
      if (!editingItem) {
        if (!saved.denendi && sekme === 'siralama') setBildirim(t.denenmemiseEklendi(saved.ad));
        else if (saved.denendi && sekme === 'sirada') setBildirim(t.siralamayaEklendi(saved.ad));
      } else if (!editingItem.denendi && saved.denendi) {
        // "Denedim": kayıt sıralamaya geçti. Bekleyen kalmadıysa boş sekmede bırakmak yerine
        // sıralamaya dön (sekme de kayboluyor); kalanlar varsa yerinde kal, bildirim söylesin.
        setBildirim(t.siralamayaEklendi(saved.ad));
        if (!istekListesi.some(i => i.id !== saved.id)) {
          sekmeSec('siralama');
          setSelectedId(saved.id); // sekmeSec seçimi temizliyor; masaüstünde yeni yeri açık kalsın
        }
      }
      // Kayıt eklendi ya da bekleyenlerden sıralamaya geçti: raydaki sayı da değişti.
      listeleriTazele();
      closeForm();
    } catch (e: unknown) {
      void uyar(t.hata(hataMetni(e)));
    }
  };

  /** Toplu sekmesi: kayıtlar sıralamanın altına eklenir, sonra veri baştan okunur. */
  const handleTopluSave = async (bloklar: TopluBlok[], denendi: boolean) => {
    if (!liste) return;
    const sonSira = items.reduce((max, i) => Math.max(max, i.sira ?? 0), -1);
    await topluKaydet({ liste, kategoriler, bloklar, baslangicSira: sonSira + 1, denendi });
    await load();
    listeleriTazele();
    const adet = topluKayitSayisi(bloklar);
    if (!denendi && sekme === 'siralama') setBildirim(t.topluDenenmemiseEklendi(adet));
    else if (denendi && sekme === 'sirada') setBildirim(t.topluSiralamayaEklendi(adet));
  };

  /**
   * Detay panelinden doğrudan fotoğraf: yükle, kaydı güncelle. Düzenleme yolundan
   * geçtiği için eski fotoğrafı saveEntry depodan siliyor; kayıt güncellenemezse
   * yeni yüklenen dosya yetim kalmasın diye geri siliniyor.
   */
  const handleFotograf = async (item: Item, file: File) => {
    const url = await uploadFotograf(file);
    try {
      await saveEntry({ ...item, fotograf_url: url }, item);
    } catch (e: unknown) {
      void deleteFotograf(url);
      throw e;
    }
  };

  /** Onay sormuyor: kayıt hemen gizleniyor, birkaç saniye "Geri al" bekliyor, sonra siliniyor. */
  const handleDelete = (item: Item) => {
    silme.baslat(item);
    setSelectedId(prev => (prev === item.id ? null : prev));
    closeForm();
  };

  const aramaDegistir = (metin: string) => setFiltre(f => ({ ...f, metin }));

  /** Masaüstü rayında açık listenin kategori ağacı: açık sekmenin sayılarıyla. */
  const raySekmeKayitlari = sekme === 'sirada' ? istekListesi : denenenTum;
  const rayKategorileri: RayKategorileri = {
    kategoriler,
    sayilar: kategoriSayilari(raySekmeKayitlari),
    toplam: raySekmeKayitlari.length,
    kategorisizAdet,
    secili: filtre.kategoriler.size === 1 ? [...filtre.kategoriler][0] : null,
    onSec: (id) => setFiltre(f => ({ ...f, kategoriler: new Set(id ? [id] : []) })),
  };

  /* ── Seçim modu ──────────────────────────────────── */
  const secimAc = () => { setSelectedId(null); secimModu.ac(); };

  /** Liste ayarlarındaki "Şimdi ata" köprüsü: kategorisiz kayıtları süzüp seçim modunu açar. */
  const kategorisizAta = () => {
    setAyarlarAcik(false);
    setSekme(denenenTum.some(i => !i.category_id) ? 'siralama' : 'sirada');
    setFiltre({ ...bosFiltre(), kategoriler: new Set([KATEGORISIZ]) });
    secimAc();
  };

  const renderFilterPanel = (instanceId: string, layout: 'stack' | 'inline') => (
    <FilterPanel
      instanceId={instanceId}
      layout={layout}
      kategoriler={kategoriler}
      alanlar={alanlar}
      filtre={filtre}
      onChange={setFiltre}
      kategoriSayilari={katSayilari}
      bayrakSayilari={baySayilari}
      kategorisizAdet={kategorisizAdet}
    />
  );

  const listeAdi = liste?.ad ?? t.yedekAd;

  /**
   * Başlıktaki Paylaş: liste paylaşılıyorsa bağlantı ya da story görseli menüsü
   * (`PaylasMenusu`); paylaşılmıyorsa bağlantı oluşturulabilsin diye ayarlar.
   */
  const paylas = () => {
    if (!liste) return;
    if (!liste.paylasim_kodu) { setAyarlarAcik(true); return; }
    setPaylasMenusu(true);
  };

  const listBody = (() => {
    if (loading) return <IskeletSatirlar />;
    if (!liste) {
      return (
        <div className="state-empty">
          <p className="state-empty-title">{t.bulunamadi}</p>
          <p>{t.bulunamadiMetin(SLUG)}</p>
          <Link href="/" className="btn-primary">{t.listelerimeDon}</Link>
        </div>
      );
    }
    if (sekme === 'sirada') {
      if (istekListesi.length > 0 && gorunenIstek.length === 0) {
        return (
          <div className="state-empty">
            <p className="state-empty-title">{t.eslesenYok}</p>
            <p>{filtre.metin.trim() ? t.araSonucYok(filtre.metin.trim()) : t.filtreBekleyenYok}</p>
          </div>
        );
      }
      return (
        <WishlistPanel
          items={gorunenIstek}
          kategoriler={kategoriler}
          alanlar={alanlar}
          selectedId={selectedId}
          onSelect={handleRowSelect}
          onTried={(item) => openForm('denedim', item)}
          onAdd={() => openForm('istek')}
          kart={kartGorunum}
          secimModu={!!secim}
          secililer={secim}
        />
      );
    }

    if (total === 0) {
      return (
        <div className="state-empty">
          <BosSahne tur="siralama" />
          <p className="state-empty-title">{t.bosBaslik}</p>
          <p>{t.bosMetin}</p>
          <button type="button" className="btn-primary" onClick={openAdd}>{t.ilkKayit}</button>
          <button type="button" className="acilir" onClick={() => openForm('siralama', null, 'toplu')}>{t.cokluYaz}</button>
        </div>
      );
    }
    if (visible.length === 0 && visibleAsla.length === 0) {
      return (
        <div className="state-empty">
          <p className="state-empty-title">{t.eslesenYok}</p>
          <p>{filtre.metin.trim() ? t.araSonucYok(filtre.metin.trim()) : t.filtreKayitYok}</p>
        </div>
      );
    }

    if (kademeGorunumu && kademeler) {
      const siraNo = new Map(ranked.map((r, i) => [r.id, i + 1]));
      return (
        <KademeTablosu
          gruplar={kademeGruplari(visible, kademeler)}
          kademeler={kademeler}
          siraNo={(item) => siraNo.get(item.id) ?? 0}
          asla={visibleAsla}
          onSec={setKademesiSecilen}
          onAslaSec={handleRowSelect}
        />
      );
    }

    return (
      <SiralamaListesi
        ranked={ranked}
        kademeler={kademeler}
        aslaListesi={aslaListesi}
        gorunen={visible}
        gorunenAsla={visibleAsla}
        alanlar={alanlar}
        kategoriler={kategoriler}
        kart={kartGorunum}
        // Seçim modunda da sürükleme yok: dokunmak seçmek demek, iki hareket karışmasın.
        suruklenebilir={canReorder && !secim}
        secimModu={!!secim}
        secili={secili}
        onSelect={handleRowSelect}
        taclanan={taclanan}
        onReorder={reorder}
      />
    );
  })();

  return (
    // Seçili kayıt yokken detay sütunu kapanıyor (pane-kapali), sıralama genişliyor.
    <div className={`app duzen${selectedItem ? '' : ' pane-kapali'}`}>
      {/* ── Sol ray: künye + liste indeksi (masaüstü) ── */}
      <ListeRayi aktifSlug={SLUG} aktifKategoriler={liste ? rayKategorileri : undefined} />

      {/* ── Center: ranked list ──────────────────────── */}
      <main className={`list${kartGorunum ? ' is-kart' : ''}`}>
        {/* Başlık ve sekmeler kaydırmada sabit. Telefonda kategori şeridi ve arama satırı bunun altında,
            sayfayla birlikte kayıyor: hepsi sabitken sıralama ekranın üçte birinden sonra başlıyordu. */}
        <div className="sticky-top">
          <ListeBasligi
            liste={liste}
            ad={listeAdi}
            yukleniyor={loading}
            onPaylas={paylas}
            onAyarlar={() => setAyarlarAcik(true)}
          />

          <ListeAraci
            sekme={sekme}
            onSekme={sekmeSec}
            siralamaAdet={ranked.length}
            aslaAdet={aslaListesi.length}
            bekleyenAdet={istekListesi.length}
            arama={<AramaKutusu metin={filtre.metin} onChange={aramaDegistir} />}
            gorunum={isDesktop ? gorunum : undefined}
            onGorunum={gorunumSec}
            kademeGorunumu={siraTierDegeri}
            onKademeGorunumu={siraTierSec}
            secimAcik={!!secim}
            onSecim={() => (secim ? secimModu.kapat() : secimAc())}
          />

          {sekme === 'siralama' && !canReorder && (
            <p className="list-note">
              {t.filtreliNot}
            </p>
          )}
        </div>

        {/* Telefon ve tablet: kategori şeridi ve arama satırı (masaüstünde kategoriler rayda). */}
        {liste && (
          <div className="mobil-arac">
            <div className="mobile-filters">{renderFilterPanel('strip', 'inline')}</div>
            <div className="mobile-arama">
              <AramaKutusu metin={filtre.metin} onChange={aramaDegistir} />
              {siraTierDegeri !== undefined && !secim && <SiraTierSecici acik={siraTierDegeri} onSec={siraTierSec} />}
              {/* "Seç" telefonda burada: araç satırında sekmeler gizliyken tek başına bir satır kaplıyordu. */}
              {(sekme === 'sirada' ? istekListesi.length : total) > 0 && (
                <button
                  type="button"
                  className={`secim-ac${secim ? ' is-on' : ''}`}
                  aria-pressed={!!secim}
                  onClick={() => (secim ? secimModu.kapat() : secimAc())}
                >
                  {secim ? t.bitti : t.sec}
                </button>
              )}
              <button type="button" className="mobile-paylas" onClick={paylas} aria-label={t.paylasEtiket}>
                {PaylasIkon}
                <span>{t.paylas}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="alert">
            {error}
            <button type="button" onClick={load}>{m.ana.tekrarDene}</button>
          </div>
        )}

        {listBody}

        {/* Mobilde ekranın dibinde sabit bant, masaüstünde orta sütunun dibi.
            Seçim modunda ekleme düğmesinin yerini işlem çubuğu alıyor. */}
        {secim ? (
          <SecimCubugu s={secimModu} sekme={sekme} kategoriler={kategoriler} />
        ) : (
          <>
            {/* Masaüstünde yüzen düğme; telefonda alt menü (CSS hangisinin görüneceğini seçiyor). */}
            <button
              type="button"
              className="fab"
              onClick={() => openForm(sekme === 'sirada' ? 'istek' : 'siralama')}
            >
              {sekme === 'sirada' ? t.denenmemisKayitEkle : t.kayitEkle}
            </button>
            <ListeAltMenusu
              bekleyenSekmesi={sekme === 'sirada'}
              hazir={!!liste}
              onEkle={() => openForm(sekme === 'sirada' ? 'istek' : 'siralama')}
              onAyarlar={() => setAyarlarAcik(true)}
            />
          </>
        )}
      </main>

      {/* ── Sağ: seçili kaydın detayı (masaüstü) ── */}
      {selectedItem && (
        <section className="pane">
          <div className="pane-main">
            <DetailPane
              item={selectedItem}
              rank={selectedRank}
              kategoriler={kategoriler}
              alanlar={alanlar}
              onEdit={(item) => openForm(item.denendi ? 'siralama' : 'istek', item)}
              onDelete={handleDelete}
              onFotograf={handleFotograf}
              komsular={komsular}
              onSelect={(item) => setSelectedId(item.id)}
              onClose={() => setSelectedId(null)}
            />
          </div>
        </section>
      )}

      {kademesiSecilen && kademeler && (
        <KademeSecici
          item={kademesiSecilen}
          kademeler={kademeler}
          onSec={(anahtar) => {
            kademeTasi(kademesiSecilen.id, anahtar);
            const hedef = kademeler.find(k => k.anahtar === anahtar);
            setBildirim(m.kademe.tasindi(kademesiSecilen.ad, hedef?.etiket ?? m.kademe.kademesiz));
            setKademesiSecilen(null);
          }}
          onAyrinti={() => { const item = kademesiSecilen; setKademesiSecilen(null); handleRowSelect(item); }}
          onClose={() => setKademesiSecilen(null)}
        />
      )}

      {paylasMenusu && liste?.paylasim_kodu && (
        <PaylasMenusu
          liste={liste}
          korAdet={total}
          onClose={() => setPaylasMenusu(false)}
          onAyarlar={() => { setPaylasMenusu(false); setAyarlarAcik(true); }}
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
          onKategorisizAta={kategorisizAta}
        />
      )}

      {silme.bekleyen ? (
        <div className="toast toast-geri" role="status">
          <span>{t.silindi(silme.bekleyen.ad)}</span>
          <button type="button" onClick={silme.geriAl}>{t.geriAl}</button>
        </div>
      ) : isSaving || secimModu.atamaSuruyor
        ? <div className="toast">{secimModu.atamaSuruyor ? t.uygulaniyor : t.siraKaydediliyor}</div>
        : bildirim && <div className="toast" role="status">{bildirim}</div>}

      <ItemForm
        key={`${editingItem?.id ?? 'new'}-${formMode}-${isFormOpen ? 'open' : 'closed'}`}
        isOpen={isFormOpen}
        editingItem={editingItem}
        mode={formMode}
        listeAdi={listeAdi}
        kategoriler={kategoriler}
        alanlar={alanlar}
        initialCategoryId={filtre.kategoriler.size === 1 ? [...filtre.kategoriler][0] : undefined}
        existingItems={ranked}
        kayitSayisi={items.length}
        ilkSekme={formSekmesi}
        onClose={closeForm}
        onSave={handleSave}
        onTopluSave={handleTopluSave}
        onDelete={editingItem ? () => handleDelete(editingItem) : undefined}
      />
    </div>
  );
}
