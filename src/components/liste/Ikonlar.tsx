import React from 'react';
import { Simge } from '../Simge';

/*
 * Sıralama ekranının simgeleri: başlık, filtre şeridi, işlem çubuğu ve alt menü paylaşıyor.
 * Çizimler ortak simge sisteminde (`components/Simge.tsx`, `lib/simgeler.ts`); burada yalnızca
 * bu ekranların boyutları.
 */
export const KategoriIkon = <Simge ad="kategori" boyut={16} />;
export const AslaIkon = <Simge ad="asla" boyut={16} />;
export const GeriAlIkon = <Simge ad="geriAl" boyut={16} />;
export const DenedimIkon = <Simge ad="onay" boyut={16} />;
export const SilIkon = <Simge ad="sil" boyut={16} />;
export const GeriIkon = <Simge ad="geri" boyut={16} />;
export const KartIkon = <Simge ad="kart" boyut={16} />;
export const PaylasIkon = <Simge ad="paylas" boyut={20} />;
export const SatirIkon = <Simge ad="satir" boyut={16} />;

/** Liste ayarları: başlıkta (masaüstü) ve alt menüde (telefon). */
export const AyarlarIkon = <Simge ad="ayarlar" boyut={20} />;
