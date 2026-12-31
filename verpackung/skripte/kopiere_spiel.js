#!/usr/bin/env node
/*
 * kopiere_spiel.js – kopiert das Spiel für die Verpackung.
 *
 * Benutzung:
 *   node kopiere_spiel.js <Zielordner>            "Paket-Modus" (für Electron)
 *       → <Ziel>/spiel/...            (kompletter Inhalt von spiel/)
 *       → <Ziel>/assets/held/...      (Heldenbilder, falls das Spiel sie über ../assets lädt)
 *       → <Ziel>/spiel/assets/held/... (dasselbe noch einmal innerhalb von spiel/)
 *     Beide Orte werden gefüllt, damit das Spiel unabhängig davon funktioniert,
 *     ob es "assets/held/..." oder "../assets/held/..." schreibt.
 *
 *   node kopiere_spiel.js <Zielordner> --flach     "Flach-Modus" (für Capacitor/Android)
 *       → <Ziel>/index.html, <Ziel>/engine/..., <Ziel>/daten/...  (Inhalt von spiel/ direkt in <Ziel>)
 *       → <Ziel>/assets/held/...      (Heldenbilder)
 *     Hinweis: Für Android muss das Spiel die Heldenbilder über "assets/held/..."
 *     (relativ zu index.html) laden. Steht im Spiel "../assets", gibt das Skript
 *     eine Warnung aus.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const WURZEL = path.resolve(__dirname, '..', '..');
const SPIEL = path.join(WURZEL, 'spiel');
const ASSETS = path.join(WURZEL, 'assets');

// Dateien und Ordner, die nicht mit ins Paket sollen.
const AUSLASSEN = new Set(['VERTRAG.md', 'node_modules', '.git', 'README.md', '.DS_Store']);

function kopiereOrdner(von, nach, auslassen) {
  if (!fs.existsSync(von)) return 0;
  fs.mkdirSync(nach, { recursive: true });
  let anzahl = 0;
  for (const eintrag of fs.readdirSync(von, { withFileTypes: true })) {
    if (auslassen && auslassen.has(eintrag.name)) continue;
    const quelle = path.join(von, eintrag.name);
    const ziel = path.join(nach, eintrag.name);
    if (eintrag.isDirectory()) {
      anzahl += kopiereOrdner(quelle, ziel, auslassen);
    } else if (eintrag.isFile()) {
      fs.copyFileSync(quelle, ziel);
      anzahl++;
    }
  }
  return anzahl;
}

function sucheNachElternPfad(ordner) {
  // Prüft, ob eine JS-Datei im Spiel "../assets" verwendet.
  let treffer = [];
  (function lauf(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!AUSLASSEN.has(e.name)) lauf(p); }
      else if (/\.(js|html|css)$/.test(e.name)) {
        const text = fs.readFileSync(p, 'utf8');
        if (text.includes('../assets')) treffer.push(path.relative(WURZEL, p));
      }
    }
  })(ordner);
  return treffer;
}

function main() {
  const zielArg = process.argv[2];
  if (!zielArg) {
    console.error('FEHLER: Bitte einen Zielordner angeben.');
    process.exit(1);
  }
  const flach = process.argv.includes('--flach');
  const ziel = path.resolve(process.cwd(), zielArg);

  if (!fs.existsSync(path.join(SPIEL, 'index.html'))) {
    console.error('FEHLER: spiel/index.html fehlt. Das Spiel ist noch nicht gebaut.');
    process.exit(1);
  }

  const helden = path.join(ASSETS, 'held');
  let anzahl = 0;
  if (flach) {
    // Inhalt von spiel/ direkt nach ziel/
    anzahl += kopiereOrdner(SPIEL, ziel, AUSLASSEN);
    if (fs.existsSync(helden)) anzahl += kopiereOrdner(helden, path.join(ziel, 'assets', 'held'));
    const elternPfad = sucheNachElternPfad(SPIEL);
    if (elternPfad.length) {
      console.warn('WARNUNG: Diese Dateien verwenden "../assets": ' + elternPfad.join(', '));
      console.warn('         Auf Android (Capacitor, Web-Root = www/) funktionieren solche Pfade nicht.');
      console.warn('         Bitte im Spiel "assets/held/..." statt "../assets/held/..." verwenden.');
    }
  } else {
    anzahl += kopiereOrdner(SPIEL, path.join(ziel, 'spiel'), AUSLASSEN);
    if (fs.existsSync(helden)) {
      anzahl += kopiereOrdner(helden, path.join(ziel, 'assets', 'held'));
      anzahl += kopiereOrdner(helden, path.join(ziel, 'spiel', 'assets', 'held'));
    }
  }
  console.log('Kopiert: ' + anzahl + ' Dateien nach ' + ziel + (flach ? ' (flach)' : ' (Paket)'));
}

main();
