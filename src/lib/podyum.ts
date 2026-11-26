/*
 * Prototip liste ekranı (Kasım 2026): sıralamanın ilk üçü podyumda, gerisi numaralı satırlarda.
 * Podyum ekranda 2-1-3 diziliyor (birinci ortada, en yüksekte). Burada React yok.
 */

export interface PodyumYeri<T> {
  kayit: T;
  /** 1'den başlayan sıra. */
  sira: number;
}

export interface PodyumBolumu<T> {
  /** Ekrandaki sırayla: [2., 1., 3.] — eksik yerler atlanıyor. */
  podyum: PodyumYeri<T>[];
  /** 4. ve sonrası, sıra numaralarıyla. */
  kalan: PodyumYeri<T>[];
}

export function podyumaAyir<T>(siralama: T[]): PodyumBolumu<T> {
  const numarali = siralama.map((kayit, i) => ({ kayit, sira: i + 1 }));
  const ilkUc = numarali.slice(0, 3);
  const podyum = [ilkUc[1], ilkUc[0], ilkUc[2]].filter((x): x is PodyumYeri<T> => !!x);
  return { podyum, kalan: numarali.slice(3) };
}

/**
 * Yeni maddenin yerleştiği konumun komşuları: sonuç ekranında "X'in altında, Y'nin üstünde".
 * `siralama` maddenin girdiği hâliyle (madde dahil); `konum` 0'dan başlıyor.
 */
export function komsular<T>(siralama: T[], konum: number): { ust: T | null; alt: T | null } {
  return {
    ust: konum > 0 ? siralama[konum - 1] ?? null : null,
    alt: siralama[konum + 1] ?? null,
  };
}
