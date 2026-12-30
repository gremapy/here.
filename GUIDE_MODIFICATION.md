# Guide de modification
Chercher `TODO: MODIFIER ICI` dans tout le dossier.

| Fichier | Rôle | Ce que tu peux changer |
|---|---|---|
| `index.html` | Point d'entrée | Titre de l'onglet |
| `src/styles/tokens.css` | Charte | Codes HEX, duos, police |
| `src/styles/app.css` | Mise en page | Tailles, tiroirs, barres |
| `src/data/places.js` | Lieu | Textes, photos, audio, GPS |
| `src/data/localRecommendations.js` | Adresses | Noms, horaires, adresses, GPS |
| `src/components/BrandMarks.js` | Logos | Tes SVG exportés |
| `src/components/Scene3D.js` | Scène | Position des repères (`left`, `top`) |
| `src/components/LocalGuideView.js` | Guide | Carte et itinéraire |
| `src/components/MemoriesView.js` | Souvenirs | Photo, anecdote, export |
| `src/app.js` | Navigation | Menu, boussole, recherche |

- **Photos** : les déposer dans `assets/archives/`, puis ajouter leur chemin dans `photos`.
- **Décor** : remplacer `assets/panorama.jpg` (même nom) par un panorama 360° au format 2:1.
- **Logos** : dans Illustrator, vectoriser le texte, exporter en SVG, coller dans `BrandMarks.js` en gardant `viewBox` et sans couleurs fixes.
- **Audio** : déposer un MP3 dans `assets/audio/`, renseigner `audio`, et garder `anecdote` identique (c'est la transcription).

## À vérifier avant le rendu
- Charte : sur tes planches, les HEX du jaune pastel et du crème semblent inversés (`#FAF1E8` est un crème, `#FFED80` un jaune). Les aplats diffèrent aussi des HEX imprimés (profil colorimétrique probable).
- Police : Aptos si installée ou déposée dans `assets/fonts/` (`Aptos.ttf`, `Aptos-SemiBold.ttf`, `Aptos-Bold.ttf`, `Aptos-Black.ttf`), sinon Figtree.
- Les images fournies sont découpées de tes maquettes, donc en basse définition.
