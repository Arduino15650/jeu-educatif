#!/bin/sh
# Lance M Chute Libre en plein écran sur le Raspberry Pi (Chromium en mode kiosque).
# Utilise le serveur du Pi s'il tourne (contenu toujours à jour), sinon ouvre directement les fichiers.
# Pour quitter : Alt+F4.
DIR="$(cd "$(dirname "$0")" && pwd)"
BROWSER="$(command -v chromium-browser || command -v chromium)"
if [ -z "$BROWSER" ]; then
  echo "Chromium est introuvable. Installe-le avec : sudo apt install chromium"
  exit 1
fi

URL="file://$DIR/index.html?lite"
# Attend le serveur jusqu'à 20 secondes (il démarre en même temps que le Pi).
i=0
while [ $i -lt 20 ]; do
  if command -v curl >/dev/null && curl -s -o /dev/null http://localhost:8080/api/statut; then
    URL="http://localhost:8080/index.html?lite"
    break
  fi
  i=$((i + 1))
  sleep 1
done

# Cache le curseur de la souris s'il est installé (sudo apt install unclutter).
command -v unclutter >/dev/null && unclutter -idle 1 &
exec "$BROWSER" --kiosk --noerrdialogs --disable-infobars --no-first-run \
  --disable-session-crashed-bubble --disable-translate \
  --autoplay-policy=no-user-gesture-required \
  --check-for-update-interval=31536000 \
  "$URL"
