/**
 * Mağaza ekranları için örnek defterler, dile göre. Kişiler uydurma; kimsenin hesabı kullanılmıyor.
 * Sahte sunucu (`sahte-sunucu.mjs`) bunları uygulamaya veriyor.
 */
const l = s => s.split('|');

export const ORNEK = {
  tr: { ad: 'Ada', listeler: [
    ['Filmler', l('Ruhların Kaçışı|Baba|Parazit|Başlangıç|Whiplash|Kazablanka|Amélie|Yaratık|Gün Doğmadan'), 'Dune'],
    ['Gezdiğim Şehirler', l('Lizbon|Kyoto|İstanbul|Roma|Prag|Viyana|Porto|Atina')],
    ['Kahveler', l('Flat white|Cortado|Cappuccino|Latte|Espresso|Mocha|Americano')],
    ['Tatlılar', l('Tiramisu|Baklava|Cheesecake|Magnolia|Sufle|Profiterol')],
    ['Dondurma', l('Fıstık|Vanilya|Limon|Çilek|Karamel')]] },
  en: { ad: 'Emma', listeler: [
    ['Movies', l('Spirited Away|The Godfather|Parasite|Inception|Whiplash|Casablanca|Amélie|Alien|Before Sunrise'), 'Dune'],
    ['Cities I’ve Visited', l('Lisbon|Kyoto|Istanbul|Rome|Prague|Vienna|Porto|Athens')],
    ['Coffee', l('Flat white|Cortado|Cappuccino|Latte|Espresso|Mocha|Americano')],
    ['Desserts', l('Tiramisu|Baklava|Cheesecake|Brownie|Soufflé|Profiteroles')],
    ['Ice Cream', l('Pistachio|Vanilla|Lemon|Strawberry|Caramel')]] },
  de: { ad: 'Mia', listeler: [
    ['Filme', l('Chihiros Reise ins Zauberland|Der Pate|Parasite|Inception|Whiplash|Casablanca|Die fabelhafte Welt der Amélie|Alien|Before Sunrise'), 'Dune'],
    ['Besuchte Städte', l('Lissabon|Kyoto|Istanbul|Rom|Prag|Wien|Porto|Athen')],
    ['Kaffee', l('Flat White|Cortado|Cappuccino|Latte macchiato|Espresso|Mokka|Americano')],
    ['Desserts', l('Tiramisu|Baklava|Käsekuchen|Brownie|Soufflé|Profiteroles')],
    ['Eis', l('Pistazie|Vanille|Zitrone|Erdbeere|Karamell')]] },
  es: { ad: 'Lucía', listeler: [
    ['Películas', l('El viaje de Chihiro|El padrino|Parásitos|El origen|Whiplash|Casablanca|Amélie|Alien|Antes del amanecer'), 'Dune'],
    ['Ciudades que visité', l('Lisboa|Kioto|Estambul|Roma|Praga|Viena|Oporto|Atenas')],
    ['Cafés', l('Flat white|Cortado|Capuchino|Latte|Espresso|Moca|Americano')],
    ['Postres', l('Tiramisú|Baklava|Cheesecake|Brownie|Suflé|Profiteroles')],
    ['Helado', l('Pistacho|Vainilla|Limón|Fresa|Caramelo')]] },
  fr: { ad: 'Léa', listeler: [
    ['Films', l('Le Voyage de Chihiro|Le Parrain|Parasite|Inception|Whiplash|Casablanca|Le Fabuleux Destin d’Amélie Poulain|Alien|Before Sunrise'), 'Dune'],
    ['Villes visitées', l('Lisbonne|Kyoto|Istanbul|Rome|Prague|Vienne|Porto|Athènes')],
    ['Cafés', l('Flat white|Cortado|Cappuccino|Latte|Espresso|Moka|Americano')],
    ['Desserts', l('Tiramisu|Baklava|Cheesecake|Brownie|Soufflé|Profiteroles')],
    ['Glace', l('Pistache|Vanille|Citron|Fraise|Caramel')]] },
  it: { ad: 'Giulia', listeler: [
    ['Film', l('La città incantata|Il padrino|Parasite|Inception|Whiplash|Casablanca|Il favoloso mondo di Amélie|Alien|Prima dell’alba'), 'Dune'],
    ['Città che ho visitato', l('Lisbona|Kyoto|Istanbul|Roma|Praga|Vienna|Porto|Atene')],
    ['Caffè', l('Macchiato|Espresso|Cappuccino|Marocchino|Caffellatte|Mocaccino|Americano')],
    ['Dolci', l('Tiramisù|Baklava|Cheesecake|Panna cotta|Soufflé|Profiteroles')],
    ['Gelato', l('Pistacchio|Vaniglia|Limone|Fragola|Caramello')]] },
  pt: { ad: 'Ana', listeler: [
    ['Filmes', l('A Viagem de Chihiro|O Poderoso Chefão|Parasita|A Origem|Whiplash|Casablanca|Amélie Poulain|Alien|Antes do Amanhecer'), 'Duna'],
    ['Cidades que visitei', l('Lisboa|Kyoto|Istambul|Roma|Praga|Viena|Porto|Atenas')],
    ['Cafés', l('Flat white|Cortado|Cappuccino|Latte|Espresso|Mocha|Americano')],
    ['Sobremesas', l('Tiramisu|Baklava|Cheesecake|Pudim|Suflê|Profiteroles')],
    ['Sorvete', l('Pistache|Baunilha|Limão|Morango|Caramelo')]] },
  ja: { ad: 'ゆい', listeler: [
    ['映画', l('千と千尋の神隠し|ゴッドファーザー|パラサイト|インセプション|セッション|カサブランカ|アメリ|エイリアン|ビフォア・サンライズ'), 'DUNE'],
    ['行ったことのある街', l('リスボン|京都|イスタンブール|ローマ|プラハ|ウィーン|ポルト|アテネ')],
    ['コーヒー', l('フラットホワイト|コルタード|カプチーノ|カフェラテ|エスプレッソ|カフェモカ|アメリカーノ')],
    ['デザート', l('ティラミス|バクラヴァ|チーズケーキ|プリン|スフレ|シュークリーム')],
    ['アイス', l('ピスタチオ|バニラ|レモン|いちご|キャラメル')]] },
  ko: { ad: '지우', listeler: [
    ['영화', l('센과 치히로의 행방불명|대부|기생충|인셉션|위플래쉬|카사블랑카|아멜리에|에이리언|비포 선라이즈'), '듄'],
    ['가 본 도시', l('리스본|교토|이스탄불|로마|프라하|빈|포르투|아테네')],
    ['커피', l('플랫 화이트|코르타도|카푸치노|카페라테|에스프레소|카페모카|아메리카노')],
    ['디저트', l('티라미수|바클라바|치즈케이크|빙수|수플레|슈크림')],
    ['아이스크림', l('피스타치오|바닐라|레몬|딸기|캐러멜')]] },
};
