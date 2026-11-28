import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type Bekleyen, girisYontemi, kaliciHataMi, KUYRUK_SINIRI, kuyrugaEkle, OTURUM_ZAMAN_ASIMI_MS, oturumSuruyor } from './olcum';
import { OLAYLAR, maddeDurumu } from './olcum-olaylar';

const bekleyen = (n: number): Bekleyen => ({ olay: 'madde_eklendi', ozellikler: { n }, zaman: '', oturum_id: 'o', dil: 'tr' });

describe('ölçüm', () => {
  it('olay sözlüğü sunucudaki listeyle aynı', () => {
    // Geçiş dosyası çalıştırılınca siliniyor; duruyorsa o da aynı listeyi taşımalı.
    for (const dosya of ['../../supabase/schema.sql', '../../supabase/2026-11-olcum.sql']) {
      const yol = new URL(dosya, import.meta.url);
      if (!existsSync(yol)) continue;
      const sql = readFileSync(yol, 'utf8');
      const liste = sql.match(/olay text not null check \(olay in \(([^)]*)\)\)/)?.[1] ?? '';
      expect([...liste.matchAll(/'([a-z_]+)'/g)].map(m => m[1]).sort(), dosya).toEqual([...OLAYLAR].sort());
    }
  });

  it('oturum 30 dakikalık arayla sürer, sonra yenisi açılır', () => {
    const simdi = 1_000_000_000;
    expect(oturumSuruyor(null, simdi)).toBe(false);
    expect(oturumSuruyor({ id: 'a', son: simdi - OTURUM_ZAMAN_ASIMI_MS }, simdi)).toBe(true);
    expect(oturumSuruyor({ id: 'a', son: simdi - OTURUM_ZAMAN_ASIMI_MS - 1 }, simdi)).toBe(false);
  });

  it('kuyruk sınırı aşılınca en eskiler atılır', () => {
    let kuyruk: Bekleyen[] = [];
    for (let i = 0; i < KUYRUK_SINIRI + 5; i++) kuyruk = kuyrugaEkle(kuyruk, bekleyen(i));
    expect(kuyruk).toHaveLength(KUYRUK_SINIRI);
    expect(kuyruk[0].ozellikler).toEqual({ n: 5 });
  });

  it('sunucunun reddi kalıcı, ağ hatası ve kurulmamış fonksiyon geçici', () => {
    expect(kaliciHataMi({ code: 'P0001' })).toBe(true);
    expect(kaliciHataMi({ code: '23514' })).toBe(true);
    expect(kaliciHataMi({ code: 'PGRST202' })).toBe(false);
    expect(kaliciHataMi({ code: '' })).toBe(false);
    expect(kaliciHataMi(null)).toBe(false);
  });

  it('giriş yöntemi ve maddenin durumu', () => {
    expect(girisYontemi('apple')).toBe('apple');
    expect(girisYontemi('google')).toBe('google');
    expect(girisYontemi('email')).toBe('diger');
    expect(girisYontemi(null)).toBe('diger');
    expect(maddeDurumu({ denendi: false })).toBe('bekleyen');
    expect(maddeDurumu({ denendi: true, asla: true })).toBe('asla');
    expect(maddeDurumu({ denendi: true, asla: null })).toBe('sirali');
  });
});
