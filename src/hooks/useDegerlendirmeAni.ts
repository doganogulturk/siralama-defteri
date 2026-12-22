import { useEffect, useEffectEvent, useRef } from 'react';
import { isBitti } from '@/lib/degerlendirme';

/**
 * Oyunun sonucu puan isteği için bir "iş bitti" anı (`lib/degerlendirme.ts`). `useOyunOlcumu` gibi yalnızca oynanan
 * oyunda: sonuç ekranı oynamadan açıldıysa sayılmıyor. `uygun` sonuç geldiği andaki hâliyle okunuyor (kameralı oyunda
 * ve kötü geçen Doğru Sıra / Sayılar'da kapalı). Sonuçtan çıkılırsa bekleyen istek iptal.
 */
export function useDegerlendirmeAni(asama: string, uygun: boolean) {
  const oynandi = useRef(false);
  const sonucGeldi = useEffectEvent(() => (uygun ? isBitti() : undefined));
  useEffect(() => {
    if (asama === 'oyun') oynandi.current = true;
    if (asama !== 'sonuc' || !oynandi.current) return;
    oynandi.current = false;
    return sonucGeldi();
  }, [asama]);
}
