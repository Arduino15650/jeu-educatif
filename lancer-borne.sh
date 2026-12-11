#!/bin/sh
# Lance M Chute Libre en plein écran sur le Raspberry Pi (Chromium en mode kiosque).
# Pour quitter : Alt+F4.
DIR="$(cd "$(dirname "$0")" && pwd)"
BROWSER="$(command -v chromium-browser || command -v chromium)"
if [ -z "$BROWSER" ]; then
  echo "Chromium est introuvable. Installe-le avec : sudo apt install chromium-browser"
  exit 1
fi
# Cache le curseur de la souris s'il est installé (sudo apt install unclutter).
command -v unclutter >/dev/null && unclutter -idle 1 &
exec "$BROWSER" --kiosk --noerrdialogs --disable-infobars --no-first-run \
  --disable-session-crashed-bubble --disable-translate \
  --autoplay-policy=no-user-gesture-required \
  --check-for-update-interval=31536000 \
  "file://$DIR/index.html?lite"