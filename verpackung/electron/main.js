/*
 * main.js – Electron-Hauptprozess für Auraland (Windows-Programm).
 *
 * Aufgabe: ein Fenster öffnen und darin spiel/index.html laden.
 * Das Spiel selbst läuft im Renderer (Chromium) und braucht kein Node.js.
 * Deshalb ist die Node-Integration im Fenster abgeschaltet (Sicherheit).
 */
'use strict';

const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// Audio darf auch ohne erneuten Klick starten, sobald das Fenster den Fokus hat.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Nur eine Instanz des Programms erlauben.
const eineInstanz = app.requestSingleInstanceLock();
if (!eineInstanz) {
  app.quit();
}

/**
 * Liefert den Pfad zur Startdatei des Spiels.
 * - Entwicklungsmodus (npm start): ../../spiel/index.html
 * - Gebaute App: resources/spiel/index.html (über extraResources kopiert)
 */
function spielPfad() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'spiel', 'index.html');
  }
  return path.join(__dirname, '..', '..', 'spiel', 'index.html');
}

let hauptFenster = null;

function zeigeFehlerFenster(fenster, text) {
  const html =
    '<html><body style="margin:0;background:#1b1d2a;color:#fff;font:16px sans-serif;' +
    'display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">' +
    '<div><h2>Auraland konnte nicht gestartet werden</h2><p>' +
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;') +
    '</p></div></body></html>';
  fenster.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}

function erstelleFenster() {
  hauptFenster = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 640,
    minHeight: 360,
    useContentSize: true,
    backgroundColor: '#1b1d2a',
    title: 'Auraland',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: false
    }
  });

  // Kein Anwendungsmenü (die Menüleiste wäre im Spiel störend).
  Menu.setApplicationMenu(null);
  hauptFenster.setMenuBarVisibility(false);

  hauptFenster.once('ready-to-show', () => {
    hauptFenster.show();
    hauptFenster.focus();
  });

  // F11 schaltet Vollbild ein und aus; Esc im Vollbild ebenfalls.
  hauptFenster.webContents.on('before-input-event', (ereignis, eingabe) => {
    if (eingabe.type !== 'keyDown') return;
    if (eingabe.key === 'F11') {
      hauptFenster.setFullScreen(!hauptFenster.isFullScreen());
      ereignis.preventDefault();
    } else if (eingabe.key === 'Escape' && hauptFenster.isFullScreen()) {
      hauptFenster.setFullScreen(false);
      ereignis.preventDefault();
    }
  });

  // Externe Links (falls je vorhanden) im Standardbrowser öffnen, nicht im Spiel.
  hauptFenster.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  hauptFenster.webContents.on('will-navigate', (ereignis, url) => {
    if (!url.startsWith('file:') && !url.startsWith('data:')) {
      ereignis.preventDefault();
    }
  });

  // Wenn ein anderes Fenster den Fokus bekommt, alle Tasten im Spiel lösen.
  hauptFenster.on('blur', () => {
    if (!hauptFenster.isDestroyed()) {
      hauptFenster.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'A' });
    }
  });

  const datei = spielPfad();
  if (!fs.existsSync(datei)) {
    zeigeFehlerFenster(
      hauptFenster,
      'Die Spieldatei fehlt: ' + datei + '. Bitte das Spiel zuerst in den Ordner "spiel" legen.'
    );
    return;
  }
  hauptFenster.loadFile(datei).catch((fehler) => {
    zeigeFehlerFenster(hauptFenster, 'Ladefehler: ' + String(fehler));
  });
}

app.whenReady().then(() => {
  erstelleFenster();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) erstelleFenster();
  });
});

app.on('second-instance', () => {
  if (hauptFenster) {
    if (hauptFenster.isMinimized()) hauptFenster.restore();
    hauptFenster.focus();
  }
});

app.on('window-all-closed', () => {
  app.quit();
});
