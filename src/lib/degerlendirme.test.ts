import { describe, expect, it } from 'vitest';
import { BEKLEME_MS, gunYaz, gunuSay, istensinMi, kaydiCoz } from './degerlendirme';

const BOS = { gun: 0, sonGun: null, istendi: null };
const SIMDI = new Date(2026, 11, 22, 14, 0).getTime();

describe('kaydiCoz', () => {
  it('boş, bozuk ya da tanınmayan kayıt sıfırdan başlar', () => {
    for (const ham of [null, '', 'x', 'null', '3', '{"gun":"iki","sonGun":5,"istendi":-1}']) {
      expect(kaydiCoz(ham)).toEqual(BOS);
    }
  });
  it('yazılanı aynen okur', () => {
    const k = { gun: 3, sonGun: '2026-12-21', istendi: SIMDI };
    expect(kaydiCoz(JSON.stringify(k))).toEqual(k);
  });
});

describe('gunuSay', () => {
  it('aynı gün bir kez, farklı günler ayrı ayrı sayılır', () => {
    const ilk = gunuSay(BOS, '2026-12-21');
    expect(ilk).toEqual({ gun: 1, sonGun: '2026-12-21', istendi: null });
    expect(gunuSay(ilk, '2026-12-21')).toBe(ilk);
    expect(gunuSay(ilk, '2026-12-22').gun).toBe(2);
  });
  it('gün cihazın takvimine göre', () => {
    expect(gunYaz(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(gunYaz(new Date(2026, 0, 6, 0, 1))).toBe('2026-01-06');
  });
});

describe('istensinMi', () => {
  it('ilk gün istenmez, ikinci farklı günde istenir', () => {
    expect(istensinMi({ ...BOS, gun: 1 }, SIMDI)).toBe(false);
    expect(istensinMi({ ...BOS, gun: 2 }, SIMDI)).toBe(true);
  });
  it('son istekten sonra 120 gün beklenir', () => {
    const k = { gun: 9, sonGun: '2026-12-22', istendi: SIMDI };
    expect(istensinMi(k, SIMDI + BEKLEME_MS - 1)).toBe(false);
    expect(istensinMi(k, SIMDI + BEKLEME_MS)).toBe(true);
  });
});
