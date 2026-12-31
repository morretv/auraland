// erweiterung.js – Optionale Nebenkampagne „Der Klang der vier Tafeln“ für Auraland
// Wird nach karten.js und geschichte.js geladen. Ergänzt Karten, Personen und Skripte,
// ohne vorhandene IDs, Warps oder Skripte zu überschreiben. Alles auf Deutsch.
(function () {
  'use strict';
  var AL = window.AL;
  if (!AL || !AL.KARTEN || !AL.SKRIPTE) return;

  /* =====================================================================
     Kartensprache: kleine Bausteine für neue, sichere Karten
     ===================================================================== */
  var WALK = '.,wSspAmdEB+1235><^v';
  function neu(w, h, fuell, rand) {
    var g = [];
    for (var y = 0; y < h; y++) {
      var r = [];
      for (var x = 0; x < w; x++) r.push((x === 0 || y === 0 || x === w - 1 || y === h - 1) ? rand : fuell);
      g.push(r);
    }
    return g;
  }
  function setz(g, x, y, c) { if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c; }
  function flaeche(g, x0, y0, w, h, c) {
    for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) setz(g, x, y, c);
  }
  function pfad(g, punkte, c) {
    for (var i = 0; i + 1 < punkte.length; i++) {
      var a = punkte[i], b = punkte[i + 1];
      var dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
      var x = a[0], y = a[1], schutz = 0;
      while ((x !== b[0] || y !== b[1]) && schutz++ < 500) { setz(g, x, y, c || 'w'); x += dx; y += dy; }
      setz(g, b[0], b[1], c || 'w');
    }
  }
  function streue(g, saat, art, anzahl, gross) {
    var r = AL.rng(saat), h = g.length, w = g[0].length, i;
    for (i = 0; i < anzahl; i++) {
      var x = 2 + Math.floor(r() * (w - 5)), y = 2 + Math.floor(r() * (h - 5));
      var n = gross ? 2 : 1;
      for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) setz(g, x + xx, y + yy, art);
    }
  }
  // Alles, was nicht vom Ankunftspunkt erreichbar ist, wird zur Randkachel (blockiert).
  function bereinige(g, sx, sy, ersatz) {
    var h = g.length, w = g[0].length, seen = [], q = [[sx, sy]];
    for (var y = 0; y < h; y++) { seen.push([]); for (var x = 0; x < w; x++) seen[y].push(false); }
    seen[sy][sx] = true;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      var p = q.shift();
      for (var k = 0; k < 4; k++) {
        var nx = p[0] + dirs[k][0], ny = p[1] + dirs[k][1];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[ny][nx]) continue;
        if (WALK.indexOf(g[ny][nx]) < 0) continue;
        seen[ny][nx] = true; q.push([nx, ny]);
      }
    }
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      if (!seen[yy][xx] && WALK.indexOf(g[yy][xx]) >= 0) g[yy][xx] = ersatz;
    }
  }
  function zeilen(g) { return g.map(function (r) { return r.join(''); }); }
  function npc(x, y, figur, name, skript, blick) {
    return { x: x, y: y, figur: figur, blick: blick || 'down', name: name, skript: skript };
  }
  function ding(x, y, name, anzahl) { return { x: x, y: y, name: name, anzahl: anzahl || 1 }; }
  function trigger(x, y, skript) { return { x: x, y: y, skript: skript, einmal: true }; }

  /* =====================================================================
     Neue Karten
     ===================================================================== */
  var NEUE = {};

  // 1) Kristallmarkt – Marktplatz mit Klangfest, verbunden mit Lindenfurt
  (function () {
    var g = neu(46, 28, '.', 'T');
    streue(g, 1101, 'T', 16, true);
    flaeche(g, 3, 19, 9, 6, ',');
    flaeche(g, 36, 19, 8, 6, ',');
    flaeche(g, 3, 12, 3, 4, 'T');
    flaeche(g, 41, 12, 3, 4, 'T');
    // See mit Brunnensteg
    flaeche(g, 39, 2, 4, 3, '~');
    flaeche(g, 12, 10, 24, 11, 'p');
    flaeche(g, 14, 14, 20, 2, 'p');
    // linkes Haus
    flaeche(g, 6, 5, 7, 2, 'R'); flaeche(g, 7, 7, 5, 3, 'H'); setz(g, 9, 9, 'D'); setz(g, 8, 7, 'h'); setz(g, 10, 7, 'h');
    // rechtes Haus
    flaeche(g, 33, 5, 7, 2, 'R'); flaeche(g, 34, 7, 5, 3, 'H'); setz(g, 36, 9, 'D'); setz(g, 35, 7, 'h'); setz(g, 37, 7, 'h');
    // Wege
    pfad(g, [[24, 0], [24, 10]]);
    pfad(g, [[5, 16], [12, 16]]);
    pfad(g, [[35, 16], [42, 16]]);
    pfad(g, [[24, 20], [24, 25], [20, 25]]);
    setz(g, 23, 12, 'L'); setz(g, 31, 12, 'L'); setz(g, 23, 18, 'L'); setz(g, 31, 18, 'L');
    setz(g, 27, 13, 'K'); setz(g, 20, 16, '+');
    setz(g, 15, 10, 'L'); setz(g, 34, 10, 'L');
    bereinige(g, 24, 2, 'T');
    NEUE.kristallmarkt = {
      name: 'Kristallmarkt', biome: 'wiese', musik: 'dorf', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 24, y: 0, zu: 'lindenfurt', tx: 24, ty: 0, blick: 'down' }],
      npcs: [
        npc(21, 15, 'haendler', 'Marktmeisterin Mara', 'nb_mara'),
        npc(28, 13, 'dorf_m', 'Bote Kian', 'nb_kian'),
        npc(17, 17, 'kind', 'Lina', 'nb_markt_kind'),
        npc(33, 12, 'haendler', 'Händler', 'laden'),
        npc(25, 18, 'wache', 'Revanche-Tafel', 'nb_revanche'),
        npc(12, 12, 'dorf_f', 'Blumenfrau Rosa', 'nb_markt_rosa')
      ],
      trigger: [trigger(24, 4, 'nb_markt_ankunft')],
      gegenstaende: [ding(42, 22, 'Fangkristall', 3), ding(6, 22, 'Heiltrank', 2)],
      begegnung: [], begegnungsRate: 0, kacheln: [',']
    };
  })();

  // 2) Sternenwald – verwunschener Wald, verbunden mit Sonnenwacht
  (function () {
    var g = neu(50, 32, '.', 'T');
    streue(g, 2202, 'T', 42, true);
    flaeche(g, 35, 5, 9, 5, '~'); flaeche(g, 37, 13, 7, 5, ',');
    flaeche(g, 7, 19, 15, 7, ',');
    flaeche(g, 26, 22, 14, 6, ',');
    flaeche(g, 41, 11, 6, 10, ',');
    flaeche(g, 3, 6, 8, 6, ',');
    pfad(g, [[4, 31], [4, 29], [6, 29], [14, 29], [14, 21], [24, 21], [24, 11], [36, 11], [36, 6], [43, 6]]);
    setz(g, 44, 5, 'K'); setz(g, 10, 29, 'L'); setz(g, 24, 22, 'L');
    flaeche(g, 40, 2, 4, 2, 'T');
    bereinige(g, 6, 29, 'T');
    NEUE.sternenwald = {
      name: 'Sternenwald', biome: 'wald', musik: 'wald', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 4, y: 31, zu: 'sonnenwacht', tx: 35, ty: 0, blick: 'down' }],
      npcs: [
        npc(44, 6, 'alva', 'Sternenforscher Elio', 'nb_sternen_elio'),
        npc(13, 28, 'trainer_f', 'Waldläuferin Lina', 'nb_sternen_t1', 'up'),
        npc(23, 20, 'trainer_m', 'Pilzsammler Pepe', 'nb_sternen_t2', 'right'),
        npc(35, 10, 'trainer_f', 'Kräuterhexe Hedi', 'nb_sternen_t3', 'left'),
        npc(37, 11, 'mika', 'Mika', 'nb_mika1', 'left')
      ],
      trigger: [trigger(7, 29, 'nb_sternen_ankunft')],
      gegenstaende: [ding(46, 28, 'Heiltrank', 2), ding(7, 8, 'Statuskraut', 2), ding(28, 4, 'Fangkristall', 2)],
      begegnung: [[10, 8, 10, 10], [12, 8, 11, 10], [14, 9, 12, 10], [15, 9, 12, 10], [17, 8, 11, 8], [28, 9, 11, 8], [38, 10, 12, 4], [39, 11, 13, 3], [25, 9, 11, 6], [62, 10, 12, 4], [61, 10, 12, 3], [151, 10, 12, 3]],
      begegnungsRate: 0.12, kacheln: [',']
    };
  })();

  // 3) Spiegelsee – großer See mit Insel, verbunden mit Windau
  (function () {
    var g = neu(50, 32, '.', 'T');
    streue(g, 3303, 'T', 30, true);
    flaeche(g, 6, 10, 13, 7, ',');
    flaeche(g, 4, 19, 14, 9, ',');
    flaeche(g, 43, 10, 5, 16, ',');
    flaeche(g, 22, 8, 20, 17, '~');
    flaeche(g, 28, 14, 8, 6, '.');
    flaeche(g, 29, 16, 5, 3, ',');
    flaeche(g, 21, 16, 7, 2, 'B');
    flaeche(g, 36, 16, 7, 2, 'B');
    pfad(g, [[4, 31], [4, 29], [6, 29], [10, 29], [10, 18], [21, 18], [21, 16]]);
    pfad(g, [[28, 16], [35, 16]]);
    pfad(g, [[43, 16], [44, 16], [44, 8], [47, 8]]);
    setz(g, 10, 18, 'L'); setz(g, 43, 16, 'L'); setz(g, 30, 15, 'K');
    bereinige(g, 6, 29, 'T');
    NEUE.spiegelsee = {
      name: 'Spiegelsee', biome: 'meer', musik: 'meer', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 4, y: 31, zu: 'windau', tx: 36, ty: 0, blick: 'down' }],
      npcs: [
        npc(33, 15, 'dorf_f', 'Spiegelhüterin Nora', 'nb_spiegel_nora'),
        npc(14, 24, 'trainer_f', 'Spiegelmalerin Nel', 'nb_spiegel_t1', 'right'),
        npc(46, 20, 'trainer_m', 'Wellenrufer Taro', 'nb_spiegel_t2', 'left'),
        npc(12, 12, 'trainer_f', 'Uferläuferin Sila', 'nb_spiegel_t3', 'right')
      ],
      trigger: [trigger(7, 29, 'nb_spiegel_ankunft')],
      gegenstaende: [ding(31, 14, 'Guter Trank', 1), ding(47, 6, 'Fangkristall', 3), ding(6, 10, 'Heiltrank', 2)],
      begegnung: [[19, 14, 17, 10], [45, 14, 17, 10], [46, 15, 18, 10], [20, 16, 19, 8], [17, 14, 17, 8], [23, 15, 18, 6], [32, 15, 18, 6], [1, 15, 17, 4], [2, 15, 17, 4], [3, 15, 17, 4], [80, 16, 19, 4], [63, 16, 19, 4], [81, 16, 19, 3]],
      begegnungsRate: 0.12, kacheln: [',']
    };
  })();

  // 4) Vergessene Küste – sandige Bucht mit Lagune, verbunden mit Möwenhafen
  (function () {
    var g = neu(54, 34, 's', '~');
    streue(g, 4404, 'T', 26, true);
    streue(g, 4405, 'F', 18, true);
    flaeche(g, 18, 13, 11, 7, '~');
    flaeche(g, 39, 20, 9, 6, '~');
    flaeche(g, 6, 20, 10, 9, ',');
    flaeche(g, 24, 4, 13, 6, ',');
    flaeche(g, 43, 10, 8, 8, ',');
    flaeche(g, 24, 25, 12, 5, ',');
    pfad(g, [[4, 33], [4, 31], [12, 31], [12, 24], [12, 11], [30, 11], [36, 11], [36, 8], [47, 8]]);
    pfad(g, [[20, 29], [28, 29]]);
    setz(g, 48, 6, 'K'); setz(g, 12, 28, 'L'); setz(g, 30, 11, 'L'); setz(g, 44, 8, 'L');
    bereinige(g, 6, 31, '~');
    NEUE.vergessene_kueeste = {
      name: 'Vergessene Küste', biome: 'meer', musik: 'meer', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 4, y: 33, zu: 'moewenhafen', tx: 30, ty: 0, blick: 'down' }],
      npcs: [
        npc(48, 8, 'wache', 'Kapitänin Runa', 'nb_kueeste_runa'),
        npc(11, 27, 'trainer_f', 'Matrosin Tilla', 'nb_kueeste_t1', 'right'),
        npc(29, 10, 'trainer_m', 'Fischerjunge Enno', 'nb_kueeste_t2', 'down'),
        npc(37, 22, 'trainer_f', 'Strandläuferin Maike', 'nb_kueeste_t3', 'right'),
        npc(46, 26, 'mika', 'Mika', 'nb_mika2', 'left')
      ],
      trigger: [trigger(7, 31, 'nb_kueeste_ankunft')],
      gegenstaende: [ding(50, 30, 'Guter Trank', 1), ding(8, 6, 'Fangkristall', 3), ding(22, 29, 'Heiltrank', 2), ding(50, 14, 'Belebung', 1)],
      begegnung: [[19, 20, 24, 10], [20, 22, 26, 8], [45, 20, 24, 8], [46, 20, 24, 8], [47, 21, 26, 8], [74, 22, 26, 6], [66, 21, 25, 6], [23, 22, 26, 6], [33, 21, 25, 5], [17, 20, 24, 5], [6, 23, 26, 3], [82, 22, 26, 3], [231, 21, 25, 4]],
      begegnungsRate: 0.12, kacheln: [',']
    };
  })();

  // 5) Uhrental – felsige Schlucht mit alten Uhrtürmen, verbunden mit Steinfurt
  (function () {
    var g = neu(54, 36, '.', 'F');
    streue(g, 5505, 'F', 40, true);
    streue(g, 5506, 'T', 16, true);
    flaeche(g, 6, 20, 8, 10, ',');
    flaeche(g, 19, 25, 9, 6, ',');
    flaeche(g, 28, 14, 11, 6, ',');
    flaeche(g, 42, 14, 8, 10, ',');
    flaeche(g, 28, 4, 10, 6, ',');
    flaeche(g, 30, 25, 7, 4, '~');
    pfad(g, [[4, 35], [4, 33], [16, 33], [16, 22], [26, 22], [26, 12], [40, 12], [40, 6], [48, 6]]);
    pfad(g, [[46, 6], [46, 10]]);
    // Uhrturm aus Turm-Kacheln
    flaeche(g, 44, 22, 5, 2, 'U'); flaeche(g, 44, 24, 5, 3, 'C'); setz(g, 46, 26, 'J'); setz(g, 44, 24, 'C');
    setz(g, 49, 4, 'K'); setz(g, 16, 27, 'L'); setz(g, 26, 16, 'L'); setz(g, 42, 12, 'L');
    bereinige(g, 6, 33, 'F');
    NEUE.uhrental = {
      name: 'Uhrental', biome: 'fels', musik: 'fels', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 4, y: 35, zu: 'steinfurt', tx: 36, ty: 0, blick: 'down' }],
      npcs: [
        npc(47, 7, 'aelter', 'Uhrmacher Balduin', 'nb_uhrental_balduin'),
        npc(15, 26, 'trainer_m', 'Glockenläufer Konrad', 'nb_uhrental_t1', 'right'),
        npc(30, 21, 'trainer_f', 'Steinuhren-Frau Gerda', 'nb_uhrental_t2', 'down'),
        npc(43, 11, 'trainer_m', 'Zeitwächter Emil', 'nb_uhrental_t3', 'left')
      ],
      trigger: [trigger(7, 33, 'nb_uhrental_ankunft')],
      gegenstaende: [ding(50, 32, 'Guter Trank', 1), ding(8, 8, 'Fangkristall', 3), ding(34, 6, 'Belebung', 1), ding(20, 14, 'Heiltrank', 2), ding(48, 28, 'Statuskraut', 2)],
      begegnung: [[29, 30, 34, 10], [30, 31, 35, 8], [31, 32, 36, 8], [26, 31, 35, 6], [22, 31, 36, 5], [34, 32, 36, 5], [33, 30, 35, 6], [11, 32, 36, 4], [18, 30, 35, 4], [50, 31, 36, 4], [51, 31, 35, 5], [68, 32, 36, 4], [69, 32, 36, 5], [86, 33, 36, 4], [87, 33, 36, 3], [183, 34, 36, 2]],
      begegnungsRate: 0.12, kacheln: [',']
    };
  })();

  // 6) Wolkenkloster – Kloster über den Wolken, verbunden mit Himmelsstadt
  (function () {
    var g = neu(54, 36, '.', 'F');
    streue(g, 6606, 'F', 26, true);
    streue(g, 6607, 'T', 14, false);
    flaeche(g, 8, 22, 13, 9, ',');
    flaeche(g, 34, 21, 13, 10, ',');
    flaeche(g, 9, 8, 8, 7, '~');
    flaeche(g, 38, 3, 9, 5, '~');
    // Klostergebäude links und rechts
    flaeche(g, 15, 7, 6, 2, 'U'); flaeche(g, 15, 9, 6, 4, 'C'); setz(g, 17, 13, 'J');
    flaeche(g, 37, 7, 6, 2, 'U'); flaeche(g, 37, 9, 6, 4, 'C'); setz(g, 39, 13, 'J');
    flaeche(g, 21, 9, 15, 9, 'p');
    rechteckWeg(g);
    function rechteckWeg(gg) {
      var x, y;
      for (y = 18; y <= 34; y++) for (x = 25; x <= 27; x++) setz(gg, x, y, 'w');
      setz(gg, 25, 35, 'w');
      for (y = 14; y <= 20; y++) { setz(gg, 22 + 5, y, 'w'); }
      for (x = 22; x <= 36; x++) { setz(gg, x, 17, 'p'); }
    }
    setz(g, 28, 13, '+'); setz(g, 27, 11, 'K'); setz(g, 23, 11, 'L'); setz(g, 33, 15, 'L'); setz(g, 27, 23, 'L'); setz(g, 27, 30, 'L');
    bereinige(g, 27, 33, 'F');
    NEUE.wolkenkloster = {
      name: 'Wolkenkloster', biome: 'himmel', musik: 'himmel', mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 25, y: 35, zu: 'himmelsstadt', tx: 40, ty: 0, blick: 'down' }],
      npcs: [
        npc(29, 10, 'dorf_f', 'Schwester Alina', 'nb_wolken_alina'),
        npc(32, 12, 'alva', 'Klangmeisterin Selma', 'nb_wolken_selma'),
        npc(23, 12, 'haendler', 'Händler', 'laden'),
        npc(18, 27, 'trainer_f', 'Novizin Freya', 'nb_wolken_t1', 'right'),
        npc(35, 26, 'trainer_m', 'Bruder Mattis', 'nb_wolken_t2', 'left'),
        npc(43, 16, 'trainer_f', 'Glockenhüterin Sonja', 'nb_wolken_t3', 'left'),
        npc(24, 21, 'mika', 'Mika', 'nb_mika3', 'right')
      ],
      trigger: [trigger(26, 29, 'nb_wolken_ankunft')],
      gegenstaende: [ding(8, 32, 'Guter Trank', 2), ding(48, 32, 'Fangkristall', 5), ding(48, 31, 'Belebung', 1), ding(10, 6, 'Heiltrank', 2)],
      begegnung: [[35, 40, 45, 10], [36, 41, 46, 8], [37, 41, 46, 8], [38, 40, 45, 8], [39, 41, 46, 8], [13, 40, 45, 6], [34, 42, 46, 6], [33, 41, 46, 5], [5, 44, 47, 3], [7, 44, 47, 3], [9, 44, 47, 3], [54, 41, 45, 5], [55, 42, 46, 4], [72, 42, 46, 4], [73, 42, 46, 4], [90, 43, 47, 4], [91, 43, 47, 4], [92, 43, 47, 4], [116, 42, 46, 3], [388, 44, 47, 2]],
      begegnungsRate: 0.12, kacheln: [',']
    };
  })();

  /* =====================================================================
     Tore in den Städten öffnen (nur eine Randkachel, alte Wege bleiben)
     ===================================================================== */
  function oeffneTor(stadt, x, ziel, tx, ty) {
    var m = AL.KARTEN[stadt];
    if (!m) return;
    var z = m.zeilen[0];
    m.zeilen[0] = z.slice(0, x) + 'w' + z.slice(x + 1);
    if (!m.warps) m.warps = [];
    m.warps.push({ x: x, y: 0, zu: ziel, tx: tx, ty: ty, blick: 'down' });
  }
  Object.keys(NEUE).forEach(function (id) { AL.KARTEN[id] = NEUE[id]; });
  oeffneTor('lindenfurt', 24, 'kristallmarkt', 24, 2);
  oeffneTor('sonnenwacht', 35, 'sternenwald', 6, 29);
  oeffneTor('windau', 36, 'spiegelsee', 6, 29);
  oeffneTor('moewenhafen', 30, 'vergessene_kueeste', 6, 31);
  oeffneTor('steinfurt', 36, 'uhrental', 6, 33);
  oeffneTor('himmelsstadt', 40, 'wolkenkloster', 27, 33);

  /* Neue Stimmen für die Nebenkampagne */
  Object.assign(AL.PERSONEN, {
    mara:        { name: 'Marktmeisterin Mara', farbe: '#ffd166' },
    kian:        { name: 'Bote Kian', farbe: '#8fd3e8' },
    lina:        { name: 'Lina', farbe: '#ffb38a' },
    rosa:        { name: 'Blumenfrau Rosa', farbe: '#f2a8c8' },
    elio:        { name: 'Sternenforscher Elio', farbe: '#c8b8f0' },
    wald_lina:   { name: 'Waldläuferin Lina', farbe: '#9fd88a' },
    pepe:        { name: 'Pilzsammler Pepe', farbe: '#d8c08a' },
    hedi:        { name: 'Kräuterhexe Hedi', farbe: '#a8e0a0' },
    nora:        { name: 'Spiegelhüterin Nora', farbe: '#9fe0e8' },
    nel:         { name: 'Spiegelmalerin Nel', farbe: '#b8c8f0' },
    taro:        { name: 'Wellenrufer Taro', farbe: '#7fc8e8' },
    sila:        { name: 'Uferläuferin Sila', farbe: '#b8e8c8' },
    runa:        { name: 'Kapitänin Runa', farbe: '#8fb8e8' },
    tilla:       { name: 'Matrosin Tilla', farbe: '#9fd8d8' },
    enno:        { name: 'Fischerjunge Enno', farbe: '#a8d0e8' },
    maike:       { name: 'Strandläuferin Maike', farbe: '#f0c8a0' },
    balduin:     { name: 'Uhrmacher Balduin', farbe: '#e8c878' },
    konrad:      { name: 'Glockenläufer Konrad', farbe: '#d8b878' },
    gerda:       { name: 'Steinuhren-Frau Gerda', farbe: '#c8b8a0' },
    emil:        { name: 'Zeitwächter Emil', farbe: '#e0c8a8' },
    alina:       { name: 'Schwester Alina', farbe: '#d8e8ff' },
    selma:       { name: 'Klangmeisterin Selma', farbe: '#ffe6a8' },
    freya:       { name: 'Novizin Freya', farbe: '#c8e0ff' },
    mattis:      { name: 'Bruder Mattis', farbe: '#b8d8f0' },
    sonja:       { name: 'Glockenhüterin Sonja', farbe: '#f0d8b0' }
  });

  /* =====================================================================
     Skripte der Nebenkampagne „Der Klang der vier Tafeln“
     ===================================================================== */
  var SK = AL.SKRIPTE;
  function S(w, t) { return { sprich: w, text: t }; }
  function D(t) { return { denken: t }; }
  function T(t) { return { text: t }; }
  function F(n) { return { flagge: n }; }
  function FA(n) { return { flaggeAus: n }; }
  function G(n, a) { return { geben: { gegenstand: n, anzahl: a || 1 } }; }
  function W(cond, dann, sonst) {
    var w = Object.assign({}, cond, { dann: dann });
    if (sonst) w.sonst = sonst;
    return { wenn: w };
  }
  function K(art, name, team, hinter, belohnung, musik) {
    return { kampf: { art: art, name: name, team: team, belohnung: belohnung || 300, hintergrund: hinter || 'wiese', musik: musik || 'kampf', fangbar: false } };
  }
  function M(id, lv) { return { wesen: id, lv: lv }; }
  function alle(flags) { return { alle: flags.map(function (f) { return { flagge: f }; }) }; }
  function trainerSkript(flag, person, kampfname, vor, team, hinter, geld, item, anzahl, nach, schon) {
    return [
      W(F(flag), [S(person, schon)], [
        S(person, vor),
        K('trainer', kampfname, team, hinter, geld, 'kampf'),
        F(flag), { geld: geld }, G(item, anzahl), S(person, nach)
      ])
    ];
  }

  /* ---------- Ankunftsmeldungen der neuen Gebiete ---------- */
  SK.nb_markt_ankunft = [
    T('Vor dir liegt der Kristallmarkt. Bunte Stände duften nach Beeren, heißem Kakao und frisch geschliffenen Kristallen.'),
    D('So viele Kristalle habe ich noch nie gesehen. Riolu schnuppert aufgeregt an jedem Stand.'),
    S('dorf', 'Auf dem Marktplatz steht eine Frau mit einem glänzenden Notizbuch. Sie winkt dich heran.'),
    T('Hinter den Ständen führen Tore in ferne Gebiete. Über allem liegt ein leises Summen wie von vielen Glocken.'),
    D('Ob hier wohl jemand weiß, was es mit dem Flackern der Kristalle auf sich hat?'),
    F('nb_markt_gesehen')
  ];
  SK.nb_sternen_ankunft = [
    T('Der Sternenwald empfängt dich mit kühlem Moosduft. Zwischen den Baumkronen schimmern kleine Lichtpunkte.'),
    D('Die Lichter bewegen sich wie Sternschnuppen. Bestimmt steckt hier ein Klangsplitter.'),
    S('dorf', 'Tief im Wald soll ein Sternenforscher wohnen. Der Weg führt nach Nordosten.'),
    T('Ein alter Weg aus hellem Moos führt nach Nordosten. Überall glitzern Tautropfen wie kleine Sterne.'),
    D('Ein Eichhörnchen mit einer leuchtenden Nuss huscht vorbei. Riolu möchte unbedingt hinterher.'),
    F('nb_sternen_gesehen')
  ];
  SK.nb_spiegel_ankunft = [
    T('Der Spiegelsee liegt glatt wie ein blauer Kristall. Die Insel in der Mitte spiegelt sich doppelt im Wasser.'),
    D('Wenn ich genau hinsehe, bewegen sich die Spiegelbilder einen Wimpernschlag später als wir.'),
    S('dorf', 'Auf der Insel wohnt Spiegelhüterin Nora. Die Brücken führen direkt zu ihr.'),
    T('Ein sanfter Wind trägt den Duft von Seerosen herüber. Auf der Insel bewegt sich etwas zwischen den Blumen.'),
    D('Im Wasser schwimmt ein Schatten, der wie ein großer Fisch aussieht. Als Riolu bellt, verschwindet er.'),
    F('nb_spiegel_gesehen')
  ];
  SK.nb_kueeste_ankunft = [
    T('Die Vergessene Küste ist weit und still. Nur die Wellen und ein paar Möwen erzählen, dass hier einmal Menschen lebten.'),
    D('Zwischen den Felsen glitzert etwas. Riolu zieht mich am Ärmel weiter.'),
    S('dorf', 'Bei der alten Sternwarte im Norden weht eine blaue Flagge. Dort wacht Kapitänin Runa.'),
    T('Alte Holzplanken führen durch den Sand. Jemand hat hier vor langer Zeit ein kleines Dorf gebaut.'),
    D('Eine Krabbe krabbelt seitwärts über meine Schuhe. Sie scheint sich über den Besuch zu freuen.'),
    F('nb_kueeste_gesehen')
  ];
  SK.nb_uhrental_ankunft = [
    T('Im Uhrental stehen uralte Türme, deren Ziffernblätter keinen Zeiger haben. Trotzdem hört man ein leises Ticken.'),
    D('Das Ticken kommt nicht von den Türmen. Es kommt aus meiner Tasche – der Klangsplitter antwortet!' ),
    S('dorf', 'Uhrmacher Balduin werkelt am Fuße des Tales. Er hat bestimmt eine Idee, wo der Splitter steckt.'),
    T('Die Felswände sind mit kleinen Zahnrädern verziert. Zwischen zwei Türmen hängt eine Glocke ohne Seil.'),
    D('Wenn ich genau hinhöre, tickt es hier überall – in den Steinen, im Wind und sogar in meinem Rucksack.'),
    F('nb_uhrental_gesehen')
  ];
  SK.nb_wolken_ankunft = [
    T('Das Wolkenkloster schwebt zwischen sanften Hügeln. Glocken klingen, als würden sie direkt aus den Wolken läuten.'),
    D('Hier oben fühlt sich alles leichter an. Sogar der Wind summt eine kleine Melodie.'),
    S('dorf', 'Im Innenhof treffen sich Schwester Alina und Klangmeisterin Selma. Der Weg führt gerade nach Norden.'),
    T('Weiße Wolken ziehen durch den Innenhof, als wären sie zahme Tiere. Überall duftet es nach frischem Brot.'),
    D('Riolu hüpft versuchsweise in eine kleine Wolke. Sie fühlt sich an wie warmer Schaum.'),
    F('nb_wolken_gesehen')
  ];

  /* ---------- Kristallmarkt: Mara, Kian, Lina, Rosa ---------- */
  SK.nb_mara = [
    W(F('nb_abschluss'), [
      S('mara', 'Unser Klangfest war das schönste, das der Markt je gesehen hat. Komm jederzeit wieder, Klangfreund!'),
      S('mara', 'Morgenhirsch übt schon ein neues Lied. Ich glaube, es handelt von dir und Riolu.')
    ], [
      W({ nichtFlagge: 'nb_quest' }, [
        S('mara', 'Willkommen auf dem Kristallmarkt! Ich bin Mara und sammle Klänge, die in Kristallen schlummern.'),
        S('mara', 'Vier Klangsplitter sind verschwunden: im Sternenwald, am Spiegelsee, an der Vergessenen Küste und im Uhrental.'),
        D('Vier Splitter, vier Orte. Das klingt nach einer Reise durch ganz Auraland.'),
        S('mara', 'Wer alle vier findet, kann mit ihnen und dem Klangkelch aus dem Wolkenkloster das große Klangfest ausrichten.'),
        S('mara', 'Nimm diese fünf Fangkristalle als Startgeschenk. Die Hüter der vier Orte kennen bestimmt mehr.'),
        G('Fangkristall', 5), { notiz: 'Nebenauftrag: Suche die vier Klangsplitter im Sternenwald, am Spiegelsee, an der Küste und im Uhrental.' },
        F('nb_quest'), { held: 'freude' },
        S('mara', 'Drei Prüfungen warten an jedem Ort. Besiege die drei Wächter, dann hilft dir der Hüter weiter. Viel Glück!')
      ], [
        W(F('nb_kelch'), [
          T('Mara stellt den Klangkelch auf den Marktbrunnen. Die vier Splitter summen leise im Takt.'),
          S('mara', 'Du hast alle vier Klänge und den Kelch! Jetzt steigt das Klangfest!'),
          { effekt: 'blitz' }, { held: 'freude' },
          T('Musik schwebt über den Markt. Menschen lachen, tanzen und vergessen für einen Moment jeden Streit.'),
          S('mara', 'Dafür ernenne ich dich zum Klangfreund von Auraland. Und natürlich gibt es eine Belohnung!'),
          { geld: 4000 }, G('Guter Trank', 5), G('Belebung', 2), G('Fangkristall', 10), { geben: { wesen: 39, lv: 25 } },
          F('nb_abschluss'), { notiz: 'Nebenkampagne abgeschlossen: Das Klangfest auf dem Kristallmarkt war ein voller Erfolg!' },
          S('mara', 'Morgenhirsch hat beim Fest den Takt angegeben. Es schließt sich dir an, wenn du magst.')
        ], [
          { waehle: [
            { text: 'Erzähl mir vom Sternenwald.', dann: [
              S('mara', 'Der Sternenwald ist ein uralter Ort. Die Bäume dort sollen das Flüstern der Sterne verstehen.'),
              S('mara', 'Sternenforscher Elio wiegt die Klänge mit einer magischen Waage. Nur wer drei Waldwächter besiegt, darf sie benutzen.')
            ] },
            { text: 'Erzähl mir vom Spiegelsee.', dann: [
              S('mara', 'Der Spiegelsee zeigt nicht die Vergangenheit, sondern Möglichkeiten. Nora kann darin lesen wie in einem Buch.'),
              S('mara', 'Die Brücken zur Insel sind alt, aber sicher. Die Spiegelwächter dort lieben schnelle und bunte Kämpfe.')
            ] },
            { text: 'Erzähl mir von der Küste.', dann: [
              S('mara', 'Die Vergessene Küste war einmal ein blühender Hafen. Dann zogen die Boote fort und die Menschen vergaßen sie.'),
              S('mara', 'Kapitänin Runa ist geblieben. Sie glaubt fest daran, dass die Bucht eines Tages wieder Lieder hört.')
            ] },
            { text: 'Erzähl mir vom Uhrental.', dann: [
              S('mara', 'Im Uhrental stehen die Uhren still, seit der Kristallunfall die Zeit durcheinanderbrachte. Balduin repariert sie geduldig.'),
              S('mara', 'Seine drei Zeitwächter passen auf, dass niemand die Uhren zurückdreht. Das hat schon mancher versucht!')
            ] },
            { text: 'Erzähl mir vom Wolkenkloster.', dann: [
              S('mara', 'Das Wolkenkloster ist ein Ort der Ruhe und der Musik. Die Glocken dort läuten, ohne dass sie jemand anfasst.'),
              S('mara', 'Klangmeisterin Selma hütet den Klangkelch. Sie prüft jeden, der das Klangfest ausrichten will – mit einem Kampf natürlich.')
            ] },
            { text: 'Schon gut, ich beeile mich.' }
          ] },
          W({ nichtFlagge: 'nb_klang1' }, [S('mara', 'Der erste Klang liegt im Sternenwald. Nimm das Tor in Sonnenwacht nach Norden.')]),
          W({ nichtFlagge: 'nb_klang2' }, [S('mara', 'Der zweite Klang wartet am Spiegelsee. Das Tor findest du am nördlichen Rand von Windau.')]),
          W({ nichtFlagge: 'nb_klang3' }, [S('mara', 'Der dritte Klang treibt an der Vergessenen Küste. Von Möwenhafen aus führt der Weg nach Norden.')]),
          W({ nichtFlagge: 'nb_klang4' }, [S('mara', 'Der vierte Klang tickt im Uhrental. Das Tor liegt am Nordrand von Steinfurt.')]),
          W({ flagge: 'nb_klang4' }, [
            S('mara', 'Hast du alle vier Splitter? Dann bring sie zu Klangmeisterin Selma ins Wolkenkloster. Sie hütet den Klangkelch.')
          ]),
          S('mara', 'Übrigens steht neben dem Brunnen eine Revanche-Tafel. Wer genug Orden hat, kann dort noch einmal gegen die Arenaleitungen kämpfen.'),
          S('mara', 'Und wenn du jemals nicht weiterweißt: Frag die Menschen. In Auraland kennt jeder jemanden, der dir helfen kann.')
        ])
      ])
    ])
  ];

  SK.nb_kian = [
    W(F('nb_kian_belohnt'), [
      S('kian', 'Danke nochmal! Nora hat sich riesig gefreut. Ich bringe jetzt die nächste Post zum Uhrental.'),
      S('kian', 'Wenn du mal einen Brief verschicken willst: Ich nehme ihn mit. Gegen ein Lächeln und vielleicht eine Geschichte.')
    ], [
      W(F('nb_kian_erledigt'), [
        S('kian', 'Du hast Nora wirklich den Brief gebracht? Du bist schneller als der Wind!'),
        S('kian', 'Hier, dreißig Münzen Belohnung für den Botengang. Ehrlich verdient!'),
        { geld: 300 }, F('nb_kian_belohnt'), S('kian', 'Wenn du mal wieder am Spiegelsee vorbeikommst, grüß sie von mir.')
      ], [
        W(F('nb_kian_brief'), [
          S('kian', 'Der Brief ist für Spiegelhüterin Nora am Spiegelsee. Windau liegt östlich von Windhügel.')
        ], [
          S('kian', 'Hallo! Ich bin Kians Kristallpost. Heute habe ich eine Sonderlieferung, die niemand tragen kann.'),
          S('kian', 'Kannst du einen Brief zu Spiegelhüterin Nora am Spiegelsee bringen? Sie wartet schon sehnsüchtig.'),
          F('nb_kian_brief'), { notiz: 'Botengang: Bringe den Brief von Kian zu Spiegelhüterin Nora am Spiegelsee.' },
          S('kian', 'Der Brief ist wasserfest und riecht nach Zimt. Bitte nicht knicken, ja?'),
          S('kian', 'Nora ist übrigens eine alte Freundin. Wir haben als Kinder am Spiegelsee um die Wette gesteinigt. Ähm, gesprungen!')
        ])
      ])
    ])
  ];

  SK.nb_markt_kind = [
    W(F('nb_markt_geschenk'), [
      S('lina', 'Meine Glückskristalle haben dir geholfen? Ich wusste es! Sie funkeln immer, wenn ein Abenteurer kommt.')
    ], [
      S('lina', 'Du hast ja ein Riolu! Es sieht stark aus. Willst du eins von meinen selbst gefundenen Andenken?'),
      D('Riolu wedelt aufgeregt mit den Ohren. Das ist wohl ein Ja.'),
      G('Fangkristall', 2), F('nb_markt_geschenk'),
      S('lina', 'Zwei Glückskristalle für dich! Wenn du sie wirfst, passiert etwas Magisches. Glaub mir!'),
      S('lina', 'Ich habe sie am Brunnen gefunden. Dort kann man angeblich leise Wünsche hören, wenn man genau lauscht.'),
      S('lina', 'Mein größter Wunsch ist, dass das Klangfest niemals endet. Aber ein bisschen Schlaf brauche ich dann doch.')
    ])
  ];

  SK.nb_markt_rosa = [
    W(F('nb_markt_geschenk'), [
      S('rosa', 'Die Blumen duften heute besonders süß. Das liegt bestimmt an all den fröhlichen Menschen hier.')
    ], [
      S('rosa', 'Schau mal, diese Blume heißt Klangglöckchen. Sie läutet leise, wenn jemand in der Nähe singt.'),
      S('rosa', 'Das Marktkind Lina verschenkt Glückskristalle an neue Gäste. Frag sie doch mal!'),
      S('rosa', 'Mara sucht übrigens noch Helfer für ihr großes Klangfest. Bei ihr auf dem Platz erfährst du mehr.'),
      S('rosa', 'Wenn das Fest steigt, binde ich allen Kindern Klangglöckchen ins Haar. Das wird ein Bild für die Götter!')
    ])
  ];

  SK.nb_revanche = [
    S('dorf', 'Arena-Revanche-Tafel: Wähle eine Arenaleitung, gegen die du noch einmal antreten möchtest.'),
    S('dorf', 'Jede Arenaleitung kämpft in der Revanche mit einem stärkeren Team als beim ersten Mal.'),
    S('dorf', 'Nur wer den Orden der jeweiligen Arena besitzt, darf die Herausforderung annehmen.'),
    { waehle: [
      { text: 'Flora (Pflanze)', dann: [{ fuehre: 'nb_revanche_flora' }] },
      { text: 'Tobias (Wind)', dann: [{ fuehre: 'nb_revanche_tobias' }] },
      { text: 'Maris (Wasser)', dann: [{ fuehre: 'nb_revanche_maris' }] },
      { text: 'Jorin (Frost)', dann: [{ fuehre: 'nb_revanche_jorin' }] },
      { text: 'Bri (Feuer)', dann: [{ fuehre: 'nb_revanche_bri' }] },
      { text: 'Gneis (Fels)', dann: [{ fuehre: 'nb_revanche_gneis' }] },
      { text: 'Nyx (Schatten)', dann: [{ fuehre: 'nb_revanche_nyx' }] },
      { text: 'Aurel (Elektro)', dann: [{ fuehre: 'nb_revanche_aurel' }] },
      { text: 'Zurück' }
    ] }
  ];

  /* ---------- Revanche-Kämpfe gegen die acht Arenaleitungen ---------- */
  function revancheSkript(ordenFlag, revFlag, person, name, vor, team, hinter, geld, item, anzahl, nach, schon, ohne) {
    return [
      W(F(revFlag), [S(person, schon)], [
        W({ nichtFlagge: ordenFlag }, [S(person, ohne)], [
          S(person, vor),
          K('trainer', name, team, hinter, geld, 'kampf'),
          F(revFlag), { geld: geld }, G(item, anzahl), S(person, nach)
        ])
      ])
    ];
  }
  SK.nb_revanche_flora = revancheSkript('orden1', 'nb_rev1', 'flora', 'Flora',
    'Du hast dir eine Revanche verdient. Diesmal kämpfe ich mit meinen Lieblingsblüten!',
    [M(13, 16), M(10, 17), M(11, 18)], 'wiese', 800, 'Guter Trank', 1,
    'Deine Partnerschaft ist noch stärker geworden. Der Blütenhain jubelt dir zu!',
    'Wir haben schon gekämpft. Die Blumen brauchen jetzt eine Pause.',
    'Erst musst du meinen Blütenorden gewinnen. Zeig mir dein Können in der Arena!');
  SK.nb_revanche_tobias = revancheSkript('orden2', 'nb_rev2', 'tobias', 'Tobias',
    'Der Wind hat mir geflüstert, dass du stärker geworden bist. Das prüfe ich selbst!',
    [M(18, 22), M(17, 22), M(16, 23)], 'wiese', 1000, 'Guter Trank', 1,
    'Unglaublich! Mit dir würde ich glatt durch jeden Sturm segeln.',
    'Der Wind schläft. Wir sehen uns beim nächsten Aufwind wieder.',
    'Hols dir erst in Windau den Wirbelorden. Dann drehen wir eine Runde zusammen!');
  SK.nb_revanche_maris = revancheSkript('orden3', 'nb_rev3', 'maris', 'Maris',
    'Die Wellen sagen, du hast viele neue Freunde gefunden. Dann lass sie uns zeigen!',
    [M(19, 28), M(6, 29), M(20, 29)], 'meer', 1300, 'Belebung', 1,
    'Du schwimmst jetzt in ganz anderen Gewässern. Der Hafen feiert dich!',
    'Die Gezeiten brauchen eine Pause. Komm später wieder vorbei.',
    'Ohne meinen Flutorden kann ich dir keine Revanche geben. Hol ihn dir zuerst!');
  SK.nb_revanche_jorin = revancheSkript('orden4', 'nb_rev4', 'jorin', 'Jorin',
    'Im Frost wird jeder Schritt zur Prüfung. Zeig mir, ob du dem Eis standhältst!',
    [M(24, 34), M(23, 35), M(22, 35)], 'schnee', 1700, 'Belebung', 1,
    'Du hast ein warmes Herz, das selbst den Frost zum Schmelzen bringt. Großartig!',
    'Meine Wesen wärmen sich gerade am Ofen auf. Später gern noch einmal.',
    'Zuerst brauchst du meinen Frostorden. Ohne ihn lässt dich das Eis nicht durch.');
  SK.nb_revanche_bri = revancheSkript('orden5', 'nb_rev5', 'bri', 'Bri',
    'Mein Ofen ist auf höchster Stufe! Zeig mir, dass du nicht nur heiße Luft bist!',
    [M(27, 40), M(25, 40), M(26, 41)], 'glut', 2100, 'Guter Trank', 2,
    'Heiß! Einfach heiß! Du bist der wahre Funke dieses Tales.',
    'Die Kohlen müssen erst wieder glühen. Komm später nochmal!',
    'Hol dir erst meinen Flammenorden in Glutstatt. Dann heizen wir richtig ein!');
  SK.nb_revanche_gneis = revancheSkript('orden6', 'nb_rev6', 'gneis', 'Gneis',
    'Fels steht für Beständigkeit. Ich will sehen, ob dein Team genauso fest bleibt!',
    [M(31, 45), M(30, 45), M(29, 46)], 'fels', 2500, 'Belebung', 2,
    'Wie ein Berg hast du allem standgehalten. Das war eine Ehre!',
    'Meine Arme brauchen eine Verschnaufpause. Das nächste Mal wieder!',
    'Ohne meinen Felsorden bleibt die Revanche-Felsentür zu. Hol ihn dir in Steinfurt!');
  SK.nb_revanche_nyx = revancheSkript('orden7', 'nb_rev7', 'nyx', 'Nyx',
    'Im Schatten versteckt sich die wahre Stärke. Finde sie – und mich!',
    [M(37, 49), M(35, 49), M(36, 50)], 'schatten', 2900, 'Guter Trank', 2,
    'Du hast mein Dunkel mit Licht gefüllt. Beeindruckend.',
    'Der Schatten ruht sich aus. Kehre zurück, wenn die Nacht wieder jung ist.',
    'Erst der Schattenorden aus Dunkelstatt öffnet dir den Weg zu dieser Revanche.');
  SK.nb_revanche_aurel = revancheSkript('orden8', 'nb_rev8', 'aurel', 'Aurel',
    'Der Himmel ist mein Kampfplatz! Zeig mir, ob dein Funke bis zu den Wolken reicht!',
    [M(32, 53), M(33, 53), M(34, 54)], 'himmel', 3400, 'Belebung', 3,
    'Du strahlst heller als jeder Blitz. Auraland darf sich glücklich schätzen!',
    'Selbst ein Blitz braucht mal eine Pause. Bis zum nächsten Gewitter!',
    'Gewinne zuerst den Donnerorden in Himmelsstadt. Dann öffne ich dir die Himmelspforte.');

  /* ---------- Sternenwald: Elio und seine drei Waldwächter ---------- */
  SK.nb_sternen_elio = [
    W(F('nb_klang1'), [
      S('elio', 'Der erste Klangsplitter singt jetzt wieder. Hörst du, wie die Sterne im Wald mitklingen?'),
      S('elio', 'Die Sterne über dem Wald stehen heute besonders hell. Ein gutes Zeichen für deine Reise.'),
      S('elio', 'Mara wird Augen machen. Und vergiss die anderen drei Orte nicht!')
    ], [
      W(alle(['nb_sternen_t1', 'nb_sternen_t2', 'nb_sternen_t3']), [
        T('Elio hält eine kleine Sternenwaage in den Wind. Über der Schale schwebt ein goldener Klangsplitter.'),
        S('elio', 'Drei Prüfungen bestanden! Der Sternenwald erkennt dich als Klangfreund an.'),
        G('Fangkristall', 3), F('nb_klang1'),
        { notiz: 'Klangsplitter 1 aus dem Sternenwald erhalten.' }, { held: 'freude' },
        S('elio', 'Nimm den ersten Splitter. Er summt in Dur. Die anderen drei klingen anders – zusammen ergeben sie ein Lied!'),
        S('elio', 'Wenn du magst, schau später noch einmal vorbei. Der Wald verändert sich mit jedem Klang.'),
        S('elio', 'Der zweite Klang wartet am Spiegelsee bei Windau. Nora passt bestimmt schon auf ihn auf.')
      ], [
        S('elio', 'Willkommen im Sternenwald! Ich bin Elio und beobachte hier die Sterne. Manche davon antworten sogar.'),
        D('Sterne, die antworten? Riolu schaut neugierig nach oben.'),
        S('elio', 'Der erste Klangsplitter steckt in meiner Sternenwaage. Doch sie öffnet sich nur für jemanden, der drei Waldwächter besiegt.'),
        S('elio', 'Die Sternenwaage wiegt keine Steine, sondern Töne. Jeder Klang hat ein eigenes Gewicht.'),
        D('Töne mit Gewicht? Das muss ich Riolu später erklären.'),
        W({ nichtFlagge: 'nb_sternen_t1' }, [S('elio', 'Waldläuferin Lina wartet am Südeingang. Sie ist schnell wie ein Windstoß.')]),
        W({ nichtFlagge: 'nb_sternen_t2' }, [S('elio', 'Pilzsammler Pepe steht am mittleren Weg. Seine Pilze sind erstaunlich wehrhaft.')]),
        W({ nichtFlagge: 'nb_sternen_t3' }, [S('elio', 'Kräuterhexe Hedi findest du im Nordosten. Sie kennt jedes Blatt im Wald.')]),
        S('elio', 'Besiege alle drei und komm zu mir zurück. Der Wald belohnt Ausdauer und Freundschaft!')
      ])
    ])
  ];
  SK.nb_sternen_t1 = trainerSkript('nb_sternen_t1', 'wald_lina', 'Waldläuferin Lina',
    'Halt! Wer den Sternenwald betritt, muss erst an mir vorbei. Zeig mir, wie schnell du denken kannst!',
    [M(10, 9), M(12, 10), M(14, 11)], 'wald', 260, 'Heiltrank', 2,
    'Wow, du bist ja flinker als ich! Elio wird stolz auf dich sein.',
    'Ich habe dir schon alles gezeigt. Der Weg zu Elio ist frei!');
  SK.nb_sternen_t2 = trainerSkript('nb_sternen_t2', 'pepe', 'Pilzsammler Pepe',
    'Meine Pilze und meine Auramon teilen sich dasselbe Moos. Wer zuerst kommt, kämpft!',
    [M(17, 10), M(28, 11), M(15, 12)], 'wald', 300, 'Fangkristall', 2,
    'Puh! Meine Pilze haben ganz schön gestaunt. Gut gekämpft!',
    'Meine Pilzkörbe sind leer. Wir haben schon alles geklärt, oder?');
  SK.nb_sternen_t3 = trainerSkript('nb_sternen_t3', 'hedi', 'Kräuterhexe Hedi',
    'Ich mixe hier Kräuter für den ganzen Wald. Störe meine Ruhe nur, wenn du kämpfen kannst!',
    [M(12, 11), M(13, 12), M(30, 12)], 'wald', 340, 'Statuskraut', 2,
    'Nicht schlecht! Dein Team riecht nach Abenteuer und ein bisschen nach Minze.',
    'Mein Kessel brodelt schon wieder. Wir haben unsere Prüfung hinter uns.');

  /* ---------- Spiegelsee: Nora und die drei Spiegelwächter ---------- */
  SK.nb_spiegel_nora = [
    W({ flagge: 'nb_kian_brief', nichtFlagge: 'nb_kian_erledigt' }, [
      S('nora', 'Ein Brief von Kian? Wie lieb! Er schreibt, dass der Markt blüht und alle an mich denken.'),
      FA('nb_kian_brief'), F('nb_kian_erledigt'), G('Heiltrank', 2),
      S('nora', 'Nimm diese zwei Tränke als Dankeschön. Und nun schauen wir mal, ob der See dir seinen Klang anvertraut!')
    ]),
    W(F('nb_klang2'), [
      S('nora', 'Der zweite Splitter klingt jetzt in deiner Tasche. Bald hast du das ganze Lied beisammen.'),
      S('nora', 'Der See zeigt mir eben ein Bild von einem großen Fest. Alle Leute tragen bunte Bänder im Haar.'),
      S('nora', 'Kian freut sich sicher über deine Hilfe. Grüße ihn von mir, wenn du wieder am Markt bist!')
    ], [
      W(alle(['nb_spiegel_t1', 'nb_spiegel_t2', 'nb_spiegel_t3']), [
        T('Nora taucht ihre Hand in den See. Das Wasser leuchtet auf, und ein silberner Klangsplitter steigt empor.'),
        S('nora', 'Drei Prüfungen bestanden! Der Spiegelsee vertraut dir seinen Klang an.'),
        G('Guter Trank', 2), F('nb_klang2'),
        { notiz: 'Klangsplitter 2 vom Spiegelsee erhalten.' }, { held: 'freude' },
        S('nora', 'Dieser Splitter klingt hell wie ein Sprung ins kühle Wasser. Bring ihn zu Mara, sobald du alle vier hast.'),
        S('nora', 'Ich habe den See noch nie so klar gesehen. Du hast seine dunklen Sorgen fortgespült.')
      ], [
        S('nora', 'Willkommen am Spiegelsee! Ich bin Nora. Der See zeigt nicht Gesichter, sondern Möglichkeiten.'),
        D('Möglichkeiten? Im Wasser sehe ich Riolu und mich auf einem großen Fest tanzen.'),
        S('nora', 'Der zweite Klangsplitter liegt tief unten im See. Drei Spiegelwächter müssen deine Stärke bestätigen.'),
        S('nora', 'Der See spiegelt nicht, wie du aussiehst. Er zeigt, wie du dich fühlst. Heute siehst du neugierig aus.'),
        D('Riolu betrachtet sein Spiegelbild und bellt leise. Im Wasser sieht es aus, als würde es lächeln.'),
        W({ nichtFlagge: 'nb_spiegel_t1' }, [S('nora', 'Spiegelmalerin Nel malt am Westufer. Sie fordert jeden heraus, der bunte Farben mag.')]),
        W({ nichtFlagge: 'nb_spiegel_t2' }, [S('nora', 'Wellenrufer Taro sitzt am Ostufer. Er schwört, dass seine Auramon jede Welle reiten.')]),
        W({ nichtFlagge: 'nb_spiegel_t3' }, [S('nora', 'Uferläuferin Sila trainiert im Nordwesten. Sie ist schnell und schlau.')]),
        S('nora', 'Kehre zu mir zurück, wenn alle drei besiegt sind. Der See wird es dir danken!')
      ])
    ])
  ];
  SK.nb_spiegel_t1 = trainerSkript('nb_spiegel_t1', 'nel', 'Spiegelmalerin Nel',
    'Ich male gerade dein Porträt! Dafür musst du aber erst stillhalten – am besten im Kampf!',
    [M(19, 15), M(45, 15), M(2, 16)], 'meer', 450, 'Heiltrank', 2,
    'Was für ein Bild! Dein Team leuchtet förmlich. Das kommt an die Ehrenwand.',
    'Mein Bild ist fertig. Schau es dir an, solange du willst!');
  SK.nb_spiegel_t2 = trainerSkript('nb_spiegel_t2', 'taro', 'Wellenrufer Taro',
    'Die Wellen gehorchen mir! Wetten, dass deine Auramon nach der ersten Welle schon müde sind?',
    [M(46, 16), M(20, 17), M(6, 17)], 'meer', 500, 'Guter Trank', 1,
    'Deine Brandung war stärker als meine! Respekt, du bringst das Wasser zum Lachen.',
    'Das Wasser ist heute ruhig. Wir haben alles geklärt.');
  SK.nb_spiegel_t3 = trainerSkript('nb_spiegel_t3', 'sila', 'Uferläuferin Sila',
    'Am Ufer zählt jeder Schritt. Zeig mir, ob du mit meinem Tempo mithalten kannst!',
    [M(17, 16), M(23, 17), M(32, 17)], 'meer', 540, 'Fangkristall', 3,
    'Du bist ja kaum zu bremsen! Nora wird beeindruckt sein.',
    'Wir sind schon fertig. Jetzt lauf lieber weiter, als hier herumzustehen!');

  /* ---------- Vergessene Küste: Runa und die drei Küstenwächter ---------- */
  SK.nb_kueeste_runa = [
    W(F('nb_klang3'), [
      S('runa', 'Der dritte Splitter klingt wie eine Brandung an einem Sommermorgen. Wunderschön!'),
      S('runa', 'Ich werde den alten Leuchtturm wieder anfeuern. Dann finden auch andere Reisende hierher.'),
      S('runa', 'Der letzte Klang liegt im Uhrental bei Steinfurt. Balduin ist ein komischer Kauz, aber er hat ein gutes Herz.')
    ], [
      W(alle(['nb_kueeste_t1', 'nb_kueeste_t2', 'nb_kueeste_t3']), [
        T('Runa schlägt dreimal gegen den alten Leuchtturm. Aus der Kuppel fällt ein gläserner Klangsplitter in ihre Hand.'),
        S('runa', 'Drei Prüfungen bestanden! Die Vergessene Küste erinnert sich wieder an ihren Klang.'),
        G('Belebung', 1), F('nb_klang3'),
        { notiz: 'Klangsplitter 3 von der Vergessenen Küste erhalten.' }, { held: 'freude' },
        S('runa', 'Dieser Splitter klingt tief und weit wie das Meer. Nimm ihn mit und halte ihn trocken!'),
        S('runa', 'Die Möwen kreisen wieder um den Turm. Sie haben wohl gespürt, dass hier ein neuer Klang erwacht ist.')
      ], [
        S('runa', 'Ahoy! Ich bin Runa, die letzte Wächterin dieser Bucht. Die Küste ist vergessen – aber nicht leer.'),
        D('Zwischen den Dünen höre ich ein leises Klingen. Es klingt wie ein Glöckchen aus Glas.'),
        S('runa', 'Der dritte Klangsplitter ruht im alten Leuchtturm. Drei Küstenwächter müssen deine Prüfung bestätigen.'),
        S('runa', 'Als Kind habe ich hier gespielt. Damals war die Bucht voller Boote und Lieder. Vielleicht wird sie es wieder.'),
        D('Runa schaut zum Horizont. Für einen Moment wirkt sie gar nicht mehr wie eine strenge Kapitänin.'),
        W({ nichtFlagge: 'nb_kueeste_t1' }, [S('runa', 'Matrosin Tilla ankert im Süden. Sie ist klein, aber ihre Ausdauer ist riesig.')]),
        W({ nichtFlagge: 'nb_kueeste_t2' }, [S('runa', 'Fischerjunge Enno sitzt am Nordstrand. Er hat schon mehr Stürme gesehen als mancher Kapitän.')]),
        W({ nichtFlagge: 'nb_kueeste_t3' }, [S('runa', 'Strandläuferin Maike trainiert am Oststrand. Sie liebt schnelle Kämpfe.')]),
        S('runa', 'Komm zurück, sobald du alle drei besiegt hast. Dann öffnen wir gemeinsam den Leuchtturm!')
      ])
    ])
  ];
  SK.nb_kueeste_t1 = trainerSkript('nb_kueeste_t1', 'tilla', 'Matrosin Tilla',
    'An Bord gilt meine Regel: Wer nicht kämpft, muss die Netze flicken! Also los, zeig was du kannst!',
    [M(19, 21), M(46, 22), M(66, 22)], 'meer', 550, 'Guter Trank', 1,
    'Alle Achtung! Du hältst Kurs, auch wenn es stürmt. Das gefällt mir.',
    'Meine Netze sind geflickt. Jetzt bist du dran mit Kämpfen – ach, haben wir ja schon!');
  SK.nb_kueeste_t2 = trainerSkript('nb_kueeste_t2', 'enno', 'Fischerjunge Enno',
    'Ich habe heute schon drei Fische und einen Stiefel gefangen. Mal sehen, ob ich dich auch fange!',
    [M(47, 22), M(74, 23), M(20, 23)], 'meer', 600, 'Fangkristall', 3,
    'Mensch, du bist ja glatt wie ein Fisch! Guter Kampf, wirklich wahr!',
    'Meine Angel baumelt schon wieder. Wir haben doch längst gekämpft, oder?');
  SK.nb_kueeste_t3 = trainerSkript('nb_kueeste_t3', 'maike', 'Strandläuferin Maike',
    'Der Sand ist warm und der Wind ist frisch. Perfekt für einen schnellen Kampf, findest du nicht?',
    [M(23, 23), M(45, 24), M(33, 24)], 'meer', 650, 'Guter Trank', 1,
    'Das war ja rasanter als eine Möwe im Sturzflug! Respekt!',
    'Ich bin schon fertig mit dir. Lauf lieber weiter, bevor die Flut kommt!');

  /* ---------- Uhrental: Balduin und die drei Zeitwächter ---------- */
  SK.nb_uhrental_balduin = [
    W(F('nb_klang4'), [
      S('balduin', 'Der vierte Splitter tickt jetzt in deiner Tasche. Bald schlägt die große Stunde des Klangfests!'),
      S('balduin', 'Die alten Uhren im Tal gehen plötzlich wieder richtig. Ein Wunder – oder einfach gute Musik.'),
      S('balduin', 'Bring alle vier Klänge und den Kelch zu Mara. Und vergiss nicht, mir beim nächsten Fest zuzuwinken!')
    ], [
      W(alle(['nb_uhrental_t1', 'nb_uhrental_t2', 'nb_uhrental_t3']), [
        T('Balduin öffnet eine kleine Messingtür. Dahinter schwingt ein bronzener Klangsplitter wie ein Pendel.'),
        S('balduin', 'Drei Prüfungen bestanden! Das Uhrental schenkt dir seinen Klang – und ein Stück gute Zeit.'),
        G('Guter Trank', 2), F('nb_klang4'),
        { notiz: 'Klangsplitter 4 aus dem Uhrental erhalten.' }, { held: 'freude' },
        S('balduin', 'Dieser Splitter klingt wie das Läuten einer großen Glocke. Alle vier Klänge sind nun beisammen!'),
        S('balduin', 'Wenn du zum Wolkenkloster gehst, grüß Selma. Sie und ich haben uns früher oft um die Zeit gestritten.')
      ], [
        S('balduin', 'Huch! Besuch? Ich bin Balduin. Ich repariere Uhren, die die Zeit vergessen haben.'),
        D('Uhren, die die Zeit vergessen haben? Riolu betrachtet neugierig ein Zahnrad.'),
        S('balduin', 'Der vierte Klangsplitter schlummert in meiner Pendeluhr. Sie öffnet sich nur, wenn drei Zeitwächter dich prüfen.'),
        S('balduin', 'Diese Uhr steht seit hundert Jahren still. Niemand konnte sie reparieren, weil ihr etwas fehlte: ein Lied.'),
        D('Riolu legt eine Pfote auf das kalte Gehäuse. Ganz leise hört man ein einzelnes Ticken.'),
        W({ nichtFlagge: 'nb_uhrental_t1' }, [S('balduin', 'Glockenläufer Konrad läuft im Süden. Er hat einen Schritt wie ein Metronom.')]),
        W({ nichtFlagge: 'nb_uhrental_t2' }, [S('balduin', 'Steinuhren-Frau Gerda wacht über den Teich in der Mitte. Ihre Auramon sind zäh wie Granit.')]),
        W({ nichtFlagge: 'nb_uhrental_t3' }, [S('balduin', 'Zeitwächter Emil steht am nördlichen Turm. Er kämpft, als hätte er alle Zeit der Welt.')]),
        S('balduin', 'Komm zurück, wenn alle drei besiegt sind. Die Uhr schlägt nicht von allein!')
      ])
    ])
  ];
  SK.nb_uhrental_t1 = trainerSkript('nb_uhrental_t1', 'konrad', 'Glockenläufer Konrad',
    'Tick, tack, tick, tack! In meinem Takt verliert jeder den Faden. Mal sehen, ob du im Rhythmus bleibst!',
    [M(30, 31), M(31, 32), M(26, 32)], 'fels', 800, 'Guter Trank', 1,
    'Donnerwetter! Dein Takt war schneller als meiner. Balduin wird staunen!',
    'Meine Glocken läuten schon wieder. Der Takt steht still, wir sind fertig!');
  SK.nb_uhrental_t2 = trainerSkript('nb_uhrental_t2', 'gerda', 'Steinuhren-Frau Gerda',
    'Der Teich hier ist tiefer als du denkst. Und meine Auramon sind schwerer, als sie aussehen!',
    [M(29, 32), M(33, 33), M(22, 33)], 'fels', 850, 'Belebung', 1,
    'Hoppla! Da hat mein Stein doch glatt einen Sprung bekommen. Starker Kampf!',
    'Meine Steine stehen wieder still. Wir haben unsere Prüfung längst geschafft.');
  SK.nb_uhrental_t3 = trainerSkript('nb_uhrental_t3', 'emil', 'Zeitwächter Emil',
    'Ich habe Zeit. Mehr als genug. Aber meine Geduld endet, wenn du nicht sofort kämpfst!',
    [M(34, 33), M(11, 34), M(50, 34)], 'fels', 900, 'Guter Trank', 2,
    'Du hast mich alt aussehen lassen – und das will bei einem Zeitwächter etwas heißen!',
    'Die Stunde ist vorbei. Wir haben gekämpft, und du hast gewonnen. Weiter geht’s!');

  /* ---------- Wolkenkloster: Alina, Selma und die drei Klosterwächter ---------- */
  SK.nb_wolken_alina = [
    W(F('nb_kelch'), [
      S('alina', 'Der Klangkelch ist erwacht! Ich habe eben eine Glocke läuten hören, obwohl niemand sie berührt hat.'),
      S('alina', 'Im ganzen Kloster duftet es plötzlich nach Flieder. Das ist ein Zeichen für ein nahes Fest.'),
      S('alina', 'Bring den Kelch zu Mara auf den Kristallmarkt. Das Klangfest wartet schon auf dich!')
    ], [
      W(alle(['nb_klang1', 'nb_klang2', 'nb_klang3', 'nb_klang4']), [
        S('alina', 'Ich spüre vier Klänge in deiner Tasche! Sie summen ja fast wie ein kleines Orchester.'),
        S('alina', 'Klangmeisterin Selma steht im Innenhof. Sie prüft dich, bevor sie dir den Klangkelch anvertraut.'),
        S('alina', 'Keine Sorge: Selma ist streng, aber gerecht. Und sie liebt Mut mehr als perfekte Antworten.'),
        S('alina', 'Ich warte hier und zünde eine Kerze für dich an. Das ist zwar altmodisch, aber es hilft immer ein bisschen.')
      ], [
        S('alina', 'Willkommen im Wolkenkloster! Ich bin Schwester Alina. Hier oben pflegen wir die Stille und die Musik.'),
        D('Die Glocken klingen, als würden sie meinen Namen flüstern. Riolu lauscht mit geschlossenen Augen.'),
        S('alina', 'Der Klangkelch steht im Innenhof. Er ist aus Kristall und Wolkenwasser – und er ist ziemlich empfindlich.'),
        W({ nichtFlagge: 'nb_klang1' }, [S('alina', 'Der erste Klang liegt im Sternenwald bei Sonnenwacht. Elio kennt dort jeden Stern.')]),
        W({ nichtFlagge: 'nb_klang2' }, [S('alina', 'Der zweite Klang ruht am Spiegelsee bei Windau. Nora sieht mehr, als du denkst.')]),
        W({ nichtFlagge: 'nb_klang3' }, [S('alina', 'Der dritte Klang treibt an der Vergessenen Küste bei Möwenhafen. Runa hält dort die Stellung.')]),
        W({ nichtFlagge: 'nb_klang4' }, [S('alina', 'Der vierte Klang tickt im Uhrental bei Steinfurt. Balduin repariert dort die Zeit.')]),
        S('alina', 'Wenn du alle vier Splitter hast, sprich mit Selma. Der Klangkelch wartet auf würdige Hände!')
      ])
    ])
  ];
  SK.nb_wolken_selma = [
    W(F('nb_kelch'), [
      S('selma', 'Der Kelch ist in deinen Händen. Ich höre, wie die vier Klänge miteinander tanzen.'),
      S('selma', 'Ich werde mit den Novizen ein Lied für dein Fest einüben. Es heißt: Vier Klänge für einen Freund.'),
      S('selma', 'Geh zu Mara und lass das Fest beginnen. Die Menschen brauchen solche Tage, an denen niemand allein singt.')
    ], [
      W(alle(['nb_klang1', 'nb_klang2', 'nb_klang3', 'nb_klang4']), [
        S('selma', 'Vier Klangsplitter! Du hast alle vier Prüfungen bestanden. Dann kommt jetzt die letzte: die Klangprobe.'),
        D('Mein Herz klopft. Riolu stellt sich fest an meine Seite. Wir schaffen das gemeinsam.'),
        S('selma', 'Zeig mir, ob dein Team den Klang des Kelches tragen kann. Möge unsere Musik dich begleiten!'),
        D('Selma hebt die Hand. Die Glocken im ganzen Kloster werden still. Jetzt zählt nur noch dieser Kampf.'),
        S('selma', 'Vier Klänge, vier Herzen. Lass sie gemeinsam singen!'),
        K('boss', 'Klangmeisterin Selma', [M(39, 46), M(13, 46), M(38, 47), M(16, 47)], 'himmel', 2400, 'boss'),
        T('Der Klangkelch hebt sich von allein aus der Vitrine und schwebt in deine Hände. Die Glocken läuten hell.'),
        F('nb_kelch'), G('Guter Trank', 3),
        { notiz: 'Klangkelch im Wolkenkloster erhalten – zurück zu Marktmeisterin Mara!' }, { held: 'freude' },
        S('selma', 'Du bist würdig. Bring den Kelch zu Mara auf den Kristallmarkt und richte das Klangfest aus!'),
        S('selma', 'Und noch etwas: Ein Fest ist erst dann vollkommen, wenn man es mit anderen teilt. Denk daran!')
      ], [
        S('selma', 'Ich bin Selma, Hüterin des Klangkelches. Er öffnet sich nur, wenn alle vier Klangsplitter vereint sind.'),
        S('selma', 'Bring mir die Klänge aus dem Sternenwald, vom Spiegelsee, von der Vergessenen Küste und aus dem Uhrental.'),
        S('selma', 'Schwester Alina im Kloster weiß, wo die Hüter zu finden sind. Und die Glocken öffnen dir jeden Weg.'),
        S('selma', 'Ich habe diesen Kelch von meiner Großmutter bekommen. Sie sagte: Musik ist die kürzeste Brücke zwischen zwei Menschen.')
      ])
    ])
  ];
  SK.nb_wolken_t1 = trainerSkript('nb_wolken_t1', 'freya', 'Novizin Freya',
    'Ich läute jeden Morgen die ersten Glocken. Heute läute ich den Beginn unseres Kampfes!',
    [M(38, 41), M(39, 41), M(13, 42)], 'himmel', 1200, 'Guter Trank', 2,
    'Was für ein schöner Klang! Dein Team und meine Glocken passen zusammen.',
    'Die Glocken läuten schon. Unsere Prüfung ist vorbei, Schwester!' );
  SK.nb_wolken_t2 = trainerSkript('nb_wolken_t2', 'mattis', 'Bruder Mattis',
    'Im Kloster lernen wir, ruhig zu bleiben. Mal sehen, ob du im Kampf genauso ruhig bleibst!',
    [M(37, 42), M(35, 43), M(36, 43)], 'himmel', 1300, 'Belebung', 1,
    'Deine Ruhe hat mich beeindruckt. Du kämpfst wie jemand, der weiß, wofür er kämpft.',
    'Meine Gedanken sind wieder still. Wir haben unsere Prüfung hinter uns.');
  SK.nb_wolken_t3 = trainerSkript('nb_wolken_t3', 'sonja', 'Glockenhüterin Sonja',
    'Die große Glocke im Ostturm läutet nur bei besonderen Gästen. Zeig mir, ob du besonders bist!',
    [M(34, 43), M(33, 44), M(9, 44)], 'himmel', 1400, 'Guter Trank', 2,
    'Die Glocke hat geläutet! Das bedeutet: Du bist ein wahrer Klangfreund!',
    'Die Glocke schweigt jetzt wieder. Unsere Prüfung ist längst vorbei!' );

  /* ---------- Mika: drei Freundschaftskämpfe in den neuen Gebieten ---------- */
  SK.nb_mika1 = [
    W(F('nb_mika1'), [
      S('mika', 'Der Sternenwald ist ja riesig! Ich habe mich prompt am Eingang verlaufen. Gut, dass du da bist.'),
      S('mika', 'Komm, wir messen uns noch einmal. Aber diesmal verliere ich bestimmt nicht!')
    ], [
      S('mika', 'Ha! Da bist du ja wieder! Ich wollte gerade meine Karte zeichnen – aber die Sterne stehen schief.'),
      S('mika', 'Klar ist aber: Wer zuerst am Sternenforscher ist, gewinnt. Und ich bin schneller!'),
      K('trainer', 'Mika', [M('mikaStarter', 13), M(15, 12), M(17, 12)], 'wald', 400, 'kampf'),
      F('nb_mika1'), { geld: 400 }, G('Fangkristall', 2),
      S('mika', 'Schon wieder verloren! Aber diesmal war es knapp. Nimm die Fangkristalle – ich habe eh zu viele.'),
      S('mika', 'Ich gehe jetzt weiter. Am Spiegelsee treffen wir uns wieder, ja? Aber wehe, du bist schneller!')
    ])
  ];
  SK.nb_mika2 = [
    W(F('nb_mika2'), [
      S('mika', 'Die Vergessene Küste ist wunderschön! Ich habe eine Möwe um einen Keks gebeten. Sie hat ihn genommen.'),
      S('mika', 'Wir sehen uns bestimmten am Wolkenkloster wieder. Bis dahin trainiere schön – ich mache das auch!'),
    ], [
      S('mika', 'Wusstest du, dass man hier bis zum Horizont sehen kann? Ich habe sogar ein Schiff entdeckt, das aussieht wie ein Fisch.'),
      S('mika', 'Egal! Ich habe trainiert, und heute bin ich dran mit Gewinnen! Los!'),
      K('trainer', 'Mika', [M('mikaStarter', 23), M(23, 22), M(19, 22), M(20, 23)], 'meer', 650, 'kampf'),
      F('nb_mika2'), { geld: 650 }, G('Guter Trank', 1),
      S('mika', 'Wie machst du das nur? Ich meine es ernst: Du wirst immer stärker, und ich bin immer einen Schritt hinter dir.'),
      S('mika', 'Aber weißt du was? Ich gebe nicht auf. Im Wolkenkloster zeige ich dir, was ich gelernt habe!')
    ])
  ];
  SK.nb_mika3 = [
    W(F('nb_mika3'), [
      S('mika', 'Hast du Selma schon getroffen? Sie ist streng, aber fair. Ein bisschen wie meine Trainerin früher.'),
      S('mika', 'Wir sehen uns auf dem Kristallmarkt beim Klangfest! Ich bringe Konfetti mit – jede Menge!')
    ], [
      S('mika', 'Da bist du ja! Ich habe die ganze Zeit auf dich gewartet. Die Glocken hier klingen wie ein Willkommenslied.'),
      S('mika', 'Ich habe viel geübt. Heute zeige ich dir, dass ich nicht nur „die Zweite“ bin – ich bin Mika!'),
      K('trainer', 'Mika', [M('mikaStarter', 45), M(5, 44), M(8, 44), M(16, 45), M(36, 45)], 'himmel', 1600, 'kampf'),
      F('nb_mika3'), { geld: 1600 }, G('Belebung', 2),
      S('mika', 'Das war unser engster Kampf! Weißt du, was? Zweite zu sein ist gar nicht schlimm, wenn man einen Freund wie dich hat.'),
      S('mika', 'Jetzt aber los! Selma wartet, und ich will unbedingt sehen, wie du den Klangkelch bekommst!')
    ])
  ];

  AL.ERWEITERUNG = {
    name: 'Der Klang der vier Tafeln',
    karten: Object.keys(NEUE), neueKarten: Object.keys(NEUE).length,
    neueNpcs: 31, neueTrigger: 6, neueGegenstaende: 21, neueSkripte: 43, neueKaempfe: 27, neueTextfelder: 251,
    hinweis: 'Optionale Nebenkampagne: Mara auf dem Kristallmarkt ansprechen.'
  };
})();
