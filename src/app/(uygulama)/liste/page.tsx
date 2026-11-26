'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ListeGorunumu from '@/components/defter/ListeGorunumu';

/**
 * Bir listenin görünümü: `/liste?s=<slug>`. Sorgu parametresi, çünkü uygulama paketi statik (liste adları
 * derlemede bilinemiyor); webde eski `/l/<slug>` buraya yönlendiriyor. Düzenleme `/liste/duzenle?s=`.
 * `useSearchParams` statik çizimde Suspense sınırı istiyor; liste değişince ekran baştan kuruluyor.
 */
export default function ListeSayfasi() {
  return (
    <Suspense fallback={null}>
      <Anahtar />
    </Suspense>
  );
}

function Anahtar() {
  const slug = useSearchParams().get('s') ?? '';
  return <ListeGorunumu key={slug} slug={slug} />;
}
