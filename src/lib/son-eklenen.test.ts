import { describe, expect, it } from 'vitest';
import { sonEklenenDurumu } from './son-eklenen';

describe('sonEklenenDurumu', () => {
  it('sıralamadaki maddenin sırasını 1den başlayarak veriyor', () => {
    expect(sonEklenenDurumu({ id: 'b', denendi: true }, ['a', 'b', 'c'])).toEqual({ tur: 'sirada', sira: 2 });
  });

  it('denenmemiş madde bekliyor', () => {
    expect(sonEklenenDurumu({ id: 'x', denendi: false }, ['a'])).toEqual({ tur: 'bekliyor' });
  });

  it('"Bir daha asla"daki madde ayrı', () => {
    expect(sonEklenenDurumu({ id: 'x', denendi: true, asla: true }, ['a'])).toEqual({ tur: 'asla' });
  });

  it('listede bulunamayan denenmiş madde için boş', () => {
    expect(sonEklenenDurumu({ id: 'yok', denendi: true }, ['a'])).toBeNull();
  });
});
