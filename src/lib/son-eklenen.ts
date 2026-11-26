/*
 * Ana ekrandaki "Son eklenen" kartı (Kasım 2026): kişinin en son oluşturduğu madde ve listesindeki yeri.
 * Sorgu `lib/items.ts` → `getSonEklenen`; burada React ve veritabanı yok.
 *
 * "Son" oluşturma zamanı (`created_at`): bekleyen bir madde sonradan "Sırala" ile sıralamaya girince
 * zamanı değişmiyor, kart onu yeniden öne çıkarmıyor. Kabul edilmiş sınır; şemaya dokunmadan.
 */

export type SonEklenenDurumu =
  | { tur: 'sirada'; sira: number }
  | { tur: 'bekliyor' }
  | { tur: 'asla' };

/**
 * Maddenin listesindeki durumu. `siralamaIdleri` listenin sıralamadaki maddeleri ("Bir daha asla"
 * hariç), ekrandaki sırayla. Madde denendiyse ama listede bulunamıyorsa (araya bir silme girdi) null.
 */
export function sonEklenenDurumu(
  madde: { id: string; denendi: boolean; asla?: boolean | null },
  siralamaIdleri: string[],
): SonEklenenDurumu | null {
  if (!madde.denendi) return { tur: 'bekliyor' };
  if (madde.asla) return { tur: 'asla' };
  const i = siralamaIdleri.indexOf(madde.id);
  return i === -1 ? null : { tur: 'sirada', sira: i + 1 };
}
