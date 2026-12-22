/**
 * Supabase yerine geçen küçük yerel sunucu: mağaza ekranları ve dil denemeleri canlı veriye dokunmasın.
 * Dil, oturum jetonunun içinde (`oturum()`). Yazmalar yok sayılıyor; ölçüm olayları burada kalıyor.
 *
 *   node scripts/magaza/sahte-sunucu.mjs            # http://127.0.0.1:54329
 *   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=deneme npm run dev
 */
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { ORNEK } from './ornek-veri.mjs';

export const KAPI = 54329;
const RENKLER = ['#c2410c', '#0f7d8c', '#8b5a2b', '#be185d', '#127a5b'];
const KADEMELER = ['s', 'a', 'b', 'c', 'd'].map(k => ({ anahtar: k, etiket: k.toUpperCase() }));
const kimlik = (a, b = 0) => `00000000-0000-4000-8000-${String(a).padStart(6, '0')}${String(b).padStart(6, '0')}`;
const KULLANICI = kimlik(999999);

export function veri(dil) {
  const listeler = [], maddeler = [];
  ORNEK[dil].listeler.forEach(([ad, sirali, istek], i) => {
    const id = kimlik(i + 1);
    listeler.push({
      id, user_id: KULLANICI, ad, slug: `liste-${i + 1}`, renk: RENKLER[i], sira: i, alanlar: [], paylasim_kodu: null,
      kaynak_kod: null, kademeler: i === 0 ? KADEMELER : null, created_at: '2026-12-01T10:00:00Z',
    });
    sirali.concat(istek ?? []).forEach((m, j) => maddeler.push({
      id: kimlik(i + 1, j + 1), list_id: id, category_id: null, ad: m, alt_ad: null, fotograf_url: null, sira: j,
      denendi: j < sirali.length, asla: false, notlar: null, ozellikler: {}, created_at: '2026-12-01T10:00:00Z',
      kademe: i === 0 && j < sirali.length ? KADEMELER[Math.min(4, Math.floor(j / 2))].anahtar : null,
    }));
  });
  return { listeler, maddeler };
}

const kullanici = dil => ({
  id: KULLANICI, aud: 'authenticated', role: 'authenticated', email: 'ornek@example.com',
  app_metadata: { provider: 'google', providers: ['google'] }, user_metadata: { full_name: ORNEK[dil].ad },
  identities: [], created_at: '2026-12-01T10:00:00Z',
});

/** Tarayıcı deposuna konan sahte oturum. */
export function oturum(dil) {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const bitis = Math.floor(Date.now() / 1000) + 86400;
  const access_token = `${b({ alg: 'HS256', typ: 'JWT' })}.${b({ sub: KULLANICI, exp: bitis, role: 'authenticated', dil })}.imza`;
  return { access_token, refresh_token: 'deneme', token_type: 'bearer', expires_in: 86400, expires_at: bitis, user: kullanici(dil) };
}

function dilOku(istek) {
  try {
    return JSON.parse(Buffer.from(istek.headers.authorization.split('.')[1], 'base64url')).dil ?? 'en';
  } catch { return 'en'; }
}

export const sunucu = http.createServer((istek, yanit) => {
  const u = new URL(istek.url, 'http://x');
  yanit.setHeader('access-control-allow-origin', '*');
  yanit.setHeader('access-control-allow-headers', '*, authorization, apikey, content-type, accept-profile, content-profile, prefer, x-client-info, x-supabase-api-version');
  yanit.setHeader('access-control-allow-methods', '*');
  yanit.setHeader('content-type', 'application/json');
  const ver = (o, durum = 200) => { yanit.statusCode = durum; yanit.end(o === undefined ? '' : JSON.stringify(o)); };
  if (istek.method === 'OPTIONS') return ver(undefined, 204);
  const dil = dilOku(istek);
  const { listeler, maddeler } = veri(dil);
  const tek = (istek.headers.accept ?? '').includes('vnd.pgrst.object');
  const suz = satirlar => {
    let s = satirlar;
    for (const [k, v] of u.searchParams) {
      if (v.startsWith('eq.')) s = s.filter(x => String(x[k]) === v.slice(3));
      if (v.startsWith('in.(')) s = s.filter(x => v.slice(4, -1).split(',').includes(String(x[k])));
    }
    return ver(tek ? s[0] ?? null : s);
  };
  if (u.pathname.endsWith('/auth/v1/user')) return ver(kullanici(dil));
  if (u.pathname.endsWith('/rpc/liste_ozetleri')) {
    return ver(listeler.map(l => {
      const m = maddeler.filter(x => x.list_id === l.id);
      return {
        list_id: l.id, toplam: m.length, bekleyen: m.filter(x => !x.denendi).length,
        ilk_uc: m.slice(0, 3).map(({ id, ad, alt_ad, fotograf_url }) => ({ id, ad, alt_ad, fotograf_url })),
      };
    }));
  }
  if (u.pathname.endsWith('/rpc/paylasilan_liste')) return ver(null);
  if (u.pathname.includes('/rpc/')) return ver(undefined, 204);
  if (istek.method !== 'GET') return ver(tek ? {} : [], 200);
  if (u.pathname.endsWith('/lists')) return suz(listeler);
  if (u.pathname.endsWith('/items')) return suz(maddeler);
  return ver(tek ? null : []);
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  sunucu.listen(KAPI, '127.0.0.1', () => console.log(`Sahte Supabase: http://127.0.0.1:${KAPI}`));
}
