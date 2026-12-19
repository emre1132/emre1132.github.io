"""Yapay zekâ haber ve video akışını toplar, data/akis.json dosyasına yazar.

GitHub Actions her 3 saatte bir çalıştırır. Yalnızca Python standart kitaplığını kullanır.
Haberlerden yalnızca başlık, yayıncının akışta verdiği kısa özet ve görsel alınır; tam metin
alınmaz, her kayıt kaynağına bağlanır.
"""
import html
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, "data", "akis.json")

# (ad, adres, dil, yalnızca_yz_süzgeci)
HABER_KAYNAKLARI = [
    ("TechCrunch", "https://techcrunch.com/category/artificial-intelligence/feed/", "en", False),
    ("The Verge", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", "en", False),
    ("MIT Technology Review", "https://www.technologyreview.com/topic/artificial-intelligence/feed", "en", False),
    ("Ars Technica", "https://arstechnica.com/ai/feed/", "en", False),
    ("Google Blog", "https://blog.google/technology/ai/rss/", "en", False),
    ("OpenAI", "https://openai.com/news/rss.xml", "en", False),
    ("Hugging Face", "https://huggingface.co/blog/feed.xml", "en", False),
    ("NVIDIA Blog", "https://blogs.nvidia.com/feed/", "en", True),
    ("Webrazzi", "https://webrazzi.com/feed/", "tr", True),
    ("Webtekno", "https://www.webtekno.com/rss.xml", "tr", True),
    ("ShiftDelete", "https://shiftdelete.net/feed", "tr", True),
    ("DonanımHaber", "https://www.donanimhaber.com/rss/tum/", "tr", True),
    ("LOG", "https://www.log.com.tr/feed/", "tr", True),
    ("Teknoblog", "https://www.teknoblog.com/feed/", "tr", True),
]
VIDEO_KANALLARI = [
    ("Two Minute Papers", "UCbfYPyITQ-7l4upoX8nvctg", False),
    ("3Blue1Brown", "UCYO_jab_esuFRV4b17AJtAw", False),
    ("Google DeepMind", "UCP7jMXSY2xbc3KCAE0MHQ-A", False),
    ("OpenAI", "UCXZCJLdBC09xxGZ6gcdrc6A", False),
    ("Anthropic", "UCrDwWp7EBBv4NwvScIpBDOA", False),
    ("Andrej Karpathy", "UCXUPKJO5MZQN11PqgIvyuvQ", False),
    ("AI Explained", "UCNJ1Ymd5yFuUPtn21xtRbbw", False),
    ("Hugging Face", "UCHlNU7kIZhRgSbhHvFoy72w", False),
    ("Yannic Kilcher", "UCZHmQk67mSJgfCCTn7xBfew", False),
    ("Matt Wolfe", "UChpleBmo18P08aKCIgti38g", False),
    ("Lex Fridman", "UCSHZKyawb77ixDdsGog4iWA", True),
    ("NVIDIA", "UCHuiy8bXnmK5nisYHUd1J5g", True),
]
KAYNAK_BASI_HABER = 15
KANAL_BASI_VIDEO = 6
EN_ESKI_GUN = 30

YZ = re.compile(
    r"yapay zek|\bai\b|\ba\.i\.|chatgpt|gpt-?\d|gemini|openai|anthropic|claude|copilot|deepseek|\bllm|dil model|"
    r"language model|makine öğren|machine learning|derin öğren|deep learning|sinir ağ|neural|sohbet bot|chatbot|"
    r"grok|midjourney|\bsora\b|robot|otonom|autonomous|agent|ajan|üretken|generative|mistral|llama|hugging face",
    re.I)

# Özette geçmesi tek başına yeterli sayılan, yanlış eşleşme riski düşük terimler
YZ_GUCLU = re.compile(
    r"yapay zek|chatgpt|openai|anthropic|claude|gemini|deepseek|\bllm|dil model|language model|makine öğren|"
    r"machine learning|derin öğren|deep learning|üretken yapay|generative ai|copilot", re.I)

A = "{http://www.w3.org/2005/Atom}"
MEDIA = "{http://search.yahoo.com/mrss/}"
YT = "{http://www.youtube.com/xml/schemas/2015}"
CONTENT = "{http://purl.org/rss/1.0/modules/content/}"


def getir(url):
    istek = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; yz-gundem-akis/1.0)"})
    with urllib.request.urlopen(istek, timeout=25) as y:
        return ET.fromstring(y.read())


def duz_metin(s, uzunluk=220):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"(The post|Yazı|Bu yazı) .{0,200}(appeared first on|ilk olarak).*$", "", s).strip()
    if len(s) > uzunluk:
        s = s[:uzunluk].rsplit(" ", 1)[0].rstrip(",.;:") + "…"
    return s


def tarih_oku(s):
    if not s:
        return None
    s = s.strip()
    try:
        d = parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


def guvenli(url, sadece_https=False):
    url = (url or "").strip()
    if sadece_https:
        return url if url.startswith("https://") else ""
    return url if re.match(r"https?://", url) else ""


def gorsel_bul(e, metinler):
    for yol in (f"{MEDIA}content", f"{MEDIA}thumbnail", f"{MEDIA}group/{MEDIA}content", f"{MEDIA}group/{MEDIA}thumbnail"):
        for m in e.findall(yol):
            u = m.get("url")
            if u and (m.get("medium") in (None, "image") or re.search(r"\.(jpe?g|png|webp)", u, re.I)):
                return guvenli(u, True)
    for enc in e.findall("enclosure"):
        if (enc.get("type") or "").startswith("image"):
            return guvenli(enc.get("url"), True)
    for t in metinler:
        m = re.search(r"<img[^>]+src=[\"']([^\"']+)", t or "")
        if m:
            return guvenli(html.unescape(m.group(1)), True)
    return ""


def haberleri_topla(sinir):
    tum, durum = [], {}
    for ad, url, dil, suz in HABER_KAYNAKLARI:
        try:
            kok = getir(url)
        except Exception as h:  # noqa: BLE001 — bir kaynağın hatası diğerlerini durdurmaz
            durum[ad] = f"hata: {type(h).__name__}"
            continue
        ogeler = kok.findall(".//item") or kok.findall(f"{A}entry")
        secilen = []
        for e in ogeler:
            baslik = duz_metin(e.findtext("title") or e.findtext(f"{A}title"), 200)
            link = e.findtext("link")
            if not link:
                le = e.find(f"{A}link[@rel='alternate']")
                le = le if le is not None else e.find(f"{A}link")
                link = le.get("href") if le is not None else ""
            aciklama = e.findtext("description") or e.findtext(f"{A}summary") or ""
            icerik = e.findtext(f"{CONTENT}encoded") or e.findtext(f"{A}content") or ""
            tarih = tarih_oku(e.findtext("pubDate") or e.findtext(f"{A}published") or e.findtext(f"{A}updated")
                              or e.findtext("{http://purl.org/dc/elements/1.1/}date"))
            link = guvenli(link)
            if not baslik or not link or not tarih or tarih < sinir:
                continue
            ozet = duz_metin(aciklama or icerik)
            if suz and not (YZ.search(baslik) or YZ_GUCLU.search(ozet)):
                continue
            secilen.append(dict(baslik=baslik, link=link, kaynak=ad, dil=dil, tarih=tarih.isoformat(),
                                ozet=ozet, gorsel=gorsel_bul(e, [aciklama, icerik])))
        secilen.sort(key=lambda x: x["tarih"], reverse=True)
        tum += secilen[:KAYNAK_BASI_HABER]
        durum[ad] = len(secilen[:KAYNAK_BASI_HABER])
    return tum, durum


def videolari_topla(sinir):
    tum, durum = [], {}
    for ad, kanal, suz in VIDEO_KANALLARI:
        try:
            kok = getir(f"https://www.youtube.com/feeds/videos.xml?channel_id={kanal}")
        except Exception as h:  # noqa: BLE001
            durum[ad] = f"hata: {type(h).__name__}"
            continue
        secilen = []
        for e in kok.findall(f"{A}entry"):
            vid = e.findtext(f"{YT}videoId") or ""
            baslik = duz_metin(e.findtext(f"{A}title"), 200)
            tarih = tarih_oku(e.findtext(f"{A}published"))
            ozet = duz_metin(e.findtext(f"{MEDIA}group/{MEDIA}description"), 180)
            if not re.fullmatch(r"[\w-]{11}", vid) or not tarih or tarih < sinir:
                continue
            if "#shorts" in f"{baslik} {ozet}".lower():
                continue
            if suz and not YZ.search(f"{baslik} {ozet}"):
                continue
            secilen.append(dict(id=vid, baslik=baslik, kanal=ad, tarih=tarih.isoformat(), ozet=ozet))
        tum += secilen[:KANAL_BASI_VIDEO]
        durum[ad] = len(secilen[:KANAL_BASI_VIDEO])
    return tum, durum


def tekillestir(liste, anahtar):
    gorulen, sonuc = set(), []
    for x in liste:
        k = anahtar(x)
        if k not in gorulen:
            gorulen.add(k)
            sonuc.append(x)
    return sonuc


def main():
    simdi = datetime.now(timezone.utc)
    sinir = simdi - timedelta(days=EN_ESKI_GUN)
    haberler, hd = haberleri_topla(sinir)
    videolar, vd = videolari_topla(sinir - timedelta(days=60))  # kanallar seyrek yayın yapabilir
    haberler = tekillestir(sorted(haberler, key=lambda x: x["tarih"], reverse=True), lambda x: x["link"].split("?")[0])
    haberler = tekillestir(haberler, lambda x: re.sub(r"\W+", "", x["baslik"].lower())[:70])
    videolar = tekillestir(sorted(videolar, key=lambda x: x["tarih"], reverse=True), lambda x: x["id"])
    for ad, d in {**hd, **vd}.items():
        print(f"{ad:24} {d}")
    if len(haberler) < 10 or len(videolar) < 4:
        print(f"Yetersiz veri ({len(haberler)} haber, {len(videolar)} video); eski akış korunuyor.")
        return 0
    os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
    veri = dict(guncellendi=simdi.replace(microsecond=0).isoformat(), haberler=haberler[:160], videolar=videolar[:60])
    yeni = json.dumps(veri, ensure_ascii=False, indent=1)
    eski = open(CIKTI, encoding="utf-8").read() if os.path.exists(CIKTI) else ""
    # yalnızca zaman damgası değiştiyse dosyayı yazma (gereksiz commit olmasın)
    if re.sub(r'"guncellendi": "[^"]*"', "", eski) == re.sub(r'"guncellendi": "[^"]*"', "", yeni):
        print("Akışta yeni içerik yok.")
        return 0
    open(CIKTI, "w", encoding="utf-8", newline="\n").write(yeni + "\n")
    print(f"Yazıldı: {len(veri['haberler'])} haber, {len(veri['videolar'])} video")
    return 0


if __name__ == "__main__":
    sys.exit(main())
