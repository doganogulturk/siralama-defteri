import { ImageResponse } from 'next/og';
import { brandInitials } from '@/types/item';
import { PaylasilanKayit, sahibinSiralamasi } from '@/lib/paylasim';
import { DIL_PARAMETRE, sozluk, type Dil } from '@/lib/i18n';
import { baglantiDili } from '@/lib/i18n/sunucu';
import { paylasilanListe } from '@/lib/paylasim-sunucu';
import { RENK, fotoVerisi, yaziTipleri } from '@/lib/gorsel-sunucu';

/*
 * WhatsApp önizleme kartının görseli: sahibin adı, listenin adı ve fotoğraflarıyla
 * ilk üç. Uygulamanın açık temasından sabit renkler — görsel temayı izleyemez.
 *
 * `opengraph-image` dosyası değil route: kart paylaşanın dilinde çiziliyor ve dil
 * bağlantıda (`?l=en`); Next'in görsel dosyaları adresin sorgu kısmını okuyamıyor.
 * Paylaşım sayfası bu adresi metadata'sına kendisi yazıyor.
 */

export const dynamic = 'force-dynamic';
const size = { width: 1200, height: 630 };

function Basamak({ kayit, sira, foto, dil }: { kayit: PaylasilanKayit; sira: number; foto: string | null; dil: Dil }) {
  const sampiyon = sira === 1;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        padding: '14px 28px 14px 18px',
        borderRadius: 22,
        background: sampiyon ? RENK.vurguYikama : RENK.yuzey,
        border: `2px solid ${sampiyon ? '#f3c3ad' : RENK.cizgi}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: 56,
          fontFamily: 'Instrument Serif',
          fontSize: sampiyon ? 72 : 60,
          lineHeight: 1,
          color: RENK.vurgu,
        }}
      >
        {sira}
      </div>
      {foto ? (
        // eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element
        <img src={foto} width={92} height={92} style={{ borderRadius: 16, objectFit: 'cover' }} />
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 92,
            height: 92,
            borderRadius: 16,
            background: RENK.yuzey2,
            color: RENK.soluk,
            fontSize: 30,
          }}
        >
          {brandInitials(kayit.ad, dil)}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 40,
            color: RENK.murekkep,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {kayit.ad}
        </div>
        {kayit.alt_ad && (
          <div style={{ fontSize: 26, color: RENK.soluk, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {kayit.alt_ad}
          </div>
        )}
      </div>
    </div>
  );
}

export async function GET(istek: Request, { params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  const dil = baglantiDili(new URL(istek.url).searchParams.get(DIL_PARAMETRE));
  const t = sozluk(dil);
  const [liste, fonts] = await Promise.all([paylasilanListe(kod), yaziTipleri()]);

  const ilkUc = liste ? liste.kayitlar.filter(k => !k.asla).slice(0, 3) : [];
  const fotolar = await Promise.all(ilkUc.map(k => fotoVerisi(k.fotograf_url)));
  const sahip = sahibinSiralamasi(liste?.sahip ?? null, dil);

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          padding: '56px 72px',
          gap: 64,
          background: RENK.zemin,
          color: RENK.murekkep,
          fontFamily: 'Geist',
        }}
      >
        {/* Sol: kimin, hangi liste */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 400 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 6,
                width: 52,
                height: 52,
                padding: '0 10px',
                borderRadius: 14,
                background: RENK.murekkep,
              }}
            >
              <div style={{ width: 32, height: 7, borderRadius: 4, background: RENK.vurgu }} />
              <div style={{ width: 23, height: 7, borderRadius: 4, background: RENK.zemin }} />
              <div style={{ width: 14, height: 7, borderRadius: 4, background: RENK.zemin }} />
            </div>
            <div style={{ fontSize: 28, color: RENK.murekkep }}>{t.marka}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 30, color: RENK.soluk }}>{liste ? sahip : t.marka}</div>
            <div
              style={{
                fontFamily: 'Instrument Serif',
                fontSize: (liste?.ad.length ?? 0) > 14 ? 88 : 116,
                lineHeight: 0.95,
                letterSpacing: -1,
              }}
            >
              {liste ? liste.ad : t.paylasimSayfasi.bulunamadi}
            </div>
          </div>
        </div>

        {/* Sağ: ilk üç */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, flex: 1, minWidth: 0 }}>
          {ilkUc.length > 0 ? (
            ilkUc.map((k, i) => <Basamak dil={dil} key={k.id} kayit={k} sira={i + 1} foto={fotolar[i]} />)
          ) : (
            <div style={{ display: 'flex', fontSize: 36, color: RENK.soluk }}>{t.paylasimSayfasi.siralamaYok}</div>
          )}
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
      // Önizlemeyi WhatsApp, Telegram ve benzerlerinin botları aynı bağlantı için defalarca istiyor; her
      // istek bir veritabanı çağrısı, fotoğraf indirmeleri ve çizim demek. Vercel'in önbelleği 5 dakika
      // tutuyor, sonra 10 dakika eskisini verip arkada yeniliyor: sıralama değişikliği ya da kapatılan
      // paylaşım en geç ~15 dakikada önizlemeye yansıyor. Tarayıcı önbelleklemiyor (max-age=0).
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' },
    },
  );
}
