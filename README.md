# Auraland – Die Erinnerung der Kristalle

Ein vollständiges Monster-Sammel-Rollenspiel im 8-Bit-Look, entstanden aus dem kleinen
Browserspiel-Prototyp `auraland.html`. Alles läuft ohne Internet und ohne fremde Bilder,
Schriftarten oder Töne: Die Grafik wird mit Zeichenfunktionen erzeugt, die Musik mit
einem kleinen Klangerzeuger im Browser.

## 1. Schnellstart

**Einfachster Weg:** Doppelklick auf `spiel/index.html`. Das Spiel läuft direkt im
Browser (Chrome, Edge, Firefox), auch ohne Server.

**Mit lokalem Server (z. B. für Handy im gleichen WLAN):**

```bash
cd spiel
python3 -m http.server 3000
# dann im Browser öffnen:  http://localhost:3000
```

**Übersicht aller Grafiken:** `tools/uebersicht.html` öffnen (zeigt alle Kacheln,
Figuren, die 400 Auramon in allen Zuständen, die Heldendateien und die 9 Kampfhintergründe).

**Fertige Windows-Datei:** siehe Abschnitt 11 (portables ZIP mit `Auraland.exe`).

## 2. Steuerung

| Aktion | Taste (PC) | Handy/Tablet |
|---|---|---|
| Laufen | Pfeiltasten oder W A S D | Steuerkreuz links unten |
| Rennen | Shift halten | – |
| Bestätigen / Reden / Weiter | Enter, Leertaste, E oder Z | Knopf **A** |
| Zurück / Abbrechen | Esc, Backspace oder X | Knopf **B** |
| Pausenmenü | Tab oder M | Knopf **Menü** |
| Spielzeitmesser (versteckt) | F9 | – |

Auf Geräten mit Berührungsbildschirm erscheinen die Knöpfe automatisch unten links und
rechts (nur dort, wo das Spiel läuft; sie liegen über der Zeichenfläche).

## 3. Was im Spiel steckt

| Bereich | Umfang |
|---|---|
| Kapitel | Prolog (Lindenfurt) + 8 Kapitel mit je einer Arena und einem Kapitelboss |
| Karten | 18 Karten (Dörfer, Arenen, Wildwege), 74 Figuren/NPCs, 25 Trigger |
| Auramon | 400 Auramon (3 Startpartner mit je 2 Entwicklungen, 197 neue Familien, 3 geheime Wächter), 58 Attacken, 9 Typen |
| Story | 99 Skripte, 9 neue Stadtgespräche, Lied-der-Kristalle-Quest mit 4 neuen Figuren, 4 Aura-Tafeln, 3 Wächter-Szenen, 37 Pflichtkämpfe (21 Trainer, 8 Arenen, 8 Bosse) inkl. 5 Kämpfe gegen Mika |
| Hilfe | Knopf „Hilfe“ im Pausenmenü: aktuelles Ziel, Tipp für die Gegend, Kämpfe und Fangen, Auramon/Auradex, Geheimnisse, Steuerung |
| Arenen | 8 Arenen mit 8 Leitern: Flora (Pflanze), Tobias (Wind), Maris (Wasser), Jorin (Frost), Bri (Feuer), Gneis (Fels), Nyx (Schatten), Aurel (Elektro) |
| Geheimnis | 3 Lume-Erinnerungen, 4 versteckte Aura-Tafeln, Chronistin Alva, Lied der Kristalle, 3 legendäre Wächter (Solarix, Nocturnis, Zephyron) |
| Enden | 2 Enden mit Abspann: normales Ende (ohne alle Erinnerungen) und gutes Ende (mit allen 3) |
| Musik/Ton | 17 selbst erzeugte Musikstücke, 18 Klangeffekte, alles abschaltbar |
| Gegenstände | Fangkristall, Heiltrank, Guter Trank, Belebung, Statuskraut; Basar mit Händlern |

**Die Kapitel und ihre Rätsel**

| Kapitel | Ort | Rätsel / Besonderheit | Arena |
|---|---|---|---|
| Prolog | Lindenfurt | Startpartner wählen (Glumanda/Feuer, Froxy/Wasser, Bauz/Pflanze), erster Kampf gegen Mika | – |
| 1 | Blütenhain → Sonnenwacht | Schalter öffnet ein Tor | Flora, Pflanze |
| 2 | Windhügel → Windau | Windfelder schieben die Figur | Tobias, Wind |
| 3 | Kristallküste → Möwenhafen | Zeitschalter (Tore schließen nach kurzer Zeit) | Maris, Wasser |
| 4 | Frostpfad → Frostpass | Schiebefels auf Druckplatte | Jorin, Frost |
| 5 | Glutkluft → Glutstatt | Brückenschalter (Lichtbrücken) | Bri, Feuer |
| 6 | Steinbruch → Steinfurt | Aura-Pfad, der nur nahe Lichtkristallen erscheint | Gneis, Fels |
| 7 | Schattenkamm → Dunkelstatt | Brücken + Nebel (nur ein kleiner Lichtkreis um den Helden) | Nyx, Schatten |
| 8 | Himmelsstufen → Himmelsstadt | alle Mechanismen kombiniert | Aurel, Elektro |
| Finale | Himmelsturm | Veyr, Entscheidung über das Ende | – |

**Geschichte (kurz):** Der Dorfkristall von Lindenfurt flackert, Menschen sind gereizt,
und eine graue Feder liegt auf dem Platz. Der Orden der Stille stiehlt die Kristalle der
Städte – angeblich, um die Menschen von ihren Sorgen zu befreien. Der Held sammelt
die acht Orden, erlebt mit Mika, Oda, Pim, Quirin und Kapitänin Jule Höhen und Tiefen
und deckt auf, dass Veyr und Oda vor Jahren gemeinsam an einem Kristall forschten, bei
dessen Unfall Veyrs Partner Lume erlosch. Wer die drei Lume-Erinnerungen findet, kann
Veyr am Ende zeigen, dass Erinnerungen nicht wehtun müssen.

**Faire Regeln:** Gewalt ist nie drastisch (Wesen werden „erschöpft“, nicht getötet;
Menschen kommen nicht zu Schaden). Eine Niederlage kostet nur etwas Geld, nie den
Fortschritt. Der Orden „stiehlt“ Kristalle, niemand wird verletzt.

## 4. Schwierigkeit, Optionen, Speichern, Spielzeit

- **Schwierigkeit:** „Gemütlich“ (Gegner 25 % weniger Schaden, mehr EP), „Normal“,
  „Fordernd“ (Gegner heilen sich, wechseln klüger). Jederzeit im Pausenmenü änderbar.
- **Optionen:** Held im Original / als Pixelgrafik (Standard: Original), Effekte, Texttempo,
  Musik an/aus, Lautstärke.
- **Speichern:** 3 Plätze im Browser-Speicher (localStorage), außerdem würfelt das Spiel
  nach jedem Skript und Kampf automatisch auf den letzten Platz. Im Pausenmenü gibt es
  „Speichern“ und „Laden“. Beim Schließen des Browsers bleibt der Stand erhalten.
- **Spielzeitmesser:** F9 blendet eine Anzeige mit Gesamtzeit und Zeit pro Kapitel ein
  (für Tests gedacht, im Spiel nirgends sichtbar).

## 5. Grafik und Held

Alle Grafiken entstehen im Spiel selbst (Zeichenraster und Zeichenfunktionen in
`spiel/engine/gfx.js`, `spiel/engine/kampf.js` und `spiel/daten/wesen.js`). Es gibt keine
externen Bilder, Schriften oder Töne. Nur die Heldendateien in `spiel/assets/held/` sind
unveränderte Originalbilder aus der bereitgestellten Scratch-Datei (10 Bilder:
`steh1, steh2, lauf1..3, sprung_hocke, sprung_hoch, sprung_mitte_hoch, sprung_fall,
sprung_landung`). Die Datei hieß im Chat „Scratch_Project_Lucario_freigestellt.sb3“; im
Repo liegt sie als `Auraland_Grafik.sb3`.

**Held:** Die Maße werden nach den vorgegebenen Faktoren skaliert (Bezug `steh1 = 1,00`):

| Bild | Faktor | Bild | Faktor |
|---|---|---|---|
| steh1 | 1,00 | sprung_hocke | 0,79 |
| lauf1 | 0,77 | sprung_hoch | 1,00 |
| lauf2 | 1,07 | sprung_mitte_hoch | 0,80 |
| lauf3 | 0,78 | sprung_fall | 1,02 |
| | | sprung_landung | 0,79 |

Der Ankerpunkt ist die Bildmitte; für die andere Laufrichtung wird gespiegelt; in der
Oberwelt gilt die zuletzt gelaufene Blickrichtung (Seitenansicht). Damit die Figur beim
Bildwechsel nicht mit den Füßen springt, wird zusätzlich die Unterkante der Figur
(Fußlinie) aus den Bilddaten gemessen und ausgeglichen (`AL.HELD_FUSSLINIE` in
`spiel/engine/gfx.js`). Weil die Faktoren selbst unterschiedlich sind, ist die Figur in
manchen Bildern bewusst etwas größer oder kleiner (z. B. `lauf2` 1,07 gegenüber `lauf1`
0,77) – das ist so vorgegeben. Die Option „Held im Original anzeigen“ schaltet auf eine
gezeichnete Pixel-Fassung um.

**Übersichtsseite:** `tools/uebersicht.html` zeigt alle Kacheln aller Gebiete, alle
Figuren, die 400 Auramon in 4 Zuständen samt Porträt, die Heldendateien und die 9
Kampfhintergründe. Aufbau und Inhalt der Seite wurden mit einer DOM-Nachbildung geprüft
(5 Abschnitte, 9 Gebiete, 400 Auramon, 9 Hintergründe, 0 Fehler); angesehen im echten
Browser wurde sie nicht.

## 6. Aufbau des Projekts

```
spiel/                    das fertige Spiel (Browser)
  index.html, style.css   Einstieg und Bildschirmsteuerung für Handy
  engine/                 kern, gfx, kampf, spiel, menue, welt (klassische Skripte, laufen auch per file://)
  daten/                  wesen.js (400 Auramon, 58 Attacken), karten.js (18 Karten), geschichte.js (Personen, 99 Skripte)
  musik.js                Klangerzeuger: 17 Stücke, 18 Klänge
  assets/held/            die 10 Original-Heldenbilder
  VERTRAG.md              Bauvertrag (Kacheln, Skriptsprache, Pflicht-IDs)
tools/uebersicht.html     Übersicht aller Grafiken
assets/held/              dieselben Heldenbilder (für die Verpackung)
assets/original/          aus auraland.html geborgene Original-SVGs (unverändert)
verpackung/               Bauvorlagen für Windows-EXE (Electron) und Android-APK (Capacitor) + ANLEITUNG.md
test_bilder/              Screenshots aus den automatischen Tests (nur zur Prüfung)
auraland.html             der ursprüngliche Prototyp (unverändert)
Auraland_Grafik.sb3       die ursprüngliche Scratch-Grafikdatei (unverändert)
```

## 7. Wie wurde getestet – und was nicht?

**Getestet wurde mit einem Node-Testtreiber** (`@napi-rs/canvas` als Canvas-Ersatz,
Bildschirm 480×270, Tastatureingaben simuliert). Der Treiber hat das echte Spiel geladen
und durchgespielt; die Ausgaben sind Screenshots in `test_bilder/` (die ich mir
angesehen habe) und Protokolle.

Nachweislich geprüft:

- Titelbild, „Neues Spiel“, Slot-Wahl, Prolog (Ankunft, Oda, Pim, Quirin, Starter-Wahl,
  Mika-Kampf 1) laufen ohne Fehler.
- **Kompletter Story-Durchlauf, normales Ende:** alle 18 Karten der Reihe nach, 37 Kämpfe,
  alle 8 Orden, 3 Lume-Nebenaufgaben absichtlich ausgelassen → `ende_normal` gesetzt,
  `ende_gut` nicht, Abspann, `fertig = true`, 0 Fehler. (Dabei ging der Mika-Kampf 5 in
  diesem Durchlauf verloren: Der Test spielt nur „Aura“ und heilt nie. Das zeigt
  gleichzeitig, dass die Niederlage funktioniert: nur Geld weg, kein Absturz, danach
  weiter spielbar.)
- **Kompletter Story-Durchlauf, gutes Ende:** dasselbe mit allen 3 Lume-Erinnerungen →
  `lumeAlle`, `ende_gut = true`, `ende_normal` nicht, Abspann, `fertig = true`, 37 Kämpfe,
  0 Fehler.
- Kampfsystem: Menüs (Kampf/Aura/Attacken/Beutel/Team/Flucht), Auraangriffe, Gegnerzüge,
  EP und Levelaufstieg, Fangen mit Fangkristall (wilde Wesen landen in Team oder Truhe,
  Dex-Eintrag), Niederlage.
- Menüs: Pausenmenü, Team (Info, Reihenfolge), Beutel (Heiltrank anwenden: KP 5 → 44,
  Anzahl 4 → 3), Auradex, Logbuch, Optionen (Held im Original, Schwierigkeit,
  Texttempo), Steuerung, Speichern/Laden (Geld und Team kommen korrekt zurück), Basar
  (Kauf).
- Bewegung in der Oberwelt (Pfeiltasten), Kachelmechaniken sind in den Kartendaten
  vorhanden; Karten wurden alle 18 gerendert und als Bilder angesehen (u. a. Nebel in
  Schattenkamm, Schnee, Himmelsturm, Glutstatt).
- Grafik: 400 Auramon, Kacheln und Figuren wurden mit dem Testtreiber gezeichnet und in
  Screenshots geprüft; `node --check` auf allen Skripten.
- **Echter Browser (Cloud-Chromium über die Vorschau-Adresse):** `spiel/index.html` laden,
  Titelbild ansehen, mit echter Eingabetaste „Neues Spiel“ öffnen, Platz wählen, Prolog
  lesen und weiterklicken, Held mit gehaltener Pfeiltaste bewegen (4 Kacheln nach rechts,
  Blickrichtung wechselt), Pausenmenü mit Tab öffnen, Team aufrufen („Du hast noch kein
  Wesen in deinem Team.“), mit Escape schließen. Dabei keine Spielfehler in der Konsole;
  alle 10 Heldendateien und alle Skripte laden mit Status 200. Der Klangerzeuger lief nach
  der ersten Eingabe (Zustand `running`, Titelstück `titel` aktiv, 17 Stücke, 18 Klänge,
  keine Datenprobleme). Screenshots: `test_bilder/browser_01_titel.png`,
  `browser_02_prolog.png`, `browser_03_team_leer.png`. Bei dieser Prüfung fiel auf, dass
  manche Browser bei Tasten kein `e.code` liefern – dafür gibt es jetzt einen Rückfall auf
  `e.key` (getestet mit der Vorschau-Browsersteuerung).
- Menü- und Kartenbilder aus dem Testtreiber wurden angesehen (Titel, Prolog, alle 18
  Karten, Kampfmenü, Beutel, Team-Info, Logbuch, Steuerung, Optionen, Pausenmenü).

**Nicht geprüft werden konnte:**

- **Ton mit den Ohren:** Der Klangerzeuger lief im Browser und meldete keine Fehler;
  wie die Musik klingt, konnte ich nicht anhören.
- **Maus, Berührung, Handy:** Die Bildschirmknöpfe für Handy/Tablet sind eingebaut und
  werden nur auf Berührungsgeräten angezeigt; auf einem echten Handy oder Tablet getestet
  wurden sie nicht. (Auf dem Desktop blieben sie korrekt unsichtbar.)
- **Speichern/Laden im echten Browser:** nur über den Node-Testtreiber geprüft
  (localStorage-Nachbildung), nicht im echten Browser.
- **Windows-EXE und Android-APK:** siehe Abschnitt 11.

## 8. Spielzeit – ehrliche Schätzung

Die Vorgabe waren „ca. 8 Stunden“. Eine echte Spielzeit konnte ich nicht messen (kein
echter Browser, kein Mensch spielt hier). Nachrechnen aus den Daten ergibt eher **4 bis
6 Stunden** für einen gründlichen ersten Durchlauf:

| Posten | Rechnung | grob |
|---|---|---|
| Pflichtkämpfe | 37 Kämpfe × ca. 55 s (Menüs, Attacken, Wechsel) | 35 min |
| Wilde Kämpfe zum Trainieren | ca. 25–40 nötig, × 25–35 s | 15–20 min |
| Dialoge | 487 Textfelder, ca. 38.800 Zeichen; Lesen + Typewriter + Weiterklicken (ca. 7 s je Feld) | 55–65 min |
| Wege | 18 Karten; einmal alles ablaufen (23.180 Kacheln, Laufwege hin und zurück) | 45–60 min |
| Rätsel | 7 Mechanik-Karten + Finalkarte × 3–6 min | 25–40 min |
| Sammeln, Basar, Truhe, Auradex, Lume-Suche, Aura-Tafeln, Wächter, optionales Trainieren | – | 60–120 min |

Summe: **ca. 3,6–5 Stunden** für die Hauptgeschichte, mit Sammeln und langsamerem
Spielen **bis etwa 6 Stunden**. 8 Stunden erreicht man nur, wenn man sehr viel trainiert
oder jede Ecke absucht. Der F9-Spielzeitmesser zählt die echte Zeit mit und pro Kapitel –
damit lässt sich die Schätzung bei einer echten Probe leicht korrigieren. Ich gebe die 8
Stunden also nicht als erreicht aus.

## 9. Kapitel-Abschluss und Enden

- Nach jeder Arena folgt ein Kapitelboss (Orden der Stille), der die Geschichte
  weitererzählt und auf die nächste Stadt hinweist.
- Im Himmelsturm entscheidet `lumeAlle` (alle 3 Erinnerungen): gutes Ende mit Veyr als
  wiederkehrendem Arenaleiter, sonst normales Ende (Veyr geht allein). Beide haben einen
  Abspann; danach steht „Ende“ und man kehrt zum Titel zurück (der Spielstand bleibt).

## 10. Musik

`spiel/musik.js` erzeugt alle Stücke und Klänge selbst mit Oszillatoren (Web Audio):
Titel, Dörfer, Städte, wilde Wege, Arenen, Kämpfe, Bosse, Finale, Abspann u. a., dazu
Klick-, Fang-, Treffer-, Effektiv-, Item- und Siegklänge. Musik und Lautstärke sind in den
Optionen einstellbar. Die erste Berührung/Taste startet den Ton (Browser-Regel).

## 11. Windows-EXE und Android-APK

Die vollständige Schritt-für-Schritt-Anleitung steht in `verpackung/ANLEITUNG.md`.
Kurz:

**Windows:** `bash verpackung/baue_exe.sh` (auf Windows in Git Bash). Auf einem Windows-
Rechner entsteht `verpackung/electron/dist/Auraland-Setup-1.0.0.exe`. Auf Linux fehlt
dem Installationsprogramm (NSIS) das Hilfsprogramm Wine; das Skript baut dann
automatisch ein portables ZIP mit `Auraland.exe` darin. **Das portable ZIP wurde für den
fertigen Stand gebaut:** `verpackung/electron/dist/Auraland-Windows-x64.zip` (160 MB,
entpackt 360 MB, 104 Dateien: `win-unpacked/Auraland.exe`, `resources/app.asar`,
`resources/spiel/…` mit dem kompletten Spiel und den Heldendateien). Der Setup-Installer
und der Start von `Auraland.exe` auf einem Windows-Rechner konnten hier nicht geprüft
werden (kein Windows, kein Wine).

**Android:** `bash verpackung/baue_apk.sh` mit installiertem Android Studio (Java und
Android SDK). Die Bauvorlage (Capacitor, Querformat, Vollbild, flache Dateikopie inkl.
Heldenbilder) ist fertig und geprüft (`kopiere_spiel.js`, `cap add/sync` im Werkzeugtest
erfolgreich); ihre Einrichtung steht in `verpackung/ANLEITUNG.md`.

**Automatisch auf GitHub:** `.github/workflows/build.yml` baut bei jedem Hochladen auf
`main` und auf Knopfdruck beides: die Windows-Setup-EXE auf einem Windows-Rechner und die
Android-APK auf einem Linux-Rechner mit Android SDK. Die fertigen Dateien liegen auf
GitHub unter **Actions → Lauf → Artifacts** (`Auraland-Windows-EXE` und
`Auraland-Android-APK`).

| Ergebnis | Status |
|---|---|
| Windows Installations-EXE | GitHub-Workflow `.github/workflows/build.yml` (Windows-Läufer); lokal: `baue_exe.sh` auf Windows |
| Windows portables ZIP mit `Auraland.exe` | gebaut: `verpackung/electron/dist/Auraland-Windows-x64.zip` (nicht im Git, nur lokal); Start auf Windows nicht geprüft |
| Android-APK | GitHub-Workflow `.github/workflows/build.yml` (Ubuntu-Läufer mit Android SDK); lokal: `baue_apk.sh` mit Android Studio |

## 12. Was noch offen ist / bekannte Grenzen

- **Browserprüfung war kurz** (Titel, Prolog, Bewegung, Pausenmenü, Tonzustand). Der
  komplette Durchlauf beider Enden lief über den Node-Testtreiber, nicht im Browser.
  Vor der Abgabe bitte einmal ein paar Minuten spielen, Ton anhören, speichern/laden und
  auf einem Handy die Bildschirmknöpfe probieren.
- **Spielzeit** liegt nach Rechnung bei 4–6 Stunden, nicht bei 8 (Abschnitt 8).
- **APK/EXE** müssen auf einem Rechner mit Android Studio bzw. Windows fertig gebaut
  geprüft werden. Das portable ZIP liegt unter
  `verpackung/electron/dist/Auraland-Windows-x64.zip` (auf Windows entpacken und
  `win-unpacked/Auraland.exe` starten).
- **Heldengröße:** Die vorgegebenen Faktoren lassen die Figur zwischen den Laufbildern
  sichtbar unterschiedlich groß sein (gewollt). Zusätzlich gleiche ich die Fußlinie aus,
  damit die Füße nicht springen.
- **Testtreiber** sind nicht Teil des Spiels (sie lagen nur in der Arbeitsumgebung); die
  Screenshots in `test_bilder/` zeigen den geprüften Stand.
- **Seiten-Cache:** Damit Browser nach einer Aktualisierung die neuen Skripte laden,
  hängen an den Skript- und Stil-Adressen in `spiel/index.html` Versionszeichen (`?v=2`).
  Nach eigenen Änderungen an Dateien in `spiel/` diese Zahl erhöhen (z. B. auf `?v=4`).

## 13. Herkunft und Rechte

Der Prototyp `auraland.html` und die Heldendateien aus `Auraland_Grafik.sb3` stammen vom
Nutzer. Alle übrigen Inhalte (Engine, Karten, Wesen, Geschichte, Musik, Figuren) wurden
für dieses Spiel neu erstellt; es wurden keine Inhalte aus bekannten Spielen übernommen.
Die Heldendateien wurden nicht neu gezeichnet und nicht verändert.
