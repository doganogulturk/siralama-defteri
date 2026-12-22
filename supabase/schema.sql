-- Sıralama Defteri'nin tüm tabloları ve fonksiyonları kendi şemasında durur (proje Ekim 2026'ya kadar başka
-- uygulamalarla paylaşılıyordu; şema adı oradan kaldı). İstemci bu şemaya bağlanır (src/lib/sema.ts); şemanın Dashboard'da
-- Project Settings → Data API → Exposed schemas listesinde olması gerekir.
--
-- Supabase, public'te kurulan her nesneye anon ve authenticated için otomatik yetki verir; bu şemada öyle bir
-- varsayılan yoktur. Tarayıcının erişebildiği her şey aşağıda açıkça izin verilerek açılır.
--
-- Dosya idempotent: boş bir veritabanında şemayı sıfırdan kurar, kurulu olanda tekrar çalıştırılabilir.
create schema if not exists do_siralama_defteri;
grant usage on schema do_siralama_defteri to anon, authenticated, service_role;

-- ── Tablolar ────────────────────────────────────────────────────────────────────────────────

-- Listeler: her satır bir sıralama (Kola, Döner, Türk kahvesi ...)
create table if not exists do_siralama_defteri.lists (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users on delete cascade,
  ad             text not null,
  slug           text not null,
  emoji          text,                              -- kullanılmıyor (docs/kararlar.md)
  sira           int  not null default 0,           -- kullanılmıyor; listeler kayıt sayısına göre diziliyor
  created_at     timestamptz not null default now(),
  -- Listeye özel ek alan tanımları. Alanlar kodda sabit değil, veri olarak tutuluyor:
  -- her liste kendi alanlarını ayarlar ekranından tanımlayabilsin diye.
  -- Biçim: [{ anahtar, tip: 'bool'|'metin', etiket, kisa?, ipucu?,
  --           filtre?: bool alanı filtre şeridinde göster,
  --           kategori_id?: yalnızca bu kategori seçiliyken görünür }]
  alanlar        jsonb not null default '[]',
  renk           text not null default '#e03c10',   -- kullanılmıyor; uygulamanın tek vurgu rengi var
  -- Salt okunur paylaşım bağlantısının kodu (/p/[kod]); boşsa liste paylaşılmıyor. Liste adresinden
  -- (slug) bağımsız ve tahmin edilemez: istemci 16 rastgele harf-rakam üretiyor (~95 bit). Yeni kod
  -- üretmek eski bağlantıyı geçersiz kılar. Kodu yalnızca sahibi yazabiliyor — "kendi listeleri" kapsıyor.
  paylasim_kodu  text unique check (paylasim_kodu ~ '^[A-Za-z0-9]{16,64}$'),
  unique (user_id, slug)
);

-- Paylaşılan bir listeden "Ben de sıralayayım" ile kopyalanan listede kaynağın paylaşım kodu: karşılaştırma
-- ekranı (/kiyasla/[kod]) iki listeyi bununla eşliyor. Kaynak bağlantıyı yenilerse ya da kapatırsa bağ
-- kopar; o zaman karşılaştırma liste adına göre eşleşmeye düşer. Kurulu veritabanı için `add column`.
alter table do_siralama_defteri.lists add column if not exists kaynak_kod text;
alter table do_siralama_defteri.lists drop constraint if exists lists_kaynak_kod_bicim;
alter table do_siralama_defteri.lists add constraint lists_kaynak_kod_bicim
  check (kaynak_kod ~ '^[A-Za-z0-9]{16,64}$');

-- Kategoriler: bir listenin alt kırılımları (Şekerli/Şekersiz, Yaprak/Kıyma ...)
create table if not exists do_siralama_defteri.categories (
  id          uuid primary key default gen_random_uuid(),
  list_id     uuid not null references do_siralama_defteri.lists on delete cascade,
  ad          text not null,
  renk        text not null default '#3f6cd4',
  sira        int  not null default 0,
  created_at  timestamptz not null default now(),
  unique (list_id, ad)
);

-- Öğeler: sıralanan ürünler
create table if not exists do_siralama_defteri.items (
  id           uuid primary key default gen_random_uuid(),
  list_id      uuid not null references do_siralama_defteri.lists on delete cascade,
  -- Kategori silinince öğe silinmesin, kategorisiz kalsın. Yabancı anahtar aşağıda, bileşik:
  -- kategori kaydın kendi listesinden olmalı.
  category_id  uuid,
  ad           text not null,
  alt_ad       text,
  fotograf_url text,
  -- sira'ya unique konmadı: unique kısıt tek UPDATE içinde de satır satır denetleniyor,
  -- iki kaydın yer değiştirmesi ara durumda çakışırdı.
  sira         int  not null default 0,
  denendi      boolean not null default true,
  notlar       text,
  -- Listeye özel serbest alanlar: lists.alanlar tanımlarının değerleri.
  ozellikler   jsonb not null default '{}',
  created_at   timestamptz not null default now(),
  -- "Bir daha asla": denenmiş ama sıralamaya değil, sıralamanın altında kırmızı çizgiyle ayrılan
  -- bölüme giden kayıtlar. Sıralama ve bu bölüm `sira`'yı kendi içlerinde ayrı ayrı 0'dan
  -- numaralıyor; iki bölümü ayıran bu kolon. Yalnızca denenmiş kayıtlarda anlamlı.
  asla         boolean not null default false
);

-- Kademeler (tier list). Listede açıksa etiketleri yukarıdan aşağı sırasıyla, kapalıysa null.
-- Biçim: [{ anahtar, etiket }] — anahtar kalıcı ("s", "a" ya da üretilmiş), etiket değiştirilebilir
-- ("S", "A", "Efsane" ...). Kayıt kendi kademesini `items.kademe`'de anahtarla taşıyor; boşsa "kademesiz"
-- (kademelerin en altı). İstemci `sira`'yı her zaman kademe sırasıyla tutarlı yazıyor (önce S'nin kayıtları,
-- sonra A'nınkiler ...): sıralamayı okuyan her yer (özetler, paylaşım, karşılaştırma) kademeyi bilmeden de
-- doğru sırayı görüyor. Kurulu veritabanı için `add column`.
alter table do_siralama_defteri.lists add column if not exists kademeler jsonb;
alter table do_siralama_defteri.items add column if not exists kademe text;

create index if not exists items_list_sira_idx      on do_siralama_defteri.items (list_id, sira);
create index if not exists categories_list_sira_idx on do_siralama_defteri.categories (list_id, sira);
-- Kategori silinirken kayıtları `set null` için bulmak: indeks olmadan tablo baştan sona taranır.
create index if not exists items_category_idx       on do_siralama_defteri.items (category_id);

-- Kaydın kategorisi kendi listesinden olmalı. RLS yalnızca `items.list_id`'ye bakıyor; tek kolonlu
-- anahtarla bir kayıt başka bir listenin, hatta başka bir kullanıcının kategorisini gösterebiliyordu.
-- `set null (category_id)`: kategori silinince yalnızca kategori boşalıyor, list_id yerinde kalıyor
-- (Postgres 15+). `not valid`: kurulu veritabanındaki eski satırlar taranmıyor, yeni yazılanlar denetleniyor.
-- Sıra önemli: yabancı anahtarlar düşmeden, onların dayandığı unique kısıt düşürülemiyor.
alter table do_siralama_defteri.items drop constraint if exists items_category_id_fkey;
alter table do_siralama_defteri.items drop constraint if exists items_kategori_ayni_liste;
alter table do_siralama_defteri.categories drop constraint if exists categories_id_list_key;
alter table do_siralama_defteri.categories add constraint categories_id_list_key unique (id, list_id);
alter table do_siralama_defteri.items add constraint items_kategori_ayni_liste
  foreign key (category_id, list_id)
  references do_siralama_defteri.categories (id, list_id)
  on delete set null (category_id)
  not valid;

-- ── RLS: lists doğrudan user_id ile, diğer ikisi liste üzerinden ───────────────────────────────
-- `(select auth.uid())`: Postgres değeri satır başına değil sorgu başına bir kez hesaplıyor.

alter table do_siralama_defteri.lists      enable row level security;
alter table do_siralama_defteri.categories enable row level security;
alter table do_siralama_defteri.items      enable row level security;

drop policy if exists "kendi listeleri" on do_siralama_defteri.lists;
create policy "kendi listeleri" on do_siralama_defteri.lists
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "kendi kategorileri" on do_siralama_defteri.categories;
create policy "kendi kategorileri" on do_siralama_defteri.categories
  for all to authenticated
  using (exists (
    select 1 from do_siralama_defteri.lists l where l.id = categories.list_id and l.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from do_siralama_defteri.lists l where l.id = categories.list_id and l.user_id = (select auth.uid())
  ));

drop policy if exists "kendi ogeleri" on do_siralama_defteri.items;
create policy "kendi ogeleri" on do_siralama_defteri.items
  for all to authenticated
  using (exists (
    select 1 from do_siralama_defteri.lists l where l.id = items.list_id and l.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from do_siralama_defteri.lists l where l.id = items.list_id and l.user_id = (select auth.uid())
  ));

-- Tablolar yalnızca giriş yapmış kullanıcıya açık; satırları RLS süzüyor. Anonim ziyaretçi (paylaşım
-- sayfası) tablolara hiç erişemiyor, yalnızca paylasilan_liste fonksiyonunu çağırabiliyor.
revoke all on do_siralama_defteri.lists, do_siralama_defteri.categories, do_siralama_defteri.items
  from public, anon, authenticated;
grant select, insert, update, delete
  on do_siralama_defteri.lists, do_siralama_defteri.categories, do_siralama_defteri.items
  to authenticated;

-- ── Sınırlar ────────────────────────────────────────────────────────────────────────────────
--
-- Kötüye kullanıma ve farkında olmadan şişen veriye karşı (ücretsiz plan: 500 MB veritabanı). İstemci
-- aynı değerleri src/lib/sinirlar.ts'ten okuyor; anonim anahtar herkese açık olduğu için asıl kapı burası.
--
-- Metin uzunlukları check constraint. `not valid`: kurulu veritabanındaki eski satırlar taranmıyor,
-- yalnızca yeni yazılanlar denetleniyor — sınırdan uzun eski bir kayıt ancak kısaltılarak güncellenebilir.
alter table do_siralama_defteri.lists drop constraint if exists lists_ad_uzunluk;
alter table do_siralama_defteri.lists add constraint lists_ad_uzunluk
  check (char_length(ad) <= 80) not valid;
alter table do_siralama_defteri.lists drop constraint if exists lists_alanlar_boyut;
alter table do_siralama_defteri.lists add constraint lists_alanlar_boyut
  check (octet_length(alanlar::text) <= 8000) not valid;

alter table do_siralama_defteri.lists drop constraint if exists lists_kademeler_bicim;
alter table do_siralama_defteri.lists add constraint lists_kademeler_bicim
  check (kademeler is null or (
    jsonb_typeof(kademeler) = 'array'
    and jsonb_array_length(kademeler) between 1 and 10
    and octet_length(kademeler::text) <= 1000
  )) not valid;

alter table do_siralama_defteri.categories drop constraint if exists categories_ad_uzunluk;
alter table do_siralama_defteri.categories add constraint categories_ad_uzunluk
  check (char_length(ad) <= 60) not valid;

alter table do_siralama_defteri.items drop constraint if exists items_metin_uzunluk;
alter table do_siralama_defteri.items add constraint items_metin_uzunluk
  check (
    char_length(ad) <= 120
    and char_length(coalesce(alt_ad, '')) <= 120
    and char_length(coalesce(notlar, '')) <= 2000
    and char_length(coalesce(fotograf_url, '')) <= 500
    and octet_length(ozellikler::text) <= 4000
  ) not valid;
alter table do_siralama_defteri.items drop constraint if exists items_kademe_uzunluk;
alter table do_siralama_defteri.items add constraint items_kademe_uzunluk
  check (char_length(coalesce(kademe, '')) <= 16) not valid;

-- Adet sınırları tetikleyiciyle: liste başına 200 kayıt, 50 kategori; kullanıcı başına 50 liste.
-- Üst satır (liste ya da kullanıcı) `for update` ile kilitleniyor: aynı anda gelen iki ekleme sayımı
-- birbirini görmeden geçemesin. Satır tetikleyicisi aynı komutta önce eklenen satırları gördüğü için
-- toplu ekleme de doğru sayılıyor. Hata kodu `SDLIM` (src/lib/hata.ts mesajı olduğu gibi gösteriyor).
create or replace function do_siralama_defteri.sinir_denetle()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  n int;
begin
  -- `update of` sütun SET listesindeyse değer değişmese de tetikleniyor (kayıt formu list_id'yi her
  -- kaydedişte gönderiyor); dolu listede düzenleme kendini sayıp reddedilmesin. Her dal yalnızca kendi
  -- tablosunun sütununa dokunuyor: plpgsql çalışmayan dalın ifadesini çözmüyor.
  if tg_table_name = 'items' then
    if tg_op = 'UPDATE' and new.list_id = old.list_id then return new; end if;
    perform 1 from do_siralama_defteri.lists where id = new.list_id for update;
    select count(*) into n from do_siralama_defteri.items where list_id = new.list_id;
    if n >= 200 then
      raise exception 'Bir listede en fazla 200 kayıt olabilir.' using errcode = 'SDLIM';
    end if;
  elsif tg_table_name = 'categories' then
    if tg_op = 'UPDATE' and new.list_id = old.list_id then return new; end if;
    perform 1 from do_siralama_defteri.lists where id = new.list_id for update;
    select count(*) into n from do_siralama_defteri.categories where list_id = new.list_id;
    if n >= 50 then
      raise exception 'Bir listede en fazla 50 kategori olabilir.' using errcode = 'SDLIM';
    end if;
  elsif tg_table_name = 'lists' then
    if tg_op = 'UPDATE' and new.user_id = old.user_id then return new; end if;
    perform pg_advisory_xact_lock(hashtext('do_siralama_defteri.lists:' || new.user_id::text));
    select count(*) into n from do_siralama_defteri.lists where user_id = new.user_id;
    if n >= 50 then
      raise exception 'En fazla 50 liste oluşturabilirsin.' using errcode = 'SDLIM';
    end if;
  end if;
  return new;
end;
$$;

-- `update of list_id`: istemci kaydı başka listeye taşımıyor, ama API'den taşıyan sınırı aşamasın.
drop trigger if exists items_sinir on do_siralama_defteri.items;
create trigger items_sinir
  before insert or update of list_id on do_siralama_defteri.items
  for each row execute function do_siralama_defteri.sinir_denetle();

drop trigger if exists categories_sinir on do_siralama_defteri.categories;
create trigger categories_sinir
  before insert or update of list_id on do_siralama_defteri.categories
  for each row execute function do_siralama_defteri.sinir_denetle();

drop trigger if exists lists_sinir on do_siralama_defteri.lists;
create trigger lists_sinir
  before insert or update of user_id on do_siralama_defteri.lists
  for each row execute function do_siralama_defteri.sinir_denetle();

-- Tetikleyici fonksiyonu doğrudan çağrılamıyor; yine de PostgREST'in listesinde görünmesin.
revoke all on function do_siralama_defteri.sinir_denetle() from public, anon, authenticated;

-- ── Fonksiyonlar ────────────────────────────────────────────────────────────────────────────

-- Ana ekranın liste özetleri: her liste için kayıt sayıları ve sıralamanın ilk üçü.
--
-- Sayım veritabanında yapılıyor ve liste başına tek satır dönüyor: istemcinin bütün kayıtları çekip
-- sayması PostgREST'in 1000 satır sınırında sessizce yanlış sonuç veriyordu.
--
-- security invoker: fonksiyon çağıranın yetkisiyle çalışır, RLS politikaları geçerli kalır —
-- kullanıcı yalnızca kendi listelerini görür.
--
-- İlk üç, uygulamadaki sıralamayla aynı kuralla seçiliyor (lib/sort.ts): denenmiş, "Bir daha asla"
-- bölümünde olmayan; `sira` artan, eşitlikte en yeni önce.
create or replace function do_siralama_defteri.liste_ozetleri()
returns table (
  list_id  uuid,
  toplam   int,
  bekleyen int,
  ilk_uc   jsonb
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    l.id,
    count(i.id)::int,
    (count(i.id) filter (where not i.denendi))::int,
    coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'id', t.id,
                 'ad', t.ad,
                 'alt_ad', t.alt_ad,
                 'fotograf_url', t.fotograf_url
               )
               order by t.sira, t.created_at desc
             )
      from (
        select s.id, s.ad, s.alt_ad, s.fotograf_url, s.sira, s.created_at
        from do_siralama_defteri.items s
        where s.list_id = l.id and s.denendi and not s.asla
        order by s.sira, s.created_at desc
        limit 3
      ) t
    ), '[]'::jsonb)
  from do_siralama_defteri.lists l
  left join do_siralama_defteri.items i on i.list_id = l.id
  group by l.id;
$$;

revoke all on function do_siralama_defteri.liste_ozetleri() from public, anon;
grant execute on function do_siralama_defteri.liste_ozetleri() to authenticated;

-- Sürükle-bırak ve bölüm taşımalarının yazıldığı yer: bütün değişiklikler tek komutta, yani tek
-- transaction'da — yarısı yazılıp yarısı kalmış bir sıralama olmuyor ve istemci kayıt başına bir
-- istek atmıyor. Biçim: [{id, sira, asla?, denendi?, kademe?}]; verilmeyen kolon olduğu gibi kalıyor.
-- `kademe` null da yazılabiliyor (kademesiz): bu yüzden "verildi mi" anahtarın varlığına bakıyor.
-- security invoker: RLS geçerli, kullanıcı yalnızca kendi kayıtlarını değiştirebiliyor.
create or replace function do_siralama_defteri.siralamayi_yaz(degisiklikler jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  update do_siralama_defteri.items i
     set sira    = (d ->> 'sira')::int,
         asla    = coalesce((d ->> 'asla')::boolean, i.asla),
         denendi = coalesce((d ->> 'denendi')::boolean, i.denendi),
         kademe  = case when d ? 'kademe' then d ->> 'kademe' else i.kademe end
    from jsonb_array_elements(degisiklikler) d
   where i.id = (d ->> 'id')::uuid;
$$;

revoke all on function do_siralama_defteri.siralamayi_yaz(jsonb) from public, anon;
grant execute on function do_siralama_defteri.siralamayi_yaz(jsonb) to authenticated;

-- Paylaşılan listenin okunduğu tek kapı. Tablolara anonim okuma açılmıyor; bunun yerine bu fonksiyon
-- tabloları sahibinin yetkisiyle okuyup yalnızca sayfada gösterilecek alanları döndürüyor:
--
--   • sahibin adı Google profilinden — e-posta, kullanıcı kimliği ve fotoğrafı dönmüyor;
--   • sıralama ve "Bir daha asla" — denenmemişler (istek listesi) dönmüyor;
--   • kayıtların notları dönmüyor.
--
-- Kod eşleşmezse null. `search_path` boş: security definer fonksiyonda tablolar şemasıyla yazılıyor,
-- çağıranın şema yolu araya giremiyor.
create or replace function do_siralama_defteri.paylasilan_liste(kod text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'ad', l.ad,
    'alanlar', l.alanlar,
    'kademeler', l.kademeler,
    'sahip', nullif(trim(coalesce(
      u.raw_user_meta_data ->> 'full_name',
      u.raw_user_meta_data ->> 'name'
    )), ''),
    'kategoriler', coalesce((
      select jsonb_agg(
               jsonb_build_object('id', c.id, 'ad', c.ad, 'renk', c.renk)
               order by c.sira, c.created_at
             )
      from do_siralama_defteri.categories c
      where c.list_id = l.id
    ), '[]'::jsonb),
    -- Uygulamadaki sırayla (lib/sort.ts): önce sıralama, sonra "Bir daha asla";
    -- her bölüm `sira` artan, eşitlikte en yeni önce.
    'kayitlar', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'id', i.id,
                 'category_id', i.category_id,
                 'ad', i.ad,
                 'alt_ad', i.alt_ad,
                 'fotograf_url', i.fotograf_url,
                 'asla', i.asla,
                 'kademe', i.kademe,
                 'ozellikler', i.ozellikler
               )
               order by i.asla, i.sira, i.created_at desc
             )
      from do_siralama_defteri.items i
      where i.list_id = l.id and i.denendi
    ), '[]'::jsonb)
  )
  from do_siralama_defteri.lists l
  join auth.users u on u.id = l.user_id
  where l.paylasim_kodu = kod;
$$;

revoke all on function do_siralama_defteri.paylasilan_liste(text) from public;
grant execute on function do_siralama_defteri.paylasilan_liste(text) to anon, authenticated;

-- Hesap silme: App Store ve Google Play, hesabın uygulamanın içinden silinebilmesini şart koşuyor.
-- Yalnızca oturumdaki kullanıcı kendi hesabını silebilir. auth.users satırı silinince listeler, kategoriler ve
-- kayıtlar "on delete cascade" ile gidiyor; oturumları Supabase Auth'ta kapanıyor. Fotoğraflar burada
-- silinemiyor (Supabase kova tablolarına doğrudan silmeyi kapatıyor): istemci önce onları Storage API'yle
-- siliyor (src/lib/items.ts → hesabiSil), sonra bunu çağırıyor.
create or replace function do_siralama_defteri.hesabimi_sil()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kullanici uuid := auth.uid();
begin
  if v_kullanici is null then
    raise exception 'Hesabı silmek için giriş gerekir.';
  end if;

  delete from auth.users where id = v_kullanici;
end;
$$;

revoke all on function do_siralama_defteri.hesabimi_sil() from public, anon;
grant execute on function do_siralama_defteri.hesabimi_sil() to authenticated;

-- ── Apple jetonu: hesap silinirken iptal ────────────────────────────────────────────────────
-- Apple, "Apple ile giriş" kullanan uygulamada hesap silinirken Apple jetonlarının iptalini istiyor
-- (App Store 5.1.1(v)). İptal için Apple'ın yenileme jetonu gerekiyor; Supabase onu yalnızca girişin
-- hemen ardından istemciye veriyor (provider_refresh_token). İstemci burada saklıyor; hesap silinirken
-- `apple-iptal` Edge Function'ı (supabase/functions) kullanıcının oturumuyla `apple_jetonu_al`'ı çağırıp
-- jetonu .p8 anahtarıyla imzalı bir istekle Apple'a iptal ettiriyor. Tabloya politika yok: kullanıcı
-- yalnızca kendi satırına, yalnızca bu iki fonksiyonla erişiyor. Jeton bizim istemci sırrımız olmadan
-- işe yaramıyor. Hesap silinince satır cascade ile gidiyor. `istemci`: jetonun verildiği Apple kimliği
-- (web: Services ID; iOS uygulaması: bundle ID) — iptal isteği aynı kimlikle yapılmalı.
create table if not exists do_siralama_defteri.apple_jetonlari (
  user_id uuid primary key references auth.users(id) on delete cascade,
  yenileme_jetonu text not null,
  istemci text not null default 'com.siralamadefteri.web',
  guncellendi timestamptz not null default now()
);
alter table do_siralama_defteri.apple_jetonlari
  add column if not exists istemci text not null default 'com.siralamadefteri.web';
alter table do_siralama_defteri.apple_jetonlari enable row level security;
revoke all on do_siralama_defteri.apple_jetonlari from public, anon, authenticated;

create or replace function do_siralama_defteri.apple_jetonu_kaydet(
  p_jeton text, p_istemci text default 'com.siralamadefteri.web'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Giriş gerekir.';
  end if;
  if p_jeton is null or char_length(p_jeton) = 0 or char_length(p_jeton) > 2000 then
    raise exception 'Geçersiz jeton.';
  end if;
  if p_istemci not in ('com.siralamadefteri.web', 'com.siralamadefteri.app') then
    raise exception 'Geçersiz istemci.';
  end if;
  insert into do_siralama_defteri.apple_jetonlari (user_id, yenileme_jetonu, istemci)
  values (auth.uid(), p_jeton, p_istemci)
  on conflict (user_id) do update
    set yenileme_jetonu = excluded.yenileme_jetonu, istemci = excluded.istemci, guncellendi = now();
end;
$$;

/** Kendi Apple jetonun (yoksa boş); yalnızca hesap silmedeki iptal için. */
create or replace function do_siralama_defteri.apple_jetonu_al()
returns table (yenileme_jetonu text, istemci text)
language sql
stable
security definer
set search_path = ''
as $$
  select j.yenileme_jetonu, j.istemci
  from do_siralama_defteri.apple_jetonlari j
  where j.user_id = auth.uid();
$$;

drop function if exists do_siralama_defteri.apple_jetonu_kaydet(text);
revoke all on function do_siralama_defteri.apple_jetonu_kaydet(text, text) from public, anon;
grant execute on function do_siralama_defteri.apple_jetonu_kaydet(text, text) to authenticated;
revoke all on function do_siralama_defteri.apple_jetonu_al() from public, anon;
grant execute on function do_siralama_defteri.apple_jetonu_al() to authenticated;

-- ── Bildir ve engelle (App Store 1.2) ───────────────────────────────────────────────────────
-- Başkalarının içeriği uygulamada yalnızca paylaşım bağlantısıyla görünüyor (/p/[kod], kör sıralatma,
-- karşılaştırma). Orada herkes paylaşımı bildirebiliyor; giriş yapmış kullanıcı paylaşanı
-- engelleyebiliyor (onun paylaşımları bu kişiye perdeyle görünüyor). Sahibinin kimliği istemciye hiç
-- verilmiyor: fonksiyonlar paylaşım kodundan buluyor.

create table if not exists do_siralama_defteri.bildirimler (
  id uuid primary key default gen_random_uuid(),
  paylasim_kodu text not null,
  list_id uuid references do_siralama_defteri.lists(id) on delete set null,
  sahip_id uuid references auth.users(id) on delete set null,
  bildiren uuid references auth.users(id) on delete set null,
  neden text not null check (neden in ('uygunsuz', 'taciz', 'spam', 'telif', 'diger')),
  aciklama text check (aciklama is null or char_length(aciklama) <= 1000),
  durum text not null default 'yeni' check (durum in ('yeni', 'incelendi', 'kaldirildi')),
  created_at timestamptz not null default now()
);
create index if not exists bildirimler_durum_idx on do_siralama_defteri.bildirimler (durum, created_at);
alter table do_siralama_defteri.bildirimler enable row level security;
revoke all on do_siralama_defteri.bildirimler from public, anon, authenticated;

/** Paylaşımı bildirir; giriş istemiyor. Aynı paylaşıma bir saatte en fazla 30 bildirim (kötüye kullanım). */
create or replace function do_siralama_defteri.paylasimi_bildir(p_kod text, p_neden text, p_aciklama text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_liste do_siralama_defteri.lists%rowtype;
begin
  select * into v_liste from do_siralama_defteri.lists where paylasim_kodu = p_kod;
  if not found then
    raise exception 'Paylaşım bulunamadı.';
  end if;
  if (select count(*) from do_siralama_defteri.bildirimler
      where paylasim_kodu = p_kod and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Bu paylaşım için çok fazla bildirim var; biraz sonra yeniden dene.';
  end if;
  insert into do_siralama_defteri.bildirimler (paylasim_kodu, list_id, sahip_id, bildiren, neden, aciklama)
  values (p_kod, v_liste.id, v_liste.user_id, auth.uid(), p_neden, nullif(trim(p_aciklama), ''));
end;
$$;

revoke all on function do_siralama_defteri.paylasimi_bildir(text, text, text) from public;
grant execute on function do_siralama_defteri.paylasimi_bildir(text, text, text) to anon, authenticated;

create table if not exists do_siralama_defteri.engellenenler (
  user_id uuid not null references auth.users(id) on delete cascade,
  engellenen uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, engellenen),
  check (user_id <> engellenen)
);
alter table do_siralama_defteri.engellenenler enable row level security;
revoke all on do_siralama_defteri.engellenenler from public, anon, authenticated;

/** Paylaşımın sahibini engeller (kendini engelleyemez). */
create or replace function do_siralama_defteri.paylasani_engelle(p_kod text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sahip uuid;
begin
  if auth.uid() is null then
    raise exception 'Engellemek için giriş gerekir.';
  end if;
  select user_id into v_sahip from do_siralama_defteri.lists where paylasim_kodu = p_kod;
  if v_sahip is null then
    raise exception 'Paylaşım bulunamadı.';
  end if;
  if v_sahip = auth.uid() then
    raise exception 'Kendini engelleyemezsin.';
  end if;
  insert into do_siralama_defteri.engellenenler (user_id, engellenen)
  values (auth.uid(), v_sahip)
  on conflict do nothing;
end;
$$;

/** Engeli kaldırır. */
create or replace function do_siralama_defteri.paylasanin_engelini_kaldir(p_kod text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from do_siralama_defteri.engellenenler e
  using do_siralama_defteri.lists l
  where l.paylasim_kodu = p_kod and e.user_id = auth.uid() and e.engellenen = l.user_id;
$$;

/** Bu paylaşımın sahibini engelledim mi; oturum yoksa false. */
create or replace function do_siralama_defteri.paylasan_engelli_mi(p_kod text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from do_siralama_defteri.engellenenler e
    join do_siralama_defteri.lists l on l.user_id = e.engellenen
    where l.paylasim_kodu = p_kod and e.user_id = auth.uid()
  );
$$;

revoke all on function do_siralama_defteri.paylasani_engelle(text) from public, anon;
revoke all on function do_siralama_defteri.paylasanin_engelini_kaldir(text) from public, anon;
revoke all on function do_siralama_defteri.paylasan_engelli_mi(text) from public, anon;
grant execute on function do_siralama_defteri.paylasani_engelle(text) to authenticated;
grant execute on function do_siralama_defteri.paylasanin_engelini_kaldir(text) to authenticated;
grant execute on function do_siralama_defteri.paylasan_engelli_mi(text) to authenticated;

-- ── Ölçüm ───────────────────────────────────────────────────────────────────────────────────
-- Uygulamanın nasıl kullanıldığı anonim olarak sayılır (docs/olcum.md). Harita Avcısı'ndaki ölçümün aynısı.
--
-- Kişinin hesabına bağlanmaz: her cihaz ilk açılışta rastgele bir kimlik (cihaz_id) üretir, her oturum da kendi
-- kimliğini (oturum_id). Hesap kimliği, liste ve madde adları, paylaşım kodları yazılmaz. Tarayıcı bu tablolara
-- yalnızca olaylari_ekle ile yazabilir, hiçbir satırı okuyamaz; sayılara SQL Editor'den bakılır
-- (supabase/olcum-analiz.sql).
--
-- Ham olaylar 90 gün saklanır. Her gece olcum_gece() son üç günü olay_gunluk'a özetler ve eski olayları siler;
-- cihazlar ve cihaz_gun küçük kalır ve kalıcıdır (geri dönüş oranları ve kohortlar bunlardan hesaplanır).

create table if not exists do_siralama_defteri.olaylar (
  id bigint generated always as identity primary key,
  cihaz_id uuid not null,
  oturum_id uuid not null,
  -- src/lib/olcum-olaylar.ts'teki OLAYLAR ile aynı liste (src/lib/olcum.test.ts denetler).
  olay text not null check (olay in (
    'uygulama_acildi', 'giris_yapildi', 'liste_olusturuldu', 'madde_eklendi', 'yer_bulundu', 'bekleyen_siralandi',
    'duzenleme_acildi', 'kademeler_acildi', 'paylasildi', 'kiyas_acildi', 'kopya_olusturuldu', 'oyun_basladi',
    'oyun_bitti'
  )),
  ozellikler jsonb not null default '{}' check (jsonb_typeof(ozellikler) = 'object' and pg_column_size(ozellikler) <= 1024),
  platform text not null check (platform in ('ios', 'android', 'web')),
  cihaz_tipi text not null check (cihaz_tipi in ('telefon', 'tablet', 'masaustu')),
  surum text not null check (char_length(surum) between 1 and 20),
  -- Arayüz dili: src/lib/i18n/diller.ts'teki DILLER ile aynı (src/lib/olcum.test.ts denetler).
  dil text not null check (dil in ('tr', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'ko')),
  -- Geliştiricinin kendi denemeleri; özete ve analize girmez.
  gelistirici boolean not null default false,
  -- Olayın cihazdaki zamanı (cihazda bekleyip sonra gönderilen olay da kendi zamanını taşır) ve sunucuya varışı.
  zaman timestamptz not null,
  alindi timestamptz not null default now(),
  -- Türkiye saatiyle olayın günü.
  gun date not null
);

create index if not exists olaylar_gun_olay_idx on do_siralama_defteri.olaylar (gun, olay);
create index if not exists olaylar_cihaz_idx on do_siralama_defteri.olaylar (cihaz_id, zaman);

-- Her cihaz bir kez: ilk ve son görüldüğü gün. Kohortlar ilk_gun'e göre kurulur.
create table if not exists do_siralama_defteri.cihazlar (
  cihaz_id uuid primary key,
  ilk_gun date not null,
  son_gun date not null,
  ilk_platform text not null,
  ilk_surum text not null,
  gelistirici boolean not null default false
);

-- Cihazın etkin olduğu her gün: günlük / haftalık / aylık etkin cihaz ve geri dönüş buradan sayılır.
create table if not exists do_siralama_defteri.cihaz_gun (
  cihaz_id uuid not null,
  gun date not null,
  platform text not null,
  oturum_sayisi integer not null default 0,
  olay_sayisi integer not null default 0,
  primary key (cihaz_id, gun)
);

create index if not exists cihaz_gun_gun_idx on do_siralama_defteri.cihaz_gun (gun);

-- Gece özeti; ham olaylar silindikten sonra da kalır. Geliştirici cihazları sayılmaz.
create table if not exists do_siralama_defteri.olay_gunluk (
  gun date not null,
  olay text not null,
  -- Olayın en önemli özelliği: oyunlarda "kor/turk-yemekleri", maddede "akis/sirali" gibi (olcum_ayrinti).
  ayrinti text not null default '',
  platform text not null,
  surum text not null,
  olay_sayisi integer not null,
  cihaz_sayisi integer not null,
  oturum_sayisi integer not null,
  primary key (gun, olay, ayrinti, platform, surum)
);

alter table do_siralama_defteri.olaylar enable row level security;
alter table do_siralama_defteri.cihazlar enable row level security;
alter table do_siralama_defteri.cihaz_gun enable row level security;
alter table do_siralama_defteri.olay_gunluk enable row level security;
revoke all on do_siralama_defteri.olaylar, do_siralama_defteri.cihazlar, do_siralama_defteri.cihaz_gun,
  do_siralama_defteri.olay_gunluk from anon, authenticated;

-- Cihaz saati sunucudan 48 saatten fazla saparsa (yanlış ayarlı saat) sunucu saati kullanılır.
create or replace function do_siralama_defteri.olcum_zaman(p_zaman timestamptz)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select case when p_zaman is null or abs(extract(epoch from (p_zaman - now()))) > 172800 then now() else p_zaman end;
$$;

-- Bir cihazın bir günde gönderebileceği en fazla olay; döngüye giren bir istemci tabloyu doldurmasın.
create or replace function do_siralama_defteri.olcum_gunluk_sinir()
returns integer
language sql
immutable
as $$ select 1000 $$;

-- Gelen olay dizisini satırlara açar; zaman ve gün sunucuda düzeltilir.
create or replace function do_siralama_defteri.olcum_girdi(p_olaylar jsonb)
returns table (
  cihaz_id uuid, oturum_id uuid, olay text, ozellikler jsonb, platform text, cihaz_tipi text, surum text, dil text,
  gelistirici boolean, zaman timestamptz, gun date
)
language sql
stable
set search_path = ''
as $$
  select
    r.cihaz_id, r.oturum_id, r.olay, coalesce(r.ozellikler, '{}'), r.platform, r.cihaz_tipi, r.surum, r.dil,
    coalesce(r.gelistirici, false), z.zaman, (z.zaman at time zone 'Europe/Istanbul')::date
  from jsonb_to_recordset(p_olaylar) as r(
    cihaz_id uuid, oturum_id uuid, olay text, ozellikler jsonb, platform text, cihaz_tipi text, surum text, dil text,
    gelistirici boolean, zaman timestamptz
  )
  cross join lateral (select do_siralama_defteri.olcum_zaman(r.zaman) as zaman) as z;
$$;

-- Cihazda biriken olayları toplu ekler (1–50). Eklenen olay sayısını döndürür. Bir olay geçersizse bütün çağrı
-- reddedilir; istemci o partiyi atar (src/lib/olcum.ts).
create or replace function do_siralama_defteri.olaylari_ekle(p_olaylar jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_eklenen integer;
begin
  if jsonb_typeof(p_olaylar) is distinct from 'array' or jsonb_array_length(p_olaylar) not between 1 and 50 then
    raise exception 'Olaylar 1 ile 50 arasında bir dizi olmalı.';
  end if;

  if exists (
    select 1
    from (select g.cihaz_id, g.gun, count(*) as adet from do_siralama_defteri.olcum_girdi(p_olaylar) as g group by g.cihaz_id, g.gun) as yeni
    left join do_siralama_defteri.cihaz_gun as cg on cg.cihaz_id = yeni.cihaz_id and cg.gun = yeni.gun
    where coalesce(cg.olay_sayisi, 0) + yeni.adet > do_siralama_defteri.olcum_gunluk_sinir()
  ) then
    raise exception 'Günlük olay sınırı aşıldı.';
  end if;

  with eklenen as (
    insert into do_siralama_defteri.olaylar (cihaz_id, oturum_id, olay, ozellikler, platform, cihaz_tipi, surum, dil, gelistirici, zaman, gun)
    select g.cihaz_id, g.oturum_id, g.olay, g.ozellikler, g.platform, g.cihaz_tipi, g.surum, g.dil, g.gelistirici, g.zaman, g.gun
    from do_siralama_defteri.olcum_girdi(p_olaylar) as g
    returning cihaz_id, olay, platform, surum, gelistirici, gun
  ),
  cihaz as (
    insert into do_siralama_defteri.cihazlar (cihaz_id, ilk_gun, son_gun, ilk_platform, ilk_surum, gelistirici)
    select e.cihaz_id, min(e.gun), max(e.gun), min(e.platform), min(e.surum), bool_or(e.gelistirici)
    from eklenen as e
    group by e.cihaz_id
    on conflict (cihaz_id) do update set
      ilk_gun = least(do_siralama_defteri.cihazlar.ilk_gun, excluded.ilk_gun),
      son_gun = greatest(do_siralama_defteri.cihazlar.son_gun, excluded.son_gun),
      gelistirici = do_siralama_defteri.cihazlar.gelistirici or excluded.gelistirici
    returning 1
  ),
  gunler as (
    insert into do_siralama_defteri.cihaz_gun (cihaz_id, gun, platform, oturum_sayisi, olay_sayisi)
    select e.cihaz_id, e.gun, min(e.platform), count(*) filter (where e.olay = 'uygulama_acildi'), count(*)
    from eklenen as e
    group by e.cihaz_id, e.gun
    on conflict (cihaz_id, gun) do update set
      oturum_sayisi = do_siralama_defteri.cihaz_gun.oturum_sayisi + excluded.oturum_sayisi,
      olay_sayisi = do_siralama_defteri.cihaz_gun.olay_sayisi + excluded.olay_sayisi
    returning 1
  )
  select count(*) into v_eklenen from eklenen;

  return v_eklenen;
end;
$$;

-- Özette olayın hangi özelliğe göre ayrılacağı.
create or replace function do_siralama_defteri.olcum_ayrinti(p_olay text, p_ozellikler jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(case
    when p_olay in ('oyun_basladi', 'oyun_bitti') then concat_ws('/', p_ozellikler ->> 'mod', p_ozellikler ->> 'liste')
    when p_olay = 'madde_eklendi' then concat_ws('/', p_ozellikler ->> 'yol', p_ozellikler ->> 'durum')
    when p_olay in ('yer_bulundu', 'bekleyen_siralandi') then
      case when (p_ozellikler ->> 'elle')::boolean then 'elle' else 'soru' end
    when p_olay = 'liste_olusturuldu' then
      case when (p_ozellikler ->> 'sablon')::boolean then 'sablon' else 'bos' end
    when p_olay = 'paylasildi' then p_ozellikler ->> 'nereden'
    when p_olay = 'giris_yapildi' then p_ozellikler ->> 'yontem'
    when p_olay = 'uygulama_acildi' then p_ozellikler ->> 'giris'
  end, '');
$$;

-- Gece işi: son üç gün yeniden özetlenir (geç gelen, cihazda bekleyip ertesi gün gönderilen olaylar da girsin),
-- 90 günden eski ham olaylar silinir. pg_cron her gece 00:00 UTC'de (03:00 Türkiye) çalıştırır.
create or replace function do_siralama_defteri.olcum_gece()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_bugun date := (now() at time zone 'Europe/Istanbul')::date;
begin
  delete from do_siralama_defteri.olay_gunluk where gun between v_bugun - 3 and v_bugun - 1;

  insert into do_siralama_defteri.olay_gunluk (gun, olay, ayrinti, platform, surum, olay_sayisi, cihaz_sayisi, oturum_sayisi)
  select gun, olay, do_siralama_defteri.olcum_ayrinti(olay, ozellikler), platform, surum,
    count(*), count(distinct cihaz_id), count(distinct oturum_id)
  from do_siralama_defteri.olaylar
  where gun between v_bugun - 3 and v_bugun - 1 and not gelistirici
  group by 1, 2, 3, 4, 5;

  delete from do_siralama_defteri.olaylar where gun < v_bugun - 90;
end;
$$;

revoke all on function do_siralama_defteri.olcum_zaman(timestamptz) from public, anon, authenticated;
revoke all on function do_siralama_defteri.olcum_gunluk_sinir() from public, anon, authenticated;
revoke all on function do_siralama_defteri.olcum_girdi(jsonb) from public, anon, authenticated;
revoke all on function do_siralama_defteri.olcum_ayrinti(text, jsonb) from public, anon, authenticated;
revoke all on function do_siralama_defteri.olcum_gece() from public, anon, authenticated;
revoke all on function do_siralama_defteri.olaylari_ekle(jsonb) from public;
grant execute on function do_siralama_defteri.olaylari_ekle(jsonb) to anon, authenticated;

-- Gece işi yalnızca pg_cron açıksa kurulur (Dashboard → Database → Extensions → pg_cron). Aynı adla yeniden
-- çalıştırmak işi günceller.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('siralama-defteri-olcum-gece', '0 0 * * *', 'select do_siralama_defteri.olcum_gece()');
  end if;
end;
$$;

-- ── Sunucu tarafı ───────────────────────────────────────────────────────────────────────────

-- service_role RLS'ye takılmaz ama tablo yetkisine yine de ihtiyaç duyar (Dashboard, betikler).
grant all on all tables in schema do_siralama_defteri to service_role;
grant all on all sequences in schema do_siralama_defteri to service_role;
grant execute on all functions in schema do_siralama_defteri to service_role;

notify pgrst, 'reload schema';
