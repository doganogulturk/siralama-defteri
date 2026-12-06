'use client';

import { useSyncExternalStore } from 'react';
import { olcumAcikMi, olcumuDinle } from '@/lib/olcum';

/** Profil'deki "Kullanım istatistikleri" seçimi. */
export function useOlcumAcik(): boolean {
  return useSyncExternalStore(olcumuDinle, olcumAcikMi, () => true);
}
