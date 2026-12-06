'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlanTanimi, Item, Kategori, altBilgi, brandInitials, kategoriBul, rozetler } from '@/types/item';
import { messages } from '@/lib/i18n';

/** Sıralama ile "Bir daha asla" bölümünü ayıran çizginin sıralanabilir listedeki kimliği. */
export const ASLA_SINIRI = 'asla-siniri';

const AslaIkon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

interface RowProps {
  item: Item;
  alanlar: AlanTanimi[];
  /** Verilirse kaydın kategorisi kartın sağ üst köşesinde yazıyor. */
  kategoriler?: Kategori[];
  rank: number;
  /** "Bir daha asla" bölümündeki kart: numara yerine çarpı. */
  asla?: boolean;
  isSelected: boolean;
  onSelect: (item: Item) => void;
  draggable?: boolean;
  /** Toplu seçim modu: solda seçim kutusu; dokunmak kaydı seçer. */
  secimModu?: boolean;
  /** Az önce şampiyon oldu: kısa taç anı (`useTac`). */
  taclandi?: boolean;
}

const TacIkon = (
  <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true">
    <path d="M2 6l5.5 5L13 2l5.5 9L24 6l-2.4 12H4.4z" fill="currentColor" />
  </svg>
);

export const SecimIkon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

function RowShell({
  item, alanlar, kategoriler, rank, asla, isSelected, onSelect, draggable, secimModu, taclandi,
  handleProps, nodeRef, style, dragging,
}: RowProps & {
  handleProps?: Record<string, unknown>;
  nodeRef?: (n: HTMLElement | null) => void;
  style?: React.CSSProperties;
  dragging?: boolean;
}) {
  const isPodium = !asla && rank <= 3;
  const alt = altBilgi(item, alanlar);
  const tags = rozetler(item, alanlar);
  const kat = kategoriler ? kategoriBul(kategoriler, item.category_id) : undefined;

  const siraNo = asla ? (
    <span className="row-rank is-asla" aria-label={messages().satir.birDahaAsla}>{AslaIkon}</span>
  ) : (
    <span className={`row-rank${isPodium ? ' is-podium' : ''}`} data-rank={rank}>
      {rank}
    </span>
  );

  return (
    <div
      ref={nodeRef}
      style={style}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      className={`row${kat || tags.length ? ' has-kose' : ''}${asla ? ' is-asla' : ''}${rank === 1 && !asla ? ' is-sampiyon' : ''}${isSelected ? ' is-selected' : ''}${dragging ? ' is-dragging' : ''}${secimModu ? ' is-secim' : ''}${taclandi ? ' is-taclandi' : ''}`}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
    >
      {secimModu && <span className="row-check" aria-hidden="true">{SecimIkon}</span>}
      {taclandi && <span className="row-tac">{TacIkon}</span>}

      {/* Sürükleme solda, sıra numarasından: basılı tutup çekmek kaydı taşıyor. Sağ taraf
          kategori ve rozetlere kaldı. Tutamaktaki dokunuş satırı seçmiyor. */}
      {draggable ? (
        <span
          className="row-tutamak"
          aria-label={messages().satir.surukle}
          onClick={(e) => e.stopPropagation()}
          {...handleProps}
        >
          <svg className="row-grip" width="8" height="14" viewBox="0 0 8 14" fill="currentColor" aria-hidden="true">
            <circle cx="1.6" cy="1.6" r="1.3" /><circle cx="6.4" cy="1.6" r="1.3" />
            <circle cx="1.6" cy="7" r="1.3" /><circle cx="6.4" cy="7" r="1.3" />
            <circle cx="1.6" cy="12.4" r="1.3" /><circle cx="6.4" cy="12.4" r="1.3" />
          </svg>
          {siraNo}
        </span>
      ) : siraNo}

      {item.fotograf_url
        ? <img src={item.fotograf_url} className="row-thumb" alt="" />
        : (
          <span className="row-thumb row-thumb-fallback">
            {brandInitials(item.ad)}
          </span>
        )
      }

      <span className="row-text">
        <span className="row-name">
          {item.ad}
          {item.alt_ad && <span className="row-variant"> {item.alt_ad}</span>}
        </span>
        {alt && <span className="row-sub">{alt}</span>}
      </span>

      {/* Kategori sağ üst, rozetler sağ alt köşeye yapışık sekmeler (adın yerini yemesin).
          Düzenleme ekranında sağda alt alta haplar (`.row-etiketler`; başka yerde `display: contents`).
          Kart görünümünde kategori fotoğrafın sağ üstünde, rozetler adın altında. */}
      <span className="row-etiketler">
      {kat && (
        <span className="row-kat" style={{ '--kat': kat.renk } as React.CSSProperties}>
          <i aria-hidden="true" />{kat.ad}
        </span>
      )}
      {/* Rozet yoksa CSS sarmalayıcıyı gizliyor. */}
      <span className="row-tags is-kose">
        {tags.map(t => <span key={t} className="row-tag">{t}</span>)}
      </span>
      </span>
    </div>
  );
}

function AslaSiniriIcerik({ adet }: { adet: number }) {
  return (
    <>
      <span className="asla-siniri-ad">{messages().satir.birDahaAsla}</span>
      {adet > 0 && <span className="asla-siniri-sayi">{adet}</span>}
    </>
  );
}

/** Filtreli görünümdeki çizgi: sürükleme yok. */
export function AslaSiniri({ adet }: { adet: number }) {
  return (
    <div className="asla-siniri" role="separator">
      <AslaSiniriIcerik adet={adet} />
    </div>
  );
}

/**
 * Filtresiz görünümdeki çizgi. Kendisi sürüklenmiyor ama sıralanabilir listenin bir
 * öğesi: kartlar üstünden geçip yer değiştirebiliyor, bırakıldığında çizginin
 * hangi yanında kaldıkları bölümlerini belirliyor.
 */
export function SuruklenebilirAslaSiniri({ adet }: { adet: number }) {
  const { setNodeRef, transform, transition } = useSortable({
    id: ASLA_SINIRI,
    disabled: { draggable: true, droppable: false },
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className="asla-siniri"
      role="separator"
    >
      <AslaSiniriIcerik adet={adet} />
    </div>
  );
}

export function StaticRow(props: RowProps) {
  return <RowShell {...props} draggable={false} />;
}

export function DraggableRow(props: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: props.item.id });

  return (
    <RowShell
      {...props}
      draggable
      nodeRef={setNodeRef}
      dragging={isDragging}
      style={{
        // Yalnızca öteleme: alt bilgisi olan satır daha uzun, ölçekleme onu ezerdi.
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 20 : undefined,
      }}
      handleProps={{ ...attributes, ...listeners }}
    />
  );
}
