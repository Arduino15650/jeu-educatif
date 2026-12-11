#!/bin/sh
# Installe le lancement automatique de M Chute Libre au démarrage du Raspberry Pi.
DIR="$(cd "$(dirname "$0")" && pwd)"
chmod +x "$DIR/lancer-borne.sh"
mkdir -p "$HOME/.config/autostart"
cat > "$HOME/.config/autostart/m-chute-libre.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=M Chute Libre
Exec=$DIR/lancer-borne.sh
X-GNOME-Autostart-enabled=true
EOF
echo "C'est fait : M Chute Libre se lancera tout seul au prochain démarrage."
echo "Pour annuler : rm ~/.config/autostart/m-chute-libre.desktop"