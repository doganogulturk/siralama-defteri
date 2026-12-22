/*
 * Uygulamanın çizgi simgeleri (Aralık 2026; Hedef uygulamasının simge dilinden): 24×24 ızgara,
 * tek kalınlık (`SIMGE_KALINLIK`), yuvarlak uç ve köşe, renk yazıdan. Çizimler yalnızca SVG
 * path verisi: aynı çizim hem `<Simge>`/`<OyunSimgesi>`te (components/Simge.tsx) hem gerekirse
 * tuvalde (`new Path2D(d)`) kullanılabiliyor. Burada React yok.
 *
 * İki grup: arayüz simgeleri (`ARAYUZ`: kapat, geri, paylaş…) ve oyun simgeleri (`OYUN`: modlar
 * ve katalog listeleri). Katalog verisinde `simge` hâlâ emoji (düz metin gereken yerler için);
 * ekranda emoji yerine eşlendiği çizgi simge çiziliyor (`oyunSimgesi`), eşlenmeyen emoji olduğu
 * gibi kalıyor.
 */

export const SIMGE_KALINLIK = 2.2;

/** Dolu çizilen parça: `d`'yi `fill` ile çiz (oynat üçgeni, noktalar). */
export interface SimgeParcasi { d: string; dolu?: true }
export type Cizim = SimgeParcasi[];

/** Çember, path olarak (tuvalde de çizilebilsin diye `<circle>` yok). */
export const daire = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const c = (...d: string[]): Cizim => d.map(x => ({ d: x }));

/** Arayüz simgeleri. */
export const ARAYUZ = {
  kapat: c('M6.5 6.5l11 11M17.5 6.5l-11 11'),
  arti: c('M12 5v14M5 12h14'),
  geri: c('M15 5l-7 7 7 7'),
  ileri: c('M9 5l7 7-7 7'),
  yukari: c('M6 15l6-6 6 6'),
  asagi: c('M6 9l6 6 6-6'),
  onay: c('M5 12.5l4.5 4.5L19 7.5'),
  sil: c('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'),
  kalem: c('M4 20h4L19 9l-4-4L4 16zM14 6l4 4'),
  paylas: c('M12 15V3M7.5 7.5L12 3l4.5 4.5', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7'),
  ayarlar: c('M3 6h7M16 6h5M3 12h3M12 12h9M3 18h9M18 18h3', daire(13, 6, 2.1), daire(9, 12, 2.1), daire(15, 18, 2.1)),
  filtre: c('M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6'),
  daha: [{ d: `${daire(5, 12, 1.7)}${daire(12, 12, 1.7)}${daire(19, 12, 1.7)}`, dolu: true }],
  arama: c(daire(11, 11, 6.5), 'M20 20l-4.2-4.2'),
  kategori: c('M3 12V4h8l10 10-8 8z', daire(7.5, 8.5, 1.3)),
  asla: c(daire(12, 12, 9), 'M9 9l6 6M15 9l-6 6'),
  geriAl: c('M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'),
  kart: c('M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4zM14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z'),
  satir: c('M4 6h16M4 12h16M4 18h16'),
  listeler: c('M4 6h16M4 12h11M4 18h6'),
  oyna: [
    { d: 'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4z' },
    { d: `${daire(8.5, 8.5, 1.3)}${daire(12, 12, 1.3)}${daire(15.5, 15.5, 1.3)}`, dolu: true },
  ],
  oynat: [{ d: 'M8.5 6.2v11.6l9-5.8z', dolu: true }],
  fotograf: c('M3 8h3.5L8 5.5h8L17.5 8H21v12H3z', daire(12, 13.5, 3.6)),
  video: c('M15 10l5-3v10l-5-3', 'M5.5 6h7A2.5 2.5 0 0 1 15 8.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 3 15.5v-7A2.5 2.5 0 0 1 5.5 6z'),
} satisfies Record<string, Cizim>;
export type ArayuzSimgesi = keyof typeof ARAYUZ;

/** Oyun simgeleri: modlar ve katalog listeleri (emojilerin yerine). */
export const OYUN = {
  // Modlar
  kor: c('M3 10c2.4 3 5.4 4.5 9 4.5s6.6-1.5 9-4.5M7 13.3L5.5 16M12 14.5v3M17 13.3l1.5 2.7'),
  tier: c('M5 4.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1zM5 14.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1zM12.5 7h7.5M12.5 17h4.5'),
  korTier: c('M4 6.5c2.2 2.3 4.9 3.5 8 3.5s5.8-1.2 8-3.5M4 14.5h3.5M11 14.5h9M4 19.5h3.5M11 19.5h5'),
  dogruSira: c('M3.5 8.5l3 3 5.5-6', 'M14 14l6 6M20 14l-6 6'),
  hedef: [{ d: `${daire(12, 12, 9)}${daire(12, 12, 5)}` }, { d: daire(12, 12, 1.6), dolu: true }],
  sayilar: c('M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16'),
  islemler: [{ d: 'M7 4v6M4 7h6M14 7h6M5 15l4 4M9 15l-4 4M14 17h6' }, { d: `${daire(17, 14.2, 1.1)}${daire(17, 19.8, 1.1)}`, dolu: true }],
  // Yemek ve içecek
  corba: c('M3.5 11h17c0 4.4-3.8 7.5-8.5 7.5S3.5 15.4 3.5 11zM8 21h8', 'M9 4c-1 1.2 1 2.3 0 3.5M14.5 4c-1 1.2 1 2.3 0 3.5'),
  kebap: c('M12 2.5v19', 'M8.5 5h7a.5.5 0 0 1 .5.5V8a.5.5 0 0 1-.5.5h-7A.5.5 0 0 1 8 8V5.5a.5.5 0 0 1 .5-.5zM8.5 10.25h7a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-2.5a.5.5 0 0 1 .5-.5zM8.5 15.5h7a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5V16a.5.5 0 0 1 .5-.5z'),
  tatli: c('M6 10h12l1.5 7.5h-15zM6 10c0-2.8 2.7-5 6-5s6 2.2 6 5M3 20.5h18'),
  kahvalti: c(daire(10, 12, 7), 'M15.2 16.8l5 4.2', daire(10, 12, 2.3)),
  sokak: c('M3.5 14a8.5 8.5 0 0 1 17 0zM7.5 14c0-2.6 2-5 4.5-5M3.5 14l1.5 3.5h14l1.5-3.5'),
  meyve: c('M3 8a9 9 0 0 0 18 0zM6.5 8a5.5 5.5 0 0 0 11 0', 'M10 11.5h.01M14 11.5h.01M12 14h.01'),
  cay: c('M5 11h12v4.5a5.5 5.5 0 0 1-5.5 5.5h-1A5.5 5.5 0 0 1 5 15.5zM9 11V9h4v2M11 9V7.2M17 13.5l3.5-2.5M5 12.5H3.5v3H5.6'),
  kahve: c('M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M4 21.5h13', 'M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3'),
  bardak: c('M6 8h12l-1.5 13h-9zM5 8h14M12 8l2-5.5h3'),
  sut: c('M7 3h10l-1.2 18H8.2zM7.5 9h9'),
  patates: c('M7 5.5c3-2 9-1.5 11 2.5s1 9-3 11-10 1.5-11.5-2.5S4 7.5 7 5.5z', 'M9.5 9.5h.01M14 8.5h.01M11.5 14h.01M15.5 13h.01'),
  cikolata: c('M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM6 9h12M6 15h12M12 3v18'),
  dondurma: c('M8 10.5l4 10.5 4-10.5', 'M7 10.5a5 5 0 0 1 10 0z'),
  madenSuyu: c('M10 2.5h4M10.5 2.5v3L8 8.5V20a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 20V8.5l-2.5-3v-3', daire(11, 16.5, 1.1), daire(13.3, 12.8, 0.8)),
  gazoz: c('M10 2.5h4M10.5 2.5v4.5c-1.6 1-2.5 2.6-2.5 4.5V20a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 20v-8.5c0-1.9-.9-3.5-2.5-4.5V2.5M8 14h8'),
  kahveBardagi: c('M6.5 6.5h11l-1.3 14a1.5 1.5 0 0 1-1.5 1.5H9.3a1.5 1.5 0 0 1-1.5-1.5zM5.5 6.5h13M7.5 6.5l1-3h7l1 3M7.3 11.5h9.4'),
  biskuvi: c(daire(12, 12, 8.5), 'M9 9h.01M14.5 8.5h.01M12 12.5h.01M8.5 15h.01M15.5 14.5h.01'),
  gofret: c('M5 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M4 14h16M9.3 6v12M14.7 6v12'),
  burger: c('M4 10.5a8 6 0 0 1 16 0zM3.5 14h17M4.5 17.5h15a1.5 1.5 0 0 1-1.5 2.5H6a1.5 1.5 0 0 1-1.5-2.5z', 'M9 7.5h.01M12.5 6.5h.01M15 8h.01'),
  pizza: c('M12 21.5L3 6.5a15 15 0 0 1 18 0z', 'M4.7 9.3a12 12 0 0 1 14.6 0', daire(10.5, 12, 1.2), daire(13.6, 15.5, 1)),
  peynir: c('M3 17.5V11L17 5l4 6v6.5zM3 11h18', daire(8, 14.5, 1.2), daire(15, 14.2, 1.5)),
  film: c('M4 9.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM4 9.5l-.6-3.3 15.3-2.7.6 3.3zM8.4 5.4l2.3 3.1M13.3 4.5l2.3 3.1'),
  dizi: c('M5 6.5h14A2 2 0 0 1 21 8.5v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM8.5 2.5l3.5 4 3.5-4'),
  kitap: c('M12 6.5c-2-1.6-4.7-2-8-2v13.5c3.3 0 6 .4 8 2 2-1.6 4.7-2 8-2V4.5c-3.3 0-6 .4-8 2zM12 6.5v13.5'),
  restoran: c('M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.2 1.2-3.5 3.7-3.5 7 0 1.7.9 3 3.5 3'),
  kase: c('M3.5 12h17c0 4-3.5 7-8.5 7s-8.5-3-8.5-7zM8.5 21h7', 'M9.5 9.5L20 5M9 7L18.5 2.5'),
  // Yerler, doğa, tarih, bilim
  konum: c('M12 21.5c4-4.6 6.5-7.9 6.5-11.5a6.5 6.5 0 0 0-13 0c0 3.6 2.5 6.9 6.5 11.5z', daire(12, 10, 2.3)),
  simsek: c('M13 2.5L5 13.5h6l-1 8 8.5-11.5h-6z'),
  madalya: c(daire(12, 15.5, 5.5), 'M9.3 10.6L5.5 3h4L12 8.5 14.5 3h4l-3.8 7.6'),
  kisiler: c(daire(9, 8, 3.3), 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6', 'M15.5 4.9a3.3 3.3 0 0 1 0 6.2M17.5 14.3c2 .8 3.5 2.9 3.5 5.7'),
  sehir: c('M3 21h18M5 21V9h5v12M10 21V4h6v17M16 21v-9h3v9'),
  top: c(daire(12, 12, 9), 'M12 8.5l3.3 2.4-1.3 3.9h-4l-1.3-3.9zM12 8.5V3.5M15.3 10.9l4.4-1.4M14 14.8l2.7 3.8M10 14.8l-2.7 3.8M8.7 10.9L4.3 9.5'),
  gundogumu: c('M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M5.6 8.6l2 2M18.4 8.6l-2 2M7.5 21.5h9'),
  dunya: c(daire(12, 12, 9), 'M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z'),
  harita: c('M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5-6-2.5-6 2.5zM9 3.5V18M15 6v14.5'),
  dag: c('M2.5 20L9 8l4 7 2.5-4 6 9z', 'M7.2 11.3l1.8 1.2 1.6-1.4'),
  tac: c('M3.5 8l4.2 4L12 5l4.3 7 4.2-4-1.8 11H5.3zM5.8 15.5h12.4'),
  parsomen: c('M7 4h11a2 2 0 0 1 2 2v1h-4M16 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1h11M7 4a2 2 0 0 0-2 2v11M9 9h5M9 12.5h5'),
  deney: c('M9.5 3.5h5M10.5 3.5V9L5.2 18.3A1.6 1.6 0 0 0 6.6 20.7h10.8a1.6 1.6 0 0 0 1.4-2.4L13.5 9V3.5M7.6 14.5h8.8'),
  gezegen: c(daire(12, 12, 5.5), 'M5.6 15.3C3.4 17.2 2.4 19 3 19.8c1.2 1.4 7-1.6 12.2-6.8S22.4 3.4 21 2.2c-.7-.6-2.6.3-4.6 2.1'),
} satisfies Record<string, Cizim>;
export type OyunSimgeAdi = keyof typeof OYUN;

/** Katalog ve şablon verisindeki emojiler → oyun simgesi. Eşlenmeyen emoji ekranda emoji kalır. */
const EMOJI: Record<string, OyunSimgeAdi> = {
  '🙈': 'kor', '🏆': 'tier', '🎲': 'korTier', '🎯': 'dogruSira', '✅': 'dogruSira', '👥': 'kisiler', '🔢': 'sayilar', '🧮': 'islemler',
  '🍲': 'corba', '🍢': 'kebap', '🍮': 'tatli', '🍳': 'kahvalti', '🥙': 'sokak', '🍉': 'meyve',
  '🫖': 'cay', '🫧': 'madenSuyu', '🧃': 'gazoz', '🧋': 'kahveBardagi', '🍪': 'biskuvi', '🧇': 'gofret',
  '🍔': 'burger', '🍕': 'pizza', '🧀': 'peynir', '🎬': 'film', '📺': 'dizi', '📚': 'kitap', '🍽': 'restoran', '☕': 'kahve', '🥤': 'bardak', '🥛': 'sut', '🥔': 'patates', '🍫': 'cikolata', '🍦': 'dondurma',
  '🏙': 'sehir', '⚽': 'top', '🌅': 'gundogumu', '🌍': 'dunya', '🗺': 'harita', '🏔': 'dag',
  '🍜': 'kase', '📍': 'konum', '⚡': 'simsek', '🏅': 'madalya',
  '👑': 'tac', '📜': 'parsomen', '⚗': 'deney', '🪐': 'gezegen',
};

/** Emojinin değişken seçicisi (U+FE0F) olmadan hâli: "🏙️" ile "🏙" aynı. */
const sade = (s: string) => s.replace(/️/g, '').trim();

/** Verideki `simge` (emoji ya da doğrudan simge adı) → çizim; tanınmıyorsa null. */
export function oyunSimgesi(simge: string): Cizim | null {
  if (simge in OYUN) return OYUN[simge as OyunSimgeAdi];
  const ad = EMOJI[sade(simge)];
  return ad ? OYUN[ad] : null;
}
