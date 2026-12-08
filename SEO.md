# SEO du site DMTO : mode d'emploi

Tout ce qui concerne le référencement se trouve **en haut de chaque page**, dans le bloc
`SEO DE LA PAGE` (entre les deux lignes `=====`). Il n'y a rien d'autre à chercher ailleurs.

## 1. Les pages et leurs métadonnées

| Fichier | Titre (onglet + Google) | Description Google | Titre H1 de la page |
|---|---|---|---|
| `index.html` | DMTO · Fibre optique FTTH & FTTO à Panazol (87) | Raccordement FTTH, déploiement FTTO, audits optiques, SAV, bornes de recharge et vidéosurveillance à Panazol et en Nouvelle-Aquitaine. | La fibre optique jusqu'à votre porte, et jusqu'à votre bureau. |
| `a-propos.html` | À propos de DMTO · Expert fibre optique à Panazol | Plus de 15 ans d'expérience terrain en FTTH : découvrez DMTO, ses valeurs et pourquoi nous confier vos projets fibre, bornes et vidéo. | Un expert de terrain, au cœur de vos réseaux. |
| `solutions.html` | Nos solutions fibre, bornes et vidéo · DMTO | Raccordement FTTH, FTTO pour pros et collectivités, audits optiques, SAV, bornes de recharge et vidéosurveillance : toutes les solutions DMTO. | Six solutions, une seule exigence. |
| `carriere.html` | Carrière · Rejoindre DMTO à Panazol (87) | Technicien fibre, électricien, vidéosurveillance : découvrez nos offres d'emploi ou envoyez votre candidature spontanée à DMTO. | Construisez votre avenir sur le terrain avec DMTO. |
| `contact.html` | Contact DMTO · Panazol (87) · 06 74 77 24 87 | Une question, un devis ou un dépannage ? Appelez le 06 74 77 24 87 ou écrivez-nous. Siège : 2 rue Antoine de Saint-Exupéry, 87350 Panazol. | Un renseignement, une intervention ? Parlons-en. |

Règles suivies : titre de 40 à 60 caractères, description de 120 à 160 caractères, un seul H1 par page.

## 2. Ce que contient le bloc SEO de chaque page

| Balise | Rôle |
|---|---|
| `<title>` | Titre affiché dans l'onglet et dans les résultats Google. |
| `meta description` | Texte affiché sous le titre dans Google. |
| `meta robots` | Autorise Google à indexer la page. |
| `link canonical` | Adresse officielle de la page (évite le contenu dupliqué). |
| `og:*` / `twitter:*` | Titre, texte et image affichés quand on partage le lien (WhatsApp, Facebook, LinkedIn, X). |
| `application/ld+json` | Fiche « entreprise locale » lisible par Google : nom, adresse, téléphone, e-mail, horaires, coordonnées GPS, année de création (2020), SIREN / TVA, zone d'intervention ; et fil d'Ariane sur les pages intérieures. |

## 3. Version anglaise

- Chaque page existe en anglais dans le dossier `en/` (`en/index.html`, `en/contact.html`…).
- Le bouton **FR / EN** du header ouvre la même page dans l'autre langue, à la même section.
- Chaque page déclare ses deux versions avec `hreflang` (fr, en, et x-default = français) :
  Google affiche ainsi la bonne langue selon le visiteur.
- Titres et descriptions anglais : ils sont dans le bloc SEO de chaque page de `en/`.
  Pour modifier une traduction, changez le texte directement dans le fichier anglais concerné.

## 4. Fichiers annexes

- `sitemap.xml` : liste des pages françaises et anglaises (avec leurs équivalences), à déclarer dans Google Search Console.
- `robots.txt` : autorise l'exploration et indique le sitemap.
- `favicon.svg`, `favicon.ico`, `assets/icons/` et `site.webmanifest` : icônes de l'onglet, de l'écran d'accueil mobile (Apple / Android).
- `assets/og-image.jpg` : image affichée quand on partage un lien du site (1200 × 630), commune à toutes les pages.
- `assets/img/` : photos de chantier DMTO en WebP (plusieurs tailles, le navigateur choisit la bonne).
- `assets/zone-intervention.geojson` : contours de la zone d'intervention (87, 23, 19, nord 24) pour la carte de la page Contact (`js/map.js`).
- `js/fiber.js` : animation du réseau de fibres (bleu #2BA8E0 / vert #8FD18A) en fond de l'accueil.

## 5. Si le domaine n'est pas `dmto.com`

Remplacez `https://dmto.com` par votre domaine dans les 10 pages HTML (5 françaises + 5 anglaises), `sitemap.xml` et `robots.txt`
(rechercher/remplacer dans votre éditeur).

## 6. Après la mise en ligne

1. Ajouter le site à **Google Search Console** et y envoyer `sitemap.xml`.
2. Créer ou mettre à jour la fiche **Google Business Profile** avec exactement le même nom, la même adresse
   et le même téléphone que sur le site (SARL DMTO · 2 rue Antoine de Saint-Exupéry, 87350 Panazol · 06 74 77 24 87),
   les mêmes horaires (lun – ven · 9 h – 12 h / 13 h – 16 h) et la même zone (Haute-Vienne, Creuse, Corrèze, nord de la Dordogne).
3. Tester les données structurées sur <https://search.google.com/test/rich-results>.
4. Tester l'aperçu de partage en envoyant le lien dans WhatsApp.
5. Les photos de chantier DMTO sont déjà en place ; les dernières photos d'illustration (bornes, vidéosurveillance, types de bâtiments, page Carrière, page Contact) peuvent être remplacées par les vôtres au fil des chantiers.
