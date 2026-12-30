# Tracker

App Android pour noter ses repas, ses séances et son poids. Tout reste sur le téléphone : pas de compte, pas de serveur, pas de publicité.

- **Repas** : la journée s'affiche comme une barre d'haltérophilie, chaque repas y charge un disque. 92 plats déjà prêts estimés par taille de portion, plats personnels, 148 aliments pesés, scan de code-barres
- **Sport** : séance proposée, 50 exercices montrés par un bonhomme animé, minuteur de repos, objectif suivant, records et bilan de fin
- **Évolution** : poids lissé, calories sur 14 jours, régularité, progression, et objectif calorique recalculé d'après ce que tu manges et ton poids réel
- **Recettes** : 50 idées avec leurs apports, et une liste de courses
- Français et anglais, thème clair, sombre ou automatique, sauvegarde automatique

Les aliments et la plupart des plats viennent de la table [Ciqual 2025](https://ciqual.anses.fr) (Anses). Les autres plats et les recettes sont des estimations. Les produits scannés viennent d'[Open Food Facts](https://world.openfoodfacts.org), seule fonction qui utilise Internet.

## Développement

```bash
git clone https://github.com/Supernova59/tracker-app.git
cd tracker-app
npm install
npm run dev      # app dans le navigateur
npm test         # tests unitaires
npm run e2e      # parcours complets dans un navigateur (npx playwright install chromium, une fois)
npm run lint
npm run android  # compile et copie l'app dans le projet Android
```

Avec un téléphone branché ou un émulateur, `node e2e/android.mjs` essaie l'APK de test : bouton retour, notification, caméra, fichiers. **Il désinstalle l'app avant et après** : ne le lance pas sur un téléphone qui contient tes données.

## Organisation du code

- `src/pages` : un fichier par écran, `src/components` : leurs morceaux
- `src/lib` : les calculs, sans interface, couverts par `tests/`
- `src/data` : aliments, plats, recettes, exercices, gestes animés et textes des deux langues
- `src/lib/native.js` : tout ce qui parle à Android

## Publier une version

À faire une seule fois, pour créer la clé de signature :

```bash
keytool -genkeypair -v -keystore tracker.jks -alias tracker -keyalg RSA -keysize 4096 -validity 10000
gh secret set ANDROID_KEYSTORE_BASE64 --body "$(base64 -w0 tracker.jks)"
gh secret set ANDROID_KEYSTORE_PASSWORD
```

Garde `tracker.jks` et son mot de passe en lieu sûr, hors du dépôt : sans eux, plus aucune mise à jour ne pourra s'installer par-dessus l'app.

Ensuite, pour chaque version :

```bash
git tag v2.0.0
git push origin v2.0.0
```

GitHub Actions compile l'APK signé et le publie dans les releases.

## Passer de la V1 à la V2

La V2 a un nouvel identifiant : elle s'installe à côté de la V1, sans reprendre ses données. Un export JSON de la V1 peut être importé dans la V2.
