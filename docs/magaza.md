# App Store sayfası

App Store Connect'e girilen metinler ve ayarlar; mağaza sayfası değişince burası da güncellenir.
Uygulama: Sıralama Defteri, Apple ID `6832872445`, bundle `com.siralamadefteri.app`, SKU `siralama-defteri-ios`.
Ana dil Türkçe, ikinci dil İngilizce (U.S.). Sınırlar Apple'ın: ad ve alt başlık 30, tanıtım metni 170,
anahtar kelimeler 100 (virgülle, boşluksuz), açıklama 4000 karakter.

## Türkçe

**Ad:** Sıralama Defteri

**Alt başlık:** Sırala, oyna, karşılaştır

**Tanıtım metni:**
Her gün yeni bir sıralama oyunu. Zevkine göre kör sırala, kademelere koy, doğrusunu bul; kendi listelerini kur ve arkadaşınla karşılaştır.

**Anahtar kelimeler:**
tier list,sıralama,liste,kör sıralama,oyun,günlük,favori,yemek,karşılaştır,kademe,bilgi,sayı

**Açıklama:**

Neyi seviyorsan, sırala.

Sıralama Defteri hem kendi listelerini tuttuğun bir defter hem de her gün yeni bir sıralama oyunu.

KENDİ DEFTERİN
• Kahveden döner'e, meyveden gezdiğin şehirlere: istediğin şeyin listesini kur.
• Denediklerini fotoğraflarıyla sırala, sürükleyerek yerini değiştir; yeni şampiyon tacını takar.
• Beğenmediklerin "Bir daha asla" çizgisinin altında, denemediklerin ayrı bir sekmede.
• İstersen listeni S'den D'ye kademelere böl, kategorilere ayır.

HER GÜN YENİ BİR OYUN
• Günün Sayıları: on sayı birer birer gelir, sıradakini bilmeden yerine koy.
• Günün Doğru Sırası: gezegenler, ülkeler, dağlar… doğru sırayı bul.
• Günün İşlemleri: dört işlem, sonuca göre diz.
• Herkes aynı oyunu oynar; tam yerine koyduğun her kayıt 10 puan.

ZEVKİNE GÖRE OYNA
• Kör Sıralama: kayıtlar birer birer gelir, koyduğun yer bir daha değişmez.
• Tier ve Kör Tier: çorbalardan şehirlere onlarca listeyi kademelere yerleştir.
• Kamerayla oyna: kayıtlar başının üstünde belirsin, sesli videonu kaydet. Video yalnızca cihazında kalır.

ARKADAŞINLA
• Listeni ya da oyun sonucunu bir bağlantıyla gönder; o da sıralasın.
• Zevkleriniz yüzde kaç uyuşuyor, birlikte görün.

Oyunlar giriş istemez. Kendi defterini kurmak için Apple ya da Google ile giriş yapman yeterli. Hesabını ve bütün verilerini uygulamanın içinden istediğin an silebilirsin.

## English

**Name:** Sıralama Defteri

**Subtitle:** Rank it, play it, compare it

**Promotional text:**
A new ranking game every day. Rank blind by taste, sort into tiers, find the right order; build your own lists and compare with friends.

**Keywords:**
tier list,ranking,rank,list,blind ranking,game,daily,favorites,food,compare,tiers,trivia,numbers

**Description:**

Whatever you love, rank it.

Sıralama Defteri is both a notebook for your own rankings and a new ranking game every day.

YOUR OWN NOTEBOOK
• From coffee to döner, fruit to cities you've visited: make a list of anything.
• Rank what you've tried with photos and drag to reorder; the new champion takes the crown.
• What you didn't like sits below the "Never again" line; what you haven't tried waits in its own tab.
• Split any list into S to D tiers and categories.

A NEW GAME EVERY DAY
• Today's Numbers: ten numbers arrive one by one; place each without knowing what comes next.
• Today's True Order: planets, countries, mountains… find the right order.
• Today's Arithmetic: four operations, sorted by result.
• Everyone plays the same game; each entry in exactly the right spot scores 10.

PLAY BY TASTE
• Blind Ranking: entries arrive one by one, and once placed they stay put.
• Tier and Blind Tiers: sort dozens of lists, from soups to cities, into tiers.
• Play with the camera: entries appear above your head while you record a video with sound. The video stays on your device.

WITH FRIENDS
• Send your list or game result as a link and let them rank it too.
• See together how far your tastes match.

Games need no sign-in. To build your own notebook, sign in with Apple or Google. You can delete your account and all your data from inside the app at any time.

## 1.4 güncellemesi *(14 Aralık 2026'da incelemeye gönderildi)*

Hazır listeler, liste içinden kör sıralatma, dikey kamera, yeni simgeler ve sakin düğmeler. Ekran görüntüleri yenilendi: Hedef'in mağaza görsellerinin dilinde (başlıklı, çerçeveli; `scripts/magaza/`), Türkçe ve İngilizce, yalnızca iPhone (iPad görselleri eski tasarımda kaldı, sahibinin kararı).

Görseller nasıl üretildi: iPhone 18 Pro simülatöründe (6,3", 1206×2622) durum çubuğu 9:41'e sabitlenerek (`xcrun simctl status_bar … override --time 9:41 --batteryState discharging --batteryLevel 100`) sahibinin hesabıyla çekildi; profil fotoğrafı çekim derlemesinde gizlendi (avatar baş harf). İngilizce ekranlar için hesaba geçici dört liste eklendi (Movies, Cities I've Visited, Coffee, Desserts; fotoğrafsız), çekimden sonra silindi. Ham ekranlar `build/magaza/ham/<dil>/`, slaytlar `python3 scripts/magaza/ciz.py` ile `build/magaza/slayt/<dil>/` (başlıklar `scripts/magaza/metinler.py`; Chrome ve Pillow ister). Sıra: ana ekran, liste podyumu, "Hangisi daha iyi?", Oyna, Kör Sıralama, Tier, Doğru Sıra.

**Bu sürümdeki yenilikler:**
```
• Yeni başlayanlara hazır listeler: içeceklerden filmlere 21 liste, bir dokunuşla kur.
• Listeni arkadaşına kör sıralatmak tek dokunuş: liste içinden "Paylaş" → "Kör sıralat".
• Kamerayla oyna: görüntü artık dikey ve daha geniş açılı.
• Yeni simgeler; listelerin ilk üçten sonrası tek kartta, daha sakin düğmeler.
• Küçük düzeltmeler.
```

**What's New:**
```
• Ready-made lists for newcomers: 21 lists from drinks to movies, one tap to start.
• Let a friend rank your list blind in one tap: "Share" → "Blind-rank challenge" right from the list.
• Play with the camera: the picture is now upright and wider.
• New icons; everything after the top three in one card, calmer buttons.
• Small fixes.
```

## 1.3 güncellemesi *(yayında, Aralık 2026)*

Porselen tasarımı: bütün ekranlar aynı kartlarda. Açıklama, anahtar kelimeler, ekran görüntüleri ve App Privacy 1.2'deki gibi. 1.3 (1) derlemesi 7 Aralık 2026'da TestFlight'a yüklendi ve incelemeye gönderildi; onaylanınca kendiliğinden yayınlanacak. İnceleme notunun sonuna 1.3'ün yalnızca görsel yenileme olduğu eklendi.

**Bu sürümdeki yenilikler:**
```
• Yepyeni görünüm: listeler, formlar, ayarlar ve oyunlar aynı sade kartlarla.
• Ana ekranda her listenin ilk üçü; artıya dokun, doğrudan o listeye ekle.
• Günün oyunları listelerinin hemen üstünde.
• Düzenleme ekranı daha okunaklı, uzun adlar sığıyor.
• Küçük düzeltmeler.
```

**What's New:**
```
• A brand new look: lists, forms, settings and games share the same clean cards.
• The top three of every list on the home screen; tap plus to add right to it.
• Today's games sit just above your lists.
• The edit screen is easier to read, and long names fit.
• Small fixes.
```

## 1.2 güncellemesi *(yayında, 29 Kasım 2026)*

Yeni defter tasarımı (liste görünümü, ekle/düello akışı, Defterim rafı, ortak "Ekle", "Son eklenen") ve anonim kullanım
istatistikleri ([ölçüm](olcum.md)). Arkadaşlar bölümü bu sürümde yok (28 Kasım 2026 kararı). Ekran görüntüleri 1.1'inkiler kalıyor (sahibinin kararı, 29 Kasım 2026); eski liste ekranını gösteriyorlar, sonraki bir sürümde yenilenebilir.

**Metinler defter önde** *(29 Kasım 2026'da App Store Connect'e girildi: 1.2 sürümü açıldı, Türkçe, İngilizce U.S. ve U.K. tanıtım metni, açıklama, yenilikler ve anahtar kelimeler sürüm sayfasında; alt başlıklar App Information'da, ikisi de kaydedildi; incelemeye gönderilmedi)*. Ürün kararıyla aynı
([kararlar](kararlar.md): defter ana odak): açıklama defterle açılıyor, arkadaş ikinci, oyunlar üçüncü; terimler
uygulamadakiyle aynı (madde, Bekleyenler / Later, "Hangisi daha iyi?" / "Which is better?"). Alt başlık ve anahtar
kelimeler yalnızca yeni sürümle değişebilir; tanıtım metni her an. İngilizce (U.K.) metinler U.S. ile aynı.
Girilince yukarıdaki Türkçe ve English bölümleri bunlarla değiştirilir.

| Alan | Türkçe | English |
|---|---|---|
| Alt başlık | Sırala, karşılaştır, oyna | Rank it, compare it, play it |
| Anahtar kelimeler | `tier list,sıralama,liste,defter,favori,yemek,karşılaştır,kademe,kör sıralama,oyun,günlük,puan` | `tier list,ranking,rank,list,notebook,favorites,food,compare,tiers,blind ranking,game,daily,trivia` |

**Tanıtım metni:** Sevdiğin her şeyin defteri: ekle, "Hangisi daha iyi?" sorularıyla yerini bul, arkadaşınla karşılaştır. Her gün de yeni bir sıralama oyunu.

**Promotional text:** A notebook for everything you love: add it, find its place with "Which is better?", compare with friends. Plus a new ranking game every day.

**Açıklama:**

Neyi seviyorsan, sırala.

Sıralama Defteri, denediğin her şeyin sırasını tuttuğun bir defter: kahveler, dönerler, tatlılar, gezdiğin şehirler… Ne istersen.

KENDİ DEFTERİN
• İstediğin şeyin listesini kur; bir ad yeter.
• Yeni bir şey mi denedin? Fotoğrafını çek, adını yaz; "Hangisi daha iyi?" sorularıyla yerini birkaç dokunuşta bul.
• Listen podyumla açılır: ilk üç öne çıkar, yeni şampiyon tacını takar.
• Denemediklerini Bekleyenler'e bırak, denediğinde sırala. Beğenmediklerin "Bir daha asla" çizgisinin altında.
• İstersen S'den D'ye kademelere ve kategorilere ayır, sürükleyerek düzenle.

ARKADAŞINLA
• Listeni bir bağlantıyla gönder; arkadaşın da kendi sıralamasını yapsın.
• Zevkleriniz yüzde kaç uyuşuyor, en çok nerede ayrılıyorsunuz, birlikte görün.
• Listeni arkadaşına kör sıralat: maddeler birer birer gelir, senin sırana ne kadar yaklaşacak?

HER GÜN BİR OYUN
• Günün Sayıları, Günün Doğru Sırası, Günün İşlemleri: herkes aynı oyunu oynar.
• Kör Sıralama, Tier ve Kör Tier: çorbalardan şehirlere onlarca hazır liste.
• Kamerayla oyna: maddeler başının üstünde belirsin, sesli videonu kaydet. Video yalnızca cihazında kalır.

Oyunlar giriş istemez. Kendi defterini kurmak için Apple ya da Google ile giriş yapman yeterli. Hesabını ve bütün verilerini uygulamanın içinden istediğin an silebilirsin.

**Description:**

Whatever you love, rank it.

Sıralama Defteri is a notebook for ranking everything you try: coffees, döners, desserts, cities you've visited… Anything you like.

YOUR OWN NOTEBOOK
• Start a list of anything; a name is all it takes.
• Tried something new? Snap a photo, type its name, and find its place in a few taps with "Which is better?".
• Your list opens with a podium: the top three up front, and a new champion takes the crown.
• Save what you haven't tried to Later and rank it once you do. What you didn't like sits below the "Never again" line.
• Split any list into S to D tiers and categories, and drag to rearrange.

WITH FRIENDS
• Send your list as a link and let your friend make their own ranking.
• See together how far your tastes match and where you differ most.
• Let a friend rank your list blind: items arrive one by one. How close will they get to your order?

A GAME EVERY DAY
• Today's Numbers, Today's True Order, Today's Arithmetic: everyone plays the same game.
• Blind Ranking, Tier and Blind Tiers: dozens of ready-made lists, from soups to cities.
• Play with the camera: items appear above your head while you record a video with sound. The video stays on your device.

Games need no sign-in. To build your own notebook, sign in with Apple or Google. You can delete your account and all your data from inside the app at any time.

**Bu sürümdeki yenilikler:**
```
• Yeni defter: listen podyumla açılıyor, ilk üç öne çıkıyor.
• Yeni ekleme: fotoğrafını çek, adını yaz; "Hangisi daha iyi?" sorularıyla yerini bul.
• Alt menüde "Ekle": listeni seç, hemen ekle.
• Ana ekranda Defterim rafı ve son eklediğin madde.
• Bekleyenler: denemediklerini sonraya bırak, denediğinde sırala.
• Kullanım istatistikleri: anonim, hesabına bağlanmaz; Profil'den kapatabilirsin.
```

**What's New:**
```
• A new notebook: your list opens with a podium, the top three up front.
• A new way to add: snap a photo, type a name, find its place with "Which is better?".
• "Add" in the bottom menu: pick a list and start right away.
• Your notebook shelf and your latest item on the home screen.
• Later: save what you haven't tried, rank it once you do.
• Usage statistics: anonymous, never linked to your account; turn them off in Profile.
```

**App Privacy formu** *(yayımlandı, 29 Kasım 2026: "Data Not Linked to You" altında Identifiers ve Usage Data)*. Etiket sürümden bağımsızdır ve hemen yayına girer.
Uygulamadaki gizlilik bildirimiyle (`ios/App/App/PrivacyInfo.xcprivacy`) aynı olmalı. "İzleme için veri toplanıyor mu?"
→ **Hayır**. Mevcut beyana **iki satır eklenir**, ötekiler aynı kalır:

| Grup | Veri türü | Ne | Kullanıcıya bağlı | Amaç |
|---|---|---|---|---|
| Kullanım Verileri | Ürün Etkileşimi | Kullanım istatistikleri: açılış, liste ve madde ekleme, paylaşım, oyun olayları | **Hayır** | Analiz |
| Tanımlayıcılar | Cihaz Kimliği | Kullanım istatistiklerinin rastgele cihaz kimliği (reklam kimliği değil) | **Hayır** | Analiz |

"Bağlı değil" doğru, çünkü olaylara hesap kimliği yazılmaz ve cihaz kimliği hesapla eşlenmez; bunu değiştiren bir iş
yapılırsa etiket de "bağlı" olur. Seçilmeyecekler: Konum, Tanılama (çökme raporlama yok), Reklam Verileri.

**İnceleme notunda 1.2 için değişenler** *(29 Kasım 2026'da App Store Connect'e kaydedildi; notun gerisi 1.1'deki gibi, 3747 karakter)*:
- İlk paragrafın sonuna: `1.2 redesigns the list screen and the add flow (see "Own lists" below) and adds anonymous usage statistics (see section 3); sign-in, sharing, Report/Block and account deletion work as before.`
- "Own lists" adımları: `Then "Yeni liste" (New list) > "Ekle" (Add) in the bottom menu > photo and name > "Sırala" (Rank) > answer "Hangisi daha iyi?" (Which is better?) to place the item; "Sonraya bırak" (Later) saves it without ranking. The pencil icon opens edit mode: drag to reorder, "Tier" splits the list into S–D tiers.`
- 3) External services, eski "no analytics or tracking in the app" cümlesinin yerine: `Usage statistics (new in 1.2): anonymous in-app events (e.g. app opened, item added, game finished) are stored in our own Supabase database with a random device ID; they are not linked to the account or identity, not shared with third parties and not used for tracking. Users can turn them off on the Profile page ("Kullanım istatistikleri"). The App Privacy label lists Product Interaction and Device ID as Analytics, not linked. No payments, no ads, no third-party analytics or tracking, no AI services.`

**Gönderim durumu:** 1.2 (1) derlemesi bağlandı, **29 Kasım 2026'da incelemeye gönderildi** ("Add for Review" → Continue → "Submit for Review"; durum "Waiting for Review"). Yayın: onaylanınca kendiliğinden ("Automatically release this version"). Sahibi göndermeden önce iPhone'da TestFlight denemesi yapmadı.

## 1.1 güncellemesi

1.0 (2) incelemedeyken (Kasım 2026) hazırlandı. **16 Kasım 2026'da gönderildi:** 1.1 sürümü açıldı, derleme 1.1 (2) bağlandı, aşağıdaki yenilikler metni Türkçe, İngilizce (U.S.) ve İngilizce (U.K.) girildi, inceleme notu güncellendi (ilk satırı: ekran kaydı 1.0 gönderiminde, 1.1'de "Hesabım" Profil sayfası oldu; ek 1.1'e taşınmadı). Yayın: "Automatically release this version" (1.0'dan kalan ayar). **Aynı gün onaylandı ve yayınlandı** (App Store'daki sürüm tarihi 16 Kasım 2026; 28 Kasım'da denetlendi). Xcode'da `MARKETING_VERSION` 1.1 (Hakkında'daki sürümle aynı, `src/lib/surumler.ts`); yapı numarasını Xcode yüklerken veriyor. App Store Connect'te 1.1 sürüm sayfası ancak 1.0 onaylanınca (ya da reddedilince) açılabiliyor; derleme TestFlight'a önceden yüklenebilir.

**Bu sürümdeki yenilikler (Türkçe):**
```
• Yeni açılış ekranı: simgenin çubukları kendini sıralıyor.
• Profil sayfası: profil fotoğrafına dokun; dil, tema ve çıkış burada.
• Tema seçimi: Sistem, Açık ya da Koyu.
• Hakkında: uygulamayı kimin geliştirdiği ve sürüm geçmişi.
```

**What's New (English):**
```
• New launch screen: the bars of the icon sort themselves.
• Profile page: tap your profile picture; language, theme and sign out live here.
• Theme choice: System, Light or Dark.
• About: who builds the app and the version history.
```

**İnceleme notunda değişenler** (ikinci gönderimdeki metnin 2. bölümü; gerisi aynı):
```
- Account deletion: tap the profile picture > "Profil" (Profile) page > "Hesap silme" (Account deletion) > "Hesabımı sil" (Delete my account), type the confirmation word. All data is deleted and the Sign in with Apple token is revoked.
- The app is bilingual; the language switch (Türkçe/English) is on the Profile page (and on the Play screen and legal pages when signed out). The theme (System/Light/Dark) is also chosen on the Profile page.
```
Ekran kaydı 1.0'ınki: hesap silme adımı artık "Hesabım" penceresi değil Profil sayfası. Apple yeniden kayıt isterse Profil üzerinden çekilmeli. Ekran görüntülerinde Hesabım penceresi yok, değişmeleri gerekmiyor.

## Ayarlar

| Alan | Değer |
|---|---|
| Kategori | Birincil: Eğlence (Entertainment); ikincil: Oyunlar → Bilgi Yarışması (Trivia) |
| Fiyat | Ücretsiz, uygulama içi satın alma yok |
| Gizlilik politikası | https://siralama-defteri.vercel.app/gizlilik |
| Destek adresi | https://siralama-defteri.vercel.app/hesap-silme (iletişim ve hesap silme bilgisi) |
| Telif | 2026 Doğan Oğultürk |
| Ekran görüntüleri | 1.4'ten beri başlıklı slaytlar: `build/magaza/slayt/tr` ve `build/magaza/slayt/en` (6,3", 1206×2622), `python3 scripts/magaza/ciz.py` ile; nasıl çekildiği 1.4 güncellemesinde. iPad için hâlâ eski `build/magaza/ipad` (13", 2064×2752). `build/` depoda değil. |

**Gizlilik etiketi (App Privacy):** izleme (tracking) yok. Toplanan veriler kullanıcının kimliğine bağlı, yalnızca uygulamanın çalışması için (App Functionality):
- İletişim bilgisi: ad, e-posta adresi (Google / Apple girişinden)
- Kullanıcı içeriği: fotoğraflar (kayıtlara eklenen), diğer kullanıcı içeriği (listeler, sıralamalar, bildirimler)
- Tanımlayıcılar: kullanıcı kimliği (hesap)
Uygulamada analitik yok (`Analitik` yalnızca web sitesinde). **1.2 ile değişiyor:** kullanım istatistikleri; aşağıda 1.2 güncellemesi → App Privacy formu.

**Yaş derecelendirmesi:** 4+ (hesaplanan). Kullanıcıların oluşturduğu içerik: evet (paylaşılan listeler; bildir ve engelle uygulamada); ebeveyn kontrolü, yaş doğrulama, serbest web, sosyal medya, mesajlaşma, reklam: hayır; olgun tema, tıbbi, cinsellik, şiddet, şans oyunu soruları: yok. Kullanım koşullarında yaş sınırı yok; konursa derecelendirme ona göre yükseltilmeli.

**App Store Connect'te girilenler (10 Kasım 2026):** Türkçe, İngilizce (U.S.) ve İngilizce (U.K.) metinler; kategori Eğlence + Oyunlar/Bilgi Yarışması; ücretsiz, 175 ülke; gizlilik etiketi yayımlandı; yaş derecelendirmesi; sürüme 2. derleme bağlı; incelemede "giriş gerekli" kapalı.

**İnceleme notu (ikinci gönderim, 11 Kasım 2026):** ilk gönderime Apple "Guideline 2.1 – Information Needed" yanıtı verdi: gerçek cihazdan ekran kaydı ve amaç, kurulum, dış servisler, bölge farkı, düzenlenmiş içerik açıklaması istedi. Notes alanına girilen metin (İngilizce; ekran kaydı Attachment olarak yüklendi):

```
Screen recording: attached (Attachment field). Recorded on iPhone, latest iOS, starting from app launch: intro, games without sign-in, Sign in with Apple, creating and ranking a list, sharing it, the shared page with Report and Block, and account deletion.

1) PURPOSE AND AUDIENCE
Sıralama Defteri ("Ranking Notebook") lets people rank the things they love and play short ranking games. It is for a general audience (4+), mainly Turkish and English speakers. It solves a simple problem: keeping your personal favorites (coffees, dishes, places) in order with photos, and turning taste into a quick game you can share with friends. Value: a personal ranking notebook plus daily puzzle-like ranking games (same game for everyone each day).

2) HOW TO USE THE MAIN FEATURES (no demo account needed)
- Games (no sign-in): open the "Oyna" (Play) tab. Today's games are at the top; Blind Ranking, Tier and Blind Tier use catalog lists; "Doğrusunu bul" games have a correct answer.
- Own lists (sign-in): tap "Apple ile devam et" (Sign in with Apple) or "Google ile devam et". Then "Yeni liste" (New list) > add entries with a photo > drag to reorder > switch to "Tier" to split into S–D tiers.
- Sharing: in a list, "Paylaş" (Share) creates a link. Shared content of other users opens on our website (siralama-defteri.vercel.app/p/...) and inside the app on the blind-ranking and comparison screens; every such page has "Bildir" (Report, with reasons) and "Bu kişiyi engelle" (Block this person). Blocked users' content is hidden behind a curtain. Reports are reviewed within 24 hours.
- Account deletion: tap the profile picture > "Hesabım" (My account) > "Hesabımı sil" (Delete my account), type the confirmation word. All data is deleted and the Sign in with Apple token is revoked.
- The app is bilingual; the language switch (TR/EN) is on the intro screen and in My account.

3) EXTERNAL SERVICES
- Supabase (database, authentication, photo storage, one edge function for Apple token revocation)
- Sign in with Apple (native), Google Sign-In (OAuth via Supabase, in the system browser sheet)
- Vercel (hosts our website: shared list pages and share images)
No payments, no ads, no analytics or tracking in the app, no AI services.

4) REGIONAL DIFFERENCES
None. The app works the same in all regions; only the interface language follows the device (Turkish or English).

5) REGULATED OR PROTECTED MATERIAL
Not a regulated industry. Game data (e.g. planets, country populations) comes from public sources cited in the app. Photos are uploaded by users for their own lists; the Terms of Use prohibit infringing content and shared items can be reported.
```

**İlk inceleme notu (10 Kasım 2026):**
Oyunlar (Oyna sekmesi) giriş istemez. Kendi listelerini kurmak için "Apple ile devam et" ya da "Google ile devam et" yeterli; deneme hesabı gerekmez. Paylaşılan bir liste "Bildir" ile bildirilebilir, paylaşan kişi engellenebilir. Hesap silme: profil resmi → Hesabım → Hesabımı sil (Apple jetonu da iptal ediliyor). Kameralı Kör Sıralama'nın videosu cihazdan çıkmaz.
