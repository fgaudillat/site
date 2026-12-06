#!/usr/bin/env python3
"""Génère kit-media.html (FR) et en/press-kit.html (EN) à partir de scripts/kit_textes.py.

Usage : python3 scripts/build_kit.py   (depuis la racine du dépôt)
"""
import html
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from kit_textes import FR, EN  # noqa: E402

PAGES = [
    {
        "fichier": "kit-media.html", "lang": "fr", "racine": "", "textes": FR,
        "titre": "Kit média — Fabrice Gaudillat, humoriste",
        "desc": "Kit média de Fabrice Gaudillat, humoriste à Montréal : bios courte et longue, photos HD, contact booking.",
        "autre": "en/press-kit.html", "autre_lang": "en", "autre_label": "EN",
        "url": "https://www.fabricegaudillat.ca/kit-media.html",
        "url_autre": "https://www.fabricegaudillat.ca/en/press-kit.html",
        "t": {"retour": "← Retour au site", "h1": "Kit média", "intro": "Pour les bookers, festivals et médias. Les textes peuvent être repris tels quels.",
              "courte": "Bio courte", "longue": "Bio longue", "copier": "Copier", "copie": "Copié !",
              "photos": "Photos", "telecharger": "Télécharger en HD", "credit": "Photo :",
              "scene": "Sur scène", "portrait": "Portrait",
              "demo_en": "Set en anglais (8 min), au Comedy Nest :", "demo_fr": "Set en français (8 min), au Bordel Comédie Club :", "demo_lien": "voir la vidéo",
              "contact": "Booking", "nav_aria": "Menu"},
    },
    {
        "fichier": "en/press-kit.html", "lang": "en", "racine": "../", "textes": EN,
        "titre": "Press kit — Fabrice Gaudillat, comedian",
        "desc": "Press kit for Fabrice Gaudillat, stand-up comedian in Montreal: short and long bios, HD photos, booking contact.",
        "autre": "../kit-media.html", "autre_lang": "fr", "autre_label": "FR",
        "url": "https://www.fabricegaudillat.ca/en/press-kit.html",
        "url_autre": "https://www.fabricegaudillat.ca/kit-media.html",
        "t": {"retour": "← Back to the site", "h1": "Press kit", "intro": "For bookers, festivals and media. Feel free to use these texts as they are.",
              "courte": "Short bio", "longue": "Long bio", "copier": "Copy", "copie": "Copied!",
              "photos": "Photos", "telecharger": "Download in HD", "credit": "Photo:",
              "scene": "On stage", "portrait": "Headshot",
              "demo_en": "Set in English (8 min), at the Comedy Nest:", "demo_fr": "Set in French (8 min), at Le Bordel Comédie Club:", "demo_lien": "watch the video",
              "contact": "Booking", "nav_aria": "Menu"},
    },
]

PHOTOS = [
    # (clé de légende, image du site, image HD, crédit, lien du crédit, largeur, hauteur)
    ("portrait", "images/bio/portrait-sourire.jpg", "images/hd/fabrice-gaudillat-portrait-sourire.jpg", "Shot by Kerv", "https://www.shotbykerv.ca/", "640", "960"),
    ("portrait", "images/bio/portrait.jpg", "images/hd/fabrice-gaudillat-portrait.jpg", "Shot by Kerv", "https://www.shotbykerv.ca/", "640", "960"),
    ("portrait", "images/bio/portrait-mains.jpg", "images/hd/fabrice-gaudillat-portrait-mains.jpg", "Shot by Kerv", "https://www.shotbykerv.ca/", "640", "960"),
    ("portrait", "images/bio/portrait-bras-croises.jpg", "images/hd/fabrice-gaudillat-portrait-bras-croises.jpg", "Shot by Kerv", "https://www.shotbykerv.ca/", "640", "960"),
    ("portrait", "images/bio/portrait-noir-blanc.jpg", "images/hd/fabrice-gaudillat-portrait-noir-blanc.jpg", "Shot by Kerv", "https://www.shotbykerv.ca/", "640", "960"),
    ("scene", "images/bio/scene-micro.jpg", "images/hd/fabrice-gaudillat-scene-micro.jpg", "Philippe Le Bourdais", "https://www.instagram.com/philippe.lebourdais/", "1200", "800"),
    ("scene", "images/bio/scene-chemise.jpg", "images/hd/fabrice-gaudillat-scene-chemise.jpg", "", "", "800", "1200"),
]

MODELE = """<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{titre}</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="{lang}" href="{url}">
  <link rel="alternate" hreflang="{autre_lang}" href="{url_autre}">
  <meta property="og:title" content="{titre}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="https://www.fabricegaudillat.ca/images/partage.jpg">
  <link rel="icon" href="{racine}favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="{racine}favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="{racine}icon-192.png">
  <link rel="apple-touch-icon" href="{racine}apple-touch-icon.png">
  <link rel="manifest" href="{racine}site.webmanifest">
  <meta name="theme-color" content="#121110">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{racine}style.css?v=dev">
</head>
<body>
<header class="entete">
  <a class="logo" href="{racine_page}">FABRICE GAUDILLAT</a>
  <nav class="nav" aria-label="{nav_aria}">
    <a href="{racine_page}">{retour}</a>
    <a class="langue" href="{autre_href}" hreflang="{autre_lang}" lang="{autre_lang}">{autre_label}</a>
  </nav>
</header>
<main class="kit-page">
  <section>
    <div class="wrap">
      <h1 class="display">{h1}</h1>
      <p class="kit-intro">{intro}</p>

      <div class="kit-bloc">
        <div class="kit-bloc-titre"><h2>{courte_h}</h2><button type="button" class="copier" data-cible="bio-courte">{copier}</button></div>
        <div id="bio-courte" class="kit-texte"><p>{courte}</p></div>
      </div>

      <div class="kit-bloc">
        <div class="kit-bloc-titre"><h2>{longue_h}</h2><button type="button" class="copier" data-cible="bio-longue">{copier}</button></div>
        <div id="bio-longue" class="kit-texte">
{longue}
        </div>
      </div>

      <div class="kit-bloc" id="photos">
        <div class="kit-bloc-titre"><h2>{photos_h}</h2></div>
        <div class="kit-photos">
{photos}
        </div>
      </div>

      <div class="kit-bloc">
        <p class="kit-intro">{demo_en} <a href="https://youtu.be/FikYuOsk_lA" data-video="FikYuOsk_lA">{demo_lien}</a></p>
        <p class="kit-intro">{demo_fr} <a href="https://youtu.be/UvBoZbkQKrQ" data-video="UvBoZbkQKrQ">{demo_lien}</a></p>
        <span class="etiquette">{contact}</span>
        <a class="contact-lien" href="mailto:booking@fabricegaudillat.ca">booking@fabricegaudillat.ca</a>
      </div>
    </div>
  </section>
</main>
<script>
  // Bouton « Copier » : copie le texte de la bio dans le presse-papiers
  document.querySelectorAll('.copier').forEach(function (b) {{
    b.addEventListener('click', function () {{
      var texte = document.getElementById(b.dataset.cible).innerText.trim();
      navigator.clipboard.writeText(texte).then(function () {{
        var avant = b.textContent; b.textContent = '{copie}';
        setTimeout(function () {{ b.textContent = avant; }}, 1500);
      }});
    }});
  }});
</script>
<script src="{racine}lecteur-video.js?v=dev"></script>
</body>
</html>
"""


def main():
    for p in PAGES:
        t = p["t"]
        tx = p["textes"]
        e = html.escape
        photos = []
        for cle, img, hd, credit, lien, w, h in PHOTOS:
            legende = f'{e(t[cle])} · {e(t["credit"])} <a href="{lien}" target="_blank" rel="noopener">{e(credit)}</a>' if credit else e(t[cle])
            photos.append(
                f'          <figure class="kit-photo">\n'
                f'            <img src="{p["racine"]}{img}" alt="{e(t[cle])} — Fabrice Gaudillat" width="{w}" height="{h}" loading="lazy">\n'
                f'            <figcaption><span>{legende}</span>'
                f'<a class="btn btn-contour" href="{p["racine"]}{hd}" download>{e(t["telecharger"])}</a></figcaption>\n'
                f'          </figure>')
        page = MODELE.format(
            lang=p["lang"], titre=e(p["titre"]), desc=e(p["desc"]), url=p["url"], url_autre=p["url_autre"],
            autre_lang=p["autre_lang"], autre_label=p["autre_label"], racine=p["racine"],
            racine_page="./" if p["lang"] == "fr" else "./",
            autre_href=os.path.basename(p["autre"]) if p["lang"] == "en" else p["autre"],
            retour=e(t["retour"]), nav_aria=e(t["nav_aria"]), h1=e(t["h1"]), intro=e(t["intro"]),
            courte_h=e(t["courte"]), longue_h=e(t["longue"]), copier=e(t["copier"]), copie=t["copie"],
            courte=e(tx["courte"]),
            longue="\n".join(f"          <p>{e(par)}</p>" for par in tx["longue"]),
            photos_h=e(t["photos"]), photos="\n".join(photos), demo_en=e(t["demo_en"]), demo_fr=e(t["demo_fr"]), demo_lien=e(t["demo_lien"]), contact=e(t["contact"]),
        )
        if p["lang"] == "en":
            page = page.replace('href="press-kit.html"', 'href="press-kit.html"')
            page = page.replace(f'href="{os.path.basename(p["autre"])}" hreflang', 'href="../kit-media.html" hreflang')
        with open(p["fichier"], "w", encoding="utf-8") as f:
            f.write(page)
        print("écrit :", p["fichier"])


if __name__ == "__main__":
    main()
