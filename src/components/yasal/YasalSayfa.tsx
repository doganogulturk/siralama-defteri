'use client';

import Link from 'next/link';
import MetinCubugu from '@/components/MetinCubugu';
import { ILETISIM_EPOSTA, yasalSayfalar } from '@/lib/iletisim';
import { diliSec } from '@/lib/i18n';
import { useDilim, useMesajlar } from '@/lib/i18n/DilBaglami';

export const Eposta = () => <a href={`mailto:${ILETISIM_EPOSTA}`}>{ILETISIM_EPOSTA}</a>;

/** Bir dildeki sayfa: başlık, görünen son güncelleme tarihi ve metin. */
export interface YasalSurum {
  baslik: string;
  /** Gizlilik, KVKK ve koşullarda; yalnızca nasıl yapılır anlatan sayfada (hesap silme) yok. */
  tarih?: string;
  govde: React.ReactNode;
  /** Bilgi amaçlı çeviri (KVKK): üstte esas metnin Türkçe olduğunu söyleyen not ve Türkçeye geçiş. */
  bilgiAmacli?: boolean;
}

/**
 * Gizlilik, KVKK, kullanım koşulları ve hesap silme sayfalarının ortak iskeleti. Oturum istemiyor:
 * giriş ekranından, Google'ın OAuth doğrulamasından ve mağaza kayıtlarından da açılabilsin diye
 * uygulama grubunun dışında. Metnin Türkçesi ve İngilizcesi sayfanın kendisinde; öbür dillerde İngilizcesi,
 * üstünde o dilde kısa bir notla (`yalnizIngilizce`).
 */
export default function YasalSayfa({ tr, en }: { tr: YasalSurum; en: YasalSurum }) {
  const dil = useDilim();
  const sayfa = dil === 'tr' ? tr : en;
  const mesajlar = useMesajlar();
  const m = mesajlar.yasal;
  return (
    <div className="metin-sayfa">
      <MetinCubugu dilSecici />

      <main>
        <h1 className="paylasim-baslik">{sayfa.baslik}</h1>
        {sayfa.tarih && <p className="metin-tarih">{m.sonGuncelleme(sayfa.tarih)}</p>}
        {m.yalnizIngilizce && <p className="metin-ceviri">{m.yalnizIngilizce}</p>}
        {sayfa.bilgiAmacli && (
          <p className="metin-ceviri">
            {m.ceviriNotu}{' '}
            <button type="button" className="metin-ceviri-don" onClick={() => diliSec('tr')}>{m.turkceOku}</button>
          </p>
        )}
        <article className="metin" lang={dil === 'tr' ? 'tr' : 'en'}>{sayfa.govde}</article>
      </main>

      <nav className="metin-gezinme" aria-label={mesajlar.hesap.yasalSayfalar}>
        {yasalSayfalar(dil).map(s => <Link key={s.href} href={s.href}>{s.ad}</Link>)}
      </nav>
    </div>
  );
}
