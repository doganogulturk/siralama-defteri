import { simdikiDil, type Dil } from './i18n';
import { topluAyristir } from './toplu';

/**
 * Yeni liste formundaki hazır şablonlar. Bir şablon formu doldurur: liste adı,
 * kategoriler ve toplu giriş metni (`lib/toplu.ts` biçimi: "Kategori:" başlığı,
 * "Ad, çeşit" satırları). Kayıtlar "Denenmemiş"e düşüyor: kullanıcı onları henüz
 * denememiş olabilir, denedikçe sıralamaya alır. Form doldurulduktan sonra her şey
 * değiştirilebilir — şablon yalnızca başlangıç.
 *
 * Her dilin kendi metni var: kategori adları toplu metnin başlıklarında da geçtiği
 * için ikisi birlikte çevriliyor. Marka adları iki dilde aynı.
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
type SablonVerisi = { kimlik: string; grup: SablonGrubu; simge: string } & Record<Dil, SablonMetni>;

/*
 * Ölçüt: türü denemiş herkesin aşağı yukarı aynı seçenekleri tanıdığı listeler (markalar, çeşitler).
 * "Fikir" şablonlarında herkesin ortak maddesi yok: yalnızca ad (ve varsa kategoriler); uygulamanın
 * yiyecekten ibaret olmadığını gösteriyorlar. Alkol bilerek yok (Aralık 2026 kararı).
 * Grup içinde sıra ekrandaki sıra.
 */
const SABLON_VERISI: SablonVerisi[] = [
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
    en: {
      ad: 'Cola',
      kategoriler: ['Regular', 'Sugar-free'],
      metin: `Regular:
Coca-Cola
Pepsi
Cola Turka

Sugar-free:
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
    en: {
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
    en: {
      ad: 'Turkish Coffee',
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
    en: { ad: 'Mineral Water', kategoriler: [], metin: `Beypazarı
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
    en: { ad: 'Lemon Soda', kategoriler: [], metin: `Uludağ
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
    en: { ad: 'Black Tea', kategoriler: [], metin: `Çaykur, Rize Turist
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
    en: { ad: 'Coffee Chains', kategoriler: [], metin: `Starbucks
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
    en: {
      ad: 'Crisps',
      kategoriler: ['Potato', 'Corn'],
      metin: `Potato:
Lay's, Classic
Ruffles, Originals
Pringles, Original

Corn:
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
    en: {
      ad: 'Chocolate',
      kategoriler: ['Milk', 'Dark'],
      metin: `Milk:
Milka
Ülker
Nestlé
Torku

Dark:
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
    en: {
      ad: 'Ice Cream',
      kategoriler: ['Creamy', 'Fruity'],
      metin: `Creamy:
Kaymak
Chocolate
Pistachio
Caramel

Fruity:
Lemon
Strawberry
Sour cherry`,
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
    en: { ad: 'Biscuits', kategoriler: [], metin: `Eti, Burçak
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
    en: { ad: 'Wafers', kategoriler: [], metin: `Ülker, Çikolatalı Gofret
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
    en: {
      ad: 'Döner',
      kategoriler: ['Meat', 'Chicken'],
      metin: `Meat:
Yaprak döner
İskender
Dürüm
On rice

Chicken:
Chicken dürüm
Chicken on rice
In bread`,
    },
  },
  {
    kimlik: 'burger-zincirleri', grup: 'yemek', simge: '🍔',
    tr: { ad: 'Burger Zincirleri', kategoriler: [], metin: `Burger King
McDonald's
Carl's Jr.
Shake Shack
Arby's` },
    en: { ad: 'Burger Chains', kategoriler: [], metin: `Burger King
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
    en: { ad: 'Pizza Chains', kategoriler: [], metin: `Domino's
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
    en: { ad: 'Cheese', kategoriler: [], metin: `White cheese
Ezine
Kashar
Aged kashar
Tulum
Braided cheese
Halloumi
Lor` },
  },
  {
    kimlik: 'filmler', grup: 'fikir', simge: '🎬',
    tr: { ad: 'Filmler', kategoriler: [], metin: '' },
    en: { ad: 'Movies', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'diziler', grup: 'fikir', simge: '📺',
    tr: { ad: 'Diziler', kategoriler: ['Yerli', 'Yabancı'], metin: '' },
    en: { ad: 'TV Series', kategoriler: ['Turkish', 'Foreign'], metin: '' },
  },
  {
    kimlik: 'kitaplar', grup: 'fikir', simge: '📚',
    tr: { ad: 'Kitaplar', kategoriler: [], metin: '' },
    en: { ad: 'Books', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'restoranlar', grup: 'fikir', simge: '🍽️',
    tr: { ad: 'Restoranlar', kategoriler: [], metin: '' },
    en: { ad: 'Restaurants', kategoriler: [], metin: '' },
  },
  {
    kimlik: 'gezdigim-sehirler', grup: 'fikir', simge: '🏙️',
    tr: { ad: 'Gezdiğim Şehirler', kategoriler: ['Yurt içi', 'Yurt dışı'], metin: '' },
    en: { ad: 'Cities I’ve Visited', kategoriler: ['Turkey', 'Abroad'], metin: '' },
  },
];

/** Arayüz dilindeki şablonlar. */
export function sablonlar(dil: Dil = simdikiDil()): Sablon[] {
  return SABLON_VERISI.map(s => ({ kimlik: s.kimlik, grup: s.grup, simge: s.simge, ...s[dil] }));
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
