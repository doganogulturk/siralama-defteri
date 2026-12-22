"""Mağaza slaytlarının başlıkları. [köşeli parantez] içi vurgu rengiyle yazılır ve satır sonunda bölünmez;
"|" satırın bölünebileceği yer (Japonca ve Korece).

Anahtar, build/magaza/ham/<dil>/ altındaki ham ekranın adıdır; `sira(dil)` mağazadaki sırayı verir.
"""

_DEFTER_ONCE = ["01-ana", "02-liste", "03-hangisi", "04-oyna", "05-kor", "06-tier", "07-dogru-sira"]
# Türkçe dışında mağazadaki ad "Blind Ranking: Tier List…"; aramada görünen ilk üç görsel de onu göstersin.
_OYUN_ONCE = ["05-kor", "06-tier", "02-liste", "03-hangisi", "04-oyna", "07-dogru-sira", "01-ana"]


def sira(dil: str) -> list[str]:
    return _DEFTER_ONCE if dil == "tr" else _OYUN_ONCE


METIN = {
    "tr": {
        "01-ana": "Sevdiğin her şeyin [sıralaması]",
        "02-liste": "Favorilerin [podyumda]",
        "03-hangisi": "Yerini [ikişer ikişer] bul",
        "04-oyna": "Her gün [yeni oyunlar]",
        "05-kor": "Sıradakini bilmeden [kör sırala]",
        "06-tier": "Kademelere koy, [tier list] yap",
        "07-dogru-sira": "[Doğru sırayı] bulabilir misin?",
    },
    "en": {
        "01-ana": "Rank [everything you love]",
        "02-liste": "Your favorites [on the podium]",
        "03-hangisi": "Find its place, [two at a time]",
        "04-oyna": "[New games] every day",
        "05-kor": "Rank [blind], no take-backs",
        "06-tier": "Make your own [tier list]",
        "07-dogru-sira": "Can you find [the true order]?",
    },
    "de": {
        "01-ana": "Ranke [alles, was du liebst]",
        "02-liste": "Deine Favoriten [auf dem Podest]",
        "03-hangisi": "Finde den Platz, [Duell für Duell]",
        "04-oyna": "Jeden Tag [neue Spiele]",
        "05-kor": "Ranke [blind], ohne Zurück",
        "06-tier": "Mach deine eigene [Tier List]",
        "07-dogru-sira": "Kennst du die [richtige Reihenfolge?]",
    },
    "es": {
        "01-ana": "Ordena [todo lo que te gusta]",
        "02-liste": "Tus favoritos [en el podio]",
        "03-hangisi": "Encuentra su lugar, [de dos en dos]",
        "04-oyna": "[Juegos nuevos] cada día",
        "05-kor": "Ordena [a ciegas], sin cambios",
        "06-tier": "Crea tu propia [tier list]",
        "07-dogru-sira": "¿Encuentras [el orden correcto]?",
    },
    "fr": {
        "01-ana": "Classe [tout ce que tu aimes]",
        "02-liste": "Tes favoris [sur le podium]",
        "03-hangisi": "Trouve sa place, [duel par duel]",
        "04-oyna": "[De nouveaux jeux] chaque jour",
        "05-kor": "Classe [à l’aveugle], sans retour",
        "06-tier": "Crée ta propre [tier list]",
        "07-dogru-sira": "Trouveras-tu [le bon ordre] ?",
    },
    "it": {
        "01-ana": "Classifica [tutto ciò che ami]",
        "02-liste": "I tuoi preferiti [sul podio]",
        "03-hangisi": "Trova il suo posto, [due alla volta]",
        "04-oyna": "[Nuovi giochi] ogni giorno",
        "05-kor": "Classifica [alla cieca], senza ripensamenti",
        "06-tier": "Crea la tua [tier list]",
        "07-dogru-sira": "Riesci a trovare [l’ordine giusto]?",
    },
    "pt": {
        "01-ana": "Faça o ranking [de tudo que você ama]",
        "02-liste": "Seus favoritos [no pódio]",
        "03-hangisi": "Ache o lugar certo, [dois a dois]",
        "04-oyna": "[Jogos novos] todo dia",
        "05-kor": "Ordene [às cegas], sem voltar atrás",
        "06-tier": "Crie sua própria [tier list]",
        "07-dogru-sira": "Você acha [a ordem certa]?",
    },
    "ja": {
        "01-ana": "好きなものを|[ぜんぶランキング]",
        "02-liste": "お気に入りが|[表彰台に]",
        "03-hangisi": "[2つずつ]比べて|順位が決まる",
        "04-oyna": "毎日|[新しいゲーム]",
        "05-kor": "次を知らずに並べる|[ブラインドランキング]",
        "06-tier": "自分だけの|[ティア表]を作ろう",
        "07-dogru-sira": "[正しい順番]、|わかる？",
    },
    "ko": {
        "01-ana": "좋아하는 건 뭐든 [순위로]",
        "02-liste": "내 최애가 [시상대에]",
        "03-hangisi": "[둘씩 비교해] 자리 찾기",
        "04-oyna": "매일 [새로운 게임]",
        "05-kor": "다음을 모르고 놓는 [블라인드 랭킹]",
        "06-tier": "나만의 [티어표] 만들기",
        "07-dogru-sira": "[올바른 순서]를 맞힐 수 있나요?",
    },
}
