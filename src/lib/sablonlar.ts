import { simdikiDil, type Dil } from './i18n';
import { ICERIK } from './i18n/icerik';
import type { EvrenselSablon, SablonCevirileri } from './i18n/icerik/tur';
import { topluAyristir } from './toplu';

/**
 * Yeni liste formundaki hazır şablonlar. Bir şablon formu doldurur: liste adı,
 * kategoriler ve toplu giriş metni (`lib/toplu.ts` biçimi: "Kategori:" başlığı,
 * "Ad, çeşit" satırları). Kayıtlar "Denenmemiş"e düşüyor: kullanıcı onları henüz
 * denememiş olabilir, denedikçe sıralamaya alır. Form doldurulduktan sonra her şey
 * değiştirilebilir — şablon yalnızca başlangıç.
 *
 * İki set var: Türkçede Türkiye'nin markaları (`TURKCE`), öbür dillerde her ülkede bulunanlar (`EVRENSEL`).
 */
/** Şablonun grubu: boş ana ekrandaki "Hazır listeler" bu sırayla bölünüyor. */
export type SablonGrubu = 'icecek' | 'atistirmalik' | 'yemek' | 'fikir';
export const SABLON_GRUPLARI: SablonGrubu[] = ['icecek', 'atistirmalik', 'yemek', 'fikir'];

export interface Sablon {
  /** Dilden bağımsız kimlik (ölçüm ve React anahtarı). */
  kimlik: string;
  grup: SablonGrubu;
  ad: string;
  /** Kartta ve hapta adın yanında; emoji, ekranda çizgi simgeye eşleniyor (`lib/simgeler.ts`). */
  simge: string;
  kategoriler: string[];
  metin: string;
}

type SablonMetni = Omit<Sablon, 'simge' | 'kimlik' | 'grup'>;
type SablonVerisi = { kimlik: string; grup: SablonGrubu; simge: string } & { tr: SablonMetni };

/*
 * Ölçüt: türü denemiş herkesin aşağı yukarı aynı seçenekleri tanıdığı listeler (markalar, çeşitler).
 * "Fikir" şablonlarında herkesin ortak maddesi yok: yalnızca ad (ve varsa kategoriler); uygulamanın
 * yiyecekten ibaret olmadığını gösteriyorlar. Alkol bilerek yok (Aralık 2026 kararı).
 * Grup içinde sıra ekrandaki sıra.
 */
const TURKCE: SablonVerisi[] = [
  {
    kimlik: 'kola', grup: 'icecek', simge: '🥤',
    tr: {
      ad: 'Kola',
      kategoriler: ['Şekerli', 'Şekersiz'],
      metin: `Şekerli:
Coca-Cola
Pepsi
Cola Turka

Şekersiz:
Coca-Cola, Zero Sugar
Coca-Cola, Light
Pepsi, Max`,
    },
  },
  {
    kimlik: 'ayran', grup: 'icecek', simge: '🥛',
    tr: {
      ad: 'Ayran',
      kategoriler: [],
      metin: `Sütaş
Pınar
Eker
Torku
Yörükoğlu
Tikveşli`,
    },
  },
  {
    kimlik: 'turk-kahvesi', grup: 'icecek', simge: '☕',
    tr: {
      ad: 'Türk Kahvesi',
      kategoriler: [],
      metin: `Kurukahveci Mehmet Efendi
Kahve Dünyası
Selamlique
Tchibo
Osmanlı Kahvecisi`,
    },
  },
  {
    kimlik: 'maden-suyu', grup: 'icecek', simge: '🫧',
    tr: { ad: 'Maden Suyu', kategoriler: [], metin: `Beypazarı
Kızılay
Uludağ
Akmina
Freşa` },
  },
  {
    kimlik: 'gazoz', grup: 'icecek', simge: '🧃',
    tr: { ad: 'Gazoz', kategoriler: [], metin: `Uludağ
Çamlıca
Niğde Gazozu
Sprite
7UP` },
  },
  {
    kimlik: 'cay', grup: 'icecek', simge: '🫖',
    tr: { ad: 'Çay', kategoriler: [], metin: `Çaykur, Rize Turist
Çaykur, Tiryaki
Doğuş, Karadeniz
Lipton, Yellow Label
Ofçay` },
  },
  {
    kimlik: 'kahve-zincirleri', grup: 'icecek', simge: '🧋',
    tr: { ad: 'Kahve Zincirleri', kategoriler: [], metin: `Starbucks
Kahve Dünyası
Espressolab
Caribou Coffee
Gloria Jean's Coffees
Coffy` },
  },
  {
    kimlik: 'cips', grup: 'atistirmalik', simge: '🥔',
    tr: {
      ad: 'Cips',
      kategoriler: ['Patates', 'Mısır'],
      metin: `Patates:
Lay's, Klasik
Ruffles, Originals
Pringles, Original

Mısır:
Doritos, Nacho
Cheetos`,
    },
  },
  {
    kimlik: 'cikolata', grup: 'atistirmalik', simge: '🍫',
    tr: {
      ad: 'Çikolata',
      kategoriler: ['Sütlü', 'Bitter'],
      metin: `Sütlü:
Milka
Ülker
Nestlé
Torku

Bitter:
Ülker, Bitter
Lindt, Excellence`,
    },
  },
  {
    kimlik: 'dondurma', grup: 'atistirmalik', simge: '🍦',
    tr: {
      ad: 'Dondurma',
      kategoriler: ['Sütlü', 'Meyveli'],
      metin: `Sütlü:
Kaymaklı
Çikolatalı
Antep fıstıklı
Karamelli

Meyveli:
Limon
Çilek
Vişne`,
    },
  },
  {
    kimlik: 'biskuvi', grup: 'atistirmalik', simge: '🍪',
    tr: { ad: 'Bisküvi', kategoriler: [], metin: `Eti, Burçak
Ülker, Hanımeller
Ülker, Biskrem
Eti, Form
Ülker, Halley
Ülker, Pötibör` },
  },
  {
    kimlik: 'gofret', grup: 'atistirmalik', simge: '🧇',
    tr: { ad: 'Gofret', kategoriler: [], metin: `Ülker, Çikolatalı Gofret
Ülker, Dido
Nestlé, KitKat
Loacker` },
  },
  {
    kimlik: 'doner', grup: 'yemek', simge: '🥙',
    tr: {
      ad: 'Döner',
      kategoriler: ['Et', 'Tavuk'],
      metin: `Et:
Yaprak döner
İskender
Dürüm
Pilav üstü

Tavuk:
Tavuk dürüm
Tavuk pilav üstü
Ekmek arası`,
    },
  },
  {
    kimlik: 'burger-zincirleri', grup: 'yemek', simge: '🍔',
    tr: { ad: 'Burger Zincirleri', kategoriler: [], metin: `Burger King
McDonald's
Carl's Jr.
Shake Shack
Arby's` },
  },
  {
    kimlik: 'pizza-zincirleri', grup: 'yemek', simge: '🍕',
    tr: { ad: 'Pizza Zincirleri', kategoriler: [], metin: `Domino's
Pizza Hut
Little Caesars
Papa John's
Sbarro
Pasaport Pizza` },
  },
  {
    kimlik: 'peynir', grup: 'yemek', simge: '🧀',
    tr: { ad: 'Peynir', kategoriler: [], metin: `Beyaz peynir
Ezine
Kaşar
Eski kaşar
Tulum
Örgü
Hellim
Lor` },
  },
  {
    kimlik: 'filmler', grup: 'fikir', simge: '🎬',
    tr: { ad: 'Filmler', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'diziler', grup: 'fikir', simge: '📺',
    tr: { ad: 'Diziler', kategoriler: ['Yerli', 'Yabancı'], metin: '' },
  },
  {
    kimlik: 'kitaplar', grup: 'fikir', simge: '📚',
    tr: { ad: 'Kitaplar', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'restoranlar', grup: 'fikir', simge: '🍽️',
    tr: { ad: 'Restoranlar', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'gezdigim-sehirler', grup: 'fikir', simge: '🏙️',
    tr: { ad: 'Gezdiğim Şehirler', kategoriler: ['Yurt içi', 'Yurt dışı'], metin: '' },
  },
];

/*
 * Türkçe dışındaki dillerin ortak seti: her ülkede bulunan markalar ve türler. Adlar, kategoriler ve sıradan madde
 * adları dilin kendi çevirisinde (İngilizce aşağıda, öbürleri `i18n/icerik/`); marka adları burada bir kez.
 * Kimliği Türkçedekiyle aynı olan aynı konunun şablonu.
 */
const EVRENSEL: { kimlik: EvrenselSablon; grup: SablonGrubu; simge: string; maddeler?: string[][] }[] = [
  { kimlik: 'kola', grup: 'icecek', simge: '🥤', maddeler: [['Coca-Cola', 'Pepsi', 'Dr Pepper'], ['Coca-Cola, Zero Sugar', 'Coca-Cola, Light', 'Pepsi, Max']] },
  { kimlik: 'kahveler', grup: 'icecek', simge: '☕' },
  { kimlik: 'kahve-zincirleri', grup: 'icecek', simge: '🧋', maddeler: [['Starbucks', 'Costa Coffee', 'Dunkin’', 'Tim Hortons', 'McCafé']] },
  { kimlik: 'cips', grup: 'atistirmalik', simge: '🥔', maddeler: [['Lay’s', 'Ruffles', 'Pringles'], ['Doritos', 'Cheetos']] },
  { kimlik: 'cikolata', grup: 'atistirmalik', simge: '🍫', maddeler: [['Milka', 'Lindt', 'Toblerone', 'Kinder'], ['Lindt, Excellence', 'Ritter Sport']] },
  { kimlik: 'dondurma', grup: 'atistirmalik', simge: '🍦' },
  { kimlik: 'burger-zincirleri', grup: 'yemek', simge: '🍔', maddeler: [['McDonald’s', 'Burger King', 'Five Guys', 'KFC', 'Shake Shack']] },
  { kimlik: 'pizza-zincirleri', grup: 'yemek', simge: '🍕', maddeler: [['Domino’s', 'Pizza Hut', 'Papa Johns', 'Little Caesars']] },
  { kimlik: 'peynir', grup: 'yemek', simge: '🧀' },
  { kimlik: 'filmler', grup: 'fikir', simge: '🎬' },
  { kimlik: 'diziler', grup: 'fikir', simge: '📺' },
  { kimlik: 'kitaplar', grup: 'fikir', simge: '📚' },
  { kimlik: 'restoranlar', grup: 'fikir', simge: '🍽️' },
  { kimlik: 'gezdigim-sehirler', grup: 'fikir', simge: '🏙️' },
];

const INGILIZCE: SablonCevirileri = {
  kola: { ad: 'Cola', kategoriler: ['Regular', 'Sugar-free'] },
  kahveler: { ad: 'Coffees', maddeler: [['Espresso', 'Cappuccino', 'Latte', 'Americano', 'Flat white', 'Mocha', 'Iced coffee']] },
  'kahve-zincirleri': { ad: 'Coffee Chains' },
  cips: { ad: 'Chips', kategoriler: ['Potato', 'Corn'] },
  cikolata: { ad: 'Chocolate', kategoriler: ['Milk', 'Dark'] },
  dondurma: { ad: 'Ice Cream', kategoriler: ['Creamy', 'Fruity'], maddeler: [['Vanilla', 'Chocolate', 'Pistachio', 'Caramel'], ['Lemon', 'Strawberry', 'Mango']] },
  'burger-zincirleri': { ad: 'Burger Chains' },
  'pizza-zincirleri': { ad: 'Pizza Chains' },
  peynir: { ad: 'Cheese', maddeler: [['Mozzarella', 'Cheddar', 'Gouda', 'Brie', 'Parmesan', 'Feta', 'Camembert', 'Gorgonzola']] },
  filmler: { ad: 'Movies' },
  diziler: { ad: 'TV Series', kategoriler: ['Comedy', 'Drama'] },
  kitaplar: { ad: 'Books' },
  restoranlar: { ad: 'Restaurants' },
  'gezdigim-sehirler': { ad: 'Cities I’ve Visited', kategoriler: ['Home country', 'Abroad'] },
};

/** Kategorili maddelerden toplu giriş metni ("Regular:" başlığı, altında satırlar); kategorisizse düz satırlar. */
const topluMetin = (kategoriler: string[], maddeler: string[][]) =>
  maddeler.map((m, i) => (kategoriler[i] ? `${kategoriler[i]}:\n${m.join('\n')}` : m.join('\n'))).join('\n\n');

/** Arayüz dilindeki şablonlar. */
export function sablonlar(dil: Dil = simdikiDil()): Sablon[] {
  if (dil === 'tr') return TURKCE.map(({ tr, ...s }) => ({ ...s, ...tr }));
  const ceviri = dil === 'en' ? INGILIZCE : ICERIK[dil].sablonlar;
  return EVRENSEL.map(({ maddeler = [], ...s }) => {
    const c = ceviri[s.kimlik];
    const kategoriler = c.kategoriler ?? [];
    return { ...s, ad: c.ad, kategoriler, metin: topluMetin(kategoriler, c.maddeler ?? maddeler) };
  });
}

/** Şablonlar gruplarıyla, grup sırasıyla; boş grup yok. */
export function sablonGruplari(dil: Dil = simdikiDil()): { grup: SablonGrubu; sablonlar: Sablon[] }[] {
  const hepsi = sablonlar(dil);
  return SABLON_GRUPLARI
    .map(grup => ({ grup, sablonlar: hepsi.filter(s => s.grup === grup) }))
    .filter(g => g.sablonlar.length > 0);
}

/**
 * Kartın alt satırı: ilk birkaç maddenin adı ("Coca-Cola · Pepsi · Cola Turka"). Şablonda birden çok
 * geçen markada çeşit de yazılıyor ("Çaykur Rize Turist · Çaykur Tiryaki"), yoksa satır "Çaykur · Çaykur"
 * olurdu. Maddesi yoksa kategoriler ("Yerli · Yabancı"); ikisi de yoksa boş dizi (kart kendi ipucunu yazıyor).
 */
export function sablonOrnekleri(s: Pick<Sablon, 'metin' | 'kategoriler'>, adet = 3): string[] {
  const kayitlar = topluAyristir(s.metin).flatMap(b => b.kayitlar);
  if (!kayitlar.length) return s.kategoriler.slice(0, adet);
  const kac = (ad: string) => kayitlar.filter(k => k.ad === ad).length;
  const etiketler = kayitlar.map(k => (k.alt_ad && kac(k.ad) > 1 ? `${k.ad} ${k.alt_ad}` : k.ad));
  return [...new Set(etiketler)].slice(0, adet);
}
