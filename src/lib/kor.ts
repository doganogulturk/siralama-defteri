import { simdikiDil, type Dil } from './i18n';
import { ICERIK } from './i18n/icerik';

/**
 * Kör Sıralama: hazır listeler ve sonuçların adrese yazılması. Oyun girişsiz
 * oynanıyor ve hiçbir şey kaydedilmiyor — sonuç adreste taşınıyor (`?s=`), sonuç
 * görseli (`/oyna/kor/[liste]/gorsel`) ve arkadaşla karşılaştırma oradan okuyor.
 *
 * Listeler marka ya da işletme değil tür adlarından: herkes aynı şeyleri tanısın.
 * Her listede otuz kayıtlık bir havuz; her oyunda tohumdan seçilen on kayıt geliyor
 * (`lib/katalog.ts`), aynı listeyi tekrar oynayan aynı onu görmüyor. İlk on, havuz
 * büyümeden önceki listenin kendisi: tohumsuz eski sonuç bağlantıları onu açıyor.
 * Havuz bir kez yayımlanınca değişmemeli — ne sıra ne uzunluk: sonuçlar tohumla seçilen
 * kayıtların yerini taşıyor; yeni kayıt yeni liste demek.
 */
export interface KorListe {
  slug: string;
  ad: string;
  simge: string;
  /** Oyundaki kartın ve görselin vurgu rengi. */
  renk: string;
  kayitlar: string[];
}

/**
 * Her dilin adları aynı sırada: sonuç kayıtların yerini taşıdığı için bir dilde oynanan
 * sonuç öbür dilde de aynı kayıtları gösterir. Yemek adları gibi özgün adlar İngilizcede de
 * Türkçe kalıyor; meyve, spor gibi sıradan adlar çevriliyor. Öbür dillerin adları `i18n/icerik/`de.
 */
const KOR_VERISI: (Pick<KorListe, 'slug' | 'simge' | 'renk'> & Record<'tr' | 'en', Pick<KorListe, 'ad' | 'kayitlar'>>)[] = [
  {
    slug: 'corbalar', simge: '🍲', renk: '#c2410c',
    tr: { ad: 'Çorbalar', kayitlar: ['Mercimek', 'Ezogelin', 'Yayla', 'Tarhana', 'İşkembe', 'Domates', 'Tavuk suyu', 'Kelle paça', 'Düğün çorbası', 'Mantar',
      'Sebze', 'Brokoli', 'Balık çorbası', 'Toyga', 'Lebeniye', 'Analı kızlı', 'Beyran', 'Şehriye', 'Un çorbası', 'Patates', 'Pırasa', 'Kabak', 'Arabaşı', 'Bamya', 'Ayran aşı', 'Mahluta', 'Kesme çorba', 'Mısır', 'Yüksük', 'Ekşili köfte'] },
    en: { ad: 'Turkish soups', kayitlar: ['Lentil', 'Ezogelin', 'Yayla', 'Tarhana', 'İşkembe', 'Tomato', 'Chicken broth', 'Kelle paça', 'Wedding soup', 'Mushroom',
      'Vegetable', 'Broccoli', 'Fish soup', 'Toyga', 'Lebeniye', 'Analı kızlı', 'Beyran', 'Vermicelli', 'Flour soup', 'Potato', 'Leek', 'Zucchini', 'Arabaşı', 'Okra', 'Ayran aşı', 'Mahluta', 'Kesme', 'Corn', 'Yüksük', 'Ekşili köfte'] },
  },
  {
    slug: 'kebaplar', simge: '🍢', renk: '#b91c1c',
    tr: { ad: 'Kebaplar', kayitlar: ['Adana', 'Urfa', 'İskender', 'Beyti', 'Kuzu şiş', 'Patlıcan kebabı', 'Tandır', 'Testi kebabı', 'Ciğer şiş', 'Alinazik',
      'Cağ kebabı', 'Döner', 'Tavuk şiş', 'Orman kebabı', 'Hünkâr beğendi', 'Tokat kebabı', 'Kâğıt kebabı', 'Çöp şiş', 'Simit kebabı', 'Yoğurtlu kebap', 'Fıstıklı kebap', 'Şiş köfte', 'Kaburga', 'Tavuk kanat', 'Çökertme kebabı', 'Tas kebabı', 'Talaş kebabı', 'Halep işi', 'Soğan kebabı', 'Kuyu kebabı'] },
    en: { ad: 'Kebabs', kayitlar: ['Adana', 'Urfa', 'İskender', 'Beyti', 'Lamb shish', 'Eggplant kebab', 'Tandır', 'Pottery kebab', 'Liver shish', 'Alinazik',
      'Cağ kebab', 'Döner', 'Chicken shish', 'Orman kebab', 'Hünkâr beğendi', 'Tokat kebab', 'Paper kebab', 'Çöp şiş', 'Simit kebab', 'Yogurt kebab', 'Pistachio kebab', 'Shish köfte', 'Ribs', 'Chicken wings', 'Çökertme kebab', 'Tas kebab', 'Talaş kebab', 'Halep işi', 'Onion kebab', 'Pit kebab'] },
  },
  {
    slug: 'tatlilar', simge: '🍮', renk: '#b45309',
    tr: { ad: 'Tatlılar', kayitlar: ['Baklava', 'Künefe', 'Sütlaç', 'Kazandibi', 'Tavuk göğsü', 'Revani', 'Aşure', 'Kemalpaşa', 'Lokma', 'Kadayıf',
      'Profiterol', 'Trileçe', 'Sütlü nuriye', 'Şekerpare', 'Güllaç', 'Muhallebi', 'Keşkül', 'Kabak tatlısı', 'Ayva tatlısı', 'İrmik helvası', 'Tahin helvası', 'Katmer', 'Lokum', 'Höşmerim', 'Supangle', 'Tulumba', 'Dondurma', 'Kalburabastı', 'Pişmaniye', 'Cezerye'] },
    en: { ad: 'Turkish desserts', kayitlar: ['Baklava', 'Künefe', 'Rice pudding', 'Kazandibi', 'Tavuk göğsü', 'Revani', 'Aşure', 'Kemalpaşa', 'Lokma', 'Kadayıf',
      'Profiterole', 'Trileçe', 'Sütlü nuriye', 'Şekerpare', 'Güllaç', 'Milk pudding', 'Keşkül', 'Candied pumpkin', 'Quince dessert', 'Semolina halva', 'Tahini halva', 'Katmer', 'Turkish delight', 'Höşmerim', 'Supangle', 'Tulumba', 'Ice cream', 'Kalburabastı', 'Pişmaniye', 'Cezerye'] },
  },
  {
    slug: 'kahvalti', simge: '🍳', renk: '#ca8a04',
    tr: { ad: 'Kahvaltılıklar', kayitlar: ['Menemen', 'Sucuklu yumurta', 'Simit', 'Bal kaymak', 'Beyaz peynir', 'Zeytin', 'Gözleme', 'Pişi', 'Çılbır', 'Poğaça',
      'Kaşar', 'Tulum peyniri', 'Domates salatalık', 'Reçel', 'Tahin pekmez', 'Pastırmalı yumurta', 'Haşlanmış yumurta', 'Sigara böreği', 'Su böreği', 'Açma', 'Kuymak', 'Patates kızartması', 'Acuka', 'Lor', 'Tereyağı', 'Kavurmalı yumurta', 'Omlet', 'Bazlama', 'Fındık ezmesi', 'Kızarmış ekmek'] },
    en: { ad: 'Turkish breakfast', kayitlar: ['Menemen', 'Sucuk & eggs', 'Simit', 'Honey & kaymak', 'White cheese', 'Olives', 'Gözleme', 'Pişi', 'Çılbır', 'Poğaça',
      'Kaşar cheese', 'Tulum cheese', 'Tomato & cucumber', 'Jam', 'Tahini & molasses', 'Eggs with pastırma', 'Boiled egg', 'Sigara böreği', 'Su böreği', 'Açma', 'Kuymak', 'French fries', 'Acuka', 'Lor cheese', 'Butter', 'Eggs with kavurma', 'Omelette', 'Bazlama', 'Hazelnut spread', 'Toast'] },
  },
  {
    slug: 'sokak-lezzetleri', simge: '🥙', renk: '#7c2d12',
    tr: { ad: 'Sokak lezzetleri', kayitlar: ['Midye dolma', 'Kokoreç', 'Tantuni', 'Çiğ köfte', 'Islak hamburger', 'Balık ekmek', 'Kumpir', 'Kestane', 'Haşlanmış mısır', 'Lahmacun',
      'Döner dürüm', 'Simit', 'Kumru', 'Boyoz', 'Nohutlu pilav', 'Tavuk pilav', 'Sucuk ekmek', 'Köfte ekmek', 'Midye tava', 'Çiğ börek', 'Kelle söğüş', 'Waffle', 'Pamuk şeker', 'Maraş dondurması', 'Közde mısır', 'Pide', 'Gözleme', 'Ayvalık tostu', 'Hamsi ekmek', 'Tavuk dürüm'] },
    en: { ad: 'Turkish street food', kayitlar: ['Stuffed mussels', 'Kokoreç', 'Tantuni', 'Çiğ köfte', 'Wet burger', 'Fish sandwich', 'Kumpir', 'Roasted chestnuts', 'Boiled corn', 'Lahmacun',
      'Döner wrap', 'Simit', 'Kumru', 'Boyoz', 'Rice with chickpeas', 'Chicken & rice', 'Sucuk sandwich', 'Köfte sandwich', 'Fried mussels', 'Çiğ börek', 'Kelle söğüş', 'Waffle', 'Cotton candy', 'Maraş ice cream', 'Grilled corn', 'Pide', 'Gözleme', 'Ayvalık toast', 'Hamsi sandwich', 'Chicken wrap'] },
  },
  {
    slug: 'meyveler', simge: '🍉', renk: '#be123c',
    tr: { ad: 'Meyveler', kayitlar: ['Karpuz', 'Çilek', 'Kiraz', 'İncir', 'Şeftali', 'Muz', 'Elma', 'Üzüm', 'Mandalina', 'Nar',
      'Kavun', 'Armut', 'Ayva', 'Erik', 'Kayısı', 'Dut', 'Vişne', 'Portakal', 'Greyfurt', 'Ananas', 'Kivi', 'Mango', 'Böğürtlen', 'Ahududu', 'Yaban mersini', 'Trabzon hurması', 'Nektarin', 'Muşmula', 'Hindistan cevizi', 'Hurma'] },
    en: { ad: 'Fruits', kayitlar: ['Watermelon', 'Strawberry', 'Cherry', 'Fig', 'Peach', 'Banana', 'Apple', 'Grape', 'Tangerine', 'Pomegranate',
      'Melon', 'Pear', 'Quince', 'Plum', 'Apricot', 'Mulberry', 'Sour cherry', 'Orange', 'Grapefruit', 'Pineapple', 'Kiwi', 'Mango', 'Blackberry', 'Raspberry', 'Blueberry', 'Persimmon', 'Nectarine', 'Medlar', 'Coconut', 'Date'] },
  },
  {
    slug: 'icecekler', simge: '🫖', renk: '#0f766e',
    tr: { ad: 'İçecekler', kayitlar: ['Çay', 'Türk kahvesi', 'Ayran', 'Şalgam', 'Boza', 'Salep', 'Limonata', 'Maden suyu', 'Kefir', 'Vişne suyu',
      'Sıcak çikolata', 'Gazoz', 'Kola', 'Portakal suyu', 'Şerbet', 'Ihlamur', 'Adaçayı', 'Filtre kahve', 'Espresso', 'Latte', 'Soğuk çay', 'Milkshake', 'Süt', 'Nar suyu', 'Elma suyu', 'Meyan şerbeti', 'Demirhindi', 'Menengiç kahvesi', 'Su', 'Yeşil çay'] },
    en: { ad: 'Drinks', kayitlar: ['Tea', 'Turkish coffee', 'Ayran', 'Şalgam', 'Boza', 'Salep', 'Lemonade', 'Mineral water', 'Kefir', 'Sour cherry juice',
      'Hot chocolate', 'Gazoz', 'Cola', 'Orange juice', 'Sherbet', 'Linden tea', 'Sage tea', 'Filter coffee', 'Espresso', 'Latte', 'Iced tea', 'Milkshake', 'Milk', 'Pomegranate juice', 'Apple juice', 'Licorice sherbet', 'Tamarind drink', 'Menengiç coffee', 'Water', 'Green tea'] },
  },
  {
    slug: 'sehirler', simge: '🏙️', renk: '#1d4ed8',
    tr: { ad: 'Şehirler', kayitlar: ['İstanbul', 'İzmir', 'Ankara', 'Antalya', 'Trabzon', 'Gaziantep', 'Mardin', 'Eskişehir', 'Çanakkale', 'Bursa',
      'Konya', 'Adana', 'Hatay', 'Muğla', 'Şanlıurfa', 'Diyarbakır', 'Erzurum', 'Kars', 'Rize', 'Amasya', 'Edirne', 'Kayseri', 'Samsun', 'Sinop', 'Van', 'Bolu', 'Denizli', 'Nevşehir', 'Aydın', 'Kastamonu'] },
    en: { ad: 'Turkish cities', kayitlar: ['İstanbul', 'İzmir', 'Ankara', 'Antalya', 'Trabzon', 'Gaziantep', 'Mardin', 'Eskişehir', 'Çanakkale', 'Bursa',
      'Konya', 'Adana', 'Hatay', 'Muğla', 'Şanlıurfa', 'Diyarbakır', 'Erzurum', 'Kars', 'Rize', 'Amasya', 'Edirne', 'Kayseri', 'Samsun', 'Sinop', 'Van', 'Bolu', 'Denizli', 'Nevşehir', 'Aydın', 'Kastamonu'] },
  },
  {
    slug: 'sporlar', simge: '⚽', renk: '#15803d',
    tr: { ad: 'Sporlar', kayitlar: ['Futbol', 'Basketbol', 'Voleybol', 'Tenis', 'Yüzme', 'Koşu', 'Bisiklet', 'Masa tenisi', 'Satranç', 'Bowling',
      'Hentbol', 'Badminton', 'Golf', 'Boks', 'Güreş', 'Kayak', 'Sörf', 'Okçuluk', 'Yoga', 'Pilates', 'Fitness', 'Tırmanış', 'Formula 1', 'Jimnastik', 'Eskrim', 'Binicilik', 'Kürek', 'Bilardo', 'Dart', 'Su topu'] },
    en: { ad: 'Sports', kayitlar: ['Football', 'Basketball', 'Volleyball', 'Tennis', 'Swimming', 'Running', 'Cycling', 'Table tennis', 'Chess', 'Bowling',
      'Handball', 'Badminton', 'Golf', 'Boxing', 'Wrestling', 'Skiing', 'Surfing', 'Archery', 'Yoga', 'Pilates', 'Gym workout', 'Climbing', 'Formula 1', 'Gymnastics', 'Fencing', 'Horse riding', 'Rowing', 'Billiards', 'Darts', 'Water polo'] },
  },
  {
    slug: 'gunun-anlari', simge: '🌅', renk: '#6d28d9',
    tr: { ad: 'Günün anları', kayitlar: ['Sabah kahvesi', 'Öğle uykusu', 'Gün batımı', 'Gece yürüyüşü', 'Pazar kahvaltısı', 'Cuma akşamı', 'İlk kar', 'Yaz yağmuru', 'Bayram sabahı', 'Tatilin ilk günü',
      'Alarmdan önce uyanmak', 'Sıcak duş', 'Maaş günü', 'Kargo gelince', 'Sahilde akşam', 'Yeni çarşaf', 'Denize ilk giriş', 'Uzun yol', 'Mangal', 'Doğum günü sabahı', 'Yılbaşı gecesi', 'Baharın ilk sıcak günü', 'Okulun son günü', 'Film gecesi', 'Konser', 'Eve dönüş', 'İftar sofrası', 'Gece yarısı atıştırması', 'Sonbahar yürüyüşü', 'Şömine başı'] },
    en: { ad: 'Moments of the day', kayitlar: ['Morning coffee', 'Afternoon nap', 'Sunset', 'Night walk', 'Sunday breakfast', 'Friday evening', 'First snow', 'Summer rain', 'Holiday morning', 'First day of vacation',
      'Waking before the alarm', 'Hot shower', 'Payday', 'When the package arrives', 'Evening by the sea', 'Fresh sheets', 'First swim of the year', 'Long road trip', 'Barbecue', 'Birthday morning', 'New Year’s Eve', 'First warm day of spring', 'Last day of school', 'Movie night', 'Concert', 'Coming home', 'Iftar table', 'Midnight snack', 'Autumn walk', 'By the fireplace'] },
  },
  {
    slug: 'pizza-malzemeleri', simge: '🍕', renk: '#b91c1c',
    tr: { ad: 'Pizza malzemeleri', kayitlar: ['Mozzarella', 'Pepperoni', 'Mantar', 'Zeytin', 'Fesleğen', 'Mısır', 'Soğan', 'Biber', 'Ananas', 'Ton balığı', 'Kuru domates', 'Roka', 'Parmesan', 'Tavuk', 'Jalapeño', 'Patlıcan', 'Kabak', 'Ispanak', 'Enginar', 'Keçi peyniri', 'Gorgonzola', 'Yumurta', 'Kıyma', 'Karides', 'Kapari', 'Ançüez', 'Sarımsak', 'Kiraz domates', 'Sosis', 'Ricotta'] },
    en: { ad: 'Pizza toppings', kayitlar: ['Mozzarella', 'Pepperoni', 'Mushrooms', 'Olives', 'Basil', 'Sweetcorn', 'Onion', 'Bell peppers', 'Pineapple', 'Tuna', 'Sun-dried tomatoes', 'Arugula', 'Parmesan', 'Chicken', 'Jalapeño', 'Eggplant', 'Zucchini', 'Spinach', 'Artichokes', 'Goat cheese', 'Gorgonzola', 'Egg', 'Ground beef', 'Shrimp', 'Capers', 'Anchovies', 'Garlic', 'Cherry tomatoes', 'Sausage', 'Ricotta'] },
  },
  {
    slug: 'dondurma-cesitleri', simge: '🍦', renk: '#be185d',
    tr: { ad: 'Dondurma çeşitleri', kayitlar: ['Vanilya', 'Çikolata', 'Çilek', 'Antep fıstığı', 'Limon', 'Karamel', 'Fındık', 'Hindistan cevizi', 'Mango', 'Naneli çikolata', 'Kurabiyeli', 'Kahve', 'Ahududu', 'Böğürtlen', 'Muz', 'Stracciatella', 'Yoğurt', 'Cheesecake', 'Kavun', 'Ceviz', 'Badem', 'Şeftali', 'Kiraz', 'Yaban mersini', 'Fıstık ezmesi', 'Tarçın', 'Matcha', 'Bal', 'Karpuz', 'Tuzlu karamel'] },
    en: { ad: 'Ice cream flavors', kayitlar: ['Vanilla', 'Chocolate', 'Strawberry', 'Pistachio', 'Lemon', 'Caramel', 'Hazelnut', 'Coconut', 'Mango', 'Mint chocolate', 'Cookies & cream', 'Coffee', 'Raspberry', 'Blackberry', 'Banana', 'Stracciatella', 'Yogurt', 'Cheesecake', 'Melon', 'Walnut', 'Almond', 'Peach', 'Cherry', 'Blueberry', 'Peanut butter', 'Cinnamon', 'Matcha', 'Honey', 'Watermelon', 'Salted caramel'] },
  },
  {
    slug: 'film-turleri', simge: '🎬', renk: '#1d4ed8',
    tr: { ad: 'Film türleri', kayitlar: ['Aksiyon', 'Komedi', 'Dram', 'Korku', 'Bilim kurgu', 'Fantastik', 'Romantik', 'Animasyon', 'Gerilim', 'Macera', 'Suç', 'Gizem', 'Savaş', 'Western', 'Müzikal', 'Belgesel', 'Biyografi', 'Tarihî', 'Süper kahraman', 'Felaket', 'Casusluk', 'Spor', 'Aile', 'Soygun', 'Yol filmi', 'Dövüş sanatları', 'Zombi', 'Mahkeme', 'Romantik komedi', 'Gençlik'] },
    en: { ad: 'Movie genres', kayitlar: ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-fi', 'Fantasy', 'Romance', 'Animation', 'Thriller', 'Adventure', 'Crime', 'Mystery', 'War', 'Western', 'Musical', 'Documentary', 'Biography', 'Historical', 'Superhero', 'Disaster', 'Spy', 'Sports', 'Family', 'Heist', 'Road movie', 'Martial arts', 'Zombie', 'Courtroom', 'Romantic comedy', 'Teen'] },
  },
  {
    slug: 'dunya-yemekleri', simge: '🍜', renk: '#c2410c',
    tr: { ad: 'Dünya yemekleri', kayitlar: ['Pizza', 'Suşi', 'Hamburger', 'Makarna', 'Taco', 'Ramen', 'Köri', 'Falafel', 'Patates kızartması', 'Kebap', 'Paella', 'Lazanya', 'Risotto', 'Pho', 'Pad thai', 'Burrito', 'Kruvasan', 'Krep', 'Dim sum', 'Bibimbap', 'Humus', 'Gulaş', 'Fish and chips', 'Biftek', 'Sezar salata', 'Gyoza', 'Kimchi', 'Waffle', 'Nachos', 'Ceviche'] },
    en: { ad: 'World foods', kayitlar: ['Pizza', 'Sushi', 'Burger', 'Pasta', 'Tacos', 'Ramen', 'Curry', 'Falafel', 'French fries', 'Kebab', 'Paella', 'Lasagna', 'Risotto', 'Pho', 'Pad thai', 'Burrito', 'Croissant', 'Crêpes', 'Dim sum', 'Bibimbap', 'Hummus', 'Goulash', 'Fish and chips', 'Steak', 'Caesar salad', 'Gyoza', 'Kimchi', 'Waffles', 'Nachos', 'Ceviche'] },
  },
  {
    slug: 'super-gucler', simge: '⚡', renk: '#6d28d9',
    tr: { ad: 'Süper güçler', kayitlar: ['Uçmak', 'Görünmezlik', 'Işınlanmak', 'Zamanda yolculuk', 'Zihin okumak', 'Süper hız', 'Olağanüstü kuvvet', 'Ölümsüzlük', 'Şekil değiştirmek', 'Telekinezi', 'Zamanı durdurmak', 'Geleceği görmek', 'Kendini iyileştirmek', 'Su altında nefes almak', 'Hayvanlarla konuşmak', 'Her dili konuşmak', 'Kendini kopyalamak', 'Duvarlardan geçmek', 'Röntgen görüşü', 'Ateşi yönetmek', 'Havayı yönetmek', 'Dev gibi büyümek', 'Karınca kadar küçülmek', 'Hiç uyumamak', 'Hiç unutmamak', 'Başkalarını iyileştirmek', 'Elektriği yönetmek', 'Buz üretmek', 'Hiç acıkmamak', 'Hep şanslı olmak'] },
    en: { ad: 'Superpowers', kayitlar: ['Flying', 'Invisibility', 'Teleportation', 'Time travel', 'Mind reading', 'Super speed', 'Super strength', 'Immortality', 'Shapeshifting', 'Telekinesis', 'Stopping time', 'Seeing the future', 'Self-healing', 'Breathing underwater', 'Talking to animals', 'Speaking every language', 'Cloning yourself', 'Walking through walls', 'X-ray vision', 'Controlling fire', 'Controlling the weather', 'Growing giant', 'Shrinking to ant size', 'Never needing sleep', 'Never forgetting', 'Healing others', 'Controlling electricity', 'Making ice', 'Never getting hungry', 'Always being lucky'] },
  },
  {
    slug: 'dunya-sehirleri', simge: '📍', renk: '#0e7490',
    tr: { ad: 'Dünya şehirleri', kayitlar: ['Paris', 'Londra', 'New York', 'Tokyo', 'İstanbul', 'Roma', 'Barselona', 'Dubai', 'Amsterdam', 'Sidney', 'Berlin', 'Madrid', 'Lizbon', 'Viyana', 'Prag', 'Budapeşte', 'Atina', 'Venedik', 'Floransa', 'Los Angeles', 'Rio de Janeiro', 'Buenos Aires', 'Meksiko', 'Seul', 'Bangkok', 'Singapur', 'Hong Kong', 'Kahire', 'Marakeş', 'Cape Town'] },
    en: { ad: 'World cities', kayitlar: ['Paris', 'London', 'New York', 'Tokyo', 'Istanbul', 'Rome', 'Barcelona', 'Dubai', 'Amsterdam', 'Sydney', 'Berlin', 'Madrid', 'Lisbon', 'Vienna', 'Prague', 'Budapest', 'Athens', 'Venice', 'Florence', 'Los Angeles', 'Rio de Janeiro', 'Buenos Aires', 'Mexico City', 'Seoul', 'Bangkok', 'Singapore', 'Hong Kong', 'Cairo', 'Marrakesh', 'Cape Town'] },
  },
];

/** Kör Sıralama listeleri, istenen dilde (varsayılan: arayüz dili). */
export const korListeleri = (dil: Dil = simdikiDil()): KorListe[] =>
  KOR_VERISI.map(({ tr, en, ...l }) => ({ ...l, ...(dil === 'tr' ? tr : dil === 'en' ? en : ICERIK[dil].kor[l.slug]) }));

export const korListesi = (slug: string, dil: Dil = simdikiDil()) => korListeleri(dil).find(l => l.slug === slug);

/**
 * Sonuç: birinciden onuncuya kayıtların listedeki yerleri, "3-0-7-…" biçiminde.
 * Geçerli bir permütasyon değilse null — adres elle değiştirilmiş olabilir.
 */
export function sonucCoz(liste: KorListe, s?: string | null): number[] | null {
  if (!s) return null;
  const sira = s.split('-').map(Number);
  const n = liste.kayitlar.length;
  if (sira.length !== n || sira.some(i => !Number.isInteger(i) || i < 0 || i >= n)) return null;
  return new Set(sira).size === n ? sira : null;
}

export const sonucYaz = (sira: number[]) => sira.join('-');

/**
 * İki sıralamanın uyumu, yüzde: aynı yerde duran kayıt başına eşit pay (on kayıtta her biri
 * 10). `a` ve `b` birinciden sonuncuya kayıtların listedeki yerleri, aynı kayıtlarla. Bütün
 * sıralama oyunlarında aynı kural (bkz. `lib/sayilar.ts` → `puanla`).
 */
export function yerindeUyum(a: number[], b: number[]): number {
  if (a.length === 0) return 0;
  const ayni = a.filter((k, i) => k === b[i]).length;
  return Math.round((100 * ayni) / a.length);
}
