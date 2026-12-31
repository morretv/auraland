# Auraland – Bauvertrag (verbindlich für alle Module)

Dieses Dokument legt fest, wie die einzelnen Dateien zusammenarbeiten.
Alle Dateien liegen unter `spiel/`. Jedes Modul hängt seine Daten an das globale
Objekt `AL` (`window.AL = window.AL || {}`). Es werden **keine** ES-Module,
kein Build-Werkzeug und keine externen Dateien (Fonts, Bilder, Sounds) verwendet.
Alles muss direkt über `index.html` im Browser laufen (auch per `file://`).

## 1. Dateien und Besitzer

| Datei | Inhalt | Besitzer |
|---|---|---|
| `spiel/index.html`, `spiel/style.css` | Einstieg, Canvas, Skript-Reihenfolge | Engine |
| `spiel/engine/kern.js` | Hilfen, Eingabe, Bitmap-Schrift, Skalierung | Engine |
| `spiel/engine/gfx.js` | Kacheln, Figuren, Held, Partikel, Schrift-Effekte | Engine |
| `spiel/engine/kampf.js` | rundenbasierter Kampf mit Animationen | Engine |
| `spiel/engine/spiel.js` | Oberwelt, Menüs, Dialoge, Skript-Ausführung, Speichern, Kapitel, Abspann | Engine |
| `spiel/daten/wesen.js` | 40 Wesen, Attacken, Pixel-Rezepte und Zeichenfunktionen | Agent „Wesen“ |
| `spiel/daten/karten.js` | alle Karten, NPCs, Warps, Begegnungen, Gegenstände | Agent „Karten“ |
| `spiel/daten/geschichte.js` | alle Dialog-Skripte (AL.SKRIPTE) und Personen (AL.PERSONEN) | Agent „Geschichte“ |
| `spiel/musik.js` | Musikstücke und Klangeffekte per WebAudio | Agent „Musik“ |
| `verpackung/` | Electron (Windows-EXE) und Capacitor (Android-APK) | Agent „Verpackung“ |
| `tools/uebersicht.html` | Übersichtsseite aller Grafiken | Engine |

Ladereihenfolge in `index.html`:
`kern.js`, `musik.js`, `daten/wesen.js`, `daten/karten.js`, `daten/geschichte.js`,
`gfx.js`, `kampf.js`, `spiel.js`, dann Startaufruf.

## 2. Namespace und Grundtypen

```js
window.AL = window.AL || {};
```

### 2.1 Elemente (Typen)
Genau diese neun Schlüssel werden verwendet:
`feuer`, `wasser`, `pflanze`, `fels`, `elektro`, `frost`, `licht`, `schatten`, `wind`.

### 2.2 Personen (`AL.PERSONEN`)
Objekt: Schlüssel → `{ name:'Tante Oda', farbe:'#e8b06a' }`.
Zulässige `sprich`-Schlüssel:
`oda`, `mika`, `veyr`, `jule`, `quirin`, `pim`, `flora`, `tobias`, `maris`,
`jorin`, `bri`, `gneis`, `nyx`, `aurel`, `ordnung` (Ordensmitglied der Stille),
`dorf` (Dorfbewohner*in), `haendler` (Händler*in).
Der Held spricht **nie**. Für Gedanken des Helden wird `denken` benutzt.

## 3. Wesen (`spiel/daten/wesen.js`)

### 3.1 Daten
`AL.WESEN` ist ein Array mit 400 Einträgen; Index 0 hat ID 1. Reihenfolge und IDs
sind fest (Abschnitt 3.3). Jeder Eintrag:

```js
{
  id: 1,
  name: 'Glumanda',
  typ: ['feuer'],                 // 1 oder 2 Typen aus 2.1
  stats: { lp:45, ang:52, ver:43, ini:48 },   // Basiswerte, lp 35..110, andere 30..115
  fangrate: 150,                  // 30 (sehr schwer) .. 220 (leicht); Starter 45, Lume 0
  ep: 64,                         // Erfahrungspunkte beim Besiegen (40..180)
  entwicklung: { stufe: 16, zu: 4 },  // optional, sonst weglassen
  lernt: [[1,'Glutstich'], [5,'Funkenschlag']],  // [Level, Attackenname], aufsteigend, 5..9 Stück
  dex: 'Ein kleines Feuermolch-Auramon ...',    // 1–2 Sätze
  fundort: 'Blütenhain, Sonnenwacht',          // kurzer Text
  rezept: { /* siehe 3.2 */ }
}
```

### 3.2 Pixelbilder der Wesen
Der Agent „Wesen“ schreibt in dieselbe Datei einen Zeichner, der aus dem
`rezept` (lesbare Angaben: Körperform, Farben, Augen, Hörner, Flügel, Schweif,
Muster …) beim ersten Aufruf unsichtbare Zeichnungen erzeugt. Pflicht-API:

- `AL.wesenBild(id, zustand, frame)` → `HTMLCanvasElement` 64×64 Pixel, transparenter
  Hintergrund. `zustand`: `'ruhe'` (mit `frame` 0 oder 1: zwei Atembilder),
  `'angriff'` (Angriffspose), `'treffer'` (Trefferreaktion, leicht zurückgelehnt).
- `AL.wesenKopf(id)` → `HTMLCanvasElement` 32×32 Pixel (Porträt für Menüs/Dex).

Regeln:
- Nur Zeichenfunktionen auf Canvas, keine externen Bilder. Kräftige, gut
  unterscheidbare Farben, dunkle Umrisse (nicht reinschwarz, z. B. `#221c2b`).
- Jedes der 400 Auramon muss auf einen Blick von den anderen unterscheidbar sein
  (Silhouette, Farbe, Merkmale).
- Die drei Startpartner sind originale Pixel-Auramon nach ihren Vorlagen:
  1 Glumanda: Feuermolch mit Schweifflamme (orange, heller Bauch),
  2 Froxy: Wasserfrosch mit großen gelben Augen und Nasenblasen (blau),
  3 Bauz: rundes Pflanzenküken mit weißem Gesicht und grüner Blattschleife (braun/beige).
- 40 Lume: kleines Lichtwesen, warmes Gelb/Weiß, zart, leuchtend.
- `AL.wesenBild` muss für alle 40 IDs und alle Zustände funktionieren, auch
  bevor ein Bild gezeichnet wurde (dann sofort erzeugen).

### 3.3 Feste Wesenliste (ID, Name, Typ, Entwicklung)

| ID | Name | Typ | Entwicklung |
|---|---|---|---|
| 1 | Glumanda | feuer | → 4 ab Lv 16 |
| 2 | Froxy | wasser | → 6 ab Lv 16 |
| 3 | Bauz | pflanze | → 8 ab Lv 16 |
| 4 | Glutexo | feuer | → 5 ab Lv 32 |
| 5 | Glurak | feuer, wind | |
| 6 | Amphizel | wasser | → 7 ab Lv 32 |
| 7 | Quajutsu | wasser, schatten | |
| 8 | Arboretoss | pflanze | → 9 ab Lv 32 |
| 9 | Silvarro | pflanze, schatten | |
| 10 | Blattwicht | pflanze | → 11 ab Lv 20 |
| 11 | Dornenwächter | pflanze | |
| 12 | Knospchen | pflanze | → 13 ab Lv 24 |
| 13 | Leuchtblume | pflanze, licht | |
| 14 | Rankenwicht | pflanze | |
| 15 | Wollwolke | wind | → 16 ab Lv 22 |
| 16 | Sturmschwinge | wind | |
| 17 | Flaumfink | wind | |
| 18 | Böenkatze | wind | |
| 19 | Pfützenqualle | wasser | |
| 20 | Korallenwächter | wasser, fels | |
| 21 | Eiskrümchen | frost | → 22 ab Lv 22 |
| 22 | Gletschertroll | frost | |
| 23 | Flockenkäuzchen | frost, wind | |
| 24 | Eiszapfenwicht | frost | |
| 25 | Glutbiene | feuer | |
| 26 | Magmawurm | feuer, fels | |
| 27 | Aschenfuchs | feuer | |
| 28 | Kieselchen | fels | → 29 ab Lv 20 |
| 29 | Findlingsriese | fels | |
| 30 | Kristallborke | fels | |
| 31 | Höhlenkrabbler | fels, schatten | |
| 32 | Funkelkäfer | elektro | |
| 33 | Blitzmarder | elektro, wind | |
| 34 | Donnerhorn | elektro | |
| 35 | Dusterwicht | schatten | |
| 36 | Nebelmarder | schatten, frost | |
| 37 | Nachtfalter | schatten, wind | |
| 38 | Glühhäschen | licht | |
| 39 | Morgenhirsch | licht, pflanze | |
| 40 | Lume | licht | (nicht fangbar, nicht entwickeln) |

### 3.4 Attacken (`AL.ATTACKEN`)
Objekt: Name → Eintrag. 48 bis 60 Attacken, alle neun Typen abgedeckt, deutsche,
selbst erfundene Namen. Jede Attacke:

```js
'Glutstich': {
  typ: 'feuer',
  staerke: 40,          // 0 bei Statusattacken
  genau: 100,           // 0 bedeutet: trifft immer
  kpp: 25,              // 15..35
  prio: 0,              // -1, 0 oder +1
  effekt: { art:'status', status:'brand', chance:30, ziel:'gegner' },
  // oder { art:'wert', wert:'ang'|'ver'|'ini', stufe:+1|-1, chance:100, ziel:'selbst'|'gegner' }
  // oder { art:'heilung', anteil:0.5 }
  // oder ganz weglassen
  beschreibung: 'Kurzer Satz für den Kampftext.'
}
```

Statuswerte: `brand` (verliert jede Runde KP, Angriff schwaecher), `frost`
(20 % Aussetzer), `laehmung` (Initiative halbiert, 25 % Aussetzer), `gift`
(verliert jede Runde KP), `schlaf` (1–3 Runden Aussetzer).
Balance: Stärke 30–45 (Anfang), 50–70 (Mittel), 75–95 (stark), 100–120 (nur
höchste Level), Statusattacken `staerke:0`. Jedes Wesen muss brauchbare Attacken
lernen, inklusive mindestens einer Attacke seines eigenen Typs auf Level 1.
Starke Attacken (Stärke ≥ 80) nur für hohe Level (≥ 34).

## 4. Karten (`spiel/daten/karten.js`)

`AL.KARTEN` ist ein Objekt: Karten-ID → Karte.

```js
AL.KARTEN.lindenfurt = {
  name: 'Lindenfurt',
  biome: 'wiese',           // 'wiese'|'wald'|'klippe'|'meer'|'schnee'|'glut'|'fels'|'schatten'|'himmel'
  musik: 'dorf',            // 'dorf'|'wiese'|'wald'|'klippe'|'meer'|'schnee'|'glut'|'fels'|'schatten'|'himmel'
  mechanik: null,           // siehe 4.3
  zeilen: [ '....', '....' ],  // gleich lange Zeilen, nur Zeichen aus 4.1
  warps: [ { x:20, y:1, zu:'k1_wild', tx:3, ty:20 } ],   // Kachelkoordinaten (0-basiert)
  npcs: [ { x:12, y:9, figur:'oda', blick:'down', skript:'prolog_oda',
            name:'Tante Oda', bedingung:{ nichtFlagge:'x' } } ],  // bedingung optional
  trigger: [ { x:10, y:14, skript:'prolog_ankunft', einmal:true,
               bedingung:{ kapitel:1 } } ],        // bedingung optional
  gegenstaende: [ { x:5, y:7, name:'Heiltrank', anzahl:1 } ],  // optional
  begegnung: [ [12, 4, 6, 30], [14, 4, 6, 25] ],   // [wesenId, minLv, maxLv, Gewicht]
  begegnungsRate: 0.10,      // Chance pro Schritt auf Begegnungskachel
  kacheln: [',']             // Kacheln mit Begegnungen; Standard [',']
};
```

Regeln:
- Karten sind 36 bis 56 Zeichen breit und 22 bis 40 Zeilen hoch. Jede Zeile ist
  exakt gleich lang. Am Rand liegt immer eine geschlossene Begrenzung
  (Bäume, Fels, Wasser, Zaun, Mauer) – außer an Warps.
- Jeder Warp zeigt auf eine existierende Zielkachel, die begehbar ist und
  nicht auf einem NPC, Trigger oder Gegenstand liegt. Ziel-Warps liegen
  mindestens 2 Kacheln entfernt vom Ankunftspunkt.
- NPCs, Trigger und Gegenstände stehen auf begehbaren Kacheln, nie auf Warps.
- Kein NPC und kein Gegenstand blockiert einen Warp, einen Durchgang oder den
  Weg zwischen zwei Warps. Jede Karte muss vom Ankunftspunkt aus vollständig
  begehbar sein (außer Bereichen hinter Rätseltoren).
- Jede Stadt hat genau eine Heilfeld-Kachel `+` und einen Händler-NPC mit
  `skript:'laden'`. Jede Stadt hat einen Pim-NPC (Figur `pim`, Skript `pim`
  bzw. `pim_kX` laut Liste in Abschnitt 6).
- `begegnung` nur auf Karten mit Begegnungskacheln. Gewichte sind positive
  ganze Zahlen. Levelbereiche laut Abschnitt 6.

### 4.1 Kachel-Legende

Begehbar:
| Zeichen | Bedeutung |
|---|---|
| `.` | Wiese / normaler Boden |
| `,` | hohes Gras (Begegnungen) |
| `w` | Weg |
| `s` | Sand |
| `S` | Schnee |
| `p` | Pflaster (Stadt) |
| `A` | Ascheboden |
| `m` | Moosboden |
| `d` | Dunkelboden (Höhle/Schattenland) |
| `E` | Eisboden |
| `B` | Brücke (über Wasser) |
| `+` | Heilfeld (heilt Team und füllt Fangkristalle auf) |
| `P` | Druckplatte (Kapitel 4) |
| `=` | Lichtbrücke (nur begehbar, wenn Gruppe 3 an) |
| `?` | Aura-Pfad (nur begehbar in der Nähe eines Lichtkristalls `*`, Abstand ≤ 4) |
| `1` | Kristallschalter (Gruppe 1 an) |
| `3` | Zeitschalter (Gruppe 2 an, 70 Schritte lang) |
| `5` | Brückenschalter (Gruppe 3 umschalten) |
| `>` `<` `^` `v` | Windfeld (schiebt den Helden in Pfeilrichtung) |

Blockiert:
| Zeichen | Bedeutung |
|---|---|
| `~` | Wasser |
| `T` | Baum |
| `F` | Fels |
| `V` | Vulkanfels |
| `Z` | Zaun |
| `K` | großer Aurakristall |
| `I` | Kristallsäule |
| `L` | Laterne |
| `O` | Schiebefels (kann in Kapitel 4 geschoben werden) |
| `*` | Lichtkristall (leuchtet, blockiert) |
| `H` | Hauswand |
| `h` | Hauswand mit Fenster |
| `R` | Dach |
| `D` | Haustür (blockiert) |
| `W` | Arenawand |
| `X` | Arenadach |
| `Y` | Arenatür (blockiert) |
| `C` | Turmwand |
| `U` | Turmdach |
| `J` | Turmtür (blockiert) |
| `2` | Kristalltor (offen, wenn Gruppe 1 an) |
| `4` | Zeittor (offen, wenn Gruppe 2 an) |
| `Q` | Drucktor (offen, solange eine Druckplatte `P` gedrückt ist) |

### 4.2 Mechaniken je Kapitel
- Kapitel 1: `mechanik:'schalter'` – Schalter `1` öffnet Tore `2`.
- Kapitel 2: `mechanik:'wind'` – Windfelder `> < ^ v` tragen den Helden.
- Kapitel 3: `mechanik:'zeit'` – Zeitschalter `3` öffnet Tore `4` für 70 Schritte.
- Kapitel 4: `mechanik:'schieben'` – Schiebefels `O` auf Druckplatte `P` öffnet `Q`.
- Kapitel 5: `mechanik:'bruecken'` – Schalter `5` schaltet Lichtbrücken `=` um.
- Kapitel 6: `mechanik:'aura'` – Aura-Pfad `?` ist nur nahe bei `*` begehbar.
- Kapitel 7: `nebel:true` – Sichtkreis um den Helden; Karte nutzt zusätzlich `mechanik:'bruecken'`.
- Kapitel 8: `mechanik:'alles'` – Himmelsturm kombiniert Schalter, Zeit, Brücken und Aura.
Jede dieser Mechaniken muss in der zugehörigen Wild-Karte (kX_wild) in einem
kleinen, lösbaren Rätsel vorkommen, das den Weg zur Stadt versperrt.
Karten außerhalb des Kapitels nutzen keine fremden Mechanik-Kacheln.

### 4.3 Welt und Warps (fest)

Reihenfolge des Weges (jede Verbindung hat Hin- und Rückwarp):

1. `lindenfurt` (Startdorf) ⇄ `k1_wild` (Eingang West) ; `k1_wild` (Ausgang Ost) ⇄ `sonnenwacht` (West)
2. `sonnenwacht` (Nord) ⇄ `k2_wild` (Süd) ; `k2_wild` (Nord) ⇄ `windau` (Süd)
3. `windau` (Ost) ⇄ `k3_wild` (West) ; `k3_wild` (Ost) ⇄ `moewenhafen` (West)
4. `moewenhafen` (Nord) ⇄ `k4_wild` (Süd) ; `k4_wild` (Nord) ⇄ `frostpass` (Süd)
5. `frostpass` (Ost) ⇄ `k5_wild` (West) ; `k5_wild` (Ost) ⇄ `glutstatt` (West)
6. `glutstatt` (Nord) ⇄ `k6_wild` (Süd) ; `k6_wild` (Nord) ⇄ `steinfurt` (Süd)
7. `steinfurt` (Ost) ⇄ `k7_wild` (West) ; `k7_wild` (Ost) ⇄ `dunkelstatt` (West)
8. `dunkelstatt` (Nord) ⇄ `k8_wild` (Süd) ; `k8_wild` (Nord) ⇄ `himmelsstadt` (Süd) ;
   `himmelsstadt` (Nord, Turmtür) ⇄ `himmelsturm` (Süd)

Biome/Musik:
| Karte | biome | musik |
|---|---|---|
| lindenfurt | wiese | dorf |
| k1_wild | wiese | wiese |
| sonnenwacht | wiese | dorf |
| k2_wild | wiese | wiese |
| windau | wiese | dorf |
| k3_wild | klippe | klippe |
| moewenhafen | meer | meer |
| k4_wild | schnee | schnee |
| frostpass | schnee | schnee |
| k5_wild | glut | glut |
| glutstatt | glut | dorf |
| k6_wild | fels | fels |
| steinfurt | fels | dorf |
| k7_wild | schatten | schatten |
| dunkelstatt | schatten | dorf |
| k8_wild | himmel | himmel |
| himmelsstadt | himmel | dorf |
| himmelsturm | himmel | himmel |

### 4.4 Begegnungen (Levelbereiche)
| Karte | Level | mögliche Wesen (IDs) |
|---|---|---|
| k1_wild | 4–7 | 12, 14, 10, 15, 17, 28, 25 |
| k2_wild | 9–12 | 15, 17, 18, 12, 14, 25, 28, 32, 1, 2, 3 |
| k3_wild | 13–16 | 19, 20, 14, 17, 18, 23, 32, 33, 1, 2, 3 |
| k4_wild | 17–20 | 21, 23, 24, 18, 16, 33, 6, 36 |
| k5_wild | 21–24 | 25, 26, 27, 4, 30, 31, 24, 36, 34, 16 |
| k6_wild | 25–28 | 28, 29, 30, 31, 26, 22, 34, 33, 11, 18 |
| k7_wild | 29–32 | 35, 36, 37, 31, 29, 22, 5, 7, 16, 34, 30 |
| k8_wild | 33–37 | 35, 36, 37, 13, 38, 39, 34, 5, 7, 9, 33, 24 |
| himmelsturm | 38–42 | 37, 36, 38, 39, 13, 34, 9, 5, 7, 35 |

## 5. Skript-Sprache (`spiel/daten/geschichte.js`)

`AL.SKRIPTE` ist ein Objekt: Skript-ID → Array von Befehlen. Ein Befehl ist ein
Objekt. Erlaubte Befehle:

| Befehl | Bedeutung |
|---|---|
| `{sprich:'oda', text:'…'}` | Person spricht (Schlüssel aus 2.2, nie `held`) |
| `{denken:'…'}` | Gedanke des Helden |
| `{text:'…'}` | Erzähltext ohne Namen |
| `{waehle:[{text:'Ja', dann:[…]}, {text:'Nein', dann:[…]}]}` | Auswahl; `dann` optional |
| `{kampf:{art:'trainer'|'wild'|'arena'|'boss', name:'Mika', team:[{wesen:2, lv:6}], belohnung:120, hintergrund:'wiese', musik:'kampf', fangbar:false}}` | Kampf. `art:'wild'` hat genau ein Team-Mitglied. `wesen:'mikaStarter'` ist erlaubt und wird von der Engine auf Mikas Startpartner aufgelöst. `hintergrund`: wiese, wald, klippe, meer, schnee, glut, fels, schatten, himmel. Bei Sieg geht es weiter; bei Niederlage endet das Skript (Weißer Ausfall). |
| `{geben:{gegenstand:'Fangkristall', anzahl:3}}` | Gegenstand geben |
| `{geben:{wesen:4, lv:5}}` | Wesen geben (Team, sonst Truhe) |
| `{geld:100}` | Geld geben (auch negativ erlaubt) |
| `{orden:0}` | Orden Nr. 0..7 verleihen (Index = Kapitel−1) |
| `{flagge:'name'}` / `{flaggeAus:'name'}` | Flagge setzen / löschen |
| `{heile:true}` | Team heilen, Fangkristalle auffüllen |
| `{teleport:{karte:'windau', x:10, y:8, blick:'up'}}` | Held versetzen |
| `{titel:'Kapitel 1', unter:'Der erste Orden', kapitel:1}` | Kapitelkarte zeigen und Kapitelnummer setzen |
| `{starterWahl:true}` | Held wählt aus den drei Startpartnern (Glumanda, Froxy, Bauz) |
| `{gibMikaStarter:true}` | Mika erhält den Startpartner, der dem Helden gegenüber im Vorteil ist |
| `{lume:1}` | Erinnerung an Lume Nr. 1..3 erhalten (setzt Flagge `lume1`..`lume3`) |
| `{notiz:'…'}` | Eintrag ins Logbuch (Auftrag/Notiz) |
| `{held:'frage'|'freude'|'ruhe'|'erschrocken'}` | Symbol über dem Helden |
| `{effekt:'blitz'|'schrei'|'shake'}` | kurzer Bildschirmeffekt |
| `{warte:600}` | Pause in Millisekunden |
| `{fuehre:'skriptId'}` | anderes Skript unmittelbar ausführen |
| `{wenn:{flagge:'x', dann:[…], sonst:[…]}}` | Verzweigung. Auch `nichtFlagge`, `kapitel` (≥), `orden` (≥), `lume` (≥), `alle:[{flagge:'a'},…]`. `sonst` optional. |

Regeln:
- Jeder Text (Feld `text`) ist höchstens 220 Zeichen lang; die Engine bricht
  automatisch in Seiten zu je drei Zeilen um.
- Flagge `lumeAlle` wird von der Engine automatisch gesetzt, sobald `lume1`,
  `lume2` und `lume3` gesetzt sind.
- Skripte sind reine Daten (keine Funktionen, kein `eval`).
- Jede Skript-ID aus Abschnitt 6 muss existieren. Weitere Skripte sind erlaubt.

## 6. Pflicht-Skripte, Figuren und Plot je Karte

Figuren-Codes: `held` (nur Held), `mika`, `oda`, `veyr`, `jule`, `quirin`, `pim`,
`flora`, `tobias`, `maris`, `jorin`, `bri`, `gneis`, `nyx`, `aurel`,
`ordnung`, `trainer_m`, `trainer_f`, `dorf_m`, `dorf_f`, `kind`, `aelter`,
`haendler`, `wache`.

Arenaleiter und Typen: 0 Flora (Pflanze, Sonnenwacht), 1 Tobias (Wind, Windau),
2 Maris (Wasser, Möwenhafen), 3 Jorin (Frost, Frostpass), 4 Bri (Feuer, Glutstatt),
5 Gneis (Fels, Steinfurt), 6 Nyx (Schatten, Dunkelstatt), 7 Aurel (Elektro, Himmelsstadt).

### lindenfurt (Prolog, Kapitel 0)
- Trigger bei Start `prolog_ankunft` (einmal): Der Dorfkristall flackert, Unruhe, graue Feder auf dem Dorfplatz.
- NPC `oda` → `prolog_oda`: erklärt den Dorfkristall; schickt zu Quirin; erzählt vom Himmelsturm (acht Orden öffnen das Tor).
- NPC `quirin` → `prolog_quirin`: `starterWahl`, gibt Fangkristalle (10) und Heiltränke (3), `gibMikaStarter`, erwähnt das Wesenverzeichnis.
- NPC `pim` → `prolog_pim`: Kind kommentiert die graue Feder und die Unruhe.
- NPC `mika` (am Dorfausgang) → `prolog_mika`: erstes Treffen, Kampf 1 gegen Mika (Lv 6), danach geht Mika Richtung Blütenhain.
- Trigger am Ausgang nach k1_wild ist der Warp selbst.

### k1_wild (Blütenhain, Mechanik Schalter)
- Trigger am Westeingang `k1_start`: `{titel:'Kapitel 1', unter:'Der erste Orden', kapitel:1}` und kurze Szene (Pim oder Mika).
- NPCs: `k1_trainer1` (trainer_f, Wanderin Lene, 1–2 Wesen Lv 6–7), `k1_trainer2` (trainer_m, Pfadfinder Bo, 2 Wesen Lv 7–8).
- Rätsel: Schalter `1` öffnet Tor `2` vor dem Ostausgang.
- Gegenstände: mindestens 2 (z. B. Heiltrank, Fangkristall), gern versteckt.

### sonnenwacht (Arena 1, Pflanze)
- Trigger am Eingang `k1_ankunft` (einmal): Kapitel 1, Ankunft, Pim zeigt die Stadt.
- NPC `flora` → `arena1_flora`: Arena 1, Team Pflanze (Lv 8, 9, 10; z. B. 12, 10, 14), `{orden:0}`, `{flagge:'orden1'}`, danach Kapitelboss `k1_boss` einbinden.
- `k1_boss`: Erste Begegnung mit dem Orden der Stille (Jule und/oder Ordensmitglieder rauben den Stadtkristall); man hält sie für gewöhnliche Diebe. Kapitelabschluss: Oda/Quirin/Pim verweisen auf Windau; neugierig auf Kapitel 2.
- NPCs: `k1_dorf1` (dorf_f/dorf_m), `k1_dorf2`; Händler `laden`; Pim `pim_k1`; `+` Heilfeld.

### k2_wild (Windhügel, Mechanik Wind)
- Trigger `k2_start`: Kapitel 2, kurze Szene. NPCs `k2_trainer1`, `k2_trainer2` (Lv 10–12). Rätsel: Windfelder. Gegenstände: mindestens 2.

### windau (Arena 2, Wind)
- Trigger `k2_ankunft` (einmal): Kapitel 2, Ankunft.
- NPC `tobias` → `arena2_tobias`: Arena 2, Team Wind Lv 13, 14, 15 (z. B. 17, 18, 16), `{orden:1}`, `{flagge:'orden2'}`, dann Kapitelboss `k2_boss`.
- `k2_boss`: Orden der Stille, zweite Begegnung; Jule und Untergebene, wieder Diebstahl; Held sieht erste Zweifel? Kapitelabschluss: Hinweis auf Möwenhafen.
- NPC `mika` → `mika2`: zweiter Kampf gegen Mika (Lv 14–15), danach freundlicher Spott.
- NPCs `k2_dorf1`; Händler `laden`; Pim `pim_k2`; `+`.

### k3_wild (Kristallküste, Mechanik Zeit)
- Trigger `k3_start`: Kapitel 3. Trainer `k3_trainer1`, `k3_trainer2` (Lv 14–16). Rätsel: Zeitschalter. Gegenstände: mindestens 2.

### moewenhafen (Arena 3, Wasser)
- Trigger `k3_ankunft` (einmal): Kapitel 3, Ankunft.
- NPC `maris` → `arena3_maris`: Arena 3, Team Wasser Lv 17, 18, 19 (z. B. 19, 6, 20), `{orden:2}`, `{flagge:'orden3'}`, dann `k3_boss`.
- `k3_boss`: Wendung: Menschen in Möwenhafen unterstützen den Orden der Stille freiwillig, weil die Stille ihre Sorgen dämpft. Jule zeigt erstmals Zweifel. Abschluss: Hinweis auf Frostpass.
- NPC `k3_erinnerung` (Figur `aelter` oder `dorf_f`, Name „Alte Leuchtturmwärterin“) → `lume1`: Nebenaufgabe, erste Erinnerung an Lume (Veyr als junger Arenaleiter im Frostpass, Lume als Lichtwesen), gibt `{lume:1}`.
- NPC `k3_dorf1` (Ordenskundgebung), Händler `laden`, Pim `pim_k3`, `+`.

### k4_wild (Frostpfad, Mechanik Schiebefels)
- Trigger `k4_start`: Kapitel 4. Trainer `k4_trainer1`, `k4_trainer2` (Lv 19–21). Rätsel: Schiebefels auf Druckplatte. Gegenstände: mindestens 2.

### frostpass (Arena 4, Frost)
- Trigger `k4_ankunft` (einmal): Kapitel 4, Ankunft.
- NPC `jorin` → `arena4_jorin`: Arena 4, Team Frost Lv 22, 23, 24 (z. B. 24, 23, 22), `{orden:3}`, `{flagge:'orden4'}`, dann `k4_boss`.
- `k4_boss`: Preis der Stille wird sichtbar: Wesen verlieren die Erinnerung an ihre Partner; Jule zweifelt offen; Veyrs Name fällt erstmals. Abschluss: Hinweis auf Glutstatt.
- NPC `mika` → `mika3`: dritter Kampf (Lv 22–23), Mika wirkt unsicherer.
- NPC `pim`/`pim_k4` (Pim erlebt die Erinnerungslücken), Händler `laden`, `+`.

### k5_wild (Glutkluft, Mechanik Lichtbrücken)
- Trigger `k5_start`: Kapitel 5. Trainer `k5_trainer1`, `k5_trainer2` (Lv 23–25). Rätsel: Brückenschalter. Gegenstände: mindestens 2.

### glutstatt (Arena 5, Feuer)
- Trigger `k5_ankunft` (einmal): Kapitel 5, Ankunft.
- NPC `bri` → `arena5_bri`: Arena 5, Team Feuer Lv 26, 27, 28 (z. B. 27, 26, 25), `{orden:4}`, `{flagge:'orden5'}`, dann `k5_boss`.
- `k5_boss`: Veyrs Vergangenheit: Er war Arenaleiter im Frostpass; sein Partner Lume erlosch bei einem Kristallunfall; seither glaubt er, ohne Aura müsse niemand mehr leiden. Kapitelabschluss: Hinweis auf Steinfurt; Oda wirkt bedrückt.
- NPC `k5_lume` (Figur `ordnung` oder `dorf_m`, Name „Reisender Chronist“) → `lume2`: zweite Erinnerung an Lume (Lume und Veyr vor dem Unglück), `{lume:2}`.
- NPC `k5_dorf1`, Händler `laden`, Pim `pim_k5`, `+`.

### k6_wild (Steinbruch, Mechanik Aura-Pfad)
- Trigger `k6_start`: Kapitel 6. Trainer `k6_trainer1`, `k6_trainer2` (Lv 27–29). Rätsel: Aura-Pfad nahe Lichtkristallen. Gegenstände: mindestens 2.

### steinfurt (Arena 6, Fels)
- Trigger `k6_ankunft` (einmal): Kapitel 6, Ankunft.
- NPC `gneis` → `arena6_gneis`: Arena 6, Team Fels Lv 30, 31, 32 (z. B. 31, 30, 29), `{orden:5}`, `{flagge:'orden6'}`, dann `k6_boss`.
- `k6_boss`: Oda besucht Steinfurt; es zeigt sich, dass sie den Kristallunfall mitverursacht hat (sie und Veyr forschten gemeinsam an einem Kristall). Oda bittet um Vergebung, der Held reagiert mitfühlend. Abschluss: Hinweis auf Dunkelstatt.
- NPC `oda` → `k6_oda`: Oda spricht offen über ihre Schuld.
- NPC `k6_lume` (Figur `dorf_f`, Name „Steinmetzwitwe“) → `lume3`: dritte Erinnerung an Lume (Lumes letzter Tag, Veyrs Schmerz), `{lume:3}`.
- NPC `pim` (`pim_k6`), Händler `laden`, `+`.

### k7_wild (Schattenkamm, Mechanik Brücken + Nebel)
- Trigger `k7_start`: Kapitel 7. Trainer `k7_trainer1`, `k7_trainer2` (Lv 31–33). Rätsel: Brückenschalter, `nebel:true`. Gegenstände: mindestens 2.

### dunkelstatt (Arena 7, Schatten)
- Trigger `k7_ankunft` (einmal): Kapitel 7, Ankunft.
- NPC `nyx` → `arena7_nyx`: Arena 7, Team Schatten Lv 34, 35, 36 (z. B. 37, 35, 36), `{orden:6}`, `{flagge:'orden7'}`, dann `k7_boss`.
- NPC `mika` → `k7_mika` (Kampf 4, Lv 34–35): Streit, Mika trennt sich im Zorn („Du hältst mich immer für die Zweite!“), stürmt fort. `k7_boss`: Mika kehrt zurück und hilft im Kapitelboss gegen Ordensleute; Versöhnung. Abschluss: Hinweis auf Himmelsstadt.
- NPC `pim` (`pim_k7`), Händler `laden`, `+`.

### k8_wild (Himmelsstufen, Mechanik alles)
- Trigger `k8_start`: Kapitel 8. Trainer `k8_trainer1`, `k8_trainer2` (Lv 35–37). Rätsel: Schalter, Zeit, Brücken, Aura kombiniert. Gegenstände: mindestens 2.

### himmelsstadt (Arena 8, Elektro)
- Trigger `k8_ankunft` (einmal): Kapitel 8, Ankunft.
- NPC `aurel` → `arena8_aurel`: Arena 8, Team Elektro Lv 38, 39, 40 (z. B. 32, 33, 34), `{orden:7}`, `{flagge:'orden8'}`, dann `k8_boss`.
- NPC `mika` → `mika5` (Kampf 5, Lv 42–43): letzter Freundschaftskampf; Mika sagt, sie will nicht mehr Zweite sein, sondern ihren eigenen Weg gehen.
- `k8_boss`: Der Orden der Stille greift die Stadt an, Jule stellt sich offen gegen Veyr und hilft dem Helden; Veyr erscheint kurz und lädt zum Himmelsturm. Abschluss: Tor öffnet sich mit allen acht Orden.
- NPC `pim` (`pim_k8`), Händler `laden`, `+`.

### himmelsturm (Finale)
- Trigger am Südeingang `turm_start` (einmal): Ankommen im Turm, Atmosphäre, kurze Szene.
- NPCs `turm_mika` → `turm_mika`, `turm_jule` → `turm_jule`, `turm_oda` → `turm_oda`: kurze aufmunternde Gespräche vor dem Finale.
- NPC `veyr` (oben) → `finale_veyr`: großes Abschlussgespräch; `{wenn:{flagge:'lumeAlle', dann:[…gutes Ende…], sonst:[…normales Ende…]}}`.
  - Beide Zweige: Kampf gegen Veyr (art `'boss'`, Team: 35 Lv 45, 36 Lv 45, 37 Lv 46, 31 Lv 46, 40 Lume Lv 48; hintergrund `'himmel'`, musik `'boss'`). Nach Sieg: Dialog.
  - Normales Ende: Kristalle leuchten wieder, Veyr geht allein fort, Held kehrt zu Freunden zurück, `{abspann:'normal'}`.
  - Gutes Ende (lumeAlle): Held zeigt die drei Erinnerungen, Veyr hilft beim Entzünden, im Nachspiel leitet er wieder seine Arena; `{abspann:'gut'}`.
- `turm_start`, `turm_mika`, `turm_jule`, `turm_oda`, `finale_veyr` müssen existieren.

## 7. Musik (`spiel/musik.js`)

Pflicht-API:

```js
AL.AUDIO = {
  spiele(track),        // track aus der Liste unten; gleicher Track läuft weiter, sonst wechseln
  stoppe(),             // Musik anhalten
  sfx(name),            // kurzer Klang
  setzeLautstaerke(wert),   // 0..1 (Gesamtlautstärke)
  setzeMusikAn(an),     // true/false
  aktuell()             // Name des laufenden Stücks oder null
};
```

Musikstücke (alle selbst komponiert, WebAudio, Schleife):
`titel`, `dorf`, `wiese`, `wald`, `klippe`, `meer`, `schnee`, `glut`, `fels`,
`schatten`, `himmel`, `arena`, `kampf`, `boss`, `frieden`, `ende`, `traurig`.
Klänge (SFX): `klick`, `bestaetigen`, `abbrechen`, `text`, `treffer`, `effektiv`,
`schwach`, `fangen`, `fangenOk`, `fangenNein`, `orden`, `levelup`, `heilung`,
`tuer`, `fehler`, `schalter`, `item`, `schritt`.

Regeln: kein externes Audio, keine Audiodateien; AudioContext erst nach erster
Nutzeraktion starten (Browser-Regel). Ein unbekannter Track/Klang darf keinen
Fehler werfen. Alles auf Deutsch kommentiert.
