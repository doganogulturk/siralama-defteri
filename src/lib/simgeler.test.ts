import { describe, expect, it } from 'vitest';
import { ARAYUZ, OYUN, oyunSimgesi } from './simgeler';
import { katalog } from './katalog';
import { sablonlar } from './sablonlar';
import { DOGRU_SIRA_LISTELERI } from './dogru-sira-listeler';

/** Path verisinde yalnızca SVG komutları ve sayılar: yazım hatası tuvalde de sessizce kaybolurdu. */
const GECERLI = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/;

describe('simgeler', () => {
  it('bütün çizimler geçerli path verisi', () => {
    for (const [ad, cizim] of Object.entries({ ...ARAYUZ, ...OYUN })) {
      expect(cizim.length, ad).toBeGreaterThan(0);
      for (const p of cizim) expect(p.d, ad).toMatch(GECERLI);
    }
  });

  it('katalogdaki, Doğru Sıra ve şablonlardaki her emoji bir çizgi simgeye eşleniyor', () => {
    const emojiler = [
      ...katalog('tr').map(l => l.simge),
      ...DOGRU_SIRA_LISTELERI.map(l => l.simge),
      ...sablonlar('tr').map(s => s.simge),
      '🙈', '🏆', '🎲', '🎯', '🔢',
    ];
    for (const e of emojiler) expect(oyunSimgesi(e), e).not.toBeNull();
  });

  it('değişken seçicili emoji ve doğrudan simge adı da tanınıyor; bilinmeyen null', () => {
    expect(oyunSimgesi('🏙️')).toBe(OYUN.sehir);
    expect(oyunSimgesi('🏙')).toBe(OYUN.sehir);
    expect(oyunSimgesi('sayilar')).toBe(OYUN.sayilar);
    expect(oyunSimgesi('🦄')).toBeNull();
  });
});
