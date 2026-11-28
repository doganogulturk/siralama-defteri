import { useEffect, useEffectEvent, useRef } from 'react';
import { kaydet } from '@/lib/olcum';
import type { OyunOzellikleri } from '@/lib/olcum-olaylar';

/**
 * Oyunların ölçümü (`lib/olcum.ts`): aşama "oyun"a geçince `oyun_basladi`, oynanan oyun "sonuc"a varınca
 * `oyun_bitti`. Sonuç ekranı oynamadan açıldıysa (günün oyunu bu cihazda zaten oynanmış) bitiş sayılmıyor.
 * Özellikler o anki hâliyle okunuyor (kamerayla başlatılan oyunda `kamera` açık).
 */
export function useOyunOlcumu(asama: string, ozellikler: OyunOzellikleri) {
  const basladi = useRef(false);
  const olcum = useEffectEvent((a: string) => {
    if (a === 'oyun') {
      basladi.current = true;
      kaydet('oyun_basladi', ozellikler);
    } else if (a === 'sonuc' && basladi.current) {
      basladi.current = false;
      kaydet('oyun_bitti', ozellikler);
    }
  });
  useEffect(() => { olcum(asama); }, [asama]);
}
