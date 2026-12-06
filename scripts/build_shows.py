#!/usr/bin/env python3
"""Construit shows.json à partir de l'agenda Google « BOOKING COMEDY PUBLIC ».

Usage : python3 scripts/build_shows.py <url-ou-fichier.ics> <sortie.json>

Ce qui est lu dans chaque événement :
  - Titre        → nom du show
  - Lieu         → « Salle, adresse…, Ville, QC H0H 0H0 » : on en tire la salle et la ville
  - Description  → « Langue : FR » ou « Langue : EN »
                   « Billets : https://… » (facultatif)
                   « Prix : 20 » ou « Prix : Gratuit » (facultatif, en dollars canadiens)
Seuls les événements à venir sont gardés. Aucune dépendance externe.
"""
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/Toronto")
PROVINCES = {"QC", "ON", "NB", "NS", "PE", "NL", "MB", "SK", "AB", "BC", "YT", "NT", "NU"}


def lire_source(src):
    if src.startswith("http"):
        req = urllib.request.Request(src, headers={"User-Agent": "fabricegaudillat.ca"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                sys.exit("ERREUR : Google répond 404. L'agenda BOOKING COMEDY PUBLIC n'est sans doute pas "
                         "rendu public : Google Agenda › Paramètres de l'agenda › Autorisations d'accès › "
                         "cocher « Rendre disponible publiquement » (afficher tous les détails).")
            raise
    with open(src, encoding="utf-8") as f:
        return f.read()


def deplier(texte):
    # RFC 5545 : une ligne qui commence par un espace ou une tabulation continue la précédente
    texte = texte.replace("\r\n", "\n").replace("\r", "\n")
    return re.sub(r"\n[ \t]", "", texte).split("\n")


def decoder(valeur):
    return (valeur.replace("\\n", "\n").replace("\\N", "\n")
                  .replace("\\,", ",").replace("\\;", ";").replace("\\\\", "\\"))


def evenements(lignes):
    ev = None
    for ligne in lignes:
        if ligne == "BEGIN:VEVENT":
            ev = {}
        elif ligne == "END:VEVENT":
            if ev is not None:
                yield ev
            ev = None
        elif ev is not None and ":" in ligne:
            cle, valeur = ligne.split(":", 1)
            nom, *params = cle.split(";")
            ev[nom] = (valeur, dict(p.split("=", 1) for p in params if "=" in p))


def debut(ev):
    valeur, params = ev["DTSTART"]
    if params.get("VALUE") == "DATE" or len(valeur) == 8:
        return datetime.strptime(valeur, "%Y%m%d").replace(tzinfo=TZ), False
    if valeur.endswith("Z"):
        dt = datetime.strptime(valeur, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    else:
        dt = datetime.strptime(valeur, "%Y%m%dT%H%M%S").replace(tzinfo=ZoneInfo(params.get("TZID", "America/Toronto")))
    return dt.astimezone(TZ), True


def instant(ev, cle):
    """Lit DTEND, CREATED… ; renvoie None si absent ou sans heure."""
    if cle not in ev:
        return None
    valeur, params = ev[cle]
    if params.get("VALUE") == "DATE" or len(valeur) == 8:
        return None
    if valeur.endswith("Z"):
        dt = datetime.strptime(valeur, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    else:
        dt = datetime.strptime(valeur, "%Y%m%dT%H%M%S").replace(tzinfo=ZoneInfo(params.get("TZID", "America/Toronto")))
    return dt.astimezone(TZ)


def prix(texte):
    if not texte:
        return ""
    if re.match(r"(gratuit|free|0+([.,]0+)?\s*\$?)$", texte.strip(), re.I):
        return "0"
    m = re.search(r"\d+(?:[.,]\d{1,2})?", texte)
    return m.group(0).replace(",", ".") if m else ""


def salle_et_ville(lieu):
    morceaux = [m.strip() for m in lieu.split(",") if m.strip()]
    if not morceaux:
        return "", ""
    # repère « QC » ou « QC H3H 1N2 » ; la ville est juste avant
    for i, m in enumerate(morceaux):
        if m.split(" ")[0] in PROVINCES and i > 0:
            ville = morceaux[i - 1]
            salle = morceaux[0] if i - 1 > 0 else ""
            return salle, ville
    return morceaux[0], ""


def champ(description, nom):
    m = re.search(rf"^\s*{nom}\s*:\s*(.+?)\s*$", description, re.I | re.M)
    return m.group(1) if m else ""


def main(src, sortie):
    aujourdhui = datetime.now(TZ).date()
    shows = []
    for ev in evenements(deplier(lire_source(src))):
        if "DTSTART" not in ev or "RRULE" in ev:
            continue
        if ev.get("STATUS", ("",))[0] == "CANCELLED":
            continue
        dt, avec_heure = debut(ev)
        if dt.date() < aujourdhui:
            continue
        titre = decoder(ev.get("SUMMARY", ("",))[0]).strip()
        description = decoder(ev.get("DESCRIPTION", ("",))[0])
        lieu = decoder(ev.get("LOCATION", ("",))[0]).strip()
        salle, ville = salle_et_ville(lieu)
        langue = champ(description, "Langue").upper()[:2]
        billets = champ(description, "Billets")
        fin = instant(ev, "DTEND") if avec_heure else None
        cree = instant(ev, "CREATED")
        shows.append({
            "date": dt.date().isoformat(),
            "heure": dt.strftime("%H:%M") if avec_heure else "",
            "titre": titre,
            "salle": salle if salle and salle.lower() not in titre.lower() else "",
            "ville": ville,
            "adresse": lieu,
            "debut": dt.isoformat() if avec_heure else dt.date().isoformat(),
            "langue": langue if langue in ("FR", "EN") else "",
            "billets": billets if billets.startswith("http") else "",
            "fin": fin.isoformat() if fin else "",
            "prix": prix(champ(description, "Prix")),
            "en_vente": cree.isoformat() if cree else "",
        })
    shows.sort(key=lambda s: (s["date"], s["heure"]))
    with open(sortie, "w", encoding="utf-8") as f:
        json.dump(shows, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"{len(shows)} show(s) à venir écrits dans {sortie}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
