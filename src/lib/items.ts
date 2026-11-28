import { supabase } from './supabase';
import { appleJetonunuIptalEt } from './auth';
import { AlanTanimi, Item, Kategori, Liste } from '@/types/item';
import { fotoKucult } from './foto';
import { KOVA } from './kova';
import { messages } from './i18n';
import { VARSAYILAN_KADEMELER, siralamadanDagit } from './kademe';
import { siraliSiralama } from './siralama';
import { sonEklenenDurumu, type SonEklenenDurumu } from './son-eklenen';
import { kaydet as olcumKaydet } from './olcum';

const T_LISTS = 'lists';
const T_CATS = 'categories';
const T_ITEMS = 'items';

/** Yeni kategorilere sırayla atanan renkler — ayarlar ekranı ve toplu ekleme aynı sırayı kullanır. */
export const KATEGORI_PALET = [
  '#1f6feb', '#b45309', '#127a5b', '#a8342c', '#6b4fbb',
  '#0f7d8c', '#8a5cf6', '#8a8f2b', '#c2436f',
];

/* ── Listeler ───────────────────────────────────────── */

export async function getListeler(): Promise<Liste[]> {
  const { data, error } = await supabase
    .from(T_LISTS)
    .select('*')
    .order('sira', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data as Liste[];
}

export async function getListeBySlug(slug: string): Promise<Liste | null> {
  const { data, error } = await supabase
    .from(T_LISTS)
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return (data as Liste) ?? null;
}

export async function createListe(
  entry: {
    ad: string; slug: string; renk?: string; sira?: number; alanlar?: AlanTanimi[]; kaynak_kod?: string;
  }
): Promise<Liste> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error(messages().hata.oturumYok);

  const { data, error } = await supabase
    .from(T_LISTS)
    .insert({ ...entry, user_id: userData.user.id })
    .select()
    .single();

  if (error) throw error;
  return data as Liste;
}

export async function updateListe(
  id: string,
  entry: Partial<Pick<Liste, 'ad' | 'slug' | 'renk' | 'sira' | 'alanlar' | 'paylasim_kodu' | 'kademeler'>>
): Promise<Liste> {
  const { data, error } = await supabase
    .from(T_LISTS)
    .update(entry)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Liste;
}

/**
 * Kategoriler ve öğeler cascade ile birlikte silinir. Fotoğraflar cascade'e
 * girmiyor (kova ayrı bir servis): adresleri önceden okunup liste silindikten
 * sonra kovadan kaldırılıyor, yoksa yer kaplayan yetim dosyalar kalıyordu.
 */
export async function deleteListe(id: string): Promise<void> {
  const { data: fotolar, error: okumaHatasi } = await supabase
    .from(T_ITEMS)
    .select('fotograf_url')
    .eq('list_id', id)
    .not('fotograf_url', 'is', null);
  if (okumaHatasi) throw okumaHatasi;

  const { error } = await supabase.from(T_LISTS).delete().eq('id', id);
  if (error) throw error;
  await fotograflariSil((fotolar ?? []).map(f => f.fotograf_url as string));
}

/** Ana ekran kartındaki sıralama satırı — kaydın yalnızca gösterilen kısmı. */
export interface OzetKayit {
  id: string;
  ad: string;
  alt_ad: string | null;
  fotograf_url: string | null;
}

export interface ListeSayisi {
  toplam: number;
  /** Henüz denenmemiş, sıralamaya girmemiş kayıtlar. */
  bekleyen: number;
  /** Sıralamanın ilk üçü, sırasıyla; ilki şampiyon. */
  ilkUc: OzetKayit[];
}

/**
 * Liste başına kayıt sayıları ve ilk üç. Sayım veritabanında
 * (`supabase/schema.sql` → `liste_ozetleri`): kayıtları istemciye çekip saymak
 * PostgREST'in 1000 satır sınırında sessizce yanlış sonuç veriyordu.
 */
export async function getListeSayilari(): Promise<Record<string, ListeSayisi>> {
  const { data, error } = await supabase.rpc('liste_ozetleri');
  if (error) throw error;

  return Object.fromEntries(
    (data as { list_id: string; toplam: number; bekleyen: number; ilk_uc: OzetKayit[] }[])
      .map(r => [r.list_id, { toplam: r.toplam, bekleyen: r.bekleyen, ilkUc: r.ilk_uc ?? [] }])
  );
}

/* ── Kategoriler ────────────────────────────────────── */

export async function getKategoriler(listId: string): Promise<Kategori[]> {
  const { data, error } = await supabase
    .from(T_CATS)
    .select('*')
    .eq('list_id', listId)
    .order('sira', { ascending: true });

  if (error) throw error;
  return data as Kategori[];
}

export async function createKategori(
  entry: { list_id: string; ad: string; renk: string; sira: number }
): Promise<Kategori> {
  const { data, error } = await supabase.from(T_CATS).insert(entry).select().single();
  if (error) throw error;
  return data as Kategori;
}

export async function updateKategori(
  id: string,
  entry: Partial<Pick<Kategori, 'ad' | 'renk' | 'sira'>>
): Promise<Kategori> {
  const { data, error } = await supabase
    .from(T_CATS)
    .update(entry)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Kategori;
}

/** Kategorideki öğeler silinmez; şema `on delete set null` ile kategorisiz kalır. */
export async function deleteKategori(id: string): Promise<void> {
  const { error } = await supabase.from(T_CATS).delete().eq('id', id);
  if (error) throw error;
}

/* ── Öğeler ─────────────────────────────────────────── */

/** Ana ekrandaki "Son eklenen" kartı: maddenin kendisi, listesi ve listedeki durumu. */
export interface SonEklenen {
  madde: Pick<Item, 'id' | 'ad' | 'alt_ad' | 'fotograf_url' | 'denendi' | 'asla'>;
  liste: { ad: string; slug: string };
  durum: SonEklenenDurumu;
}

/**
 * Kişinin en son oluşturduğu madde (RLS yalnızca kendi listelerini gösteriyor) ve listedeki yeri.
 * İki sorgu: madde listesiyle birlikte, sonra o listenin sıralaması (yalnızca kimlikler, ekrandaki
 * sırayla: `sira`, eşitlikte yeni önce — `getItems` ile aynı). Madde yoksa null.
 */
export async function getSonEklenen(): Promise<SonEklenen | null> {
  const { data, error } = await supabase
    .from(T_ITEMS)
    .select('id, ad, alt_ad, fotograf_url, denendi, asla, list_id, lists(ad, slug)')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const satir = data as unknown as SonEklenen['madde'] & { list_id: string; lists: { ad: string; slug: string } | null };
  if (!satir.lists) return null;

  let siralama: string[] = [];
  if (satir.denendi && !satir.asla) {
    const { data: idler, error: e } = await supabase
      .from(T_ITEMS)
      .select('id')
      .eq('list_id', satir.list_id)
      .eq('denendi', true)
      .eq('asla', false)
      .order('sira', { ascending: true })
      .order('created_at', { ascending: false });
    if (e) throw e;
    siralama = (idler ?? []).map(r => (r as { id: string }).id);
  }
  const durum = sonEklenenDurumu(satir, siralama);
  if (!durum) return null;
  const { lists, ...madde } = satir;
  return { madde, liste: lists, durum };
}

export async function getItems(listId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from(T_ITEMS)
    .select('*')
    .eq('list_id', listId)
    .order('sira', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Item[];
}

export async function createItem(
  entry: Omit<Item, 'id' | 'created_at'>
): Promise<Item> {
  const { data, error } = await supabase.from(T_ITEMS).insert(entry).select().single();
  if (error) throw error;
  return data as Item;
}

/** Toplu ekleme yolu: tek insert, dönen kayıtlar gönderilen sırayla. */
export async function createItems(
  entries: Omit<Item, 'id' | 'created_at'>[]
): Promise<Item[]> {
  if (entries.length === 0) return [];
  const { data, error } = await supabase.from(T_ITEMS).insert(entries).select();
  if (error) throw error;
  // Postgres dönüş sırasını garanti etmiyor; `sira` girilen sırayı zaten taşıyor.
  return (data as Item[]).sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
}

export async function updateItem(
  id: string,
  entry: Partial<Omit<Item, 'id' | 'created_at'>>
): Promise<Item> {
  const { data, error } = await supabase
    .from(T_ITEMS)
    .update(entry)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Item;
}

export async function deleteItem(id: string, fotografUrl?: string | null): Promise<void> {
  const { error } = await supabase.from(T_ITEMS).delete().eq('id', id);
  if (error) throw error;
  await deleteFotograf(fotografUrl);
}

/** Toplu silme: kayıtlar tek DELETE ile, fotoğrafları kova başına tek istekte. */
export async function deleteItems(items: { id: string; fotograf_url?: string | null }[]): Promise<void> {
  if (items.length === 0) return;
  const { error } = await supabase.from(T_ITEMS).delete().in('id', items.map(i => i.id));
  if (error) throw error;
  await fotograflariSil(items.map(i => i.fotograf_url));
}

/** Kova başına tek istek. Silinemeyen fotoğraf işlemi bozmuyor, yalnızca uyarı. */
async function fotograflariSil(urller: (string | null | undefined)[]): Promise<void> {
  const kovalar = new Map<string, string[]>();
  for (const url of urller) {
    const parsed = url ? kovaYolu(url) : null;
    if (parsed) kovalar.set(parsed.kova, [...(kovalar.get(parsed.kova) ?? []), parsed.yol]);
  }
  for (const [kova, yollar] of kovalar) {
    const { error: e } = await supabase.storage.from(kova).remove(yollar);
    if (e) console.warn('Fotoğraflar silinemedi:', e.message);
  }
}

/**
 * `asla` verilirse o da yazılıyor — kayıt sıralama ile "Bir daha asla" arasında yer
 * değiştirdiğinde. `denendi` toplu "Denedim"de: bekleyen kayıt sıralamaya girerken.
 * `kademe` kademeler açıkken ya da kapatılırken; null da yazılıyor (kademesiz).
 */
export type SiraDegisikligi = { id: string; sira: number; asla?: boolean; denendi?: boolean; kademe?: string | null };

/**
 * Sıra yazımları sırayla gidiyor: arka arkaya iki sürükle-bırakta eskisinin isteği
 * yenisinden sonra varıp onun üstüne yazmasın. Hata zinciri koparmıyor.
 */
let siraKuyrugu: Promise<unknown> = Promise.resolve();

/**
 * Sıralama değişikliklerini tek istekte, tek transaction'da yazar (`siralamayi_yaz`):
 * ya hepsi ya hiçbiri. Fonksiyon veritabanında henüz yoksa (PGRST202) satır satır yola düşer.
 */
export function updateItemsSira(updates: SiraDegisikligi[]): Promise<void> {
  if (updates.length === 0) return Promise.resolve();
  const is = siraKuyrugu.then(() => siraYaz(updates));
  siraKuyrugu = is.catch(() => {});
  return is;
}

async function siraYaz(updates: SiraDegisikligi[]): Promise<void> {
  const { error } = await supabase.rpc('siralamayi_yaz', { degisiklikler: updates });
  if (!error) return;
  if (error.code !== 'PGRST202') throw error;

  // Tek upsert değil: Postgres, ON CONFLICT bir UPDATE'e yönlense bile NOT NULL
  // kolonları INSERT değerlerine göre doğruluyor; çıplak {id, sira} yükü 23502
  // veriyor. Satır satır UPDATE diğer kolonlara hiç dokunmadığı için sorun çıkmıyor.
  const results = await Promise.all(
    updates.map(u => supabase
      .from(T_ITEMS)
      .update({
        sira: u.sira,
        ...(u.asla === undefined ? {} : { asla: u.asla }),
        ...(u.denendi === undefined ? {} : { denendi: u.denendi }),
        ...(u.kademe === undefined ? {} : { kademe: u.kademe }),
      })
      .eq('id', u.id))
  );
  for (const r of results) {
    if (r.error) throw r.error;
  }
}

/** Toplu kategori atama: seçili kayıtlar tek UPDATE ile aynı kategoriye (null: kategorisiz). */
export async function updateItemsKategori(ids: string[], categoryId: string | null): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from(T_ITEMS).update({ category_id: categoryId }).in('id', ids);
  if (error) throw error;
}

/* ── Fotoğraf ───────────────────────────────────────── */

/**
 * Fotoğraf küçültülüp yükleniyor (`lib/foto.ts`); kova yalnızca küçük JPEG kabul ediyor.
 * Dosya kullanıcının klasörüne (`<kimlik>/<uuid>.jpg`): yükleme politikası başka klasöre izin
 * vermiyor (`storage.sql`), ad tahmin edilemiyor. Kova herkese açık okunduğu için adın
 * tahmin edilemez olması paylaşılmamış listelerin fotoğraflarını da koruyor.
 */
export async function uploadFotograf(file: File): Promise<string> {
  const blob = await fotoKucult(file);
  const kimlik = await oturumdakiKimlik();
  const fileName = `${kimlik}/${crypto.randomUUID()}.jpg`;

  const { error } = await supabase.storage
    .from(KOVA)
    .upload(fileName, blob, { upsert: false, contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;

  const { data } = supabase.storage.from(KOVA).getPublicUrl(fileName);
  return data.publicUrl;
}

/** URL'den kovayı ve yolu ayırır — kova adı sabite bağlı değil, eski URL'ler de silinebilsin. */
function kovaYolu(url: string): { kova: string; yol: string } | null {
  const marker = '/storage/v1/object/public/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const rest = url.slice(idx + marker.length);
  const slash = rest.indexOf('/');
  if (slash === -1) return null;
  return { kova: rest.slice(0, slash), yol: rest.slice(slash + 1) };
}

export async function deleteFotograf(url?: string | null): Promise<void> {
  if (!url) return;
  const parsed = kovaYolu(url);
  if (!parsed) return;
  const { error } = await supabase.storage.from(parsed.kova).remove([parsed.yol]);
  if (error) console.warn('Fotoğraf silinemedi:', error.message);
}

/** Yerel oturumdan, ağa gitmeden; kimliği asıl denetleyen kova politikası. */
async function oturumdakiKimlik(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error(messages().hata.oturumYok);
  return data.session.user.id;
}

/** Bir klasördeki bütün dosyaları siler; silindikçe sayfa kaydığı için hep baştan, dosya kalmayana kadar. */
async function klasoruBosalt(klasor: string): Promise<void> {
  const onek = klasor ? `${klasor}/` : '';
  for (let tur = 0; tur < 20; tur++) {
    const { data: dosyalar, error } = await supabase.storage.from(KOVA).list(klasor, { limit: 1000 });
    if (error) throw error;
    // Klasörlerin `id`'si yok; yalnızca dosyalar.
    const adlar = (dosyalar ?? []).filter(d => d.id).map(d => onek + d.name);
    if (adlar.length === 0) return;
    const { error: e } = await supabase.storage.from(KOVA).remove(adlar);
    if (e) throw e;
  }
}

/* ── Hesap ──────────────────────────────────────────── */

/**
 * Hesabı silme: kullanıcının bu uygulamadaki her şeyi ve giriş kaydı. Önce kovadaki
 * bütün dosyaları (kayıtlara bağlı olmayan yetimler dahil), sonra hesabı (`hesabimi_sil`): listeler,
 * kategoriler ve kayıtlar auth.users'tan cascade ile gidiyor. Hesap sunucuda silinince
 * oturum geçersiz kalıyor; çıkış yalnızca bu cihazda yapılıyor (sunucuya sorulacak
 * oturum kalmadı).
 */
export async function hesabiSil(): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error(messages().hata.oturumYok);

  // Kendi klasörü ve klasör kuralından önce köke yüklenmiş eski dosyaları (listeleme yalnızca sahibine açık).
  await klasoruBosalt(userData.user.id);
  await klasoruBosalt('');

  // Apple ile girmiş hesapta Apple jetonunu iptal ettir (App Store 5.1.1(v)); hesap silinmeden,
  // oturum hâlâ açıkken. Olmazsa silme yine sürüyor.
  if (userData.user.identities?.some(k => k.provider === 'apple')) await appleJetonunuIptalEt();

  const { error } = await supabase.rpc('hesabimi_sil');
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'local' });
}

/* ── Kademeler ──────────────────────────────────────── */

/**
 * Kademeleri açar: varsayılan S–D ve sıralama onlara sırasıyla dağıtılıyor (sıra değişmiyor).
 * Önce liste, sonra kayıtlar: kayıtlar yazılamazsa hepsi kademesiz kalıyor, yine tutarlı.
 * Liste ayarları ve liste ekranındaki "Tier" seçicisi aynı yoldan.
 */
export async function kademeleriAc(listeId: string, items: Item[]): Promise<void> {
  await updateListe(listeId, { kademeler: VARSAYILAN_KADEMELER });
  await updateItemsSira(siralamadanDagit(siraliSiralama(items, null), VARSAYILAN_KADEMELER)
    .map(i => ({ id: i.id, sira: i.sira ?? 0, kademe: i.kademe ?? null })));
  olcumKaydet('kademeler_acildi', {});
}
