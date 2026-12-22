/**
 * Arayüz dilleri. Türkçe asıl dil; İngilizce, dili desteklenmeyen herkesin dili. Yeni dil eklemek: buraya kodu, adı
 * ve etiketi, `i18n/<kod>.ts`e metinler, `i18n/icerik/<kod>.ts`e listeler; ayrıca iOS paketinde `<kod>.lproj` ve
 * ölçüm tablosunun `dil` kuralı (`supabase/schema.sql`). Eksik kalan tip denetiminde ya da testte yakalanıyor.
 */
export const DILLER = ['tr', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'ko'] as const;
export type Dil = (typeof DILLER)[number];

/** Dillerin kendi adları: seçicide her dil kendi dilinde yazılıyor. */
export const DIL_ADLARI: Record<Dil, string> = {
  tr: 'Türkçe', en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', ja: '日本語', ko: '한국어',
};

/** Tarih, sayı ve büyük harf dönüşümleri için bölgeli etiketler. */
export const DIL_ETIKETLERI: Record<Dil, string> = {
  tr: 'tr-TR', en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR', ja: 'ja-JP', ko: 'ko-KR',
};

export const dilMi = (d: unknown): d is Dil => typeof d === 'string' && (DILLER as readonly string[]).includes(d);

/** Tarayıcının ya da cihazın dil etiketi ("pt-BR", "es_419", "DE") → arayüz dili; desteklenmeyen dil İngilizce. */
export function etikettenDil(etiket: string): Dil {
  const kod = etiket.trim().toLowerCase().split(/[-_;]/)[0];
  return dilMi(kod) ? kod : 'en';
}
