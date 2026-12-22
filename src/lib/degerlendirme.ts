import { APP_STORE_ID, MOBIL } from './site';

/**
 * App Store puanı: iOS'un kendi puan penceresi ve Hakkında'daki "Uygulamayı değerlendir"
 * (`ios/App/App/Degerlendirme.swift`). Pencerenin gerçekten açılıp açılmayacağına sistem karar veriyor (Apple yılda
 * en fazla üç kez gösteriyor); buradaki kural yalnızca ne zaman istendiği:
 *
 * - Bir iş az önce bitince: oyunun sonucu geldi ya da eklenen madde listede yerini buldu ("Bitti"). Açılışta, yarım
 *   kalan işte, kameralı oyunda (sonuçta video var) ve doğru cevabı olup kötü geçen oyunda istenmiyor.
 * - Böyle anlar en az iki farklı güne yayılmış olmalı; ilk gün istenmiyor.
 * - Son istekten bu yana en az 120 gün geçmiş olmalı.
 *
 * Önce "beğendin mi?" diye sorup memnun olmayanı başka yere yönlendirmek yok: mağaza kurallarına aykırı. Günler ve son
 * isteğin zamanı yalnızca bu cihazda, hiçbir yere gönderilmiyor. Webde hiçbir şey yapmıyor.
 */
const DEPO = 'siralama-defteri:degerlendirme';
export const EN_AZ_GUN = 2;
export const BEKLEME_MS = 120 * 24 * 60 * 60 * 1000;
/** Sonuç ekranı önce görünsün; pencere biraz sonra. */
export const GECIKME_MS = 2500;

export interface DegerlendirmeKaydi {
  /** İyi biten bir işi olan farklı gün sayısı. */
  gun: number;
  /** Bunların sonuncusu (YYYY-AA-GG, cihazın günü). */
  sonGun: string | null;
  /** Pencerenin en son istendiği an (ms). */
  istendi: number | null;
}

const BOS: DegerlendirmeKaydi = { gun: 0, sonGun: null, istendi: null };

/** Depodaki kayıt; yoksa ya da bozuksa boş. */
export function kaydiCoz(ham: string | null): DegerlendirmeKaydi {
  if (!ham) return BOS;
  try {
    const k = JSON.parse(ham) as Partial<DegerlendirmeKaydi> | null;
    return {
      gun: typeof k?.gun === 'number' && k.gun > 0 ? k.gun : 0,
      sonGun: typeof k?.sonGun === 'string' ? k.sonGun : null,
      istendi: typeof k?.istendi === 'number' && k.istendi > 0 ? k.istendi : null,
    };
  } catch {
    return BOS;
  }
}

/** Cihazın takvim günü. */
export function gunYaz(an: Date): string {
  const iki = (n: number) => String(n).padStart(2, '0');
  return `${an.getFullYear()}-${iki(an.getMonth() + 1)}-${iki(an.getDate())}`;
}

/** İyi biten iş: günü sayılıyor, aynı gün bir kez. */
export const gunuSay = (k: DegerlendirmeKaydi, bugun: string): DegerlendirmeKaydi =>
  k.sonGun === bugun ? k : { ...k, gun: k.gun + 1, sonGun: bugun };

export const istensinMi = (k: DegerlendirmeKaydi, simdi: number): boolean =>
  k.gun >= EN_AZ_GUN && (k.istendi === null || simdi - k.istendi >= BEKLEME_MS);

// ── Uygulama ─────────────────────────────────────────────────────────────

interface DegerlendirmeEklentisi {
  iste(): Promise<void>;
  yorumSayfasi(s: { appId: string }): Promise<void>;
}

function oku(): DegerlendirmeKaydi {
  try {
    return kaydiCoz(localStorage.getItem(DEPO));
  } catch {
    return BOS;
  }
}

/** Yazılamazsa `false`: son istek hatırlanamayacaksa pencere hiç istenmesin. */
function yaz(k: DegerlendirmeKaydi): boolean {
  try {
    localStorage.setItem(DEPO, JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}

async function eklentiyle(is: (e: DegerlendirmeEklentisi) => Promise<void>) {
  try {
    const { Capacitor, registerPlugin } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform()) return;
    await is(registerPlugin<DegerlendirmeEklentisi>('Degerlendirme'));
  } catch {
    // Puan penceresi uygulamanın işini bölmemeli.
  }
}

/**
 * Bir iş az önce iyi bitti: gün sayılıyor, zamanı geldiyse pencere `GECIKME_MS` sonra isteniyor. Dönen fonksiyon
 * bekleyen isteği iptal ediyor (sonuç ekranından hemen çıkıldıysa).
 */
export function isBitti(): () => void {
  if (!MOBIL) return () => undefined;
  const kayit = gunuSay(oku(), gunYaz(new Date()));
  if (!yaz(kayit) || !istensinMi(kayit, Date.now())) return () => undefined;
  const zamanlayici = setTimeout(() => {
    if (yaz({ ...kayit, istendi: Date.now() })) void eklentiyle(e => e.iste());
  }, GECIKME_MS);
  return () => clearTimeout(zamanlayici);
}

/** Hakkında'daki "Uygulamayı değerlendir": App Store'da yorum yazma sayfası. */
export const yorumSayfasiniAc = () => eklentiyle(e => e.yorumSayfasi({ appId: APP_STORE_ID }));
