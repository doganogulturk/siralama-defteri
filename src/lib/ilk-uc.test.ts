import { describe, expect, it } from 'vitest';
import { ilkUcAdlari } from './ilk-uc';

describe('ilkUcAdlari', () => {
  it('adlar farklıysa çeşidi yazmıyor', () => {
    expect(ilkUcAdlari([{ ad: 'Pepsi', alt_ad: 'Max' }, { ad: 'Kola', alt_ad: null }])).toEqual(['Pepsi', 'Kola']);
  });
  it('yinelenen adı çeşidiyle ayırıyor', () => {
    expect(ilkUcAdlari([{ ad: 'Pepsi', alt_ad: 'Max' }, { ad: 'Kola', alt_ad: 'Zero' }, { ad: 'Pepsi', alt_ad: null }]))
      .toEqual(['Pepsi Max', 'Kola', 'Pepsi']);
  });
});
