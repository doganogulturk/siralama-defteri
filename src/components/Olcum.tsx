'use client';

import { useEffect } from 'react';
import { MOBIL } from '@/lib/site';
import { arkaPlanaGecti, girisleriIzle, olcumuBaslat, onPlanaGeldi } from '@/lib/olcum';

/**
 * Ölçümün oturumunu yönetir (`lib/olcum.ts`): sayfa açılınca oturum başlar, uygulama arka plana geçince bekleyen
 * olaylar gönderilir, 30 dakikadan uzun arka planda kalıp dönülünce yeni oturum açılır. Uygulamada Capacitor'ın
 * appStateChange'i, sitede visibilitychange kullanılır (ikisi birden gelse de zararsızdır). Kök düzende bir kez.
 */
export default function Olcum() {
  useEffect(() => {
    olcumuBaslat();
    const izlemeyiBitir = girisleriIzle();
    const gorunurluk = () => (document.hidden ? arkaPlanaGecti() : onPlanaGeldi());
    document.addEventListener('visibilitychange', gorunurluk);
    window.addEventListener('pagehide', arkaPlanaGecti);
    let birak: (() => void) | null = null;
    let iptal = false;
    if (MOBIL) {
      void import('@capacitor/app').then(async ({ App }) => {
        const dinleyici = await App.addListener('appStateChange', ({ isActive }) => (isActive ? onPlanaGeldi() : arkaPlanaGecti()));
        if (iptal) void dinleyici.remove(); else birak = () => void dinleyici.remove();
      });
    }
    return () => {
      iptal = true;
      birak?.();
      izlemeyiBitir();
      document.removeEventListener('visibilitychange', gorunurluk);
      window.removeEventListener('pagehide', arkaPlanaGecti);
    };
  }, []);

  return null;
}
