"""docs/magaza/<yerelleştirme>.md dosyalarını App Store sınırlarına göre denetler. Kullanım: python3 scripts/magaza/metin-denetle.py"""
import re
import sys
from pathlib import Path

SINIR = {"Ad": 30, "Alt başlık": 30, "Anahtar kelimeler": 100, "Tanıtım metni": 170, "Açıklama": 4000, "Yenilikler": 4000}
hata = 0
for d in sorted((Path(__file__).parents[2] / "docs" / "magaza").glob("*.md")):
    alan = {a: m.strip() for a, m in re.findall(r"^## (.+)\n([\s\S]*?)(?=^## |\Z)", d.read_text(encoding="utf-8"), re.M)}
    sorun = [f"eksik: {a}" for a in SINIR if not alan.get(a)] + [f"{a} {len(alan[a])} > {n}" for a, n in SINIR.items() if len(alan.get(a, "")) > n]
    kelime = alan.get("Anahtar kelimeler", "").split(",")
    if any(k != k.strip() for k in kelime) or len(set(kelime)) < len(kelime):
        sorun.append("anahtar kelimelerde boşluk ya da tekrar")
    # Ad ve alt başlıktaki kelime zaten aranıyor; anahtar kelimelerde tekrarı yer israfı.
    baslik = set(re.findall(r"\w+", (alan.get("Ad", "") + " " + alan.get("Alt başlık", "")).lower()))
    tekrar = [k for k in kelime if k.lower() in baslik]
    print(f"{d.stem:6}", " ".join(f"{a[:3]}={len(alan.get(a, ''))}" for a in SINIR), "| tekrar:", ",".join(tekrar) or "yok", "|", "; ".join(sorun) or "tamam")
    hata += len(sorun)
sys.exit(1 if hata else 0)
