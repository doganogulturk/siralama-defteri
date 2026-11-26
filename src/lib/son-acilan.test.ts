import { describe, expect, it } from 'vitest';
import { SON_ACILAN_SINIR, sonAcilanaGore, ziyaretEkle, ziyaretleriAyristir } from './son-acilan';

const l = (id: string) => ({ id });

describe('sonAcilanaGore', () => {
  it('açılanları en yeniden eskiye, açılmamışları gelen sırayla diziyor', () => {
    const listeler = [l('a'), l('b'), l('c'), l('d')];
    expect(sonAcilanaGore(listeler, { c: 10, a: 30 }).map(x => x.id)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('ziyaret yoksa sıra değişmiyor ve dizi kopyalanıyor', () => {
    const listeler = [l('a'), l('b')];
    const sonuc = sonAcilanaGore(listeler, {});
    expect(sonuc.map(x => x.id)).toEqual(['a', 'b']);
    expect(sonuc).not.toBe(listeler);
  });

  it('silinmiş listelerin ziyaretlerini yok sayıyor', () => {
    expect(sonAcilanaGore([l('a')], { yok: 99 }).map(x => x.id)).toEqual(['a']);
  });
});

describe('ziyaretEkle', () => {
  it('zamanı güncelliyor', () => {
    expect(ziyaretEkle({ a: 1 }, 'a', 5)).toEqual({ a: 5 });
  });

  it('sınırı aşınca en eskileri düşürüyor', () => {
    let z = {};
    for (let i = 0; i < SON_ACILAN_SINIR + 3; i++) z = ziyaretEkle(z, `l${i}`, i);
    expect(Object.keys(z)).toHaveLength(SON_ACILAN_SINIR);
    expect(z).not.toHaveProperty('l0');
    expect(z).toHaveProperty(`l${SON_ACILAN_SINIR + 2}`);
  });
});

describe('ziyaretleriAyristir', () => {
  it('bozuk ya da beklenmedik değerde boş dönüyor', () => {
    expect(ziyaretleriAyristir(null)).toEqual({});
    expect(ziyaretleriAyristir('{bozuk')).toEqual({});
    expect(ziyaretleriAyristir('[1,2]')).toEqual({});
    expect(ziyaretleriAyristir('"metin"')).toEqual({});
  });

  it('yalnızca sayı değerli alanları alıyor', () => {
    expect(ziyaretleriAyristir('{"a":3,"b":"x","c":null}')).toEqual({ a: 3 });
  });
});
