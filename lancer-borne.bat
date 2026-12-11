@echo off
rem Lance Mots Chute Libre en plein ecran (mode kiosque de Microsoft Edge). Alt+F4 pour quitter.
start "" msedge --kiosk "%~dp0index.html" --edge-kiosk-type=fullscreen --no-first-run --autoplay-policy=no-user-gesture-required
