import { DOGRU_SIRA_LISTELERI, type Bicim, type DogruSiraTanimi } from './dogru-sira-listeler';
import { gunlukMu, tohumTarihi, uretec } from './sayilar';
import { dilEtiketi, type Dil } from './i18n';
import { ICERIK } from './i18n/icerik';

/*
 * Doğru Sıra: doğru cevabı olan sıralamalar (ülkelerin nüfusu, padişahlar…). Listenin
 * havuzundan on madde karışık geliyor; oyuncu onları sürükleyerek diziyor, "Kontrol et"te
 * gerçek sıra ve değerler açılıyor. Puan, gerçek sırayla uyum (Kendall): her ikilinin
 * doğru mu dizildiği. Karşılaştırmadaki (`lib/kiyas.ts`) ölçünün aynısı.
 *
 * Hiçbir şey kaydedilmiyor. Seçim tohumdan (Sayılar'ın tohumları: `g20261102` günlük,
 * `rk3x9q2` serbest), oyuncunun dizilişi adreste: `/oyna/dogru-sira/<liste>?t=<tohum>&s=<diziliş>`.
 * Diziliş Sayılar'ınkiyle aynı biçimde: yukarıdan aşağı, oradaki maddenin geliş sırası.
 * Burada React yok (`dogru-sira.test.ts`).
 */

export const ADET = 10;

/** Arayüz dilinde liste. */
export interface DogruSiraListe {
  slug: string;
  simge: string;
  renk: string;
  yon: 'azalan' | 'artan';
  bicim: Bicim;
  ad: string;
  soru: string;
  ust: string;
  alt: string;
  kaynak: string;
  maddeler: { ad: string; deger: number }[];
}

const cevir = (t: DogruSiraTanimi, dil: Dil): DogruSiraListe => {
  const ortak = { slug: t.slug, simge: t.simge, renk: t.renk, yon: t.yon, bicim: t.bicim };
  if (dil === 'tr' || dil === 'en') {
    return { ...ortak, ...t.metin[dil], maddeler: t.maddeler.map(x => ({ ad: x[dil], deger: x.deger })) };
  }
  const { maddeler: adlar, ...metin } = ICERIK[dil].dogruSira[t.slug];
  return { ...ortak, ...metin, maddeler: t.maddeler.map((x, i) => ({ ad: adlar[i] ?? x.en, deger: x.deger })) };
};

export const dogruSiraListeleri = (dil: Dil) => DOGRU_SIRA_LISTELERI.map(t => cevir(t, dil));

export function dogruSiraListesi(slug: string, dil: Dil): DogruSiraListe | null {
  const t = DOGRU_SIRA_LISTELERI.find(x => x.slug === slug);
  return t ? cevir(t, dil) : null;
}

/** İki değer birlikte oyuna girebilir mi: aralarında listenin istediği kadar fark var mı. */
export function ayriMi(ayrim: DogruSiraTanimi['ayrim'], a: number, b: number): boolean {
  if ('oran' in ayrim) return Math.abs(a - b) >= ayrim.oran * Math.max(Math.abs(a), Math.abs(b));
  return Math.abs(a - b) >= ayrim.fark;
}

/**
 * Tohumun on maddesi, gösterilecek (karışık) sırayla: havuzdaki indeksler. Havuz tohumla
 * karıştırılıyor, sırayla gelen her madde seçilenlerin hepsinden yeterince ayrıysa alınıyor.
 * Ona ulaşılamazsa (havuzda yakın değerler çoksa) karıştırma yineleniyor; testler her
 * listenin her tohumda ona ulaştığını denetliyor. Tohum listenin adıyla karışıyor: aynı
 * günün tohumu her listede başka maddeler seçiyor.
 */
export function maddeleriSec(slug: string, tohum: string): number[] {
  const t = DOGRU_SIRA_LISTELERI.find(x => x.slug === slug);
  if (!t) return [];
  const r = uretec(`${slug}:${tohum}`);
  let enIyi: number[] = [];
  for (let deneme = 0; deneme < 40; deneme++) {
    const dizi = t.maddeler.map((_, i) => i);
    for (let i = dizi.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
    }
    const secim: number[] = [];
    for (const i of dizi) {
      if (secim.every(s => ayriMi(t.ayrim, t.maddeler[s].deger, t.maddeler[i].deger))) secim.push(i);
      if (secim.length === ADET) return secim;
    }
    if (secim.length > enIyi.length) enIyi = secim;
  }
  return enIyi;
}

/** Seçimin doğru sırası: seçimdeki konumlar (0–9), yukarıdan aşağı. */
export function dogruDizi(liste: Pick<DogruSiraListe, 'yon' | 'maddeler'>, secim: number[]): number[] {
  const yon = liste.yon === 'azalan' ? -1 : 1;
  return secim.map((_, k) => k).sort((a, b) => yon * (liste.maddeler[secim[a]].deger - liste.maddeler[secim[b]].deger));
}

export interface DogruSiraSonucu {
  /** Puan, 100 üzerinden: tam yerinde duran her madde 10 puan (on maddede). */
  uyum: number;
  /** Tam yerinde duran madde sayısı. */
  tamYerinde: number;
  /** Oyuncunun yukarıdan aşağı her yuvası için o maddenin gerçek yeri (0'dan). */
  gercekYer: number[];
}

/**
 * Puan. `dizilis`: oyuncunun yukarıdan aşağı dizdiği maddeler, seçimdeki konumlarıyla.
 * Olması gereken sıra ile oyuncunun sırası yan yana konuyor; yerinde olan her madde 10
 * puan (on maddede; genel hâli yerindelerin oranı). Sahibinin kararı (Kasım 2026): oyuncu
 * "10'un 8'i doğru" diye görüyor, puanını da öyle bekliyor. Önceki ölçü Kendall'dı (45
 * ikilinin kaçı doğru); bir kaymayı az cezalandırıyordu ama 8/10 doğruya %98 diyordu.
 * Bedeli: bir maddeyi en üste koymak altındakilerin hepsini bir aşağı kaydırıyor, onlar da
 * yerinde sayılmıyor.
 */
export function puanla(liste: Pick<DogruSiraListe, 'yon' | 'maddeler'>, secim: number[], dizilis: number[]): DogruSiraSonucu {
  const dogru = dogruDizi(liste, secim);
  const yer = new Map(dogru.map((k, i) => [k, i]));
  const gercekYer = dizilis.map(k => yer.get(k) ?? 0);
  const tamYerinde = gercekYer.filter((g, i) => g === i).length;
  return {
    uyum: gercekYer.length ? Math.round((tamYerinde / gercekYer.length) * 100) : 0,
    tamYerinde,
    gercekYer,
  };
}

/**
 * Günün listesi: günler listeler arasında sırayla dönüyor; o gün herkes aynı listeyi aynı
 * maddelerle oynuyor (tohum günün tarihi). Tarih günlük tohumdan, yoksa null. Türkiye'ye özgü listenin (iller,
 * padişahlar) gününde öbür diller evrensel bir listeyi oynuyor; bir önceki ve sonraki günün listesi olmayanlardan.
 */
export function gununListesi(tohum: string, dil: Dil): string | null {
  const tarih = gunlukMu(tohum) ? tohumTarihi(tohum) : null;
  if (!tarih) return null;
  const gun = Math.floor(Date.parse(`${tarih}T00:00:00Z`) / 86_400_000);
  // Üretilen listeler (İşlemler) dönüşte yok: kendi günlük kartları var. Süzmek dönüşü
  // değiştirmiyor, çünkü onlar dizinin sonunda.
  const donus = DOGRU_SIRA_LISTELERI.filter(l => !l.uretilmis);
  const n = donus.length;
  const bugun = donus[gun % n];
  if (dil === 'tr' || !bugun.yerel) return bugun.slug;
  const yedekler = donus.filter(l => !l.yerel && l !== donus[(gun + 1) % n] && l !== donus[(gun + n - 1) % n]);
  return yedekler[Math.floor(gun / n) % yedekler.length].slug;
}

/** Yüzde: Türkçede işaret önde ("%82"); Almanca, Fransızca ve İspanyolcada arada bölünmez boşluk ("82 %"); öbürlerinde "82%". */
export const yuzde = (u: number, dil: Dil) =>
  (dil === 'tr' ? `%${u}` : dil === 'de' || dil === 'fr' || dil === 'es' ? `${u}\u00a0%` : `${u}%`);

/** Büyük sayının okunur hâli, dilin kendi kelimeleriyle: "1,45 milyar", "87,5 million", "14億5090万". */
function kisaSayi(n: number, kesir: number, dil: Dil): string {
  if (dil === 'ja' || dil === 'ko') {
    // Doğu Asya'da basamaklar on binde bir bölünüyor (万 / 만, 億 / 억).
    const [on_bin, yuz_milyon] = dil === 'ja' ? ['万', '億'] : ['만', '억'];
    const toplam = Math.round(n / 1e4);
    const buyuk = Math.floor(toplam / 1e4);
    const kucuk = toplam % 1e4;
    return [buyuk && `${buyuk}${yuz_milyon}`, kucuk && `${kucuk}${on_bin}`].filter(Boolean).join(dil === 'ko' ? ' ' : '');
  }
  return new Intl.NumberFormat(dilEtiketi(dil), { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: kesir }).format(n);
}
/** "57,9 millions de km": Latin dillerinde milyondan sonra birimden önce edat. */
const BIRIM_ARASI: Partial<Record<Dil, string>> = { fr: ' de ', es: ' de ', pt: ' de ', it: ' di ', ja: '', ko: ' ' };

/** Değerin okunur hâli: "1,45 milyar", "87,5 milyon", "823 bin", "8.849 m", "778,5 milyon km". */
export function degerYaz(bicim: Bicim, deger: number, dil: Dil): string {
  const s = (n: number, kesir = 0) =>
    n.toLocaleString(dilEtiketi(dil), { minimumFractionDigits: 0, maximumFractionDigits: kesir });
  const arasi = BIRIM_ARASI[dil] ?? ' ';
  switch (bicim) {
    case 'kisi':
      if (deger < (dil === 'ja' || dil === 'ko' ? 1e4 : 1e3)) return s(deger);
      return kisaSayi(deger, deger >= 1e9 ? 2 : deger >= 1e8 || deger < 1e6 ? 0 : 1, dil);
    case 'km2':
      return deger >= 1e6 ? `${kisaSayi(deger, 1, dil)}${arasi}km²` : `${s(deger)} km²`;
    case 'metre':
      return `${s(deger)} m`;
    case 'milyonKm':
      return `${kisaSayi(deger * 1e6, deger >= 1000 ? 2 : 1, dil)}${arasi}km`;
    case 'yil':
      return String(deger);
    default:
      return s(deger);
  }
}
