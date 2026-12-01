# fabricegaudillat.ca

Site d'humoriste de Fabrice Gaudillat, hébergé sur GitHub Pages.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page en français |
| `en/index.html` | Page en anglais |
| `style.css` | Le look (couleurs, polices, mise en page), commun aux deux pages |
| `shows.json` | **La liste des shows** : c'est le seul fichier à toucher pour les dates |
| `shows.js` | Affiche les shows à venir (les dates passées disparaissent toutes seules) |
| `images/` | Tes photos (scène, portrait, image de partage) |
| `CNAME` | Dit à GitHub Pages d'utiliser www.fabricegaudillat.ca |

## Ajouter un show

Dans `shows.json`, ajoute un bloc (attention aux virgules entre les blocs) :

```json
{
  "date": "2027-02-14",
  "salle": "Comedy Nest",
  "ville": "Montréal",
  "langue": "EN",
  "billets": "https://lien-vers-la-billetterie"
}
```

`billets` peut rester vide (`""`) : le bouton n'apparaît pas.
Les trois shows `[EXEMPLE]` sont à remplacer par les vrais avant la mise en ligne.

## Remplacer les [EMPLACEMENTS]

Tout ce qui est entre crochets dans `index.html` et `en/index.html` est à remplir :
accroche, bio, titres d'extraits, liens Instagram / TikTok, liens du kit média.

- **Photos** : dépose-les dans `images/` puis décommente la ligne `<img …>` prévue
  et supprime le paragraphe `[PORTRAIT]` ou `[PHOTO SUR SCÈNE]`.
- **Vidéos** : sur YouTube / Instagram / TikTok, « Partager › Intégrer », copie le code
  et colle-le à la place de `<p class="a-remplir">[EXTRAIT 1]</p>`.

## Mise en ligne (une seule fois)

1. Sur GitHub, dépôt **Settings › Pages** : Source = *Deploy from a branch*, branche `main`, dossier `/ (root)`.
2. Le site est en ligne sur `https://fgaudillat.github.io/<nom-du-dépôt>/` en une minute environ.
3. Chez le registraire du domaine, dans la zone DNS :
   - `CNAME` : `www` → `fgaudillat.github.io`
   - Pour que `fabricegaudillat.ca` (sans www) redirige aussi, 4 enregistrements `A` sur `@` :
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
4. De retour dans **Settings › Pages** : vérifier que *Custom domain* affiche `www.fabricegaudillat.ca`,
   attendre la validation DNS, puis cocher **Enforce HTTPS**.
