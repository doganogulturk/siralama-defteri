"""Başlıklı App Store slaytlarını çizer: her slayt bir HTML sayfası, Chrome başsız modda PNG'ye çevrilir.

Hedef projesindeki çizicinin uyarlaması; renkler Porselen'in (serin açık gri zemin, turuncu vurgu).
Boyut 6,3 inç (iPhone 18 Pro): 1206x2622. Tasarım 1320x2868 ızgarasında yapılır, sayfa küçültülerek çizilir.

Kullanım: python3 scripts/magaza/ciz.py [dil ...]
  build/magaza/ham/<dil>/<ekran>.png  ->  build/magaza/slayt/<dil>/<ekran>.png  (+ build/magaza/slayt/<dil>-pafta.png)
Ham ekranlar `node scripts/magaza/cek.mjs` ile çekilir (Türkçeninkiler 1.4'te simülatörden alındı, kameralı oyun hariç; docs/magaza.md).
Slaytın adındaki sayı mağazadaki sırasıdır.
"""
import html
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

from metinler import METIN, sira

BURASI = Path(__file__).parent
KOK = BURASI.parent.parent
HAM = KOK / "build" / "magaza" / "ham"
CIKTI = KOK / "build" / "magaza" / "slayt"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 1206, 2622
DW, DH = 1320, 2868  # tasarım ızgarası

BAS = """<!doctype html>
<html lang="{dil}"><head><meta charset="utf-8"><style>
@font-face {{ font-family: Manrope; font-weight: 200 800; src: url("fonts/manrope-latin-wght-normal.woff2") format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }}
@font-face {{ font-family: Manrope; font-weight: 200 800; src: url("fonts/manrope-latin-ext-wght-normal.woff2") format("woff2");
  unicode-range: U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }}
* {{ margin: 0; box-sizing: border-box; }}
html {{ zoom: {zoom}; }}
html, body {{ overflow: hidden; }}
body {{
  width: {DW}px; height: {DH}px; position: relative;
  font-family: Manrope, {yazi}, sans-serif;
  background:
    radial-gradient(1000px 820px at 92% -6%, rgba(240, 112, 63, 0.20), transparent 70%),
    radial-gradient(900px 760px at -12% 34%, rgba(255, 255, 255, 0.95), transparent 70%),
    linear-gradient(180deg, #f5f6f9 0%, #e4e8ee 100%);
}}
h1 {{
  position: absolute; left: 90px; right: 90px; top: 200px; height: 440px;
  display: flex; align-items: center; justify-content: center; text-align: center;
  font-size: 118px; line-height: 1.1; font-weight: 800; letter-spacing: -0.025em; color: #1a2133;
  text-wrap: balance; word-break: keep-all; overflow-wrap: anywhere;
}}
h1 em {{
  font-style: normal; white-space: nowrap;
  background: linear-gradient(135deg, #f37a45 0%, #dc4a1f 55%, #b8340f 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}}
.telefon {{
  position: absolute; left: 50%; top: 720px; transform: translateX(-50%);
  width: 948px; padding: 22px; border-radius: 150px; background: #12141b;
  box-shadow: 0 0 0 3px #3a3d46 inset, 0 70px 140px rgba(26, 33, 51, 0.24), 0 20px 40px rgba(26, 33, 51, 0.12);
}}
.telefon img {{ display: block; width: 100%; border-radius: 128px; }}
</style></head><body>
"""

SIGDIR = """<script>
  // Uzun başlık kutuya sığana kadar küçülür.
  const h = document.querySelector("h1"), t = document.getElementById("baslik");
  let boy = 118;
  while ((t.offsetHeight > h.clientHeight || [...h.querySelectorAll("em")].some((e) => e.offsetWidth > h.clientWidth)) && boy > 56) {
    boy -= 2; h.style.fontSize = boy + "px";
  }
</script></body></html>"""


# Manrope'ta olmayan harfler için, uygulamadaki gibi cihazın yazı tipi.
YAZI = {"ja": '"Hiragino Sans"', "ko": '"Apple SD Gothic Neo"'}


def baslik_html(metin: str) -> str:
    return html.escape(metin).replace("[", "<em>").replace("]", "</em>").replace("|", "<wbr>")


def ciz(dil: str, ekran: str, no: int) -> Path:
    ham = HAM / dil / f"{ekran}.png"
    sayfa = BURASI / f"_slayt-{dil}-{ekran}.html"
    govde = (
        f'<h1><span id="baslik">{baslik_html(METIN[dil][ekran])}</span></h1>\n'
        f'<div class="telefon"><img src="{ham.as_uri()}"></div>'
    )
    sayfa.write_text(BAS.format(dil=dil, yazi=YAZI.get(dil, "sans-serif"), zoom=W / DW, DW=DW, DH=DH) + govde + SIGDIR, encoding="utf-8")
    cikti = CIKTI / dil / f"{no:02d}{ekran[2:]}.png"
    cikti.parent.mkdir(parents=True, exist_ok=True)
    try:
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
             f"--window-size={W},{H}", "--allow-file-access-from-files", "--virtual-time-budget=4000",
             f"--screenshot={cikti}", sayfa.as_uri()],
            check=True, capture_output=True,
        )
    finally:
        sayfa.unlink(missing_ok=True)
    resim = Image.open(cikti)
    if resim.size != (W, H):
        raise SystemExit(f"{cikti}: beklenen {W}x{H}, çıkan {resim.size}")
    resim.convert("RGB").save(cikti)  # Mağaza saydamlık kabul etmez.
    return cikti


def pafta(dil: str) -> Path:
    """Bir dilin bütün slaytları yan yana, küçük (göz kontrolü için)."""
    dosyalar = sorted((CIKTI / dil).glob("*.png"))
    kucukler = [Image.open(d).resize((W // 4, H // 4)) for d in dosyalar]
    tuval = Image.new("RGB", (len(kucukler) * (W // 4 + 16), H // 4), "white")
    for i, k in enumerate(kucukler):
        tuval.paste(k, (i * (W // 4 + 16), 0))
    cikti = CIKTI / f"{dil}-pafta.png"
    tuval.save(cikti)
    return cikti


def hepsi(dil: str) -> None:
    for eski in (CIKTI / dil).glob("*.png"):
        eski.unlink()  # Sıra değişince eski numaralı slayt kalmasın.
    var = [e for e in sira(dil) if (HAM / dil / f"{e}.png").exists()]
    if len(var) < len(sira(dil)):
        print(f"{dil}: {len(sira(dil)) - len(var)} ham ekran eksik")
    for no, ekran in enumerate(var, 1):
        ciz(dil, ekran, no)
    print(pafta(dil))


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as havuz:
        list(havuz.map(hepsi, sys.argv[1:] or list(METIN)))
