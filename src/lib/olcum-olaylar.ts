/**
 * Ölçüm olaylarının sözlüğü (docs/olcum.md). Sunucu aynı listeyi `olaylar.olay` sütununda denetler
 * (supabase/schema.sql → "Ölçüm"); `olcum.test.ts` ikisinin aynı kaldığını denetler. Olaylar yalnızca buradaki
 * alanları taşır: liste ve madde adları, notlar, paylaşım kodları ya da başka serbest metin gönderilmez. Oyunlarda
 * `liste` katalogdaki listenin kodda sabit adıdır (ör. `turk-yemekleri`), kişinin kendi listesi değil.
 */
export const OLAYLAR = [
  'uygulama_acildi',
  'giris_yapildi',
  'liste_olusturuldu',
  'madde_eklendi',
  'yer_bulundu',
  'bekleyen_siralandi',
  'duzenleme_acildi',
  'kademeler_acildi',
  'paylasildi',
  'kiyas_acildi',
  'kopya_olusturuldu',
  'oyun_basladi',
  'oyun_bitti',
] as const;

export type Olay = (typeof OLAYLAR)[number];

export type GirisDurumu = 'girissiz' | 'hesap';

/** Madde nereden eklendi: yeni ekle akışı, düzenleme ekranındaki form, toplu yazma, kıyastan "Bekleyenlerime ekle". */
export type MaddeYolu = 'akis' | 'form' | 'toplu' | 'kiyas';
export type MaddeDurumu = 'sirali' | 'bekleyen' | 'asla';

/** `kor_liste`: arkadaşın kendi listesini kör sıralaması (paylaşım bağlantısından). */
export type OyunModu = 'kor' | 'tier' | 'kor_tier' | 'dogru_sira' | 'sayilar' | 'kor_liste';

/**
 * `liste`: listenin paylaşım bağlantısı, `story`: liste görseli, `kor_davet`: "Listeni kör sıralat" bağlantısı,
 * `kiyas`: karşılaştırma sonucu, `oyun`: bir oyunun sonucu, `video`: kameralı oyunun videosu.
 */
export type PaylasimYeri = 'liste' | 'story' | 'kor_davet' | 'kiyas' | 'oyun' | 'video';
/** `menu`: sistemin paylaşım menüsü, `kopya`: panoya, `dosya`: görsel ya da video dosyası (paylaşım ya da indirme). */
export type PaylasimYolu = 'menu' | 'kopya' | 'dosya';

/** "Hangisi?" sorularında kaç soru soruldu, kişi "Kendim yerleştireyim" mi dedi. */
export type YerOzellikleri = { soru: number; elle: boolean };

export type OyunOzellikleri = {
  mod: OyunModu;
  /** Katalog listesinin sabit adı; Sayılar'da ve arkadaşın listesinde yok. */
  liste?: string;
  kamera: boolean;
  /** Arkadaşın gönderdiği sonuç bağlantısıyla mı açıldı. */
  arkadas: boolean;
  /** Günün oyunu mu (Doğru Sıra, Sayılar). */
  gunluk?: boolean;
};

export type OlayOzellikleri = {
  uygulama_acildi: { giris: GirisDurumu; ilk_acilis: boolean };
  giris_yapildi: { yontem: 'google' | 'apple' | 'diger' };
  liste_olusturuldu: { sablon: boolean; adet: number };
  madde_eklendi: { yol: MaddeYolu; durum: MaddeDurumu; foto?: boolean; adet?: number };
  yer_bulundu: YerOzellikleri;
  bekleyen_siralandi: YerOzellikleri;
  duzenleme_acildi: Record<string, never>;
  kademeler_acildi: Record<string, never>;
  paylasildi: { nereden: PaylasimYeri; yol: PaylasimYolu };
  kiyas_acildi: Record<string, never>;
  kopya_olusturuldu: { adet: number };
  oyun_basladi: OyunOzellikleri;
  oyun_bitti: OyunOzellikleri;
};

/** Eklenen maddenin durumu: denenmemişse bekleyen, "Bir daha asla"daysa asla, değilse sıralamada. */
export const maddeDurumu = (m: { denendi: boolean; asla?: boolean | null }): MaddeDurumu =>
  !m.denendi ? 'bekleyen' : m.asla ? 'asla' : 'sirali';
