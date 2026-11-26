/*
 * Ana ekranda listeler son açılandan başlayarak diziliyor: insan çoğunlukla aynı iki üç listeye
 * dönüyor, kayıt sayısına göre dizide onlar aşağıda kalabiliyordu. Ziyaretler yalnızca bu
 * cihazda (`localStorage`): bir kolaylık, kaybolursa liste eski sırasına (madde sayısı) döner.
 * Hiç açılmamış listeler açılanların altında, gelen sırayı koruyarak.
 */

export const SON_ACILAN_ANAHTAR = 'siralama-defteri:son-acilan';
/** Saklanan en fazla ziyaret; eskiler düşüyor ki depo büyümesin. */
export const SON_ACILAN_SINIR = 50;

/** Liste kimliği → son açılış zamanı (ms). */
export type Ziyaretler = Record<string, number>;

export function ziyaretEkle(z: Ziyaretler, id: string, zaman: number): Ziyaretler {
  const yeni = { ...z, [id]: zaman };
  const anahtarlar = Object.keys(yeni);
  if (anahtarlar.length <= SON_ACILAN_SINIR) return yeni;
  const kalan = anahtarlar.sort((a, b) => yeni[b] - yeni[a]).slice(0, SON_ACILAN_SINIR);
  return Object.fromEntries(kalan.map(k => [k, yeni[k]]));
}

/** Depodan okunan değer güvenilmez: yalnızca sayı değerli alanlar kalıyor. */
export function ziyaretleriAyristir(ham: string | null): Ziyaretler {
  if (!ham) return {};
  try {
    const veri: unknown = JSON.parse(ham);
    if (!veri || typeof veri !== 'object' || Array.isArray(veri)) return {};
    return Object.fromEntries(
      Object.entries(veri).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)),
    ) as Ziyaretler;
  } catch {
    return {};
  }
}

/** Açılanlar en yeniden eskiye, sonra açılmamışlar gelen sırayla (dizi değişmiyor, kopya dönüyor). */
export function sonAcilanaGore<T extends { id: string }>(listeler: T[], z: Ziyaretler): T[] {
  return listeler
    .map((l, i) => ({ l, i, t: z[l.id] }))
    .sort((a, b) => {
      if (a.t !== undefined && b.t !== undefined) return b.t - a.t || a.i - b.i;
      if (a.t !== undefined) return -1;
      if (b.t !== undefined) return 1;
      return a.i - b.i;
    })
    .map(x => x.l);
}

export function ziyaretleriOku(): Ziyaretler {
  try {
    return ziyaretleriAyristir(window.localStorage.getItem(SON_ACILAN_ANAHTAR));
  } catch {
    return {};
  }
}

export function ziyaretiKaydet(id: string): void {
  try {
    const z = ziyaretEkle(ziyaretleriOku(), id, Date.now());
    window.localStorage.setItem(SON_ACILAN_ANAHTAR, JSON.stringify(z));
  } catch {
    // Gizli pencere ya da kapalı depo: sıralama eski hâliyle kalır.
  }
}
