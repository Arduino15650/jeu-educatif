#!/bin/sh
# Installe M Chute Libre sur le Raspberry Pi :
#   1. le serveur du jeu (démarre tout seul, sert le jeu et l'éditeur, enregistre le contenu) ;
#   2. le lancement automatique du jeu en plein écran au démarrage.
# Usage : ./installer-raspberry.sh   (on peut le relancer sans risque)
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
USER_NAME="$(id -un)"
chmod +x "$DIR/lancer-borne.sh"

# ---------- Node.js (pour le serveur)
if ! command -v node >/dev/null 2>&1; then
  echo "Installation de Node.js…"
  sudo apt update && sudo apt install -y nodejs
fi
NODE="$(command -v node)"
echo "Node.js : $($NODE --version)"

# ---------- Mot de passe de l'éditeur
CONFIG="$DIR/serveur/config.json"
if [ ! -f "$CONFIG" ]; then
  echo ""
  echo "Choisis un mot de passe pour enregistrer depuis l'éditeur (depuis un PC, une tablette…)."
  echo "Laisse vide pour n'autoriser l'enregistrement que depuis le Pi lui-même."
  printf "Mot de passe : "
  stty -echo 2>/dev/null || true
  read -r MDP
  stty echo 2>/dev/null || true
  echo ""
  MDP_JSON=$(printf '%s' "$MDP" | sed 's/\\/\\\\/g; s/"/\\"/g')
  printf '{\n  "port": 8080,\n  "motDePasse": "%s"\n}\n' "$MDP_JSON" > "$CONFIG"
  chmod 600 "$CONFIG"
fi

# ---------- Service : le serveur démarre avec le Pi et redémarre s'il s'arrête
sudo tee /etc/systemd/system/m-chute-libre.service >/dev/null <<EOF
[Unit]
Description=M Chute Libre - serveur du jeu
After=network.target

[Service]
User=$USER_NAME
WorkingDirectory=$DIR
ExecStart=$NODE $DIR/serveur/serveur.js
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable m-chute-libre.service
sudo systemctl restart m-chute-libre.service

# ---------- Lancement automatique du jeu en plein écran
mkdir -p "$HOME/.config/autostart"
cat > "$HOME/.config/autostart/m-chute-libre.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=M Chute Libre
Exec=$DIR/lancer-borne.sh
X-GNOME-Autostart-enabled=true
EOF

IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
echo ""
echo "C'est fait !"
echo "  - Le serveur tourne et redémarrera tout seul avec le Pi."
echo "  - Le jeu se lancera en plein écran au prochain démarrage."
echo "  - Éditeur, depuis un autre appareil du même réseau : http://${IP:-adresse-du-pi}:8080/editeur.html"
echo ""
echo "Commandes utiles :"
echo "  état du serveur   : systemctl status m-chute-libre"
echo "  journal           : journalctl -u m-chute-libre -f"
echo "  changer le mot de passe : modifier $CONFIG puis sudo systemctl restart m-chute-libre"
echo "  tout désinstaller : sudo systemctl disable --now m-chute-libre && rm ~/.config/autostart/m-chute-libre.desktop"
