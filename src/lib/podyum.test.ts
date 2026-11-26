import { describe, expect, it } from 'vitest';
import { komsular, podyumaAyir } from './podyum';

describe('podyumaAyir', () => {
  it('ilk üçü 2-1-3 diziyor, gerisini numaralıyor', () => {
    const { podyum, kalan } = podyumaAyir(['a', 'b', 'c', 'd', 'e']);
    expect(podyum).toEqual([{ kayit: 'b', sira: 2 }, { kayit: 'a', sira: 1 }, { kayit: 'c', sira: 3 }]);
    expect(kalan).toEqual([{ kayit: 'd', sira: 4 }, { kayit: 'e', sira: 5 }]);
  });

  it('üçten azsa eksik yerleri atlıyor', () => {
    expect(podyumaAyir(['a']).podyum).toEqual([{ kayit: 'a', sira: 1 }]);
    expect(podyumaAyir(['a', 'b']).podyum.map(p => p.sira)).toEqual([2, 1]);
    expect(podyumaAyir([])).toEqual({ podyum: [], kalan: [] });
  });
});

describe('komsular', () => {
  it('üstteki ve alttaki maddeyi veriyor', () => {
    expect(komsular(['a', 'b', 'c'], 1)).toEqual({ ust: 'a', alt: 'c' });
  });

  it('uçlarda boş dönüyor', () => {
    expect(komsular(['a', 'b'], 0)).toEqual({ ust: null, alt: 'b' });
    expect(komsular(['a', 'b'], 1)).toEqual({ ust: 'a', alt: null });
    expect(komsular(['a'], 0)).toEqual({ ust: null, alt: null });
  });
});
