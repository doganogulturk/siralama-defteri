-- Ölçüm tablolarının ve fonksiyonlarının testleri (supabase/schema.sql → "Ölçüm", docs/olcum.md). rls.sql'den sonra
-- çalışıyor: test.esit ve test.hata oradan. İlk başarısız denetim hatayla duruyor.

\set ON_ERROR_STOP on
\set QUIET on

reset role;
select test.olarak(null);

/** Varsayılan bir olay; `alanlar` üstüne yazılır. */
create function test.olay(alanlar jsonb default '{}') returns jsonb
language sql as $$
  select jsonb_build_object(
    'cihaz_id', 'aaaaaaaa-0000-4000-8000-000000000001',
    'oturum_id', 'bbbbbbbb-0000-4000-8000-000000000001',
    'olay', 'madde_eklendi',
    'ozellikler', '{"yol": "akis", "durum": "sirali", "foto": true}'::jsonb,
    'platform', 'ios',
    'cihaz_tipi', 'telefon',
    'surum', '1.2',
    'dil', 'tr',
    'gelistirici', false,
    'zaman', now()
  ) || alanlar
$$;
grant execute on function test.olay(jsonb) to anon, authenticated;

-- ── Ekleme ──────────────────────────────────────────────────────────────────────
select test.esit(
  do_siralama_defteri.olaylari_ekle(jsonb_build_array(
    test.olay('{"olay": "uygulama_acildi", "ozellikler": {"giris": "hesap", "ilk_acilis": true}}'),
    test.olay(),
    test.olay('{"olay": "yer_bulundu", "ozellikler": {"soru": 3, "elle": false}}')
  )),
  3, 'üç olay eklendi');
select do_siralama_defteri.olaylari_ekle(jsonb_build_array(
  test.olay('{"olay": "uygulama_acildi", "oturum_id": "bbbbbbbb-0000-4000-8000-000000000002", "ozellikler": {"giris": "hesap"}}')));
select test.esit(
  (select row(ilk_platform, ilk_surum, gelistirici, ilk_gun = son_gun)::text from do_siralama_defteri.cihazlar
   where cihaz_id = 'aaaaaaaa-0000-4000-8000-000000000001'),
  row('ios', '1.2', false, true)::text, 'cihaz bir kez sayıldı');
select test.esit(
  (select row(oturum_sayisi, olay_sayisi)::text from do_siralama_defteri.cihaz_gun
   where cihaz_id = 'aaaaaaaa-0000-4000-8000-000000000001'),
  row(2, 4)::text, 'günde iki oturum (açılışlardan), dört olay');

-- ── Reddedilenler: bütün parti gider ─────────────────────────────────────────────
select test.hata($$select do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay(), test.olay('{"olay": "reklam_izlendi"}')))$$,
  'bilinmeyen olay', '23514');
select test.hata($$select do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay('{"platform": "windows"}')))$$,
  'bilinmeyen platform', '23514');
select test.hata($$select do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay(jsonb_build_object('ozellikler', jsonb_build_object('x', repeat('a', 2000))))))$$,
  '1 KB''tan büyük özellikler', '23514');
select test.hata($$select do_siralama_defteri.olaylari_ekle('[]')$$, 'boş dizi', 'P0001');
select test.hata($$select do_siralama_defteri.olaylari_ekle((select jsonb_agg(test.olay()) from generate_series(1, 51)))$$,
  '51 olay', 'P0001');
select test.esit((select count(*) from do_siralama_defteri.olaylar)::int, 4, 'reddedilen partilerden hiçbir şey yazılmadı');

-- ── Günlük sınır ─────────────────────────────────────────────────────────────────
insert into do_siralama_defteri.cihaz_gun (cihaz_id, gun, platform, olay_sayisi)
values ('aaaaaaaa-0000-4000-8000-000000000002', (now() at time zone 'Europe/Istanbul')::date, 'web', 999);
select test.hata($$select do_siralama_defteri.olaylari_ekle(jsonb_build_array(
    test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000002"}'),
    test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000002"}')))$$,
  'günlük 1000 olay sınırı aşılamıyor', 'P0001');
select test.esit(
  do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000002"}'))),
  1, 'sınıra kadar ekleniyor');

-- ── Zaman ────────────────────────────────────────────────────────────────────────
select do_siralama_defteri.olaylari_ekle(jsonb_build_array(
  test.olay(jsonb_build_object('cihaz_id', 'aaaaaaaa-0000-4000-8000-000000000003', 'zaman', now() - interval '1 day')),
  test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000003", "zaman": "2001-01-01T00:00:00Z"}')));
select test.esit(
  (select string_agg(((now() at time zone 'Europe/Istanbul')::date - gun)::text, ',' order by gun)
   from do_siralama_defteri.olaylar where cihaz_id = 'aaaaaaaa-0000-4000-8000-000000000003'),
  '1,0', 'dün bekleyen olay dünün gününe, saçma cihaz saati bugüne yazıldı');
select test.esit(
  (select son_gun - ilk_gun from do_siralama_defteri.cihazlar where cihaz_id = 'aaaaaaaa-0000-4000-8000-000000000003'),
  1, 'cihazın ilk ve son günü');

-- ── Erişim ───────────────────────────────────────────────────────────────────────
set role anon;
select test.hata('select * from do_siralama_defteri.olaylar', 'anonim olayları okuyamıyor', '42501');
select test.hata('select * from do_siralama_defteri.cihazlar', 'anonim cihazları okuyamıyor', '42501');
select test.hata('select do_siralama_defteri.olcum_gece()', 'anonim gece işini çalıştıramıyor', '42501');
select test.esit(
  do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000004"}'))),
  1, 'anonim olay ekleyebiliyor');
reset role;
select test.olarak('aaaaaaaa-0000-0000-0000-000000000001');
set role authenticated;
select test.hata('select * from do_siralama_defteri.olay_gunluk', 'giriş yapmış kişi özeti okuyamıyor', '42501');
select test.esit(
  do_siralama_defteri.olaylari_ekle(jsonb_build_array(test.olay('{"cihaz_id": "aaaaaaaa-0000-4000-8000-000000000004"}'))),
  1, 'giriş yapmış kişi olay ekleyebiliyor');
reset role;
select test.olarak(null);

-- ── Gece işi ─────────────────────────────────────────────────────────────────────
select do_siralama_defteri.olaylari_ekle(jsonb_build_array(
  test.olay(jsonb_build_object('cihaz_id', 'aaaaaaaa-0000-4000-8000-000000000005', 'zaman', now() - interval '1 day',
    'olay', 'paylasildi', 'ozellikler', '{"nereden": "liste", "yol": "menu"}'::jsonb)),
  test.olay(jsonb_build_object('cihaz_id', 'aaaaaaaa-0000-4000-8000-000000000005', 'zaman', now() - interval '1 day',
    'oturum_id', 'bbbbbbbb-0000-4000-8000-000000000009',
    'olay', 'paylasildi', 'ozellikler', '{"nereden": "liste", "yol": "kopya"}'::jsonb)),
  test.olay(jsonb_build_object('cihaz_id', 'aaaaaaaa-0000-4000-8000-000000000006', 'zaman', now() - interval '1 day',
    'olay', 'paylasildi', 'ozellikler', '{"nereden": "liste"}'::jsonb, 'gelistirici', true))));
insert into do_siralama_defteri.olaylar (cihaz_id, oturum_id, olay, platform, cihaz_tipi, surum, dil, zaman, gun)
values ('aaaaaaaa-0000-4000-8000-000000000005', 'bbbbbbbb-0000-4000-8000-000000000001', 'oyun_basladi', 'web',
  'masaustu', '1.2', 'tr', now(), (now() at time zone 'Europe/Istanbul')::date - 91);
select do_siralama_defteri.olcum_gece();
select do_siralama_defteri.olcum_gece();
select test.esit(
  (select string_agg(row(ayrinti, olay_sayisi, cihaz_sayisi, oturum_sayisi)::text, ';')
   from do_siralama_defteri.olay_gunluk where olay = 'paylasildi'),
  row('liste', 2, 1, 2)::text, 'gece özeti (iki kez çalışınca da aynı, geliştirici hariç)');
select test.esit(
  (select count(*) from do_siralama_defteri.olaylar where gun < (now() at time zone 'Europe/Istanbul')::date - 90)::int,
  0, '90 günden eski olaylar silindi');

-- ── Özetin ayrıntısı ─────────────────────────────────────────────────────────────
select test.esit(do_siralama_defteri.olcum_ayrinti('oyun_bitti', '{"mod": "kor", "liste": "turk-yemekleri", "kamera": true}'),
  'kor/turk-yemekleri', 'oyun: mod/liste');
select test.esit(do_siralama_defteri.olcum_ayrinti('madde_eklendi', '{"yol": "toplu", "durum": "bekleyen", "adet": 5}'),
  'toplu/bekleyen', 'madde: yol/durum');
select test.esit(do_siralama_defteri.olcum_ayrinti('yer_bulundu', '{"soru": 0, "elle": true}'), 'elle', 'yer: elle');
select test.esit(do_siralama_defteri.olcum_ayrinti('liste_olusturuldu', '{"sablon": false, "adet": 0}'), 'bos', 'liste: şablonsuz');
select test.esit(do_siralama_defteri.olcum_ayrinti('duzenleme_acildi', '{}'), '', 'ayrıntısız olay');

\echo 'Bütün ölçüm testleri geçti.'
