import { describe, expect, it } from 'vitest';
import { SABLON_GRUPLARI, sablonGruplari, sablonOrnekleri, sablonlar } from './sablonlar';
import { topluAyristir, topluSorun } from './toplu';
import { oyunSimgesi } from './simgeler';

describe('sablonlar', () => {
  it('iki dilde aynı şablonlar, aynı sıra ve aynı madde sayısı', () => {
    const tr = sablonlar('tr');
    const en = sablonlar('en');
    expect(en.map(s => s.kimlik)).toEqual(tr.map(s => s.kimlik));
    tr.forEach((s, i) => {
      const say = (m: string) => topluAyristir(m).reduce((n, b) => n + b.kayitlar.length, 0);
      expect(say(en[i].metin), s.kimlik).toBe(say(s.metin));
      expect(en[i].kategoriler.length, s.kimlik).toBe(s.kategoriler.length);
    });
  });

  it('kimlikler benzersiz, her şablonun çizgi simgesi var, metinler toplu girişe uygun', () => {
    const hepsi = sablonlar('tr');
    expect(new Set(hepsi.map(s => s.kimlik)).size).toBe(hepsi.length);
    for (const s of hepsi) {
      expect(oyunSimgesi(s.simge), s.kimlik).not.toBeNull();
      expect(topluSorun(topluAyristir(s.metin), 0), s.kimlik).toBeNull();
    }
  });

  it('gruplar sabit sırada ve hepsi dolu; fikir şablonlarında madde yok', () => {
    const gruplar = sablonGruplari('tr');
    expect(gruplar.map(g => g.grup)).toEqual(SABLON_GRUPLARI);
    expect(gruplar.flatMap(g => g.sablonlar).length).toBe(sablonlar('tr').length);
    for (const s of gruplar.find(g => g.grup === 'fikir')!.sablonlar) expect(s.metin).toBe('');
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
