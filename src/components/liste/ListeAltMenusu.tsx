'use client';

import Link from 'next/link';
import { ArtiIkon, ListelerIkon } from '@/components/MobilMenu';
import { AyarlarIkon } from './Ikonlar';
import { messages } from '@/lib/i18n';

/**
 * Telefonda liste sayfasının alt menüsü: Listelerim, Kayıt ekle, Ayarlar. Açık sekme "Denenmemiş"se
 * ekleme oraya. Toplu ekleme ayrı bir düğme değil: kayıt formundaki "Birden çok mu?" bağlantısı
 * (Kasım 2026'ya kadar burada dördüncü düğmeydi). Masaüstünde CSS gizliyor, yerine yüzen düğme var.
 */
export default function ListeAltMenusu({ bekleyenSekmesi, hazir, onEkle, onAyarlar }: {
  bekleyenSekmesi: boolean;
  /** Liste yüklenmeden düğmeler kapalı. */
  hazir: boolean;
  onEkle: () => void;
  onAyarlar: () => void;
}) {
  const m = messages();
  const t = m.liste;
  return (
    <nav className="mobil-menu" aria-label={t.listeMenusu}>
      <Link href="/" className="mobil-menu-oge">
        {ListelerIkon}
        <span>{m.menu.listelerim}</span>
      </Link>
      <button type="button" className="mobil-menu-oge mobil-menu-ekle" onClick={onEkle} disabled={!hazir}>
        <i>{ArtiIkon}</i>
        <span>{bekleyenSekmesi ? t.denenmemisEkle : t.kayitEkle}</span>
      </button>
      <button type="button" className="mobil-menu-oge" onClick={onAyarlar} disabled={!hazir}>
        {AyarlarIkon}
        <span>{t.ayarlar}</span>
      </button>
    </nav>
  );
}
