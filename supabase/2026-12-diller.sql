-- 1.5'ten önce bir kez çalıştırılır (Supabase → SQL Editor), sonra bu dosya silinir.
-- Kullanım istatistikleri yalnızca 'tr' ve 'en' kabul ediyordu; yeni dillerdeki olaylar reddedilirdi.
-- Kayıtlı veriye dokunmuyor, yalnızca kabul edilen dilleri genişletiyor.
alter table do_siralama_defteri.olaylar
  drop constraint if exists olaylar_dil_check,
  add constraint olaylar_dil_check
    check (dil in ('tr', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'ko'));

-- Denetim: tek satır ve içinde dokuz dil görünmeli.
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'do_siralama_defteri.olaylar'::regclass and pg_get_constraintdef(oid) like '%dil%';
