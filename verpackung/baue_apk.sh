#!/usr/bin/env bash
# baut Auraland als Android-App (APK) mit Capacitor + Gradle.
# Aufruf:  bash verpackung/baue_apk.sh   (aus dem Projektordner)
# Voraussetzungen: Node 24+, Java (JDK 21 oder neuer), Android SDK (API 37).
set -e

cd "$(dirname "$0")"

echo "== Auraland: Android-APK bauen =="

if [ ! -f "../spiel/index.html" ]; then
  echo "FEHLER: ../spiel/index.html fehlt. Bitte zuerst das Spiel bauen."
  exit 1
fi

echo "--> Werkzeuge prüfen"
if ! command -v node >/dev/null 2>&1; then
  echo "FEHLER: Node.js fehlt. Bitte Node 24 oder neuer installieren."
  exit 1
fi
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 24 ]; then
  echo "FEHLER: Capacitor 9 braucht Node 24 oder neuer. Gefunden: $(node -v)"
  exit 1
fi
if ! command -v java >/dev/null 2>&1; then
  echo "FEHLER: Java fehlt. Bitte Android Studio installieren (bringt Java mit) oder JDK 21 installieren."
  echo "        Ohne Android Studio / Android SDK kann die APK nicht gebaut werden."
  exit 1
fi
if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  echo "FEHLER: ANDROID_HOME (oder ANDROID_SDK_ROOT) ist nicht gesetzt."
  echo "        Bitte Android Studio installieren und das Android SDK einrichten."
  exit 1
fi

echo "--> 1/5 Spieldateien nach verpackung/android/www kopieren"
node skripte/kopiere_spiel.js android/www --flach

cd android

if [ ! -d node_modules ]; then
  echo "--> 2/5 Abhängigkeiten installieren (Capacitor)"
  npm install
else
  echo "--> 2/5 Abhängigkeiten sind schon installiert"
fi

if [ ! -d android ]; then
  echo "--> 3/5 Android-Projekt anlegen (npx cap add android)"
  npx cap add android
else
  echo "--> 3/5 Android-Projekt ist schon vorhanden"
fi
node ../skripte/passe_android_an.js

echo "--> 4/5 Web-Dateien mit dem Android-Projekt abgleichen (npx cap sync android)"
npx cap sync android

echo "--> 5/5 APK bauen (Gradle; lädt beim ersten Mal viele Bibliotheken)"
cd android
./gradlew assembleDebug

echo "Fertig! Die APK sollte hier liegen:"
ls -lh app/build/outputs/apk/debug/app-debug.apk 2>/dev/null || echo "  (app/build/outputs/apk/debug/app-debug.apk nicht gefunden – bitte Ausgabe prüfen)"
