# fabricegaudillat.ca

Site d'humoriste de Fabrice Gaudillat, hébergé sur GitHub Pages.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page en français |
| `en/index.html` | Page en anglais |
| `style.css` | Le look (couleurs, polices, mise en page), commun aux deux pages |
| `shows.json` | Généré automatiquement depuis l'agenda (ne pas modifier à la main) |
| `shows.js` | Affiche les shows à venir (les dates passées disparaissent toutes seules) |
| `images/` | Tes photos (scène, portrait, image de partage) |
| `CNAME` | Dit à GitHub Pages d'utiliser www.fabricegaudillat.ca |

## Ajouter un show

Les shows viennent de l'agenda Google **BOOKING COMEDY PUBLIC**.
Chaque nuit (et à chaque modification du dépôt), GitHub lit cet agenda,
construit `shows.json` et remet le site en ligne.

Dans l'agenda PUBLIC, pour chaque show payé confirmé :

- **Titre** : le nom du show (ce qui s'affiche en gros)
- **Lieu** : `Salle, adresse, Ville, QC H0H 0H0` (la ville est lue juste avant « QC »)
- **Description** :
  ```
  Langue : FR
  Billets : https://lien-vers-la-billetterie
  Prix : 20          (ou « Prix : Gratuit »)
  ```
  (les lignes Billets et Prix sont facultatives ; Prix sert à Google)

N'y mets jamais de cachet ni de nom de booker : tout ce qui est dans cet agenda est public.

Pour mettre à jour le site tout de suite : onglet **Actions › Mise en ligne du site › Run workflow**.

## Citations (« Ce qu'on en dit » / « What they say »)

Dans `citations.json`, une entrée par citation :

```json
{
  "texte": "La phrase en français",
  "texte_en": "The sentence in English (facultatif)",
  "auteur": "Prénom Nom",
  "role": "Booker, Comedy Nest",
  "role_en": "Booker, Comedy Nest (facultatif)",
  "lien": "https://… (facultatif)"
}
```

Elles défilent toutes seules (toutes les 7 secondes). La version anglaise du site
prend `texte_en` et `role_en` s'ils sont remplis, sinon le texte français. Si le fichier est vide (`[]`), l'encart disparaît.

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
