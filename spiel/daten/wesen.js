// ============================================================================
// Auraland – Auramon, Attacken und Pixelbilder
// Diese Datei enthält alle 400 Auramon (Daten + Zeichenrezept), alle Attacken und
// die Zeichenfunktionen AL.wesenBild / AL.wesenKopf. Alles wird zur Laufzeit
// mit Canvas-Zeichenfunktionen erzeugt; es werden keine Bilder geladen.
// ============================================================================
(function () {
  'use strict';
  var AL = (window.AL = window.AL || {});

  // --------------------------------------------------------------------------
  // 1. Attacken (58 Stück, alle neun Typen, deutsche Namen)
  //    staerke 0 = Statusattacke; genau 0 = trifft immer.
  // --------------------------------------------------------------------------
  AL.ATTACKEN = {
    // --- Feuer ---
    'Glutstich':       { typ: 'feuer', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Ein glühender Stich mit der Stirn.' },
    'Funkenschlag':    { typ: 'feuer', staerke: 45, genau: 100, kpp: 20, prio: 0, effekt: { art: 'status', status: 'brand', chance: 15, ziel: 'gegner' }, beschreibung: 'Schlägt Funken, die den Gegner versengen.' },
    'Rauchschleier':   { typ: 'feuer', staerke: 0, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ang', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Dichter Rauch nimmt dem Gegner die Kraft.' },
    'Lohefeger':       { typ: 'feuer', staerke: 55, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ver', stufe: -1, chance: 30, ziel: 'gegner' }, beschreibung: 'Eine fegende Flamme schwächt die Abwehr.' },
    'Flammenbiss':     { typ: 'feuer', staerke: 60, genau: 95, kpp: 15, prio: 0, effekt: { art: 'status', status: 'brand', chance: 20, ziel: 'gegner' }, beschreibung: 'Ein heißer Biss mit lodernden Zähnen.' },
    'Glutsturm':       { typ: 'feuer', staerke: 85, genau: 90, kpp: 10, prio: 0, effekt: { art: 'status', status: 'brand', chance: 25, ziel: 'gegner' }, beschreibung: 'Ein wirbelnder Sturm aus glühender Asche.' },
    'Infernospeer':    { typ: 'feuer', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Ein gewaltiger Speer aus reiner Flamme.' },

    // --- Wasser ---
    'Tropfenstoß':     { typ: 'wasser', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Ein kräftiger Stoß mit Wasser.' },
    'Blubberblase':    { typ: 'wasser', staerke: 0, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Blasen bremsen den Gegner aus.' },
    'Wasserpeitsche':  { typ: 'wasser', staerke: 55, genau: 100, kpp: 20, prio: 0, beschreibung: 'Ein peitschender Wasserstrahl.' },
    'Heilquelle':      { typ: 'wasser', staerke: 0, genau: 0, kpp: 10, prio: 0, effekt: { art: 'heilung', anteil: 0.5 }, beschreibung: 'Eine sprudelnde Quelle heilt die eigenen KP.' },
    'Brandung':        { typ: 'wasser', staerke: 65, genau: 100, kpp: 15, prio: 0, beschreibung: 'Eine rollende Welle bricht über den Gegner.' },
    'Springflut':      { typ: 'wasser', staerke: 75, genau: 95, kpp: 10, prio: 0, beschreibung: 'Eine hohe Flutwelle überschwemmt das Feld.' },
    'Flutsturz':       { typ: 'wasser', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Ein donnernder Wasserfall stürzt herab.' },

    // --- Pflanze ---
    'Rankenhieb':      { typ: 'pflanze', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Eine Ranke schnellt wie eine Peitsche hervor.' },
    'Wurzelsog':       { typ: 'pflanze', staerke: 0, genau: 100, kpp: 10, prio: 0, effekt: { art: 'status', status: 'gift', chance: 100, ziel: 'gegner' }, beschreibung: 'Giftige Wurzeln klammern sich an den Gegner.' },
    'Blattklinge':     { typ: 'pflanze', staerke: 55, genau: 100, kpp: 20, prio: 0, beschreibung: 'Scharfe Blätter schneiden durch die Luft.' },
    'Dornensalve':     { typ: 'pflanze', staerke: 45, genau: 95, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ang', stufe: -1, chance: 25, ziel: 'gegner' }, beschreibung: 'Dornen prasseln auf den Gegner.' },
    'Pollenwirbel':    { typ: 'pflanze', staerke: 0, genau: 90, kpp: 15, prio: 0, effekt: { art: 'status', status: 'schlaf', chance: 60, ziel: 'gegner' }, beschreibung: 'Süßer Blütenstaub macht schläfrig.' },
    'Sonnentrieb':     { typ: 'pflanze', staerke: 75, genau: 95, kpp: 10, prio: 0, beschreibung: 'Ein Trieb voller Sonnenenergie schießt empor.' },
    'Urwaldhieb':      { typ: 'pflanze', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Uralte Ranken schlagen mit voller Wucht zu.' },

    // --- Fels ---
    'Steinschlag':     { typ: 'fels', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Kleine Steine prasseln auf den Gegner.' },
    'Sandsturm':       { typ: 'fels', staerke: 0, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Feiner Sand bremst den Gegner aus.' },
    'Panzerhaut':      { typ: 'fels', staerke: 0, genau: 0, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ver', stufe: 1, chance: 100, ziel: 'selbst' }, beschreibung: 'Die Haut härtet wie Stein und stärkt die Abwehr.' },
    'Kieselkante':     { typ: 'fels', staerke: 55, genau: 100, kpp: 20, prio: 0, beschreibung: 'Eine scharfe Steinkante trifft den Gegner.' },
    'Geröllwalze':     { typ: 'fels', staerke: 60, genau: 95, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: -1, chance: 25, ziel: 'gegner' }, beschreibung: 'Eine Walze aus Geröll rollt über das Feld.' },
    'Felssturz':       { typ: 'fels', staerke: 75, genau: 90, kpp: 10, prio: 0, beschreibung: 'Ein Felsbrocken stürzt von oben herab.' },
    'Bergschlag':      { typ: 'fels', staerke: 105, genau: 85, kpp: 5, prio: 0, beschreibung: 'Ein Hieb so schwer wie ein ganzer Berg.' },

    // --- Elektro ---
    'Stromstoß':       { typ: 'elektro', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Ein kurzer, kribbelnder Stromschlag.' },
    'Ladeblitz':       { typ: 'elektro', staerke: 0, genau: 0, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ang', stufe: 1, chance: 100, ziel: 'selbst' }, beschreibung: 'Der Körper lädt sich mit Energie auf.' },
    'Funkenschwarm':   { typ: 'elektro', staerke: 55, genau: 95, kpp: 20, prio: 0, effekt: { art: 'status', status: 'laehmung', chance: 15, ziel: 'gegner' }, beschreibung: 'Viele kleine Funken umschwirren den Gegner.' },
    'Blitzkette':      { typ: 'elektro', staerke: 65, genau: 100, kpp: 15, prio: 0, beschreibung: 'Ein Blitz springt in einer Kette auf den Gegner über.' },
    'Donnerschlag':    { typ: 'elektro', staerke: 75, genau: 90, kpp: 10, prio: 0, effekt: { art: 'status', status: 'laehmung', chance: 20, ziel: 'gegner' }, beschreibung: 'Ein lauter Schlag mit krachendem Donner.' },
    'Gewitterhammer':  { typ: 'elektro', staerke: 110, genau: 80, kpp: 5, prio: 0, beschreibung: 'Ein Hammer aus gebündeltem Gewitter.' },

    // --- Frost ---
    'Eissplitter':     { typ: 'frost', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Scharfe Eissplitter fliegen auf den Gegner.' },
    'Schneedecke':     { typ: 'frost', staerke: 0, genau: 0, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ver', stufe: 1, chance: 100, ziel: 'selbst' }, beschreibung: 'Eine Schneeschicht dämpft jeden Treffer.' },
    'Raureif':         { typ: 'frost', staerke: 55, genau: 100, kpp: 20, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: -1, chance: 30, ziel: 'gegner' }, beschreibung: 'Eisiger Reif kriecht über den Gegner.' },
    'Kälteschauer':    { typ: 'frost', staerke: 0, genau: 90, kpp: 15, prio: 0, effekt: { art: 'status', status: 'frost', chance: 80, ziel: 'gegner' }, beschreibung: 'Ein eisiger Wind lässt den Gegner erstarren.' },
    'Gletscherkante':  { typ: 'frost', staerke: 75, genau: 95, kpp: 10, prio: 0, beschreibung: 'Eine scharfe Eiskante bricht aus dem Boden.' },
    'Eiszeit':         { typ: 'frost', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Alles um den Gegner gefriert in Sekunden.' },

    // --- Licht ---
    'Lichtpfeil':      { typ: 'licht', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Ein kleiner Pfeil aus warmem Licht.' },
    'Segen':           { typ: 'licht', staerke: 0, genau: 0, kpp: 10, prio: 0, effekt: { art: 'heilung', anteil: 0.5 }, beschreibung: 'Ein Segen schließt Wunden und heilt die KP.' },
    'Blendlicht':      { typ: 'licht', staerke: 0, genau: 90, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ang', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Ein heller Blitz nimmt dem Gegner die Angriffskraft.' },
    'Sonnenfunke':     { typ: 'licht', staerke: 55, genau: 100, kpp: 20, prio: 0, beschreibung: 'Glühende Funken tanzen um den Gegner.' },
    'Morgenstrahl':    { typ: 'licht', staerke: 75, genau: 95, kpp: 10, prio: 0, beschreibung: 'Ein Strahl der Morgensonne durchbricht die Dunkelheit.' },
    'Himmelsleuchten': { typ: 'licht', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Ein gleißendes Leuchten füllt den ganzen Himmel.' },

    // --- Schatten ---
    'Schattenkratzer': { typ: 'schatten', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Dunkle Krallen greifen nach dem Gegner.' },
    'Fluchblick':      { typ: 'schatten', staerke: 0, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ver', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Ein finsterer Blick lässt die Abwehr sinken.' },
    'Düsterkralle':    { typ: 'schatten', staerke: 55, genau: 100, kpp: 20, prio: 0, beschreibung: 'Eine Kralle aus reiner Dunkelheit.' },
    'Nachtnebel':      { typ: 'schatten', staerke: 60, genau: 95, kpp: 15, prio: 0, effekt: { art: 'status', status: 'schlaf', chance: 20, ziel: 'gegner' }, beschreibung: 'Dichter Nebel wiegt den Gegner in Schlaf.' },
    'Schattenbiss':    { typ: 'schatten', staerke: 75, genau: 90, kpp: 10, prio: 0, beschreibung: 'Ein Biss aus dem Dunkel.' },
    'Abgrundschlag':   { typ: 'schatten', staerke: 110, genau: 85, kpp: 5, prio: 0, beschreibung: 'Eine Welle der Finsternis begräbt den Gegner.' },

    // --- Wind ---
    'Windböe':         { typ: 'wind', staerke: 40, genau: 100, kpp: 25, prio: 0, beschreibung: 'Eine kräftige Böe drückt den Gegner zurück.' },
    'Rückenwind':      { typ: 'wind', staerke: 0, genau: 0, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: 1, chance: 100, ziel: 'selbst' }, beschreibung: 'Treibender Wind macht den eigenen Kämpfer schneller.' },
    'Böenschub':       { typ: 'wind', staerke: 0, genau: 100, kpp: 15, prio: 0, effekt: { art: 'wert', wert: 'ini', stufe: -1, chance: 100, ziel: 'gegner' }, beschreibung: 'Ein Windstoß drückt den Gegner aus dem Tritt.' },
    'Federklinge':     { typ: 'wind', staerke: 40, genau: 100, kpp: 20, prio: 1, beschreibung: 'Eine messerscharfe Feder, die immer zuerst trifft.' },
    'Wirbelsturm':     { typ: 'wind', staerke: 75, genau: 95, kpp: 10, prio: 0, beschreibung: 'Ein Wirbelsturm fegt über das Feld.' },
    'Sturmflügel':     { typ: 'wind', staerke: 105, genau: 85, kpp: 5, prio: 0, beschreibung: 'Ein Flügelschlag entfesselt einen Sturm.' }
  };

  // --------------------------------------------------------------------------
  // 2. Die 40 Wesen. Reihenfolge = ID (Index 0 hat ID 1).
  //    rezept = lesbarer Bauplan für den Pixelzeichner (Abschnitt 4).
  // --------------------------------------------------------------------------
  AL.WESEN = [
    // 1 – Startpartner (Feuer): Glumanda, Feuermolch mit Schweifflamme
    {
      id: 1, name: 'Glumanda', typ: ['feuer'],
      stats: { lp: 45, ang: 52, ver: 43, ini: 48 }, fangrate: 45, ep: 62,
      entwicklung: { stufe: 16, zu: 4 },
      lernt: [[1, 'Glutstich'], [4, 'Funkenschlag'], [8, 'Rauchschleier'], [12, 'Flammenbiss'], [18, 'Lohefeger'], [34, 'Glutsturm'], [40, 'Infernospeer']],
      dex: 'Ein kleines Feuermolch-Auramon mit einer Flamme am Schweif. Es ist neugierig und wird mutiger, je heller seine Flamme brennt.',
      fundort: 'Startpartner in Lindenfurt',
      rezept: { form: 'glumanda', groesse: [14, 10], farbe: '#f08a3c', farbe2: '#b8541f', farbe3: '#ffb238', bauch: '#f7e2b8', schnauze: '#f7e2b8', kopf: 5.8, schweif: { art: 'flamme', farbe: '#ff9a2e' }, augen: 'gross', augenFarbe: '#1f6f8a', mund: 'laecheln' }
    },
    // 2 – Startpartner (Wasser): Froxy, Wasserfrosch mit großen gelben Augen
    {
      id: 2, name: 'Froxy', typ: ['wasser'],
      stats: { lp: 48, ang: 50, ver: 45, ini: 50 }, fangrate: 45, ep: 62,
      entwicklung: { stufe: 16, zu: 6 },
      lernt: [[1, 'Tropfenstoß'], [4, 'Blubberblase'], [9, 'Wasserpeitsche'], [14, 'Heilquelle'], [22, 'Brandung'], [26, 'Springflut'], [36, 'Flutsturz']],
      dex: 'Ein Wasserfrosch-Auramon mit riesigen gelben Augen. Aus seinem Mund blubbern kleine Seifenblasen, wenn es sich freut.',
      fundort: 'Startpartner in Lindenfurt',
      rezept: { form: 'froxy', groesse: [14, 10], farbe: '#4aa8e8', farbe2: '#1f5a9a', farbe3: '#ffe45c', bauch: '#bfe6ff', kopf: 5.8, augenFarbe: '#ffe45c', blasen: true, blasenFarbe: '#fff8e8', gesicht: 'froxy' }
    },
    // 3 – Startpartner (Pflanze): Bauz, rundes Pflanzenküken mit Blattschleife
    {
      id: 3, name: 'Bauz', typ: ['pflanze'],
      stats: { lp: 52, ang: 51, ver: 52, ini: 40 }, fangrate: 45, ep: 64,
      entwicklung: { stufe: 16, zu: 8 },
      lernt: [[1, 'Rankenhieb'], [4, 'Blattklinge'], [8, 'Wurzelsog'], [12, 'Pollenwirbel'], [18, 'Dornensalve'], [24, 'Sonnentrieb'], [34, 'Urwaldhieb'], [40, 'Sturmflügel']],
      dex: 'Ein rundes Pflanzenküken mit großem weißen Gesicht und grüner Blattschleife. Es dreht den Kopf zu jedem Geräusch.',
      fundort: 'Startpartner in Lindenfurt',
      rezept: { form: 'bauz', groesse: [14, 11], farbe: '#d8b48a', farbe2: '#8a6444', farbe3: '#3fae8a', bauch: '#e8dcc8', gesichtFarbe: '#fff8e8', schleifeFarbe: '#2fae8a', fussFarbe: '#e8903a', gesicht: 'bauz', extra: [] }
    },
    // 4 – Entwicklung von 1: Glutexo
    {
      id: 4, name: 'Glutexo', typ: ['feuer'],
      stats: { lp: 60, ang: 68, ver: 55, ini: 62 }, fangrate: 60, ep: 120,
      entwicklung: { stufe: 32, zu: 5 },
      lernt: [[1, 'Glutstich'], [5, 'Funkenschlag'], [10, 'Rauchschleier'], [14, 'Flammenbiss'], [20, 'Lohefeger'], [34, 'Glutsturm'], [40, 'Infernospeer']],
      dex: 'Die Flamme an seinem Schweif brennt jetzt ruhiger und heißer. Mit seinem kleinen Horn stößt es jeden Rivalen sanft zur Seite.',
      fundort: 'Entwicklung von Glumanda; selten in der Glutkluft',
      rezept: { form: 'glumanda', groesse: [15, 11], farbe: '#d8522a', farbe2: '#8e261c', farbe3: '#ffb238', bauch: '#f7e2b8', schnauze: '#f7e2b8', kopf: 5.8, hoerner: { art: 'einhorn', farbe: '#ffe08a' }, schweif: { art: 'flamme', farbe: '#ff8a2e' }, augen: 'gross', augenFarbe: '#1f6f8a', mund: 'zahn' }
    },
    // 5 – Entwicklung von 4 (Feuer/Wind): Glurak
    {
      id: 5, name: 'Glurak', typ: ['feuer', 'wind'],
      stats: { lp: 82, ang: 92, ver: 76, ini: 70 }, fangrate: 30, ep: 200,
      lernt: [[1, 'Glutstich'], [6, 'Funkenschlag'], [12, 'Flammenbiss'], [17, 'Rückenwind'], [23, 'Lohefeger'], [34, 'Glutsturm'], [40, 'Infernospeer'], [46, 'Sturmflügel']],
      dex: 'Ein stolzer Feuerdrache mit weiten Schwingen. Seine Schweifflamme leuchtet nachts wie ein kleiner Leuchtturm.',
      fundort: 'Entwicklung von Glutexo',
      rezept: { form: 'glumanda', groesse: [16.5, 11.5], farbe: '#e8823a', farbe2: '#9a4a22', farbe3: '#ffcf3f', bauch: '#f7e2b8', schnauze: '#f7e2b8', kopf: 5.8, hals: 0.8, hoerner: { art: 'einhorn', farbe: '#ffe08a' }, fluegel: { art: 'feder', farbe: '#e8b06a' }, schweif: { art: 'flamme', farbe: '#ff9a2e' }, augen: 'gross', augenFarbe: '#1f6f8a', mund: 'zahn' }
    },
    // 6 – Entwicklung von 2: Amphizel
    {
      id: 6, name: 'Amphizel', typ: ['wasser'],
      stats: { lp: 62, ang: 64, ver: 56, ini: 60 }, fangrate: 60, ep: 120,
      entwicklung: { stufe: 32, zu: 7 },
      lernt: [[1, 'Tropfenstoß'], [5, 'Blubberblase'], [10, 'Wasserpeitsche'], [15, 'Heilquelle'], [22, 'Brandung'], [28, 'Springflut'], [34, 'Flutsturz']],
      dex: 'Sein weißer Schaumkragen sprudelt wie eine kleine Brandung. Es springt über Felsen, als wären sie aus Wasser.',
      fundort: 'Entwicklung von Froxy; selten an der Kristallküste',
      rezept: { form: 'froxy', groesse: [15, 11], farbe: '#3a9be0', farbe2: '#1f5a99', farbe3: '#ffe45c', bauch: '#d6f2ff', kopf: 6.4, augenFarbe: '#ffe45c', schaum: true, schaumFarbe: '#eef8ff', gesicht: 'froxy' }
    },
    // 7 – Entwicklung von 6 (Wasser/Schatten): Quajutsu
    {
      id: 7, name: 'Quajutsu', typ: ['wasser', 'schatten'],
      stats: { lp: 84, ang: 86, ver: 76, ini: 72 }, fangrate: 30, ep: 200,
      lernt: [[1, 'Tropfenstoß'], [6, 'Blubberblase'], [12, 'Wasserpeitsche'], [17, 'Heilquelle'], [24, 'Brandung'], [30, 'Springflut'], [36, 'Flutsturz']],
      dex: 'Ein flinker Wasser-Ninja mit rosa Schal. Seine Bewegungen sind so schnell, dass man nur ein blaues Aufblitzen sieht.',
      fundort: 'Entwicklung von Amphizel',
      rezept: { form: 'froxy', groesse: [16.5, 11.5], farbe: '#2f5fa8', farbe2: '#16356a', farbe3: '#ffd83c', bauch: '#e8f2ff', kopf: 6.6, augenFarbe: '#ffd83c', schal: '#e85a7a', blasen: false, gesicht: 'froxy', extra: ['glanz'] }
    },
    // 8 – Entwicklung von 3: Arboretoss
    {
      id: 8, name: 'Arboretoss', typ: ['pflanze'],
      stats: { lp: 68, ang: 66, ver: 70, ini: 42 }, fangrate: 60, ep: 122,
      entwicklung: { stufe: 32, zu: 9 },
      lernt: [[1, 'Rankenhieb'], [5, 'Blattklinge'], [11, 'Pollenwirbel'], [16, 'Wurzelsog'], [23, 'Dornensalve'], [28, 'Sonnentrieb'], [34, 'Urwaldhieb'], [40, 'Sturmflügel']],
      dex: 'Aus dem runden Küken ist ein wacher Waldwächter geworden. Ein Blattschopf krönt seinen Kopf, und es merkt sich jeden Weg.',
      fundort: 'Entwicklung von Bauz; selten im Blütenhain',
      rezept: { form: 'bauz', groesse: [16, 12.5], farbe: '#c49a6a', farbe2: '#7a5634', farbe3: '#3fae8a', bauch: '#e8dcc8', gesichtFarbe: '#fff8e8', schleifeFarbe: '#3fae8a', fussFarbe: '#d87e32', hut: { art: 'blatt', farbe: '#4a9a5a' }, gesicht: 'bauz', extra: [] }
    },
    // 9 – Entwicklung von 8 (Pflanze/Schatten): Silvarro
    {
      id: 9, name: 'Silvarro', typ: ['pflanze', 'schatten'],
      stats: { lp: 92, ang: 88, ver: 92, ini: 46 }, fangrate: 30, ep: 204,
      lernt: [[1, 'Rankenhieb'], [6, 'Schattenkratzer'], [12, 'Blattklinge'], [18, 'Pollenwirbel'], [25, 'Sonnentrieb'], [32, 'Nachtnebel'], [36, 'Urwaldhieb'], [42, 'Schattenbiss']],
      dex: 'Ein stiller Pflanzen-Ninja mit Pfeilflügeln. Es zieht lautlos durch die Nacht und beschützt den Wald, ohne sich je zu zeigen.',
      fundort: 'Entwicklung von Arboretoss',
      rezept: { form: 'bauz', groesse: [18, 14.5], farbe: '#d8d8cc', farbe2: '#5a7a6a', farbe3: '#3f8a6a', bauch: '#cfd8c8', gesichtFarbe: '#fffaf0', schleifeFarbe: '#2f8a6a', fussFarbe: '#d87e32', hut: { art: 'blatt', farbe: '#3f8a5a' }, gesicht: 'bauz', extra: [] }
    },
    // 10
    {
      id: 10, name: 'Blattwicht', typ: ['pflanze'],
      stats: { lp: 46, ang: 54, ver: 46, ini: 56 }, fangrate: 170, ep: 58,
      entwicklung: { stufe: 20, zu: 11 },
      lernt: [[1, 'Rankenhieb'], [4, 'Blattklinge'], [8, 'Wurzelsog'], [13, 'Pollenwirbel'], [19, 'Dornensalve'], [26, 'Sonnentrieb'], [34, 'Urwaldhieb']],
      dex: 'Ein scheuer kleiner Waldgeist mit Blattsprossen. Er versteckt sich gern unter Farn.',
      fundort: 'Blütenhain, Windhügel',
      rezept: { form: 'blob', groesse: [12, 12], farbe: '#6fbf4a', farbe2: '#3a7a2c', farbe3: '#f2d24a', bauch: '#d8f0a0', hut: { art: 'blatt', farbe: '#5aa83a' }, augen: 'gross', extra: ['punkte'], punkteFarbe: '#94d86a' }
    },
    // 11 – Entwicklung von 10
    {
      id: 11, name: 'Dornenwächter', typ: ['pflanze'],
      stats: { lp: 68, ang: 76, ver: 66, ini: 62 }, fangrate: 80, ep: 130,
      lernt: [[1, 'Rankenhieb'], [5, 'Blattklinge'], [11, 'Dornensalve'], [17, 'Wurzelsog'], [23, 'Pollenwirbel'], [29, 'Sonnentrieb'], [36, 'Urwaldhieb']],
      dex: 'Er bewacht Waldränder mit dornigen Armen. Wer höflich fragt, darf trotzdem vorbei.',
      fundort: 'Entwicklung von Blattwicht',
      rezept: { form: 'blob', groesse: [15, 16], farbe: '#3f8f3a', farbe2: '#1f5a24', farbe3: '#f2d24a', bauch: '#9fd86a', hut: { art: 'blatt', farbe: '#2f7a2c' }, augen: 'gross', extra: ['stacheln'], extraFarbe: '#1f5a24', mund: 'zahn' }
    },
    // 12
    {
      id: 12, name: 'Knospchen', typ: ['pflanze'],
      stats: { lp: 44, ang: 46, ver: 48, ini: 52 }, fangrate: 180, ep: 54,
      entwicklung: { stufe: 24, zu: 13 },
      lernt: [[1, 'Rankenhieb'], [5, 'Wurzelsog'], [10, 'Pollenwirbel'], [15, 'Blattklinge'], [21, 'Dornensalve'], [28, 'Sonnentrieb'], [36, 'Urwaldhieb']],
      dex: 'Eine kleine Knospe, die noch träumt. Bei Sonnenaufgang öffnet sie ihre Blätter ein Stück weiter.',
      fundort: 'Blütenhain',
      rezept: { form: 'blob', groesse: [11, 12], farbe: '#e87aa8', farbe2: '#a83e6a', farbe3: '#fff0a0', bauch: '#ffe0ea', hut: { art: 'blatt', farbe: '#6fbf4a' }, augen: 'gross', extra: ['punkte'], punkteFarbe: '#ffd0e0' }
    },
    // 13 – Entwicklung von 12 (Pflanze/Licht)
    {
      id: 13, name: 'Leuchtblume', typ: ['pflanze', 'licht'],
      stats: { lp: 66, ang: 74, ver: 66, ini: 72 }, fangrate: 70, ep: 140,
      lernt: [[1, 'Lichtpfeil'], [5, 'Rankenhieb'], [10, 'Sonnenfunke'], [16, 'Pollenwirbel'], [22, 'Morgenstrahl'], [28, 'Sonnentrieb'], [36, 'Himmelsleuchten']],
      dex: 'Ihr Blütenkranz glimmt auch nachts. Wanderer richten sich nach ihrem warmen Schein.',
      fundort: 'Entwicklung von Knospchen; selten auf den Himmelsstufen',
      rezept: { form: 'blume', farbe: '#f2c94c', farbe2: '#d88a2a', farbe3: '#6fbf4a', stammFarbe: '#5aa83a', bluetenR: 5.4, augen: 'gross', extra: ['glanz'] }
    },
    // 14
    {
      id: 14, name: 'Rankenwicht', typ: ['pflanze'],
      stats: { lp: 52, ang: 60, ver: 54, ini: 58 }, fangrate: 150, ep: 66,
      lernt: [[1, 'Rankenhieb'], [4, 'Wurzelsog'], [9, 'Blattklinge'], [14, 'Pollenwirbel'], [20, 'Dornensalve'], [27, 'Sonnentrieb'], [34, 'Urwaldhieb']],
      dex: 'Ein geringelter Rankengeist. Er klettert an Bäumen hoch, um von oben zu beobachten.',
      fundort: 'Blütenhain, Kristallküste',
      rezept: { form: 'wurm', groesse: [9, 10], farbe: '#57a85a', farbe2: '#2f6e38', farbe3: '#ffd86a', bauch: '#c8e88a', augen: 'gross', extra: ['bluete'], extraFarbe: '#ffd86a', hut: { art: 'blatt', farbe: '#6fbf4a' } }
    },
    // 15 – Wind, Entwicklung zu 16
    {
      id: 15, name: 'Wollwolke', typ: ['wind'],
      stats: { lp: 50, ang: 44, ver: 48, ini: 62 }, fangrate: 170, ep: 58,
      entwicklung: { stufe: 22, zu: 16 },
      lernt: [[1, 'Windböe'], [5, 'Rückenwind'], [10, 'Böenschub'], [15, 'Federklinge'], [22, 'Wirbelsturm'], [34, 'Sturmflügel']],
      dex: 'Eine flauschige Wolke, die nie nass wird. Sie schwebt dort, wo der Wind sie gern hat.',
      fundort: 'Blütenhain, Windhügel',
      rezept: { form: 'wolke', groesse: [17, 11], farbe: '#f2f4ff', farbe2: '#b8c4e8', farbe3: '#d8e4ff', augen: 'gross', mund: 'laecheln' }
    },
    // 16 – Entwicklung von 15
    {
      id: 16, name: 'Sturmschwinge', typ: ['wind'],
      stats: { lp: 68, ang: 74, ver: 60, ini: 84 }, fangrate: 80, ep: 136,
      lernt: [[1, 'Windböe'], [5, 'Federklinge'], [11, 'Rückenwind'], [16, 'Böenschub'], [23, 'Wirbelsturm'], [34, 'Sturmflügel']],
      dex: 'Ein großer Windvogel. Mit einem Flügelschlag fegt er Wolken vom Himmel.',
      fundort: 'Entwicklung von Wollwolke',
      rezept: { form: 'vogel', groesse: [14, 12], farbe: '#8fc8f0', farbe2: '#4a7fb8', farbe3: '#e8f4ff', bauch: '#f2f8ff', kopf: 5.2, fluegel: { farbe: '#4a7fb8' }, schweif: { art: 'feder', farbe: '#4a7fb8' }, ohren: { art: 'spitz', farbe: '#e8f4ff' }, augen: 'gross', schnabelFarbe: '#f2a23a' }
    },
    // 17
    {
      id: 17, name: 'Flaumfink', typ: ['wind'],
      stats: { lp: 42, ang: 46, ver: 40, ini: 66 }, fangrate: 190, ep: 50,
      lernt: [[1, 'Windböe'], [5, 'Rückenwind'], [9, 'Federklinge'], [14, 'Böenschub'], [20, 'Wirbelsturm'], [34, 'Sturmflügel']],
      dex: 'Ein winziger Vogel mit weichem Flaum. Er singt nur, wenn der Wind aus Westen kommt.',
      fundort: 'Blütenhain, Windhügel, Kristallküste',
      rezept: { form: 'vogel', groesse: [11, 10], farbe: '#f0e08a', farbe2: '#b89a4a', farbe3: '#fff2b0', bauch: '#fff8dc', kopf: 4.4, fluegel: { farbe: '#fff2b0' }, schweif: { art: 'feder', farbe: '#b89a4a' }, augen: 'gross', schnabelFarbe: '#e88a3a' }
    },
    // 18
    {
      id: 18, name: 'Böenkatze', typ: ['wind'],
      stats: { lp: 56, ang: 62, ver: 50, ini: 76 }, fangrate: 140, ep: 72,
      lernt: [[1, 'Windböe'], [5, 'Federklinge'], [10, 'Rückenwind'], [15, 'Böenschub'], [21, 'Wirbelsturm'], [34, 'Sturmflügel']],
      dex: 'Sie läuft so leicht, dass ihre Pfoten den Boden kaum berühren. Ihr Schweif kringelt sich im Wind.',
      fundort: 'Windhügel, Kristallküste',
      rezept: { form: 'tier', groesse: [13, 9], farbe: '#8fd8c8', farbe2: '#3f8f86', farbe3: '#4aa89a', bauch: '#e8fff8', kopf: 5.6, ohren: { art: 'spitz', farbe: '#8fd8c8' }, schweif: { art: 'sichel', farbe: '#4aa89a' }, extra: ['streifen'], streifenFarbe: '#4aa89a', augen: 'schlitz', mund: 'zahn' }
    },
    // 19
    {
      id: 19, name: 'Pfützenqualle', typ: ['wasser'],
      stats: { lp: 54, ang: 48, ver: 52, ini: 44 }, fangrate: 160, ep: 62,
      lernt: [[1, 'Tropfenstoß'], [5, 'Blubberblase'], [10, 'Heilquelle'], [15, 'Wasserpeitsche'], [22, 'Brandung'], [29, 'Springflut'], [36, 'Flutsturz']],
      dex: 'Sie wohnt in kleinsten Pfützen und blubbert vergnügt. Ihre Tentakel kitzeln statt zu brennen.',
      fundort: 'Kristallküste, Möwenhafen',
      rezept: { form: 'qualle', groesse: [16, 12], farbe: '#7fd0f0', farbe2: '#3a8ec0', farbe3: '#d8f6ff', tentakelFarbe: '#4fa8d8', augen: 'gross', extra: ['punkte'], punkteFarbe: '#d8f6ff' }
    },
    // 20
    {
      id: 20, name: 'Korallenwächter', typ: ['wasser', 'fels'],
      stats: { lp: 72, ang: 70, ver: 78, ini: 46 }, fangrate: 90, ep: 140,
      lernt: [[1, 'Steinschlag'], [5, 'Tropfenstoß'], [10, 'Panzerhaut'], [15, 'Wasserpeitsche'], [21, 'Brandung'], [27, 'Felssturz'], [34, 'Flutsturz']],
      dex: 'Eine wandelnde Korallenbank. Zwischen seinen Ästen wohnen kleine Meereswesen.',
      fundort: 'Selten an der Kristallküste',
      rezept: { form: 'fels', groesse: [18, 14], farbe: '#d87a90', farbe2: '#8f3e5a', farbe3: '#ffb0c0', hoerner: { art: 'geweih', farbe: '#ffb8c8' }, augen: 'klein', extra: ['punkte'], punkteFarbe: '#ffe0e8' }
    },
    // 21 – Frost, Entwicklung zu 22
    {
      id: 21, name: 'Eiskrümchen', typ: ['frost'],
      stats: { lp: 48, ang: 52, ver: 50, ini: 54 }, fangrate: 170, ep: 58,
      entwicklung: { stufe: 22, zu: 22 },
      lernt: [[1, 'Eissplitter'], [5, 'Raureif'], [10, 'Schneedecke'], [15, 'Kälteschauer'], [22, 'Gletscherkante'], [34, 'Eiszeit']],
      dex: 'Ein winziger Frostkristall mit Augen. Er knistert leise, wenn man ihn in die Hand nimmt.',
      fundort: 'Frostpfad, Frostpass',
      rezept: { form: 'blob', groesse: [10, 10], farbe: '#bfe8ff', farbe2: '#6aa8d8', farbe3: '#e8f8ff', bauch: '#ffffff', hoerner: { art: 'kristalle', farbe: '#e8f8ff' }, augen: 'gross' }
    },
    // 22 – Entwicklung von 21
    {
      id: 22, name: 'Gletschertroll', typ: ['frost'],
      stats: { lp: 86, ang: 84, ver: 80, ini: 48 }, fangrate: 70, ep: 170,
      lernt: [[1, 'Eissplitter'], [5, 'Raureif'], [11, 'Schneedecke'], [17, 'Kälteschauer'], [24, 'Gletscherkante'], [34, 'Eiszeit']],
      dex: 'Ein schlafender Riese aus blauem Eis. In seinem Bart hängen ganze Schneewehen.',
      fundort: 'Entwicklung von Eiskrümchen',
      rezept: { form: 'fels', groesse: [20, 17], farbe: '#9cc8e0', farbe2: '#4a7fa8', farbe3: '#e8f8ff', hoerner: { art: 'kristalle', farbe: '#e8f8ff' }, augen: 'klein', extra: ['punkte', 'kristall'], punkteFarbe: '#d8f0ff', extraFarbe: '#a8ecf2' }
    },
    // 23
    {
      id: 23, name: 'Flockenkäuzchen', typ: ['frost', 'wind'],
      stats: { lp: 58, ang: 60, ver: 54, ini: 72 }, fangrate: 130, ep: 76,
      lernt: [[1, 'Eissplitter'], [5, 'Windböe'], [10, 'Raureif'], [15, 'Federklinge'], [21, 'Kälteschauer'], [27, 'Gletscherkante'], [34, 'Eiszeit']],
      dex: 'Ein schneeweißes Käuzchen, das lautlos durch den Winter fliegt. Sein Ruf klingt wie Glocken.',
      fundort: 'Frostpfad, Frostpass',
      rezept: { form: 'vogel', groesse: [13, 11], farbe: '#e8f0ff', farbe2: '#8fa8d0', farbe3: '#bfe0ff', bauch: '#ffffff', kopf: 5.6, fluegel: { farbe: '#8fa8d0' }, schweif: { art: 'feder', farbe: '#8fa8d0' }, augen: 'gross', schnabelFarbe: '#e8b84a', extra: ['punkte'], punkteFarbe: '#bfe0ff' }
    },
    // 24
    {
      id: 24, name: 'Eiszapfenwicht', typ: ['frost'],
      stats: { lp: 54, ang: 64, ver: 56, ini: 62 }, fangrate: 150, ep: 70,
      lernt: [[1, 'Eissplitter'], [5, 'Schneedecke'], [10, 'Raureif'], [15, 'Kälteschauer'], [22, 'Gletscherkante'], [34, 'Eiszeit']],
      dex: 'Er hängt gern an Dachrinnen und lässt sich im Frühling sanft heruntergleiten. Dann lächelt er.',
      fundort: 'Frostpfad, Frostpass',
      rezept: { form: 'geist', groesse: [12, 14], farbe: '#a8e0ff', farbe2: '#4a90c8', farbe3: '#e8f8ff', hoerner: { art: 'kristalle', farbe: '#e8f8ff' }, augen: 'gross', extra: ['glanz'] }
    },
    // 25 – Feuer/Wind-Biene
    {
      id: 25, name: 'Glutbiene', typ: ['feuer'],
      stats: { lp: 46, ang: 58, ver: 44, ini: 72 }, fangrate: 170, ep: 60,
      lernt: [[1, 'Glutstich'], [5, 'Funkenschlag'], [10, 'Rückenwind'], [15, 'Lohefeger'], [21, 'Flammenbiss'], [34, 'Glutsturm']],
      dex: 'Sie sammelt keinen Honig, sondern kleine Glutkörner. Ihr Summen klingt wie ein Lagerfeuer.',
      fundort: 'Blütenhain, Windhügel, Glutkluft',
      rezept: { form: 'kaefer', groesse: [13, 10], farbe: '#f2c02a', farbe2: '#3a3038', farbe3: '#fff0a0', kopf: 4.2, hoerner: { art: 'antennen', farbe: '#3a3038' }, fluegel: { art: 'biene', farbe: '#dff0ff' }, augen: 'gross', extra: ['streifen'], streifenFarbe: '#3a3038' }
    },
    // 26
    {
      id: 26, name: 'Magmawurm', typ: ['feuer', 'fels'],
      stats: { lp: 68, ang: 72, ver: 66, ini: 44 }, fangrate: 120, ep: 110,
      lernt: [[1, 'Glutstich'], [5, 'Steinschlag'], [10, 'Panzerhaut'], [15, 'Flammenbiss'], [21, 'Geröllwalze'], [27, 'Lohefeger'], [34, 'Glutsturm'], [40, 'Bergschlag']],
      dex: 'Ein glühender Wurm, der durch weiches Gestein kriecht. Wo er vorbeizieht, bleibt warme Asche.',
      fundort: 'Glutkluft, Steinbruch',
      rezept: { form: 'wurm', groesse: [9, 10], farbe: '#d8582a', farbe2: '#7a2418', farbe3: '#ffcf3f', bauch: '#ffb347', hoerner: { art: 'flammen', farbe: '#ffcf3f', groesse: 6.5 }, augen: 'gross', extra: ['punkte'], punkteFarbe: '#ffd34d' }
    },
    // 27
    {
      id: 27, name: 'Aschenfuchs', typ: ['feuer'],
      stats: { lp: 60, ang: 74, ver: 54, ini: 80 }, fangrate: 110, ep: 116,
      lernt: [[1, 'Glutstich'], [5, 'Funkenschlag'], [10, 'Rauchschleier'], [15, 'Flammenbiss'], [21, 'Lohefeger'], [34, 'Glutsturm'], [40, 'Infernospeer']],
      dex: 'Sein Schweif brennt wie eine Fackel, ohne je zu verlöschen. Er ist scheu, aber sehr treu.',
      fundort: 'Glutkluft, Glutstatt',
      rezept: { form: 'tier', groesse: [14, 9], farbe: '#e8703a', farbe2: '#8f3a22', farbe3: '#ffcf3f', bauch: '#ffe0b0', kopf: 5.6, ohren: { art: 'spitz', farbe: '#e8703a' }, schweif: { art: 'flamme', farbe: '#ffb347' }, augen: 'schlitz', mund: 'zahn' }
    },
    // 28 – Fels, Entwicklung zu 29
    {
      id: 28, name: 'Kieselchen', typ: ['fels'],
      stats: { lp: 50, ang: 52, ver: 60, ini: 38 }, fangrate: 180, ep: 56,
      entwicklung: { stufe: 20, zu: 29 },
      lernt: [[1, 'Steinschlag'], [5, 'Panzerhaut'], [10, 'Geröllwalze'], [15, 'Kieselkante'], [21, 'Felssturz'], [34, 'Bergschlag']],
      dex: 'Ein runder Kiesel mit großen Augen. Er rollt gern kleine Hügel hinunter und lacht dabei.',
      fundort: 'Blütenhain, Steinbruch',
      rezept: { form: 'fels', groesse: [12, 10], farbe: '#a8a8a0', farbe2: '#68686a', farbe3: '#d8d8d0', augen: 'gross', extra: ['punkte'], punkteFarbe: '#c8c8c0' }
    },
    // 29 – Entwicklung von 28
    {
      id: 29, name: 'Findlingsriese', typ: ['fels'],
      stats: { lp: 82, ang: 84, ver: 90, ini: 32 }, fangrate: 70, ep: 160,
      lernt: [[1, 'Steinschlag'], [5, 'Panzerhaut'], [11, 'Geröllwalze'], [17, 'Kieselkante'], [24, 'Felssturz'], [34, 'Bergschlag']],
      dex: 'Ein großer Steinriese mit Moos auf den Schultern. Er schützt Wanderer vor Steinschlag.',
      fundort: 'Entwicklung von Kieselchen; Steinbruch, Schattenkamm',
      rezept: { form: 'fels', groesse: [22, 18], farbe: '#8f9098', farbe2: '#55565e', farbe3: '#7fa85a', augen: 'klein', extra: ['punkte'], punkteFarbe: '#7fa85a' }
    },
    // 30
    {
      id: 30, name: 'Kristallborke', typ: ['fels'],
      stats: { lp: 70, ang: 66, ver: 82, ini: 42 }, fangrate: 110, ep: 120,
      lernt: [[1, 'Steinschlag'], [5, 'Panzerhaut'], [10, 'Sandsturm'], [16, 'Kieselkante'], [22, 'Felssturz'], [34, 'Bergschlag']],
      dex: 'Ein Baum aus Stein, in dessen Rinde kleine Aurakristalle wachsen. Sie summen leise im Wind.',
      fundort: 'Glutkluft, Steinbruch, Schattenkamm',
      rezept: { form: 'fels', groesse: [15, 17], farbe: '#9a8ab0', farbe2: '#5a4a70', farbe3: '#9fe8f0', augen: 'klein', extra: ['kristall', 'streifen'], extraFarbe: '#9fe8f0', streifenFarbe: '#6a5a88' }
    },
    // 31
    {
      id: 31, name: 'Höhlenkrabbler', typ: ['fels', 'schatten'],
      stats: { lp: 58, ang: 66, ver: 62, ini: 52 }, fangrate: 130, ep: 82,
      lernt: [[1, 'Steinschlag'], [5, 'Schattenkratzer'], [10, 'Panzerhaut'], [15, 'Düsterkralle'], [21, 'Geröllwalze'], [27, 'Nachtnebel'], [34, 'Schattenbiss'], [40, 'Bergschlag']],
      dex: 'Er versteckt sich in Felsspalten und beobachtet mit vier Augen. Seine Scheren sind überraschend sanft.',
      fundort: 'Glutkluft, Steinbruch, Schattenkamm',
      rezept: { form: 'kaefer', groesse: [18, 12], farbe: '#6a6478', farbe2: '#3a3448', farbe3: '#c8a0ff', kopf: 4.8, augen: 'vier', extra: ['scheren', 'panzer'] }
    },
    // 32
    {
      id: 32, name: 'Funkelkäfer', typ: ['elektro'],
      stats: { lp: 46, ang: 54, ver: 46, ini: 68 }, fangrate: 170, ep: 58,
      lernt: [[1, 'Stromstoß'], [5, 'Ladeblitz'], [10, 'Funkenschwarm'], [15, 'Blitzkette'], [22, 'Donnerschlag'], [34, 'Gewitterhammer']],
      dex: 'Sein Hinterteil blinkt im Takt seines Herzens. Bei Gewitter versammeln sich ganze Schwärme.',
      fundort: 'Windhügel, Kristallküste',
      rezept: { form: 'kaefer', groesse: [13, 10], farbe: '#f5d33a', farbe2: '#8a6a1a', farbe3: '#fff8b0', kopf: 4.2, hoerner: { art: 'antennen', farbe: '#3a3038' }, fluegel: { art: 'biene', farbe: '#fff6c8' }, augen: 'gross', extra: ['punkte'], punkteFarbe: '#fff8b0' }
    },
    // 33
    {
      id: 33, name: 'Blitzmarder', typ: ['elektro', 'wind'],
      stats: { lp: 60, ang: 72, ver: 54, ini: 88 }, fangrate: 110, ep: 118,
      lernt: [[1, 'Stromstoß'], [5, 'Windböe'], [10, 'Funkenschwarm'], [15, 'Ladeblitz'], [21, 'Blitzkette'], [27, 'Donnerschlag'], [34, 'Gewitterhammer']],
      dex: 'Er rennt so schnell, dass sein Schweif wie ein Blitz zuckt. Manchmal knistert danach die Luft.',
      fundort: 'Kristallküste, Steinbruch',
      rezept: { form: 'tier', groesse: [14, 9], farbe: '#f2c62a', farbe2: '#9a7a1a', farbe3: '#fff4b0', bauch: '#fff4b0', kopf: 5.6, ohren: { art: 'spitz', farbe: '#f2c62a' }, schweif: { art: 'blitz', farbe: '#ffe84a' }, extra: ['streifen'], streifenFarbe: '#9a7a1a', augen: 'schlitz', mund: 'zahn' }
    },
    // 34
    {
      id: 34, name: 'Donnerhorn', typ: ['elektro'],
      stats: { lp: 74, ang: 80, ver: 68, ini: 62 }, fangrate: 80, ep: 142,
      lernt: [[1, 'Stromstoß'], [5, 'Ladeblitz'], [11, 'Funkenschwarm'], [17, 'Blitzkette'], [24, 'Donnerschlag'], [34, 'Gewitterhammer']],
      dex: 'Aus seinem Horn schießen bei Aufregung kleine Blitze. Es verneigt sich gern vor Besuchern.',
      fundort: 'Glutkluft, Steinbruch, Schattenkamm',
      rezept: { form: 'tier', groesse: [16, 11], farbe: '#d8a82a', farbe2: '#6a4a1a', farbe3: '#fff8b0', bauch: '#ffe89a', kopf: 5.8, hoerner: { art: 'einhorn', farbe: '#fff2a0' }, schweif: { art: 'blitz', farbe: '#ffe84a' }, augen: 'gross', extra: ['punkte'], punkteFarbe: '#fff2a0' }
    },
    // 35
    {
      id: 35, name: 'Dusterwicht', typ: ['schatten'],
      stats: { lp: 52, ang: 58, ver: 48, ini: 58 }, fangrate: 160, ep: 64,
      lernt: [[1, 'Schattenkratzer'], [5, 'Fluchblick'], [10, 'Düsterkralle'], [15, 'Nachtnebel'], [22, 'Schattenbiss'], [34, 'Abgrundschlag']],
      dex: 'Ein schüchterner Schattengeist. Er versteckt sich in dunklen Ecken, bis man ihn freundlich begrüßt.',
      fundort: 'Schattenkamm, Dunkelstatt',
      rezept: { form: 'geist', groesse: [13, 13], farbe: '#5a4a7a', farbe2: '#2e2444', farbe3: '#ffd86a', augen: 'gluehend', augenFarbe: '#ffe27a', extra: ['schatten'], mund: 'keiner' }
    },
    // 36
    {
      id: 36, name: 'Nebelmarder', typ: ['schatten', 'frost'],
      stats: { lp: 66, ang: 76, ver: 58, ini: 82 }, fangrate: 100, ep: 126,
      lernt: [[1, 'Schattenkratzer'], [5, 'Eissplitter'], [10, 'Düsterkralle'], [15, 'Raureif'], [21, 'Nachtnebel'], [27, 'Schattenbiss'], [34, 'Abgrundschlag'], [40, 'Eiszeit']],
      dex: 'Er jagt lautlos durch kalten Nebel. Sein Atem hinterlässt kleine Schneesterne in der Luft.',
      fundort: 'Frostpfad, Schattenkamm, Himmelsturm',
      rezept: { form: 'tier', groesse: [14, 9], farbe: '#7a7a9a', farbe2: '#3e3e5a', farbe3: '#c8c8f0', bauch: '#d8d8f0', kopf: 5.6, ohren: { art: 'spitz', farbe: '#7a7a9a' }, schweif: { art: 'busch', farbe: '#a8a8d0' }, extra: ['schatten'], augen: 'schlitz', mund: 'zahn' }
    },
    // 37
    {
      id: 37, name: 'Nachtfalter', typ: ['schatten', 'wind'],
      stats: { lp: 58, ang: 66, ver: 52, ini: 78 }, fangrate: 130, ep: 86,
      lernt: [[1, 'Schattenkratzer'], [5, 'Windböe'], [10, 'Düsterkralle'], [15, 'Nachtnebel'], [21, 'Böenschub'], [27, 'Schattenbiss'], [34, 'Abgrundschlag'], [40, 'Sturmflügel']],
      dex: 'Seine Flügel schimmern wie Sternenstaub. Er fliegt gern im Schein der Aurakristalle.',
      fundort: 'Schattenkamm, Himmelsstufen, Himmelsturm',
      rezept: { form: 'blob', groesse: [10, 11], farbe: '#4a3a6a', farbe2: '#2a1e44', farbe3: '#ffd86a', fluegel: { art: 'schmetterling', farbe: '#9a6ae8', farbe2: '#5a3aa8', muster: '#ffd86a' }, hoerner: { art: 'antennen', farbe: '#ffd86a' }, augen: 'gross' }
    },
    // 38
    {
      id: 38, name: 'Glühhäschen', typ: ['licht'],
      stats: { lp: 52, ang: 48, ver: 50, ini: 66 }, fangrate: 170, ep: 60,
      lernt: [[1, 'Lichtpfeil'], [5, 'Segen'], [10, 'Sonnenfunke'], [16, 'Blendlicht'], [22, 'Morgenstrahl'], [34, 'Himmelsleuchten']],
      dex: 'Seine langen Ohren leuchten im Dunkeln wie kleine Laternen. Es hüpft vor Freude im Kreis.',
      fundort: 'Himmelsstufen, Himmelsturm',
      rezept: { form: 'tier', groesse: [11, 9], farbe: '#fff0a8', farbe2: '#e0b84a', farbe3: '#ffffff', bauch: '#ffffff', kopf: 5.2, ohren: { art: 'lang', farbe: '#fff6c8', farbe2: '#f2c88a' }, schweif: { art: 'kugel', farbe: '#ffffff' }, augen: 'gross', extra: ['glanz'] }
    },
    // 39
    {
      id: 39, name: 'Morgenhirsch', typ: ['licht', 'pflanze'],
      stats: { lp: 72, ang: 74, ver: 64, ini: 78 }, fangrate: 70, ep: 140,
      lernt: [[1, 'Lichtpfeil'], [5, 'Rankenhieb'], [10, 'Sonnenfunke'], [15, 'Pollenwirbel'], [21, 'Morgenstrahl'], [28, 'Sonnentrieb'], [34, 'Himmelsleuchten']],
      dex: 'Sein Geweih schimmert golden, und auf seinem Rücken wächst zarter Klee. Es bringt den Morgen.',
      fundort: 'Selten auf den Himmelsstufen und im Himmelsturm',
      rezept: { form: 'tier', groesse: [15, 9], farbe: '#f2d8a0', farbe2: '#a87a4a', farbe3: '#ffe9a0', bauch: '#fff6d8', kopf: 4.6, hals: 4.2, hoerner: { art: 'geweih', farbe: '#ffe9a0' }, schweif: { art: 'kugel', farbe: '#fff6d8' }, augen: 'gross', extra: ['glanz', 'punkte'], punkteFarbe: '#8fd85a' }
    },
    // 40 – Lume, Veyrs Partner (nicht fangbar)
    {
      id: 40, name: 'Lume', typ: ['licht'],
      stats: { lp: 70, ang: 80, ver: 70, ini: 90 }, fangrate: 0, ep: 150,
      lernt: [[1, 'Lichtpfeil'], [5, 'Segen'], [10, 'Sonnenfunke'], [15, 'Blendlicht'], [22, 'Morgenstrahl'], [38, 'Himmelsleuchten']],
      dex: 'Ein kleines Lichtwesen, das warm wie eine Kerze leuchtet. Es erinnert sich an jede Freundlichkeit.',
      fundort: 'Veyrs Partner; nicht fangbar',
      rezept: { form: 'geist', groesse: [12, 13], farbe: '#fff6c8', farbe2: '#f2c85a', farbe3: '#ffffff', augen: 'geschlossen', augenFarbe: '#7a5a2a', extra: ['glanz'], mund: 'laecheln' }
    }
  ];

  // --------------------------------------------------------------------------
  // 2b. 360 weitere Auramon (IDs 41–400), deterministisch erzeugt:
  //     197 Familien (60 Paare, 50 Dreierketten, 87 Einzelgänger = 357 Arten)
  //     und drei geheime Wächter (398–400).
  // --------------------------------------------------------------------------
  (function erzeugeAuramon() {
    var zufall = AL.rng(20261231);
    function waehle(a) { return a[Math.floor(zufall() * a.length)]; }
    function zahl(a, b) { return a + Math.floor(zufall() * (b - a + 1)); }
    function klemme(x, a, b) { return Math.max(a, Math.min(b, x)); }

    var TYP_DE = { feuer: 'Feuer', wasser: 'Wasser', pflanze: 'Pflanze', fels: 'Fels', elektro: 'Elektro', frost: 'Frost', licht: 'Licht', schatten: 'Schatten', wind: 'Wind' };
    var FORM_ART = { blob: 'Kugel', tier: 'Tier', kaefer: 'Käfer', wurm: 'Wurm', wolke: 'Wolke', geist: 'Geist', qualle: 'Qualle', fels: 'Fels', vogel: 'Vogel', blume: 'Blume' };
    var ORTE = ['Blütenhain', 'Windhügel', 'Kristallküste', 'Frostpfad', 'Glutkluft', 'Steinbruch', 'Schattenkamm', 'Himmelsstufen', 'Himmelsturm'];
    var TIER_TYPEN = [
      ['pflanze', 'wind', 'licht'],
      ['wind', 'elektro', 'pflanze', 'licht'],
      ['wasser', 'wind', 'elektro', 'fels'],
      ['frost', 'wasser', 'wind', 'fels'],
      ['feuer', 'fels', 'elektro'],
      ['fels', 'elektro', 'feuer'],
      ['schatten', 'frost', 'fels', 'wind'],
      ['licht', 'elektro', 'wind', 'schatten'],
      ['licht', 'schatten', 'elektro', 'wind', 'frost']
    ];
    var FORMEN_TYP = {
      feuer: ['tier', 'kaefer', 'wurm', 'vogel', 'blob', 'geist', 'fels'],
      wasser: ['tier', 'blob', 'qualle', 'wurm', 'vogel', 'geist'],
      pflanze: ['blob', 'tier', 'blume', 'kaefer', 'wurm', 'vogel'],
      fels: ['fels', 'tier', 'kaefer', 'wurm', 'blob', 'geist'],
      elektro: ['tier', 'kaefer', 'vogel', 'blob', 'geist', 'wurm'],
      frost: ['tier', 'vogel', 'blob', 'geist', 'qualle', 'fels', 'wurm'],
      licht: ['blob', 'tier', 'vogel', 'geist', 'blume', 'kaefer'],
      schatten: ['geist', 'tier', 'blob', 'kaefer', 'vogel', 'wurm', 'qualle'],
      wind: ['vogel', 'blob', 'wolke', 'tier', 'kaefer', 'geist', 'wurm', 'blume']
    };
    var PALETTEN = {
      feuer: [['#e8622a', '#9a2a18', '#ffc94d', '#ffe0b0'], ['#d8452a', '#8e261c', '#ffb238', '#ffe3b8'], ['#f2a03a', '#a85a20', '#fff0a0', '#fff3cc'], ['#b83a3a', '#6e1f2a', '#ff9a4a', '#ffd0b0'], ['#c96a2a', '#7a3a24', '#ffe066', '#ffd8a8']],
      wasser: [['#3a8fd8', '#245a9a', '#7fd0f5', '#bfe6ff'], ['#2f9db8', '#1b5a7a', '#8fe8f0', '#c8f4f8'], ['#4a6fd8', '#2a3a9a', '#9ab8ff', '#c8d8ff'], ['#3aa8a0', '#1f6660', '#8fe8d0', '#c8f8e8'], ['#5a8fc8', '#2f4f80', '#a8d8f8', '#d8f0ff']],
      pflanze: [['#6fae4e', '#3f6e32', '#c8e86a', '#e8f5b8'], ['#4f9a5a', '#2c5e3a', '#a8e08a', '#d8f0c0'], ['#8ab84a', '#557a2a', '#e8e070', '#f5f0b8'], ['#5aa87a', '#2f6248', '#b8f0c8', '#d8f8e0'], ['#a8b84a', '#6a7a2a', '#f0d86a', '#f8f0b8']],
      fels: [['#9aa08c', '#5f6658', '#c8d0a8', '#e0e0c8'], ['#b89a78', '#7a5a3a', '#e0c8a0', '#f0e0c8'], ['#8f929c', '#5a5d6a', '#b8bcc8', '#d8dae0'], ['#a8886a', '#6a4a32', '#d8b890', '#eed8b8'], ['#8a9a7a', '#4f5e42', '#b8d0a0', '#d8e8c0']],
      elektro: [['#f2d03a', '#a87a1a', '#fff2a0', '#fff8d0'], ['#e8b83a', '#9a6a1a', '#ffe870', '#fff5c0'], ['#d8c84a', '#7a6a1a', '#fff8b0', '#fffce0'], ['#f2a83a', '#a85a1a', '#ffe080', '#fff0c0'], ['#c8d03a', '#6a7a1a', '#f8f080', '#ffffc0']],
      frost: [['#a8d8f0', '#5a8ab8', '#e8f8ff', '#f8fdff'], ['#bfe8f2', '#6a9ab0', '#ffffff', '#f0fcff'], ['#8fc8e8', '#4a7aa8', '#d8f0ff', '#eefaff'], ['#c8e0f8', '#7a9ac8', '#ffffff', '#f4f8ff'], ['#9ad8e0', '#4a8a98', '#d8f8ff', '#f0feff']],
      licht: [['#f2e2a0', '#a88a4a', '#fff6c8', '#fffbe8'], ['#f8d878', '#b88a3a', '#fff0a0', '#fff8d0'], ['#fff0c8', '#c8a86a', '#ffffff', '#fffdf0'], ['#f2d8a0', '#a87a4a', '#ffe9a0', '#fff6d8'], ['#ffe8b0', '#c8a05a', '#fff8d8', '#fffce8']],
      schatten: [['#5a4a7a', '#2e2448', '#9a7ae0', '#b8a0e8'], ['#3f3a58', '#1f1c30', '#7a6ab8', '#9a8ac8'], ['#6a4a6a', '#3a2440', '#c88ae0', '#e0b0f0'], ['#4a3a6a', '#241a3a', '#8a8ae0', '#aaaae8'], ['#5a3a5a', '#2e1c30', '#b87ac8', '#d8a8e0']],
      wind: [['#8fd8c8', '#4a8a8a', '#d8f8f0', '#f0fffc'], ['#a8d8b8', '#5a8a6a', '#e8f8d8', '#f8fff0'], ['#b8d8e8', '#5a88a8', '#e8f0ff', '#f8f8ff'], ['#c8e8c8', '#7a9a7a', '#f0ffe8', '#fbfff4'], ['#9ad0d8', '#4a7a88', '#d8f8f8', '#f0ffff']]
    };
    var PRAEFIX = {
      feuer: ['Glut', 'Flamm', 'Brand', 'Asche', 'Lohe', 'Funke', 'Zunder', 'Schwefel', 'Rauch', 'Kamin', 'Sonn', 'Rot'],
      wasser: ['Well', 'Flut', 'Tropf', 'Nass', 'Strom', 'Schaum', 'Perl', 'Tief', 'Gischt', 'Regen', 'Wasser', 'Bach'],
      pflanze: ['Blatt', 'Moos', 'Dorn', 'Rank', 'Knosp', 'Grün', 'Farn', 'Blüt', 'Wurzel', 'Klee', 'Hecke', 'Beer'],
      fels: ['Stein', 'Fels', 'Kies', 'Brocken', 'Geröll', 'Erz', 'Schiefer', 'Quarz', 'Basalt', 'Kluft', 'Mauer', 'Sand'],
      elektro: ['Funkel', 'Blitz', 'Donner', 'Lade', 'Spann', 'Gewitter', 'Ampere', 'Magnet', 'Strom', 'Zappel', 'Knisper', 'Brizzel'],
      frost: ['Frost', 'Eis', 'Schnee', 'Kalt', 'Raureif', 'Gletscher', 'Winter', 'Hagel', 'Flocke', 'Kühl', 'Nebel', 'Glas'],
      licht: ['Licht', 'Schein', 'Morgen', 'Aurora', 'Stern', 'Glanz', 'Strahl', 'Dämmer', 'Sonne', 'Silber', 'Funkel', 'Klar'],
      schatten: ['Schatten', 'Düster', 'Nacht', 'Dunkel', 'Fluch', 'Nebel', 'Grab', 'Finster', 'Zwirbel', 'Schwarz', 'Traum', 'Dämmer'],
      wind: ['Wind', 'Sturm', 'Bö', 'Wirbel', 'Feder', 'Braus', 'Zug', 'Hauch', 'Luft', 'Segel', 'Wolke', 'Föhn']
    };
    var SUFFIX = {
      blob: ['ling', 'chen', 'kugel', 'tropfen', 'knäuel', 'knirps', 'wicht', 'qualle', 'ball', 'kuller'],
      tier: ['fuchs', 'wolf', 'marder', 'otter', 'luchs', 'hase', 'igel', 'dachs', 'maus', 'ratte', 'bär', 'echse', 'wicht', 'ling'],
      kaefer: ['käfer', 'biene', 'motte', 'falter', 'libelle', 'panzer', 'horn', 'ling', 'krabbler'],
      wurm: ['wurm', 'schlange', 'molch', 'raupe', 'kriecher', 'ling', 'ringler'],
      wolke: ['wolke', 'hauch', 'wirbel', 'schimmer', 'flocke', 'geist', 'wicht'],
      geist: ['geist', 'schatten', 'fluch', 'traum', 'nebel', 'wicht', 'schimmer', 'hüter'],
      qualle: ['qualle', 'tropfen', 'ling', 'geist', 'schimmer', 'glocke'],
      fels: ['fels', 'stein', 'golem', 'klotz', 'brocken', 'titan', 'wächter', 'zahn'],
      vogel: ['vogel', 'fink', 'eule', 'rabe', 'falter', 'kolibri', 'sänger', 'flügel', 'späher'],
      blume: ['blume', 'blüte', 'kelch', 'dorn', 'knospe', 'ling', 'geist', 'flocke']
    };
    var HORN_ART = {
      feuer: ['flammen', 'hoerner'], wasser: ['hoerner', 'antennen'], pflanze: ['geweih', 'hoerner'], fels: ['hoerner', 'kristalle'],
      elektro: ['antennen', 'hoerner', 'kristalle'], frost: ['kristalle', 'hoerner', 'einhorn'], licht: ['einhorn', 'geweih', 'kristalle'],
      schatten: ['hoerner', 'kristalle', 'antennen'], wind: ['antennen', 'hoerner', 'einhorn']
    };
    var SCHWEIF_ART = {
      feuer: ['flamme', 'busch', 'sichel'], wasser: ['flosse', 'kugel', 'busch'], pflanze: ['busch', 'kugel', 'sichel'],
      fels: ['kugel', 'sichel', 'busch'], elektro: ['blitz', 'kugel', 'sichel'], frost: ['kugel', 'flosse', 'feder'], licht: ['kugel', 'feder', 'sichel'],
      schatten: ['sichel', 'feder', 'blitz', 'kugel'], wind: ['feder', 'busch', 'flosse']
    };
    var EXTRA_AUSWAHL = {
      feuer: ['flamme', 'punkte', 'streifen', 'rauch', 'stacheln'],
      wasser: ['flossen', 'punkte', 'streifen', 'glanz', 'schatten'],
      pflanze: ['bluete', 'punkte', 'streifen', 'stacheln', 'glanz'],
      fels: ['kristall', 'panzer', 'punkte', 'stacheln', 'streifen'],
      elektro: ['punkte', 'streifen', 'glanz', 'stacheln', 'rauch'],
      frost: ['kristall', 'glanz', 'punkte', 'streifen', 'panzer'],
      licht: ['glanz', 'punkte', 'streifen', 'bluete', 'flamme'],
      schatten: ['schatten', 'rauch', 'glanz', 'streifen', 'stacheln', 'punkte'],
      wind: ['streifen', 'glanz', 'punkte', 'flossen', 'rauch']
    };
    var AUGENFARBE = { feuer: '#ffe08a', wasser: '#d8f4ff', pflanze: '#e8ffb0', fels: '#fff0c0', elektro: '#fff8a0', frost: '#d8f8ff', licht: '#fff2a0', schatten: '#d0a8ff', wind: '#e8fff8' };
    var ADJ = ['scheu', 'neugierig', 'gemütlich', 'munter', 'stolz', 'verspielt', 'ruhig', 'wachsam', 'verschmitzt', 'tapfer', 'träumerisch', 'flink', 'treu', 'eigensinnig', 'warmherzig', 'kühl', 'wild', 'sanft'];
    var TYP_SATZ = {
      feuer: ['Sein Atem wärmt noch Stunden später.', 'In der Dämmerung glimmen seine Farben wie kleine Kohlen.', 'Es schläft gern an warmen Steinen und schnurrt dabei leise.', 'Wenn es aufgeregt ist, wirbeln kleine Funken umher.'],
      wasser: ['Seine Schuppen glitzern, wenn Licht auf sie fällt.', 'Es liebt es, an seichten Ufern zu planschen.', 'Bei Regen wird es besonders ausgelassen.', 'In stillen Nächten singt es leise mit dem Wasser.'],
      pflanze: ['Auf seinem Rücken wachsen kleine Triebe.', 'Es dreht sich gern zur Sonne und schläft im warmen Wind.', 'Wo es steht, duftet die Luft nach frischem Gras.', 'Bei Regen öffnet es seine Blätter ganz weit.'],
      fels: ['Sein Körper ist schwerer, als er aussieht.', 'Es sitzt am liebsten auf hohen Steinen und schaut ins Tal.', 'Mit jedem Schritt rieselt ein wenig Sand von ihm ab.', 'Man hört es aus der Ferne leise brummen.'],
      elektro: ['Kleine Funken springen über, wenn man es streichelt.', 'Bei Gewittern wird es ganz ruhig und aufmerksam.', 'Es liebt es, an Kristalllaternen zu schnuppern.', 'Manchmal knistert sein Fell vor lauter Freude.'],
      frost: ['Sein Atem hinterlässt zarte Wolken in der Luft.', 'Es schläft am liebsten im weichen Schnee.', 'In der Kälte fühlt es sich am wohlsten.', 'Seine Schritte knirschen leise wie feiner Reif.'],
      licht: ['In der Morgendämmerung leuchtet es besonders hell.', 'Seine Nähe macht müde Menschen wieder munter.', 'Es sammelt gern kleine Sonnenstrahlen in seinen Ohren.', 'Nachts gibt es ein warmes, sanftes Licht ab.'],
      schatten: ['Es taucht lautlos aus dem Nebel auf.', 'Menschen sehen es oft nur aus dem Augenwinkel.', 'Es mag schummrige Winkel und alte Geschichten.', 'Sein Schatten ist manchmal größer als es selbst.'],
      wind: ['Es ist ständig in Bewegung, selbst im Schlaf.', 'Mit einem einzigen Sprung lässt es sich vom Wind tragen.', 'Wo es vorbeizieht, rascheln die Blätter.', 'Es liebt hohe Wipfel und weite Wiesen.']
    };
    var FORM_SATZ = {
      blob: ['Sein runder Körper hüpft bei jedem Schritt federnd mit.', 'Es rollt gern kleine Hügel hinunter.', 'Seine weiche Haut federt Stöße mühelos ab.'],
      tier: ['Mit seinen kurzen Beinen kann es überraschend schnell rennen.', 'Es schnuppert neugierig an allem, was neu ist.', 'Sein buschiger Schweif verrät seine Stimmung.'],
      kaefer: ['Sein Panzer schützt es vor Wind und Wetter.', 'Es krabbelt geschickt über Steine und Gräser.', 'Mit seinen Fühlern spürt es jede Bewegung.'],
      wurm: ['Es windet sich geschmeidig durch dichtes Gras.', 'Am liebsten sonnt es sich auf warmen Steinen.', 'Sein weicher Körper passt durch jeden Spalt.'],
      wolke: ['Es schwebt leicht über dem Boden und träumt vor sich hin.', 'Je nach Stimmung ändert es ein wenig seine Form.', 'Bei starkem Wind muss man gut auf es aufpassen.'],
      geist: ['Es erscheint und verschwindet, wann es möchte.', 'Manche Dörfer erzählen sich Geschichten über es.', 'Es ist scheuer, als es aussieht.'],
      qualle: ['Es treibt schwerelos durch die Luft wie im Wasser.', 'Seine dünnen Fangarme schimmern im Licht.', 'Es mag feuchte, kühle Orte sehr.'],
      fels: ['Sein rauer Panzer ist voller kleiner Kristalle.', 'Es steht oft so still, dass man es für einen Stein hält.', 'In seinem Inneren arbeitet eine warme Aura.'],
      vogel: ['Es baut sein Nest gern in hohen Bäumen.', 'Mit lautem Ruf meldet es Gefahren aus der Luft.', 'Seine Federn schillern in vielen Farben.'],
      blume: ['Seine Blüte öffnet sich bei Sonnenaufgang.', 'Bienen und Schmetterlinge folgen seinem Duft.', 'Es wächst am schönsten an ruhigen Plätzen.']
    };

    var namen = {};
    AL.WESEN.forEach(function (w) { namen[w.name] = true; });
    ['Pikachu', 'Mewtu', 'Mew', 'Glurak', 'Bisasam', 'Schiggy', 'Turtok', 'Evoli', 'Relaxo', 'Gengar', 'Dragoran', 'Lucario', 'Feelinara', 'Pummeluff', 'Enton', 'Smogmog', 'Garados', 'Karpador'].forEach(function (n) { namen[n] = true; });
    function neuerName(form, typ) {
      var p = PRAEFIX[typ], s = SUFFIX[form];
      for (var i = 0; i < 400; i++) {
        var n = waehle(p) + waehle(s);
        if (n.length <= 12 && !namen[n]) { namen[n] = true; return n; }
      }
      var ersatz = waehle(['Au', 'Lum', 'Kris', 'Flo', 'Rin', 'Sol', 'Nox', 'Zeph']);
      for (var k = 1; k < 999; k++) {
        var m = ersatz + k;
        if (!namen[m]) { namen[m] = true; return m; }
      }
      return 'Auramon' + k;
    }

    function angriffe(typ) {
      return Object.keys(AL.ATTACKEN).filter(function (n) { return AL.ATTACKEN[n].typ === typ && AL.ATTACKEN[n].staerke > 0; })
        .sort(function (a, b) { return AL.ATTACKEN[a].staerke - AL.ATTACKEN[b].staerke; });
    }
    function status(typ) {
      return Object.keys(AL.ATTACKEN).filter(function (n) { return AL.ATTACKEN[n].typ === typ && AL.ATTACKEN[n].staerke === 0; });
    }
    function eindeutig(liste) {
      var raus = [];
      for (var i = 0; i < liste.length; i++) if (raus.indexOf(liste[i]) < 0) raus.push(liste[i]);
      return raus;
    }
    function erzeugeLernt(typen) {
      var primaer = typen[0], sekundaer = typen[1];
      var a1 = angriffe(primaer), st1 = status(primaer);
      var schwach = [];
      schwach.push(a1[0]);
      if (sekundaer) { var a2 = angriffe(sekundaer); if (a2[0]) schwach.push(a2[0]); }
      if (st1[0]) schwach.push(st1[0]);
      a1.filter(function (n) { return AL.ATTACKEN[n].staerke < 80; }).slice(1, 4).forEach(function (n) { schwach.push(n); });
      if (sekundaer) { var a2w = angriffe(sekundaer).filter(function (n) { return AL.ATTACKEN[n].staerke < 80; }); a2w.slice(1, 2).forEach(function (n) { schwach.push(n); }); }
      schwach = eindeutig(schwach).slice(0, 6);
      var stark = a1.filter(function (n) { return AL.ATTACKEN[n].staerke >= 80; });
      if (sekundaer) stark = stark.concat(angriffe(sekundaer).filter(function (n) { return AL.ATTACKEN[n].staerke >= 80; }));
      stark.sort(function (a, b) { return AL.ATTACKEN[a].staerke - AL.ATTACKEN[b].staerke; });
      stark = eindeutig(stark).slice(0, 3);
      var lvSchwach = [1, 5, 9, 14, 19, 25, 31];
      var eintraege = [];
      for (var i = 0; i < schwach.length; i++) eintraege.push([lvSchwach[i], schwach[i]]);
      var lvStark = [34, 42, 48];
      for (var k = 0; k < stark.length; k++) eintraege.push([lvStark[k], stark[k]]);
      eintraege.sort(function (x, y) { return x[0] - y[0]; });
      return eintraege;
    }

    function baueRezept(form, typ, stage) {
      var pal = waehle(PALETTEN[typ]);
      var farbe = pal[0], farbe2 = pal[1], farbe3 = pal[2], bauch = pal[3];
      var r = { form: form, farbe: farbe, farbe2: farbe2, farbe3: farbe3 };
      var stF = stage === 0 ? 1 : stage === 1 ? 1.16 : 1.32;
      if (form === 'blume') {
        r.bluetenR = stage === 0 ? 5.0 : stage === 1 ? 5.8 : 6.5;
        r.stammFarbe = waehle(['#4f9a3f', '#3f7a4a', '#6a8a2a']);
      } else {
        var dim = { blob: [12, 11], tier: [13, 9], kaefer: [15, 11], wurm: [7, 8], wolke: [16, 11], geist: [12, 13], qualle: [15, 11], fels: [16, 13], vogel: [12, 10] }[form];
        var maxW = { blob: 16, tier: 16, kaefer: 18, wurm: 9, wolke: 20, geist: 14, qualle: 16, fels: 20, vogel: 16 }[form];
        var maxH = { blob: 14, tier: 13, kaefer: 13, wurm: 18, wolke: 14, geist: 17, qualle: 14, fels: 17, vogel: 13 }[form];
        r.groesse = [klemme(Math.round(dim[0] * stF + (zufall() * 2 - 1)), 6, maxW), klemme(Math.round(dim[1] * stF + (zufall() * 2 - 1)), 6, maxH)];
      }
      if (form === 'blob' || form === 'tier' || form === 'vogel' || form === 'wurm') r.bauch = bauch;
      if (form === 'tier') { r.kopf = 4.6 + stage * 0.3 + zufall() * 0.4; if (stage < 2 && zufall() < 0.35) r.hals = 1.2 + zufall() * 1.4; }
      if (form === 'kaefer') r.kopf = 4.6 + stage * 0.35 + zufall() * 0.4;
      if (form === 'vogel') { r.kopf = 4.4 + stage * 0.35 + zufall() * 0.4; r.schnabelFarbe = zufall() < 0.5 ? '#f2a23a' : farbe3; }
      if (form === 'qualle') r.tentakelFarbe = zufall() < 0.5 ? farbe3 : farbe2;
      var augenListe = ['gross', 'gross', 'gross', 'klein', 'knopf', 'schlitz'];
      if ((form === 'geist' || form === 'wolke') && zufall() < 0.5) augenListe.push('geschlossen');
      if (typ === 'licht' || typ === 'schatten' || typ === 'elektro' || typ === 'frost' || typ === 'feuer') { if (zufall() < 0.35) { r.augen = 'gluehend'; r.augenFarbe = AUGENFARBE[typ]; } }
      if (!r.augen) r.augen = waehle(augenListe);
      if (!r.augenFarbe && zufall() < 0.12) r.augenFarbe = farbe2;
      r.mund = zufall() < 0.55 ? 'laecheln' : zufall() < 0.55 ? 'zahn' : 'keiner';
      if (['tier', 'blob', 'vogel', 'kaefer'].indexOf(form) >= 0 && zufall() < 0.65) {
        var oart = form === 'vogel' ? (zufall() < 0.6 ? 'feder' : 'spitz') : form === 'blob' ? waehle(['rund', 'lang', 'spitz']) : waehle(['spitz', 'lang', 'rund']);
        r.ohren = { art: oart, farbe: zufall() < 0.5 ? farbe : farbe3, farbe2: farbe2 };
      }
      if (form !== 'blume' && form !== 'wolke') {
        var hornChance = stage === 2 ? 0.85 : stage === 1 ? 0.55 : 0.35;
        if (zufall() < hornChance) {
          var hart = waehle(HORN_ART[typ]);
          r.hoerner = { art: hart, farbe: zufall() < 0.7 ? farbe3 : bauch };
          if (hart === 'flammen') r.hoerner.groesse = 6.5 + stage * 1.0;
        }
      }
      if (['tier', 'blob', 'geist', 'vogel'].indexOf(form) >= 0 && zufall() < 0.72) {
        r.schweif = { art: waehle(SCHWEIF_ART[typ]), farbe: zufall() < 0.65 ? farbe3 : farbe2 };
      }
      if (form === 'vogel') r.fluegel = { farbe: zufall() < 0.6 ? farbe3 : farbe2 };
      else if (form === 'kaefer' && zufall() < 0.5) r.fluegel = { art: 'biene', farbe: farbe3 };
      else if (stage === 2 && (form === 'blob' || form === 'geist') && zufall() < 0.45) r.fluegel = { art: 'schmetterling', farbe: farbe3, farbe2: farbe2, muster: bauch || farbe3 };
      if (['blob', 'tier', 'wurm', 'fels', 'kaefer'].indexOf(form) >= 0 && zufall() < (stage === 2 ? 0.35 : 0.18)) {
        if (stage === 2 && ['licht', 'elektro', 'fels', 'schatten', 'feuer'].indexOf(typ) >= 0 && zufall() < 0.5) r.hut = { art: 'krone', farbe: '#f2c94c' };
        else {
          var harten = typ === 'pflanze' ? ['pilz', 'blume', 'blatt'] : typ === 'wind' ? ['blatt', 'blume'] : typ === 'frost' ? ['blatt'] : ['pilz'];
          var hu = waehle(harten);
          r.hut = hu === 'pilz' ? { art: 'pilz', farbe: farbe3, farbe2: bauch } : hu === 'blume' ? { art: 'blume', farbe: farbe3, farbe2: '#e07a2a' } : { art: 'blatt', farbe: farbe3 };
        }
      }
      var exKand = EXTRA_AUSWAHL[typ].slice();
      if (form === 'kaefer' && zufall() < 0.4) exKand.push('scheren');
      var exAnz = stage === 2 ? 3 : zufall() < 0.5 ? 2 : 1;
      var extras = [];
      exKand = eindeutig(exKand);
      while (extras.length < exAnz && exKand.length) {
        var ix = Math.floor(zufall() * exKand.length);
        var ex = exKand.splice(ix, 1)[0];
        extras.push(ex);
      }
      r.extra = extras;
      var hell = bauch || farbe3;
      r.extraFarbe = farbe3;
      r.punkteFarbe = hell;
      r.streifenFarbe = hell;
      return r;
    }

    function neueArt(id, name, typen, form, palTyp, stage, tier) {
      var prim = typen[0];
      var st0 = { lp: zahl(44, 61), ang: zahl(44, 63), ver: zahl(40, 57), ini: zahl(42, 65) };
      var st1 = { lp: zahl(62, 79), ang: zahl(60, 81), ver: zahl(55, 74), ini: zahl(56, 79) };
      var st2 = { lp: zahl(78, 105), ang: zahl(76, 107), ver: zahl(70, 99), ini: zahl(68, 101) };
      var stats;
      if (stage === 0) stats = st0;
      else if (stage === 1) stats = st1;
      else if (stage === 2) stats = st2;
      else stats = { lp: zahl(48, 81), ang: zahl(46, 80), ver: zahl(42, 76), ini: zahl(44, 84) };
      stats.lp = klemme(stats.lp, 35, 110); stats.ang = klemme(stats.ang, 30, 115); stats.ver = klemme(stats.ver, 30, 115); stats.ini = klemme(stats.ini, 30, 115);
      var fangrate = stage === 0 ? zahl(120, 190) : stage === 1 ? zahl(70, 120) : stage === 2 ? zahl(35, 70) : zahl(70, 170);
      var ep = stage === 0 ? zahl(48, 70) : stage === 1 ? zahl(85, 115) : stage === 2 ? zahl(130, 175) : zahl(55, 125);
      var groesseM = stage === 0 ? 0.4 + zufall() * 0.4 : stage === 1 ? 0.8 + zufall() * 0.5 : stage === 2 ? 1.2 + zufall() * 0.7 : 0.5 + zufall() * 0.9;
      var dichte = { blob: 0.9, tier: 1.0, kaefer: 0.8, wurm: 0.7, wolke: 0.25, geist: 0.3, qualle: 0.4, fels: 2.2, vogel: 0.7, blume: 0.5 }[form] || 1;
      var gewichtKg = Math.max(0.2, groesseM * groesseM * groesseM * dichte * (0.7 + zufall() * 0.6));
      var adj = waehle(ADJ);
      var art = FORM_ART[form];
      var dex = name + ' ist ein ' + adj + 'es ' + art + '. ' + waehle(TYP_SATZ[prim]) + ' ' + waehle(FORM_SATZ[form]);
      var w = {
        id: id, name: name, typ: typen, stats: stats, fangrate: fangrate, ep: ep,
        lernt: erzeugeLernt(typen), dex: dex, fundort: ORTE[tier - 1],
        kategorie: TYP_DE[prim] + '-' + art + '-Auramon',
        groesseText: groesseM.toFixed(1).replace('.', ',') + ' m',
        gewichtText: gewichtKg.toFixed(1).replace('.', ',') + ' kg',
        heimat: tier, stufe: stage,
        rezept: baueRezept(form, prim, stage)
      };
      return w;
    }

    var gemischt = [];
    for (var f = 0; f < 197; f++) {
      var anzahl = f < 60 ? 2 : f < 110 ? 3 : 1;
      var tier = (f % 9) + 1;
      var pool = TIER_TYPEN[tier - 1];
      var primaer = pool[Math.floor(zufall() * pool.length)];
      var typen = [primaer];
      if (pool.length > 1 && zufall() < 0.42) {
        var rest = pool.filter(function (t) { return t !== primaer; });
        typen.push(waehle(rest));
      }
      var form = waehle(FORMEN_TYP[primaer]);
      var stufen = [];
      for (var s = 0; s < anzahl; s++) {
        var art = neueArt(0, neuerName(form, primaer), typen.slice(), form, primaer, s, tier);
        stufen.push(art);
      }
      // Größe der Einzelgänger etwas auffächern
      if (anzahl === 1 && zufall() < 0.35) {
        stufen[0].stats.lp = klemme(stufen[0].stats.lp + zahl(6, 20), 35, 110);
        stufen[0].stats.ang = klemme(stufen[0].stats.ang + zahl(4, 18), 30, 115);
      }
      var evo1 = 14 + tier + Math.floor(zufall() * 3);
      var evo2 = Math.max(evo1 + 12, 30 + tier + Math.floor(zufall() * 3));
      for (var k = 0; k < stufen.length; k++) {
        stufen[k].id = 0;
        if (k > 0) stufen[k].fundort = 'Entwicklung von ' + stufen[k - 1].name + (stufen[k].heimat > tier ? '; selten in ' + ORTE[stufen[k].heimat - 1] : '');
        if (k < stufen.length - 1) stufen[k].entwicklung = { stufe: k === 0 ? evo1 : evo2, zu: 0 };
      }
      gemischt.push({ stufen: stufen, tier: tier, form: form, typ: primaer, typen: typen });
    }
    // IDs und Entwicklungsziele in Reihenfolge vergeben (Einzelgänger zuletzt in Stufe 0)
    var nextId = 41;
    for (var g = 0; g < gemischt.length; g++) {
      var fam = gemischt[g];
      for (var m = 0; m < fam.stufen.length; m++) fam.stufen[m].id = nextId++;
      for (var m2 = 0; m2 < fam.stufen.length; m2++) {
        var w = fam.stufen[m2];
        if (w.entwicklung) w.entwicklung.zu = fam.stufen[m2 + 1].id;
        w.heimat = klemme(fam.tier + w.stufe, 1, 9);
        w.fundort = m2 === 0 ? ORTE[fam.tier - 1] : 'Entwicklung von ' + fam.stufen[m2 - 1].name + (w.stufe === 1 ? '; selten in ' + ORTE[w.heimat - 1] : '');
        AL.WESEN.push(w);
      }
    }

    // Drei geheime Wächter (nicht in der Wildnis, nur über Geheimnisse)
    var waechter = [
      {
        id: 398, name: 'Solarix', typ: ['licht', 'feuer'], stats: { lp: 104, ang: 112, ver: 98, ini: 104 }, fangrate: 30, ep: 180,
        dex: 'Ein goldener Löwe aus warmem Licht. Sein Brüllen lässt selbst kalte Steine für einen Moment aufglühen. Nur wer die Sonneninschrift findet, darf ihm begegnen.',
        fundort: 'Geheimer Sonnenschrein im Windhügel', kategorie: 'Sonnen-Löwe-Auramon', groesseText: '2,1 m', gewichtText: '86,0 kg', heimat: 2, stufe: 0,
        rezept: { form: 'tier', groesse: [17, 11], farbe: '#fff0a8', farbe2: '#c98a2a', farbe3: '#ffb238', bauch: '#fffbe0', kopf: 5.4, hals: 2.0, hoerner: { art: 'flammen', farbe: '#ffcf3f', groesse: 8.5 }, schweif: { art: 'flamme', farbe: '#ffb238' }, augen: 'gross', augenFarbe: '#8a4a1a', extra: ['glanz', 'flamme'], extraFarbe: '#ffb238', punkteFarbe: '#ffe9a0', mund: 'laecheln' }
      },
      {
        id: 399, name: 'Nocturnis', typ: ['schatten', 'frost'], stats: { lp: 100, ang: 108, ver: 104, ini: 100 }, fangrate: 30, ep: 180,
        dex: 'Ein stiller Wächter der Nacht mit eisigen Kristallen. Er erscheint nur im dichtesten Nebel des Schattenkamms. Wer ihn sieht, vergisst das Fürchten – nicht aber den Respekt.',
        fundort: 'Geheimer Nachtschrein im Schattenkamm', kategorie: 'Nacht-Frost-Auramon', groesseText: '1,9 m', gewichtText: '42,0 kg', heimat: 7, stufe: 0,
        rezept: { form: 'geist', groesse: [14, 17], farbe: '#4a3a6a', farbe2: '#241a3a', farbe3: '#a8ecff', hoerner: { art: 'kristalle', farbe: '#a8ecff' }, augen: 'gluehend', augenFarbe: '#a8ecff', mund: 'keiner', extra: ['glanz', 'rauch', 'schatten'], extraFarbe: '#a8ecff' }
      },
      {
        id: 400, name: 'Zephyron', typ: ['wind', 'elektro'], stats: { lp: 96, ang: 110, ver: 92, ini: 115 }, fangrate: 30, ep: 180,
        dex: 'Ein stolzer Himmelsvogel, schneller als jeder Sturm. Seine Federn knistern vor elektrischer Aura. Er zeigt sich nur dem, der alle Prüfungen der Himmelsstufen bestanden hat.',
        fundort: 'Geheimer Windaltar auf den Himmelsstufen', kategorie: 'Sturm-Vogel-Auramon', groesseText: '2,3 m', gewichtText: '38,0 kg', heimat: 8, stufe: 0,
        rezept: { form: 'vogel', groesse: [16, 12], farbe: '#b8d8e8', farbe2: '#4a6a9a', farbe3: '#ffd83c', bauch: '#e8f8ff', kopf: 5.0, fluegel: { farbe: '#e8f8ff' }, schweif: { art: 'blitz', farbe: '#ffd83c' }, hoerner: { art: 'kristalle', farbe: '#a8ecf2' }, schnabelFarbe: '#ffd83c', augen: 'gross', augenFarbe: '#1f4a6a', extra: ['glanz', 'punkte'], extraFarbe: '#ffd83c', punkteFarbe: '#ffd83c', mund: 'zahn' }
      }
    ];
    waechter.forEach(function (w) {
      w.lernt = erzeugeLernt(w.typ);
      AL.WESEN.push(w);
    });
  })();

  // Riolu – fester Begleiter des Helden von Anfang an (ID 401, außerhalb des Auradex)
  AL.WESEN.push({
    id: 401, name: 'Riolu', typ: ['fels'],
    stats: { lp: 52, ang: 60, ver: 46, ini: 60 }, fangrate: 45, ep: 64,
    lernt: [[1, 'Steinschlag'], [5, 'Kieselkante'], [9, 'Panzerhaut'], [15, 'Geröllwalze'], [23, 'Felssturz'], [34, 'Bergschlag']],
    dex: 'Ein kleines Aura-Welpen-Auramon mit blauem Fell und einer dunklen Maske. Es spürt die Aura seiner Freunde und bleibt immer an ihrer Seite.',
    fundort: 'Begleiter des Helden von Anfang an',
    kategorie: 'Aura-Welpen-Auramon', groesseText: '0,7 m', gewichtText: '20,2 kg', heimat: 1, stufe: 0,
    rezept: { form: 'riolu', groesse: [11, 11], farbe: '#3f86d8', farbe2: '#1e2a44', farbe3: '#f2e6c4', bauch: '#f2e6c4', kopf: 5.4, schweif: { art: 'busch', farbe: '#1e2a44' }, augen: 'gross', augenFarbe: '#d83a3a', mund: 'laecheln' }
  });

  // Lookup-Tabelle: ID -> Wesen
  AL.WESEN_VON_ID = {};
  AL.WESEN.forEach(function (w) { AL.WESEN_VON_ID[w.id] = w; });

  // --------------------------------------------------------------------------
  // 3. Pixelzeichner
  //    Jedes Wesen wird als 32x32-Bild gezeichnet und danach (ohne Glättung)
  //    auf 64x64 hochskaliert. Der Umriss wird zuerst in Dunkelviolett
  //    gezeichnet und danach mit Farbe gefüllt.
  // --------------------------------------------------------------------------
  var UMRISS = '#231a2e';

  function neuCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Zeichenwerkzeug. Im Umriss-Modus werden alle Formen etwas größer und in
  // Umrissfarbe gezeichnet; Details (Augen, Muster, Glanz) werden dabei
  // übersprungen.
  function werkzeug(ctx, umriss) {
    var pad = umriss ? 1.15 : 0;
    function f(farbe) { return umriss ? UMRISS : farbe; }
    return {
      umriss: umriss,
      E: function (x, y, rx, ry, farbe) {
        ctx.fillStyle = f(farbe);
        ctx.beginPath();
        ctx.ellipse(x, y, Math.max(0.2, rx + pad), Math.max(0.2, ry + pad), 0, 0, Math.PI * 2);
        ctx.fill();
      },
      R: function (x, y, w, h, farbe) {
        ctx.fillStyle = f(farbe);
        ctx.fillRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad);
      },
      P: function (punkte, farbe) {
        var px = punkte;
        if (umriss) {
          var mx = 0, my = 0, i;
          for (i = 0; i < punkte.length; i++) { mx += punkte[i][0]; my += punkte[i][1]; }
          mx /= punkte.length; my /= punkte.length;
          px = punkte.map(function (p) {
            var dx = p[0] - mx, dy = p[1] - my, l = Math.sqrt(dx * dx + dy * dy) || 1;
            return [p[0] + dx / l * pad, p[1] + dy / l * pad];
          });
        }
        ctx.fillStyle = f(farbe);
        ctx.beginPath();
        for (var k = 0; k < px.length; k++) { if (k) ctx.lineTo(px[k][0], px[k][1]); else ctx.moveTo(px[k][0], px[k][1]); }
        ctx.closePath();
        ctx.fill();
      },
      L: function (x1, y1, x2, y2, d, farbe) {
        ctx.strokeStyle = f(farbe);
        ctx.lineWidth = d + (umriss ? 2.2 : 0);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    };
  }

  // Ein leerer Zeichner, mit dem nur die Geometrie (info) bestimmt wird.
  var LEER = { umriss: false, E: function () {}, R: function () {}, P: function () {}, L: function () {} };

  // --- Körperformen ---------------------------------------------------------

  function formBlob(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 28 - gh / 2 - 1.5, rx = gw / 2, ry = gh / 2;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = cx; info.fy = cy - ry * 0.05; info.fr = Math.min(rx, ry) * 0.9;
    info.oben = cy - ry + 0.5;
    z.E(cx - rx * 0.5, 27.5, rx * 0.3, 1.8, r.farbe2);
    z.E(cx + rx * 0.5, 27.5, rx * 0.3, 1.8, r.farbe2);
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.7, cy - 0.8, rx - 0.8, ry - 0.8, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + ry * 0.22, rx * 0.55, ry * 0.55, r.bauch);
  }

  function formTier(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 22.5, rx = gw / 2, ry = gh / 2;
    var kopfR = r.kopf || Math.max(4.5, rx * 0.62);
    var hals = r.hals || 0;
    var hx = 16, hy = cy - ry - kopfR * 0.55 - hals;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = hx; info.fy = hy; info.fr = kopfR * 0.86;
    info.oben = hy - kopfR + 0.5;
    // Beine
    z.E(cx - rx * 0.55, 28, rx * 0.34, 2, r.farbe2);
    z.E(cx + rx * 0.55, 28, rx * 0.34, 2, r.farbe2);
    // Körper mit Schattenkante
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + ry * 0.22, rx * 0.52, ry * 0.55, r.bauch);
    // Hals (nur bei Tieren mit langem Hals sichtbar)
    if (hals > 0) {
      z.E(hx, cy - ry - hals * 0.45, kopfR * 0.62, hals * 0.75 + 1.5, r.farbe2);
      z.E(hx - 0.4, cy - ry - hals * 0.45, kopfR * 0.62 - 0.6, hals * 0.75 + 1.0, r.farbe);
    }
    // Kopf
    z.E(hx, hy, kopfR, kopfR * 0.92, r.farbe2);
    z.E(hx - 0.5, hy - 0.6, kopfR - 0.7, kopfR * 0.92 - 0.7, r.farbe);
  }

  function formKaefer(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 22.5, rx = gw / 2, ry = gh / 2;
    var hr = r.kopf || Math.max(4, gw * 0.26);
    var hy = cy - ry * 0.8;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = cx; info.fy = hy; info.fr = hr * 0.9;
    info.oben = hy - hr + 0.5;
    // Sechs Beine
    var dys = [-2.5, 1, 4], sx, i;
    for (sx = -1; sx <= 1; sx += 2) {
      for (i = 0; i < dys.length; i++) z.E(cx + sx * (rx + 0.8), cy + dys[i], 2.6, 1.7, r.farbe2);
    }
    // Panzer
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    // Kopf
    z.E(cx, hy, hr, hr * 0.92, r.farbe2);
    z.E(cx - 0.4, hy - 0.5, hr - 0.6, hr * 0.92 - 0.6, r.farbe);
  }

  function formWurm(z, r, info) {
    var gw = r.groesse[0];
    var sr = gw / 2;
    var unten = 27.5;
    var xs = [16 - 1.5, 16 + 1.5, 16];
    var ys = [unten - sr * 0.85, unten - sr * 2.35, unten - sr * 3.85];
    var i;
    for (i = 0; i < 3; i++) {
      z.E(xs[i], ys[i], sr, sr * 0.92, r.farbe2);
      z.E(xs[i] - 0.5, ys[i] - 0.5, sr - 0.6, sr * 0.92 - 0.6, r.farbe);
      if (r.bauch && !z.umriss) z.E(xs[i], ys[i] + sr * 0.42, sr * 0.6, sr * 0.3, r.bauch);
    }
    var hx = xs[2], hy = ys[2];
    info.cx = 16; info.cy = (ys[0] + ys[2]) / 2; info.rx = sr; info.ry = (ys[0] - ys[2]) / 2 + sr;
    info.fx = hx; info.fy = hy - 0.5; info.fr = sr * 0.9;
    info.oben = hy - sr * 0.92 + 0.5;
  }

  function formWolke(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 21, rx = gw / 2, ry = gh / 2;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = cx; info.fy = cy; info.fr = rx * 0.62;
    info.oben = cy - ry * 1.05;
    var kugeln = [
      [cx, cy, rx * 0.85, ry * 0.85],
      [cx - rx * 0.78, cy + 1, rx * 0.52, ry * 0.55],
      [cx + rx * 0.78, cy + 1, rx * 0.52, ry * 0.55],
      [cx - rx * 0.42, cy - ry * 0.55, rx * 0.5, ry * 0.5],
      [cx + rx * 0.45, cy - ry * 0.55, rx * 0.5, ry * 0.5],
      [cx + rx * 0.1, cy + ry * 0.45, rx * 0.55, ry * 0.45]
    ];
    var i;
    for (i = 0; i < kugeln.length; i++) { var k = kugeln[i]; z.E(k[0], k[1], k[2], k[3], r.farbe2); }
    for (i = 0; i < kugeln.length; i++) { var q = kugeln[i]; z.E(q[0] - 0.5, q[1] - 0.6, Math.max(0.5, q[2] - 0.7), Math.max(0.5, q[3] - 0.7), r.farbe); }
  }

  function formGeist(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 19, rx = gw / 2, ry = gh * 0.42, unten = 27;
    info.cx = cx; info.cy = cy + 1; info.rx = rx; info.ry = gh * 0.5;
    info.fx = cx; info.fy = cy + 0.5; info.fr = Math.min(rx, ry) * 0.95;
    info.oben = cy - ry + 0.5;
    var dxs = [-rx * 0.82, 0, rx * 0.82], i;
    z.E(cx, cy, rx, ry, r.farbe2);
    z.R(cx - rx, cy, rx * 2, unten - cy - 1, r.farbe2);
    for (i = 0; i < 3; i++) z.E(cx + dxs[i], unten - 1, rx * 0.52, 2.6, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    z.R(cx - rx + 1.2, cy, rx * 2 - 2.4, unten - cy - 1.8, r.farbe);
    for (i = 0; i < 3; i++) z.E(cx + dxs[i] - 0.4, unten - 1.5, rx * 0.44, 2.0, r.farbe);
  }

  function formQualle(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 14.5, rx = gw / 2, ry = gh * 0.4;
    info.cx = cx; info.cy = cy + 2; info.rx = rx; info.ry = gh * 0.5;
    info.fx = cx; info.fy = cy - 0.5; info.fr = rx * 0.78;
    info.oben = cy - ry + 0.5;
    var tf = r.tentakelFarbe || r.farbe2, i;
    for (i = 0; i < 5; i++) {
      var x = cx - rx * 0.7 + i * (rx * 1.4 / 4);
      var s1 = (i % 2 ? 1.2 : -1.2), s2 = (i % 2 ? -0.8 : 0.8);
      z.L(x, cy + ry - 1.5, x + s1, 24 + (i % 3), 1.4, tf);
      z.L(x + s1, 24 + (i % 3), x + s2, 28.5, 1.4, tf);
    }
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    if (!z.umriss) for (i = 0; i < 4; i++) z.E(cx - rx * 0.66 + i * (rx * 1.32 / 3), cy + ry - 1.2, rx * 0.22, 1.2, r.farbe2);
  }

  function formFels(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, basis = 28.5, w = gw / 2, h = gh;
    var pkt = [
      [cx - w, basis - 1], [cx - w + 0.8, basis - h * 0.45], [cx - w * 0.55, basis - h * 0.82],
      [cx - w * 0.12, basis - h], [cx + w * 0.3, basis - h * 0.9], [cx + w * 0.72, basis - h * 0.55],
      [cx + w, basis - h * 0.2], [cx + w - 0.8, basis - 1]
    ];
    info.cx = cx; info.cy = basis - h * 0.5; info.rx = w * 0.9; info.ry = h * 0.5;
    info.fx = cx; info.fy = basis - h * 0.52; info.fr = Math.min(w * 0.8, h * 0.4);
    info.oben = basis - h + 0.5;
    z.P(pkt, r.farbe2);
    var innen = pkt.map(function (p) { return [cx + (p[0] - cx) * 0.88 - 0.5, info.cy + (p[1] - info.cy) * 0.88 - 0.6]; });
    z.P(innen, r.farbe);
  }

  function formVogel(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var cx = 16, cy = 22, rx = gw / 2, ry = gh / 2;
    var hr = r.kopf || gw * 0.34;
    var hy = cy - ry - hr * 0.35;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = cx; info.fy = hy; info.fr = hr * 0.9;
    info.oben = hy - hr + 0.5;
    // Füße
    z.L(cx - 2.5, cy + ry - 0.5, cx - 3, 29, 1.2, r.farbe2);
    z.L(cx + 2.5, cy + ry - 0.5, cx + 3, 29, 1.2, r.farbe2);
    // Körper
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + ry * 0.25, rx * 0.55, ry * 0.55, r.bauch);
    // Kopf
    z.E(cx, hy, hr, hr * 0.95, r.farbe2);
    z.E(cx - 0.4, hy - 0.5, hr - 0.7, hr * 0.95 - 0.7, r.farbe);
    // Schnabel
    z.P([[cx - 1.8, hy + hr * 0.35], [cx + 1.8, hy + hr * 0.35], [cx, hy + hr * 0.35 + 3.2]], r.schnabelFarbe || '#f2a23a');
    // Flügel an den Seiten
    var wf = (r.fluegel && r.fluegel.farbe) || r.farbe2;
    z.E(cx - rx - 0.5, cy + 0.5, 3.2, 4.5, wf);
    z.E(cx + rx + 0.5, cy + 0.5, 3.2, 4.5, wf);
  }

  function formBlume(z, r, info) {
    var cx = 16, blueteY = 12.5;
    var stamm = r.stammFarbe || r.farbe3 || '#5aa83a';
    info.cx = cx; info.cy = 18; info.rx = 8; info.ry = 8;
    info.fx = cx; info.fy = blueteY; info.fr = 3.9;
    info.oben = blueteY - 8.2;
    z.L(cx, 28.5, cx, blueteY + 2, 2.0, stamm);
    z.E(cx - 4.5, 23.5, 4.2, 2.2, stamm);
    z.E(cx + 4.5, 21.5, 4.2, 2.2, stamm);
    var pr = r.bluetenR || 5.6, petR = 3.2, i, a;
    for (i = 0; i < 6; i++) {
      a = i * Math.PI / 3 - Math.PI / 2;
      z.E(cx + Math.cos(a) * pr, blueteY + Math.sin(a) * pr, petR, petR, r.farbe);
    }
    z.E(cx, blueteY, 4.6, 4.6, r.farbe2);
    info.fr = 4.0;
  }

  // --- Starter-Formen: Glumanda, Froxy, Bauz ----------------------------------
  function formGlumanda(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var rx = gw / 2, ry = gh / 2;
    var cx = 16, cy = 22.0;
    var kopfR = r.kopf || 5.8;
    var hals = r.hals || 0;
    var hx = 16, hy = cy - ry - kopfR * 0.45 - hals;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = hx; info.fy = hy; info.fr = kopfR * 0.92; info.kopfR = kopfR;
    info.oben = hy - kopfR + 0.5;
    // Füße
    z.E(cx - rx * 0.55, 28.2, rx * 0.45, 1.9, r.farbe2);
    z.E(cx + rx * 0.55, 28.2, rx * 0.45, 1.9, r.farbe2);
    // Schwanzansatz (die Flamme setzt hinten an)
    z.E(cx + rx * 0.72, cy + ry * 0.42, rx * 0.58, 2.2, r.farbe2);
    z.E(cx + rx * 0.72, cy + ry * 0.34, rx * 0.52, 1.7, r.farbe);
    // kurze Arme
    z.E(cx - rx - 0.9, cy + 0.2, 2.3, 1.5, r.farbe);
    z.E(cx + rx + 0.9, cy + 0.2, 2.3, 1.5, r.farbe);
    // Körper
    z.E(cx, cy, rx * 0.86, ry, r.farbe2);
    z.E(cx - 0.5, cy - 0.6, rx * 0.86 - 0.7, ry - 0.7, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + ry * 0.28, rx * 0.54, ry * 0.56, r.bauch);
    if (hals > 0) {
      z.E(hx, cy - ry - hals * 0.45, kopfR * 0.58, hals * 0.8 + 1.5, r.farbe2);
      z.E(hx - 0.4, cy - ry - hals * 0.45, kopfR * 0.58 - 0.6, hals * 0.8 + 1.0, r.farbe);
    }
    // Kopf
    z.E(hx, hy, kopfR, kopfR * 0.95, r.farbe2);
    z.E(hx - 0.5, hy - 0.6, kopfR - 0.7, kopfR * 0.95 - 0.7, r.farbe);
    if (r.schnauze && !z.umriss) z.E(hx, hy + kopfR * 0.32, kopfR * 0.48, kopfR * 0.28, r.schnauze);
  }

  function formFroxy(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var rx = gw / 2, ry = gh / 2;
    var cx = 16, cy = 21.8;
    var kopfR = r.kopf || 5.8;
    var hx = 16, hy = cy - ry - kopfR * 0.18;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = hx; info.fy = hy; info.fr = kopfR * 0.95; info.kopfR = kopfR;
    info.oben = hy - kopfR * 0.92;
    // Füße
    z.E(cx - rx * 0.78, 27.9, rx * 0.56, 2.0, r.farbe2);
    z.E(cx + rx * 0.78, 27.9, rx * 0.56, 2.0, r.farbe2);
    // Körper
    z.E(cx, cy + 1.0, rx * 0.78, ry * 0.92, r.farbe2);
    z.E(cx - 0.5, cy + 0.4, rx * 0.78 - 0.7, ry * 0.92 - 0.7, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + 2.0, rx * 0.48, ry * 0.55, r.bauch);
    // Arme
    z.E(cx - rx * 0.9, cy + 0.6, 2.2, 1.6, r.farbe);
    z.E(cx + rx * 0.9, cy + 0.6, 2.2, 1.6, r.farbe);
    // breiter Froschkopf
    z.E(hx, hy, kopfR * 1.06, kopfR * 0.8, r.farbe2);
    z.E(hx - 0.5, hy - 0.5, kopfR * 1.06 - 0.8, kopfR * 0.8 - 0.8, r.farbe);
    // große gelbe Augen
    var ef = r.augenFarbe || '#ffe45c';
    var exo = kopfR * 0.58, eyo = hy - kopfR * 0.42;
    z.E(hx - exo, eyo, kopfR * 0.48, kopfR * 0.56, r.farbe2);
    z.E(hx + exo, eyo, kopfR * 0.48, kopfR * 0.56, r.farbe2);
    z.E(hx - exo, eyo, kopfR * 0.48 - 0.8, kopfR * 0.56 - 0.8, ef);
    z.E(hx + exo, eyo, kopfR * 0.48 - 0.8, kopfR * 0.56 - 0.8, ef);
    // Nasenblasen
    if (r.blasen !== false) {
      var bf = r.blasenFarbe || '#fff8e8';
      z.E(hx - 2.2, hy + kopfR * 0.36, 1.7, 1.7, r.farbe2);
      z.E(hx + 2.2, hy + kopfR * 0.36, 1.7, 1.7, r.farbe2);
      z.E(hx - 2.2, hy + kopfR * 0.36, 1.2, 1.2, bf);
      z.E(hx + 2.2, hy + kopfR * 0.36, 1.2, 1.2, bf);
    }
    // Schaumkragen
    if (r.schaum) {
      var sf = r.schaumFarbe || '#eef8ff';
      var sy = cy - ry * 0.55;
      z.E(cx - rx * 0.55, sy, rx * 0.38, 2.1, sf);
      z.E(cx, sy - 0.4, rx * 0.42, 2.3, sf);
      z.E(cx + rx * 0.55, sy, rx * 0.38, 2.1, sf);
    }
    // Schal
    if (r.schal) {
      var cf = r.schal;
      z.E(cx, cy - ry * 0.55, rx * 0.86, 2.0, cf);
      z.E(cx + rx * 0.72, cy - ry * 0.35, rx * 0.42, 1.5, cf);
    }
  }

  function formBauz(z, r, info) {
    var gw = r.groesse[0], gh = r.groesse[1];
    var rx = gw / 2, ry = gh / 2;
    var cx = 16, cy = 20.5;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = cx; info.fy = cy - 1.6; info.fr = rx * 0.76; info.kopfR = rx;
    info.oben = cy - ry;
    var ff = r.fussFarbe || '#e8903a';
    // Beine und Füße
    z.L(cx - rx * 0.42, cy + ry - 0.8, cx - rx * 0.48, 27.8, 1.7, ff);
    z.L(cx + rx * 0.42, cy + ry - 0.8, cx + rx * 0.48, 27.8, 1.7, ff);
    z.E(cx - rx * 0.62, 28.5, rx * 0.28, 1.2, ff);
    z.E(cx - rx * 0.38, 28.7, rx * 0.28, 1.2, ff);
    z.E(cx + rx * 0.38, 28.7, rx * 0.28, 1.2, ff);
    z.E(cx + rx * 0.62, 28.5, rx * 0.28, 1.2, ff);
    // runder Körper
    z.E(cx, cy, rx, ry, r.farbe2);
    z.E(cx - 0.6, cy - 0.7, rx - 0.8, ry - 0.8, r.farbe);
    if (r.bauch && !z.umriss) z.E(cx, cy + ry * 0.42, rx * 0.62, ry * 0.45, r.bauch);
    // Flügel an den Seiten
    z.E(cx - rx + 1.2, cy + 1.6, rx * 0.26, ry * 0.62, r.farbe2);
    z.E(cx + rx - 1.2, cy + 1.6, rx * 0.26, ry * 0.62, r.farbe2);
    // weißes Gesichtsfeld
    var gf = r.gesichtFarbe || '#fff8e8';
    z.E(cx, cy - 1.6, rx * 0.76, ry * 0.54, gf);
    // grüne Blattschleife
    var bf = r.schleifeFarbe || '#2f9a7a';
    var by = cy + ry * 0.42;
    z.E(cx - rx * 0.36, by, rx * 0.40, ry * 0.24, bf);
    z.E(cx + rx * 0.36, by, rx * 0.40, ry * 0.24, bf);
    z.E(cx, by, rx * 0.14, ry * 0.16, r.farbe2);
  }

  // --- Riolu: kleiner Aura-Welpe (fester Begleiter des Helden) ----------------
  function formRiolu(z, r, info) {
    var cx = 16, cy = 21.6, rx = 5.2, ry = 5.4;
    var kopfR = r.kopf || 5.4;
    var hx = 16, hy = 12.4;
    info.cx = cx; info.cy = cy; info.rx = rx; info.ry = ry;
    info.fx = hx; info.fy = hy; info.fr = kopfR * 0.9; info.kopfR = kopfR;
    info.oben = hy - kopfR + 0.5;
    var blau = r.farbe, dunkel = r.farbe2, bauch = r.bauch || '#f2e6c4';
    // Füße
    z.E(cx - rx * 0.55, 28.3, rx * 0.42, 1.8, dunkel);
    z.E(cx + rx * 0.55, 28.3, rx * 0.42, 1.8, dunkel);
    // Beine
    z.E(cx - rx * 0.42, cy + ry * 0.72, 1.7, 2.6, blau);
    z.E(cx + rx * 0.42, cy + ry * 0.72, 1.7, 2.6, blau);
    // Arme
    z.E(cx - rx - 0.7, cy + 0.3, 2.1, 1.5, blau);
    z.E(cx + rx + 0.7, cy + 0.3, 2.1, 1.5, blau);
    // Körper
    z.E(cx, cy, rx * 0.82, ry, dunkel);
    z.E(cx - 0.5, cy - 0.6, rx * 0.82 - 0.7, ry - 0.7, blau);
    if (!z.umriss) z.E(cx, cy + ry * 0.26, rx * 0.5, ry * 0.56, bauch);
    // Kopf
    z.E(hx, hy, kopfR, kopfR * 0.92, dunkel);
    z.E(hx - 0.4, hy - 0.5, kopfR - 0.7, kopfR * 0.92 - 0.7, blau);
    // dunkle Maske um die Augen
    if (!z.umriss) z.E(hx, hy + 0.1, kopfR * 0.86, kopfR * 0.42, dunkel);
    // lange dunkle Ohrenklappen an den Seiten
    z.L(hx - kopfR * 0.82, hy - kopfR * 0.35, hx - kopfR * 1.15, hy + kopfR * 1.25, 2.2, dunkel);
    z.L(hx + kopfR * 0.82, hy - kopfR * 0.35, hx + kopfR * 1.15, hy + kopfR * 1.25, 2.2, dunkel);
  }

  var FORMEN = {
    blob: formBlob, tier: formTier, kaefer: formKaefer, wurm: formWurm, wolke: formWolke,
    geist: formGeist, qualle: formQualle, fels: formFels, vogel: formVogel, blume: formBlume,
    glumanda: formGlumanda, froxy: formFroxy, bauz: formBauz, riolu: formRiolu
  };

  // --- Hervorstehende Teile (hinter dem Körper) ------------------------------
  function zeichneHinten(z, r, info) {
    var ex = r.extra || [];
    var umriss = z.umriss;
    if (r.fluegel) {
      var f = r.fluegel, ff = f.farbe || r.farbe3 || r.farbe;
      if (f.art === 'feder') {
        z.E(info.cx - info.rx - 1.8, info.cy - 2, 4.2, 2.9, ff);
        z.E(info.cx + info.rx + 1.8, info.cy - 2, 4.2, 2.9, ff);
      } else if (f.art === 'schmetterling') {
        var oy = info.oben + (info.fy - info.oben) * 0.45 + 2;
        var f2 = f.farbe2 || r.farbe2;
        z.E(info.cx - info.rx - 3, oy, 5.4, 4.4, ff);
        z.E(info.cx + info.rx + 3, oy, 5.4, 4.4, ff);
        z.E(info.cx - info.rx - 2.6, oy + 5.2, 4.0, 3.2, f2);
        z.E(info.cx + info.rx + 2.6, oy + 5.2, 4.0, 3.2, f2);
        if (!umriss && f.muster) {
          z.E(info.cx - info.rx - 3.2, oy - 0.2, 1.8, 1.6, f.muster);
          z.E(info.cx + info.rx + 3.2, oy - 0.2, 1.8, 1.6, f.muster);
          z.E(info.cx - info.rx - 2.6, oy + 5.2, 1.2, 1.2, f.muster);
          z.E(info.cx + info.rx + 2.6, oy + 5.2, 1.2, 1.2, f.muster);
        }
      } else if (f.art === 'biene') {
        z.E(info.cx - 3.5, info.oben - 0.5, 4.0, 2.4, ff);
        z.E(info.cx + 3.5, info.oben - 0.5, 4.0, 2.4, ff);
      }
    }
    if (r.schweif) {
      var s = r.schweif, sf = s.farbe || r.farbe3 || r.farbe;
      var bx = info.cx + info.rx - 0.5, by = info.cy + 0.5;
      if (s.art === 'busch') { z.E(bx + 2.2, by + 1.0, 3.8, 5.2, sf); z.E(bx + 3.4, by - 1.8, 2.4, 2.8, sf); }
      else if (s.art === 'flamme') { z.P([[bx, by + 4], [bx + 2.5, by + 0.5], [bx + 3.5, by - 3.5], [bx + 6.5, by - 8], [bx + 7.0, by - 2], [bx + 5.0, by + 4.5]], sf); }
      else if (s.art === 'flosse') { z.P([[bx, by - 3], [bx + 5.5, by - 6], [bx + 7, by], [bx + 4.5, by + 5], [bx, by + 4]], sf); }
      else if (s.art === 'blitz') { z.P([[bx, by - 3.5], [bx + 4.5, by - 4.5], [bx + 3.0, by - 1], [bx + 7.5, by - 2], [bx + 4.2, by + 1.5], [bx + 6.2, by + 5], [bx, by + 3.5]], sf); }
      else if (s.art === 'sichel') { z.L(bx, by + 3, bx + 4.5, by + 3.5, 2.2, sf); z.L(bx + 4.5, by + 3.5, bx + 6.0, by - 4.5, 2.2, sf); }
      else if (s.art === 'kugel') { z.E(bx + 2.4, by + 2.0, 3.2, 3.2, sf); }
      else if (s.art === 'feder') { z.E(bx + 2.6, by - 2.5, 3.6, 1.6, sf); z.E(bx + 3.6, by + 0.5, 3.6, 1.6, sf); z.E(bx + 2.6, by + 3.5, 3.2, 1.6, sf); }
    }
    if (ex.indexOf('schatten') >= 0 && !umriss) {
      z.E(info.cx - info.rx - 1.2, 27.0, 3.4, 2.0, 'rgba(30,20,46,0.35)');
      z.E(info.cx + info.rx + 1.2, 27.2, 3.2, 1.8, 'rgba(30,20,46,0.35)');
    }
  }

  // --- Vorstehende Teile (auf dem Körper) ------------------------------------
  function zeichneVorn(z, r, info) {
    var ex = r.extra || [];
    var umriss = z.umriss;
    var cx = info.cx, cy = info.cy, rx = info.rx, ry = info.ry;
    // Wo sitzt die Körperoberfläche? (für Stacheln und Blüten)
    var flaeche = (r.form === 'tier' || r.form === 'vogel' || r.form === 'kaefer') ? cy - ry + 1.5 : info.oben + 4.5;
    var i, x;

    if (!umriss) {
      if (ex.indexOf('punkte') >= 0) {
        var pf = r.punkteFarbe || r.farbe3 || '#ffe08a';
        var pp = [[-0.42, -0.28], [0.40, -0.32], [-0.28, 0.30], [0.44, 0.18], [0.02, -0.02]];
        var pr = Math.max(1.1, Math.min(rx, ry) * 0.2);
        for (i = 0; i < pp.length; i++) z.E(cx + pp[i][0] * rx, cy + pp[i][1] * ry, pr, pr, pf);
      }
      if (ex.indexOf('streifen') >= 0) {
        var sf = r.streifenFarbe || r.farbe2;
        var sdy = [-0.42, 0.05, 0.48];
        for (i = 0; i < 3; i++) z.L(cx - rx * 0.62, cy + ry * sdy[i], cx + rx * 0.62, cy + ry * sdy[i], 1.5, sf);
      }
      if (ex.indexOf('rauch') >= 0) {
        z.E(cx + rx + 1.5, cy - ry - 1.0, 2.2, 2.2, 'rgba(80,70,110,0.35)');
        z.E(cx + rx + 3.5, cy - ry - 3.5, 1.6, 1.6, 'rgba(80,70,110,0.25)');
      }
    }
    if (ex.indexOf('stacheln') >= 0) {
      var stf = r.extraFarbe || r.farbe3 || r.farbe2;
      var sdx = [-0.55, 0, 0.55];
      for (i = 0; i < 3; i++) { x = cx + sdx[i] * rx; z.P([[x - 2.2, flaeche + 1.5], [x, flaeche - 3.2], [x + 2.2, flaeche + 1.5]], stf); }
    }
    if (ex.indexOf('kristall') >= 0) {
      var kf = r.extraFarbe || '#a8ecf2';
      var kx = cx + rx * 0.30, ky = cy - ry * 0.15;
      z.P([[kx, ky - 5.5], [kx + 3.0, ky], [kx, ky + 4.5], [kx - 3.0, ky]], kf);
      if (!umriss) z.L(kx - 1.0, ky - 2.5, kx - 1.0, ky + 1.5, 0.9, 'rgba(255,255,255,0.7)');
    }
    if (ex.indexOf('flossen') >= 0) {
      var ff = r.extraFarbe || r.farbe3 || r.farbe;
      z.E(cx - rx - 0.8, cy + 1, 2.8, 3.4, ff);
      z.E(cx + rx + 0.8, cy + 1, 2.8, 3.4, ff);
    }
    if (ex.indexOf('scheren') >= 0) {
      z.E(cx - rx - 1.8, cy + 0.5, 3.4, 3.0, r.farbe);
      z.E(cx + rx + 1.8, cy + 0.5, 3.4, 3.0, r.farbe);
      if (!umriss) {
        z.P([[cx - rx - 3.6, cy - 0.6], [cx - rx - 1.2, cy - 0.6], [cx - rx - 2.2, cy + 1.2]], r.farbe2);
        z.P([[cx + rx + 3.6, cy - 0.6], [cx + rx + 1.2, cy - 0.6], [cx + rx + 2.2, cy + 1.2]], r.farbe2);
      }
    }
    if (ex.indexOf('panzer') >= 0 && !umriss) {
      z.L(cx, cy - ry + 1.2, cx, cy + ry - 1.2, 1.2, r.farbe2);
      z.L(cx - rx * 0.55, cy, cx + rx * 0.55, cy, 1.0, r.farbe2);
    }
    if (ex.indexOf('bluete') >= 0) {
      var bf = r.extraFarbe || r.farbe3 || '#ffe08a';
      var bx = cx - rx * 0.72, by = flaeche + 0.5, w;
      for (w = 0; w < 5; w++) { var a = w * 1.2566; z.E(bx + Math.cos(a) * 2.0, by + Math.sin(a) * 2.0, 1.5, 1.5, bf); }
      z.E(bx, by, 1.4, 1.4, '#f2c94c');
    }
    if (ex.indexOf('flamme') >= 0) {
      var fmf = r.extraFarbe || '#ffb238';
      z.P([[cx + rx * 0.35, cy - ry * 0.2], [cx + rx * 0.45, cy - ry * 0.75], [cx + rx * 0.62, cy - ry * 1.15], [cx + rx * 0.8, cy - ry * 0.7], [cx + rx * 0.85, cy - ry * 0.15]], fmf);
    }

    // Ohren
    if (r.ohren) {
      var o = r.ohren, of = o.farbe || r.farbe;
      var ox = info.fr * 0.62 + 1.0, oy = info.oben + 2.2;
      if (o.art === 'spitz') {
        z.P([[info.fx - ox - 2.4, oy], [info.fx - ox + 0.4, oy - 4.5], [info.fx - ox + 2.6, oy + 1.0]], of);
        z.P([[info.fx + ox + 2.4, oy], [info.fx + ox - 0.4, oy - 4.5], [info.fx + ox - 2.6, oy + 1.0]], of);
      } else if (o.art === 'lang') {
        z.E(info.fx - ox, oy - 3.4, 2.1, 4.2, of);
        z.E(info.fx + ox, oy - 3.4, 2.1, 4.2, of);
        if (!umriss) {
          z.E(info.fx - ox, oy - 3.2, 1.0, 2.6, o.farbe2 || r.farbe2);
          z.E(info.fx + ox, oy - 3.2, 1.0, 2.6, o.farbe2 || r.farbe2);
        }
      } else if (o.art === 'rund') {
        z.E(info.fx - ox, oy - 0.5, 2.4, 2.4, of);
        z.E(info.fx + ox, oy - 0.5, 2.4, 2.4, of);
        if (!umriss) {
          z.E(info.fx - ox, oy - 0.4, 1.2, 1.2, o.farbe2 || r.farbe2);
          z.E(info.fx + ox, oy - 0.4, 1.2, 1.2, o.farbe2 || r.farbe2);
        }
      } else if (o.art === 'feder') {
        var fdf = o.farbe || r.farbe3 || r.farbe;
        z.L(info.fx - 1.5, info.oben + 1.5, info.fx - 4.6, info.oben - 3.6, 1.0, fdf);
        z.L(info.fx + 1.5, info.oben + 1.5, info.fx + 4.6, info.oben - 3.6, 1.0, fdf);
        z.E(info.fx - 5.0, info.oben - 4.2, 1.6, 2.0, fdf);
        z.E(info.fx + 5.0, info.oben - 4.2, 1.6, 2.0, fdf);
      }
    }

    // Hörner
    if (r.hoerner) {
      var h = r.hoerner, hf = h.farbe || r.farbe3 || '#ffe08a';
      var hy = info.oben + 2.6, sx;
      if (h.art === 'flammen') {
        var hh = h.groesse || 7.5;
        z.P([[info.fx - 2.6, hy], [info.fx - 2.0, hy - hh * 0.45], [info.fx - 0.4, hy - hh * 0.72], [info.fx + 0.8, hy - hh], [info.fx + 1.9, hy - hh * 0.45], [info.fx + 2.8, hy]], hf);
        z.P([[info.fx - 6.2, hy - 0.5], [info.fx - 5.8, hy - hh * 0.42], [info.fx - 4.4, hy - hh * 0.62], [info.fx - 3.2, hy - 0.5]], hf);
        z.P([[info.fx + 3.4, hy - 0.5], [info.fx + 4.0, hy - hh * 0.35], [info.fx + 5.4, hy - hh * 0.55], [info.fx + 6.4, hy - 0.5]], hf);
      } else if (h.art === 'hoerner') {
        for (sx = -1; sx <= 1; sx += 2) z.P([[info.fx + sx * 2.0 - 1.6, hy], [info.fx + sx * 2.0 + 1.6, hy], [info.fx + sx * 6.5, hy - 6.2]], hf);
      } else if (h.art === 'einhorn') {
        z.P([[info.fx - 1.7, hy], [info.fx + 1.7, hy], [info.fx + 0.3, hy - 7.5]], hf);
      } else if (h.art === 'geweih') {
        var gx = info.fx, gy = info.oben + 1.6;
        for (sx = -1; sx <= 1; sx += 2) {
          z.L(gx + sx * 1.4, gy, gx + sx * 4.2, gy - 5.2, 1.2, hf);
          z.L(gx + sx * 2.8, gy - 2.6, gx + sx * 6.0, gy - 3.8, 1.1, hf);
          z.L(gx + sx * 3.8, gy - 4.4, gx + sx * 2.6, gy - 7.2, 1.1, hf);
        }
      } else if (h.art === 'antennen') {
        for (sx = -1; sx <= 1; sx += 2) {
          z.L(info.fx + sx * 1.5, info.oben + 1.8, info.fx + sx * 4.6, info.oben - 3.6, 1.0, hf);
          z.E(info.fx + sx * 4.9, info.oben - 4.3, 1.7, 1.7, hf);
        }
      } else if (h.art === 'kristalle') {
        var kx2 = info.fx, ky2 = info.oben + 2.6;
        z.P([[kx2, ky2 - 7.5], [kx2 + 2.2, ky2 - 3.2], [kx2, ky2], [kx2 - 2.2, ky2 - 3.2]], hf);
        z.P([[kx2 - 4.2, ky2 - 0.5], [kx2 - 3.0, ky2 - 4.0], [kx2 - 1.6, ky2 - 1.6], [kx2 - 2.6, ky2 + 0.6]], hf);
        z.P([[kx2 + 4.2, ky2 - 0.5], [kx2 + 3.0, ky2 - 4.0], [kx2 + 1.6, ky2 - 1.6], [kx2 + 2.6, ky2 + 0.6]], hf);
      }
    }

    // Hüte und Aufsätze
    if (r.hut) {
      var u = r.hut, uy = info.oben;
      if (u.art === 'pilz') {
        var capR = Math.max(6, info.rx * 1.15);
        z.E(info.fx, uy - 1.2, capR, 4.6, u.farbe || '#c85a3a');
        z.R(info.fx - 2.2, uy - 2.5, 4.4, 4.6, u.farbe2 || '#f0d8b0');
        z.E(info.fx, uy - 1.2, capR, 4.6, u.farbe || '#c85a3a');
        if (!umriss) {
          var spf = u.farbe2 || '#f0d8b0';
          z.E(info.fx - 3.2, uy - 2.6, 1.5, 1.2, spf);
          z.E(info.fx + 2.4, uy - 1.6, 1.7, 1.3, spf);
          z.E(info.fx + 0.2, uy - 4.0, 1.4, 1.0, spf);
        }
      } else if (u.art === 'blume') {
        var bbx = info.fx, bby = uy - 3.2, bbf = u.farbe || '#f2d24a', ww;
        for (ww = 0; ww < 6; ww++) { var aa = ww * Math.PI / 3; z.E(bbx + Math.cos(aa) * 3.2, bby + Math.sin(aa) * 3.2, 2.1, 2.1, bbf); }
        z.E(bbx, bby, 2.3, 2.3, u.farbe2 || '#e07a2a');
      } else if (u.art === 'blatt') {
        var lbx = info.fx, lby = uy - 1.5, lbf = u.farbe || '#5aa83a';
        z.L(lbx, uy + 1.5, lbx, lby - 1.5, 1.3, lbf);
        z.E(lbx - 3.0, lby - 1.0, 3.2, 1.8, lbf);
        z.E(lbx + 3.0, lby - 2.2, 3.2, 1.8, lbf);
      } else if (u.art === 'krone') {
        var kbx = info.fx, kby = uy - 1;
        z.P([[kbx - 5, kby], [kbx - 5.5, kby - 4.5], [kbx - 2.5, kby - 2.2], [kbx, kby - 5.5], [kbx + 2.5, kby - 2.2], [kbx + 5.5, kby - 4.5], [kbx + 5, kby]], u.farbe || '#f2c94c');
      }
    }
  }

  // --- Gesicht, Muster, Glanz (nur Füllung) ----------------------------------
  function zeichneGesicht(ctx, r, info) {
    var fx = info.fx, fy = info.fy + (r.augenVersatz || 0), fr = info.fr;
    var augen = r.augen || 'gross';
    var ex = fr * 0.40, ey = fy - fr * 0.08;
    var dunkel = UMRISS, weiss = '#ffffff';
    var af = r.augenFarbe || dunkel;
    var sx, sy;
    ctx.save();
    if (r.gesicht === 'froxy') {
      var kf = info.kopfR || 5.8;
      var fex = kf * 0.58, fey = info.fy - kf * 0.42;
      ctx.fillStyle = '#231a2e';
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.beginPath();
        ctx.ellipse(info.fx + sx * fex + 0.3, fey + 0.2, kf * 0.16, kf * 0.30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.beginPath(); ctx.arc(info.fx + sx * fex - 0.5, fey - 0.6, Math.max(0.5, kf * 0.09), 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#231a2e'; ctx.lineWidth = Math.max(1, kf * 0.14); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(info.fx - kf * 0.44, info.fy + kf * 0.66);
      ctx.quadraticCurveTo(info.fx, info.fy + kf * 0.86, info.fx + kf * 0.44, info.fy + kf * 0.66);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (r.gesicht === 'bauz') {
      var brx = info.kopfR || info.rx;
      var bry = info.ry;
      ctx.fillStyle = '#2a2030';
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.beginPath();
        ctx.ellipse(info.fx + sx * brx * 0.36, info.fy - bry * 0.06, brx * 0.19, bry * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.beginPath(); ctx.arc(info.fx + sx * brx * 0.36 - brx * 0.06, info.fy - bry * 0.14, Math.max(0.5, brx * 0.065), 0, Math.PI * 2); ctx.fill();
      }
      // Schnabel
      ctx.fillStyle = '#e8953a';
      ctx.beginPath();
      ctx.moveTo(info.fx - brx * 0.22, info.fy + bry * 0.08);
      ctx.lineTo(info.fx + brx * 0.22, info.fy + bry * 0.08);
      ctx.lineTo(info.fx, info.fy + bry * 0.38);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c9752a';
      ctx.beginPath();
      ctx.moveTo(info.fx - brx * 0.12, info.fy + bry * 0.14);
      ctx.lineTo(info.fx + brx * 0.12, info.fy + bry * 0.14);
      ctx.lineTo(info.fx, info.fy + bry * 0.27);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }
    if (augen === 'geschlossen') {
      ctx.strokeStyle = af; ctx.lineWidth = Math.max(1, fr * 0.18); ctx.lineCap = 'round';
      for (sx = -1; sx <= 1; sx += 2) { ctx.beginPath(); ctx.arc(fx + sx * ex, ey + fr * 0.15, fr * 0.26, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    } else if (augen === 'knopf') {
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.fillStyle = af; ctx.beginPath(); ctx.ellipse(fx + sx * ex, ey, Math.max(1.0, fr * 0.18), Math.max(1.1, fr * 0.2), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = weiss; ctx.beginPath(); ctx.arc(fx + sx * ex - 0.5, ey - 0.6, Math.max(0.35, fr * 0.06), 0, Math.PI * 2); ctx.fill();
      }
    } else if (augen === 'gluehend') {
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.fillStyle = af; ctx.beginPath(); ctx.ellipse(fx + sx * ex, ey, fr * 0.28, fr * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(fx + sx * ex - 0.5, ey - 0.7, fr * 0.09, 0, Math.PI * 2); ctx.fill();
      }
    } else if (augen === 'vier') {
      for (sx = -1; sx <= 1; sx += 2) {
        for (sy = -1; sy <= 1; sy += 2) {
          ctx.fillStyle = weiss; ctx.beginPath(); ctx.ellipse(fx + sx * ex * 0.9, fy + sy * fr * 0.28, fr * 0.24, fr * 0.26, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = af; ctx.beginPath(); ctx.arc(fx + sx * ex * 0.9 + 0.2, fy + sy * fr * 0.28 + 0.2, fr * 0.11, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else {
      var erx = augen === 'klein' ? fr * 0.20 : fr * 0.30;
      var ery = augen === 'klein' ? fr * 0.24 : fr * 0.36;
      for (sx = -1; sx <= 1; sx += 2) {
        ctx.fillStyle = weiss; ctx.beginPath(); ctx.ellipse(fx + sx * ex, ey, erx, ery, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = af;
        if (augen === 'schlitz') ctx.beginPath(), ctx.ellipse(fx + sx * ex + 0.2, ey + 0.2, erx * 0.38, ery * 0.8, 0, 0, Math.PI * 2);
        else ctx.beginPath(), ctx.ellipse(fx + sx * ex + 0.35, ey + 0.35, erx * 0.55, ery * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = weiss; ctx.beginPath(); ctx.arc(fx + sx * ex - 0.4, ey - 0.6, Math.max(0.4, erx * 0.28), 0, Math.PI * 2); ctx.fill();
      }
    }
    // Mund
    var mund = r.mund || 'laecheln';
    if (mund === 'laecheln') {
      ctx.strokeStyle = dunkel; ctx.lineWidth = Math.max(1, fr * 0.16); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(fx, fy + fr * 0.38, fr * 0.28, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
    } else if (mund === 'zahn') {
      ctx.strokeStyle = dunkel; ctx.lineWidth = Math.max(1, fr * 0.14); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx - fr * 0.28, fy + fr * 0.5); ctx.lineTo(fx + fr * 0.28, fy + fr * 0.5); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(fx + fr * 0.05, fy + fr * 0.48); ctx.lineTo(fx + fr * 0.22, fy + fr * 0.48); ctx.lineTo(fx + fr * 0.14, fy + fr * 0.8); ctx.closePath(); ctx.fill();
    }
    // Funkeln (nur wenn gewünscht)
    if ((r.extra || []).indexOf('glanz') >= 0) {
      var fu = [[info.cx - info.rx - 3.5, info.cy - 4], [info.cx + info.rx + 3.5, info.cy - 6], [info.cx + info.rx - 3, info.oben - 4.5]];
      var i, p;
      ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 1.0; ctx.lineCap = 'round';
      for (i = 0; i < fu.length; i++) {
        p = fu[i];
        ctx.beginPath(); ctx.moveTo(p[0] - 1.8, p[1]); ctx.lineTo(p[0] + 1.8, p[1]); ctx.moveTo(p[0], p[1] - 1.8); ctx.lineTo(p[0], p[1] + 1.8); ctx.stroke();
      }
      ctx.fillStyle = '#fff6c8';
      ctx.fillRect(fu[0][0] - 4.5, fu[0][1] + 4, 1.2, 1.2);
      ctx.fillRect(fu[1][0] + 1.5, fu[1][1] + 4, 1.2, 1.2);
    }
    ctx.restore();
  }

  // Zeichnet ein Wesen vollständig auf einen 32x32-Kontext.
  function zeichneGrund(ctx, r) {
    var form = FORMEN[r.form] || formBlob;
    var info = {};
    form(LEER, r, info);                       // Geometrie bestimmen
    var zu = werkzeug(ctx, true);              // 1. Umriss
    zeichneHinten(zu, r, info);
    form(zu, r, info);
    zeichneVorn(zu, r, info);
    var zf = werkzeug(ctx, false);             // 2. Füllung
    zeichneHinten(zf, r, info);
    form(zf, r, info);
    zeichneVorn(zf, r, info);
    zeichneGesicht(ctx, r, info);              // 3. Gesicht und Glanz
  }

  // --- Caches und öffentliche Schnittstelle ---------------------------------
  var grundCache = {}, bildCache = {}, kopfCache = {};

  function holeWesen(id) {
    var w = AL.WESEN_VON_ID[id];
    if (!w) throw new Error('Unbekanntes Wesen: ' + id);
    return w;
  }

  function grundBild(id) {
    if (!grundCache[id]) {
      var c = neuCanvas(32, 32);
      zeichneGrund(c.getContext('2d'), holeWesen(id).rezept);
      grundCache[id] = c;
    }
    return grundCache[id];
  }

  function neuesBild(id, zustand, frame) {
    var g = grundBild(id);
    var c = neuCanvas(64, 64), x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    if (zustand === 'ruhe') {
      if (frame === 1) {
        // Atmen: minimal größer, Füße bleiben am Boden
        x.save(); x.translate(32, 62); x.scale(1.012, 1.05); x.drawImage(g, -32, -62, 64, 64); x.restore();
      } else {
        x.drawImage(g, 0, 0, 64, 64);
      }
    } else if (zustand === 'angriff') {
      // Angriff: nach vorn geneigt, mit Schwungstrichen
      x.save(); x.translate(38, 62); x.rotate(-0.10); x.scale(1.05, 0.97); x.drawImage(g, -32, -62, 64, 64); x.restore();
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 2; x.lineCap = 'round';
      x.beginPath(); x.moveTo(2, 22); x.lineTo(10, 22); x.moveTo(0, 30); x.lineTo(6, 30); x.stroke();
    } else {
      // Treffer: zurückgelehnt mit rötlichem Schimmer und Trefferlinien
      x.save(); x.translate(24, 62); x.rotate(0.13); x.scale(0.95, 0.93); x.drawImage(g, -32, -62, 64, 64); x.restore();
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(255,140,120,0.38)'; x.fillRect(0, 0, 64, 64);
      x.globalCompositeOperation = 'source-over';
      x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 2; x.lineCap = 'round';
      x.beginPath(); x.moveTo(50, 12); x.lineTo(58, 6); x.moveTo(54, 18); x.lineTo(61, 15); x.stroke();
    }
    return c;
  }

  // AL.wesenBild(id, zustand, frame) -> 64x64-Canvas
  AL.wesenBild = function (id, zustand, frame) {
    zustand = zustand || 'ruhe';
    if (zustand !== 'ruhe' && zustand !== 'angriff' && zustand !== 'treffer') zustand = 'ruhe';
    frame = frame ? 1 : 0;
    var schluessel = id + '|' + zustand + '|' + frame;
    if (!bildCache[schluessel]) bildCache[schluessel] = neuesBild(id, zustand, frame);
    return bildCache[schluessel];
  };

  // AL.wesenKopf(id) -> 32x32-Canvas (Porträt für Menüs und Verzeichnis)
  AL.wesenKopf = function (id) {
    if (!kopfCache[id]) {
      var c = neuCanvas(32, 32), x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(grundBild(id), 0, 0);
      kopfCache[id] = c;
    }
    return kopfCache[id];
  };

  // Für Prüfzwecke: zeichnet das 32x32-Grundbild in einen übergebenen Kontext.
  AL.wesenZeichneGrund = function (ctx, id) {
    zeichneGrund(ctx, holeWesen(id).rezept);
  };
})();
