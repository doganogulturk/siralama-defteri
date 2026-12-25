import type { Dil } from './i18n';

/** Dile göre metin: Türkçesi ve İngilizcesi hep var, öbür diller o dil geldikten sonraki sürümlerde (1.5'ten beri). */
type Cevrili<T> = Record<'tr' | 'en', T> & Partial<Record<Dil, T>>;

/** Bir sürüm: numarası, çıktığı ay ve öne çıkan değişiklikleri. */
export interface Surum {
  surum: string;
  tarih: Cevrili<string>;
  maddeler: Cevrili<string[]>;
}

/**
 * Sürüm geçmişi (Hakkında sayfası), en yenisi başta. Yeni sürümde başa bir kayıt eklenir; uygulamanın
 * mağaza sürümü (Xcode → MARKETING_VERSION) en üstteki numarayla aynı olmalı.
 * 1.0 öncesi numaralar sonradan, commit geçmişindeki dönemlerden verildi; o zamanlar yalnızca web vardı.
 */
export const SURUMLER: Surum[] = [
  {
    surum: '1.5.1',
    tarih: {
      tr: 'Aralık 2026',
      en: 'December 2026',
      de: 'Dezember 2026',
      es: 'Diciembre de 2026',
      fr: 'Décembre 2026',
      it: 'Dicembre 2026',
      pt: 'Dezembro de 2026',
      ja: '2026年12月',
      ko: '2026년 12월',
    },
    maddeler: {
      tr: [
        'Uygulamayı ilk kez açanlar doğrudan oyunla başlıyor; giriş yalnızca kendi listelerini kurmak isteyene.',
        'Profil\'in altında yeni bölüm: Diğer uygulamalarım.',
      ],
      en: [
        'New here? The first screen now takes you straight to a game. Sign in only when you want your own lists.',
        'New in Profile: More apps by me.',
      ],
      de: [
        'Neu hier? Der erste Bildschirm führt jetzt direkt ins Spiel. Anmelden musst du dich nur für eigene Listen.',
        'Neu im Profil: Meine anderen Apps.',
      ],
      es: [
        '¿Es tu primera vez? La primera pantalla te lleva directo a jugar. Inicia sesión solo si quieres tus propias listas.',
        'Nuevo en el perfil: Mis otras apps.',
      ],
      fr: [
        'Première visite ? Le premier écran mène droit au jeu. Connecte-toi seulement si tu veux tes propres listes.',
        'Nouveau dans le profil : Mes autres applis.',
      ],
      it: [
        'Prima volta qui? La prima schermata ti porta subito al gioco. Accedi solo se vuoi le tue liste.',
        'Novità nel profilo: Le mie altre app.',
      ],
      pt: [
        'Primeira vez aqui? A primeira tela leva direto ao jogo. Entre só se quiser suas próprias listas.',
        'Novidade no perfil: Meus outros apps.',
      ],
      ja: [
        '初めての方は、最初の画面からすぐに遊べます。ログインは自分のリストを作るときだけ。',
        'プロフィールに「ほかのアプリ」を追加しました。',
      ],
      ko: [
        '처음이라면 첫 화면에서 바로 게임을 시작할 수 있어요. 로그인은 나만의 목록을 만들 때만 필요해요.',
        '프로필에 ‘제가 만든 다른 앱’을 추가했어요.',
      ],
    },
  },
  {
    surum: '1.5',
    tarih: {
      tr: 'Aralık 2026',
      en: 'December 2026',
      de: 'Dezember 2026',
      es: 'Diciembre de 2026',
      fr: 'Décembre 2026',
      it: 'Dicembre 2026',
      pt: 'Dezembro de 2026',
      ja: '2026年12月',
      ko: '2026년 12월',
    },
    maddeler: {
      tr: [
        'Yedi yeni dil: Almanca, Fransızca, İspanyolca, İtalyanca, Portekizce, Japonca ve Korece. Profil\'den değiştirebilirsin.',
        'Yeni listeler: pizza malzemeleri, dondurma çeşitleri, film türleri, süper güçler ve daha fazlası.',
        'Hakkında sayfasından uygulamayı App Store\'da değerlendirebilirsin.',
        'Telefonu Türkçe olmayanlarda simgenin altındaki ad artık Blind Ranking.',
      ],
      en: [
        'Seven new languages: German, French, Spanish, Italian, Portuguese, Japanese and Korean. Change it in Profile.',
        'New lists: pizza toppings, ice cream flavors, movie genres, superpowers and more. Ready-made lists now fit every country.',
        'You can rate the app on the App Store from the About page.',
        'The name under the icon is now Blind Ranking; inside, it is still Sıralama Defteri.',
      ],
      de: [
        'Die App gibt es jetzt auf Deutsch.',
        'Neue Listen: Pizzabeläge, Eissorten, Filmgenres, Superkräfte und mehr.',
        'Auf der Seite „Über“ kannst du die App im App Store bewerten.',
      ],
      es: [
        'La app ya está en español.',
        'Listas nuevas: ingredientes de pizza, sabores de helado, géneros de cine, superpoderes y más.',
        'Desde la página «Acerca de» puedes valorar la app en el App Store.',
      ],
      fr: [
        'L’app est maintenant disponible en français.',
        'Nouvelles listes : garnitures de pizza, parfums de glace, genres de films, super-pouvoirs et plus encore.',
        'Depuis la page « À propos », tu peux noter l’app sur l’App Store.',
      ],
      it: [
        'L’app ora è disponibile in italiano.',
        'Nuove liste: ingredienti per la pizza, gusti di gelato, generi di film, superpoteri e altro ancora.',
        'Dalla pagina Informazioni puoi valutare l’app sull’App Store.',
      ],
      pt: [
        'O app agora está disponível em português.',
        'Novas listas: ingredientes de pizza, sabores de sorvete, gêneros de filmes, superpoderes e mais.',
        'Na página Sobre, você pode avaliar o app na App Store.',
      ],
      ja: [
        '日本語に対応しました。',
        '新しいリスト：ピザの具、アイスの味、映画のジャンル、超能力など。',
        '「このアプリについて」からApp Storeで評価できます。',
      ],
      ko: [
        '이제 한국어로 사용할 수 있어요.',
        '새 리스트: 피자 토핑, 아이스크림 맛, 영화 장르, 초능력 등.',
        '‘앱 정보’에서 App Store 평가를 남길 수 있어요.',
      ],
    },
  },
  {
    surum: '1.4',
    tarih: { tr: 'Aralık 2026', en: 'December 2026' },
    maddeler: {
      tr: [
        'Yeni başlayanlara hazır listeler: içeceklerden filmlere 21 liste, bir dokunuşla kur.',
        'Listeni arkadaşına kör sıralatmak tek dokunuş: liste içinden "Paylaş" → "Kör sıralat".',
        'Kamerayla oyna: görüntü artık dikey ve daha geniş açılı.',
        'Yeni simgeler; listelerin ilk üçten sonrası tek kartta, daha sakin düğmeler.',
        'Küçük düzeltmeler.',
      ],
      en: [
        'Ready-made lists for newcomers: 21 lists from drinks to movies, one tap to start.',
        'Let a friend rank your list blind in one tap: "Share" → "Blind-rank challenge" right from the list.',
        'Play with the camera: the picture is now upright and wider.',
        'New icons; everything after the top three in one card, calmer buttons.',
        'Small fixes.',
      ],
    },
  },
  {
    surum: '1.3',
    tarih: { tr: 'Aralık 2026', en: 'December 2026' },
    maddeler: {
      tr: [
        'Yepyeni görünüm: listeler, formlar, ayarlar ve oyunlar aynı sade kartlarla.',
        'Ana ekranda her listenin ilk üçü; artıya dokunup doğrudan o listeye ekle.',
        'Günün oyunları listelerinin hemen üstünde.',
        'Düzenleme ekranında uzun adlar etiketlerle çakışmıyor.',
        'Sayılar artık "Bir daha asla"dakileri saymıyor; küçük düzeltmeler.',
      ],
      en: [
        'A brand new look: lists, forms, settings and games share the same clean cards.',
        'The top three of every list on the home screen; tap plus to add right to it.',
        "Today's games sit just above your lists.",
        'Long names no longer overlap labels on the edit screen.',
        'Counts no longer include "Never again" items; small fixes.',
      ],
    },
  },
  {
    surum: '1.2',
    tarih: { tr: 'Aralık 2026', en: 'December 2026' },
    maddeler: {
      tr: [
        'Yeni defter: liste podyumla açılıyor, ilk üç öne çıkıyor.',
        'Yeni ekleme: fotoğraf ve ad, sonra "Hangisi daha iyi?" sorularıyla yerini bul.',
        'Alt menüde "Ekle"; ana ekranda Defterim rafı ve son eklenen madde.',
        'Bekleyenler: denemediklerini sonraya bırak, denediğinde sırala.',
        "Anonim kullanım istatistikleri; Profil'den kapatılabilir.",
      ],
      en: [
        'A new notebook: lists open with a podium, the top three up front.',
        'A new way to add: photo and name, then find its place with "Which is better?".',
        '"Add" in the bottom menu; your notebook shelf and latest item on the home screen.',
        "Later: save what you haven't tried, rank it once you do.",
        'Anonymous usage statistics; can be turned off in Profile.',
      ],
    },
  },
  {
    surum: '1.1',
    tarih: { tr: 'Kasım 2026', en: 'November 2026' },
    maddeler: {
      tr: [
        'Açılış ekranı: simgenin çubukları kendini sıralıyor.',
        'Profil sayfası; dil seçimi artık burada.',
        'Tema seçimi: Sistem, Açık ya da Koyu.',
        'Hakkında sayfası ve sürüm geçmişi.',
      ],
      en: [
        'Launch screen: the bars of the icon sort themselves.',
        'Profile page; language selection now lives here.',
        'Theme choice: System, Light or Dark.',
        'About page and version history.',
      ],
    },
  },
  {
    surum: '1.0',
    tarih: { tr: 'Kasım 2026', en: 'November 2026' },
    maddeler: {
      tr: [
        "App Store'da ilk sürüm: iPhone ve iPad.",
        'Oyna: Kör Sıralama, Tier, Kör Tier, Doğru Sıra, Sayılar ve İşlemler; her gün "Bugün" oyunları.',
        'Kademeler (tier list) ve kameralı Kör Sıralama.',
        'Apple ile giriş, "Hangisi?" ile yerleştirme, defter görünümü.',
      ],
      en: [
        'First release on the App Store: iPhone and iPad.',
        'Play: Blind Ranking, Tiers, Blind Tiers, True Order, Numbers and Arithmetic; daily "Today" games.',
        'Tiers (tier list) and Blind Ranking with the camera.',
        'Sign in with Apple, placing with "Which one?", notebook look.',
      ],
    },
  },
  {
    surum: '0.4',
    tarih: { tr: 'Ekim 2026', en: 'October 2026' },
    maddeler: {
      tr: [
        'Listeleri bağlantıyla paylaşma, "Ben de sıralayayım" ve karşılaştırma.',
        'Story görseli, hazır şablonlar, ana ekrana ekleme.',
        'İngilizce arayüz, yasal sayfalar ve hesabın tamamen silinmesi.',
      ],
      en: [
        'Sharing lists by link, "Let me rank it too" and comparison.',
        'Story image, ready-made templates, add to home screen.',
        'English interface, legal pages and full account deletion.',
      ],
    },
  },
  {
    surum: '0.3',
    tarih: { tr: 'Eylül 2026', en: 'September 2026' },
    maddeler: {
      tr: [
        'Açık ve koyu temalı yeni tasarım, podyumlu liste kartları.',
        '"Bir daha asla" bölümü, kart görünümü ve toplu işlemler.',
      ],
      en: [
        'New design with light and dark themes, podium list cards.',
        '"Never again" section, card view and bulk actions.',
      ],
    },
  },
  {
    surum: '0.2',
    tarih: { tr: 'Ağustos 2026', en: 'August 2026' },
    maddeler: {
      tr: [
        'Adı Sıralama Defteri oldu: istediğin kadar liste, her biri kendi kategorileriyle.',
        'Denenmemişler listesi ve toplu ekleme.',
      ],
      en: [
        'Renamed to Sıralama Defteri: as many lists as you like, each with its own categories.',
        'Untried list and bulk adding.',
      ],
    },
  },
  {
    surum: '0.1',
    tarih: { tr: 'Haziran 2026', en: 'June 2026' },
    maddeler: {
      tr: ['İlk sürüm: ayranları sürükleyerek sıralayan tek listelik bir defter.'],
      en: ['First version: a single-list notebook for ranking ayran by dragging.'],
    },
  },
];

/** Şu anki sürüm: geçmişin en üstündeki. */
export const GUNCEL_SURUM = SURUMLER[0].surum;

/** Bir dilde gösterilecek sürümler: o dil gelmeden önceki sürümler yok. */
export const surumGecmisi = (dil: Dil) =>
  SURUMLER.flatMap(({ surum, tarih, maddeler }) => {
    const t = tarih[dil];
    const m = maddeler[dil];
    return t && m ? [{ surum, tarih: t, maddeler: m }] : [];
  });

/** "1.10" > "1.9": sürümleri sayı sayı karşılaştırır. */
export function surumKarsilastir(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const fark = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (fark !== 0) return fark;
  }
  return 0;
}
