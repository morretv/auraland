# Auraland verpacken – Anleitung für Windows (EXE) und Android (APK)

Diese Anleitung erklärt Schritt für Schritt, wie aus dem Browserspiel
(`spiel/index.html`) ein Windows-Programm und eine Android-App wird.
Du brauchst keine Programmierkenntnisse, nur Geduld beim ersten Einrichten.

---

## 1. Was sind Electron und Capacitor?

- **Electron** ist ein Programm, das einen Browser (Chromium) in ein eigenes
  Fenster packt. So wird aus einer HTML-Datei ein normales Windows-Programm
  mit `.exe`. Bekannte Programme wie Visual Studio Code oder Discord nutzen
  dieselbe Technik.
- **Capacitor** ist eine Hülle für Handys. Es packt dieselbe HTML-Datei in eine
  echte Android-App (`.apk`). Im Inneren läuft ein WebView, also ein kleiner
  Browser, der auf jedem Android-Handy schon eingebaut ist.

Das Spiel selbst bleibt dabei unverändert. Es liegt immer in `spiel/` und wird
von den Skripten in den jeweiligen Bauordner **kopiert**.

```
auraland/
├─ spiel/                  ← das Spiel (index.html, engine/, daten/, musik.js, assets/)
├─ assets/held/            ← die Heldenbilder (werden mitkopiert)
└─ verpackung/
   ├─ electron/            ← Windows-Bau (Electron)
   ├─ android/             ← Android-Bau (Capacitor)
   ├─ skripte/             ← Hilfsskripte (kopieren, Android anpassen)
   ├─ baue_exe.sh          ← Windows-EXE bauen
   ├─ baue_apk.sh          ← Android-APK bauen
   └─ ANLEITUNG.md         ← diese Datei
```

---

## 2. Was muss auf dem Computer installiert sein?

| Werkzeug | Wofür | Mindestversion |
|---|---|---|
| **Node.js** (mit npm) | baut EXE und APK | Node 24 oder neuer (für Capacitor 9) |
| **Android Studio** | nur für die APK: bringt Android SDK, Java und Gradle mit | 2026.1.4 oder neuer |
| **Wine** | nur auf Linux, falls man dort eine Setup-EXE bauen will | – |

Node.js bekommst du auf <https://nodejs.org> (LTS-Version).
Android Studio bekommst du auf <https://developer.android.com/studio>.

**Auf Windows** brauchst du kein Wine. Die Befehle in `baue_exe.sh` sind aber
Bash-Befehle. Öffne sie deshalb in **Git Bash** (kommt mit „Git für Windows“)
oder führe die drei Befehle von Hand in der Eingabeaufforderung aus
(Abschnitt 3.2).

---

## 3. Windows-Programm (EXE) bauen

### 3.1 Am einfachsten: mit Git Bash

```bash
bash verpackung/baue_exe.sh
```

Das Skript macht vier Dinge:

1. Kopiert `spiel/` und die Heldenbilder nach `verpackung/electron/`.
2. Installiert die Bauwerkzeuge (`electron` und `electron-builder`) in
   `verpackung/electron/node_modules/` – das dauert beim ersten Mal ein paar
   Minuten und lädt ca. 100 MB herunter.
3. Baut die Windows-App. Dabei werden Electron für Windows und das
   Installationsprogramm NSIS heruntergeladen.
4. Zeigt das Ergebnis an.

**Ergebnis:** `verpackung/electron/dist/Auraland-Setup-1.0.0.exe`
Das ist ein Installationsprogramm. Doppelklick auf Windows → Auraland wird
installiert und bekommt eine Verknüpfung auf dem Desktop.

### 3.2 Von Hand (Windows-Eingabeaufforderung)

```bat
cd verpackung\electron
npm install
npm run dist:win
```

### 3.3 Was ist das portable ZIP-Paket?

Auf Linux (ohne Wine) kann electron-builder keinen Installer bauen, weil es
für den Deinstallations-Teil ein kleines Windows-Programm starten müsste.
Dann erzeugt `baue_exe.sh` automatisch stattdessen:

**Ergebnis:** `verpackung/electron/dist/Auraland-Windows-x64.zip`

Diese ZIP entpackst du auf Windows. Darin liegt der Ordner `win-unpacked` mit
`Auraland.exe`. Doppelklick startet das Spiel sofort, ohne Installation.
Das ist genauso das fertige Spiel, nur ohne Installationsassistent.

Du kannst das ZIP auch direkt auf Windows bauen:

```bat
cd verpackung\electron
npm run dist:win:zip
```

### 3.4 Wie funktioniert der Windows-Start?

`verpackung/electron/main.js` öffnet ein Fenster (1280×720, F11 = Vollbild)
und lädt `spiel/index.html`. Die Spieldateien liegen in der gebauten App unter
`resources/spiel/`. Das Speichern des Spiels (localStorage) legt Electron
automatisch im Benutzerprofil ab (`%APPDATA%\auraland-desktop`), also bleibt
der Spielstand auch nach dem Schließen erhalten.

Zum Ausprobieren ohne Bauen (auf einem Rechner mit Bildschirm):

```bash
cd verpackung/electron
npm install
npm start
```

---

## 4. Android-App (APK) bauen

### 4.1 Was du einmalig einrichten musst

1. **Android Studio** installieren (Version 2026.1.4 oder neuer).
2. Android Studio öffnen → **Tools → SDK Manager**:
   - Reiter „SDK Platforms“: **Android SDK Platform 37.0** (oder neuer) anhaken.
   - Reiter „SDK Tools“: „Android SDK Command-line Tools“, „Android SDK Build-Tools“
     und „Android SDK Platform-Tools“ anhaken.
3. Die Umgebungsvariable `ANDROID_HOME` setzen, z. B. auf
   `C:\Users\DEINNAME\AppData\Local\Android\Sdk`.
   (Unter Windows: Start → „Umgebungsvariablen bearbeiten“ → „Umgebungsvariablen…“
   → Neu → Name `ANDROID_HOME`, Wert = der Pfad zum SDK.)
4. Prüfen: In einer neuen Eingabeaufforderung müssen diese Befehle etwas anzeigen:

   ```bat
   node -v
   java -version
   echo %ANDROID_HOME%
   ```

   Capacitor 9 braucht Node 24 oder neuer. Java bringt Android Studio mit
   (JDK 21 oder neuer).

### 4.2 Bauen

In **Git Bash** (oder unter Linux/macOS):

```bash
bash verpackung/baue_apk.sh
```

Das Skript prüft zuerst Node, Java und `ANDROID_HOME`. Danach:

1. Kopiert das Spiel flach nach `verpackung/android/www/`
   (also `www/index.html`, `www/engine/…`, `www/daten/…`, `www/assets/held/…`).
2. Installiert Capacitor.
3. Legt mit `npx cap add android` das Android-Projekt in
   `verpackung/android/android/` an.
4. Passe `AndroidManifest.xml` an: **Querformat** (`sensorLandscape`), und
   `styles.xml`: **Vollbild**.
5. Gleicht die Web-Dateien ab (`npx cap sync android`).
6. Baut die APK mit Gradle (`./gradlew assembleDebug`).

**Ergebnis:** `verpackung/android/android/app/build/outputs/apk/debug/app-debug.apk`

Diese APK kopierst du aufs Handy (z. B. per USB-Kabel oder Messenger) und
tust sie dort installieren. Android fragt nach der Erlaubnis „Unbekannte Apps
installieren“ – die musst du für die Datei-App erlauben.

### 4.3 Alternative: in Android Studio öffnen

Wenn das Skript bis Schritt 5 gekommen ist, kannst du den Ordner
`verpackung/android/android` auch in Android Studio öffnen und oben auf
„Run“ (grünes Dreieck) drücken. Android Studio installiert die App dann direkt
auf einem angeschlossenen Handy oder einem Emulator.

### 4.4 Von Hand (ohne Skript)

```bat
cd verpackung\android
npm install
npx cap add android
node ..\skripte\passe_android_an.js
npx cap sync android
cd android
gradlew.bat assembleDebug
```

Nach jeder Änderung am Spiel reicht:

```bat
cd verpackung\android
npm run apk
```

---

## 4.5 Automatisch auf GitHub bauen (ohne eigenen PC)

Die Datei `.github/workflows/build.yml` baut beide Programme automatisch auf GitHub:

- **Windows-EXE:** läuft auf einem Windows-Rechner von GitHub mit Node 24,
  `npm ci` und `npm run dist:win` → `Auraland-Setup-1.0.0.exe`.
- **Android-APK:** läuft auf einem Linux-Rechner von GitHub mit Node 24, Java 21 und
  Android SDK (Plattform 37.0) → `bash verpackung/baue_apk.sh` → `app-debug.apk`.

So startest du den Bau:

1. Die Änderungen auf den Branch `main` hochladen (oder in einen Pull Request).
2. Auf GitHub das Repository öffnen → Reiter **Actions** → **Auraland bauen (EXE und APK)**.
3. Warten, bis beide Einträge grün sind (ca. 5–10 Minuten).
4. Unten auf der Lauf-Seite unter **Artifacts** die Dateien herunterladen:
   `Auraland-Windows-EXE` (enthält die Setup-EXE) und `Auraland-Android-APK`
   (enthält `app-debug.apk`).

Man kann den Bau auch ohne neue Änderung starten: Actions → Workflow auswählen →
**Run workflow**. Die APK ist eine Debug-APK zum Testen (nicht für den Play Store
signiert).

---

## 5. Typische Fehler und was sie bedeuten

| Meldung | Bedeutung | Lösung |
|---|---|---|
| `node: command not found` / `'node' ist nicht erkannt…` | Node.js ist nicht installiert oder das Terminal wurde vor der Installation geöffnet | Node 24 installieren, Terminal neu öffnen |
| `npm ERR! … EBADENGINE` | Node ist zu alt für Capacitor 9 | Node auf 24 oder neuer aktualisieren |
| `wine process failed ENOENT` | Auf Linux fehlt Wine für den Installer | Auf Windows bauen oder das automatische ZIP-Paket nehmen |
| `FEHLER: ../spiel/index.html fehlt` | Das Spiel wurde noch nicht gebaut oder der Ordner heißt anders | Sicherstellen, dass `spiel/index.html` existiert |
| `FEHLER: Java fehlt` | Android Studio ist nicht installiert bzw. Java nicht im Suchpfad | Android Studio installieren, neues Terminal öffnen |
| `FEHLER: ANDROID_HOME … ist nicht gesetzt` | Android SDK ist nicht eingerichtet | Abschnitt 4.1, Punkt 3 |
| `SDK location not found` | Gradle findet das Android SDK nicht | `ANDROID_HOME` setzen oder `android/local.properties` mit `sdk.dir=…` anlegen |
| `Unsupported class file major version` | Java ist zu alt | JDK 21+ verwenden (das aus Android Studio) |
| `Failed to install the app` / `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | Auf dem Handy ist schon eine Auraland-App mit anderem Schlüssel | Alte App deinstallieren, dann neu installieren |
| `npx cap add android` sagt „android already exists“ | Das Android-Projekt ist schon angelegt | Nichts tun, `npx cap sync android` reicht |
| Schwarzer Bildschirm in der App | Meist fehlt eine Datei in `www/` | `npm run kopiere` und `npx cap sync android` erneut ausführen, Konsole in Android Studio prüfen (Logcat) |
| Kein Ton auf dem Handy | Browser-Regel: Audio startet erst nach der ersten Berührung | Auf dem Startbildschirm einmal tippen (z. B. „Neues Spiel“) |

---

## 6. Wie groß sind die Ergebnisse?

- Setup-EXE: ca. 110–150 MB (Electron bringt einen ganzen Browser mit).
- Portables ZIP: ca. 150 MB.
- Debug-APK: ca. 5–10 MB (Capacitor ist viel kleiner als Electron).

Große Zwischenordner (`node_modules/`, `dist/`, `www/`, `android/android/`)
müssen nicht mit abgegeben werden. Sie entstehen bei jedem Bau neu und
können gelöscht werden. Die Konfigurationsdateien und Skripte in
`verpackung/` bleiben erhalten.

---

## 7. Kurzfassung

```bash
# Windows-Programm
bash verpackung/baue_exe.sh
#   → verpackung/electron/dist/Auraland-Setup-1.0.0.exe   (auf Windows)
#   → verpackung/electron/dist/Auraland-Windows-x64.zip   (auf Linux ohne Wine)

# Android-App (mit Android Studio / SDK / Java)
bash verpackung/baue_apk.sh
#   → verpackung/android/android/app/build/outputs/apk/debug/app-debug.apk
```
