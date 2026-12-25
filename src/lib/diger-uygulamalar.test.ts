import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIGER_UYGULAMALAR, digerUygulamalar, magazaAdresi, magazaRozeti, uygulamaAdi } from './diger-uygulamalar';
import { DILLER } from './i18n';
import { APP_STORE_ID } from './site';

const dosya = (yol: string) => new URL(`../../public${yol}`, import.meta.url);

describe('diğer uygulamalarım', () => {
  it('her uygulama yalnızca kendi dillerinde', () => {
    const idler = (dil: (typeof DILLER)[number]) => digerUygulamalar(dil).map(u => u.id);
    expect(idler('tr')).toEqual(['harita', 'sence', 'mangala', 'ringful']);
    expect(idler('ko')).toEqual(['ringful']);
    for (const dil of DILLER.filter(d => d !== 'tr' && d !== 'ko')) expect(idler(dil), dil).toEqual(['harita', 'mangala', 'ringful']);
  });

  it('adlar dile göre', () => {
    expect(digerUygulamalar('tr').map(u => uygulamaAdi(u, 'tr'))[0]).toBe('Harita Avcısı');
    expect(digerUygulamalar('de').map(u => uygulamaAdi(u, 'de'))[0]).toBe('Map Hunter');
  });

  it('bağlantılar birbirinden ve bu uygulamadan farklı', () => {
    const adresler = DIGER_UYGULAMALAR.map(magazaAdresi);
    expect(new Set(adresler).size).toBe(DIGER_UYGULAMALAR.length);
    expect(adresler.some(a => a.includes(APP_STORE_ID))).toBe(false);
  });

  it('her uygulamanın simgesi, her dilin 40 piksellik rozeti var', () => {
    for (const u of DIGER_UYGULAMALAR) expect(existsSync(dosya(`/uygulamalar/${u.id}.png`)), u.id).toBe(true);
    for (const dil of DILLER) expect(readFileSync(dosya(magazaRozeti(dil)), 'utf8'), dil).toMatch(/<svg[^>]* height="40"/);
  });
});
