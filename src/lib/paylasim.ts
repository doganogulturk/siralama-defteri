import { AlanTanimi, Item, Kademe } from '@/types/item';
import { KOVA } from './kova';
import { DIL_PARAMETRE, simdikiDil, sozluk, type Dil } from './i18n';

/*
 * Salt okunur paylaşım: hem sunucudaki paylaşım sayfası hem istemcideki ayarlar
 * kullanıyor. Burada Supabase istemcisi yok — sunucu tarafı okuma
 * `paylasim-sunucu.ts`'te, istemcinin oturumlu istemcisinden ayrı.
 */

/** Veritabanındaki kontrolle aynı biçim (supabase/schema.sql). */
export const KOD_BICIMI = /^[A-Za-z0-9]{16,64}$/;

const KOD_HARFLERI = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * 16 harf-rakam, ~95 bit: bağlantılar tek tek denenerek bulunamasın. 248 sınırı
 * modülo yanlılığını kaldırıyor (62 × 4 = 248): üstündeki baytlar atılıyor.
 */
export function kodUret(uzunluk = 16): string {
  let kod = '';
  while (kod.length < uzunluk) {
    for (const b of crypto.getRandomValues(new Uint8Array(uzunluk * 2))) {
      if (b < 248 && kod.length < uzunluk) kod += KOD_HARFLERI[b % 62];
    }
  }
  return kod;
}

/**
 * Paylaşım bağlantısı. Paylaşan İngilizce kullanıyorsa bağlantı dili taşır (`?l=en`): önizleme kartı ve
 * story görseli onun dilinde çizilir, kendi dil seçimi olmayan ziyaretçi de sayfayı o dilde görür.
 */
export const paylasimAdresi = (kod: string, koken: string, dil: Dil = simdikiDil()) =>
  `${koken}/p/${kod}${dil === 'tr' ? '' : `?${DIL_PARAMETRE}=${dil}`}`;

/** Paylaşım menüsünde ve WhatsApp mesajında bağlantının önündeki metin. */
export const paylasimMetni = (listeAdi: string, dil: Dil = simdikiDil()) => sozluk(dil).paylasim.metin(listeAdi);

export type PaylasilanKayit =
  Pick<Item, 'id' | 'category_id' | 'ad' | 'alt_ad' | 'fotograf_url' | 'ozellikler'> & {
    asla: boolean;
    /** Kademeler açıksa; şema güncellenmeden önceki veritabanında hiç gelmiyor. */
    kademe?: string | null;
  };

/** `paylasilan_liste` fonksiyonunun döndürdüğü — yalnızca sayfada gösterilenler. */
export interface PaylasilanListe {
  ad: string;
  alanlar: AlanTanimi[];
  /** Kademeler açıksa; kapalıysa null (eski veritabanında hiç gelmiyor). */
  kademeler?: Kademe[] | null;
  /** Sahibin Google'daki adı; profilde ad yoksa boş. */
  sahip: string | null;
  kategoriler: { id: string; ad: string; renk: string }[];
  /** Önce sıralama, sonra "Bir daha asla"; ikisi de kendi sırasında. */
  kayitlar: PaylasilanKayit[];
}

const UNLULER = 'aeıioöuü';
const TAMLAYAN: Record<string, string> = {
  a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün',
};

/**
 * Adın tamlayan eki: "Doğan" → "Doğan'ın", "Ayşe" → "Ayşe'nin", "Doğan Oğultürk" →
 * "Doğan Oğultürk'ün". Ek son ünlüye göre uyuyor; ünlüyle biten adda araya "n"
 * giriyor. Okunuşu yazılışından farklı yabancı adlarda yanılabilir.
 */
export function tamlayan(ad: string): string {
  const kucuk = ad.toLocaleLowerCase('tr');
  const sonUnlu = [...kucuk].reverse().find(h => UNLULER.includes(h));
  const ek = (sonUnlu && TAMLAYAN[sonUnlu]) ?? 'in';
  const kaynastirma = UNLULER.includes(kucuk.at(-1) ?? '') ? 'n' : '';
  return `${ad}'${kaynastirma}${ek}`;
}

/** Sayfa başlığı ve önizleme kartı: "Döner — Doğan Oğultürk'ün sıralaması". */
export const paylasimBasligi = (liste: Pick<PaylasilanListe, 'ad' | 'sahip'>, dil: Dil = simdikiDil()) => {
  const t = sozluk(dil).paylasim;
  return liste.sahip
    ? t.baslik(liste.ad, t.sahibinSiralamasi(iyelik(liste.sahip, dil)))
    : t.listeninSiralamasi(liste.ad);
};

/** İngilizce iyelik: "Doğan" → "Doğan's", "James" → "James'". */
export const englishPossessive = (ad: string) => (/s$/i.test(ad) ? `${ad}'` : `${ad}'s`);

/**
 * Adın iyelik hâli, dile göre: "Doğan'ın", "Doğan's". Öbür dillerde ad yalın kalıyor; ilgeci ya da eki cümlenin
 * kendisi veriyor ("Rangliste von Doğan", "Doğanさんのランキング").
 */
export const iyelik = (ad: string, dil: Dil = simdikiDil()) => (dil === 'tr' ? tamlayan(ad) : dil === 'en' ? englishPossessive(ad) : ad);

/** "Doğan'ın sıralaması" / "Doğan's ranking"; sahip bilinmiyorsa "Bir sıralama". */
export const sahibinSiralamasi = (sahip: string | null, dil: Dil = simdikiDil()) => {
  const t = sozluk(dil).paylasim;
  return sahip ? t.sahibinSiralamasi(iyelik(sahip, dil)) : t.birSiralama;
};

/**
 * Kayıttaki fotoğraf adresi yalnızca uygulamanın kendi kovasındaysa kullanılıyor.
 * `fotograf_url`'i sahibi API'den istediği gibi yazabilir: başka bir adres
 * paylaşım sayfasında ziyaretçinin tarayıcısını, önizleme görselinde sunucuyu
 * oraya istek atmaya yöneltirdi. Yalnızca adres kökü yetmiyor: projedeki başka
 * herkese açık kovalar da aynı kökte.
 */
export function guvenliFoto(url?: string | null): string | null {
  const taban = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !taban) return null;
  try {
    // URL ayrıştırması "../" parçalarını çözüyor: yol kontrolü atlatılamıyor.
    const adres = new URL(url);
    return adres.origin === new URL(taban).origin
      && adres.pathname.startsWith(`/storage/v1/object/public/${KOVA}/`)
      ? adres.href
      : null;
  } catch {
    return null;
  }
}
