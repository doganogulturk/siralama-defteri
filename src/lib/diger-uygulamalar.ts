import type { Dil } from './i18n';

/**
 * Profil'deki "Diğer uygulamalarım" (`components/DigerUygulamalar.tsx`): aynı geliştiricinin App Store'daki öbür
 * uygulamaları. Bir uygulama yalnızca kendi desteklediği dillerde görünür (`diller` yoksa hepsinde): Sence yalnızca
 * Türkçe; Harita Avcısı ile Mangala'nın Korecesi yok, Kore mağazasında sayfaları Türkçe açılıyor. Kısa tanıtımlar
 * sözlüklerde (`digerUygulamalar`), simgeler `public/uygulamalar`, Apple'ın resmî rozetleri `public/rozetler`.
 */
const KORECE_DISINDA: readonly Dil[] = ['tr', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja'];

export const DIGER_UYGULAMALAR = [
  { id: 'harita', magazaId: '6828617508', ad: { tr: 'Harita Avcısı', diger: 'Map Hunter' }, diller: KORECE_DISINDA },
  { id: 'sence', magazaId: '6837025906', ad: { tr: 'Sence', diger: 'Sence' }, diller: ['tr'] },
  { id: 'mangala', magazaId: '6841871077', ad: { tr: 'Mangala', diger: 'Mangala' }, diller: KORECE_DISINDA },
  { id: 'ringful', magazaId: '6846045236', ad: { tr: 'Ringful', diger: 'Ringful' } },
] as const satisfies readonly { id: string; magazaId: string; ad: { tr: string; diger: string }; diller?: readonly Dil[] }[];

export type DigerUygulama = (typeof DIGER_UYGULAMALAR)[number];
export type DigerUygulamaId = DigerUygulama['id'];

export function digerUygulamalar(dil: Dil): DigerUygulama[] {
  return DIGER_UYGULAMALAR.filter(u => !('diller' in u) || (u.diller as readonly Dil[]).includes(dil));
}

export const uygulamaAdi = (u: DigerUygulama, dil: Dil): string => (dil === 'tr' ? u.ad.tr : u.ad.diger);

/** App Store adresi; Apple ziyaretçiyi kendi ülkesinin mağazasına götürür. */
export const magazaAdresi = (u: DigerUygulama) => `https://apps.apple.com/app/id${u.magazaId}`;

/**
 * Apple'ın "App Store'dan indirin" rozeti (developer.apple.com/app-store/marketing/guidelines): bir düzende tek rozet,
 * en az 40 piksel yükseklik, çizimi değiştirilmez ve canlandırılmaz.
 */
export const magazaRozeti = (dil: Dil) => `/rozetler/app-store-${dil}.svg`;
