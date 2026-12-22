/**
 * Mağaza slaytlarının ham ekranları: uygulama paketini (out/) örnek verilerle, iPhone 18 Pro ölçüsünde
 * (1206×2622) başsız Chrome'da çeker. Kimsenin hesabına ve canlı veritabanına dokunmuyor.
 *
 *   NEXT_PUBLIC_MOBIL=1 NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=deneme npx next build
 *   node scripts/magaza/cek.mjs [dil,dil…]      # → build/magaza/ham/<dil>/
 *   python3 scripts/magaza/ciz.py [dil …]       # → build/magaza/slayt/<dil>/
 *
 * Çekimden sonra `out/` örnek sunucuya bakıyor: mağaza derlemesinden önce `npm run mobil` yeniden çalıştırılmalı.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORNEK } from './ornek-veri.mjs';
import { KAPI, oturum, sunucu } from './sahte-sunucu.mjs';
import { bekle, tarayiciAc } from './tarayici.mjs';

const KOK = fileURLToPath(new URL('../../', import.meta.url));
const OUT = process.env.OUT ?? join(KOK, 'out');
const diller = (process.argv[2] ?? 'en,de,es,fr,it,pt,ja,ko').split(',');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain', '.woff2': 'font/woff2', '.png': 'image/png' };

const dosyalar = http.createServer((istek, yanit) => {
  const yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
  const dosya = [join(OUT, yol), join(OUT, `${yol}.html`), join(OUT, yol, 'index.html')].find(d => extname(d) && existsSync(d));
  yanit.writeHead(dosya ? 200 : 404, { 'content-type': TUR[extname(dosya ?? '')] ?? 'application/octet-stream' });
  yanit.end(dosya ? readFileSync(dosya) : '');
});
await new Promise(r => { dosyalar.listen(0, '127.0.0.1', r); });
// Örnek sunucu ayrıca çalışıyorsa (deneme sırasında) onu kullan.
await new Promise(r => { sunucu.once('error', r); sunucu.listen(KAPI, '127.0.0.1', r); });
const ADRES = `http://127.0.0.1:${dosyalar.address().port}`;

const CUBUK = `data:image/png;base64,${readFileSync(new URL('./durum-cubugu.png', import.meta.url)).toString('base64')}`;
const cubukKoy = `(() => { const i = new Image(); i.src = ${JSON.stringify(CUBUK)};
  i.style.cssText = 'position:fixed;inset:0 0 auto 0;width:100%;z-index:2147483647;pointer-events:none'; (document.querySelector('dialog[open]') ?? document.body).append(i); document.activeElement?.blur(); })()`;
// Süren giriş animasyonu yarım çekilmesin (sonsuz olanlara ve kaydırmaya bağlılara dokunma).
const bitir = `for (const a of document.getAnimations())
  if (a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish()`;
const yaz = metin => `(() => { const i = document.querySelector('.pt-ad');
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(metin)});
  i.dispatchEvent(new Event('input', { bubbles: true })); })()`;
const yuva = n => `document.querySelectorAll('.kor-yuvalar button')[${n}]?.click()`;

const t = await tarayiciAc();
const sonuc = await Promise.allSettled(diller.map(async dil => {
  const klasor = join(KOK, 'build/magaza/ham', dil);
  mkdirSync(klasor, { recursive: true });
  const s = await t.sekme({ dil, depo: {
    'siralama-defteri:dil': dil, 'siralama-defteri:tanitim-goruldu': '1', 'siralama-defteri:olcum': 'off',
    'sb-127-auth-token': JSON.stringify(oturum(dil)),
  } });
  const cek = async ad => { await s.calistir(cubukKoy); await s.calistir(bitir); await bekle(150); await s.cek(join(klasor, `${ad}.png`)); };
  const git = (yol, ms = 1200) => s.git(ADRES + yol, ms);

  await git('/', 4500); // açılış perdesi bitsin
  await cek('01-ana');
  await git('/liste?s=liste-1');
  await cek('02-liste');
  await s.dokun('.pt-ekle');
  await s.calistir(yaz(ORNEK[dil].listeler[0][2]));
  await bekle(200);
  await s.dokun('.pt-kimlik .btn-primary', null, 900);
  await cek('03-hangisi');
  await git('/oyna');
  await cek('04-oyna');
  await git('/oyna/kor/dunya-yemekleri?t=rabc123');
  await s.dokun('.kor-basla');
  for (const n of [1, 4, 7]) { await s.calistir(yuva(n)); await bekle(1100); }
  await cek('05-kor');
  await git('/oyna/tier/dondurma-cesitleri?t=rabc123');
  await s.dokun('.kor-basla');
  for (const k of [0, 0, 1, 1, 2, 3]) {
    await s.dokun('.tier-havuz .tier-madde', null, 150);
    await s.calistir(`document.querySelectorAll('.tier-satir')[${k}]?.click()`);
    await bekle(350);
  }
  await cek('06-tier');
  await git('/oyna/dogru-sira/ulke-yuzolcumu?t=rabc123');
  await s.dokun('.kor-basla', null, 900);
  await cek('07-dogru-sira');
  await s.kapat();
  console.log(dil, 'çekildi');
}));
await t.kapat();
dosyalar.close();
sunucu.close();
for (const h of sonuc) if (h.status === 'rejected') console.error(h.reason);
process.exit(sonuc.some(h => h.status === 'rejected') ? 1 : 0);
