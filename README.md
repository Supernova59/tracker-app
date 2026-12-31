# Tracker

App Android pour noter ses repas, ses séances et son poids. Tout reste sur le téléphone : pas de compte, pas de serveur, pas de publicité.

- **Repas** : la journée s'affiche comme une barre d'haltérophilie, chaque repas y charge un disque. 92 plats déjà prêts estimés par taille de portion, plats personnels, 148 aliments pesés, scan de code-barres
- **Une phrase suffit** : « hier soir raclette et 2 verres de vin, ce midi un kebab » devient des repas chiffrés, au bon jour. Écrit ou dicté, analysé sur le téléphone, sans Internet. Les mots inconnus s'apprennent en un geste
- **Sport** : 50 exercices montrés par un mannequin en 3D qu'on fait tourner au doigt, muscles qui travaillent en couleur, mode guidé plein écran avec chrono de gainage, minuteur de repos, objectif suivant, records et bilan de fin
- **Ton corps** : une carte 3D des muscles prêts, en récupération ou fatigués, et une séance composée sur mesure selon le temps et le matériel
- **Évolution** : poids lissé, calories sur 14 jours, régularité, progression, et objectif calorique recalculé d'après ce que tu manges et ton poids réel
- **Recettes** : 50 idées avec leurs apports, et une liste de courses
- **Écran d'accueil** : widget avec les calories restantes, raccourcis sur l'icône
- Français et anglais (la phrase se dit en français), thème clair, sombre ou automatique, sauvegarde automatique

Les aliments et la plupart des plats viennent de la table [Ciqual 2025](https://ciqual.anses.fr) (Anses). Les autres plats et les recettes sont des estimations. Les produits scannés viennent d'[Open Food Facts](https://world.openfoodfacts.org), seule fonction qui utilise Internet avec la recherche de mise à jour, lancée à la main. La dictée passe par le service vocal du téléphone, qui peut s'en servir aussi.

## Développement

```bash
git clone https://github.com/Supernova59/tracker-app.git
cd tracker-app
npm install
npm run dev      # app dans le navigateur
npm test         # tests unitaires
npm run e2e      # parcours complets dans un navigateur (npx playwright install chromium, une fois)
npm run lint
npm run vignettes # refait les images des exercices (après un changement de geste)
npm run android  # compile et copie l'app dans le projet Android
```

Avec un téléphone branché ou un émulateur, `node e2e/android.mjs` essaie l'APK de test : bouton retour, notification, caméra, 3D, widget, fichiers. **Il désinstalle l'app avant et après** : ne le lance pas sur un téléphone qui contient tes données.

## Organisation du code

- `src/pages` : un fichier par écran, `src/components` : leurs morceaux
- `src/lib` : les calculs, sans interface, couverts par `tests/`
- `src/data` : aliments, plats, recettes, exercices, gestes animés et textes des deux langues
- `src/three` : la 3D. `flesh.js` sculpte le corps à partir d'ellipsoïdes, `mannequin.js` l'articule et construit le matériel, `stage.js` gère lumière et caméra
- `src/lib/phrase.js` : la compréhension des phrases, `src/lib/coach.js` : récupération et séances sur mesure
- `src/lib/native.js` : tout ce qui parle à Android, avec `android/app/src/main/java` (widget, dictée, thème)

## Publier une version

À faire une seule fois, depuis un ordinateur où `gh` est connecté à GitHub (Linux, macOS ou WSL) :

```bash
bash scripts/cle-signature.sh
```

Le script crée la clé de signature dans `~/tracker-cle` et la confie aux secrets GitHub. Copie ce dossier en lieu sûr, hors du dépôt : sans lui, plus aucune mise à jour ne pourra s'installer par-dessus l'app.

Ensuite, pour chaque version :

```bash
git tag v2.2.0
git push origin v2.2.0
```

GitHub Actions compile l'APK signé et le publie dans les releases. Dans l'app, Profil puis « Chercher une mise à jour » le propose.

Un APK de test (artefact des vérifications) a une autre signature : il faut le désinstaller, après un export, avant d'installer la première version publiée.

## Passer de la V1 à la V2

La V2 a un nouvel identifiant : elle s'installe à côté de la V1, sans reprendre ses données. Un export JSON de la V1 peut être importé dans la V2.
