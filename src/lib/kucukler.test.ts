import { describe, expect, it } from 'vitest';
import { sortIstekListesi, sortSirali } from './sort';
import { benzersizSlug, slugify } from './slug';
import { sonucCoz, sonucYaz, yerindeUyum } from './kor';
import { korOyunListesi } from './katalog';
import { KATEGORISIZ, bosFiltre, filtreBos, filtreUygula } from './filtre';
import {
  KOD_BICIMI, guvenliFoto, iyelik, kodUret, paylasimAdresi, paylasimBasligi, sahibinSiralamasi, tamlayan,
} from './paylasim';
import { sozluk } from './i18n';
import { DILLER, etikettenDil } from './i18n/diller';
import { tr } from './i18n/tr';
import { brandInitials } from '@/types/item';
import { Item } from '@/types/item';
import { topluAyristir } from './toplu';

const item = (o: Partial<Item>): Item =>
  ({ id: 'x', list_id: 'l', ad: 'x', denendi: true, ozellikler: {}, ...o }) as Item;

describe('sort', () => {
  it('sira artan, eşitlikte en yeni önce', () => {
    const a = item({ id: 'a', sira: 1, created_at: '2026-01-01' });
    const b = item({ id: 'b', sira: 0, created_at: '2026-01-01' });
    const c = item({ id: 'c', sira: 1, created_at: '2026-02-01' });
    expect(sortSirali([a, b, c]).map(i => i.id)).toEqual(['b', 'c', 'a']);
    expect(sortIstekListesi([a, b, c]).map(i => i.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('slug', () => {
  it('Türkçe harfleri sadeleştiriyor', () => {
    expect(slugify('Türk Kahvesi')).toBe('turk-kahvesi');
    expect(slugify('  Çiğ Köfte & Şalgam!  ')).toBe('cig-kofte-salgam');
    expect(slugify('IĞDIR')).toBe('igdir');
  });

  it('çakışmada sonuna sayı ekliyor, boşsa yedek', () => {
    expect(benzersizSlug('kola', ['kola', 'kola-2'])).toBe('kola-3');
    expect(benzersizSlug('', [])).toBe('liste');
  });
});

describe('Kör Sıralama sonucu', () => {
  const liste = korOyunListesi('corbalar', null, 'tr')!;

  it('oyun listesi on kayıt: tohumsuz da, tohumlu da', () => {
    expect(liste.kayitlar).toHaveLength(10);
    expect(korOyunListesi('corbalar', 'rabc123', 'en')!.kayitlar).toHaveLength(10);
  });

  it('geçerli permütasyon gidip geliyor', () => {
    const sira = [3, 0, 7, 1, 9, 2, 8, 4, 6, 5];
    expect(sonucCoz(liste, sonucYaz(sira))).toEqual(sira);
  });

  it('elle bozulmuş adres reddediliyor', () => {
    expect(sonucCoz(liste, '0-1-2')).toBeNull();
    expect(sonucCoz(liste, '0-0-1-2-3-4-5-6-7-8')).toBeNull();
    expect(sonucCoz(liste, '0-1-2-3-4-5-6-7-8-10')).toBeNull();
    expect(sonucCoz(liste, '0-1-2-3-4-5-6-7-8-x')).toBeNull();
    expect(sonucCoz(liste, null)).toBeNull();
  });
});

describe('filtre', () => {
  const items = [item({ id: 'a', category_id: 'k1' }), item({ id: 'b', category_id: null })];

  it('boş filtre hepsini geçiriyor', () => {
    expect(filtreBos(bosFiltre())).toBe(true);
    expect(filtreUygula(items, bosFiltre())).toHaveLength(2);
  });

  it('kategorisiz işareti kategorisi olmayanları seçiyor', () => {
    const f = { ...bosFiltre(), kategoriler: new Set([KATEGORISIZ]) };
    expect(filtreUygula(items, f).map(i => i.id)).toEqual(['b']);
  });

  it('arama harf farkı gözetmeden ad, çeşit ve notta arıyor', () => {
    const kayitlar = [
      item({ id: 'c', ad: 'Çaykur Rize' }),
      item({ id: 'd', ad: 'Ihlamur', alt_ad: 'Doğadan' }),
      item({ id: 'e', ad: 'Kola', notlar: 'Fazla şekerli' }),
    ];
    const ara = (metin: string) => filtreUygula(kayitlar, { ...bosFiltre(), metin }).map(i => i.id);
    expect(ara('cay')).toEqual(['c']);
    expect(ara('ıhla')).toEqual(['d']);
    expect(ara('dogadan')).toEqual(['d']);
    expect(ara('SEKER')).toEqual(['e']);
    expect(filtreBos({ ...bosFiltre(), metin: '  ' })).toBe(true);
    expect(filtreBos({ ...bosFiltre(), metin: 'a' })).toBe(false);
  });
});

describe('paylaşım', () => {
  it('tamlayan eki ünlü uyumuna ve kaynaştırmaya göre', () => {
    expect(tamlayan('Doğan')).toBe("Doğan'ın");
    expect(tamlayan('Ayşe')).toBe("Ayşe'nin");
    expect(tamlayan('Doğan Oğultürk')).toBe("Doğan Oğultürk'ün");
    expect(tamlayan('Umut')).toBe("Umut'un");
  });

  it('iyelik dile göre: Türkçede tamlayan eki, İngilizcede kesme işareti', () => {
    expect(iyelik('Doğan', 'tr')).toBe("Doğan'ın");
    expect(iyelik('Doğan', 'en')).toBe("Doğan's");
    expect(iyelik('James', 'en')).toBe("James'");
    expect(sahibinSiralamasi('Ayşe', 'en')).toBe("Ayşe's ranking");
    expect(sahibinSiralamasi(null, 'tr')).toBe('Bir sıralama');
    expect(paylasimBasligi({ ad: 'Döner', sahip: 'Doğan' }, 'tr')).toBe("Döner — Doğan'ın sıralaması");
    expect(paylasimBasligi({ ad: 'Döner', sahip: null }, 'en')).toBe('Döner ranking');
  });

  it('öbür dillerde ad olduğu gibi; ilgi sözcüğünü sözlük yazıyor', () => {
    expect(iyelik('Doğan', 'de')).toBe('Doğan');
    expect(sahibinSiralamasi('Ayşe', 'de')).toBe('Ranking von Ayşe');
    expect(sahibinSiralamasi('Ayşe', 'fr')).toBe('Classement d’Ayşe');
    expect(sahibinSiralamasi('Léa', 'fr')).toBe('Classement de Léa');
    expect(sahibinSiralamasi('Ayşe', 'ja')).toBe('Ayşeさんのランキング');
    expect(sahibinSiralamasi('Ayşe', 'ko')).toBe('Ayşe님의 순위');
  });

  it('paylaşım bağlantısı paylaşanın dilini Türkçe dışında taşıyor', () => {
    expect(paylasimAdresi('abc', 'https://x.app', 'tr')).toBe('https://x.app/p/abc');
    expect(paylasimAdresi('abc', 'https://x.app', 'en')).toBe('https://x.app/p/abc?l=en');
    expect(paylasimAdresi('abc', 'https://x.app', 'ko')).toBe('https://x.app/p/abc?l=ko');
  });

  it('üretilen kod veritabanındaki biçime uyuyor', () => {
    for (let i = 0; i < 50; i++) expect(kodUret()).toMatch(KOD_BICIMI);
  });

  it('yalnızca kendi kovasındaki fotoğraf geçiyor', () => {
    const kok = 'https://test.supabase.co/storage/v1/object/public';
    expect(guvenliFoto(`${kok}/fotograflar/u/1.jpg`)).toBe(`${kok}/fotograflar/u/1.jpg`);
    expect(guvenliFoto(`${kok}/baska-uygulama/1.jpg`)).toBeNull();
    expect(guvenliFoto(`${kok}/fotograflar/../baska-uygulama/1.jpg`)).toBeNull();
    expect(guvenliFoto('https://kotu.example/storage/v1/object/public/fotograflar/1.jpg')).toBeNull();
    expect(guvenliFoto('javascript:alert(1)')).toBeNull();
    expect(guvenliFoto(null)).toBeNull();
  });
});

describe('brandInitials', () => {
  it('ilk iki kelimenin baş harfi, Türkçe büyük harfle', () => {
    expect(brandInitials('ıhlamur çayı')).toBe('IÇ');
    expect(brandInitials('ilik')).toBe('İ');
    expect(brandInitials('  ')).toBe('?');
  });
});

/** Bütün sözlükler aynı anahtarlara sahip; tip denetimi yapıyı, bu test dizilerin uzunluğunu da yakalıyor. */
describe('sözlükler', () => {
  const anahtarlar = (o: unknown, yol = ''): string[] =>
    o && typeof o === 'object'
      ? Object.entries(o).flatMap(([k, v]) => [`${yol}${k}`, ...anahtarlar(v, `${yol}${k}.`)])
      : [];

  it('her sözlükte Türkçedeki her anahtar var', () => {
    for (const dil of DILLER) expect(anahtarlar(sozluk(dil)), dil).toEqual(anahtarlar(tr));
  });

  /** Yolu verilen yaprakları gezer; işlevler örnek girdilerle çağrılıyor. */
  const yapraklar = (o: unknown, yol = ''): [string, unknown][] =>
    o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => yapraklar(v, `${yol}${k}.`)) : [[yol.slice(0, -1), o]];
  const metni = (v: unknown, girdi: unknown[]): string | null => {
    try {
      const s = typeof v === 'function' ? v(...girdi) : v;
      return Array.isArray(s) ? s.join('') : String(s);
    } catch {
      return null; // ad bekleyen işleve sayı verildi; adlı girdide deneniyor
    }
  };

  it('metinler dolu; işlevlerin yazdığı sayı ve adlar her dilde metne giriyor', () => {
    for (const dil of DILLER) {
      const asil = new Map(yapraklar(tr));
      const islevler = yapraklar(sozluk(dil)).filter(([, v]) => typeof v === 'function').map(([yol]) => `${dil} ${yol}`);
      const denenen = new Set<string>();
      for (const [yol, v] of yapraklar(sozluk(dil))) {
        const t = asil.get(yol);
        if (typeof v !== 'function') continue;
        for (const girdi of [[7, 8, 9], ['Ada', 'Bora', 'Cem']]) {
          const ceviri = metni(v, girdi);
          const kaynak = metni(t, girdi);
          // Sayı bekleyen işleve ad, ad bekleyene sayı verildiyse atla; öbür girdide denendi.
          if (kaynak === null || ceviri === null || /NaN/.test(kaynak)) continue;
          denenen.add(`${dil} ${yol}`);
          expect(ceviri.trim(), `${dil} ${yol}`).not.toBe('');
          expect(ceviri, `${dil} ${yol}`).not.toMatch(/undefined|NaN|\[object/);
          for (const g of girdi) if (kaynak.includes(String(g))) expect(ceviri, `${dil} ${yol}(${girdi})`).toContain(String(g));
        }
      }
      expect(islevler.filter(y => !denenen.has(y))).toEqual([]);
    }
  });

  it('toplu giriş örneği ipucundaki satırları içeriyor ve ayrışıyor', () => {
    for (const dil of DILLER) {
      const { toplu } = sozluk(dil);
      expect(toplu.ornek.split('\n'), dil).toContain(toplu.ipucuKategori);
      expect(toplu.ornek.split('\n'), dil).toContain(toplu.ipucuCesit);
      const bloklar = topluAyristir(toplu.ornek);
      expect(bloklar.map(b => b.kayitlar.length), dil).toEqual(topluAyristir(tr.toplu.ornek).map(b => b.kayitlar.length));
    }
  });
});

describe('etikettenDil', () => {
  it('bölgeyi yok sayıyor; desteklenmeyen dil İngilizce', () => {
    expect(etikettenDil('pt-BR')).toBe('pt');
    expect(etikettenDil('es-419')).toBe('es');
    expect(etikettenDil('ko-KR')).toBe('ko');
    expect(etikettenDil('tr')).toBe('tr');
    expect(etikettenDil('nl-NL')).toBe('en');
    expect(etikettenDil('')).toBe('en');
  });
});

describe('yerindeUyum', () => {
  it('aynı yerde duran kayıt başına eşit pay', () => {
    expect(yerindeUyum([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])).toBe(100);
    expect(yerindeUyum([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 0, 2, 3, 4, 5, 6, 7, 8, 9])).toBe(80);
    expect(yerindeUyum([], [])).toBe(0);
  });
});
