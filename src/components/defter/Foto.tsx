/* eslint-disable @next/next/no-img-element */
import { brandInitials, type Item } from '@/types/item';

/** Maddenin fotoğrafı, kırpılmadan, iki temada da açık renk kutuda (beyaz fonlu fotoğraf koyuda yama gibi durmasın); yoksa baş harfler. */
export default function Foto({ item, className }: { item: Pick<Item, 'ad' | 'fotograf_url'>; className: string }) {
  return (
    <span className={`pt-foto ${className}`} aria-hidden="true">
      {item.fotograf_url ? <img src={item.fotograf_url} alt="" loading="lazy" /> : <b>{brandInitials(item.ad)}</b>}
    </span>
  );
}
