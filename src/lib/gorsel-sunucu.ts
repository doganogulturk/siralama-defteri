import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { guvenliFoto } from './paylasim';

/*
 * Sunucuda çizilen görsellerin ortak parçaları: paylaşım önizlemesi
 * (`p/[kod]/opengraph-image.tsx`) ve story görseli (`p/[kod]/hikaye`).
 * Renkler uygulamanın açık temasından sabit — görsel temayı izleyemez.
 */

export const RENK = {
  zemin: '#f8f7f4',
  yuzey: '#ffffff',
  yuzey2: '#efede8',
  murekkep: '#1a1512',
  soluk: '#8a847d',
  cizgi: '#e6e3dd',
  vurgu: '#e64611',
  vurguYikama: '#fcebe3',
};

/** Fotoğraf indirme sınırları: yavaş ya da iri bir fotoğraf görseli bekletmesin. */
const FOTO_SURE_MS = 2500;
const FOTO_EN_BUYUK = 4 * 1024 * 1024;
/** Görsel motoru (satori) yalnızca bunları doğrudan çizebiliyor. */
const FOTO_TURLERI = ['image/jpeg', 'image/png', 'image/gif'];
/**
 * Bunlar önce PNG'ye çevriliyor: küçültmeden (`lib/foto.ts`) önce yüklenmiş eski fotoğrafların
 * bir kısmı WebP. HEIC çevrilemiyor (sharp'ın hazır paketinde yok), baş harfe düşüyor.
 */
const CEVRILEN_TURLER = ['image/webp', 'image/avif'];
/** Çevrilen fotoğrafın uzun kenarı: görsellerde en büyük kutu 300 px, iki katı yetiyor. */
const CEVIRI_KENAR = 600;

/**
 * Fotoğrafı sunucuda indirip görsele gömüyor. Motor adresi kendisi indirseydi
 * tek bir bozuk fotoğraf bütün görseli düşürürdü; burada sorunlu fotoğraf baş
 * harflere dönüyor. Yalnızca uygulamanın kendi kovasındaki adresler indiriliyor.
 */
export async function fotoVerisi(url?: string | null): Promise<string | null> {
  const adres = guvenliFoto(url);
  if (!adres) return null;
  try {
    const yanit = await fetch(adres, { signal: AbortSignal.timeout(FOTO_SURE_MS), redirect: 'error' });
    const bildirilen = yanit.headers.get('content-type')?.split(';')[0].trim() ?? '';
    if (!yanit.ok || (!FOTO_TURLERI.includes(bildirilen) && !CEVRILEN_TURLER.includes(bildirilen))) return null;
    if (Number(yanit.headers.get('content-length') ?? 0) > FOTO_EN_BUYUK) return null;
    const veri = Buffer.from(await yanit.arrayBuffer());
    if (veri.byteLength > FOTO_EN_BUYUK) return null;
    // Tür başlığa değil dosyanın ilk baytlarına göre: eski yüklemelerin bir kısmı `.jpg`
    // adıyla ve `image/jpeg` başlığıyla sunulan WebP. Motor onu JPEG sanınca bütün görsel
    // düşüyordu; tanınan üç biçimin dışındaki her şey PNG'ye çevriliyor.
    const tur = gercekTur(veri);
    if (tur) return `data:${tur};base64,${veri.toString('base64')}`;
    const png = await sharp(veri)
      .resize(CEVIRI_KENAR, CEVIRI_KENAR, { fit: 'inside', withoutEnlargement: true })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  } catch {
    return null;
  }
}

/** Görsel motorunun doğrudan çizebildiği biçim, dosyanın imzasından; değilse null. */
function gercekTur(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  return null;
}

/** Yazı tipi verilince motorun kendi Geist'i devreden çıkıyor: ikisi birlikte (OFL, `src/fonts/`). */
export async function yaziTipleri() {
  const [sans, serif] = await Promise.all([
    readFile(join(process.cwd(), 'src/fonts/Geist-Regular.ttf')),
    readFile(join(process.cwd(), 'src/fonts/InstrumentSerif-Regular.ttf')),
  ]);
  return [
    { name: 'Geist', data: sans, style: 'normal' as const, weight: 400 as const },
    { name: 'Instrument Serif', data: serif, style: 'normal' as const, weight: 400 as const },
  ];
}

/** Çince, Japonca ve Korece harfler satırda, görsellerdeki dar başlık yazısının iki buçuk katı yer tutuyor. */
const GENIS_HARF = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]/g;

/** Görsellerdeki başlığın, yazı boyunu seçerken kullanılan uzunluğu. */
export const gorselUzunluk = (ad: string) => ad.length + 1.5 * (ad.match(GENIS_HARF)?.length ?? 0);
