# Auraland – Die Erinnerung der Kristalle

Ein vollständiges Monster-Sammel-Rollenspiel im Browser, entstanden aus dem Prototyp
`auraland.html`. Das Spiel selbst läuft offline und ohne fremde Bilder, Schriften oder
Tondateien: Die Grafik wird mit Zeichenfunktionen erzeugt, die Musik mit einem
Klangerzeuger im Browser. Die Grafik wechselt mit den Orden durch fünf Epochen
(Gen 1–2 bis Gen 8), und die Karten wachsen bei jedem Epochenwechsel. Ab Gen 6
(3 Orden) wird die Oberwelt als echte 3D-Welt mit WebGL gerendert, und auch der
Kampf findet in einer 3D-Arena statt. Für den Online-Multiplayer wird eine
Internetverbindung benötigt. Jedes Release hat einen einmaligen Admin-Zugang.

## 1. Schnellstart

**Einfachster Weg:** Doppelklick auf `spiel/index.html`. Das Spiel läuft direkt im
Browser (Chrome, Edge, Firefox), auch ohne Server.

**Mit lokalem Server (z. B. für Handy im gleichen WLAN):**

```bash
cd spiel
python3 -m http.server 3000
# dann im Browser öffnen:  http://localhost:3000
```

**Übersicht aller Grafiken:** `tools/uebersicht.html` öffnen.

**Fertige Windows-Datei:** siehe Abschnitt 11.

## 2. Steuerung

| Aktion | Spieler 1 (normal) | Spieler 1 im Koop | Spieler 2 im Koop |
|---|---|---|---|
| Laufen | Pfeiltasten oder W A S D | W A S D | Pfeiltasten |
| Rennen | Shift halten | Shift halten | – |
| Reden / Bestätigen | Enter, Leertaste, E oder Z | E, Z oder F | Enter oder Leertaste |
| Zurück / Abbrechen | Esc, Backspace oder X | Esc oder X | – |
| Pausenmenü | Tab oder M | Tab oder M | – |
| Spielzeitmesser (versteckt) | F9 | F9 | – |

Auf Handy/Tablet erscheinen die Bildschirmknöpfe automatisch. Im Koop können beide
Spieler gleichzeitig laufen, Gegenstände aufheben, Warps benutzen und mit Figuren
sprechen. Spieler 1 öffnet das Pausenmenü.

**Online-Multiplayer (Spieler 2 am anderen Gerät):** Raumcode im Titelmenü unter
„Online-Multiplayer“ erstellen. Der Gast tritt mit dem Code bei und steuert Spieler 2
mit Pfeiltasten oder W A S D. Reden/Bestätigen: Enter, Leertaste, E oder F; auf dem
Bildschirm die Knöpfe A und das Steuerkreuz. Esc trennt die Verbindung. Der Host
spielt Spieler 1 wie gewohnt mit W A S D und E/Z/F.

## 3. Was neu ist (Runde 4)

| Bereich | Umsetzung |
|---|---|
| Grafik-Epochen | 0 Orden: Gen 1–2 (Game-Boy-Color, bunte Pixel, 240×135, LCD-Raster) · 1–2 Orden: Gen 4–5 (DS-Look, kühl, feine Scanlines) · 3 Orden: Gen 6 (3DS-Glanz, warm, Bloom) · 4–6 Orden: Gen 7 (Goldlicht, Vignette) · 7–8 Orden: Gen 8 (HD-Kristall, scharf, Bloom) |
| 3D ab Gen 6 | Ab 3 Orden zeichnet `spiel/engine/gl3d.js` die Oberwelt mit WebGL als echte 3D-Welt: schräge Verfolgerkamera, Häuser mit Dächern, Bäume, Felsen, Kristalle, bewegtes Wasser, Figuren und Auramon als Low-Poly-Modelle, Sonne, Wolken, Licht und Nebel. Die 2D-Oberfläche bleibt für Gen 1–5 erhalten. |
| 3D-Kampf ab Gen 6 | Ab 3 Orden spielt auch der Kampf in einer 3D-Arena: zwei runde Plattformen, Landschaft je nach Gegend (Bäume, Felsen, Wasser, Kristalle), die beiden Auramon als 3D-Modelle mit Angriffs- und Trefferanimation, Held am Rand. Die Befehlsleiste bleibt scharf darüber. |
| Admin-Zugang | Einmal-Code pro Release (siehe eigener Abschnitt). Alle 8 Orden, alle 400 Auramon in Team und Truhe, alle Gegenstände und eine Weltreise zu allen Karten. Nach dem Verlassen ist der Zugang für diese Version verbraucht; Speichern und Laden sind im Admin-Zugang gesperrt. |
| Kartenwachstum | Bei jeder neuen Epoche wächst die Karte rechts und unten (5×4 Kacheln pro Stufe, z. B. Blütenhain 46×28 → 66×44). Alte Koordinaten bleiben gültig. Neue Flächen, hohes Gras, Wege und Gegenstände kommen dazu. |
| Wechsel | Der Stil wechselt in dem Moment, in dem ein Orden vergeben wird. Nach dem Dialog (Arena verlassen) sieht man die neue Epoche, ein Banner meldet „Neue Grafik-Epoche“, die Karte ist gewachsen. |
| Heimat-Epochen | Jedes der 400 Auramon hat eine feste Heimat-Epoche (ID-Muster `(ID−1) mod 5`). Im Wildwuchs erscheinen nur Arten der aktuellen Epoche. Jede Wildkarte hat in allen fünf Epochen passende Arten. Riolu (Gen 4) bleibt als Startpartner die Ausnahme. |
| Mitlauf-Partner | Riolu (oder ein anderes Team-Mitglied) läuft neben dem Helden her, folgt der Spur, atmet und wippt. Im Team-Menü unter „Mitlauf-Partner“ wählbar oder abschaltbar. |
| Soul-Link | Eigener Startpunkt „Neues Spiel – Soul-Link“. Jedes neue Auramon bildet mit dem nächsten ein Seelenpaar (Riolu zuerst mit dem gewählten Starter). Fällt ein Partner in Ohnmacht, fällt sein Seelenpartner ebenfalls. Jede Art darf nur einmal gefangen werden. Paare stehen mit ♥ im Team und in der Info. |
| Multiplayer (lokal) | Lokaler Koop für 2 Spieler am selben Gerät: Spieler 2 hat eine eigene Figur (grüne Jacke) mit eigenem Partner, bewegt sich gleichzeitig, sammelt ein und redet. Im Kampf einmal pro Kampf „P2 hilft“ (Partner-Aura). Ein-/ausschaltbar im Titel („Lokaler Koop“) und in den Optionen. |
| Online-Multiplayer | Echter Koop über das Internet mit 6-stelligem Raumcode. Der Host erstellt im Titelmenü unter „Online-Multiplayer“ einen Raum und spielt seine Welt mit Spieler 1. Der Gast tritt auf seinem Gerät mit dem Code bei, sieht das Spielbild des Hosts als Live-Stream und steuert Spieler 2 (Figur, Mitlauf-Partner, Gegenstände, Warps, Dialoge, „P2 hilft“). WebRTC-Verbindung über PeerJS, direkt oder bei blockiertem NAT über TURN-Relais; Raumcode-Leiste beim Host, Steuerkreuz + A beim Gast. |
| Musik | Alle 17 Stücke neu komponiert, dazu 4 neue (`nebel`, `wolke`, `sonne`, `tiefe`). Eigenständige Originalkompositionen mit Melodie, Gegenstimme, Bass, Arpeggio und Schlagzeug – keine Pokémon-Melodien und keine Tondateien. |
| Desktop-Logo | Neues Auraland-Icon (Aurakristall mit Goldring): `verpackung/electron/build/icon.ico` (16–256 px), `icon.png`, sowie `spiel/icon.png` als Favicon. Electron-Builder nutzt das Icon für die EXE und Desktop-Verknüpfung. |
| Mehr Story | Zwei optionale Nebenkampagnen in 12 neuen Karten (siehe Abschnitt 4). |

### Admin-Zugang (einmal pro Release)

Jedes Release hat genau einen Admin-Code. Er wird im Titelmenü unter
„Admin-Zugang“ eingegeben. Der Code für **Version 1.1.0** lautet:

```
AURA-1.1.0-19Y8OT
```

Im Admin-Zugang hat man alle 8 Orden, alle 400 Auramon (6 im Team, 400 in der Truhe,
alle im Auradex), alle Gegenstände, 999.999 Aura-Münzen und Kapitel 8. Im Pausenmenü
(Tab/M) gibt es den Punkt „Admin-Reise“: Er führt zu allen Karten der Welt
(Hauptweg, Nebenkampagnen und Kristallmarkt). Über „Admin beenden“ oder „Zum Titel“
verlässt man den Zugang.

**Einmalig:** Beim Betreten wird der Code für diese Version dauerhaft verbraucht.
Nach dem Verlassen erscheint „Admin-Zugang“ nicht mehr im Titelmenü, und derselbe Code
wird abgelehnt. Ein neues Release bringt einen neuen Code. Im Admin-Zugang sind
Speichern und Laden gesperrt, damit kein normaler Spielstand verändert wird.

### Online-Multiplayer im Einzelnen

1. **Host:** Spiel öffnen → Titelmenü → „Online-Multiplayer“ → „Raum erstellen“. Es
   erscheint ein 6-stelliger Code (z. B. `ASGQPD`) und oben eine Leiste mit dem Code.
   Der Host schließt das Fenster und startet ein neues Spiel oder lädt seinen Spielstand.
   Sobald der Gast beitritt, ist Spieler 2 da; der Host spielt Spieler 1 mit WASD + E.
2. **Gast:** Spiel öffnen → Titelmenü → „Online-Multiplayer“ → Code eingeben →
   „Beitreten“. Das Gast-Fenster zeigt das Live-Spielbild und ein Steuerkreuz mit
   A-Knopf. Tastatur: Pfeiltasten/WASD und Enter/Leertaste/E. Esc trennt.
3. **Verbindung:** PeerJS baut eine verschlüsselte WebRTC-Verbindung zwischen den
   beiden Geräten auf. Der öffentliche PeerJS-Vermittlungsserver (`0.peerjs.com`) hilft
   nur beim Finden; STUN ermittelt die öffentlichen Adressen. Klappt eine direkte
   Verbindung nicht (z. B. Mobilfunk oder Schul-/Firmennetz), leiten TURN-Relais die
   verschlüsselten Daten weiter. Spielbild (JPEG, ca. 10–12 Bilder/s), Musikname und
   Tastenbefehle gehen nie unverschlüsselt über einen Server. Es gibt kein Konto und
   keinen Server, der Spielstände speichert. Höchstens ein Gast pro Raum. Bei kurzen
   Netzaussetzern hält der Host den Raum offen und baut die Verbindung zum
   Vermittlungsserver neu auf (bis zu 6 Versuche); der Gast versucht beim Beitritt und
   nach einem Abbruch bis zu 3-mal automatisch neu zu verbinden.
4. **Trennung:** „Raum beenden“ beim Host oder „Trennen“/Esc beim Gast beendet die
   Verbindung. Der Host kann danach normal weiterspielen; sein lokaler Koop-Schalter
   wird auf den Stand von vorher zurückgesetzt.
5. **Voraussetzungen:** Beide Geräte brauchen dieselbe Spielversion und Internet.
   Der Host sollte das Spiel im Vordergrund lassen, damit das Bild flüssig bleibt.
   Als TURN-Relais sind zwei öffentliche Server eingetragen (QuickBlox über UDP und TCP
   3478, Crewlink über UDP 3478). Sie sind kostenlos, aber ohne Verfügbarkeitsgarantie.
   Für einen Dauerbetrieb kann man sie in `spiel/engine/online.js` (`EIS`) durch einen
   eigenen TURN-Server ersetzen. In der Android-App ist das Internet-Recht gesetzt.

## 4. Umfang

| Bereich | Umfang |
|---|---|
| Kapitel | Prolog + 8 Kapitel mit je einer Arena und einem Kapitelboss |
| Karten | 30 Karten (18 Hauptkarten + 6 Karten „Der Klang der vier Tafeln“ + 6 Karten „Die Aura-Meisterschaft“), dazu die Epochen-Erweiterung zur Laufzeit |
| Auramon | 400 Auramon im Auradex + Riolu (ID 401) als fester Startpartner, 58 Attacken, 9 Typen |
| Story | 215 Skripte, 1.201 Textfelder, 114 Kämpfe (Hauptstory + beide Nebenkampagnen) |
| Nebenkampagne 1 | „Der Klang der vier Tafeln“: Kristallmarkt, Sternenwald, Spiegelsee, Vergessene Küste, Uhrental, Wolkenkloster; 43 Skripte, 27 Kämpfe, 25 neue Figuren, 3 Mika-Duelle, 8 Arena-Revanches |
| Nebenkampagne 2 | „Die Aura-Meisterschaft“: Meisterhalle + 5 Prüfungsgebiete; 73 Skripte, 50 Kämpfe (15 Gebietstrainer, 5 Wächter mit je 2 Runden, 5 Gebietsleiter, 5 Mika-Duelle, 5 Nebenquests, 8 Prüfer, 2 Finalrunden gegen Meisterin Aurora), 72 NPCs |
| Arenen | 8 Arenen: Flora (Pflanze), Tobias (Wind), Maris (Wasser), Jorin (Frost), Bri (Feuer), Gneis (Fels), Nyx (Schatten), Aurel (Elektro) |
| Enden | 2 Enden mit Abspann (normal und gut mit allen 3 Lume-Erinnerungen) |
| Musik/Ton | 21 Musikstücke, 18 Klangeffekte, alles abschaltbar |
| Gegenstände | Fangkristall, Heiltrank, Guter Trank, Belebung, Statuskraut; Basar mit Händlern |

**Die Kapitel und ihre Rätsel**

| Kapitel | Ort | Rätsel / Besonderheit | Arena |
|---|---|---|---|
| Prolog | Lindenfurt | Startpartner wählen, erster Kampf gegen Mika | – |
| 1 | Blütenhain → Sonnenwacht | Schalter öffnet ein Tor | Flora, Pflanze |
| 2 | Windhügel → Windau | Windfelder schieben die Figur | Tobias, Wind |
| 3 | Kristallküste → Möwenhafen | Zeitschalter (Tore schließen nach kurzer Zeit) | Maris, Wasser |
| 4 | Frostpfad → Frostpass | Schiebefels auf Druckplatte | Jorin, Frost |
| 5 | Glutkluft → Glutstatt | Brückenschalter (Lichtbrücken) | Bri, Feuer |
| 6 | Steinbruch → Steinfurt | Aura-Pfad nur nahe Lichtkristallen | Gneis, Fels |
| 7 | Schattenkamm → Dunkelstatt | Brücken + Nebel | Nyx, Schatten |
| 8 | Himmelsstufen → Himmelsstadt | alle Mechanismen kombiniert | Aurel, Elektro |
| Finale | Himmelsturm | Veyr, Entscheidung über das Ende | – |

**Geschichte (kurz):** Der Dorfkristall von Lindenfurt flackert, und eine graue Feder
liegt auf dem Platz. Der Orden der Stille stiehlt die Kristalle der Städte – angeblich,
um Menschen von ihren Sorgen zu befreien. Der Held sammelt die acht Orden, erlebt mit
Mika, Oda, Pim, Quirin und Kapitänin Jule Höhen und Tiefen und deckt auf, dass Veyr und
Oda vor Jahren an einem Kristall forschten, bei dessen Unfall Veyrs Partner Lume
erlosch. Wer die drei Lume-Erinnerungen findet, kann Veyr am Ende zeigen, dass
Erinnerungen nicht wehtun müssen. Die beiden optionalen Kampagnen erzählen vom
Klangfest der vier Tafeln und von der Aura-Meisterschaft in der Meisterhalle.

**Faire Regeln:** Gewalt ist nie drastisch (Wesen werden „erschöpft“, nicht getötet;
Menschen kommen nicht zu Schaden). Eine Niederlage kostet nur etwas Geld, nie den
Fortschritt. Der Orden „stiehlt“ Kristalle, niemand wird verletzt.

## 5. Schwierigkeit, Optionen, Speichern, Spielzeit

- **Schwierigkeit:** „Gemütlich“, „Normal“, „Fordernd“ – jederzeit im Pausenmenü änderbar.
- **Optionen:** Schwierigkeit, Effekte, Texttempo, Musik an/aus, Lautstärke, lokaler
  Koop (2 Spieler) an/aus. Der Online-Multiplayer wird im Titelmenü gestartet.
- **Speichern:** 3 Plätze im Browser-Speicher (localStorage), automatisch nach Skripten
  und Kämpfen. Soul-Link, Seelenpaare, Koop, Mitlauf-Partner und Heimat-Epochen werden
  mitgespeichert; ältere Spielstände bekommen Riolu automatisch dazu.
- **Spielzeitmesser:** F9 blendet Gesamtzeit und Zeit pro Kapitel ein.

## 6. Grafik, Held und Logo

Alle Grafiken entstehen im Spiel selbst (Zeichenraster und Zeichenfunktionen in
`spiel/engine/gfx.js`, `spiel/engine/stil.js`, `spiel/engine/kampf.js` und
`spiel/daten/wesen.js`). Es gibt keine externen Bilder, Schriften oder Tondateien.
Nur die Heldendateien in `spiel/assets/held/` sind unveränderte Originalbilder aus
`Auraland_Grafik.sb3` und bleiben für `tools/uebersicht.html` erhalten.

**Held:** Der Held läuft als gezeichneter Mensch durch Auraland (blaue Jacke, gelber
Schal, braune Haare) mit Atmen, Blinzeln und Laufrichtungen. Das Titelbild zeigt das
lebendige Logo (`AL.logoZeichnen`: schwebender Aurakristall, goldene Buchstaben,
Glanz, Strahlen, Sterne), den Helden, Riolu und die drei Startpartner. Spieler 2 im Koop
trägt eine grüne Jacke und einen orangen Schal.

**Figuren leben:** Atmen (Oberkörper hebt sich), Blinzeln, kleine Schritte auf der
Stelle, Hüpfer bei Kindern, mitwippendes Dialogporträt; der Mitlauf-Partner folgt der
Spur und wippt beim Laufen.

**Epochen- und Kartenlogik:** `spiel/engine/stil.js` rechnet das laufende Bild in einen
Puffer, färbt es um (Game-Boy-Color-Palette mit 4 Farbstufen je Kanal und Dithering, DS-Palette, 3DS-Wärme, Gen-7-Gold,
HD-Schärfung) und legt Raster, Scanlines, Bloom, Warmlicht oder Vignette darüber. Die
Overlays (Dialoge, Menüs, Toasts) werden danach gezeichnet und bleiben scharf.
Ab Gen 6 (3 Orden) übernimmt `spiel/engine/gl3d.js` die Oberwelt und den Kampf: ein
eigener WebGL-1-Renderer ohne Bibliothek mit Licht, Nebel, Wasserwellen, Low-Poly-
Gelände, Häusern, Bäumen, Figuren und Auramon-Modellen. Die Epochen unterscheiden
sich dabei auch im 3D-Licht (Gen 6 warm, Gen 7 golden, Gen 8 kühl und klar).
`AL.stilKarteErweitern(karte, stufe)` erzeugt eine tiefe Kopie der Karte, öffnet 1–2
sichere Zugänge am alten Rand und hängt rechts/unten neue Fläche mit Gras, Wegen und
Gegenständen an. Das Original in `AL.KARTEN` bleibt unverändert.

## 7. Aufbau des Projekts

```
spiel/                    das fertige Spiel (Browser)
  index.html, style.css   Einstieg, Favicon, Bildschirmsteuerung für Handy
  icon.png                neues Auraland-Icon (Favicon)
  engine/                 kern, gfx, stil, gl3d (WebGL-3D), kampf, spiel, menue, admin, welt, online (klassische Skripte, laufen per file://)
  netz/peerjs.min.js      PeerJS 1.5.5 (MIT-Lizenz) für die direkte WebRTC-Verbindung, lokal eingebunden
  daten/                  wesen.js (400 Auramon + Riolu), karten.js (18 Karten), geschichte.js,
                          erweiterung.js (Nebenkampagne 1), erweiterung2.js (Nebenkampagne 2)
  musik.js                Klangerzeuger: 21 Stücke, 18 Klänge, alles eigene Kompositionen
  assets/held/            die 10 Original-Heldenbilder (unverändert)
  VERTRAG.md              Bauvertrag (Kacheln, Skriptsprache, Pflicht-IDs)
tools/uebersicht.html     Übersicht aller Grafiken
verpackung/               Bauvorlagen für Windows-EXE (Electron) und Android-APK (Capacitor)
  electron/build/         icon.ico (16–256 px) und icon.png für das Desktop-Logo
test_bilder/              Screenshots aus den Prüfungen (nur lokal, nicht im Git)
```

## 8. Musik und Rechte

`spiel/musik.js` erzeugt alle 21 Stücke und 18 Klänge selbst mit WebAudio: Titel,
Dörfer, wilde Wege, Arenen, Kämpfe, Bosse, Finale, Abspann, dazu vier Zusatzstücke
(`nebel`, `wolke`, `sonne`, `tiefe`). Die Stücke sind eigenständige Original-
kompositionen des Projekts (Melodie, Gegenstimme, Bass, Arpeggio, Schlagzeug). Es wurden
keine Melodien aus Pokémon oder anderen Spielen übernommen und keine fremden
Audiodateien eingebunden. Damit ist die Musik frei von Rechten Dritter. Musik und
Lautstärke sind in den Optionen einstellbar; die erste Eingabe startet den Ton.

## 9. Wie wurde getestet – und was nicht?

**Geprüft:**

- `node --check` auf allen Skripten (inkl. `stil.js`, `musik.js`, `erweiterung.js`,
  `erweiterung2.js`).
- Node-Integrationstest mit Canvas-Mock: Laden aller 30 Karten, 215 Skripte und der
  Musik-API; Soul-Link-Paarung (Riolu ↔ Starter) und Mitfallen; Epochenstufen
  0,1,1,2,3,3,3,4,4 für 0–8 Orden; Kartenexpansion aller Karten in allen Stufen
  (0 Fehler); Speichern/Laden mit Soul-Link; Heimat-Epochen-Abdeckung aller
  Wildkarten (alle 5 Epochen besetzt).
- **Echter Browser (Cloud-Chromium):** Titel mit neuem Logo und Zwei-Spalten-Menü;
  neues Soul-Link-Spiel mit Koop gestartet; Prolog-Dialoge durchgeklickt; Koop-Bewegung
  mit WASD (Spieler 1) und Pfeiltasten (Spieler 2) gleichzeitig; Mitlauf-Partner folgt
  der Spur; Kartenwechsel von Gen 1–2 auf Gen 4–5 nach dem ersten Orden (46×28 →
  51×32, Banner, neue Gegenstände); Sprung auf Gen 8 nach 7 Orden (66×44);
  Screenshots der Stile, des Koop-Kampfes mit „P2 hilft“, des Kristallmarkts und der
  Meisterhalle; Start der Skripte `am_aurora` und `nb_mara` ohne Fehler; Tonzustand
  `running` nach Eingabe. In der Konsole: keine Spielfehler, nur Autoplay- und
  Canvas-Hinweise.
- **Online-Multiplayer im selben Browser geprüft:** Zwei getrennte Browser-Seiten
  (Host und Gast) über den öffentlichen PeerJS-Vermittlungsserver verbunden; der Gast
  trat mit einem echten 6-stelligen Raumcode bei. Der Host lud seinen Spielstand in
  Lindenfurt, der Gast sah laufende Live-Bilder (JPEG-Frames kamen an, Gast-Zeichenfläche
  gefüllt) und steuerte Spieler 2 mit gehaltener Pfeiltaste von (19,19) bis (26,19)
  nach rechts und in einem zweiten Testlauf bis (14,19) nach links.
  Mit A/Enter öffnete der Gast an Tante Odas NPC das echte Dialogfenster („Tante Oda“).
  Die Trennfunktion beendete die Verbindung; keine Fehler in der Konsole.
- **Online-Multiplayer über zwei getrennte Netze geprüft:** Host war der Cloud-Browser
  dieser Arbeitsumgebung, Gast ein GitHub-Actions-Runner (Ubuntu) in einem anderen
  Netzwerk mit eigenem Headless-Chromium und lokal ausgeliefertem `spiel/` (gleiche
  Skripte, Commit `e5b8194`). **Direkter Lauf:** Verbindung über STUN (`srflx`/`srflx`),
  33 JPEG-Bilder empfangen, keine Spielfehler. **Relay-Lauf** mit erzwungenem
  `iceTransportPolicy: 'relay'` auf beiden Seiten: Verbindung über
  `turn:turn.quickblox.com:3478?transport=udp`, Kandidaten `relay`/`relay`, 29 Bilder
  empfangen. Der Gast hielt Pfeil rechts 1,6 s; Spieler 2 wurde auf dem frischen
  Spielstand des Hosts erzeugt und lief nach rechts bis Feld (28,19). Läufe:
  [direkt](https://github.com/morretv/auraland/actions/runs/53061654623),
  [Relay](https://github.com/morretv/auraland/actions/runs/53062034357). Der
  vorübergehende Test-Workflow wurde danach wieder entfernt.
- **Verpackung geprüft:** Der GitHub-Actions-Lauf
  [53062034323](https://github.com/morretv/auraland/actions/runs/53062034323) baute
  EXE und APK erfolgreich. Die APK enthält laut `aapt` das Recht
  `android.permission.INTERNET` sowie `assets/public/engine/online.js` und
  `assets/public/netz/peerjs.min.js`; im Electron-Paket liegen die aktualisierten
  Online-Dateien mit TURN-Konfiguration.
- Screenshots in `test_bilder/`: `r3_titel2.png`, `r3_welt_gen12.png`,
  `r3_welt_gen45_banner.png`, `r3_welt_gen8.png`, `r3_kampf_koop.png`,
  `r3_kristallmarkt.png`, `r3_meisterhalle.png`, `r4_online_panel.png`,
  `r4_online_gast.png`, `r4_titel_online.png`.

**Nicht geprüft:**

- Die beiden neuen Nebenkampagnen wurden nicht komplett durchgespielt. Karten,
  Warps, Erreichbarkeit, Skript-Referenzen, Sprecher, Textlängen und Wesen-IDs wurden
  per Node-Test geprüft; der Erzählfluss und die Balance der neuen Kämpfe nicht.
- Den Klang der neuen Musik konnte ich nicht anhören (kein Audioausgang). Der
  Klangerzeuger lief im Browser mit Zustand `running`.
- Der komplette Hauptdurchlauf beider Enden mit der neuen Engine (Soul-Link/Epochen)
  wurde nicht erneut gespielt; die alten Durchläufe stammen aus einer früheren Runde.
- Windows-EXE und Android-APK werden über GitHub Actions gebaut (siehe Abschnitt 11).
  Die EXE und die APK mit Online-Multiplayer wurden nicht auf einem echten Windows-PC
  oder Android-Gerät gestartet. Die Netzprüfung lief mit Browser-Chromium auf beiden
  Seiten (Cloud und GitHub-Runner), nicht mit installierter EXE/APK auf realen Geräten.
- Handy-Bildschirmknöpfe, Maus und Touch wurden nicht auf einem echten Gerät getestet.

## 10. Spielzeit – ehrliche Schätzung

Die Vorgabe waren 20–30 Stunden. Das wird nach ehrlicher Rechnung **nicht** erreicht.
Die Daten ergeben für einen gründlichen ersten Durchlauf mit beiden Nebenkampagnen
etwa **10 bis 16 Stunden**, mit sehr viel Training, Sammeln und Auradex-Vervollständigung
vielleicht **18 Stunden**:

| Posten | Rechnung | grob |
|---|---|---|
| Pflichtkämpfe | 37 Kämpfe × ca. 55 s | 35 min |
| Kämpfe der Nebenkampagnen | 77 Kämpfe × ca. 55–70 s | 70–90 min |
| Dialoge | 1.201 Textfelder × ca. 7 s (Lesen, Typewriter, Klicken) | 140–160 min |
| Wege | 30 Karten (12 neue, teils große Karten) | 100–150 min |
| Rätsel | 7 Mechanik-Karten + Finale + neue Gebiete | 45–75 min |
| Nebenquests, Basar, Truhe, Auradex, Lume, Aura-Tafeln, Wächter, Training | – | 180–360 min |

Summe: **ca. 10–16 Stunden**, bei sehr gründlichem Spielen bis etwa 18 Stunden.
20–30 Stunden wären nur mit sehr viel Grinden oder deutlich mehr Inhalten erreichbar.
Der F9-Spielzeitmesser zählt die echte Zeit mit.

## 11. Windows-EXE und Android-APK

Die vollständige Anleitung steht in `verpackung/ANLEITUNG.md`.

**Windows:** `bash verpackung/baue_exe.sh` (auf Windows in Git Bash). Auf einem
Windows-Rechner entsteht `verpackung/electron/dist/Auraland-Setup-1.1.0.exe`. Auf
Linux baut das Skript ohne Wine automatisch das portable ZIP
`verpackung/electron/dist/Auraland-Windows-x64.zip`.

Das Desktop-Logo ist neu: `verpackung/electron/build/icon.ico` (16, 24, 32, 48, 64,
128, 256 px) und `icon.png` liegen im Build-Ordner; in `verpackung/electron/package.json`
stehen `"buildResources": "build"` und `"win.icon": "build/icon.ico"`. Der
`kopiere_spiel.js`-Schritt nimmt die neuen Spieldateien (inkl. `erweiterung2.js`,
`stil.js`, `icon.png`) automatisch mit.

**Android:** `bash verpackung/baue_apk.sh` mit Android Studio (Java + Android SDK).

**Automatisch auf GitHub:** `.github/workflows/build.yml` baut bei jedem Hochladen und
auf Knopfdruck beides. Die fertigen Dateien liegen unter **Actions → Lauf → Artifacts**
(`Auraland-Windows-EXE` und `Auraland-Android-APK`).

**Release bauen:** Ein Versions-Tag wie `v1.1.0` startet denselben Bau und legt
zusätzlich automatisch ein GitHub-Release mit EXE und APK an:

```bash
git tag v1.1.0
git push origin v1.1.0
```

Die Dateien stehen dann unter **GitHub → Releases** zum Herunterladen bereit.

| Ergebnis | Status |
|---|---|
| Windows Installations-EXE | Wird bei jedem Push über GitHub Actions gebaut; Ergebnis und Datei unter Actions → Lauf → Artifacts. Enthält die Online-Dateien mit TURN; nicht auf einem echten Windows-PC gestartet. |
| Windows portables ZIP | liegt noch aus einer früheren Runde unter `verpackung/electron/dist/` (nicht im Git); enthält den alten Stand |
| Android-APK | Wird bei jedem Push über GitHub Actions gebaut; Ergebnis und Datei unter Actions → Lauf → Artifacts. Enthält das Internet-Recht und die Online-Dateien; nicht auf einem echten Android-Gerät gestartet. |

## 12. Bekannte Grenzen

- **Mehrspieler:** Es gibt lokalen Koop an einem Gerät und Online-Koop über das
  Internet (Raumcode, Host + ein Gast). Im Online-Modus sieht der Gast das Spielbild
  des Hosts als Live-Stream (ca. 10–12 Bilder/s) und steuert Spieler 2 mit leichter
  Netzverzögerung; er hat keinen eigenen Beutel und kein eigenes Team, sondern hilft
  wie im lokalen Koop mit der Partner-Aura. Der Host muss im Spiel bleiben und sollte
  das Fenster im Vordergrund haben. Getestet wurde Browser-Chromium auf zwei getrennten
  Netzen (Cloud-Browser als Host, GitHub-Actions-Runner als Gast), direkt über STUN und
  erzwungen über TURN. Nicht getestet: echte physische Geräte, EXE/APK auf realen
  Geräten, Mobilfunk-NAT und Firewalls, die UDP und TCP 3478 komplett blockieren.
  Die öffentlichen PeerJS- und TURN-Server sind kostenlos und ohne
  Verfügbarkeitsgarantie; für Dauerbetrieb ist ein eigener TURN-Server empfehlenswert.
- **Soul-Link** ist eine optionale Spielvariante für neue Spiele. Bestehende Spielstände
  lassen sich nicht nachträglich auf Soul-Link umstellen.
- **Kartenwachstum** erfolgt rechts und unten; alte Kartenkoordinaten bleiben gleich.
  Die neuen Flächen sind begehbar, aber nicht mit eigenen Storys gefüllt.
- **Heimat-Epochen** sind für die 400 erfundenen Auramon eine feste Zuordnung nach
  ID-Muster, keine echte Pokédex-Herkunft. Nur Riolu ist als echtes Gen-4-Wesen
  eingeordnet.
- **Spielzeit** liegt nach Rechnung bei 10–16 (maximal ca. 18) Stunden, nicht bei
  20–30.
- **APK/EXE** werden über GitHub Actions gebaut (siehe Abschnitt 11). Das alte portable
  ZIP unter `verpackung/electron/dist/` enthält einen früheren Stand.
- **Seiten-Cache:** Nach eigenen Änderungen an Dateien in `spiel/` die Versionszahl in
  `spiel/index.html` erhöhen (aktuell `?v=15`).

## 13. Herkunft und Rechte

Der Prototyp `auraland.html` und die Heldendateien aus `Auraland_Grafik.sb3` stammen vom
Nutzer. Alle übrigen Inhalte (Engine, Karten, Wesen, Geschichte, Musik, Figuren, das
Auraland-Icon) wurden für dieses Spiel neu erstellt; es wurden keine Inhalte, Melodien
oder Grafiken aus bekannten Spielen übernommen. Riolu ist das einzige benannte Wesen
aus einer anderen Marke und war als Wunsch des Nutzers von Anfang an Teil des Spiels.
Die Original-Heldendateien wurden nicht verändert.
