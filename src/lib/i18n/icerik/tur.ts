import type { Dil } from '../diller';

/**
 * Oyun listelerinin ve hazır şablonların çevirileri: Türkçe ve İngilizce adlar verinin yanında duruyor (`lib/kor.ts`,
 * `lib/dogru-sira-listeler.ts`, `lib/sablonlar.ts`), öbür diller burada, dil başına bir dosya. Maddeler her dilde aynı
 * sırada olmak zorunda: sonuç bağlantıları maddenin adını değil havuzdaki yerini taşıyor (uzunlukları test denetliyor).
 */
export type CeviriDili = Exclude<Dil, 'tr' | 'en'>;

export interface KorCevirisi { ad: string; kayitlar: string[] }

export interface DogruSiraCevirisi {
  ad: string;
  soru: string;
  ust: string;
  alt: string;
  kaynak: string;
  /** Boşsa İngilizce adlar: üretilen liste (İşlemler) ile Türkiye'ye özgü iller ve padişahlar, bu dillerde yalnızca bağlantıyla açılıyor. */
  maddeler: string[];
}

/** Türkçe dışındaki dillerin ortak şablonları (`lib/sablonlar.ts` → `EVRENSEL`). */
export type EvrenselSablon = 'kola' | 'kahveler' | 'kahve-zincirleri' | 'cips' | 'cikolata' | 'dondurma' | 'burger-zincirleri'
  | 'pizza-zincirleri' | 'peynir' | 'filmler' | 'diziler' | 'kitaplar' | 'restoranlar' | 'gezdigim-sehirler';

/** `maddeler` kategori başına bir dizi; verilmezse şablonun ortak maddeleri (marka adları her dilde aynı). */
export interface SablonCevirisi { ad: string; kategoriler?: string[]; maddeler?: string[][] }
export type SablonCevirileri = Record<EvrenselSablon, SablonCevirisi>;

export interface Icerik {
  kor: Record<string, KorCevirisi>;
  dogruSira: Record<string, DogruSiraCevirisi>;
  sablonlar: SablonCevirileri;
}

/** Listenin adı ve maddeleri; maddeler dikey çizgiyle ayrılmış tek satır (30 maddelik havuzlar okunur kalsın). */
export const liste = (ad: string, kayitlar: string): KorCevirisi => ({ ad, kayitlar: kayitlar.split('|') });

export const sira = (ad: string, soru: string, ust: string, alt: string, kaynak: string, maddeler = ''): DogruSiraCevirisi =>
  ({ ad, soru, ust, alt, kaynak, maddeler: maddeler ? maddeler.split('|') : [] });
