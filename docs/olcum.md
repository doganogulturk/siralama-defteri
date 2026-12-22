# Ölçüm (kullanım istatistikleri)

Durum: **şema canlıda, kod `defter-sadelestirme` dalında** (28 Kasım 2026). 1.2 ile çıkacak. Harita Avcısı'ndaki
ölçümün aynısı (orada `docs/OLCUM.md`). Ayrı bir pano yok; sayılara Supabase SQL Editor'den bakılır
(`supabase/olcum-analiz.sql`).

Sıralama Defteri'nin kaç cihazda, ne sıklıkla ve nasıl kullanıldığını uygulamanın içinden ölçer. Öncesinde yalnızca
web'de sayfa sayıları vardı (Vercel Web Analytics); uygulamada hiçbir ölçüm yoktu, kimin defteri gerçekten kullandığı,
yeni ekle akışının işleyip işlemediği ve arkadaş döngüsünün dönüp dönmediği görünmüyordu.

## Cevaplanan sorular

| Soru | Sorgu (`supabase/olcum-analiz.sql`) |
|---|---|
| Günlük etkin, yeni cihaz, oturum, cihaz başına oturum | 1 |
| Bugün / son 7 gün / son 30 gün kaç cihaz (DAU, WAU, MAU), platforma göre | 2 |
| Yeni gelen geri dönüyor mu? (1. gün, 2. hafta, 5. hafta; haftalık kohortlar) | 3 |
| Oturum kaç dakika; oturumda madde mi ekleniyor, oyun mu oynanıyor | 4 |
| Madde nasıl ekleniyor (akış, form, toplu, kıyas), sıralamaya mı bekleyenlere mi, fotoğraflı mı | 5 |
| "Hangisi?" yeri kaç soruda buluyor, ne kadarı elle yerleştiriliyor | 6 |
| Yeni gelen giriş yapıyor mu, liste açıyor mu, madde ekliyor mu, bir hafta sonra yine ekliyor mu | 7 |
| Hangi oyun ve liste oynanıyor, başlayan oyun ne kadar bitiyor, kamerayla mı | 8 |
| Arkadaş döngüsü: paylaşım → kör sıralatma → arkadaş oynar → kıyas / "Ben de sıralayayım" | 9 |
| Her özellik kaç kez, kaç cihazda | 10 |
| Oturumlar girişsiz mi, hesapla mı | 11 |
| Hangi sürümler kullanılıyor | 12 |
| 90 günden eski dönemlerin haftalık toplamları | 13 |
| Gece işi çalışıyor mu, tablolar ne kadar yer tutuyor | 14 |

## Kimlikler

| | Üretilme | Yaşam süresi | Saklandığı yer |
|---|---|---|---|
| `cihaz_id` | İlk açılışta, rastgele UUID | Uygulama silinene kadar aynı | Uygulamada `@capacitor/preferences` (iOS UserDefaults); web'de `localStorage` |
| `oturum_id` | Her oturum başında, rastgele UUID | Uygulama 30 dakikadan uzun arka planda kalırsa ya da kapatılırsa biter | Bellekte ve `sessionStorage`'da (web'de sayfa yenilenince oturum sürer) |

- Hesap kimliği olaylara **yazılmaz**, cihaz kimliği hesapla eşlenmez. Mağaza beyanı bu yüzden "kullanıcıya bağlı değil".
  Bunu değiştiren bir iş (ör. olaya `auth.uid()` eklemek) mağaza beyanlarını da değiştirir.
- Bilinen sınırlar: uygulamayı silip yeniden kuran yeni cihaz sayılır; iki cihazda kullanan iki cihaz sayılır; web'de
  Safari 7 gün ziyaret edilmeyen sitenin verisini siler (web'in uzun dönem geri dönüşü düşük görünür).
- Oturumun başı ve sonu `@capacitor/app` `appStateChange` (uygulama) ve `visibilitychange` / `pagehide` (web) ile
  izlenir (`src/components/Olcum.tsx`). Webde Capacitor modülleri yüklenmez (`MOBIL`).

Her olayda: `cihaz_id`, `oturum_id`, `olay`, `zaman` (cihaz saati), `platform` (`ios`/`android`/`web`), `cihaz_tipi`
(`telefon`/`tablet`/`masaustu`), `surum` (`lib/surumler.ts` → `GUNCEL_SURUM`), `dil` (`tr`, `en`, `de`, `es`, `fr`, `it`, `pt`, `ja`, `ko`), `gelistirici`.

## Olay sözlüğü (`src/lib/olcum-olaylar.ts`)

Liste ve madde adları, notlar, fotoğraflar, paylaşım kodları ve başka serbest metin **gönderilmez**. Oyunlardaki
`liste`, katalogdaki hazır listenin kodda sabit adıdır (ör. `turk-yemekleri`). Sunucu aynı olay listesini denetler;
`src/lib/olcum.test.ts` ikisinin aynı kaldığını denetler.

| Olay | Ne zaman | `ozellikler` | Kod yeri |
|---|---|---|---|
| `uygulama_acildi` | Her oturumun başında | `giris` (`girissiz`/`hesap`), `ilk_acilis` | `lib/olcum.ts` |
| `giris_yapildi` | Cihazda yeni bir hesapla oturum açılınca | `yontem` (`google`/`apple`/`diger`) | `lib/olcum.ts` (`onAuthStateChange`) |
| `liste_olusturuldu` | Yeni liste formu kaydedilince | `sablon`, `adet` (birlikte yazılan madde) | `ListeEkleModal.tsx` |
| `madde_eklendi` | Yeni madde kaydedilince | `yol` (`akis`/`form`/`toplu`/`kiyas`), `durum` (`sirali`/`bekleyen`/`asla`), `foto`; toplu ve kıyasta `adet` | `EkleAkisi.tsx`, `ItemForm.tsx`, `lib/toplu.ts`, `lib/kopya.ts` |
| `yer_bulundu` | Yeni madde "Hangisi?" ile yerleşince | `soru` (sorulan), `elle` ("Kendim yerleştireyim") | `EkleAkisi.tsx`, `ItemForm.tsx` |
| `bekleyen_siralandi` | Bekleyen bir madde sıralamaya alınınca | `soru`, `elle` | `EkleAkisi.tsx`, `ItemForm.tsx` |
| `duzenleme_acildi` | Düzenleme ekranı (`/liste/duzenle`) açılınca | — | `liste/duzenle/page.tsx` |
| `kademeler_acildi` | Listede kademeler açılınca | — | `lib/items.ts` (`kademeleriAc`) |
| `paylasildi` | Paylaşım menüsü ya da kopyalama başarılı olunca | `nereden` (`liste`/`story`/`kor_davet`/`kiyas`/`oyun`/`video`), `yol` (`menu`/`kopya`/`dosya`) | `PaylasMenusu`, `PaylasimBolumu`, `lib/kor-liste.ts`, `KiyasEkrani`, oyunlar, `KorKamera` |
| `kiyas_acildi` | Karşılaştırma ekranı açılınca | — | `KiyasEkrani.tsx` |
| `kopya_olusturuldu` | "Ben de sıralayayım" listeyi kopyalayınca | `adet` | `lib/kopya.ts` |
| `oyun_basladi` / `oyun_bitti` | Oyun başlayınca / oynanan oyun sonuca varınca | `mod` (`kor`/`tier`/`kor_tier`/`dogru_sira`/`sayilar`/`kor_liste`), `liste`, `kamera`, `arkadas`, `gunluk` | `hooks/useOyunOlcumu.ts` (beş oyun bileşeni) |

`kor_liste`: arkadaşın paylaşım bağlantısından birinin listesini kör sıralaması; `liste` gönderilmez.

## Veritabanı (`supabase/schema.sql` → "Ölçüm")

| Tablo | İçerik | Saklama |
|---|---|---|
| `olaylar` | Ham olaylar | 90 gün |
| `cihazlar` | Cihaz başına ilk / son gün, ilk platform ve sürüm, geliştirici mi | Kalıcı |
| `cihaz_gun` | Cihazın etkin olduğu her gün; oturum ve olay sayısı | Kalıcı |
| `olay_gunluk` | Gün × olay × ayrıntı × platform × sürüm: olay, cihaz, oturum sayısı (geliştirici hariç) | Kalıcı |

- **Yazma:** `olaylari_ekle(p_olaylar jsonb)` (`security definer`): 1–50 olaylık dizi; olay adı, platform, alanlar ve
  `ozellikler` boyutu (≤ 1 KB) denetlenir, cihaz başına günde en fazla 1000 olay. Aynı çağrıda `cihazlar` ve `cihaz_gun`
  güncellenir. Tarayıcı tablolara hiç erişemez, yalnızca bu fonksiyonu çağırır.
- **Gün:** cihaz saatinden Türkiye saatiyle; cihaz saati sunucudan 48 saatten fazla saparsa sunucu saati.
- **Gece işi:** `olcum_gece()` her gece 00:00 UTC'de (03:00 Türkiye) `pg_cron` ile (`siralama-defteri-olcum-gece`):
  son üç gün yeniden özetlenir (geç gelen olaylar da girsin), 90 günden eski ham olaylar silinir.
- **Testler:** `supabase/test/olcum.sql` (`npm run test:db`, RLS testlerinden sonra).
- Hacim tahmini: günde 100 etkin cihaz × ~30 olay ≈ 3000 satır/gün; 90 günde ≈ 270 bin satır, ~60–80 MB (ücretsiz
  planın 500 MB'ında rahat).

## İstemci (`src/lib/olcum.ts`)

- `kaydet(olay, ozellikler)`: oturumu tazeler (süresi dolmuşsa önce `uygulama_acildi`), olayı cihazdaki kuyruğa yazar.
  Kuyruk 10 olayda, 5 saniyede ya da uygulama arka plana geçince toplu gönderilir (50'lik partiler, en fazla 500
  bekleyen). Ağ hatasında ya da fonksiyon henüz kurulmamışsa kuyrukta kalır; sunucu reddederse (PostgreSQL hata kodu)
  parti atılır. Hiçbir zaman arayüzü bekletmez, hata fırlatmaz.
- **Kapatma:** Profil → Kullanım istatistikleri (Açık · Kapalı). Kapatınca kuyruk silinir, olay ne kuyruğa girer ne gider.
- **Geliştirici işareti** (özete ve sorgulara girmez): yerel geliştirmede her zaman; web'de bir kez `?gelistirici=1`
  (`=0` kaldırır); Hakkında'da sürüm satırına art arda yedi dokunuş (yeniden yedi dokunuş kaldırır). Ekran görüntüsü
  çekilen simülatörler ve kendi telefonun işaretlenmeli.

## Gizlilik ve mağaza

| Yer | Durum |
|---|---|
| `src/app/gizlilik`, `src/app/kvkk` (TR/EN) | Güncellendi ("Kullanım istatistikleri" bölümü, amaç, meşru menfaat, 90 gün, kapatma); `YASAL_TARIH` 28 Kasım 2026 — yayın günü değişirse tarih de değişir |
| `ios/App/App/PrivacyInfo.xcprivacy` | Yeni (öncesinde hiç yoktu): hesaba bağlı veriler (ad, e-posta, fotoğraflar, kullanıcı içeriği, kullanıcı kimliği; App Functionality) ve ölçüm (Ürün Etkileşimi, Cihaz Kimliği; bağlı değil, Analiz); UserDefaults gerekçesi CA92.1 (tema seçimi ve cihaz kimliği) |
| App Store Connect → App Privacy | Yayımlandı (29 Kasım 2026): Cihaz Kimliği ve Ürün Etkileşimi, bağlı değil, Analiz — [mağaza](magaza.md) → 1.2 güncellemesi |

## Yayına alma sırası

1. ~~Supabase (SiralamaDefteri projesi): `pg_cron` açıldı, tek seferlik geçiş SQL Editor'de çalıştırıldı, gece işi
   `siralama-defteri-olcum-gece` etkin (28 Kasım 2026); fonksiyonun API'den erişilebildiği ve tabloların okunamadığı
   veri yazmadan denetlendi. Geçiş dosyası silindi.~~ Gece işi pg_cron yokken kurulmaz; sonradan gerekirse
   `schema.sql`'deki "Ölçüm" bölümünün sonundaki `do $$ … $$` bloğu yeniden çalıştırılır.
2. Web: dal `main`'e alınınca Vercel yayına alır; veri web'den akmaya başlar, gizlilik sayfaları da yayında olur.
3. ~~App Store Connect'te App Privacy etiketi güncellenir.~~ Yayımlandı (29 Kasım 2026).
4. 1.2: sürüm numarası (Xcode `MARKETING_VERSION`, `lib/surumler.ts`), TestFlight, inceleme.
5. Bir iki gün sonra `olcum-analiz.sql` 14. sorguyla gece işinin çalıştığı kontrol edilir.
