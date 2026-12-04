#!/bin/bash
# La Vigie des Risques — installation sur Mac (double-clic)
cd "$(dirname "$0")" || exit 1
clear
NOM="La Vigie des Risques"
pause() { echo; read -n1 -r -p "Appuyez sur une touche pour fermer cette fenêtre..."; echo; }
erreur() { echo; echo "❌ $1"; echo "   ➜ $2"; pause; exit 1; }

echo "=================================================="
echo "     $NOM — installation sur Mac"
echo "=================================================="
echo

echo "Étape 1/4 : vérification de Node.js..."
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
NODE_OK=0
if command -v node >/dev/null 2>&1; then
  MAJ=$(node -v | sed 's/^v//' | cut -d. -f1)
  [ "$MAJ" -ge 18 ] 2>/dev/null && NODE_OK=1
fi
if [ $NODE_OK -eq 0 ]; then
  echo "   Node.js est absent ou trop ancien. Téléchargement de Node.js 22 (compatible macOS 12)..."
  PKG=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | awk '/\.pkg$/{print $2}' | head -1)
  [ -z "$PKG" ] && erreur "Impossible de joindre nodejs.org." "Vérifiez Internet, ou installez Node.js 22 depuis https://nodejs.org puis relancez ce fichier."
  curl -fL --progress-bar -o "/tmp/$PKG" "https://nodejs.org/dist/latest-v22.x/$PKG" || erreur "Téléchargement de Node.js échoué." "Relancez ce fichier ; si ça recommence, installez Node.js 22 depuis https://nodejs.org."
  echo "   Le Mac va vous demander votre mot de passe de session pour installer Node.js."
  sudo installer -pkg "/tmp/$PKG" -target / || erreur "Installation de Node.js échouée." "Double-cliquez sur /tmp/$PKG pour l'installer à la main, puis relancez ce fichier."
fi
echo "   ✔ Node.js $(node -v)"
echo

echo "Étape 2/4 : téléchargement des composants (quelques minutes, ~300 Mo)..."
npm install --no-audit --no-fund || erreur "Le téléchargement des composants a échoué." "Vérifiez la connexion Internet et relancez ce fichier."
echo "   ✔ Composants prêts"
echo

echo "Étape 3/4 : construction de l'application..."
npx electron-builder --mac dir || erreur "La construction a échoué." "Faites une capture de cette fenêtre et envoyez-la à Claude."
APP=$(ls -d dist/mac*/"$NOM.app" 2>/dev/null | head -1)
[ -z "$APP" ] && erreur "Application introuvable après construction." "Envoyez une capture de cette fenêtre à Claude."
echo "   ✔ Application construite"
echo

echo "Étape 4/4 : copie dans le dossier Applications..."
rm -rf "/Applications/$NOM.app" 2>/dev/null
cp -R "$APP" /Applications/ || erreur "Copie impossible dans Applications." "Glissez vous-même « $APP » dans le dossier Applications."
xattr -dr com.apple.quarantine "/Applications/$NOM.app" 2>/dev/null
echo "   ✔ Installée dans Applications"
echo
echo "✅ Installation terminée ! L'application va s'ouvrir."
echo "   Vos données : ~/Library/Application Support/$NOM"
open "/Applications/$NOM.app"
pause
