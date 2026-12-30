# Tracker

App Android de suivi des repas, de la muscu et du poids. Tout reste sur le téléphone : pas de compte, pas de serveur.

- **Repas** : plats déjà prêts estimés par taille de portion, plats personnels avec ta vraie portion, ou aliments pesés, scannés ou en favoris
- **Sport** : routines, séries préremplies avec la dernière séance, exercices en kg, répétitions ou minutes, et un bonhomme animé qui montre 42 gestes. Minuteur de repos et objectif proposé pour la séance suivante
- **Évolution** : bilan des 7 derniers jours, courbes de poids et de progression, objectif calorique ajusté à l'évolution réelle du poids
- **Recettes** : 50 idées avec leurs apports, et une liste de courses depuis les favoris
- Français et anglais, mode sombre, sauvegarde en JSON

Les aliments et la plupart des plats viennent de la table [Ciqual 2025](https://ciqual.anses.fr) (Anses). Les autres plats et les recettes sont des estimations. Les produits scannés viennent d'[Open Food Facts](https://world.openfoodfacts.org), seule fonction qui utilise Internet.

## Développement

```bash
git clone https://github.com/Supernova59/tracker-app.git
cd tracker-app
npm install
npm run dev      # app dans le navigateur
npm test         # tests
npm run lint
npm run android  # compile et copie l'app dans le projet Android
```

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
