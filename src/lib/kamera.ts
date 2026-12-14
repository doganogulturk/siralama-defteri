/*
 * Kameralı Kör Sıralama: ön kameranın görüntüsü, başın üstünde sıradaki kayıt ve yanda
 * yuvalar tek bir tuvalde (canvas) çiziliyor; kayıt da o tuvalden alınıyor. Ekranda
 * görülen ile videoya giren aynı şey. Burada React yok, yalnızca ölçüler ve seçimler:
 * yerleşim, dokunuşun hangi yuvaya düştüğü, kayıt biçimi, kırpma, metni sığdırma.
 *
 * Video cihazdan çıkmıyor: kayıt tarayıcıda bir dosyaya dönüşüyor, kişi onu sistemin
 * paylaşım menüsüyle kendisi gönderiyor ya da indiriyor.
 */

/** Tuvalin boyu: dikey 9:16, Instagram ve TikTok'un tam ekran videosu. */
export const KAMERA_GENISLIK = 720;
export const KAMERA_YUKSEKLIK = 1280;

export interface Kutu { x: number; y: number; w: number; h: number }

/*
 * Güvenli alanlar: Instagram ve TikTok videonun üstünü (~%9) ve altını (~%15) kendi
 * yazılarıyla, sağ kenarını (~%15) düğmeleriyle örtüyor. Kart üstte ama o şeridin
 * altında, yuvalar solda ve alttaki şeridin üstünde bitiyor.
 */
const UST_BOSLUK = 120;
const ALT_BOSLUK = 190;
const KENAR = 28;

/** Başın üstündeki kart: yatayda ortada. */
export const KART: Kutu = { x: 110, y: UST_BOSLUK + 56, w: KAMERA_GENISLIK - 220, h: 168 };

/** Kartın üstündeki başlık hapının dikey ortası. */
export const BASLIK_Y = UST_BOSLUK + 22;

/**
 * Yuvalar: sol kenarda alt alta; yüz çoğunlukla ortada kaldığı için dar bir sütun.
 * `grup` > 1 ise yuvalar o kadarlık gruplar hâlinde, gruplar arasında ek boşlukla
 * (Kör Tier: her kademede iki yer).
 */
export function yuvaKutulari(adet: number, grup = 1): Kutu[] {
  const ust = KART.y + KART.h + 40;
  const alt = KAMERA_YUKSEKLIK - ALT_BOSLUK;
  const aralik = 8;
  const grupAraligi = grup > 1 ? 14 : 0;
  const gruplar = Math.ceil(adet / grup);
  const h = Math.min(68, Math.floor((alt - ust - aralik * (adet - 1) - grupAraligi * (gruplar - 1)) / adet));
  return Array.from({ length: adet }, (_, i) => ({
    x: KENAR, y: ust + i * (h + aralik) + Math.floor(i / grup) * grupAraligi, w: 262, h,
  }));
}

/**
 * Gruplu tahtada dokunulan yuva doluysa grubundaki ilk boş yuva (Kör Tier'de kademenin
 * öbür yeri); grup yoksa ya da hepsi doluysa null.
 */
export function gruptaBos(yuva: number, grup: number, dolu: (i: number) => boolean): number | null {
  if (!dolu(yuva)) return yuva;
  const bas = Math.floor(yuva / grup) * grup;
  for (let i = bas; i < bas + grup; i++) if (!dolu(i)) return i;
  return null;
}

/** Dokunuşun tuval koordinatı hangi yuvaya düşüyor; kenarlarda biraz pay bırakılıyor. */
export function isabet(x: number, y: number, kutular: Kutu[], pay = 4): number | null {
  const i = kutular.findIndex(k => x >= k.x - pay && x <= k.x + k.w + pay && y >= k.y - pay && y <= k.y + k.h + pay);
  return i === -1 ? null : i;
}

/**
 * Ekrandaki noktayı tuval koordinatına çevirir. Tuval ekranda 9:16 oranını koruyarak
 * ölçekleniyor (`object-fit: contain` gibi); kenarda kalan boşluklar hesaba katılıyor.
 */
export function tuvalNoktasi(
  istemciX: number, istemciY: number,
  alan: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  const olcek = Math.min(alan.width / KAMERA_GENISLIK, alan.height / KAMERA_YUKSEKLIK);
  const solBosluk = (alan.width - KAMERA_GENISLIK * olcek) / 2;
  const ustBosluk = (alan.height - KAMERA_YUKSEKLIK * olcek) / 2;
  return { x: (istemciX - alan.left - solBosluk) / olcek, y: (istemciY - alan.top - ustBosluk) / olcek };
}

/**
 * Kamera görüntüsünün genişliği: 0 hedefi tamamen dolduruyor (`cover`, yakın), 1 kaynağın
 * tamamını gösteriyor (`contain`, geniş; kalan yer zeminle doluyor). Ön kamera çoğu
 * telefonda yatay ya da 4:3 görüntü veriyor; 9:16'ya doldurmak onu ortadan kırpıp yüzü
 * büyütüyordu. Oyuncu önizlemede seçiyor (`KAMERA_GENISLIKLERI`).
 */
export const KAMERA_GENISLIKLERI = [
  { ad: 'yakin', deger: 0 },
  { ad: 'orta', deger: 0.5 },
  { ad: 'genis', deger: 1 },
] as const;
export type KameraGenisligi = (typeof KAMERA_GENISLIKLERI)[number]['ad'];
/**
 * Varsayılan Geniş: kameranın görüntüsünün tamamı, hiç yakınlaştırmadan (Aralık 2026; önce
 * Orta'ydı ve 4:3 görüntüyü kırpıp yüzü büyütüyordu). Yakın ve Orta isteyene seçenek.
 */
export const KAMERA_GENISLIGI_VARSAYILAN: KameraGenisligi = 'genis';

/**
 * Kameradan istenen görüntü. Boyutlar sensörün kendi (yatay) yönünde yazılıyor: telefon
 * tarayıcıları görüntüyü cihazın yönüne çeviriyor, dikey tutulan telefonda 720×1280 ya da
 * 960×1280 dikey kare geliyor. Önceki istek (720×1280, dikey) sensörde karşılığı olmayan bir
 * boyuttu; tarayıcı en yakın olarak 640×480'i seçip yatay ya da düşük çözünürlüklü görüntü
 * veriyordu. 1280×960: 4:3 sensörün tamamı (en geniş açı) varsa o, yoksa 1280×720.
 */
export const KAMERA_ISTEGI: MediaTrackConstraints = {
  facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30 },
};

/**
 * Kaynağın hedefe çizimi, `genislik` (0–1) kadar uzaklaştırılmış: ölçek doldurmakla
 * sığdırmak arasında. Taşan eksen ortadan kırpılıyor, sığan eksen ortalanıyor.
 * Kaynak dikdörtgeni (`sx…sh`) ve hedefteki yeri (`dx…dh`).
 */
export function kameraYerlesimi(kaynakW: number, kaynakH: number, hedefW: number, hedefH: number, genislik: number) {
  const doldur = Math.max(hedefW / kaynakW, hedefH / kaynakH);
  const sigdir_ = Math.min(hedefW / kaynakW, hedefH / kaynakH);
  const g = Math.min(1, Math.max(0, genislik));
  const olcek = doldur + (sigdir_ - doldur) * g;
  const eksen = (kaynak: number, hedef: number) => {
    const boy = kaynak * olcek;
    return boy >= hedef
      ? { s: (kaynak - hedef / olcek) / 2, sb: hedef / olcek, d: 0, db: hedef }
      : { s: 0, sb: kaynak, d: (hedef - boy) / 2, db: boy };
  };
  const x = eksen(kaynakW, hedefW);
  const y = eksen(kaynakH, hedefH);
  return { sx: x.s, sy: y.s, sw: x.sb, sh: y.sb, dx: x.d, dy: y.d, dw: x.db, dh: y.db };
}

/** Kaynağı hedefi tamamen dolduracak biçimde ortadan kırpar (`object-fit: cover`). */
export function kapakKirp(kaynakW: number, kaynakH: number, hedefW: number, hedefH: number) {
  const oran = Math.max(hedefW / kaynakW, hedefH / kaynakH);
  const sw = hedefW / oran;
  const sh = hedefH / oran;
  return { sx: (kaynakW - sw) / 2, sy: (kaynakH - sh) / 2, sw, sh };
}

/**
 * Kayıt biçimi. MP4 önce: Instagram ve TikTok WebM'i her yerde kabul etmiyor; iOS Safari
 * zaten yalnızca MP4 yazıyor, Android Chrome (126+) da MP4 yazabiliyor. Hiçbiri
 * desteklenmiyorsa tarayıcının varsayılanı (boş biçim).
 */
const BICIMLER: { mime: string; uzanti: 'mp4' | 'webm' }[] = [
  { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', uzanti: 'mp4' },
  { mime: 'video/mp4;codecs=avc1,mp4a', uzanti: 'mp4' },
  { mime: 'video/mp4', uzanti: 'mp4' },
  { mime: 'video/webm;codecs=vp9,opus', uzanti: 'webm' },
  { mime: 'video/webm;codecs=vp8,opus', uzanti: 'webm' },
  { mime: 'video/webm', uzanti: 'webm' },
];

export function kayitBicimi(destekli: (mime: string) => boolean): { mime: string; uzanti: 'mp4' | 'webm' } {
  return BICIMLER.find(b => destekli(b.mime)) ?? { mime: '', uzanti: 'webm' };
}

/** Kaydedilen dosyanın gerçek türünden uzantı: tarayıcı istenenden başka bir tür yazabilir. */
export const uzantiTurden = (tur: string): 'mp4' | 'webm' => (tur.includes('mp4') ? 'mp4' : 'webm');

/**
 * Metni genişliğe sığdırır: önce yazı boyutunu kademe kademe küçültür, en küçükte de
 * sığmazsa sonunu "…" ile keser. `olc` verilen boyuttaki genişliği döndürür (tuvalde
 * `measureText`; testte sahte bir ölçü).
 */
export function sigdir(
  metin: string, enGenis: number, boyutlar: number[], olc: (metin: string, boyut: number) => number,
): { metin: string; boyut: number } {
  for (const boyut of boyutlar) {
    if (olc(metin, boyut) <= enGenis) return { metin, boyut };
  }
  const boyut = boyutlar[boyutlar.length - 1];
  let kes = [...metin];
  while (kes.length > 1 && olc(`${kes.join('').trimEnd()}…`, boyut) > enGenis) kes = kes.slice(0, -1);
  return { metin: `${kes.join('').trimEnd()}…`, boyut };
}

/** Kayıt süresi "0:07" biçiminde. */
export const sureYaz = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** 0→1 arası ilerlemeye yumuşak çıkış. */
export const yumusak = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/**
 * Tarayıcı kameralı oyunu kaldırabilir mi: kamera, tuvalden akış ve kayıt. Biri yoksa
 * "Kamerayla oyna" hiç gösterilmiyor. Yalnızca tarayıcıda çağrılmalı.
 */
export function kameraDestekleniyor(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return (
    !!navigator.mediaDevices?.getUserMedia &&
    typeof window.MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype
  );
}
