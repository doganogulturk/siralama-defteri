import React from 'react';
import { ARAYUZ, SIMGE_KALINLIK, oyunSimgesi, type ArayuzSimgesi, type Cizim } from '@/lib/simgeler';

/*
 * Uygulamanın tek simge bileşeni (Hedef'in simge dilinden): 24×24, tek kalınlık, yuvarlak uç,
 * renk yazıdan (`currentColor`). Boyut piksel olarak; kalınlık her boyutta aynı. Çizimler
 * `lib/simgeler.ts`'te. Marka işareti, Google/Apple logoları, ilerleme halkaları ve sürükleme
 * noktaları bu sistemin dışında (kendi çizimleri).
 */

function Cizimi({ cizim, boyut, className, style }: {
  cizim: Cizim; boyut: number; className?: string; style?: React.CSSProperties;
}) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth={SIMGE_KALINLIK} strokeLinecap="round" strokeLinejoin="round"
         className={className} style={style} aria-hidden="true">
      {cizim.map((p, i) => p.dolu
        ? <path key={i} d={p.d} fill="currentColor" stroke="none" />
        : <path key={i} d={p.d} />)}
    </svg>
  );
}

/** Arayüz simgesi: `<Simge ad="kapat" boyut={15} />`. */
export function Simge({ ad, boyut = 20, className, style }: {
  ad: ArayuzSimgesi; boyut?: number; className?: string; style?: React.CSSProperties;
}) {
  return <Cizimi cizim={ARAYUZ[ad]} boyut={boyut} className={className} style={style} />;
}

/**
 * Oyunun ya da katalog listesinin simgesi: verideki `simge` (emoji ya da simge adı) eşlendiği
 * çizgi simgeyle çiziliyor; tanınmayan emoji olduğu gibi yazılıyor.
 */
export function OyunSimgesi({ simge, boyut = 20, className }: { simge: string; boyut?: number; className?: string }) {
  const cizim = oyunSimgesi(simge);
  if (!cizim) return <span className={className} aria-hidden="true">{simge}</span>;
  return <Cizimi cizim={cizim} boyut={boyut} className={className} />;
}
