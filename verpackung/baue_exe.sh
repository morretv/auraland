#!/usr/bin/env bash
# baut Auraland als Windows-Programm (EXE) mit Electron.
# Aufruf:  bash verpackung/baue_exe.sh   (aus dem Projektordner oder von überall)
set -e

cd "$(dirname "$0")"
PROJEKT="$(pwd)"

echo "== Auraland: Windows-EXE bauen =="

if [ ! -f "../spiel/index.html" ]; then
  echo "FEHLER: ../spiel/index.html fehlt. Bitte zuerst das Spiel bauen."
  exit 1
fi

echo "--> 1/4 Spieldateien nach verpackung/electron kopieren"
node skripte/kopiere_spiel.js electron

cd electron

if [ ! -d node_modules ]; then
  echo "--> 2/4 Abhängigkeiten installieren (Electron + electron-builder, dauert beim ersten Mal)"
  npm install
else
  echo "--> 2/4 Abhängigkeiten sind schon installiert"
fi

echo "--> 3/4 Windows-EXE bauen (lädt beim ersten Mal Electron und NSIS herunter)"
if npm run dist:win; then
  echo "--> 4/4 Ergebnis: Installationsprogramm"
  ls -lh dist/Auraland-Setup-*.exe
  echo "Fertig! Die Setup-EXE liegt in: $PROJEKT/electron/dist/"
else
  echo ""
  echo "HINWEIS: Der Installer (NSIS) konnte nicht gebaut werden."
  echo "Auf Linux fehlt dafür meist das Programm Wine; auf Windows funktioniert es direkt."
  echo "Versuche deshalb das portable ZIP-Paket (enthält Auraland.exe zum direkten Starten) ..."
  rm -f dist/Auraland-Setup-*.exe dist/*.nsis.7z
  if ! npm run dist:win:zip; then
    echo ""
    echo "HINWEIS: Auch das ZIP-Paket konnte nicht gebaut werden."
    echo "Haeufige Ursache: Der Projektordner liegt auf einem Netzlaufwerk oder einer virtuellen"
    echo "Festplatte, auf der das Packprogramm (7za) nicht schreiben kann (Fehler E_INVALIDARG)."
    echo "Loesung: Den Ordner auf die lokale Festplatte kopieren (z. B. C:\\Users\\DEINNAME\\auraland)"
    echo "und dort erneut versuchen. Oder den fertigen Ordner verpackung/electron/dist/win-unpacked"
    echo "von Hand als ZIP packen - darin liegt Auraland.exe zum direkten Starten."
    exit 1
  fi
  echo "--> 4/4 Ergebnis: portables ZIP-Paket"
  ls -lh dist/Auraland-Windows-x64.zip
  echo "Fertig! Entpacke die ZIP auf Windows und starte Auraland.exe."
  echo "Datei: $PROJEKT/electron/dist/Auraland-Windows-x64.zip"
fi
