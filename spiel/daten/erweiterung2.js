// erweiterung2.js – Zweite optionale Kampagne „Die Aura-Meisterschaft“ für Auraland
// Wird nach erweiterung.js geladen. Ergänzt nur neue Karten, Personen, Skripte und
// hängt Warps an bestehende Karten hinten an. Alles auf Deutsch, gewaltfrei.
(function () {
  'use strict';
  var AL = window.AL;
  if (!AL || !AL.KARTEN || !AL.SKRIPTE) return;

  /* =====================================================================
     Hilfsbausteine für Karten
     ===================================================================== */
  var WALK = '.,wSspAmdEBP+1235><^v';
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
  function zeilen(g) { return g.map(function (r) { return r.join(''); }); }
  function npc(x, y, figur, name, skript, blick) {
    return { x: x, y: y, figur: figur, blick: blick || 'down', name: name, skript: skript };
  }
  function ding(x, y, name, anzahl) { return { x: x, y: y, name: name, anzahl: anzahl || 1 }; }
  function trigger(x, y, skript) { return { x: x, y: y, skript: skript, einmal: true }; }

  /* =====================================================================
     Die sechs neuen Karten
     ===================================================================== */
  var NEUE = {};

  // 1) Meisterhalle – zentrale Stadt der Aura-Meisterschaft
  (function () {
    var g = neu(50, 34, '.', 'T');
    // großer Platz
    flaeche(g, 10, 10, 30, 16, 'p');
    // Wege zu den fünf Prüfungstoren und zum Südtor
    pfad(g, [[8, 3], [8, 10]]);
    pfad(g, [[18, 3], [18, 10]]);
    pfad(g, [[31, 3], [31, 10]]);
    pfad(g, [[4, 17], [10, 17]]);
    pfad(g, [[39, 17], [45, 17]]);
    pfad(g, [[25, 25], [25, 31]]);
    // Deko-Häuser links und rechts oben sowie unten
    flaeche(g, 12, 5, 5, 2, 'R'); flaeche(g, 13, 7, 3, 2, 'H'); setz(g, 14, 8, 'D'); setz(g, 13, 7, 'h'); setz(g, 15, 7, 'h');
    flaeche(g, 34, 5, 5, 2, 'R'); flaeche(g, 35, 7, 3, 2, 'H'); setz(g, 36, 8, 'D'); setz(g, 35, 7, 'h'); setz(g, 37, 7, 'h');
    flaeche(g, 13, 27, 5, 2, 'R'); flaeche(g, 14, 29, 3, 2, 'H'); setz(g, 15, 30, 'D');
    flaeche(g, 33, 27, 5, 2, 'R'); flaeche(g, 34, 29, 3, 2, 'H'); setz(g, 35, 30, 'D');
    // Bäume als grüne Inseln
    [[7, 7], [7, 8], [21, 5], [22, 5], [21, 6], [27, 5], [28, 6], [42, 7], [42, 8], [42, 9], [7, 24], [8, 24], [42, 24], [42, 25], [22, 29], [28, 29]].forEach(function (p) { setz(g, p[0], p[1], 'T'); });
    // Brunnen und Laternen
    setz(g, 25, 17, 'K');
    [[14, 12], [36, 12], [14, 23], [36, 23], [20, 11], [30, 11]].forEach(function (p) { setz(g, p[0], p[1], 'L'); });
    // Heilfeld
    setz(g, 20, 20, '+');
    NEUE.meisterhalle = {
      name: 'Meisterhalle', biome: 'wiese', musik: 'dorf', mechanik: null, zeilen: zeilen(g),
      warps: [
        { x: 25, y: 31, zu: 'kristallmarkt', tx: 27, ty: 16, blick: 'down' },
        { x: 8, y: 3, zu: 'am_feuerprobe', tx: 22, ty: 22, blick: 'down' },
        { x: 18, y: 3, zu: 'am_pflanzenprobe', tx: 22, ty: 22, blick: 'down' },
        { x: 31, y: 3, zu: 'am_wasserprobe', tx: 22, ty: 22, blick: 'down' },
        { x: 4, y: 17, zu: 'am_frostprobe', tx: 22, ty: 22, blick: 'down' },
        { x: 45, y: 17, zu: 'am_himmelsprobe', tx: 22, ty: 22, blick: 'down' }
      ],
      npcs: [
        npc(25, 13, 'aurel', 'Meisterin Aurora', 'am_aurora'),
        npc(28, 13, 'alva', 'Aushang der Meisterschaft', 'am_tafel'),
        npc(30, 19, 'haendler', 'Händler', 'laden'),
        npc(23, 14, 'alva', 'Chronistin Elara', 'am_halle_info'),
        npc(17, 16, 'trainer_m', 'Prüfer Falk', 'am_pruefung_1', 'right'),
        npc(32, 16, 'trainer_f', 'Prüferin Tessa', 'am_pruefung_2', 'left'),
        npc(17, 19, 'trainer_m', 'Prüfer Orin', 'am_pruefung_3', 'right'),
        npc(32, 19, 'trainer_f', 'Prüferin Hana', 'am_pruefung_4', 'left'),
        npc(19, 22, 'trainer_m', 'Prüfer Milo', 'am_pruefung_5', 'up'),
        npc(30, 22, 'trainer_f', 'Prüferin Jarla', 'am_pruefung_6', 'up'),
        npc(15, 14, 'trainer_f', 'Prüferin Selma', 'am_pruefung_7', 'right'),
        npc(34, 14, 'trainer_m', 'Prüfer Benno', 'am_pruefung_8', 'left')
      ],
      trigger: [trigger(25, 27, 'am_halle_ankunft')],
      gegenstaende: [ding(42, 6, 'Guter Trank', 2), ding(6, 29, 'Fangkristall', 3), ding(44, 28, 'Belebung', 1)]
    };
  })();

  // 2–6) Die fünf Prüfungsgebiete (gemeinsames, sicheres Grundmuster)
  function pruefung(id, opt) {
    var w = 46, h = 28, g = neu(w, h, opt.boden, opt.rand);
    flaeche(g, 17, 8, 11, 4, 'p');
    pfad(g, [[22, 12], [22, 25]]);
    pfad(g, [[4, 13], [41, 13]]);
    // Begegnungswiesen
    if (opt.begegnung) {
      flaeche(g, 5, 16, 7, 7, ',');
      flaeche(g, 34, 16, 7, 7, ',');
      flaeche(g, 4, 4, 5, 4, ',');
      flaeche(g, 36, 4, 5, 4, ',');
    }
    // kleine Landschaftsinseln (blockieren keine Wege)
    (opt.deko || []).forEach(function (p) { setz(g, p[0], p[1], p[2]); });
    setz(g, 22, 25, 'w');           // Rückwarp
    setz(g, 22, 22, 'w');           // Ankunft
    setz(g, 22, 19, 'w');           // Trigger
    NEUE[id] = {
      name: opt.name, biome: opt.biome, musik: opt.musik, mechanik: null, zeilen: zeilen(g),
      warps: [{ x: 22, y: 25, zu: 'meisterhalle', tx: opt.zielX, ty: opt.zielY, blick: 'down' }],
      npcs: [
        npc(24, 10, opt.figurGuide, opt.nameGuide, 'am_guide_' + opt.key),
        npc(19, 9, opt.figurLeiter, opt.nameLeiter, 'am_leiter_' + opt.key),
        npc(25, 9, 'alva', 'Prüfungstafel', 'am_tafel'),
        npc(7, 14, 'trainer_m', opt.trainer[0].name, 'am_' + opt.key + '_t1', 'right'),
        npc(13, 4, 'trainer_f', opt.trainer[1].name, 'am_' + opt.key + '_t2', 'right'),
        npc(37, 8, 'trainer_m', opt.trainer[2].name, 'am_' + opt.key + '_t3', 'left'),
        npc(9, 8, 'wache', opt.nameWaechter, 'am_' + opt.key + '_waechter'),
        npc(38, 14, 'mika', 'Mika', 'am_mika_' + opt.key, 'left'),
        npc(32, 10, 'dorf_f', opt.quest[0].name, 'am_' + opt.key + '_q1', 'left'),
        npc(4, 14, 'dorf_m', opt.quest[1].name, 'am_' + opt.key + '_q2', 'right'),
        npc(12, 9, 'dorf_m', opt.quest[2].name, 'am_' + opt.key + '_q3'),
        npc(41, 14, 'dorf_f', opt.quest[3].name, 'am_' + opt.key + '_q4', 'left')
      ],
      trigger: [trigger(22, 19, 'am_' + opt.key + '_ankunft')],
      gegenstaende: [
        ding(4, 24, opt.item1, 2), ding(42, 24, opt.item2, 1),
        ding(4, 8, 'Fangkristall', 2), ding(41, 3, 'Heiltrank', 2)
      ],
      begegnung: opt.begegnung, begegnungsRate: 0.09
    };
  }

  pruefung('am_feuerprobe', {
    key: 'feuer', name: 'Feuerprobe', biome: 'glut', musik: 'glut', boden: 'A', rand: 'V',
    zielX: 8, zielY: 6, figurGuide: 'bri', nameGuide: 'Hüterin Brasa', figurLeiter: 'bri', nameLeiter: 'Probenleiterin Flara', nameWaechter: 'Glutwächter',
    trainer: [{ name: 'Lehrling Kian' }, { name: 'Fackelträgerin Sena' }, { name: 'Schmied Bolko' }],
    quest: [{ name: 'Köchin Mira' }, { name: 'Kohlenjunge Tobi' }, { name: 'Wächterin Alin' }, { name: 'Alter Funke' }],
    item1: 'Heiltrank', item2: 'Guter Trank',
    begegnung: [[1, 13, 15, 16], [4, 15, 17, 8], [25, 12, 14, 18], [27, 13, 15, 16], [28, 12, 14, 14], [49, 13, 15, 12], [50, 14, 16, 8], [51, 12, 14, 10]],
    deko: [[10, 6, 'V'], [11, 6, 'V'], [10, 7, 'V'], [30, 21, 'V'], [31, 21, 'V'], [30, 22, 'V'], [15, 21, 'F'], [16, 21, 'F'], [28, 6, 'F']]
  });

  pruefung('am_pflanzenprobe', {
    key: 'pflanzen', name: 'Pflanzenprobe', biome: 'wald', musik: 'wald', boden: '.', rand: 'T',
    zielX: 18, zielY: 6, figurGuide: 'flora', nameGuide: 'Gärtnerin Kora', figurLeiter: 'flora', nameLeiter: 'Probenleiterin Sylvia', nameWaechter: 'Rankenwächter',
    trainer: [{ name: 'Gärtner Ole' }, { name: 'Kräuterhexe Rike' }, { name: 'Förster Malte' }],
    quest: [{ name: 'Bäckerin Lotte' }, { name: 'Kind Wim' }, { name: 'Imkerin Bea' }, { name: 'Alte Eiche' }],
    item1: 'Statuskraut', item2: 'Guter Trank',
    begegnung: [[3, 14, 16, 10], [10, 14, 17, 16], [12, 15, 18, 10], [14, 15, 18, 14], [15, 14, 17, 12], [43, 15, 18, 10], [44, 16, 18, 8], [137, 16, 19, 6], [1, 14, 16, 8], [26, 14, 16, 8], [46, 15, 17, 8]],
    deko: [[7, 6, 'T'], [8, 6, 'T'], [7, 7, 'T'], [33, 21, 'T'], [34, 21, 'T'], [33, 22, 'T'], [39, 7, '~'], [40, 7, '~'], [39, 8, '~'], [40, 8, '~']]
  });

  pruefung('am_wasserprobe', {
    key: 'wasser', name: 'Wasserprobe', biome: 'meer', musik: 'meer', boden: 's', rand: '~',
    zielX: 31, zielY: 6, figurGuide: 'maris', nameGuide: 'Hafenmeisterin Nerea', figurLeiter: 'maris', nameLeiter: 'Probenleiterin Wellina', nameWaechter: 'Flutwächter',
    trainer: [{ name: 'Schwimmer Timo' }, { name: 'Netzflickerin Suse' }, { name: 'Kapitän Bodo' }],
    quest: [{ name: 'Fischerin Anne' }, { name: 'Kind Ole' }, { name: 'Leuchtturmwart Udo' }, { name: 'Marktfrau Ria' }],
    item1: 'Belebung', item2: 'Guter Trank',
    begegnung: [[2, 17, 19, 8], [19, 17, 20, 16], [20, 18, 20, 8], [45, 16, 19, 12], [46, 16, 18, 14], [47, 17, 19, 12], [66, 17, 19, 10], [74, 18, 20, 8], [179, 17, 20, 8], [230, 16, 18, 8], [3, 16, 18, 8], [14, 17, 18, 8], [15, 16, 18, 8]],
    deko: [[12, 6, '~'], [13, 6, '~'], [12, 7, '~'], [30, 21, '~'], [31, 21, '~'], [30, 22, '~'], [40, 9, 'F'], [41, 9, 'F'], [12, 22, 'F']]
  });

  pruefung('am_frostprobe', {
    key: 'frost', name: 'Frostprobe', biome: 'schnee', musik: 'schnee', boden: 'S', rand: 'F',
    zielX: 7, zielY: 17, figurGuide: 'jorin', nameGuide: 'Eismeisterin Eira', figurLeiter: 'jorin', nameLeiter: 'Probenleiter Jorik', nameWaechter: 'Frostwächter',
    trainer: [{ name: 'Skiläufer Nils' }, { name: 'Eisfischerin Mara' }, { name: 'Schneebildhauer Onno' }],
    quest: [{ name: 'Suppenkoch Pelle' }, { name: 'Kind Frida' }, { name: 'Wollhändlerin Grete' }, { name: 'Schneefrau Ilse' }],
    item1: 'Heiltrank', item2: 'Belebung',
    begegnung: [[21, 22, 24, 10], [22, 23, 25, 6], [23, 22, 24, 14], [24, 22, 24, 14], [36, 23, 25, 10], [89, 22, 24, 10], [90, 23, 25, 8], [101, 22, 24, 10], [155, 23, 25, 8], [188, 23, 25, 6]],
    deko: [[10, 6, 'F'], [11, 6, 'F'], [10, 7, 'F'], [31, 7, 'F'], [32, 7, 'F'], [33, 8, 'F'], [16, 21, 'F'], [17, 21, 'F']]
  });

  pruefung('am_himmelsprobe', {
    key: 'himmel', name: 'Himmelsprobe', biome: 'himmel', musik: 'himmel', boden: '.', rand: 'T',
    zielX: 42, zielY: 17, figurGuide: 'aurel', nameGuide: 'Wolkenhüterin Zephira', figurLeiter: 'aurel', nameLeiter: 'Probenleiterin Aurora', nameWaechter: 'Himmelswächter',
    trainer: [{ name: 'Wolkenläufer Lio' }, { name: 'Sternendeuterin Nura' }, { name: 'Windreiter Falko' }],
    quest: [{ name: 'Sternekoch Bruno' }, { name: 'Kind Lumi' }, { name: 'Wolkenweberin Sanne' }, { name: 'Alter Wettermann' }],
    item1: 'Guter Trank', item2: 'Belebung',
    begegnung: [[5, 34, 36, 5], [7, 35, 36, 4], [9, 35, 36, 4], [33, 32, 35, 12], [34, 33, 36, 12], [37, 32, 35, 14], [38, 32, 34, 12], [39, 33, 35, 10], [56, 32, 34, 12], [74, 33, 35, 10], [83, 34, 36, 8], [129, 34, 36, 6]],
    deko: [[10, 6, 'K'], [11, 6, 'L'], [31, 21, 'K'], [16, 21, 'L'], [33, 7, 'L'], [7, 21, 'K']]
  });

  Object.keys(NEUE).forEach(function (id) { AL.KARTEN[id] = NEUE[id]; });
  // Neuer Warp auf dem Kristallmarkt zur Meisterhalle (hinten angehängt).
  AL.KARTEN.kristallmarkt.warps.push({ x: 27, y: 14, zu: 'meisterhalle', tx: 25, ty: 29, blick: 'up' });

  /* =====================================================================
     Personen
     ===================================================================== */
  Object.assign(AL.PERSONEN, {
    aurora: { name: 'Meisterin Aurora', farbe: '#ffe08a' },
    elara: { name: 'Chronistin Elara', farbe: '#c8b8f0' },
    brasa: { name: 'Hüterin Brasa', farbe: '#ff9a5c' },
    kora: { name: 'Gärtnerin Kora', farbe: '#8fe08a' },
    nerea: { name: 'Hafenmeisterin Nerea', farbe: '#7fd0f5' },
    eira: { name: 'Eismeisterin Eira', farbe: '#bfe9f2' },
    zephira: { name: 'Wolkenhüterin Zephira', farbe: '#ffe6a8' },
    flara: { name: 'Probenleiterin Flara', farbe: '#ffb38a' },
    sylvia: { name: 'Probenleiterin Sylvia', farbe: '#9ae08a' },
    wellina: { name: 'Probenleiterin Wellina', farbe: '#8fd8ff' },
    jorik: { name: 'Probenleiter Jorik', farbe: '#c8ecf5' },
    aurora2: { name: 'Probenleiterin Aurora', farbe: '#ffe08a' },
    pruefer1: { name: 'Prüfer Falk', farbe: '#ffb38a' },
    pruefer2: { name: 'Prüferin Tessa', farbe: '#ffb38a' },
    pruefer3: { name: 'Prüfer Orin', farbe: '#8fd8ff' },
    pruefer4: { name: 'Prüferin Hana', farbe: '#8fd8ff' },
    pruefer5: { name: 'Prüfer Milo', farbe: '#9ae08a' },
    pruefer6: { name: 'Prüferin Jarla', farbe: '#9ae08a' },
    pruefer7: { name: 'Prüferin Selma', farbe: '#ffe6a8' },
    pruefer8: { name: 'Prüfer Benno', farbe: '#ffe6a8' }
  });

  /* =====================================================================
     Skript-Bausteine
     ===================================================================== */
  var SK = AL.SKRIPTE;
  function S(w, t) { return { sprich: w, text: t }; }
  function D(t) { return { denken: t }; }
  function T(t) { return { text: t }; }
  function F(n) { return { flagge: n }; }
  function G(n, a) { return { geben: { gegenstand: n, anzahl: a || 1 } }; }
  function W(cond, dann, sonst) {
    var c = Object.assign({}, cond);
    c.dann = dann;
    if (sonst) c.sonst = sonst;
    return { wenn: c };
  }
  function K(art, name, team, hinter, belohnung, musik) {
    return { kampf: { art: art, name: name, team: team, hintergrund: hinter || 'wiese', musik: musik || 'kampf', belohnung: belohnung || 0 } };
  }
  function M(id, lv) { return { wesen: id, lv: lv }; }

  var AREAS = [];
  AREAS.push({
    key: 'feuer', name: 'Feuerprobe', siegel: 'Feuersiegel', guide: 'brasa', leiter: 'flara', waechter: 'am_feuer_wache',
    guideName: 'Hüterin Brasa', leiterName: 'Probenleiterin Flara', waechterName: 'Glutwächter',
    trainer: [{ key: 'am_feuer_t1', name: 'Lehrling Kian', figur: 'trainer_m', team: [M(25, 12), M(50, 13)] }, { key: 'am_feuer_t2', name: 'Fackelträgerin Sena', figur: 'trainer_f', team: [M(27, 14), M(49, 14), M(28, 15)] }, { key: 'am_feuer_t3', name: 'Schmied Bolko', figur: 'trainer_m', team: [M(28, 15), M(103, 16), M(1, 17)] }],
    quest: [{ key: 'am_feuer_q1', name: 'Köchin Mira', figur: 'dorf_f' }, { key: 'am_feuer_q2', name: 'Kohlenjunge Tobi', figur: 'dorf_m' }, { key: 'am_feuer_q3', name: 'Wächterin Alin', figur: 'dorf_f' }, { key: 'am_feuer_q4', name: 'Alter Funke', figur: 'aelter' }],
    ankunft: ['Die Feuerprobe empfängt dich mit warmer Luft und dem leisen Knacken der Glutsteine.', 'In der Mitte des Platzes steht eine steinerne Flamme. Kinder trainieren an ihr ihre ersten Aura-Kugeln.', D('Riolu wedelt aufgeregt mit dem Schweif. Hier riecht es nach Abenteuer und gerösteten Beeren.'), 'Eine Tafel erklärt: Drei Proben, ein Wächter, ein Siegel. Wer besteht, darf in der Meisterhalle antreten.'],
    guideA: ['Willkommen in der Feuerprobe! Ich bin Brasa und passe auf, dass hier niemand die Flamme aus Versehen umwirft.', 'Drei unserer Lehrlinge wollen dich prüfen. Sie sind jung, aber ihr Feuer brennt hell.', D('Das klingt nach einem fairen Anfang.'), 'Besiege die drei Lehrlinge und danach unseren Glutwächter. Erst dann zeigt dir Flara, was echte Meisterschaft bedeutet.', 'Nimm diese drei Tränke. In der Hitze braucht man sie schneller, als man denkt.'],
    guideB: ['Die Flamme tanzt heute besonders fröhlich. Das liegt bestimmt an deinem Besuch.', 'Wenn du ein Siegel hast, kannst du in der Meisterhalle die Prüfungen ablegen. Aurora wartet dort auf dich.'],
    waechterTexte: ['Halt! Ich bin der Glutwächter. Wer an mir vorbei will, muss mein Feuer aushalten.', 'Meine erste Runde ist noch vorsichtig. Zeig mir, dass du nicht gleich umfällst!', 'Nicht schlecht! Aber jetzt kommt meine wahre Glut. Bereit für Runde zwei?', 'Du hast mich zweimal beeindruckt. Nimm das Zeichen des Wächters und geh zu Flara!', 'Du hast mich schon bezwungen. Mein Feuer ruht jetzt und wärmt die Kräuterfür die Suppe.'],
    leiterTexte: ['Ich bin Flara. Der Glutwächter hat mir berichtet, dass du mutig und klug kämpfst.', 'Dann will ich selbst sehen, ob dein Team das Feuersiegel verdient. Los geht es!', 'Wunderbar! Das Feuersiegel gehört dir. Es leuchtet wie eine kleine Sonne in deiner Tasche.', 'Die Meisterhalle ist stolz auf dich. Und wer weiß: Vielleicht sehen wir uns beim großen Finale wieder!', 'Du trägst das Feuersiegel bereits. Bewahre es gut auf – und komm mal wieder zum Tee vorbei!'],
    mika: ['Mika ruft: „Da bist du ja! Ich habe die Feuerprobe zuerst gefunden. Natürlich.“', '„Die Flamme hier ist echt heiß. Kein Wunder, dass meine Kämpfe immer besser werden. Zeig mir, was du kannst!“', '„Schon wieder verloren? Langsam glaube ich, du hast einen geheimen Trainingsplan.“', '„Nimm ein paar Fangkristalle. Und beeil dich mit dem Siegel – ich will nicht allein in der Meisterhalle stehen!“', '„Wir sehen uns in der Meisterhalle. Ich übe schon mal meinen Siegestanz.“'],
    q1: ['Köchin Mira sucht Gewürzfunken für ihre berühmte Feuerpicknicksuppe.', 'Bring mir drei Glutbeeren aus dem hohen Gras. Sie leuchten rötlich, dann findest du sie sofort!', 'Perfekt! Die Suppe duftet schon nach Abenteuer. Hier, nimm zwei Heiltränke als Dankeschön.', 'Und grüß Riolu von mir. Es hat eben so sehnsüchtig in meine Richtung geschaut!'],
    q2: ['Kohlenjunge Tobi: „Ich habe beim Kohletragen meine Mutkarte verloren. Willst du mir helfen?“', '„Eigentlich wollte ich dich bitten, mich im Kampf zu prüfen. Wer gewinnt, bekommt meine ganze Kohle – also fast!“', '„Wow, du bist stark! Hier sind meine Ersparnisse und ein guter Trank für dein Team.“', '„Wenn ich groß bin, werde ich auch so ein Meister wie du. Oder zumindest ein richtig guter Kohlenbote!“'],
    q3: ['Wächterin Alin stellt dir ein Rätsel: „Was wärmt, ohne dass man es anfassen kann?“', '„Richtig: die Flamme! Fast hätte ich gedacht, du sagst ,die Sonne‘. Hier ist dein Preis.“', 'Alin drückt dir einen Fangkristall in die Hand. „Damit fängst du dir bestimmt einen feurigen Freund.“', 'Riolu schnuppert an dem Kristall und nickt zufrieden.'],
    q4: ['Alter Funke sitzt am Rand des Platzes und beobachtet die Funken, die aus den Steinen steigen.', '„Junge Leute glauben immer, Feuer sei nur laut und heiß. Dabei ist es auch geduldig, wie eine gute Suppe.“', '„Wenn du mal nicht weiterweißt: Schau auf die Tafel am Platz. Dort steht alles über den Weg zum Siegel.“', 'Er wirft dir ein Zwinkern zu und mummelt weiter an seinem warmen Kräutertee.']
  });
  AREAS.push({
    key: 'pflanzen', name: 'Pflanzenprobe', siegel: 'Pflanzensiegel', guide: 'kora', leiter: 'sylvia', waechter: 'am_pflanzen_wache',
    guideName: 'Gärtnerin Kora', leiterName: 'Probenleiterin Sylvia', waechterName: 'Rankenwächter',
    trainer: [{ key: 'am_pflanzen_t1', name: 'Gärtner Ole', figur: 'trainer_m', team: [M(12, 15), M(10, 16)] }, { key: 'am_pflanzen_t2', name: 'Kräuterhexe Rike', figur: 'trainer_f', team: [M(14, 17), M(15, 17), M(43, 18)] }, { key: 'am_pflanzen_t3', name: 'Förster Malte', figur: 'trainer_m', team: [M(17, 18), M(44, 18), M(3, 19)] }],
    quest: [{ key: 'am_pflanzen_q1', name: 'Bäckerin Lotte', figur: 'dorf_f' }, { key: 'am_pflanzen_q2', name: 'Kind Wim', figur: 'kind' }, { key: 'am_pflanzen_q3', name: 'Imkerin Bea', figur: 'dorf_f' }, { key: 'am_pflanzen_q4', name: 'Alte Eiche', figur: 'aelter' }],
    ankunft: ['Die Pflanzenprobe ist ein grüner Garten voller raschelnder Blätter und summender Bienen.', 'Eine große Sonnenblume dreht ihren Kopf zu dir, als würde sie dich begrüßen.', D('Riolu springt in eine Hecke und kommt mit einem einzelnen Blatt im Fell wieder heraus.'), 'Auf einer Tafel steht: „Wer geduldig sät, darf am Ende ernten.“'],
    guideA: ['Hallo! Ich bin Kora. Hier wächst jede Pflanze mit einer kleinen Geschichte – und jeder Trainer mit einer großen.', 'Drei unserer Gärtner wollen ihr Können beweisen. Sie kämpfen mit Ranke, Blatt und einer Portion Glück.', D('Pflanzen sind stark gegen Wasser und Fels. Das sollte ich im Kampf im Kopf behalten.'), 'Besiege die drei und stelle dich danach dem Rankenwächter. Sylvia gibt dir dann das Pflanzensiegel.', 'Hier, nimm etwas Statuskraut mit. Man weiß nie, wann ein Kratzer im Garten Ärger macht.'],
    guideB: ['Die Blumen blühen heute in allen Farben. Ich glaube, sie mögen dich.', 'Im hohen Gras findest du nur Auramon, die gerade in diese Grafik-Epoche passen. Schau genau hin!'],
    waechterTexte: ['Ich bin der Rankenwächter. Meine Wurzeln reichen tief – und meine Geduld noch tiefer.', 'Erste Runde: Ich teste, ob du schnell genug bist, bevor die Ranken zuschnappen!', 'Gut gekämpft! Jetzt wachsen meine Ranken doppelt so wild. Zweite Runde!', 'Du hast meine Wurzeln besiegt. Nimm das Wächterzeichen und geh zu Sylvia!', 'Meine Ranken ruhen. Setz dich ruhig in den Schatten, wenn dir danach ist.'],
    leiterTexte: ['Ich bin Sylvia. Der Rankenwächter sagt, du hast einen grünen Daumen für Kämpfe.', 'Dann lass uns ernten, was du gesät hast. Zeig mir dein Team!', 'Fantastisch! Das Pflanzensiegel ist dein. Es duftet ein bisschen nach frischem Gras.', 'In der Meisterhalle warten noch viele Prüfungen. Und vergiss nicht, ab und zu zu gießen – auch deine Freunde!', 'Du hast das Pflanzensiegel schon. Ich heb dir ein Stück Kuchen auf, wenn du wieder vorbeikommst.'],
    mika: ['Mika lacht: „Der Sternenwald war schön, aber dieser Garten ist ja riesig!“', '„Ich habe fast eine Biene umarmt. Zum Glück wollte sie nur Nektar. Genug geredet – lass uns kämpfen!“', '„Immer diese Niederlagen gegen dich! Aber ich werde mit jedem Mal besser, gib es zu.“', '„Hier, ein guter Trank. Und pass auf den Rankenwächter auf – der zwinkert beim Kämpfen!“', '„Bis zur Meisterhalle. Ich habe mir fest vorgenommen, dort nicht Letzte zu werden.“'],
    q1: ['Bäckerin Lotte sucht frische Beeren für ihren weltberühmten Blätterkuchen.', 'Im hohen Gras links und rechts vom Weg wachsen sie. Bring mir bitte drei Stück – aber iss nicht alle auf!', 'Wunderbar! Der Kuchen wird herrlich. Nimm diese drei Fangkristalle und einen Trank.', 'Riolu hat ein paar Krümel abbekommen. Es sieht sehr zufrieden aus.'],
    q2: ['Kind Wim: „Ich habe eine Mutprobe gemacht und will jetzt auch mal wie du kämpfen!“', '„Meine Mama sagt, ich bin noch klein. Aber mein Käfer ist riesig mutig. Kämpfst du mit mir?“', '„Du hast gewonnen! Das war der beste Kampf meines Lebens! Nimm meine Glücksmünze.“', '„Wenn ich groß bin, reise ich auch mit einem Riolu durch Auraland!“'],
    q3: ['Imkerin Bea fragt: „Welche Farbe haben die Blüten, die Bienen am liebsten besuchen?“', '„Fast! Aber die Sonnenblume am Platz ist die richtige Antwort. Schau sie dir an – sie ist ganz gelb.“', 'Zur Belohnung gibt es einen Statuskraut-Vorrat und ein Glas Honig für Riolu.', 'Riolu schleckt einmal am Löffel und dreht sich begeistert im Kreis.'],
    q4: ['Die alte Eiche ächzt im Wind. „Früher war hier alles nur Wald“, sagt eine Stimme aus dem Stamm.', '„Die Meisterschaft hat den Ort verändert. Aber die Wurzeln erinnern sich an jedes Kind, das hier gespielt hat.“', '„Wenn du ein Siegel hast, geh durch das Südtor zurück in die Meisterhalle. Aurora freut sich auf dich.“', 'Ein Blatt segelt auf deine Schulter. Riolu fängt es geschickt mit einer Pfote.']
  });
  AREAS.push({
    key: 'wasser', name: 'Wasserprobe', siegel: 'Wassersiegel', guide: 'nerea', leiter: 'wellina', waechter: 'am_wasser_wache',
    guideName: 'Hafenmeisterin Nerea', leiterName: 'Probenleiterin Wellina', waechterName: 'Flutwächter',
    trainer: [{ key: 'am_wasser_t1', name: 'Schwimmer Timo', figur: 'trainer_m', team: [M(19, 19), M(45, 19)] }, { key: 'am_wasser_t2', name: 'Netzflickerin Suse', figur: 'trainer_f', team: [M(20, 20), M(46, 21), M(66, 21)] }, { key: 'am_wasser_t3', name: 'Kapitän Bodo', figur: 'trainer_m', team: [M(47, 22), M(230, 22), M(2, 23)] }],
    quest: [{ key: 'am_wasser_q1', name: 'Fischerin Anne', figur: 'dorf_f' }, { key: 'am_wasser_q2', name: 'Kind Ole', figur: 'kind' }, { key: 'am_wasser_q3', name: 'Leuchtturmwart Udo', figur: 'aelter' }, { key: 'am_wasser_q4', name: 'Marktfrau Ria', figur: 'dorf_f' }],
    ankunft: ['Die Wasserprobe liegt an einer funkelnden Bucht. Möwen kreisen über dem Platz.', 'Aus den Brunnenbecken steigt kühler Dunst. Irgendwo plätschert ein kleiner Wasserfall.', D('Riolu schüttelt die Pfoten. Es mag Wasser – aber nur, wenn es nicht zu kalt ist.'), 'Die Tafel am Platz verspricht: „Wer die Flut nicht fürchtet, findet hier seinen Weg.“'],
    guideA: ['Willkommen, Landratte! Ich bin Nerea und halte hier alles über Wasser – im wahrsten Sinne des Wortes.', 'Drei Schwimmer und Netzflicker aus der Bucht wollen dich prüfen. Sie kämpfen schnell wie die Wellen.', D('Wasser ist stark gegen Feuer und Fels. Gut, dass ich kein Feuer-Auramon in der ersten Reihe habe.'), 'Besiege die drei und danach den Flutwächter. Wellina überreicht dir dann das Wassersiegel.', 'Hier sind drei Belebungen für den Notfall. Ein guter Kapitän hat immer Reserve an Bord.'],
    guideB: ['Die Möwen erzählen, du seist schon bei mehreren Prüfungen gewesen. Nicht schlecht!', 'Am hohen Gras am Strand siehst du, welche Auramon gerade hier leben. Jede Epoche bringt andere Gäste.'],
    waechterTexte: ['Ich bin der Flutwächter. Meine erste Welle kommt schnell – bist du bereit?', 'Die Brandung hat dich nicht umgeworfen. Doch jetzt kommt die Springflut!', 'Beeindruckend! Du schwimmst obenauf. Nimm das Wächterzeichen und geh zu Wellina.', 'Meine Flut ist gezähmt. Jetzt spüle ich nur noch Muscheln an den Strand.', 'Ruhiges Wasser. Perfekt für eine Pause, findest du nicht?'],
    leiterTexte: ['Ich bin Wellina. Der Flutwächter meint, du hättest Mut wie ein Leuchtturm in der Nacht.', 'Dann teste ich dein Gleichgewicht. Zeig mir, ob du das Wassersiegel wirklich verdienst!', 'Bravo! Das Wassersiegel gehört dir. Es schimmert wie eine ruhige Lagune.', 'Grüß die Meisterhalle von mir. Dort ist der Weg lang, aber du hast ja Ausdauer bewiesen.', 'Ach, du hast das Wassersiegel schon? Dann setz dich auf die Bank und genieße die Aussicht!'],
    mika: ['Mika winkt vom Steg: „Ich habe eine Muschel gefunden, die klingt wie ein Applaus für dich!“', '„Aber ich will trotzdem gewinnen. Los, zeig mir, was du am Strand gelernt hast!“', '„Puh, du bist echt stark geworden. Ich muss mir wohl einen neuen Trainingsplan ausdenken.“', '„Nimm zwei Fangkristalle. Am Strand findet man damit bestimmt ein Wassermon, das gut zu dir passt.“', '„Wir sehen uns in der Meisterhalle. Ich habe gehört, dort gibt es einen Brunnen, der besonders schön sein soll.“'],
    q1: ['Fischerin Anne hat ihr Netz im Sturm verloren und braucht Hilfe beim Einholen.', 'Kannst du mir drei Fangkristalle bringen? Damit fange ich die kleinen Fische, die sich in mein Netz verirrt haben.', 'Die Kristalle sind perfekt! Hier, nimm ein Paar Handschuhe – nein, Scherz – nimm einen guten Trank und etwas Geld.', 'Mit einem Zwinkern wirft sie dir noch einen kleinen Fisch zu. Riolu beäugt ihn misstrauisch.'],
    q2: ['Kind Ole baut eine Sandburg, doch eine Welle hat sie gerade umgestoßen.', '„Ich bin traurig. Willst du mich mit einem Kampf aufmuntern? Mein Sandkrabber ist stark!“', '„Wow, du hast gewonnen! Jetzt bin ich nicht mehr traurig. Hier ist mein schönster Muschelstein für dich.“', 'Ole baut sofort eine neue, noch größere Sandburg. Diesmal mit einem Turm für Riolu.'],
    q3: ['Leuchtturmwart Udo fragt: „Was zeigt ein Leuchtturm den Schiffen in der Nacht?“', '„Ja, das Licht! Sehr gut. Manche antworten ,den Weg nach Hause‘ – das ist auch richtig.“', 'Zur Belohnung schenkt er dir eine Belebung und einen Blick durch sein Fernrohr.', 'Durch das Fernrohr siehst du in der Ferne die Meisterhalle leuchten. Riolu will auch einmal durchschauen.'],
    q4: ['Marktfrau Ria verkauft Lieder in Flaschen. „Jede Flasche klingt ein bisschen anders, wenn man sie öffnet.“', '„Nimm eine Flasche als Glücksbringer. Wenn du nicht weiterweißt, hilft dir die Tafel am Platz immer weiter.“', '„Und wenn du ein Siegel hast, nichts wie zurück in die Meisterhalle!“', 'Die Flasche klimpert leise in deiner Tasche, als du weitergehst.']
  });
  AREAS.push({
    key: 'frost', name: 'Frostprobe', siegel: 'Frostsiegel', guide: 'eira', leiter: 'jorik', waechter: 'am_frost_wache',
    guideName: 'Eismeisterin Eira', leiterName: 'Probenleiter Jorik', waechterName: 'Frostwächter',
    trainer: [{ key: 'am_frost_t1', name: 'Skiläufer Nils', figur: 'trainer_m', team: [M(21, 25), M(24, 25)] }, { key: 'am_frost_t2', name: 'Eisfischerin Mara', figur: 'trainer_f', team: [M(23, 26), M(89, 27), M(155, 27)] }, { key: 'am_frost_t3', name: 'Schneebildhauer Onno', figur: 'trainer_m', team: [M(36, 27), M(101, 28), M(22, 29)] }],
    quest: [{ key: 'am_frost_q1', name: 'Suppenkoch Pelle', figur: 'dorf_m' }, { key: 'am_frost_q2', name: 'Kind Frida', figur: 'kind' }, { key: 'am_frost_q3', name: 'Wollhändlerin Grete', figur: 'dorf_f' }, { key: 'am_frost_q4', name: 'Schneefrau Ilse', figur: 'aelter' }],
    ankunft: ['Die Frostprobe glitzert wie ein Feld aus lauter kleinen Kristallen. Dein Atem wird zu weißem Nebel.', 'Trotz der Kälte ist der Platz gut besucht. Überall stehen Becher mit heißem Kakao.', D('Riolu kuschelt sich kurz an deinen Schal und tapst dann mutig weiter.'), 'Auf der Tafel steht: „Wer im Eis nicht zittert, trägt bald das Frostsiegel.“'],
    guideA: ['Brrr, willkommen! Ich bin Eira. Zieh dir lieber ein warmes Halstuch über – hier ist es das ganze Jahr über frostig.', 'Drei winterfeste Trainer wollen dich herausfordern. Sie kämpfen mit Eis, Schnee und jeder Menge Ausdauer.', D('Frost ist stark gegen Pflanze und Wind. Aber Feuer mag ich hier lieber nicht ins Freie lassen.'), 'Besiege die drei und danach den Frostwächter. Jorik gibt dir dann das Frostsiegel.', 'Nimm zwei Heiltränke und eine Belebung. In der Kälte ist Vorsorge das halbe Abenteuer.'],
    guideB: ['Deine Wangen sind ganz rot – das ist ein gutes Zeichen. Du hältst durch!', 'Wenn du ein Siegel hast, kannst du durch das Südtor zurück zur Meisterhalle. Dort ist es wenigstens etwas wärmer.'],
    waechterTexte: ['Ich bin der Frostwächter. Meine erste Kältewelle ist noch harmlos. Zeig mir, ob du stehen bleibst!', 'Du zitterst nicht einmal. Dann kommt jetzt der echte Schneesturm – Runde zwei!', 'Respekt! Du hast Eis und Schnee getrotzt. Nimm das Wächterzeichen und geh zu Jorik.', 'Meine Kälte ruht. Möchtest du einen Schneeball? Nur zur Erinnerung, versteht sich.', 'Du hast mich schon bezwungen. Setz dich an die Feuerstelle, dort ist es gemütlicher.'],
    leiterTexte: ['Ich bin Jorik. Der Frostwächter hat mir erzählt, dass du bei minus zwanzig Grad noch gelächelt hast.', 'Das muss ich selbst sehen. Zeig mir dein Team im Kampf – und dann gibt es das Frostsiegel!', 'Stark! Das Frostsiegel gehört dir. Es ist kühl, aber es wärmt dein Herz, wenn du es ansiehst.', 'Die Meisterhalle ist stolz auf dich. Vergiss nur nicht, dir unterwegs die Hände zu reiben!', 'Du hast das Frostsiegel bereits. Hier ist ein heißer Kakao – der geht immer.'],
    mika: ['Mika steht mit roter Nase am Rand des Platzes: „Es ist so kalt, dass meine Worte fast einfrieren!“', '„Aber das hält mich nicht vom Kämpfen ab. Los, bevor mir die Finger abfallen!“', '„Haha, meine Finger sind noch dran – und du hast gewonnen. Ich glaube, das nennt man einen fairen Tausch.“', '„Nimm eine Belebung. Und wenn du Jorik besiegst, sag ihm, dass sein Kakao weltklasse ist.“', '„Bis zur Meisterhalle! Ich wärme mich vorher noch ein bisschen am Feuer auf.“'],
    q1: ['Suppenkoch Pelle kocht einen Eintopf, der alle im Frostgebiet aufwärmt.', 'Mir fehlen noch drei Heiltränke für die älteren Leute. Bringst du mir welche? Dann bist du ein Held des Löffels!', 'Perfekt! Hier ist dein Lohn: ein guter Trank und ein Geheimtipp – im hohen Gras findest du Frost-Auramon.', 'Der Eintopf blubbert zufrieden. Riolu schnuppert und bekommt eine kleine Portion.'],
    q2: ['Kind Frida hat einen winzigen Schneemann gebaut, der aussieht wie ein Auramon.', '„Willst du gegen meinen Schneemann kämpfen? Er ist eigentlich ganz schön stark – behauptet er jedenfalls.“', '„Du hast gewonnen! Der Schneemann ist beeindruckt. Nimm diesen Fangkristall als Trostpreis.“', 'Frida baut dem Schneemann eine kleine Zipfelmütze. Riolu hilft beim Aufsetzen.'],
    q3: ['Wollhändlerin Grete fragt: „Was machen wir mit dem Schnee, wenn die Sonne kommt?“', '„Richtig, er schmilzt! Und was bleibt? Das Wasser. Du bist ja richtig schlau.“', 'Sie schenkt dir zwei Statuskräuter und ein Paar warme Socken – auch wenn du keine trägst.', 'Die Socken passen Riolu wie angegossen. Es sieht sehr zufrieden aus.'],
    q4: ['Schneefrau Ilse sitzt auf einer Bank und formt kleine Figuren aus Schnee.', '„Ich habe schon viele Abenteurer hier vorbeikommen sehen. Die meisten haben es bis zur Meisterhalle geschafft.“', '„Die Tafel am Platz zeigt dir den Weg. Und falls du ein Siegel hast: Südtor, dann runter von hier!“', 'Sie formt eine kleine Riolu-Figur und stellt sie neben die Bank.']
  });
  AREAS.push({
    key: 'himmel', name: 'Himmelsprobe', siegel: 'Himmelssiegel', guide: 'zephira', leiter: 'aurora2', waechter: 'am_himmel_wache',
    guideName: 'Wolkenhüterin Zephira', leiterName: 'Probenleiterin Aurora', waechterName: 'Himmelswächter',
    trainer: [{ key: 'am_himmel_t1', name: 'Wolkenläufer Lio', figur: 'trainer_m', team: [M(33, 33), M(38, 33), M(34, 34)] }, { key: 'am_himmel_t2', name: 'Sternendeuterin Nura', figur: 'trainer_f', team: [M(37, 34), M(39, 35), M(74, 35), M(56, 36)] }, { key: 'am_himmel_t3', name: 'Windreiter Falko', figur: 'trainer_m', team: [M(129, 35), M(83, 36), M(5, 36), M(9, 37)] }],
    quest: [{ key: 'am_himmel_q1', name: 'Sternekoch Bruno', figur: 'dorf_m' }, { key: 'am_himmel_q2', name: 'Kind Lumi', figur: 'kind' }, { key: 'am_himmel_q3', name: 'Wolkenweberin Sanne', figur: 'dorf_f' }, { key: 'am_himmel_q4', name: 'Alter Wettermann', figur: 'aelter' }],
    ankunft: ['Die Himmelsprobe schwebt hoch über den Wolken. Sanfte Winde tragen den Duft von Sternenblüten heran.', 'Die Steine des Platzes leuchten hell wie kleine Monde. Über dir ziehen Wolken in langsamen Kreisen.', D('Riolu dreht sich im Wind und bellt fröhlich in den Himmel hinauf.'), 'Die Tafel verspricht: „Wer den Himmel im Herzen trägt, besteht die höchste Prüfung.“'],
    guideA: ['Willkommen, Reisende! Ich bin Zephira und hüte die Wolken über diesem Ort.', 'Drei unserer besten Trainer wollen dich prüfen. Sie kämpfen mit Wind, Licht und einem Hauch von Sternenstaub.', D('Hier oben ist alles ein bisschen leichter – sogar meine Schritte fühlen sich an wie Fliegen.'), 'Besiege die drei und danach den Himmelswächter. Aurora gibt dir dann das Himmelssiegel.', 'Nimm zwei gute Tränke und eine Belebung. Die letzte Prüfung ist die schwerste – aber du schaffst das!'],
    guideB: ['Der Himmel lächelt heute. Ich glaube, das ist deinetwegen.', 'In der Meisterhalle warten die acht Prüfungen auf dich. Wenn du alle Siegel hast, öffnet Aurora das große Finale.'],
    waechterTexte: ['Ich bin der Himmelswächter. Meine erste Prüfung ist ein sanfter Windhauch. Zeig mir, ob du ihm standhältst!', 'Du stehst wie ein Berg. Dann entfessle ich jetzt den Sturm der zweiten Runde!', 'Großartig! Du hast den Himmel bezwungen. Nimm das Wächterzeichen und geh zu Aurora.', 'Mein Sturm ruht. Setz dich auf eine Wolke – na ja, fast jedenfalls.', 'Du hast mich schon bezwungen. Heute wehe ich nur noch die Sternenblüten trocken.'],
    leiterTexte: ['Ich bin Aurora, Probenleiterin hier oben. Der Himmelswächter sagt, du hättest Flügel aus Mut.', 'Das will ich sehen! Kämpfe gegen mich – und verdiene dir das Himmelssiegel!', 'Wunderbar! Das Himmelssiegel gehört dir. Es glänzt wie der erste Stern am Abendhimmel.', 'Nun hast du fünf Gebiete gesehen. In der Meisterhalle warten die Prüfer und das große Finale auf dich.', 'Du hast das Himmelssiegel schon. Dann schau mal nach den Sternen – oder hilf mir, die Wolken zu sortieren!'],
    mika: ['Mika ruft von einer Bank: „Hier oben kann man ja bis ans Ende der Welt sehen!“', '„Ich habe eine Sternschnuppe gesehen und mir gewünscht, dich zu besiegen. Mal sehen, ob das hilft!“', '„Hm, die Sternschnuppe war wohl etwas überlastet. Aber egal – das war ein großartiger Kampf!“', '„Nimm zwei Fangkristalle. Und wenn du Aurora besiegst, bin ich offiziell deine größte Bewunderin – also fast!“', '„Bis zur Meisterhalle! Ich muss mir noch die Haare richten, der Wind war gnadenlos.“'],
    q1: ['Sternekoch Bruno kocht eine Suppe aus Sternenblüten, die angeblich jeden Wunsch ein bisschen wahr macht.', 'Mir fehlen drei Fangkristalle, um die leuchtenden Zutaten einzufangen. Hilfst du mir?', 'Hier, nimm einen guten Trank und zwei Heiltränke. Und vergiss nicht: Wünsche sind wie Sterne – sie leuchten weiter!', 'Riolu bekommt einen Löffel Sternensuppe und leuchtet kurz selbst ein bisschen.'],
    q2: ['Kind Lumi zeigt stolz eine Laterne mit einem winzigen Stern darin.', '„Der Stern heißt Funke. Er will unbedingt einen Kampf sehen! Kämpfst du gegen mich?“', '„Du hast gewonnen! Funke leuchtet jetzt noch heller. Hier ist ein Fangkristall für dein Team.“', 'Lumi hängt die Laterne an deinen Rucksack. Sie bleibt für eine Weile an der Seite.'],
    q3: ['Wolkenweberin Sanne fragt: „Woraus sind die weichsten Decken der Welt gemacht?“', '„Genau: aus Wolken! Und ein kleines bisschen aus Freundschaft. Hier ist dein Preis.“', 'Sie schenkt dir eine Belebung und ein Tuch, das nach Sommerregen duftet.', 'Riolu rollt sich sofort in das Tuch ein und schaut nur noch mit den Ohren heraus.'],
    q4: ['Alter Wettermann schaut in den Himmel: „Morgen wird es sonnig. Übermorgen auch. Und danach? Auch sonnig!“', '„Wenn du ein Siegel hast, geh zurück in die Meisterhalle. Aurora wartet auf mutige Herausforderer wie dich.“', '„Und wenn du alle acht Prüfungen schaffst, erzählt man sich noch in hundert Jahren von deinem Team.“', 'Er wirft einen Blick auf Riolu. „Und von dir natürlich auch, kleiner Freund.“'],
  });
  // Weitere Personen automatisch aus den Gebietsdaten anlegen.
  AREAS.forEach(function (a) {
    AL.PERSONEN[a.guide] = { name: a.guideName, farbe: '#ffd166' };
    AL.PERSONEN[a.leiter] = { name: a.leiterName, farbe: '#ffd166' };
    AL.PERSONEN[a.waechter] = { name: a.waechterName, farbe: '#c8d4e8' };
    a.trainer.forEach(function (t) { AL.PERSONEN[t.key] = { name: t.name, farbe: '#9fd8ff' }; });
    a.quest.forEach(function (q) { AL.PERSONEN[q.key] = { name: q.name, farbe: '#b8e0a8' }; });
  });
  /* =====================================================================
     Skripte der fünf Prüfungsgebiete erzeugen
     ===================================================================== */
  function trainerSkript(flag, person, kampfname, vor, team, hinter, geld, item, anzahl, nach, schon) {
    return [
      W(F(flag), [S(person, schon)], [
        S(person, vor[0]), S(person, vor[1]),
        K('trainer', kampfname, team, hinter, geld, 'kampf'),
        F(flag), { geld: geld }, G(item, anzahl),
        S(person, nach[0]), S(person, nach[1]),
        S(person, 'Wenn du alle drei Trainer und den Wächter besiegt hast, gibt dir unsere Probenleitung das Gebietssiegel.')
      ])
    ];
  }

  var Q3 = {
    feuer: { frage: 'Was wärmt uns, ohne dass wir es anfassen können?', opt: ['Die Flamme', 'Ein Stein', 'Der Wind'], richtig: 0, richtigText: 'Richtig: die Flamme! Fast hätte ich gedacht, du sagst ,die Sonne‘.', falsch: 'Nicht ganz. Denk an das Feuer auf dem Platz – es tanzt und leuchtet.' },
    pflanzen: { frage: 'Welche Blume am Platz ist ganz gelb und dreht sich zur Sonne?', opt: ['Die Sonnenblume', 'Die Rose', 'Das Veilchen'], richtig: 0, richtigText: 'Genau, die Sonnenblume! Sie ist ganz gelb und schaut immer zur Sonne.', falsch: 'Schau dich auf dem Platz um: Die große gelbe Blume heißt Sonnenblume.' },
    wasser: { frage: 'Was zeigt ein Leuchtturm den Schiffen in der Nacht?', opt: ['Das Licht', 'Der Nebel', 'Ein Fisch'], richtig: 0, richtigText: 'Ja, das Licht! Manche antworten ,den Weg nach Hause‘ – das ist auch richtig.', falsch: 'Nicht ganz. Ein Leuchtturm sendet etwas Helles aus, das man von Weitem sieht.' },
    frost: { frage: 'Was passiert mit Schnee, wenn die Sonne kommt?', opt: ['Er schmilzt', 'Er friert', 'Er verschwindet'], richtig: 0, richtigText: 'Richtig, er schmilzt! Und was bleibt? Das Wasser. Du bist ja richtig schlau.', falsch: 'Überleg mal: Aus Schnee wird bei Wärme Wasser. Was passiert also?' },
    himmel: { frage: 'Woraus sind die weichsten Decken der Welt gemacht?', opt: ['Aus Wolken', 'Aus Sand', 'Aus Eisen'], richtig: 0, richtigText: 'Genau: aus Wolken! Und ein kleines bisschen aus Freundschaft.', falsch: 'Nicht ganz. Schau nach oben – dort schweben weiße, flauschige Dinge.' }
  };

  AREAS.forEach(function (a) {
    var k = a.key;
    // Ankunftstexte: Gedanken sind bereits als D(...) angelegt, Texte werden zu T(...).
    SK['am_' + k + '_ankunft'] = a.ankunft.map(function (z) {
      return typeof z === 'string' ? T(z) : z;
    });

    // Guide mit Erstgespräch und Wiederholung
    SK['am_guide_' + k] = [
      W({ nichtFlagge: 'am_' + k + '_guide' }, [
        S(a.guide, a.guideA[0]), S(a.guide, a.guideA[1]), a.guideA[2], S(a.guide, a.guideA[3]), S(a.guide, a.guideA[4]),
        F('am_' + k + '_guide'), { notiz: 'In der ' + a.name + ' warten drei Trainer und ein Wächter auf mich.' },
        G('Heiltrank', 3), G('Fangkristall', 3), G('Statuskraut', 1)
      ], [
        S(a.guide, a.guideB[0]), S(a.guide, a.guideB[1])
      ])
    ];

    // Drei Trainer
    a.trainer.forEach(function (t, i) {
      SK['am_' + k + '_t' + (i + 1)] = trainerSkript(
        'am_' + k + '_t' + (i + 1) + '_besiegt', t.key, t.name, [
          'Hallo! Ich bin ' + t.name + ' und trainiere hier in der ' + a.name + '.',
          'Ich habe lange auf einen Herausforderer wie dich gewartet. Zeig mir, was du kannst!'
        ], t.team, (i === 0 ? 'wiese' : i === 1 ? 'wald' : 'fels'), 350 + i * 150,
        i === 2 ? 'Guter Trank' : 'Heiltrank', i === 2 ? 2 : 1,
        ['Das war ein toller Kampf! Du hast mich wirklich überrascht.', 'Nimm diese Belohnung. Und sag Flara, Sylvia, Wellina, Jorik oder Aurora einen schönen Gruß von mir!'],
        'Du hast mich schon besiegt. Aber ich trainiere weiter, damit es beim nächsten Mal knapper wird!'
      );
    });

    // Wächter mit zwei Runden
    var w = a.waechterTexte;
    var wVor, wTrans, wLohn, wExtra, wSchon;
    if (w.length === 4) { wVor = [w[0]]; wTrans = w[1]; wLohn = w[2]; wExtra = null; wSchon = w[3]; }
    else if (k === 'pflanzen') { wVor = [w[0], w[1]]; wTrans = w[2]; wLohn = w[3]; wExtra = null; wSchon = w[4]; }
    else { wVor = [w[0]]; wTrans = w[1]; wLohn = w[2]; wExtra = w[3]; wSchon = w[4]; }
    var team1 = a.trainer[2].team.slice(0, 3);
    var team2 = a.trainer[2].team.concat([M(a.trainer[1].team[0].wesen, a.trainer[2].team[0].lv + 2)]);
    var wScript = [
      W(F('am_' + k + '_waechter'), [S(a.waechter, wSchon)], [
        W({ nichtFlagge: 'am_' + k + '_w1' }, [
          S(a.waechter, wVor[0]),
          wVor[1] ? S(a.waechter, wVor[1]) : S(a.waechter, 'Bereit für die erste Runde?'),
          K('trainer', a.waechterName, team1, a.key === 'himmel' ? 'himmel' : a.key === 'wasser' ? 'meer' : a.key === 'frost' ? 'schnee' : a.key === 'feuer' ? 'glut' : 'wald', 900, 'kampf'),
          F('am_' + k + '_w1'), { geld: 900 }, G('Heiltrank', 2),
          S(a.waechter, 'Das war erst der Anfang! Komm wieder, wenn du dich ausgeruht hast – dann zeige ich dir meine wahre Stärke.')
        ], [
          S(a.waechter, wTrans),
          K('trainer', a.waechterName, team2, a.key === 'himmel' ? 'himmel' : a.key === 'wasser' ? 'meer' : a.key === 'frost' ? 'schnee' : a.key === 'feuer' ? 'glut' : 'wald', 1600, 'boss'),
          F('am_' + k + '_waechter'), F('am_' + k + '_w1'), { geld: 1600 }, G('Guter Trank', 2), { effekt: 'blitz' },
          S(a.waechter, wLohn), wExtra ? S(a.waechter, wExtra) : S(a.waechter, 'Geh jetzt zu ' + a.leiterName + ' – sie erwartet dich bereits!')
        ])
      ])
    ];
    SK['am_' + k + '_waechter'] = wScript;

    // Gebietsleiter mit Siegel
    SK['am_leiter_' + k] = [
      W(F('am_' + k + '_siegel'), [S(a.leiter, a.leiterTexte[4])], [
        W({ nichtFlagge: 'am_' + k + '_waechter' }, [
          S(a.leiter, 'Zuerst musst du unseren Wächter besiegen. Er steht am linken Rand des Platzes und wartet auf dich.')
        ], [
          S(a.leiter, a.leiterTexte[0]), S(a.leiter, a.leiterTexte[1]),
          K('arena', a.leiterName, [
            M(a.trainer[2].team[0].wesen, a.trainer[2].team[0].lv + 2),
            M(a.trainer[1].team[1].wesen, a.trainer[2].team[0].lv + 3),
            M(a.trainer[2].team[2].wesen, a.trainer[2].team[2].lv + 3),
            M(a.trainer[2].team[0].wesen, a.trainer[2].team[0].lv + 5)
          ], a.key === 'himmel' ? 'himmel' : a.key === 'wasser' ? 'meer' : a.key === 'frost' ? 'schnee' : a.key === 'feuer' ? 'glut' : 'wald', 2200, 'arena'),
          F('am_' + k + '_siegel'), { geld: 2200 }, G('Guter Trank', 3), G('Belebung', 1), { geben: { wesen: a.key === 'feuer' ? 27 : a.key === 'pflanzen' ? 13 : a.key === 'wasser' ? 20 : a.key === 'frost' ? 23 : 39, lv: a.trainer[2].team[0].lv } },
          { effekt: 'blitz' }, { held: 'freude' },
          S(a.leiter, a.leiterTexte[2]), S(a.leiter, a.leiterTexte[3]),
          { notiz: a.siegel + ' erhalten! Weiter geht es in der Meisterhalle.' }
        ])
      ])
    ];

    // Mika-Freundschaftskampf
    SK['am_mika_' + k] = [
      W(F('am_mika_' + k + '_besiegt'), [S('mika', a.mika[4])], [
        S('mika', a.mika[0]), S('mika', a.mika[1]),
        K('trainer', 'Mika', [M('mikaStarter', a.trainer[1].team[0].lv + 1), M(a.trainer[0].team[0].wesen, a.trainer[0].team[0].lv + 2), M(a.trainer[1].team[0].wesen, a.trainer[1].team[0].lv)], 'wiese', 1200, 'kampf'),
        F('am_mika_' + k + '_besiegt'), { geld: 1200 }, G('Fangkristall', 3), G('Guter Trank', 1),
        S('mika', a.mika[2]), S('mika', a.mika[3])
      ])
    ];

    // Vier kleine Nebenaufgaben
    var q1 = a.quest[0].key, q2 = a.quest[1].key, q3 = a.quest[2].key, q4 = a.quest[3].key;
    SK['am_' + k + '_q1'] = [
      W(F('am_' + k + '_q1_fertig'), [S(q1, a.q1[3])], [
        W({ nichtFlagge: 'am_' + k + '_q1' }, [
          S(q1, a.q1[0]), S(q1, a.q1[1]), F('am_' + k + '_q1'), { notiz: 'Nebenaufgabe in der ' + a.name + ': Noch einmal mit ' + a.quest[0].name + ' sprechen.' }
        ], [
          S(q1, a.q1[2]), F('am_' + k + '_q1_fertig'), { geld: 500 }, G('Guter Trank', 2), G('Heiltrank', 2)
        ])
      ])
    ];
    SK['am_' + k + '_q2'] = [
      W(F('am_' + k + '_q2_fertig'), [S(q2, a.q2[3])], [
        S(q2, a.q2[0]), S(q2, a.q2[1]),
        K('trainer', a.quest[1].name, [M(a.trainer[0].team[0].wesen, a.trainer[0].team[0].lv + 1), M(a.trainer[1].team[0].wesen, a.trainer[0].team[0].lv + 2)], 'wiese', 650, 'kampf'),
        F('am_' + k + '_q2_fertig'), { geld: 650 }, G('Fangkristall', 4),
        S(q2, a.q2[2]), S(q2, a.q2[3])
      ])
    ];
    var r3 = Q3[k];
    var falsche = [];
    r3.opt.forEach(function (antwort, idx) {
      if (idx === r3.richtig) falsche.push({ text: antwort, dann: [
        S(q3, r3.richtigText), F('am_' + k + '_q3_fertig'), G('Statuskraut', 2), G('Belebung', 1), { geld: 450 },
        S(q3, 'Nimm diese Belohnung. Und wenn du ein Siegel hast: Ab in die Meisterhalle, dort wartet noch viel mehr auf dich!')
      ] });
      else falsche.push({ text: antwort, dann: [S(q3, r3.falsch)] });
    });
    SK['am_' + k + '_q3'] = [
      W(F('am_' + k + '_q3_fertig'), [S(q3, 'Du hast mein Rätsel schon gelöst. Ich habe gehört, du sammelst Siegel wie andere Leute Muscheln!')], [
        S(q3, a.q3[0]), S(q3, r3.frage), { waehle: falsche }
      ])
    ];
    SK['am_' + k + '_q4'] = [
      S(q4, a.q4[0]), S(q4, a.q4[1]), S(q4, a.q4[2]), S(q4, a.q4[3])
    ];
  });

  /* =====================================================================
     Meisterhalle: Ankunft, Aushang, Chronistin und Meisterin Aurora
     ===================================================================== */
  SK.am_halle_ankunft = [
    T('Die Meisterhalle ist ein weiter Platz voller Fahnen, Kristalllaternen und dem Lachen vieler Trainer.'),
    T('In der Mitte steht ein großer Brunnen. Aus fünf Toren weht ein jeweils eigener Duft: Rauch, Blätter, Salz, Schnee und Sternenblüten.'),
    D('Riolu dreht sich einmal im Kreis. Hier riecht es nach fünf Abenteuern auf einmal.'),
    T('Auf einer Bank sitzt eine Frau mit goldenem Umhang und einem Notizbuch. Sie nickt dir freundlich zu.'),
    T('Ein Schild erklärt: „Fünf Prüfungsgebiete, acht Prüfungen, eine Meisterin. Viel Glück, Herausforderer!“'),
    { flagge: 'am_halle_gesehen' }
  ];

  SK.am_halle_info = [
    S('elara', 'Willkommen in der Meisterhalle! Ich bin Elara und schreibe auf, was hier jeden Tag passiert.'),
    S('elara', 'Früher war dieser Platz ein einfacher Markt. Dann kam Meisterin Aurora und baute die fünf Prüfungstore.'),
    S('elara', 'Jedes Tor führt in ein eigenes Gebiet. Dort warten Trainer, ein Wächter und eine Probenleiterin mit einem Siegel.'),
    S('elara', 'Hast du ein Gebietssiegel, darfst du bei den acht Prüfern antreten. Jeder von ihnen kämpft mit einem anderen Schwerpunkt.'),
    S('elara', 'Wer alle acht Prüfungssiegel sammelt, darf Aurora zum großen Meisterkampf herausfordern. Das ist der Traum vieler Trainer!'),
    S('elara', 'Wenn du die fünf Tore sehen willst: Sie liegen im Norden, Westen und Osten des Platzes. Der Aushang neben Aurora erklärt alles genau.'),
    S('elara', 'Und vergiss nicht: In jedem Gebiet gibt es kleine Aufgaben. Die Menschen freuen sich über Hilfe – und du bekommst tolle Belohnungen.'),
    S('elara', 'Ich wünsche dir viel Glück. Und wenn du Meister wirst, schreibe ich deinen Namen in goldenen Buchstaben auf!')
  ];

  SK.am_tafel = [
    S('alva', 'Aushang der Aura-Meisterschaft: Fünf Gebiete, acht Prüfungen und ein großes Finale warten auf dich.'),
    S('alva', 'Wähle einen Eintrag. Ich lese ihn dir gerne vor!'),
    { waehle: [
      { text: 'Was ist die Aura-Meisterschaft?', dann: [
        T('Die Aura-Meisterschaft ist die höchste Prüfung für Trainer in Auraland. Sie ist freiwillig und läuft neben deiner Reise.'),
        T('Du sammelst in fünf Prüfungsgebieten je ein Gebietssiegel, trittst gegen acht Prüfer an und forderst am Ende Meisterin Aurora heraus.')
      ] },
      { text: 'Feuerprobe (Nordwest-Tor)', dann: [
        T('Die Feuerprobe liegt hinter dem Tor links oben. Drei Trainer, der Glutwächter und Probenleiterin Flara erwarten dich.'),
        T('Starke Wesen: Feuer- und Fels-Auramon. Nimm Wasser, Fels oder Erde mit, um die Flammen zu dämpfen.')
      ] },
      { text: 'Pflanzenprobe (Nord-Tor)', dann: [
        T('Die Pflanzenprobe liegt hinter dem mittleren Nordtor. Ein großer Garten mit hohem Gras und vielen Käfern.'),
        T('Drei Gärtner, der Rankenwächter und Probenleiterin Sylvia prüfen dich. Feuer und Wind sind hier besonders stark.')
      ] },
      { text: 'Wasserprobe (Nordost-Tor)', dann: [
        T('Die Wasserprobe liegt hinter dem Tor rechts oben. Eine sonnige Bucht mit Möwen und salziger Luft.'),
        T('Drei Trainer, der Flutwächter und Probenleiterin Wellina warten. Pflanze und Elektro verschaffen dir Vorteile.')
      ] },
      { text: 'Frostprobe (West-Tor)', dann: [
        T('Die Frostprobe liegt hinter dem Westtor. Schnee, Eis und heißer Kakao begleiten dich durch die Prüfung.'),
        T('Drei Trainer, der Frostwächter und Probenleiter Jorik stellen sich dir. Feuer und Fels sind hier gute Partner.')
      ] },
      { text: 'Himmelsprobe (Ost-Tor)', dann: [
        T('Die Himmelsprobe liegt hinter dem Osttor hoch über den Wolken. Die schwerste der fünf Prüfungen wartet dort.'),
        T('Drei Trainer, der Himmelswächter und Probenleiterin Aurora fordern dein ganzes Können. Bring starke Wesen mit Level 35 oder mehr mit!')
      ] },
      { text: 'Die acht Prüfungen', dann: [
        T('Die acht Prüfer stehen auf dem Platz verteilt. Jeder verlangt eine bestimmte Voraussetzung und ein anderes Siegel.'),
        T('Falk, Tessa, Orin, Hana, Milo, Jarla, Selma und Benno kämpfen mit immer stärkeren Teams. Nach jedem Sieg bekommst du ein Prüfungssiegel.')
      ] },
      { text: 'Zurück' }
    ] }
  ];

  SK.am_aurora = [
    W(F('am_meister'), [
      S('aurora', 'Da ist ja unsere Meisterin! Die Leute in der Halle sprechen immer noch von deinem großen Kampf.'),
      S('aurora', 'Riolu und du seid ein wunderbares Team. Wenn du magst, trainiere weiter – die Tore stehen dir immer offen.')
    ], [
      S('aurora', 'Willkommen in der Meisterhalle! Ich bin Aurora. Die Aura-Meisterschaft ist meine Idee – und du kannst sie bestehen.'),
      S('aurora', 'Fünf Prüfungsgebiete liegen hinter den Toren. In jedem Gebiet besiegt du drei Trainer, einen Wächter und die Probenleitung.'),
      W({ alle: [{ flagge: 'am_feuer_siegel' }, { flagge: 'am_pflanzen_siegel' }, { flagge: 'am_wasser_siegel' }, { flagge: 'am_frost_siegel' }, { flagge: 'am_himmel_siegel' }] }, [
        S('aurora', 'Du hast alle fünf Gebietssiegel! Die Prüfer werden dich mit offenen Armen empfangen.')
      ], [
        S('aurora', 'Noch fehlen dir Gebietssiegel. Schau auf den Aushang: Dort steht, welches Tor zu welchem Gebiet führt.')
      ]),
      S('aurora', 'Auf dem Platz stehen acht Prüfer. Jeder kämpft anders, und jeder gibt dir nach einem Sieg ein Prüfungssiegel.'),
      S('aurora', 'Die Prüfungen bauen aufeinander auf: Prüfer Falk im Süden des Platzes macht den Anfang, wenn du das Feuersiegel hast.'),
      S('aurora', 'Wenn du alle acht Prüfungssiegel besitzt, komm zu mir. Dann kämpfen wir um den Titel des Aura-Meisters!'),
      S('aurora', 'Nimm dir Zeit. Die Meisterschaft läuft nicht weg – und ein guter Trainer hetzt nicht.')
    ])
  ];
  /* =====================================================================
     Die acht Prüfungen in der Meisterhalle
     ===================================================================== */
  var PRUEFUNGEN = [
    { nr: 1, person: 'pruefer1', name: 'Prüfer Falk', flag: 'am_siegel1', bed: { flagge: 'am_feuer_siegel' }, lv: 'ab Lv 15',
      team: [M(25, 15), M(27, 16), M(4, 17)], hinter: 'glut', geld: 1500, item: 'Heiltrank', itemN: 3,
      gesperrt: ['Halt! Ich bin Prüfer Falk, der erste der acht. Ohne ein Gebietssiegel aus der Feuerprobe kann ich dich nicht antreten lassen.', 'Hol dir das Feuersiegel bei Flara. Dann zeige ich dir, was echtes Feuer ist!'],
      vor: ['Ah, das Feuersiegel! Sehr gut. Ich bin Falk und prüfe, ob du mit Hitze umgehen kannst.', 'Meine drei Feuerpartner brennen auf diesen Kampf. Los geht es!'],
      nach: ['Treffer versenkt! Dein Team arbeitet wie ein gut geöltes Getriebe.', 'Nimm das erste Prüfungssiegel und diese Tränke. Der nächste Prüfer wartet schon!'] },
    { nr: 2, person: 'pruefer2', name: 'Prüferin Tessa', flag: 'am_siegel2', bed: { flagge: 'am_siegel1' }, lv: 'ab Lv 18',
      team: [M(26, 18), M(28, 19), M(49, 19), M(1, 20)], hinter: 'glut', geld: 1700, item: 'Guter Trank', itemN: 2,
      gesperrt: ['Ich bin Tessa. Vor mir zittert jeder, der Prüfer Falk noch nicht besiegt hat.', 'Besiege zuerst Falk drüben am Brunnen. Danach darfst du dich mir stellen.'],
      vor: ['Falk hat mir erzählt, du seist stark. Ich teste das lieber selbst!', 'Meine Flammen tanzen schneller als die von Falk. Passt gut auf eure KP auf!'],
      nach: ['Heiß! Wirklich heiß gekämpft. Du hast dir das zweite Prüfungssiegel verdient.', 'Nimm diese guten Tränke. Und trink selbst mal was – du siehst ein bisschen geröstet aus!'] },
    { nr: 3, person: 'pruefer3', name: 'Prüfer Orin', flag: 'am_siegel3', bed: { flagge: 'am_pflanzen_siegel' }, lv: 'ab Lv 20',
      team: [M(10, 20), M(12, 21), M(14, 21), M(43, 22)], hinter: 'wald', geld: 1900, item: 'Statuskraut', itemN: 3,
      gesperrt: ['Halt, junger Setzling! Ich bin Orin. Ohne das Pflanzensiegel lasse ich dich nicht ins Beet.', 'Besiege Sylvia in der Pflanzenprobe. Sie gibt dir das Siegel, das du brauchst.'],
      vor: ['Das Pflanzensiegel! Sylvia hat nicht übertrieben – du hast einen grünen Daumen.', 'Meine Pflanzen kämpfen geduldig und zäh. Mal sehen, ob du durchhältst!'],
      nach: ['Wunderbar! Du hast meine Wurzeln nicht geknickt, sondern gestärkt.', 'Hier ist das dritte Prüfungssiegel und etwas Statuskraut für alle Fälle.'] },
    { nr: 4, person: 'pruefer4', name: 'Prüferin Hana', flag: 'am_siegel4', bed: { flagge: 'am_siegel3' }, lv: 'ab Lv 23',
      team: [M(11, 23), M(13, 24), M(15, 24), M(3, 25)], hinter: 'wald', geld: 2100, item: 'Guter Trank', itemN: 2,
      gesperrt: ['Ich bin Hana, die vierte Prüferin. Orin hat dich noch nicht ziehen lassen?', 'Besiege Prüfer Orin zuerst. Erst dann darfst du gegen meine Blüten antreten.'],
      vor: ['Orin sagt, du kämpfst wie ein Sommerregen – kräftig und erfrischend.', 'Meine Pflanzen sind noch eine Spur wilder. Zeig mir, ob du mithalten kannst!'],
      nach: ['Einfach blütenhaft! Das vierte Prüfungssiegel gehört dir.', 'Nimm zwei gute Tränke. Die nächsten Prüfer werden noch stärker!'] },
    { nr: 5, person: 'pruefer5', name: 'Prüfer Milo', flag: 'am_siegel5', bed: { flagge: 'am_wasser_siegel' }, lv: 'ab Lv 26',
      team: [M(19, 26), M(20, 27), M(46, 27), M(6, 28)], hinter: 'meer', geld: 2400, item: 'Belebung', itemN: 1,
      gesperrt: ['Hallo! Ich bin Milo, der Meermann unter den Prüfern. Ohne Wassersiegel bleibst du leider am Ufer.', 'Wellina in der Wasserprobe gibt dir das Wassersiegel. Dann sehen wir uns im Wasser!'],
      vor: ['Ein Wassersiegel! Dann bist du bereit für meine Flutwelle aus Wesen.', 'Keine Sorge, wir kämpfen fair. Aber nass wirst du trotzdem!'],
      nach: ['Pitsch, patsch, perfekt! Du schwimmst obenauf.', 'Das fünfte Prüfungssiegel ist dein. Nimm eine Belebung für die schweren Kämpfe mit!'] },
    { nr: 6, person: 'pruefer6', name: 'Prüferin Jarla', flag: 'am_siegel6', bed: { flagge: 'am_siegel5' }, lv: 'ab Lv 29',
      team: [M(233, 29), M(45, 30), M(66, 30), M(7, 31)], hinter: 'meer', geld: 2700, item: 'Guter Trank', itemN: 3,
      gesperrt: ['Ich bin Jarla. Milo lässt nur die Besten zu mir durch – also zeig mir sein Siegel!', 'Besiege Prüfer Milo zuerst. Danach darfst du meine Meereswesen herausfordern.'],
      vor: ['Milo hat Recht: Du hast Mut und Ausdauer. Genau das braucht ein guter Trainer.', 'Meine Wesen kommen aus den tiefsten Winkeln der Bucht. Tauche mit mir ein!'],
      nach: ['Das war eine wahre Sturzflut an Stärke! Ich bin beeindruckt.', 'Nimm das sechste Prüfungssiegel und drei gute Tränke. Jetzt wird es langsam eisig!'] },
    { nr: 7, person: 'pruefer7', name: 'Prüferin Selma', flag: 'am_siegel7', bed: { alle: [{ flagge: 'am_frost_siegel' }, { flagge: 'am_siegel6' }] }, lv: 'ab Lv 33',
      team: [M(21, 33), M(24, 34), M(89, 34), M(22, 35), M(23, 36)], hinter: 'schnee', geld: 3000, item: 'Belebung', itemN: 2,
      gesperrt: ['Ich bin Selma, die siebte Prüferin. Nur wer das Frostsiegel trägt und Jarla bezwungen hat, darf vor mich treten.', 'Hol dir das Frostsiegel bei Jorik und besiege Prüferin Jarla. Dann bringst du die nötige Härte mit.'],
      vor: ['Frostsiegel und Jarlas Empfehlung – du bist bereit für meine Eiszeit.', 'Meine Wesen kämpfen kalt und präzise. Halte deine KP gut im Blick!'],
      nach: ['Eiskalt geplant und warmherzig gekämpft. Das war großartig!', 'Nimm das siebte Prüfungssiegel und zwei Belebungen. Benno ist der letzte Prüfer – und der stärkste!'] },
    { nr: 8, person: 'pruefer8', name: 'Prüfer Benno', flag: 'am_siegel8', bed: { alle: [{ flagge: 'am_himmel_siegel' }, { flagge: 'am_siegel7' }] }, lv: 'ab Lv 37',
      team: [M(33, 37), M(34, 38), M(38, 38), M(39, 39), M(5, 40), M(7, 40)], hinter: 'himmel', geld: 3600, item: 'Guter Trank', itemN: 3,
      gesperrt: ['Ich bin Benno, der achte und letzte Prüfer. Vor mir bestehen nur Trainer mit Himmelssiegel und Selmas Siegel.', 'Besiege Selma und hol dir das Himmelssiegel aus der Himmelsprobe. Dann sehen wir uns zum großen Kräftemessen!'],
      vor: ['Alle Voraussetzungen erfüllt! Selma hat mir schon von dir vorgeschwärmt.', 'Meine Wesen stürmen wie ein Gewitter über den Platz. Zeig mir dein Bestes – das wird unser längster Kampf!'],
      nach: ['Du hast das Gewitter überstanden! Ich verneige mich vor deinem Team.', 'Das achte Prüfungssiegel gehört dir. Aurora wartet am Brunnen auf dich – das große Finale kann beginnen!'] }
  ];

  PRUEFUNGEN.forEach(function (p) {
    SK['am_pruefung_' + p.nr] = [
      W(F(p.flag), [S(p.person, 'Du hast mich bereits besiegt. Mein Prüfungssiegel trägst du stolz durch die Halle – und ich freue mich auf unseren nächsten Kampf!')], [
        W(p.bed, [
          S(p.person, p.vor[0]), S(p.person, p.vor[1]),
          K('trainer', p.name, p.team, p.hinter, p.geld, 'kampf'),
          F(p.flag), { geld: p.geld }, G(p.item, p.itemN), { effekt: 'blitz' },
          S(p.person, p.nach[0]), S(p.person, p.nach[1]),
          S(p.person, 'Jedes Prüfungssiegel leuchtet ein wenig heller, je mehr du sammelst. Du trägst jetzt ' + p.nr + ' davon bei dir.'),
          S(p.person, 'Nach allen acht Prüfungen wartet Meisterin Aurora am Brunnen auf den großen Meisterkampf.'),
          { notiz: 'Prüfungssiegel ' + p.nr + ' von ' + p.name + ' erhalten (' + p.lv + ').' }
        ], [ S(p.person, p.gesperrt[0]), S(p.person, p.gesperrt[1]) ])
      ])
    ];
  });

  /* =====================================================================
     Das große Finale der Aura-Meisterschaft
     ===================================================================== */
  SK.am_finale = [
    W(F('am_meister'), [
      S('aurora', 'Meisterin! Es ist immer wieder schön, dich zu sehen. Die Halle leuchtet heller, seit du den Titel trägst.'),
      S('aurora', 'Riolu ist übrigens ein hervorragender Vize-Meister. Es passt auf, dass niemand die Fahnen schief aufhängt!'),
      S('aurora', 'Wenn du irgendwann noch stärker werden willst: Die Prüfer und ich sind jederzeit für eine Revanche zu haben.')
    ], [
      W({ alle: [{ flagge: 'am_siegel1' }, { flagge: 'am_siegel2' }, { flagge: 'am_siegel3' }, { flagge: 'am_siegel4' }, { flagge: 'am_siegel5' }, { flagge: 'am_siegel6' }, { flagge: 'am_siegel7' }, { flagge: 'am_siegel8' }] }, [
        S('aurora', 'Acht Prüfungssiegel! Ich habe es geahnt, als ich dich das erste Mal gesehen habe.'),
        S('aurora', 'Der große Meisterkampf besteht aus zwei Runden. In der ersten Runde zeige ich dir meine Reisetruppe.'),
        S('aurora', 'In der zweiten Runde kämpfen wir mit meinem stärksten Team. Nur wer beide Runden gewinnt, darf sich Aura-Meister nennen.'),
        { held: 'ruhe' },
        S('aurora', 'Bist du bereit, Herausforderer? Dann lass uns den Platz zum Leuchten bringen!')
      ], [
        S('aurora', 'Für den großen Meisterkampf brauchst du alle acht Prüfungssiegel.'),
        S('aurora', 'Schau auf den Platz: Die Prüfer mit den goldenen Armbändern warten auf dich. Eins nach dem anderen!'),
        S('aurora', 'Und vergiss die fünf Prüfungsgebiete nicht – dort holst du dir die Gebietssiegel und viele neue Freunde.')
      ])
    ])
  ];
  // Finale nur starten, wenn alle acht Siegel da sind
  SK.am_finale = [
    W(F('am_meister'), [
      S('aurora', 'Meisterin! Es ist immer wieder schön, dich zu sehen. Die Halle leuchtet heller, seit du den Titel trägst.'),
      S('aurora', 'Riolu ist übrigens ein hervorragender Vize-Meister. Es passt auf, dass niemand die Fahnen schief aufhängt!'),
      S('aurora', 'Wenn du irgendwann noch stärker werden willst: Die Prüfer und ich sind jederzeit für eine Revanche zu haben.')
    ], [
      W({ alle: [{ flagge: 'am_siegel1' }, { flagge: 'am_siegel2' }, { flagge: 'am_siegel3' }, { flagge: 'am_siegel4' }, { flagge: 'am_siegel5' }, { flagge: 'am_siegel6' }, { flagge: 'am_siegel7' }, { flagge: 'am_siegel8' }] }, [
        S('aurora', 'Acht Prüfungssiegel! Ich habe es geahnt, als ich dich das erste Mal gesehen habe.'),
        S('aurora', 'Der große Meisterkampf besteht aus zwei Runden. In der ersten Runde zeige ich dir meine Reisetruppe.'),
        S('aurora', 'In der zweiten Runde kämpfen wir mit meinem stärksten Team. Nur wer beide Runden gewinnt, darf sich Aura-Meister nennen.'),
        { held: 'ruhe' },
        S('aurora', 'Bist du bereit, Herausforderer? Dann lass uns den Platz zum Leuchten bringen!'),
        K('boss', 'Meisterin Aurora', [M(13, 44), M(20, 45), M(24, 45), M(34, 46), M(39, 46), M(9, 47)], 'himmel', 5000, 'boss'),
        S('aurora', 'Was für ein Auftakt! Dein Team tanzt ja förmlich über den Platz.'),
        S('aurora', 'Aber jetzt kommt meine wahre Meisterrunde. Kein Zurück mehr – zeig mir alles, was du hast!'),
        { effekt: 'blitz' },
        K('boss', 'Meisterin Aurora', [M(38, 48), M(39, 49), M(9, 49), M(5, 49), M(7, 50), M(13, 50)], 'himmel', 8000, 'boss'),
        { effekt: 'blitz' }, { held: 'freude' },
        S('aurora', 'Du hast mich in beiden Runden besiegt. Damit bist du offiziell die neue Aura-Meisterin von Auraland!'),
        S('aurora', 'Die ganze Halle jubelt. Die Prüfer klatschen, die Kinder werfen Blütenblätter, und Riolu springt vor Freude in die Höhe.'),
        S('aurora', 'Nimm diese Belohnung: zehntausend Aura-Münzen, einen Vorrat an Tränken und Belebungen – und Zephyron, den Hüter des Himmels.'),
        S('aurora', 'Zephyron hat sich für dich entschieden. Es sagt, dein Herz sei leicht genug, um zu fliegen.'),
        F('am_meister'), { geld: 10000 }, G('Guter Trank', 10), G('Belebung', 5), G('Fangkristall', 15), { geben: { wesen: 400, lv: 45 } },
        { notiz: 'Aura-Meisterin geworden! Die Aura-Meisterschaft ist abgeschlossen.' },
        S('aurora', 'Der Titel bleibt für immer dein. Und wer weiß – vielleicht gründest du eines Tages deine eigene Meisterschaftshalle!')
      ], [
        S('aurora', 'Für den großen Meisterkampf brauchst du alle acht Prüfungssiegel.'),
        S('aurora', 'Schau auf den Platz: Die Prüfer mit den goldenen Armbändern warten auf dich. Eins nach dem anderen!'),
        S('aurora', 'Und vergiss die fünf Prüfungsgebiete nicht – dort holst du dir die Gebietssiegel und viele neue Freunde.')
      ])
    ])
  ];

  /* =====================================================================
     Übersicht
     ===================================================================== */
  AL.ERWEITERUNG2 = {
    name: 'Die Aura-Meisterschaft',
    karten: Object.keys(NEUE),
    neueKarten: Object.keys(NEUE).length,
    neueSkripte: 0, neueKaempfe: 0, neueTextfelder: 0, neueNpcs: 0, neueGegenstaende: 0,
    hinweis: 'Einstieg: neues Tor auf dem Kristallmarkt (Norden) oder über Meisterin Aurora in der Meisterhalle.'
  };
  // Zahlen aus den erzeugten Daten ermitteln (nur die neuen Skripte mit Präfix am_)
  (function () {
    var skripte = 0, kaempfe = 0, texte = 0;
    function zaehle(befehle) {
      for (var i = 0; i < befehle.length; i++) {
        var b = befehle[i];
        if (!b) continue;
        if (b.sprich || b.text != null || b.denken != null) texte++;
        if (b.kampf) kaempfe++;
        if (b.waehle) b.waehle.forEach(function (o) { if (o.dann) zaehle(o.dann); });
        if (b.wenn) { if (b.wenn.dann) zaehle(b.wenn.dann); if (b.wenn.sonst) zaehle(b.wenn.sonst); }
        if (b.fuehre && SK[b.fuehre]) zaehle(SK[b.fuehre]);
      }
    }
    Object.keys(SK).forEach(function (id) {
      if (id.indexOf('am_') !== 0) return;
      skripte++; zaehle(SK[id]);
    });
    AL.ERWEITERUNG2.neueSkripte = skripte;
    AL.ERWEITERUNG2.neueKaempfe = kaempfe;
    AL.ERWEITERUNG2.neueTextfelder = texte;
    Object.keys(NEUE).forEach(function (id) {
      AL.ERWEITERUNG2.neueNpcs += (NEUE[id].npcs || []).length;
      AL.ERWEITERUNG2.neueGegenstaende += (NEUE[id].gegenstaende || []).length;
    });
    if (AL.ERWEITERUNG) {
      AL.ERWEITERUNG.gesamt = {
        karten: 24 + Object.keys(NEUE).length,
        skripte: (AL.ERWEITERUNG2.neueSkripte || 0) + 43 + 99,
        kaempfe: (AL.ERWEITERUNG2.neueKaempfe || 0) + 27 + 37,
        textfelder: (AL.ERWEITERUNG2.neueTextfelder || 0) + 251 + 487,
        hinweis: 'Zwei optionale Nebenkampagnen: Der Klang der vier Tafeln und Die Aura-Meisterschaft.'
      };
    }
  })();
})();
