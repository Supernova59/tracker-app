#!/usr/bin/env bash
# À lancer une seule fois, depuis le dossier du projet : bash scripts/cle-signature.sh
# Crée la clé qui signe l'app et la confie aux secrets GitHub. Ensuite, chaque version
# s'installe par-dessus la précédente, sans rien désinstaller.
set -euo pipefail

dossier="${TRACKER_CLE:-$HOME/tracker-cle}"
cle="$dossier/tracker.p12"

for outil in openssl gh; do
  command -v "$outil" >/dev/null || { echo "Il manque « $outil ». Installe-le puis relance."; exit 1; }
done
gh auth status >/dev/null 2>&1 || { echo "Connecte-toi d'abord à GitHub : gh auth login"; exit 1; }
# Refaire une clé empêcherait toute mise à jour des apps déjà installées.
if [ -e "$cle" ]; then
  echo "Une clé existe déjà dans $dossier : je n'y touche pas."
  echo "Pour la renvoyer à GitHub : bash scripts/cle-signature.sh envoyer"
  [ "${1:-}" = envoyer ] || exit 1
elif gh secret list | grep -q '^ANDROID_KEYSTORE_BASE64'; then
  echo "GitHub a déjà une clé, mais elle n'est pas dans $dossier."
  echo "Retrouve-la plutôt que d'en refaire une : une nouvelle clé bloquerait les mises à jour."
  exit 1
else
  umask 077
  mkdir -p "$dossier"
  openssl rand -hex 24 > "$dossier/mot-de-passe.txt"
  provisoire="$(mktemp -d)"
  trap 'rm -rf "$provisoire"' EXIT
  openssl req -x509 -newkey rsa:4096 -sha256 -days 10000 -nodes -subj '/CN=Tracker' \
    -keyout "$provisoire/cle.pem" -out "$provisoire/certificat.pem" 2>/dev/null
  openssl pkcs12 -export -name tracker -inkey "$provisoire/cle.pem" -in "$provisoire/certificat.pem" \
    -out "$cle" -passout "file:$dossier/mot-de-passe.txt"
fi

base64 < "$cle" | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64
tr -d '\n' < "$dossier/mot-de-passe.txt" | gh secret set ANDROID_KEYSTORE_PASSWORD

echo
echo "C'est fait. La clé et son mot de passe sont dans : $dossier"
echo "Copie ce dossier ailleurs (disque externe). S'il est perdu, plus aucune mise à jour"
echo "ne pourra s'installer par-dessus l'app. Ne le mets jamais dans le dépôt."
