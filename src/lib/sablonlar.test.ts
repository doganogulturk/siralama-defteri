import { describe, expect, it } from 'vitest';
import { DILLER } from './i18n/diller';
import { SABLON_GRUPLARI, sablonGruplari, sablonOrnekleri, sablonlar } from './sablonlar';
import { topluAyristir, topluSorun } from './toplu';
import { oyunSimgesi } from './simgeler';

describe('sablonlar', () => {
  const BASKA = DILLER.filter(d => d !== 'tr');

  it('Türkçe dışındaki diller aynı şablonları aynı sırayla gösteriyor; kategori sayısı ve dolu/boş oluşu aynı', () => {
    const en = sablonlar('en');
    for (const dil of BASKA) {
      const s = sablonlar(dil);
      expect(s.map(x => x.kimlik), dil).toEqual(en.map(x => x.kimlik));
      s.forEach((x, i) => {
        expect(x.ad, `${dil} ${x.kimlik}`).toBeTruthy();
        expect(x.kategoriler.length, `${dil} ${x.kimlik}`).toBe(en[i].kategoriler.length);
        expect(x.metin === '', `${dil} ${x.kimlik}`).toBe(en[i].metin === '');
      });
    }
  });

  it('kategorili şablonun metnindeki her başlık şablonun kategorisi', () => {
    for (const dil of DILLER) {
      for (const s of sablonlar(dil)) {
        const basliklar = topluAyristir(s.metin).map(b => b.kategori).filter(Boolean);
        for (const b of basliklar) expect(s.kategoriler, `${dil} ${s.kimlik}`).toContain(b);
      }
    }
  });

  it('kimlikler benzersiz, her şablonun çizgi simgesi var, metinler toplu girişe uygun', () => {
    for (const dil of DILLER) {
      const hepsi = sablonlar(dil);
      expect(new Set(hepsi.map(s => s.kimlik)).size).toBe(hepsi.length);
      for (const s of hepsi) {
        expect(oyunSimgesi(s.simge), s.kimlik).not.toBeNull();
        expect(topluSorun(topluAyristir(s.metin), 0), `${dil} ${s.kimlik}`).toBeNull();
      }
    }
  });

  it('gruplar sabit sırada ve hepsi dolu; fikir şablonlarında madde yok', () => {
    for (const dil of DILLER) {
      const gruplar = sablonGruplari(dil);
      expect(gruplar.map(g => g.grup), dil).toEqual(SABLON_GRUPLARI);
      expect(gruplar.flatMap(g => g.sablonlar).length, dil).toBe(sablonlar(dil).length);
      for (const s of gruplar.find(g => g.grup === 'fikir')!.sablonlar) expect(s.metin).toBe('');
    }
  });

  it('örnekler: önce maddeler (tekrarlanan markada çeşitle), yoksa kategoriler', () => {
    expect(sablonOrnekleri({ metin: 'Şekerli:\nCoca-Cola\nPepsi\n\nŞekersiz:\nCoca-Cola, Zero Sugar\nPepsi, Max', kategoriler: ['Şekerli'] }))
      .toEqual(['Coca-Cola', 'Pepsi', 'Coca-Cola Zero Sugar']);
    expect(sablonOrnekleri({ metin: 'Çaykur, Rize Turist\nÇaykur, Tiryaki\nDoğuş, Karadeniz', kategoriler: [] }))
      .toEqual(['Çaykur Rize Turist', 'Çaykur Tiryaki', 'Doğuş']);
    expect(sablonOrnekleri({ metin: '', kategoriler: ['Yerli', 'Yabancı'] })).toEqual(['Yerli', 'Yabancı']);
    expect(sablonOrnekleri({ metin: '', kategoriler: [] })).toEqual([]);
  });
});
