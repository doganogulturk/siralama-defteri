-- Ölçüm sorguları (docs/olcum.md). Supabase Dashboard → SQL Editor'de istediğin sorguyu seçip çalıştır.
-- Hiçbiri veri değiştirmez. Geliştirici cihazları (Hakkında'da sürüme yedi dokunuş, ?gelistirici=1, yerel
-- geliştirme) her sorguda dışarıda bırakılır. Günler Türkiye saatiyle.
--
-- Kaynaklar:
--   olaylar      ham olaylar, son 90 gün                          (oturum, huni, ayrıntı)
--   cihaz_gun    cihazın etkin olduğu her gün, kalıcı              (DAU/WAU/MAU, geri dönüş)
--   cihazlar     her cihazın ilk / son günü, kalıcı                (yeni cihaz, kohort)
--   olay_gunluk  gece özeti, kalıcı (90 günden eski dönemler için)


-- 1. Son 30 gün: günlük etkin cihaz, yeni cihaz, oturum ------------------------------------------------------------
select
  cg.gun,
  count(*) as etkin_cihaz,
  count(*) filter (where c.ilk_gun = cg.gun) as yeni_cihaz,
  sum(cg.oturum_sayisi) as oturum,
  round(sum(cg.oturum_sayisi)::numeric / nullif(count(*), 0), 2) as cihaz_basi_oturum
from do_siralama_defteri.cihaz_gun cg
join do_siralama_defteri.cihazlar c using (cihaz_id)
where not c.gelistirici and cg.gun >= (now() at time zone 'Europe/Istanbul')::date - 30
group by cg.gun
order by cg.gun desc;


-- 2. Bugün, son 7 gün, son 30 gün: kaç cihaz (DAU / WAU / MAU) ve platform dağılımı ------------------------------
select
  cg.platform,
  count(distinct cg.cihaz_id) filter (where cg.gun = (now() at time zone 'Europe/Istanbul')::date) as bugun,
  count(distinct cg.cihaz_id) filter (where cg.gun > (now() at time zone 'Europe/Istanbul')::date - 7) as son_7_gun,
  count(distinct cg.cihaz_id) filter (where cg.gun > (now() at time zone 'Europe/Istanbul')::date - 30) as son_30_gun
from do_siralama_defteri.cihaz_gun cg
join do_siralama_defteri.cihazlar c using (cihaz_id)
where not c.gelistirici
group by rollup (cg.platform)
order by cg.platform nulls last;


-- 3. Geri dönüş: ilk gelişinden 1, 7 ve 30 gün sonra yeniden açan cihazların oranı (haftalık kohortlar) ------------
-- Henüz o güne ulaşmamış kohortta oran boş kalır.
with kohort as (
  select c.cihaz_id, c.ilk_gun, date_trunc('week', c.ilk_gun)::date as hafta
  from do_siralama_defteri.cihazlar c
  where not c.gelistirici
)
select
  k.hafta,
  count(*) as yeni_cihaz,
  round(100.0 * count(*) filter (where exists (select 1 from do_siralama_defteri.cihaz_gun g where g.cihaz_id = k.cihaz_id and g.gun = k.ilk_gun + 1))
    / nullif(count(*) filter (where k.ilk_gun + 1 < (now() at time zone 'Europe/Istanbul')::date), 0), 1) as gun_1_yuzde,
  round(100.0 * count(*) filter (where exists (select 1 from do_siralama_defteri.cihaz_gun g where g.cihaz_id = k.cihaz_id and g.gun between k.ilk_gun + 7 and k.ilk_gun + 13))
    / nullif(count(*) filter (where k.ilk_gun + 13 < (now() at time zone 'Europe/Istanbul')::date), 0), 1) as hafta_2_yuzde,
  round(100.0 * count(*) filter (where exists (select 1 from do_siralama_defteri.cihaz_gun g where g.cihaz_id = k.cihaz_id and g.gun between k.ilk_gun + 28 and k.ilk_gun + 34))
    / nullif(count(*) filter (where k.ilk_gun + 34 < (now() at time zone 'Europe/Istanbul')::date), 0), 1) as hafta_5_yuzde
from kohort k
group by k.hafta
order by k.hafta desc;


-- 4. Oturum: kaç dakika, oturumda defter mi oyun mu (son 30 gün) ------------------------------------------------
-- Süre: oturumun ilk ve son olayı arası (tek olaylı oturum 0 dakika).
with oturum as (
  select
    oturum_id,
    min(platform) as platform,
    extract(epoch from max(zaman) - min(zaman)) / 60 as dakika,
    count(*) filter (where olay = 'madde_eklendi') as madde,
    count(*) filter (where olay = 'oyun_bitti') as oyun
  from do_siralama_defteri.olaylar
  where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30
  group by oturum_id
)
select
  platform,
  count(*) as oturum,
  round(avg(dakika)::numeric, 1) as ort_dakika,
  round((percentile_cont(0.5) within group (order by dakika))::numeric, 1) as medyan_dakika,
  round(100.0 * count(*) filter (where madde > 0) / count(*), 1) as madde_eklenen_yuzde,
  round(100.0 * count(*) filter (where oyun > 0) / count(*), 1) as oyun_biten_yuzde,
  round(100.0 * count(*) filter (where madde = 0 and oyun = 0) / count(*), 1) as ikisi_de_yok_yuzde
from oturum
group by rollup (platform)
order by platform nulls last;


-- 5. Defter: madde nasıl ekleniyor (son 30 gün) ------------------------------------------------------------------
-- yol: akis (yeni ekle akışı), form (düzenleme ekranındaki form), toplu, kiyas ("Bekleyenlerime ekle").
-- durum: sirali, bekleyen, asla. adet: toplu eklemede madde sayısı.
select
  ozellikler ->> 'yol' as yol,
  ozellikler ->> 'durum' as durum,
  count(*) as olay,
  sum(coalesce((ozellikler ->> 'adet')::int, 1)) as madde,
  round(100.0 * count(*) filter (where (ozellikler ->> 'foto')::boolean) / count(*), 1) as fotolu_yuzde,
  count(distinct cihaz_id) as cihaz
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30 and olay = 'madde_eklendi'
group by 1, 2
order by olay desc;


-- 6. "Hangisi?" soruları: yer kaç soruda bulunuyor, ne kadarı elle yerleştiriliyor (son 30 gün) -------------------
select
  olay,
  count(*) as adet,
  round(avg((ozellikler ->> 'soru')::int)::numeric, 2) as ort_soru,
  max((ozellikler ->> 'soru')::int) as en_cok_soru,
  round(100.0 * count(*) filter (where (ozellikler ->> 'elle')::boolean) / count(*), 1) as elle_yuzde
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30
  and olay in ('yer_bulundu', 'bekleyen_siralandi')
group by 1;


-- 7. Yeni gelenin defteri: ilk günündeki cihazlardan kaçı liste açtı, madde ekledi, ertesi hafta yeniden ekledi -------
with yeni as (
  select c.cihaz_id, c.ilk_gun
  from do_siralama_defteri.cihazlar c
  where not c.gelistirici and c.ilk_gun >= (now() at time zone 'Europe/Istanbul')::date - 60
)
select
  date_trunc('week', y.ilk_gun)::date as hafta,
  count(*) as yeni_cihaz,
  count(*) filter (where exists (select 1 from do_siralama_defteri.olaylar o where o.cihaz_id = y.cihaz_id and o.olay = 'giris_yapildi')) as giris_yapan,
  count(*) filter (where exists (select 1 from do_siralama_defteri.olaylar o where o.cihaz_id = y.cihaz_id and o.olay = 'liste_olusturuldu')) as liste_acan,
  count(*) filter (where exists (select 1 from do_siralama_defteri.olaylar o where o.cihaz_id = y.cihaz_id and o.olay = 'madde_eklendi')) as madde_ekleyen,
  count(*) filter (where exists (select 1 from do_siralama_defteri.olaylar o where o.cihaz_id = y.cihaz_id and o.olay = 'madde_eklendi' and o.gun >= y.ilk_gun + 7)) as sonra_da_ekleyen
from yeni y
group by 1
order by 1 desc;


-- 8. Oyunlar: hangi mod ve liste oynanıyor, başlayan oyun ne kadar bitiyor (son 30 gün) ---------------------------
select
  ozellikler ->> 'mod' as mod,
  ozellikler ->> 'liste' as liste,
  count(*) filter (where olay = 'oyun_basladi') as basladi,
  count(*) filter (where olay = 'oyun_bitti') as bitti,
  round(100.0 * count(*) filter (where olay = 'oyun_bitti') / nullif(count(*) filter (where olay = 'oyun_basladi'), 0), 1) as bitirme_yuzde,
  count(*) filter (where olay = 'oyun_basladi' and (ozellikler ->> 'kamera')::boolean) as kamerali,
  count(*) filter (where olay = 'oyun_basladi' and (ozellikler ->> 'arkadas')::boolean) as arkadas_baglantisi,
  count(distinct cihaz_id) as cihaz
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30 and olay in ('oyun_basladi', 'oyun_bitti')
group by 1, 2
order by basladi desc;


-- 9. Arkadaş döngüsü: sırala → paylaş / kör sıralat → arkadaş oynar → kıyaslar (son 30 gün) ------------------------
select
  count(*) filter (where olay = 'paylasildi' and ozellikler ->> 'nereden' in ('liste', 'story')) as liste_paylasimi,
  count(*) filter (where olay = 'paylasildi' and ozellikler ->> 'nereden' = 'kor_davet') as kor_davet,
  count(*) filter (where olay = 'oyun_bitti' and ozellikler ->> 'mod' = 'kor_liste') as arkadas_kor_siraladi,
  count(*) filter (where olay = 'kiyas_acildi') as kiyas_acildi,
  count(*) filter (where olay = 'kopya_olusturuldu') as ben_de_siraladim,
  count(*) filter (where olay = 'paylasildi' and ozellikler ->> 'nereden' = 'kiyas') as kiyas_paylasildi
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30;


-- 10. Özellik kullanımı: her olay kaç kez, kaç cihazda (son 30 gün) ----------------------------------------------
select
  olay,
  do_siralama_defteri.olcum_ayrinti(olay, ozellikler) as ayrinti,
  count(*) as adet,
  count(distinct cihaz_id) as cihaz,
  count(distinct oturum_id) as oturum
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30
group by 1, 2
order by 1, 3 desc;


-- 11. Giriş durumu: oturumlar girişsiz mi, hesapla mı açılıyor (son 30 gün) --------------------------------------
select
  ozellikler ->> 'giris' as giris,
  platform,
  count(*) as oturum,
  count(distinct cihaz_id) as cihaz,
  round(100.0 * count(*) / sum(count(*)) over (), 1) as oturum_yuzde
from do_siralama_defteri.olaylar
where not gelistirici and gun >= (now() at time zone 'Europe/Istanbul')::date - 30 and olay = 'uygulama_acildi'
group by 1, 2
order by 3 desc;


-- 12. Sürüm dağılımı: son 7 günde hangi sürümle açılıyor --------------------------------------------------------
select platform, surum, count(distinct cihaz_id) as cihaz
from do_siralama_defteri.olaylar
where not gelistirici and gun > (now() at time zone 'Europe/Istanbul')::date - 7
group by 1, 2
order by 1, 3 desc;


-- 13. Uzun dönem (90 günden eskisi dahil): haftalık toplamlar gece özetinden --------------------------------------
-- Not: cihaz_sayisi günlük sayıların toplamıdır, haftalık tekil cihaz değildir (o, 1. ve 2. sorgudadır).
select
  date_trunc('week', gun)::date as hafta,
  sum(olay_sayisi) filter (where olay = 'uygulama_acildi') as oturum,
  sum(olay_sayisi) filter (where olay = 'liste_olusturuldu') as yeni_liste,
  sum(olay_sayisi) filter (where olay = 'madde_eklendi') as madde_ekleme,
  sum(olay_sayisi) filter (where olay = 'oyun_bitti') as biten_oyun,
  sum(olay_sayisi) filter (where olay = 'paylasildi') as paylasim
from do_siralama_defteri.olay_gunluk
group by 1
order by 1 desc;


-- 14. Sağlık: gece işi çalışıyor mu, tablolar ne kadar yer tutuyor ------------------------------------------------
select jobname, schedule, active from cron.job where jobname = 'siralama-defteri-olcum-gece';
select status, start_time, return_message from cron.job_run_details
where jobid = (select jobid from cron.job where jobname = 'siralama-defteri-olcum-gece')
order by start_time desc limit 5;
select relname as tablo, pg_size_pretty(pg_total_relation_size(c.oid)) as boyut, c.reltuples::bigint as yaklasik_satir
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'do_siralama_defteri' and relname in ('olaylar', 'cihazlar', 'cihaz_gun', 'olay_gunluk');
