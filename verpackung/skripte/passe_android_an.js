#!/usr/bin/env node
/*
 * passe_android_an.js – kleine Anpassungen am erzeugten Android-Projekt.
 * Wird nach "npx cap add android" aufgerufen und kann gefahrlos mehrfach laufen.
 *
 * 1. AndroidManifest.xml: Bildschirmausrichtung "sensorLandscape" (Querformat),
 *    damit das 16:9-Spiel nicht im Hochformat gedreht wird.
 * 2. AndroidManifest.xml: Internet-Recht (INTERNET) sicherstellen, damit der
 *    Online-Multiplayer in der APK Verbindungen aufbauen darf.
 * 3. styles.xml: Vollbild für AppTheme.NoActionBar (Statusleiste ausblenden).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const projekt = path.resolve(__dirname, '..', 'android', 'android');

function meldung(text) { console.log('[Android] ' + text); }

function passeManifestAn() {
  const datei = path.join(projekt, 'app', 'src', 'main', 'AndroidManifest.xml');
  if (!fs.existsSync(datei)) {
    meldung('WARNUNG: AndroidManifest.xml nicht gefunden: ' + datei);
    return;
  }
  let text = fs.readFileSync(datei, 'utf8');
  if (text.includes('android:screenOrientation')) {
    meldung('AndroidManifest.xml: Ausrichtung ist schon gesetzt.');
    return;
  }
  // In der <activity ...> den Eintrag ergänzen.
  const neu = text.replace(/(<activity\b[^>]*?)(\s*>)/, '$1\n            android:screenOrientation="sensorLandscape"$2');
  if (neu === text) {
    meldung('WARNUNG: <activity> in AndroidManifest.xml nicht gefunden.');
    return;
  }
  fs.writeFileSync(datei, neu, 'utf8');
  meldung('AndroidManifest.xml: Querformat (sensorLandscape) eingetragen.');
}

function sichereInternetRecht() {
  const datei = path.join(projekt, 'app', 'src', 'main', 'AndroidManifest.xml');
  if (!fs.existsSync(datei)) {
    meldung('WARNUNG: AndroidManifest.xml nicht gefunden: ' + datei);
    return;
  }
  let text = fs.readFileSync(datei, 'utf8');
  // Bereits vorhanden (z. B. aus der Capacitor-Vorlage)? Dann nichts tun.
  if (/android\.permission\.INTERNET/.test(text)) {
    meldung('AndroidManifest.xml: Internet-Recht ist schon vorhanden.');
    return;
  }
  if (!text.includes('</manifest>')) {
    meldung('WARNUNG: </manifest> in AndroidManifest.xml nicht gefunden (Internet-Recht fehlt).');
    return;
  }
  text = text.replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>');
  fs.writeFileSync(datei, text, 'utf8');
  meldung('AndroidManifest.xml: Internet-Recht (INTERNET) eingetragen.');
}

function passeStylesAn() {
  const datei = path.join(projekt, 'app', 'src', 'main', 'res', 'values', 'styles.xml');
  if (!fs.existsSync(datei)) {
    meldung('WARNUNG: styles.xml nicht gefunden: ' + datei);
    return;
  }
  let text = fs.readFileSync(datei, 'utf8');
  if (text.includes('android:windowFullscreen')) {
    meldung('styles.xml: Vollbild ist schon gesetzt.');
    return;
  }
  // Nur im Stil AppTheme.NoActionBar ergänzen.
  const regex = /(<style\s+name="AppTheme\.NoActionBar"[^>]*>)([\s\S]*?)(<\/style>)/;
  if (!regex.test(text)) {
    meldung('WARNUNG: Stil AppTheme.NoActionBar nicht gefunden (Vollbild nicht gesetzt).');
    return;
  }
  text = text.replace(regex, '$1$2        <item name="android:windowFullscreen">true</item>\n    $3');
  fs.writeFileSync(datei, text, 'utf8');
  meldung('styles.xml: Vollbild eingetragen.');
}

if (!fs.existsSync(projekt)) {
  console.error('FEHLER: Android-Projekt nicht gefunden: ' + projekt);
  console.error('Bitte zuerst "npx cap add android" im Ordner verpackung/android ausführen.');
  process.exit(1);
}
passeManifestAn();
sichereInternetRecht();
passeStylesAn();
