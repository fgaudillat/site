#!/usr/bin/env python3
"""Ajoute aux pages d'accueil (FR et EN) les données structurées pour Google :
la fiche « Person » de Fabrice et un « ComedyEvent » par show à venir (lu dans shows.json).

Usage : python3 scripts/inject_seo.py <dossier du site construit>
"""
import json
import os
import sys
from datetime import datetime, timedelta

SITE = "https://www.fabricegaudillat.ca"
RESEAUX = [
    "https://www.instagram.com/fabrice_gaudillat/",
    "https://www.tiktok.com/@fabrice_gaudillat",
    "https://www.youtube.com/@fabrice_gaudillat",
    "https://www.facebook.com/fabricegaudillathumour",
]


def personne(en):
    return {
        "@type": "Person",
        "@id": SITE + "/#fabrice",
        "name": "Fabrice Gaudillat",
        "url": SITE + ("/en/" if en else "/"),
        "image": SITE + "/images/partage.jpg",
        "jobTitle": "Stand-up comedian" if en else "Humoriste",
        "knowsLanguage": ["fr", "en"],
        "homeLocation": {"@type": "Place", "name": "Montréal, QC, Canada"},
        "email": "mailto:booking@fabricegaudillat.ca",
        "sameAs": RESEAUX,
    }


def site_web(en):
    # Nom du site affiché par Google au-dessus du résultat
    return {
        "@type": "WebSite",
        "@id": SITE + "/#site",
        "name": "Fabrice Gaudillat",
        "alternateName": ["Fabrice Gaudillat humoriste", "fabricegaudillat.ca"],
        "url": SITE + "/",
        "inLanguage": ["fr", "en"],
        "about": {"@id": SITE + "/#fabrice"},
    }


def evenement(s, en):
    nom_lieu = s.get("salle") or (s.get("adresse") or "").split(",")[0].strip() or s.get("ville") or s["titre"]
    lieu = {"@type": "Place", "name": nom_lieu,
            "address": s.get("adresse") or s.get("ville") or "Québec, Canada"}
    debut = s.get("debut") or s["date"]
    fin = s.get("fin")
    if not fin:
        try:  # durée par défaut : 2 h
            fin = (datetime.fromisoformat(debut) + timedelta(hours=2)).isoformat()
        except ValueError:
            fin = debut
    ev = {
        "@type": "ComedyEvent",
        "name": s["titre"],
        "startDate": debut,
        "endDate": fin,
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "location": lieu,
        "image": [SITE + "/images/partage.jpg"],
        "performer": {"@id": SITE + "/#fabrice"},
        "organizer": {"@type": "Organization", "name": nom_lieu,
                      "url": s.get("billets") or SITE + ("/en/" if en else "/")},
        "inLanguage": (s.get("langue") or "fr").lower(),
        "description": ("Stand-up comedy with Fabrice Gaudillat." if en
                        else "Spectacle d'humour avec Fabrice Gaudillat."),
    }
    if s.get("billets") or s.get("prix"):
        offre = {"@type": "Offer", "url": s.get("billets") or SITE + ("/en/" if en else "/") + "#shows",
                 "availability": "https://schema.org/InStock", "priceCurrency": "CAD"}
        if s.get("prix"):
            offre["price"] = s["prix"]
        if s.get("en_vente"):
            offre["validFrom"] = s["en_vente"]
        ev["offers"] = offre
    return ev


def main(dossier):
    with open(os.path.join(dossier, "shows.json"), encoding="utf-8") as f:
        shows = json.load(f)
    for page, en in [("index.html", False), ("en/index.html", True)]:
        chemin = os.path.join(dossier, page)
        if not os.path.exists(chemin):
            continue
        donnees = {"@context": "https://schema.org",
                   "@graph": [site_web(en), personne(en)] + [evenement(s, en) for s in shows]}
        bloc = ('<script type="application/ld+json">\n'
                + json.dumps(donnees, ensure_ascii=False, indent=1).replace("</", "<\\/")
                + "\n</script>\n</head>")
        with open(chemin, encoding="utf-8") as f:
            html = f.read()
        html = html.replace("</head>", bloc, 1)
        with open(chemin, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"{page} : fiche + {len(shows)} événement(s)")


if __name__ == "__main__":
    main(sys.argv[1])
