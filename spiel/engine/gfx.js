/* Auraland – Grafik: Kacheln, Figuren, Held, Umgebungseffekte.
   Alle Bilder werden beim Start aus lesbaren Zeichenfunktionen erzeugt.
   Keine externen Bilder außer den Heldendateien unter assets/held/. */
(function () {
  'use strict';
  var AL = window.AL;

  /* ---------- Farbpaletten der Gebiete (höchstens 24 Farben je Gebiet) ---------- */
  var BASIS = {
    g1: '#74c05b', g2: '#5aa64b', g3: '#93d874',     // Wiese: hell, dunkel, Glanz
    p1: '#dcc084', p2: '#bd9c5f',                     // Weg / Sand
    wa1: '#3f8ad0', wa2: '#7cc3ef', wa3: '#2a63a6',   // Wasser
    t1: '#2e7a44', t2: '#1c5333', t3: '#63c268',      // Baum
    tr: '#7b5233', tr2: '#5a3b26',                    // Stamm / Holz
    r1: '#9093a6', r2: '#63667c', r3: '#b3b6c7',      // Fels
    wall: '#f0e0c0', wall2: '#cdb48c',                // Hauswand
    roof: '#c8553d', roof2: '#8f3a2e', roof3: '#e87a5c', // Dach
    dark: '#232033',                                  // Umriss
    accent: '#ffd166',                                // Kristall / Licht
    eis: '#bfe9f2'
  };
  AL.PALETTEN = {
    wiese: BASIS,
    wald: Object.assign({}, BASIS, { g1: '#4f9d54', g2: '#3d8546', g3: '#6fbd63', t1: '#286b3c', t2: '#174a2c', t3: '#4fae5c', p1: '#c2a570', p2: '#9c7e50' }),
    klippe: Object.assign({}, BASIS, { g1: '#8cc06a', g2: '#6fa455', g3: '#aad986', p1: '#e3cf9a', p2: '#c4a873', wa1: '#2b7fc4', wa2: '#63b7ea', wa3: '#1c5b99', r1: '#a2a3ad', r2: '#74767f' }),
    meer: Object.assign({}, BASIS, { g1: '#d9c98f', g2: '#bfae76', g3: '#efe0aa', p1: '#e9d9a8', p2: '#cbb77e', wa1: '#2f86cf', wa2: '#7fd0f5', wa3: '#1f5fa3', r1: '#9a9ca8', r2: '#6c6e7c' }),
    schnee: Object.assign({}, BASIS, { g1: '#e8eef5', g2: '#c9d6e4', g3: '#ffffff', p1: '#b9c5d4', p2: '#98a6b9', wa1: '#6fa8d8', wa2: '#bfe3f7', wa3: '#4a7fb3', t1: '#4f6f73', t2: '#32504f', t3: '#e9f4fb', r1: '#8e97a8', r2: '#5e6779', r3: '#c0c9d8' }),
    glut: Object.assign({}, BASIS, { g1: '#7a4a3e', g2: '#5f372e', g3: '#9b5f47', p1: '#c98a54', p2: '#9c6540', wa1: '#e0562a', wa2: '#ffb347', wa3: '#9b2d1c', t1: '#4a3a3a', t2: '#2e2426', t3: '#8a5a3a', r1: '#6e5a55', r2: '#463837', r3: '#9a827a', wall: '#e8c9a8', wall2: '#b99674', roof: '#a63c2a', roof2: '#6f271c', roof3: '#d35c3e' }),
    fels: Object.assign({}, BASIS, { g1: '#8fa06a', g2: '#74855a', g3: '#a8b87e', p1: '#b8a988', p2: '#948468', r1: '#8f8f9c', r2: '#646474', r3: '#b0b0bc', t1: '#4f7a4a', t2: '#355734', t3: '#78a264' }),
    schatten: Object.assign({}, BASIS, { g1: '#5a5578', g2: '#454060', g3: '#726d92', p1: '#8a82a8', p2: '#6a6288', wa1: '#3f3a78', wa2: '#6a63b5', wa3: '#26224d', t1: '#3a3258', t2: '#241f3c', t3: '#6e5f9b', r1: '#6f6a86', r2: '#4b4760', r3: '#918ca8', wall: '#d8d2e8', wall2: '#aaa2c4', roof: '#6c4fa0', roof2: '#47306f', roof3: '#9272c9' }),
    himmel: Object.assign({}, BASIS, { g1: '#b8d98a', g2: '#9bc272', g3: '#d6efb0', p1: '#f3e3b5', p2: '#d4bf8c', wa1: '#7fb8ee', wa2: '#c9e8ff', wa3: '#5a90c9', t1: '#6fae7a', t2: '#4c8a5c', t3: '#e6f6b8', r1: '#e8dcc0', r2: '#b9ab90', r3: '#fff6e0', roof: '#e0b84a', roof2: '#a37f2e', roof3: '#f7dc7a', wall: '#fbf0da', wall2: '#d7c19c' })
  };

  /* ---------- Kacheln ---------- */
  var kachelCache = {};

  function neu16() {
    var c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return { c: c, x: x };
  }
  function px(x, farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b, w || 1, h || 1); }

  // malt eine einfache Bodenfläche mit ein paar Sprenkeln
  function boden(x, P, basis, sprenkel1, sprenkel2, saat, dichte) {
    px(x, basis, 0, 0, 16, 16);
    var r = AL.rng(saat);
    var n = dichte == null ? 7 : dichte;
    for (var i = 0; i < n; i++) {
      var a = Math.floor(r() * 16), b = Math.floor(r() * 16);
      px(x, r() < 0.5 ? sprenkel1 : sprenkel2, a, b, r() < 0.3 ? 2 : 1, 1);
    }
  }

  var KACHEL_ZEICHNER = {
    '.': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 6);
      if (saat % 5 === 0) { px(x, P.g3, 4, 5, 1, 2); px(x, P.g3, 10, 11, 1, 2); }
    },
    ',': function (x, P, f, z, saat) {
      boden(x, P, P.g2, P.g2, P.g1, saat, 4);
      // hohes Gras mit zwei Wiegebildern
      var w = f % 2 === 0 ? 0 : 1;
      var flecken = [[2, 3], [10, 2], [5, 9], [12, 8], [8, 12]];
      for (var i = 0; i < flecken.length; i++) {
        var a = flecken[i][0], b = flecken[i][1];
        px(x, P.g2, a + 1, b + 3, 1, 6);
        px(x, P.g3, a, b + 1 + (w ? 1 : 0), 1, 5);
        px(x, P.g3, a + 2, b + 2 - (w ? 1 : 0), 1, 5);
        px(x, P.t3, a + 1, b, 1, 2);
        px(x, P.g1, a + 3, b + 4, 1, 3);
      }
    },
    'w': function (x, P, f, z, saat) {
      boden(x, P, P.p1, P.p2, P.p1, saat, 8);
      px(x, P.p2, 0, 0, 2, 1); px(x, P.g1, 14, 15, 2, 1);
      px(x, P.p2, 15, 0, 1, 1); px(x, P.g1, 0, 15, 2, 1);
    },
    's': function (x, P, f, z, saat) {
      boden(x, P, P.p1, P.p2, '#f3dfae', saat, 9);
    },
    'S': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 6);
      if (saat % 4 === 0) { px(x, '#ffffff', 3, 4, 1, 1); px(x, '#ffffff', 9, 11, 2, 1); }
    },
    'p': function (x, P, f, z, saat) {
      px(x, P.p2, 0, 0, 16, 16);
      px(x, P.p1, 1, 1, 6, 6); px(x, P.p1, 9, 1, 6, 6);
      px(x, P.p1, 1, 9, 6, 6); px(x, P.p1, 9, 9, 6, 6);
      px(x, P.p2, 2, 2, 3, 1); px(x, P.p2, 10, 10, 3, 1);
      px(x, '#f0dcb0', 2, 6, 4, 1); px(x, '#f0dcb0', 10, 6, 4, 1);
    },
    'A': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 7);
      if (saat % 3 === 0) {
        px(x, f % 2 ? '#ffb347' : '#ff7a3c', 5 + (saat % 4), 8, 2, 1);
        px(x, '#ffd166', 5 + (saat % 4), 7, 1, 1);
      }
      if (saat % 5 === 0) px(x, P.dark, 11, 4, 2, 1);
    },
    'm': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 6);
      if (saat % 3 === 0) { px(x, P.t3, 4, 5, 3, 2); px(x, P.g2, 4, 7, 3, 1); }
    },
    'd': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 7);
      if (saat % 4 === 0) { px(x, P.g3, 6, 9, 2, 1); }
    },
    'E': function (x, P, f, z, saat) {
      px(x, '#b9e2ef', 0, 0, 16, 16);
      px(x, '#d9f4fc', 2, 3, 5, 1); px(x, '#d9f4fc', 9, 9, 4, 1);
      px(x, '#8fc4da', 12, 3, 2, 1); px(x, '#8fc4da', 3, 12, 3, 1);
      if (f % 4 === 1) px(x, '#ffffff', 10 + (saat % 3), 5, 2, 1);
    },
    'B': function (x, P, f, z, saat) {
      px(x, P.tr2, 0, 0, 16, 16);
      for (var i = 0; i < 4; i++) {
        px(x, i % 2 ? '#c08a52' : '#b07a46', 0, 1 + i * 4, 16, 3);
        px(x, P.tr, 2 + (i * 5) % 12, 2 + i * 4, 1, 1);
      }
      px(x, P.tr2, 0, 0, 16, 1); px(x, P.tr2, 0, 15, 16, 1);
    },
    '~': function (x, P, f, z, saat) {
      px(x, P.wa1, 0, 0, 16, 16);
      px(x, P.wa3, 0, 13, 16, 3);
      var o = f % 2 === 0 ? 0 : 4;
      px(x, P.wa2, (2 + o) % 16, 4, 5, 1); px(x, P.wa2, (10 + o) % 16, 9, 4, 1);
      px(x, P.wa2, 3, 5, 2, 1);
      if (f % 4 < 2) px(x, '#ffffff', (8 + o) % 16, 8, 1, 1);
    },
    'T': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 4);
      px(x, P.tr2, 6, 10, 4, 6);
      px(x, P.tr, 7, 10, 2, 5);
      // Krone
      px(x, P.dark, 2, 1, 12, 9);
      px(x, P.dark, 1, 2, 14, 7);
      px(x, P.dark, 3, 0, 10, 11);
      px(x, P.t2, 3, 2, 10, 7);
      px(x, P.t2, 2, 3, 12, 5);
      px(x, P.t1, 4, 2, 7, 5);
      px(x, P.t1, 3, 3, 4, 3);
      px(x, P.t3, 5, 2, 3, 1); px(x, P.t3, 8, 3, 2, 1); px(x, P.t3, 4, 4, 1, 1);
    },
    'F': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      px(x, P.dark, 2, 5, 12, 10);
      px(x, P.dark, 1, 7, 14, 6);
      px(x, P.r2, 3, 6, 10, 8);
      px(x, P.r1, 4, 5, 7, 5);
      px(x, P.r3, 5, 6, 4, 1); px(x, P.r3, 4, 7, 2, 1);
      px(x, P.r2, 9, 10, 3, 3);
    },
    'V': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      px(x, P.dark, 2, 3, 12, 12);
      px(x, P.dark, 1, 6, 14, 7);
      px(x, P.r2, 3, 5, 10, 9);
      px(x, P.r1, 4, 4, 7, 5);
      px(x, '#ff7a3c', 8, 9, 2, 2);
      px(x, '#ffd166', 8, 9, 1, 1);
      px(x, f % 2 ? '#ff9a3c' : '#ffd166', 10, 11, 1, 1);
    },
    'Z': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 4);
      px(x, P.tr2, 1, 4, 3, 11); px(x, P.tr, 2, 4, 1, 10);
      px(x, P.tr2, 12, 4, 3, 11); px(x, P.tr, 13, 4, 1, 10);
      px(x, P.tr, 0, 6, 16, 2); px(x, P.tr2, 0, 8, 16, 1);
      px(x, P.tr, 0, 11, 16, 2); px(x, P.tr2, 0, 13, 16, 1);
    },
    'K': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      var gl = f % 4 < 2;
      px(x, gl ? 'rgba(127,230,255,0.25)' : 'rgba(127,230,255,0.12)', 0, 0, 16, 16);
      px(x, P.dark, 5, 1, 6, 13); px(x, P.dark, 4, 3, 8, 9);
      px(x, '#63d6e8', 6, 2, 4, 11); px(x, '#63d6e8', 5, 4, 6, 7);
      px(x, '#c8f6ff', 7, 3, 2, 5);
      px(x, '#2f8fb0', 9, 7, 2, 5);
      px(x, P.accent, 7, 2, 1, 1);
      px(x, '#a9743f', 3, 13, 10, 2);
    },
    'I': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 2);
      px(x, P.dark, 3, 0, 10, 16);
      px(x, P.r2, 4, 0, 8, 16);
      px(x, P.r1, 5, 0, 3, 16);
      px(x, P.r3, 5, 0, 1, 16);
      px(x, P.r2, 0, 13, 16, 3);
      px(x, P.r3, 0, 13, 16, 1);
    },
    'L': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 4);
      var gl = f % 4 < 2;
      px(x, gl ? 'rgba(255,220,120,0.22)' : 'rgba(255,220,120,0.10)', 2, 0, 12, 12);
      px(x, P.tr2, 7, 6, 2, 10);
      px(x, P.dark, 4, 1, 8, 7);
      px(x, gl ? '#ffe38a' : '#ffc857', 5, 2, 6, 5);
      px(x, '#fff7cc', 6, 2, 2, 2);
      px(x, P.r2, 5, 13, 6, 3);
    },
    '*': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      var gl = f % 4 < 2;
      px(x, gl ? 'rgba(160,240,255,0.35)' : 'rgba(160,240,255,0.18)', 0, 0, 16, 16);
      px(x, P.dark, 6, 0, 4, 16); px(x, P.dark, 3, 5, 10, 6);
      px(x, '#9fe8ff', 7, 1, 2, 14); px(x, '#9fe8ff', 4, 6, 8, 4);
      px(x, '#e8fbff', 7, 3, 2, 4);
      px(x, '#59b7dc', 8, 9, 2, 5);
      px(x, P.accent, 7, 1, 1, 1);
    },
    '+': function (x, P, f, z, saat) {
      px(x, P.g1, 0, 0, 16, 16);
      var ph = f % 4;
      var strahl = ph < 2;
      x.fillStyle = strahl ? 'rgba(150,250,230,0.30)' : 'rgba(150,250,230,0.14)';
      x.beginPath(); x.arc(8, 8, strahl ? 7.5 : 5.5, 0, 6.3); x.fill();
      px(x, '#5fd6c0', 3, 3, 10, 10); px(x, '#9ff5e6', 4, 4, 8, 8);
      px(x, '#e9fff9', 7, 4, 2, 8); px(x, '#e9fff9', 4, 7, 8, 2);
      px(x, '#2e8f80', 3, 11, 10, 2); px(x, '#2e8f80', 11, 3, 2, 10);
    },
    '1': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      px(x, P.dark, 2, 4, 12, 10);
      px(x, P.r2, 3, 5, 10, 8);
      px(x, P.r1, 4, 5, 8, 3);
      px(x, P.r3, 4, 5, 8, 1);
      px(x, z ? '#8ff5a8' : '#3fc8d8', 6, 8, 4, 4);
      px(x, z ? '#e6ffe9' : '#b6f4fb', 6, 8, 2, 2);
    },
    '3': function (x, P, f, z, saat) {
      KACHEL_ZEICHNER['1'](x, P, f, z, saat);
      px(x, z ? '#ffd166' : '#ff7a5c', 7, 9, 1, 2);
      px(x, '#fff3c4', 7, 8, 1, 1);
    },
    '5': function (x, P, f, z, saat) {
      KACHEL_ZEICHNER['1'](x, P, f, z, saat);
      px(x, '#c08a52', 11, 5, 2, 2);
      px(x, P.tr2, 12, 4, 1, 3);
    },
    '2': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      if (z) {
        // offen: nur die Torpfosten
        px(x, P.r2, 0, 2, 3, 14); px(x, P.r3, 0, 2, 1, 14);
        px(x, P.r2, 13, 2, 3, 14); px(x, P.r3, 13, 2, 1, 14);
        return;
      }
      px(x, P.r2, 1, 2, 3, 14); px(x, P.r1, 1, 2, 1, 14);
      px(x, P.r2, 12, 2, 3, 14); px(x, P.r1, 12, 2, 1, 14);
      px(x, '#3a6f9e', 4, 4, 8, 12);
      px(x, '#63c6e8', 5, 5, 6, 10);
      px(x, '#b6f0ff', 6, 6, 2, 7);
      px(x, '#2a5378', 9, 8, 2, 6);
      px(x, P.accent, 7, 3, 2, 2);
    },
    '4': function (x, P, f, z, saat) {
      KACHEL_ZEICHNER['2'](x, P, f, z, saat);
      if (!z) { px(x, '#ffd166', 7, 5, 2, 3); px(x, '#fff3c4', 7, 6, 1, 1); }
    },
    'Q': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
      if (z) { px(x, P.r2, 0, 2, 2, 14); px(x, P.r2, 14, 2, 2, 14); return; }
      px(x, P.r2, 0, 2, 16, 14);
      px(x, P.r1, 1, 3, 14, 3); px(x, P.r1, 1, 9, 14, 3);
      px(x, P.r3, 1, 3, 14, 1); px(x, P.r3, 1, 9, 14, 1);
      px(x, P.dark, 7, 6, 2, 4);
    },
    'O': function (x, P, f, z, saat) {
      boden(x, P, P.g1, P.g2, P.g3, saat, 3);
    },
    'P': function (x, P, f, z, saat) {
      px(x, P.g1, 0, 0, 16, 16);
      px(x, P.r2, 1, 1, 14, 14);
      px(x, P.r1, 2, 2, 12, 12);
      px(x, P.r3, 3, 3, 10, 1);
      if (z) {
        px(x, '#8ff5a8', 5, 5, 6, 6); px(x, '#e6ffe9', 6, 6, 3, 2);
      } else {
        px(x, P.r2, 5, 5, 6, 6); px(x, P.dark, 5, 5, 6, 1); px(x, P.dark, 5, 10, 6, 1);
      }
    },
    '=': function (x, P, f, z, saat) {
      px(x, P.wa1, 0, 0, 16, 16);
      if (z) {
        var gl = f % 4 < 2;
        px(x, gl ? 'rgba(150,245,255,0.9)' : 'rgba(110,220,245,0.85)', 0, 2, 16, 12);
        px(x, 'rgba(255,255,255,0.8)', 0, 2, 16, 1);
        px(x, '#3b9fc4', 0, 13, 16, 1);
        px(x, '#3b9fc4', 7, 3, 2, 10);
        px(x, 'rgba(230,255,255,0.7)', (f % 2) * 6 + 2, 6, 5, 1);
      } else {
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 3, 16, 10);
      }
    },
    '?': function (x, P, f, z, saat) {
      if (z) {
        px(x, 'rgba(140,235,250,0.30)', 0, 0, 16, 16);
        px(x, '#7fe0f0', 2, 3, 12, 10); px(x, '#c8f6ff', 3, 4, 10, 4);
        px(x, '#3a9cb8', 2, 12, 12, 2);
        px(x, '#ffffff', 5 + (f % 2) * 3, 6, 2, 1);
      } else {
        boden(x, P, P.dark, P.g2, P.g3, saat, 4);
        px(x, 'rgba(140,235,250,0.15)', 4, 5, 8, 6);
      }
    },
    '>': function (x, P, f, z, saat) { windfeld(x, P, f, saat, '>'); },
    '<': function (x, P, f, z, saat) { windfeld(x, P, f, saat, '<'); },
    '^': function (x, P, f, z, saat) { windfeld(x, P, f, saat, '^'); },
    'v': function (x, P, f, z, saat) { windfeld(x, P, f, saat, 'v'); },
    'H': function (x, P, f, z, saat) {
      px(x, P.wall, 0, 0, 16, 16);
      px(x, P.wall2, 0, 0, 16, 1); px(x, P.wall2, 0, 15, 16, 1);
      px(x, P.tr2, 0, 0, 2, 16); px(x, P.tr2, 14, 0, 2, 16);
      px(x, P.tr, 0, 7, 16, 2);
      px(x, P.dark, 0, 0, 16, 1);
    },
    'h': function (x, P, f, z, saat) {
      KACHEL_ZEICHNER['H'](x, P, f, z, saat);
      px(x, P.tr2, 4, 3, 8, 6); px(x, '#7fc3e8', 5, 4, 6, 4);
      px(x, '#d9f2ff', 6, 4, 2, 2); px(x, P.tr, 7, 4, 1, 4);
    },
    'R': function (x, P, f, z, saat) {
      px(x, P.roof, 0, 0, 16, 16);
      for (var r = 0; r < 4; r++) {
        px(x, P.roof2, 0, r * 4 + 3, 16, 1);
        for (var k = 0; k < 4; k++) px(x, P.roof2, ((r % 2) * 4 + k * 8) % 16, r * 4, 1, 3);
        px(x, P.roof3, 1, r * 4 + 1, 5, 1);
      }
    },
    'D': function (x, P, f, z, saat) {
      px(x, P.wall2, 0, 0, 16, 16);
      px(x, P.dark, 2, 2, 12, 14);
      px(x, '#8a5a34', 3, 3, 10, 13);
      px(x, '#a9743f', 4, 4, 3, 11); px(x, '#6e4526', 9, 4, 3, 11);
      px(x, P.accent, 10, 9, 2, 2);
      px(x, P.tr2, 2, 1, 12, 2);
    },
    'W': function (x, P, f, z, saat) {
      px(x, '#3d4f86', 0, 0, 16, 16);
      px(x, '#566bb0', 1, 1, 6, 6); px(x, '#566bb0', 9, 9, 6, 6);
      px(x, '#8fa6e8', 2, 2, 2, 2); px(x, '#8fa6e8', 10, 10, 2, 2);
      px(x, P.accent, 7, 7, 2, 2);
      px(x, '#2a3763', 0, 15, 16, 1);
    },
    'X': function (x, P, f, z, saat) {
      px(x, '#6d4fa8', 0, 0, 16, 16);
      for (var r = 0; r < 4; r++) {
        px(x, '#4c3480', 0, r * 4 + 3, 16, 1);
        px(x, '#a98be0', 1, r * 4 + 1, 4, 1);
      }
      px(x, P.accent, 7, 5, 2, 4); px(x, '#fff3c4', 7, 6, 1, 2);
    },
    'Y': function (x, P, f, z, saat) {
      px(x, '#3d4f86', 0, 0, 16, 16);
      px(x, P.dark, 3, 3, 10, 13);
      px(x, '#63d6e8', 4, 4, 8, 12);
      px(x, '#c8f6ff', 5, 5, 2, 8);
      px(x, '#2f8fb0', 9, 8, 2, 8);
      px(x, P.accent, 7, 1, 2, 3);
    },
    'C': function (x, P, f, z, saat) {
      px(x, '#e9e4d8', 0, 0, 16, 16);
      px(x, '#c4bda9', 0, 5, 16, 1); px(x, '#c4bda9', 0, 11, 16, 1);
      px(x, '#c4bda9', 7, 0, 1, 5); px(x, '#c4bda9', 3, 6, 1, 5); px(x, '#c4bda9', 11, 6, 1, 5); px(x, '#c4bda9', 7, 12, 1, 4);
      px(x, '#a39b86', 0, 0, 16, 1);
    },
    'U': function (x, P, f, z, saat) {
      px(x, '#8a6ad0', 0, 0, 16, 16);
      for (var r = 0; r < 4; r++) {
        px(x, '#6447a3', 0, r * 4 + 3, 16, 1);
        px(x, '#c2a8f0', 2 + (r % 2) * 6, r * 4 + 1, 3, 1);
      }
    },
    'J': function (x, P, f, z, saat) {
      px(x, '#e9e4d8', 0, 0, 16, 16);
      px(x, P.dark, 2, 2, 12, 14);
      px(x, '#e0b84a', 3, 3, 10, 13);
      px(x, '#f7dc7a', 4, 4, 3, 11);
      px(x, '#a37f2e', 9, 6, 3, 10);
      px(x, '#fff3c4', 9, 9, 2, 2);
    }
  };

  function windfeld(x, P, f, saat, art) {
    px(x, P.g1, 0, 0, 16, 16);
    px(x, '#bfe9ff', 1, 1, 14, 14);
    px(x, '#e8f8ff', 2, 2, 12, 3);
    var o = (f % 4) * 2;
    for (var i = 0; i < 2; i++) {
      var a = 3 + ((i * 6 + o) % 12), b = 5 + i * 4;
      if (art === '^' || art === 'v') { var t = a; a = b; b = t; }
      px(x, '#5fb6e0', a, b, 2, 2);
      if (art === '>') { px(x, '#5fb6e0', a + 2, b - 1, 1, 4); px(x, '#5fb6e0', a - 1, b, 1, 2); px(x, '#5fb6e0', a - 1, b + 2, 1, 2); }
      if (art === '<') { px(x, '#5fb6e0', a - 1, b - 1, 1, 4); px(x, '#5fb6e0', a + 2, b, 1, 2); px(x, '#5fb6e0', a + 2, b + 2, 1, 2); }
      if (art === '^') { px(x, '#5fb6e0', a - 1, b + 2, 4, 1); px(x, '#5fb6e0', a, b, 2, 1); px(x, '#5fb6e0', a + 1, b - 1, 1, 1); }
      if (art === 'v') { px(x, '#5fb6e0', a - 1, b - 1, 4, 1); px(x, '#5fb6e0', a, b + 1, 2, 1); px(x, '#5fb6e0', a - 1, b, 1, 1); }
    }
    void saat;
  }

  /* Holt das Bild einer Kachel. zustand: true/false/null (z. B. Tor offen).
     Die Bilder werden zwischengespeichert. */
  AL.kachelBild = function (ch, biome, frame, zustand, cx, cy) {
    var zk = zustand ? 1 : 0;
    var key = ch + '|' + biome + '|' + (ch === ',' || ch === '~' || ch === 'K' || ch === 'L' || ch === '*' || ch === '+' ||
      ch === 'A' || ch === 'E' || ch === '=' || ch === '?' || ch === '>' || ch === '<' || ch === '^' || ch === 'v' ? (frame % 4) : 0) + '|' + zk;
    if (kachelCache[key]) return kachelCache[key];
    var k = neu16();
    var P = AL.PALETTEN[biome] || AL.PALETTEN.wiese;
    var zeichner = KACHEL_ZEICHNER[ch] || KACHEL_ZEICHNER['.'];
    var saat = ((cx || 0) * 31 + (cy || 0) * 17 + ch.charCodeAt(0) * 7) & 1023;
    if (ch === ',' || ch === '~' || ch === 'K' || ch === 'L' || ch === '*' || ch === '+' || ch === 'A' ||
        ch === 'E' || ch === '=' || ch === '?' || ch === '>' || ch === '<' || ch === '^' || ch === 'v') saat = (cx || 0) * 3 + (cy || 0) * 5;
    zeichner(k.x, P, frame || 0, !!zustand, saat);
    kachelCache[key] = k.c;
    return k.c;
  };

  AL.kachelnBekannt = function () { return Object.keys(KACHEL_ZEICHNER); };

  /* ---------- Schiebefels (Objekt, das über der Kachel liegt) ---------- */
  var felsBild = null;
  AL.schiebeFelsBild = function (biome) {
    if (felsBild) return felsBild;
    var k = neu16(), x = k.x, P = AL.PALETTEN[biome] || AL.PALETTEN.wiese;
    px(x, 'rgba(10,8,22,0.25)', 2, 13, 12, 3);
    px(x, P.dark, 2, 3, 12, 12);
    px(x, P.dark, 1, 5, 14, 8);
    px(x, P.r2, 3, 4, 10, 10);
    px(x, P.r1, 4, 3, 7, 6);
    px(x, P.r3, 5, 4, 3, 1); px(x, P.r3, 4, 5, 2, 1);
    px(x, P.r2, 9, 9, 3, 4);
    px(x, '#ffd166', 6, 7, 3, 1);
    felsBild = k.c;
    return felsBild;
  };

  /* ---------- Ambient-Effekte (Bildschirmkoordinaten) ---------- */
  var UMGEBUNG = {
    wiese: { art: 'pollen', farbe: '#fff3b0', anzahl: 16 },
    wald: { art: 'blatt', farbe: '#8fd36a', anzahl: 14 },
    klippe: { art: 'glanz', farbe: '#ffffff', anzahl: 14 },
    meer: { art: 'glanz', farbe: '#d9f4ff', anzahl: 18 },
    schnee: { art: 'schnee', farbe: '#ffffff', anzahl: 36 },
    glut: { art: 'glut', farbe: '#ffb347', anzahl: 22 },
    fels: { art: 'staub', farbe: '#e9dcc0', anzahl: 12 },
    schatten: { art: 'nebel', farbe: '#b39cf0', anzahl: 14 },
    himmel: { art: 'licht', farbe: '#fff3b0', anzahl: 20 }
  };
  AL.umgebungZeichnen = function (ctx, biome, t) {
    var u = UMGEBUNG[biome] || UMGEBUNG.wiese;
    var r = AL.rng(1234 + biome.length * 97);
    var B = AL.B, H = AL.H;
    ctx.save();
    for (var i = 0; i < u.anzahl; i++) {
      var sx = r() * B, sy = r() * H, sp = 0.4 + r() * 0.9, ph = r() * 6.28, gr = 1 + Math.floor(r() * 2);
      var tt = t / 1000;
      var x, y;
      if (u.art === 'blatt') { x = (sx + tt * 18 * sp + Math.sin(tt + ph) * 14) % B; y = (sy + tt * 26 * sp) % H; ctx.fillStyle = u.farbe; ctx.globalAlpha = 0.75; ctx.fillRect(x, y, 3, 2); ctx.fillRect(x + 1, y + (Math.sin(tt * 3 + ph) > 0 ? 1 : -1), 2, 1); }
      else if (u.art === 'schnee') { x = (sx + Math.sin(tt * 0.8 + ph) * 18) % B; y = (sy + tt * 22 * sp) % H; ctx.fillStyle = u.farbe; ctx.globalAlpha = 0.8; ctx.fillRect(x, y, gr === 1 ? 1 : 2, gr === 1 ? 1 : 2); }
      else if (u.art === 'glut') { x = (sx + Math.sin(tt * 1.3 + ph) * 10) % B; y = ((sy - tt * 28 * sp) % H + H) % H; ctx.fillStyle = i % 3 ? u.farbe : '#ff7a3c'; ctx.globalAlpha = 0.7; ctx.fillRect(x, y, 2, 2); }
      else if (u.art === 'glanz') { x = sx; y = H * 0.45 + sy * 0.55; ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(tt * 1.7 + ph)); ctx.fillStyle = u.farbe; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 1, y - 1, 1, 3); }
      else if (u.art === 'nebel') { x = (sx + tt * 8 * sp) % B; y = sy; ctx.globalAlpha = 0.10 + 0.08 * Math.sin(tt + ph); ctx.fillStyle = u.farbe; ctx.fillRect(x, y, 18, 3); }
      else if (u.art === 'staub') { x = (sx + Math.sin(tt * 0.5 + ph) * 22) % B; y = (sy + Math.cos(tt * 0.4 + ph) * 10 + H) % H; ctx.globalAlpha = 0.45; ctx.fillStyle = u.farbe; ctx.fillRect(x, y, 1, 1); }
      else { x = (sx + Math.sin(tt * 0.6 + ph) * 16 + B) % B; y = ((sy - tt * 9 * sp) % H + H) % H; ctx.globalAlpha = 0.45 + 0.3 * Math.sin(tt * 2 + ph); ctx.fillStyle = u.farbe; ctx.fillRect(x, y, u.art === 'licht' ? 2 : 1, u.art === 'licht' ? 2 : 1); }
    }
    ctx.restore();
  };

  /* ---------- Tageszeit-Tönung (Morgen, Tag, Abend, Nacht) ---------- */
  AL.toenung = function (ctx, t) {
    // wechselt langsam (jede Minute etwa eine Stufe)
    var phasen = [
      { f: 'rgba(255,214,150,0.06)' },   // Morgen
      { f: null },                       // Tag
      { f: 'rgba(255,140,80,0.07)' },    // Abend
      { f: 'rgba(40,40,110,0.10)' }      // Nacht
    ];
    var p = phasen[Math.floor(t / 45000) % 4];
    if (p.f) { ctx.save(); ctx.fillStyle = p.f; ctx.fillRect(0, 0, AL.B, AL.H); ctx.restore(); }
  };

  /* ---------- Figuren (Personen in der Oberwelt) ---------- */
  // Jede Figur ist eine kleine, immer gleich gebaute Person mit eigener Frisur,
  // Kleidung und Kopfbedeckung. Gezeichnet wird 20×28, Füße unten in der Mitte.
  AL.FIGUREN = {
    mika:      { haut: '#f4cba4', haar: '#e0563c', frisur: 'pony', oben: '#d8453a', unten: '#333a5c', schal: '#ffd166', augen: '#2a2438' },
    oda:       { haut: '#eec6a0', haar: '#b8b6c4', frisur: 'dutt', oben: '#7a5a8f', unten: '#4a3f63', schuerze: '#e8d9b8', augen: '#2a2438' },
    veyr:      { haut: '#e6dcd6', haar: '#7c7f96', frisur: 'kurz', oben: '#3a3d55', unten: '#2b2d42', mantel: '#6a6c86', hut: { art: 'kapuze', farbe: '#5a5c75' }, augen: '#c8c8dc' },
    jule:      { haut: '#f0c8a2', haar: '#5a3a2a', frisur: 'kurz', oben: '#2f3d6b', unten: '#232c4f', hut: { art: 'kappe', farbe: '#2f3d6b' }, knopf: '#d8b24a', augen: '#2a2438' },
    quirin:    { haut: '#f2cba6', haar: '#d9d4c8', frisur: 'wuschel', oben: '#e9e6dc', unten: '#6a5a44', brille: true, augen: '#2a2438' },
    pim:       { haut: '#f6cfa8', haar: '#8a5a34', frisur: 'kurz', oben: '#5fb66a', unten: '#4a5f8a', hut: { art: 'kappe', farbe: '#7a4a2a' }, rucksack: '#c97a3a', klein: true, augen: '#2a2438' },
    flora:     { haut: '#f6d0ac', haar: '#3f8a4a', frisur: 'lang', oben: '#4fae5a', unten: '#3e7a48', kleid: true, hut: { art: 'blume', farbe: '#f7a8c8' }, augen: '#2a2438' },
    tobias:    { haut: '#e8c09a', haar: '#e8d36a', frisur: 'kurz', oben: '#5ab0d8', unten: '#4a5568', hut: { art: 'muetze', farbe: '#f0c419' }, schal: '#e0563c', augen: '#2a2438' },
    maris:     { haut: '#d8b08c', haar: '#2f5f8a', frisur: 'lang', oben: '#3f7fbf', unten: '#274a78', kleid: true, hut: { art: 'kappe', farbe: '#e9eef5' }, augen: '#2a2438' },
    jorin:     { haut: '#f2d2b4', haar: '#e9eef5', frisur: 'kurz', oben: '#8fc3e0', unten: '#4a5a78', hut: { art: 'kapuze', farbe: '#e9eef5' }, augen: '#2a2438' },
    bri:       { haut: '#e8b48c', haar: '#ff7a3c', frisur: 'pony', oben: '#a63c2a', unten: '#4a2a2a', schuerze: '#f0b04a', augen: '#2a2438' },
    gneis:     { haut: '#d9b08c', haar: '#6a5a4a', frisur: 'kurz', oben: '#8a6a4a', unten: '#5a4634', hut: { art: 'helm', farbe: '#b0a898' }, bart: '#6a5a4a', augen: '#2a2438' },
    nyx:       { haut: '#d8c8e0', haar: '#3a2f5a', frisur: 'lang', oben: '#4a3a78', unten: '#2a2248', mantel: '#2f2552', hut: { art: 'kapuze', farbe: '#3a2f5a' }, augen: '#ffd166' },
    aurel:     { haut: '#f0d0b0', haar: '#f0c040', frisur: 'wuschel', oben: '#e8d9a8', unten: '#8a7440', mantel: '#fff3c4', hut: { art: 'krone', farbe: '#ffd166' }, augen: '#2a2438' },
    ordnung:   { haut: '#e0d0c8', haar: '#55576a', frisur: 'kurz', oben: '#6a6c7a', unten: '#40424f', mantel: '#7a7c8c', hut: { art: 'kapuze', farbe: '#6a6c7a' }, augen: '#2a2438' },
    trainer_m: { haut: '#eec4a0', haar: '#4a3a2a', frisur: 'kurz', oben: '#3f9a8a', unten: '#3a3f55', hut: { art: 'kappe', farbe: '#e9e4d0' }, augen: '#2a2438' },
    trainer_f: { haut: '#f4cca8', haar: '#b05a3a', frisur: 'lang', oben: '#e07a9a', unten: '#5a4a6a', hut: { art: 'stroh', farbe: '#e9d08a' }, augen: '#2a2438' },
    dorf_m:    { haut: '#eec4a0', haar: '#5a4634', frisur: 'kurz', oben: '#6a8ab0', unten: '#4a4438', augen: '#2a2438' },
    dorf_f:    { haut: '#f4cca8', haar: '#a05a3a', frisur: 'dutt', oben: '#c07ab0', unten: '#5a4a5a', kleid: true, augen: '#2a2438' },
    kind:      { haut: '#f6d0ac', haar: '#e0c060', frisur: 'wuschel', oben: '#f0c040', unten: '#4a6a9a', klein: true, augen: '#2a2438' },
    aelter:    { haut: '#e8c8a8', haar: '#e0e0e8', frisur: 'kurz', oben: '#7a8a6a', unten: '#4a4a4a', bart: '#f0f0f0', stock: true, augen: '#2a2438' },
    haendler:  { haut: '#f0c8a4', haar: '#6a4a2a', frisur: 'kurz', oben: '#d9a45e', unten: '#5a4634', hut: { art: 'kappe', farbe: '#8a5a34' }, schuerze: '#f0e0c0', augen: '#2a2438' },
    wache:     { haut: '#eec4a0', haar: '#4a3a2a', frisur: 'kurz', oben: '#8a8f9a', unten: '#4a4f5a', hut: { art: 'helm', farbe: '#c0c4cc' }, augen: '#2a2438' },
    lieke:     { haut: '#f0c8a2', haar: '#6a4a2a', frisur: 'dutt', oben: '#6f9a5a', unten: '#4a5a3a', schuerze: '#e8e0b8', augen: '#2a2438' },
    finn:      { haut: '#f6d0ac', haar: '#8a5a34', frisur: 'kurz', oben: '#4f9ad8', unten: '#3a4a6a', hut: { art: 'kappe', farbe: '#d8452a' }, klein: true, augen: '#2a2438' },
    ria:       { haut: '#eec8a4', haar: '#c8c8d8', frisur: 'lang', oben: '#7fb8c8', unten: '#4a6a78', hut: { art: 'stroh', farbe: '#e9d08a' }, augen: '#2a2438' },
    bruno:     { haut: '#e8b890', haar: '#d8d8e0', frisur: 'kurz', oben: '#3f6a9a', unten: '#3a3f4a', bart: '#e0e0e8', hut: { art: 'kappe', farbe: '#e9d08a' }, augen: '#2a2438' },
    torben:    { haut: '#f0d0b0', haar: '#8a6a4a', frisur: 'kurz', oben: '#8a9a8a', unten: '#4a4a4a', hut: { art: 'helm', farbe: '#c0c4cc' }, augen: '#2a2438' },
    oskar:     { haut: '#e0a878', haar: '#3a2a1a', frisur: 'kurz', oben: '#8a4a3a', unten: '#4a3a2a', schuerze: '#5a4634', bart: '#4a3a2a', augen: '#2a2438' },
    mira:      { haut: '#f0c8a0', haar: '#b8863a', frisur: 'pony', oben: '#b0a070', unten: '#5a5040', augen: '#2a2438' },
    ela:       { haut: '#d8c0d0', haar: '#3a2f4a', frisur: 'lang', oben: '#5a4a7a', unten: '#2f2848', mantel: '#3a3058', augen: '#b0a0e0' },
    alva:      { haut: '#f0d0b0', haar: '#c0b0d0', frisur: 'dutt', oben: '#7a6aa0', unten: '#4a3f68', kleid: true, hut: { art: 'blume', farbe: '#f2d24a' }, augen: '#2a2438' },
    lyra:      { haut: '#f4c8a4', haar: '#7a3a5a', frisur: 'lang', oben: '#8a5ab8', unten: '#4a3a68', kleid: true, hut: { art: 'blume', farbe: '#f0c86a' }, augen: '#2a2438' },
    timo:      { haut: '#ecc4a0', haar: '#8f929e', frisur: 'kurz', oben: '#3f5f8a', unten: '#2f3f5a', mantel: '#5a7aa8', hut: { art: 'muetze', farbe: '#2f4a6a' }, augen: '#2a2438' },
    mare:      { haut: '#f0c8a2', haar: '#b8542a', frisur: 'dutt', oben: '#2f8a8a', unten: '#3a4a58', schuerze: '#e8d8a8', augen: '#2a2438' },
    frida:     { haut: '#f0c8a4', haar: '#d8b45a', frisur: 'pony', oben: '#6a8a4a', unten: '#4a4a3a', hut: { art: 'stroh', farbe: '#d8b46a' }, rucksack: '#8a5a34', augen: '#2a2438' },
    // Der Held ist ein Mensch aus Auraland (Porträt für Gedanken und Dialoge)
    held:      { haut: '#f4c9a0', haar: '#6a452c', frisur: 'wuschel', oben: '#3a88c8', unten: '#2f3a5c', schal: '#ffd166', rucksack: '#b06a3a', augen: '#2a2438' },
    // Spieler 2 im lokalen Multiplayer: grüne Jacke, oranger Schal
    spieler2:  { haut: '#f0c8a2', haar: '#3a2a1a', frisur: 'wuschel', oben: '#2f9a6a', unten: '#2a3a4a', schal: '#ff8a4c', rucksack: '#8a5a34', augen: '#2a2438' }
  };

  var figurenCache = {};
  // atem: 1 hebt Oberkörper und Kopf um 1 Pixel (Atembild). blinzeln: 1 schließt die Augen.
  function figurBild(code, blick, frame, atem, blinzeln) {
    var key = code + '|' + blick + '|' + frame + '|' + (atem ? 1 : 0) + '|' + (blinzeln ? 1 : 0);
    if (figurenCache[key]) return figurenCache[key];
    var R = AL.FIGUREN[code] || AL.FIGUREN.dorf_m;
    var c = document.createElement('canvas'); c.width = 20; c.height = 28;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    function p(farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b, w == null ? 1 : w, h == null ? 1 : h); }
    var luft = atem ? 1 : 0;
    function q(farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b - luft, w == null ? 1 : w, h == null ? 1 : h); }
    var dk = '#231a2e';
    var seite = blick === 'left' || blick === 'right';
    var gespiegelt = blick === 'right';
    if (gespiegelt) { x.translate(20, 0); x.scale(-1, 1); }
    var schritt = frame === 1 ? 1 : frame === 2 ? -1 : 0;

    // Rucksack (hinten)
    if (R.rucksack) p(R.rucksack, 1, 13, 4, 8);
    // Mantel (hinter dem Körper)
    if (R.mantel) { p(dk, 3, 11, 14, 13); p(R.mantel, 4, 12, 12, 11); }
    // Beine und Schuhe
    var links = 24 + (schritt > 0 ? -1 : 0), rechts = 24 + (schritt < 0 ? -1 : 0);
    if (seite) { links = 24 - Math.max(0, schritt); rechts = 24 + Math.max(0, schritt); }
    if (R.kleid) {
      p(R.unten, 4, 19, 12, 5); p(dk, 4, 24, 12, 1); p(R.haut, 7, 24, 2, 2); p(R.haut, 11, 24, 2, 2);
      p(dk, 7, 26, 2, 1); p(dk, 11, 26, 2, 1);
    } else {
      p(dk, 6, 19, 4, 7); p(dk, 10, 19, 4, 7);
      p(R.unten, 7, 19, 3, 6); p(R.unten, 11, 19, 3, 6);
      p(dk, 5, links + 1, 5, 3); p(dk, 10, rechts + 1, 5, 3);
      p('#4a3a32', 6, links + 1, 3, 2); p('#4a3a32', 11, rechts + 1, 3, 2);
    }
    // Körper (atmet mit)
    q(dk, 3, 11, 14, 10);
    q(R.oben, 4, 12, 12, 8);
    q('rgba(255,255,255,0.18)', 5, 12, 10, 1);
    if (R.schuerze) { q(R.schuerze, 6, 14, 8, 7); q('rgba(0,0,0,0.12)', 6, 20, 8, 1); }
    if (R.schal) { q(R.schal, 4, 11, 12, 2); q(R.schal, 9, 13, 2, 5); }
    if (R.knopf) { q(R.knopf, 9, 14, 2, 2); q(R.knopf, 9, 17, 2, 2); }
    // Arme / Hände
    q(dk, 1, 12, 3, 8); q(dk, 16, 12, 3, 8);
    q(R.oben, 2, 12, 2, 5); q(R.oben, 16, 12, 2, 5);
    q(R.haut, 2, 17, 2, 3); q(R.haut, 16, 17, 2, 3);
    if (R.stock) { q('#7a5233', 17, 14, 1, 13); q('#5a3b26', 17, 14, 1, 1); }
    // Kopf
    q(dk, 4, 2, 12, 11); q(dk, 5, 1, 10, 1);
    q(R.haut, 5, 3, 10, 9);
    // Ohren
    q(R.haut, 4, 7, 1, 2); q(R.haut, 15, 7, 1, 2);
    // Haare
    var h = R.haar;
    if (R.frisur !== 'glatze') {
      q(h, 5, 2, 10, 3); q(h, 4, 4, 2, 3); q(h, 14, 4, 2, 3);
      if (R.frisur === 'lang') { q(h, 4, 6, 2, 9); q(h, 14, 6, 2, 9); q(h, 5, 5, 10, 1); }
      if (R.frisur === 'pony') { q(h, 3, 1, 3, 3); q(h, 5, 0, 3, 2); q(h, 9, 1, 2, 2); q(h, 14, 5, 3, 8); q(h, 16, 9, 2, 6); }
      if (R.frisur === 'dutt') { q(h, 8, 0, 4, 3); q(h, 9, 0, 2, 1); q(h, 5, 2, 10, 2); }
      if (R.frisur === 'wuschel') { q(h, 4, 1, 12, 3); q(h, 3, 2, 2, 2); q(h, 15, 2, 2, 2); q(h, 7, 0, 3, 2); }
    }
    if (R.bart) { q(R.bart, 5, 10, 10, 3); q(R.bart, 6, 13, 8, 2); q(R.haut, 8, 11, 4, 1); }
    // Gesicht (mit Blinzeln)
    var au = R.augen || '#2a2438';
    if (blick === 'down') {
      if (blinzeln) { q(au, 7, 8, 2, 1); q(au, 11, 8, 2, 1); }
      else {
        q(au, 7, 7, 2, 2); q(au, 11, 7, 2, 2);
        q('#ffffff', 7, 7, 1, 1); q('#ffffff', 11, 7, 1, 1);
      }
      if (!R.bart) q('#b06a5a', 9, 10, 2, 1);
      q(h, 6, 4, 8, 1);
    } else if (blick === 'up') {
      q(h, 5, 3, 10, 7); q(h, 4, 5, 12, 5);
    } else {
      // Seitenansicht (links; rechts wird gespiegelt)
      if (blinzeln) q(au, 7, 8, 2, 1);
      else { q(au, 7, 7, 2, 2); q('#ffffff', 7, 7, 1, 1); }
      q(R.haut, 5, 9, 1, 1);
      q(h, 6, 4, 9, 2); q(h, 12, 5, 3, 7);
    }
    if (R.brille) {
      q('#2a2438', 6, 6, 4, 1); q('#2a2438', 10, 6, 4, 1); q('#bfe9f2', 7, 7, 2, 2); q('#bfe9f2', 11, 7, 2, 2); q('#2a2438', 9, 7, 1, 1);
    }
    // Kopfbedeckung
    if (R.hut) {
      var hu = R.hut, f = hu.farbe, art = hu.art;
      if (art === 'kappe') {
        q(dk, 4, 1, 12, 4); q(f, 5, 1, 10, 3); q(f, 4, 4, 12, 2);
        if (seite) { q(f, 1, 5, 5, 2); } else { q(f, 4, 5, 12, 2); q('rgba(0,0,0,0.2)', 4, 6, 12, 1); }
      } else if (art === 'muetze') {
        q(dk, 4, 0, 12, 5); q(f, 5, 1, 10, 3); q(f, 4, 4, 12, 2); q('#ffffff', 9, 0, 2, 1);
      } else if (art === 'kapuze') {
        q(dk, 3, 0, 14, 12); q(f, 4, 1, 12, 10);
        if (blick === 'down') { q(R.haut, 6, 4, 8, 7); q(h, 6, 3, 8, 1); }
        else if (blick === 'up') { q(f, 4, 1, 12, 11); }
        else { q(R.haut, 6, 4, 5, 7); q(f, 10, 3, 6, 9); }
      } else if (art === 'helm') {
        q(dk, 4, 0, 12, 6); q(f, 5, 1, 10, 4); q('rgba(255,255,255,0.35)', 6, 1, 4, 1); q(f, 3, 5, 14, 2); q(dk, 4, 7, 12, 1);
      } else if (art === 'stroh') {
        q(dk, 2, 2, 16, 3); q(f, 3, 2, 14, 2); q(dk, 5, 0, 10, 3); q(f, 6, 1, 8, 2); q('#c98a52', 3, 4, 14, 1);
      } else if (art === 'krone') {
        q(dk, 4, 0, 12, 4); q(f, 5, 1, 2, 3); q(f, 9, 0, 2, 4); q(f, 13, 1, 2, 3); q(f, 5, 3, 10, 1); q('#e0563c', 9, 2, 2, 1);
      } else if (art === 'blume') {
        q('#4fae5a', 14, 0, 3, 3); q(f, 13, 0, 2, 2); q(f, 16, 1, 2, 2); q('#ffd166', 15, 1, 1, 1);
      }
    }
    figurenCache[key] = c;
    return c;
  }
  AL.figurBild = figurBild;

  // Zeichnet eine Figur mit Füßen auf (x, y) in Weltkoordinaten.
  // frame: 0 stehen, 1/2 laufen. Schatten als halbtransparente Ellipse.
  // Jede Figur lebt: sie atmet, blinzelt, wippt und macht ab und zu einen Schritt auf der Stelle.
  // opt: {zeit, seed, ruhig}
  AL.figurZeichnen = function (ctx, code, x, y, blick, frame, schatten, opt) {
    opt = opt || {};
    var R = AL.FIGUREN[code] || AL.FIGUREN.dorf_m;
    if (schatten !== false) {
      ctx.save(); ctx.fillStyle = 'rgba(15,12,30,0.28)';
      ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) + 1, 7, 2.6, 0, 0, 6.3); ctx.fill(); ctx.restore();
    }
    var t = opt.zeit != null ? opt.zeit : (AL.zeit || 0);
    var saat;
    if (opt.seed != null) saat = ((opt.seed % 997) + 997) % 997 / 997;
    else saat = Math.abs((code.charCodeAt(0) * 37 + (code.charCodeAt(1) || 0) * 11 + Math.round(x) * 7 + Math.round(y) * 13) % 997) / 997;
    var atem = Math.sin(t / 560 + saat * 6.283) > -0.15 ? 1 : 0;
    var blinzeln = ((t + saat * 4000) % (2500 + Math.floor(saat * 900))) < 130;
    var takt = ((t + saat * 5200) % 4800) / 4800;
    var fr = frame || 0;
    var huepf = 0;
    if (!fr && opt.ruhig !== true) {
      if (takt > 0.90) fr = Math.floor((t + saat * 1000) / 150) % 2 + 1; // kleiner Schritt auf der Stelle
      if (takt > 0.965) huepf = -1;
    }
    var b = figurBild(code, blick || 'down', fr, atem, blinzeln);
    if (R.klein) {
      ctx.drawImage(b, Math.round(x) - 8, Math.round(y) - 23 + huepf, 16, 23);
    } else {
      ctx.drawImage(b, Math.round(x) - 10, Math.round(y) - 27 + huepf);
    }
  };

  // Kopfporträt einer Figur für Dialoge (28×28), stark vereinfacht aus demselben Rezept.
  var kopfCache = {};
  AL.figurKopf = function (code) {
    if (kopfCache[code]) return kopfCache[code];
    var c = document.createElement('canvas'); c.width = 28; c.height = 28;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    var R = AL.FIGUREN[code];
    if (!R) { kopfCache[code] = null; return null; }
    function p(farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b, w == null ? 1 : w, h == null ? 1 : h); }
    var dk = '#231a2e';
    // Hintergrundkreis
    x.fillStyle = 'rgba(120,200,230,0.16)'; x.beginPath(); x.arc(14, 14, 13, 0, 6.3); x.fill();
    p(R.mantel || R.oben, 3, 22, 22, 6);
    p(dk, 5, 3, 18, 17);
    p(R.haut, 6, 4, 16, 16);
    p(R.haar, 5, 2, 18, 5); p(R.haar, 5, 4, 3, 6); p(R.haar, 20, 4, 3, 6);
    if (R.frisur === 'lang') { p(R.haar, 4, 5, 3, 14); p(R.haar, 21, 5, 3, 14); }
    if (R.frisur === 'pony') { p(R.haar, 3, 1, 4, 4); p(R.haar, 21, 7, 4, 12); }
    if (R.frisur === 'dutt') { p(R.haar, 11, 0, 6, 4); }
    if (R.frisur === 'wuschel') { p(R.haar, 5, 0, 18, 4); p(R.haar, 9, 0, 5, 2); }
    p('#ffffff', 9, 11, 4, 4); p('#ffffff', 15, 11, 4, 4);
    p(R.augen || '#2a2438', 10, 12, 2, 3); p(R.augen || '#2a2438', 16, 12, 2, 3);
    if (R.brille) { p('#2a2438', 8, 10, 6, 1); p('#2a2438', 14, 10, 6, 1); p('#2a2438', 8, 15, 6, 1); p('#2a2438', 14, 15, 6, 1); }
    if (R.bart) { p(R.bart, 7, 17, 14, 4); p(R.bart, 9, 21, 10, 2); }
    else p('#b06a5a', 12, 18, 4, 1);
    if (R.schal) { p(R.schal, 5, 22, 18, 3); }
    if (R.hut) {
      var hu = R.hut;
      if (hu.art === 'kappe' || hu.art === 'muetze') { p(dk, 5, 1, 18, 5); p(hu.farbe, 6, 2, 16, 4); p(hu.farbe, 4, 6, 20, 2); }
      else if (hu.art === 'kapuze') { p(dk, 4, 0, 20, 12); p(hu.farbe, 5, 1, 18, 10); p(R.haut, 8, 6, 12, 10); p(R.haar, 8, 5, 12, 2); }
      else if (hu.art === 'helm') { p(dk, 5, 1, 18, 6); p(hu.farbe, 6, 2, 16, 4); p(hu.farbe, 4, 6, 20, 2); }
      else if (hu.art === 'stroh') { p(dk, 2, 4, 24, 4); p(hu.farbe, 3, 4, 22, 2); p(hu.farbe, 8, 1, 12, 3); }
      else if (hu.art === 'krone') { p(dk, 6, 0, 16, 5); p(hu.farbe, 7, 1, 3, 4); p(hu.farbe, 12, 0, 4, 5); p(hu.farbe, 18, 1, 3, 4); }
      else if (hu.art === 'blume') { p('#4fae5a', 19, 1, 5, 4); p(hu.farbe, 18, 1, 3, 3); p(hu.farbe, 22, 2, 3, 3); p('#ffd166', 20, 2, 2, 2); }
    }
    kopfCache[code] = c;
    return c;
  };

  /* ---------- Der Held: die Originalbilder aus der Scratch-Datei ---------- */
  AL.HELD_NAMEN = ['steh1', 'steh2', 'lauf1', 'lauf2', 'lauf3', 'sprung_hocke', 'sprung_hoch', 'sprung_mitte_hoch', 'sprung_fall', 'sprung_landung'];
  // Skalierungsfaktoren, bezogen auf steh1 = 1,00. Die Laufbilder sind so
  // gewählt, dass alle Bilder dieselbe sichtbare Figurenhöhe haben (362 px
  // in der Vorlage): lauf1 362/353, lauf3 362/340. So pulsiert der Held
  // beim Laufen nicht mehr.
  AL.HELD_FAKTOR = {
    steh1: 1.00, steh2: 1.017, lauf1: 1.025, lauf2: 1.077, lauf3: 1.065,
    sprung_hocke: 1.025, sprung_hoch: 1.008, sprung_mitte_hoch: 1.049, sprung_fall: 1.087, sprung_landung: 1.028
  };
  // Waagerechter Anker in der 960-px-Vorlage: Mitte der sichtbaren Figur.
  // Damit bleibt die Figur beim Wechsel Stand ↔ Lauf an derselben Stelle.
  AL.HELD_ANKER_X = {
    steh1: 459.5, steh2: 457.5, lauf1: 552.5, lauf2: 461.5, lauf3: 515,
    sprung_hocke: 476.5, sprung_hoch: 491, sprung_mitte_hoch: 411.5, sprung_fall: 477, sprung_landung: 549
  };
  // Gemessene Fußlinie (unterste Bildzeile der Figur) in der 960×588-Vorlage.
  // Damit bleiben die Füße beim Bildwechsel auf derselben Höhe (kein Springen).
  AL.HELD_FUSSLINIE = {
    steh1: 476, steh2: 474, lauf1: 470, lauf2: 465, lauf3: 471,
    sprung_hocke: 470, sprung_hoch: 473, sprung_mitte_hoch: 469, sprung_fall: 475, sprung_landung: 470
  };
  AL.HELD_K = 0.095;          // Grundmaßstab: steh1 wird rund 34 Pixel hoch dargestellt
  AL.HELD_BILDER = {};        // Name → { bild: Image, pixel: Canvas }
  AL.heldGeladen = false;

  AL.ladeHeld = function () {
    var namen = AL.HELD_NAMEN;
    return Promise.all(namen.map(function (n) {
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () {
          // Pixel-Fassung nur für die Kopie im Arbeitsspeicher (Original bleibt unberührt)
          var pc = document.createElement('canvas'); pc.width = 60; pc.height = 37;
          var px = pc.getContext('2d'); px.imageSmoothingEnabled = true; px.imageSmoothingQuality = 'high';
          px.drawImage(img, 0, 0, 60, 37);
          AL.HELD_BILDER[n] = { bild: img, pixel: pc };
          res();
        };
        img.onerror = function () { AL.HELD_BILDER[n] = null; res(); };
        img.src = (AL.HELD_PFAD || 'assets/held/') + n + '.png';
      });
    })).then(function () { AL.heldGeladen = true; });
  };

  /* ---------- Der Held: ein Mensch aus Auraland (mit Atmen, Laufen und Blinzeln) ---------- */
  // Gezeichnet wird eine 26×38-Pixel-Figur: blaue Jacke, gelber Schal, braune Haare.
  // Die Figur atmet (Oberkörper hebt sich), blinzelt, wippt beim Laufen mit dem Kopf
  // und der Schal weht. Richtungen: down, up, left, right.
  var heldCache = {};
  function heldBild(richtung, schritt, atem, blinzeln, schwung) {
    var key = richtung + '|' + schritt + '|' + (atem ? 1 : 0) + '|' + (blinzeln ? 1 : 0) + '|' + schwung;
    if (heldCache[key]) return heldCache[key];
    var c = document.createElement('canvas'); c.width = 26; c.height = 38;
    var x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    function p(farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b, w == null ? 1 : w, h == null ? 1 : h); }
    var dk = '#1b2138';
    var haut = '#f4c9a0', hautD = '#d9a47c';
    var haar = '#6a452c', haarH = '#8f6140', haarD = '#4a2f1e';
    var jacke = '#3a88c8', jackeH = '#66aee4', jackeD = '#2a64a0';
    var hose = '#2f3a5c', hoseD = '#232c48';
    var schuh = '#6a4630', schuhD = '#46301f';
    var schal = '#ffd166', schalD = '#e0a83a';
    var hemd = '#f6efdc';
    var seite = richtung === 'left' || richtung === 'right';
    var hinten = richtung === 'up';
    if (richtung === 'left') { x.translate(26, 0); x.scale(-1, 1); }
    var ruck = atem ? -1 : 0;                       // Atmen
    var wipp = (schritt === 1 || schritt === 3) ? -1 : 0; // Kopfwippen beim Laufen
    var dxA = 0, dxB = 0, dyA = 0, dyB = 0, armA = 0, armB = 0;
    if (schritt >= 0) {
      if (seite) {
        dxA = [2, 0, -2, 0][schritt]; dxB = -dxA;
        dyA = schritt === 1 ? -1 : 0; dyB = schritt === 3 ? -1 : 0;
        armA = [-1, 0, 1, 0][schritt];
      } else {
        dxA = [1, 0, -1, 0][schritt]; dxB = -dxA;
        dyA = schritt === 1 ? -1 : 0; dyB = schritt === 3 ? -1 : 0;
        armA = [0, -1, 0, 1][schritt]; armB = [0, 1, 0, -1][schritt];
      }
    }
    function bein(bx, dx, dy) {
      p(dk, bx - 1 + dx, 25 + dy, 5, 11);
      p(hose, bx + dx, 26 + dy, 3, 6);
      p(hoseD, bx + dx, 30 + dy, 3, 2);
      p(schuh, bx + dx, 32 + dy, 3, 3);
      p(schuhD, bx + dx, 34 + dy, 3, 1);
    }
    if (seite) {
      // Rucksack hinten
      p(dk, 4, 15 + ruck, 6, 10); p('#b06a3a', 5, 16 + ruck, 4, 8); p('#8a4f2a', 5, 19 + ruck, 4, 1);
      bein(12, dxB, dyB); bein(10, dxA, dyA);
      // Körper
      p(dk, 8, 14 + ruck, 10, 13); p(jacke, 9, 15 + ruck, 8, 11);
      p(jackeH, 10, 15 + ruck, 3, 2); p(jackeD, 9, 24 + ruck, 8, 2);
      p(hemd, 15, 16 + ruck, 2, 8);
      // Arm
      p(dk, 11, 15 + ruck + armA, 4, 10); p(jacke, 12, 16 + ruck + armA, 2, 6); p(haut, 12, 22 + ruck + armA, 2, 2);
      // Schal
      p(dk, 9, 13 + ruck, 9, 4); p(schal, 10, 14 + ruck, 7, 2);
      p(schal, 7 + schwung, 15 + ruck, 3, 5); p(schalD, 7 + schwung, 19 + ruck, 3, 1);
      // Kopf
      p(dk, 9, 4 + ruck + wipp, 11, 12); p(haut, 10, 5 + ruck + wipp, 9, 10);
      p(haut, 19, 9 + ruck + wipp, 1, 2); // Nase
      // Haare
      p(haar, 8, 2 + ruck + wipp, 11, 4); p(haar, 7, 3 + ruck + wipp, 2, 3);
      p(haar, 11, 1 + ruck + wipp, 3, 2); p(haar, 16, 2 + ruck + wipp, 3, 2);
      p(haar, 8, 6 + ruck + wipp, 3, 7); p(haar, 16, 5 + ruck + wipp, 2, 2);
      p(haarH, 10, 2 + ruck + wipp, 3, 1);
      // Gesicht
      if (blinzeln) p(dk, 15, 9 + ruck + wipp, 2, 1);
      else { p(dk, 15, 8 + ruck + wipp, 2, 2); p('#ffffff', 15, 8 + ruck + wipp, 1, 1); }
      p(haarD, 14, 7 + ruck + wipp, 3, 1);
      p('#b06a5a', 17, 11 + ruck + wipp, 2, 1);
    } else {
      // Beine (von vorn oder hinten)
      bein(8, dxA, dyA); bein(14, dxB, dyB);
      // Arme (seitlich, leicht nach vorn/hinten schwingend)
      p(dk, 2, 15 + ruck + armA, 4, 10); p(jacke, 3, 16 + ruck + armA, 2, 6); p(haut, 3, 22 + ruck + armA, 2, 2);
      p(dk, 20, 15 + ruck + armB, 4, 10); p(jacke, 21, 16 + ruck + armB, 2, 6); p(haut, 21, 22 + ruck + armB, 2, 2);
      // Körper
      p(dk, 5, 14 + ruck, 16, 13);
      p(jacke, 6, 15 + ruck, 14, 11);
      p(jackeH, 7, 15 + ruck, 5, 2);
      if (!hinten) {
        p(hemd, 11, 16 + ruck, 4, 9);
        p(jackeD, 10, 16 + ruck, 1, 9); p(jackeD, 15, 16 + ruck, 1, 9);
        p(jackeD, 7, 21 + ruck, 3, 2); p(jackeD, 16, 21 + ruck, 3, 2);
      } else {
        // Rucksack von hinten
        p(dk, 7, 15 + ruck, 12, 11); p('#b06a3a', 8, 16 + ruck, 10, 9);
        p('#8a4f2a', 8, 19 + ruck, 10, 1); p('#d9a45e', 12, 17 + ruck, 2, 7);
        p(jackeD, 6, 21 + ruck, 14, 1);
      }
      p(jackeD, 6, 24 + ruck, 14, 2);
      // Schal
      p(dk, 6, 13 + ruck, 14, 4); p(schal, 7, 14 + ruck, 12, 2);
      p(schal, 17 + schwung, 15 + ruck, 3, 5); p(schalD, 17 + schwung, 19 + ruck, 3, 1);
      // Kopf
      p(dk, 8, 4 + ruck + wipp, 10, 12); p(dk, 7, 6 + ruck + wipp, 12, 7);
      p(haut, 8, 5 + ruck + wipp, 10, 10); p(haut, 7, 8 + ruck + wipp, 1, 3); p(haut, 18, 8 + ruck + wipp, 1, 3);
      if (hinten) {
        // Hinterkopf: nur Haare
        p(haar, 8, 3 + ruck + wipp, 10, 11); p(haar, 7, 6 + ruck + wipp, 2, 7); p(haar, 17, 6 + ruck + wipp, 2, 7);
        p(haar, 10, 1 + ruck + wipp, 3, 2); p(haar, 14, 2 + ruck + wipp, 3, 2);
        p(haarH, 10, 3 + ruck + wipp, 4, 1); p(haarD, 9, 13 + ruck + wipp, 8, 1);
      } else {
        // Haare von vorn
        p(haar, 8, 2 + ruck + wipp, 10, 4);
        p(haar, 7, 3 + ruck + wipp, 2, 3); p(haar, 17, 3 + ruck + wipp, 2, 3);
        p(haar, 10, 1 + ruck + wipp, 3, 2); p(haar, 15, 2 + ruck + wipp, 3, 2);
        p(haar, 8, 5 + ruck + wipp, 2, 3); p(haar, 16, 5 + ruck + wipp, 2, 3);
        p(haarH, 10, 2 + ruck + wipp, 3, 1);
        // Gesicht
        if (blinzeln) { p(dk, 10, 9 + ruck + wipp, 2, 1); p(dk, 14, 9 + ruck + wipp, 2, 1); }
        else {
          p(dk, 10, 8 + ruck + wipp, 2, 2); p(dk, 14, 8 + ruck + wipp, 2, 2);
          p('#ffffff', 10, 8 + ruck + wipp, 1, 1); p('#ffffff', 14, 8 + ruck + wipp, 1, 1);
        }
        p(haarD, 10, 7 + ruck + wipp, 2, 1); p(haarD, 14, 7 + ruck + wipp, 2, 1);
        p('#b06a5a', 12, 11 + ruck + wipp, 2, 1);
        p(hautD, 11, 13 + ruck + wipp, 4, 1);
      }
    }
    heldCache[key] = c;
    return c;
  }

  // Zeichnet den Helden mit Füßen auf (x, y).
  // opt: {laeuft, blick ('down'|'up'|'left'|'right' oder 1/-1), zeit, groesse, phase}
  AL.heldZeichnen = function (ctx, x, y, opt) {
    opt = opt || {};
    var g = opt.groesse || 1;
    var t = opt.zeit != null ? opt.zeit : (AL.zeit || 0);
    // Schatten unter den Füßen
    if (opt.schatten !== false) {
      ctx.save(); ctx.fillStyle = 'rgba(15,12,30,0.28)';
      ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) + 1, 9 * g, 3.1 * g, 0, 0, 6.3); ctx.fill(); ctx.restore();
    }
    var blick = opt.blick;
    var richtung = 'down';
    if (blick === -1 || blick === 'left') richtung = 'left';
    else if (blick === 1 || blick === 'right') richtung = 'right';
    else if (blick === 'up' || blick === 'down') richtung = blick;
    var atem = Math.floor(t / 620) % 2;
    var blinzeln = ((t + 700) % 3600) < 130;
    var schwung = Math.round(Math.sin(t / 360));
    var schritt = -1;
    if (opt.laeuft) {
      var phase = opt.phase != null ? opt.phase : (((t / 560) % 1) + 1) % 1;
      schritt = Math.floor(phase * 4) % 4;
    }
    var b = heldBild(richtung, schritt, atem, blinzeln, schwung);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(b, Math.round(x) - 13 * g, Math.round(y) - 35 * g, 26 * g, 38 * g);
    ctx.restore();
  };

  /* ---------- Lebendiges Logo für den Titelbildschirm ---------- */
  var logoBuchstaben = {};
  function logoBuchstabe(ch, b) {
    var key = ch + '|' + b;
    if (logoBuchstaben[key] !== undefined) return logoBuchstaben[key];
    var def = AL.SCHRIFT[ch];
    if (!def) { logoBuchstaben[key] = null; return null; }
    var zeilen = def.split('/');
    var rand = Math.max(1, Math.round(b * 0.5));
    var c = document.createElement('canvas');
    c.width = 5 * b + rand * 2; c.height = 8 * b + rand * 2;
    var x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    function mal(farbe, versatz, farbeProZeile) {
      for (var r = 0; r < zeilen.length; r++) {
        var z = zeilen[r];
        for (var k = 0; k < 5; k++) {
          if (z.charAt(k) !== '#') continue;
          x.fillStyle = farbeProZeile ? farbeProZeile(r) : farbe;
          x.fillRect(rand + k * b + versatz, rand + r * b + versatz, b, b);
        }
      }
    }
    // Dunkler Umriss
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) mal('#1a1430', dx * rand, null);
    // Goldener Verlauf von hell nach orange
    var farben = ['#fff6c8', '#fff1ae', '#ffe794', '#ffd978', '#ffc85e', '#ffb248', '#f89a36', '#ea822c'];
    mal(null, 0, function (r) { return farben[Math.min(farben.length - 1, r + 1)]; });
    // Glanzlicht oben
    x.globalAlpha = 0.7;
    for (var r2 = 0; r2 < 2; r2++) {
      var z2 = zeilen[r2];
      x.fillStyle = '#ffffff';
      for (var k2 = 0; k2 < 5; k2++) if (z2.charAt(k2) === '#') x.fillRect(rand + k2 * b, rand + r2 * b, b, Math.max(1, Math.round(b * 0.5)));
    }
    x.globalAlpha = 1;
    logoBuchstaben[key] = c;
    return c;
  }

  // Zeichnet das Logo (schwebender Aurakristall, leuchtende, tanzende Buchstaben,
  // wandernder Glanz und funkelnde Sterne). t ist die Zeit in Millisekunden.
  AL.logoZeichnen = function (ctx, t, opt) {
    opt = opt || {};
    var cx = opt.cx != null ? opt.cx : 240;
    var cy = opt.cy != null ? opt.cy : 104;
    var b = opt.skala || 4;
    var text = 'AURALAND';
    var schritt = 6 * b;
    var gesW = text.length * schritt - b;
    var x0 = Math.round(cx - gesW / 2);
    var sz = t / 1000;
    var puls = 0.5 + 0.5 * Math.sin(sz * 2.2);
    var rand = Math.max(1, Math.round(b * 0.5));
    // 1. Leuchten hinter dem Logo
    ctx.save();
    var g = ctx.createRadialGradient(cx, cy - 16, 8, cx, cy - 16, 150);
    g.addColorStop(0, 'rgba(255,214,120,' + (0.24 + 0.10 * puls).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(127,214,232,' + (0.12 + 0.06 * puls).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 170, cy - 110, 340, 190);
    // langsam schwenkende Lichtstrahlen
    ctx.translate(cx, cy - 44); ctx.rotate(Math.sin(sz * 0.5) * 0.3);
    for (var i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      ctx.fillStyle = i % 2 ? 'rgba(255,236,170,0.05)' : 'rgba(255,236,170,0.10)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(96, -8); ctx.lineTo(96, 8); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 2. Der große Aurakristall (schwebt, pulsiert, umkreist von Splittern)
    var kx = cx, ky = cy - 44 + Math.sin(sz * 2) * 3, kr = 0.92 + 0.08 * puls;
    ctx.save();
    ctx.fillStyle = 'rgba(127,230,255,' + (0.16 + 0.12 * puls).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(kx, ky, 30 * kr, 0, 6.3); ctx.fill();
    for (var sp = 0; sp < 5; sp++) {
      var wa = sz * (0.9 + sp * 0.13) + sp * 1.3;
      var sx2 = kx + Math.cos(wa) * (40 + sp * 5);
      var sy2 = ky + Math.sin(wa) * (13 + sp * 2);
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(sz * 3 + sp));
      ctx.fillStyle = sp % 2 ? '#9fe8ff' : '#ffe38a';
      ctx.beginPath(); ctx.moveTo(sx2, sy2 - 4); ctx.lineTo(sx2 + 2.5, sy2); ctx.lineTo(sx2, sy2 + 4); ctx.lineTo(sx2 - 2.5, sy2); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    function kristall(x, y, s) {
      ctx.fillStyle = '#141a33';
      ctx.beginPath(); ctx.moveTo(x, y - 27 * s); ctx.lineTo(x + 18 * s, y); ctx.lineTo(x, y + 25 * s); ctx.lineTo(x - 18 * s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#63d6e8';
      ctx.beginPath(); ctx.moveTo(x, y - 24 * s); ctx.lineTo(x + 15 * s, y); ctx.lineTo(x, y + 22 * s); ctx.lineTo(x - 15 * s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8f6ff';
      ctx.beginPath(); ctx.moveTo(x, y - 22 * s); ctx.lineTo(x + 5 * s, y - 4 * s); ctx.lineTo(x - 3 * s, y + 2 * s); ctx.lineTo(x - 8 * s, y - 5 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3b8fb0';
      ctx.beginPath(); ctx.moveTo(x + 5 * s, y); ctx.lineTo(x + 15 * s, y); ctx.lineTo(x, y + 22 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff6c8';
      ctx.fillRect(x - 4 * s, y - 12 * s, 2 * s, 2 * s);
    }
    kristall(kx, ky, kr);
    ctx.restore();
    // 3. Buchstaben: tanzen leicht, Glanz wandert durch
    var glanzPos = ((sz * 0.5) % 1.6) - 0.3;
    ctx.save();
    for (var li = 0; li < text.length; li++) {
      var lb = logoBuchstabe(text.charAt(li), b);
      if (!lb) continue;
      var huepf = Math.sin(sz * 2.6 + li * 0.55) * 2.2;
      var wx = x0 + li * schritt + Math.sin(sz * 1.1 + li * 0.8) * 0.8;
      var wy = cy + huepf;
      // weicher Schatten
      ctx.fillStyle = 'rgba(10,10,28,0.4)';
      ctx.fillRect(Math.round(wx) + 2, Math.round(wy) + 5, 5 * b, 7 * b);
      ctx.drawImage(lb, Math.round(wx) - rand, Math.round(wy) - rand);
      var pos = (wx + 2.5 * b - x0) / gesW;
      var d = Math.abs(pos - glanzPos);
      if (d < 0.09) {
        ctx.save();
        ctx.globalAlpha = (1 - d / 0.09) * 0.7;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(lb, Math.round(wx) - rand, Math.round(wy) - rand);
        ctx.restore();
      }
    }
    ctx.restore();
    // 4. Funkelnde Sterne um den Schriftzug
    ctx.save();
    for (var st = 0; st < 9; st++) {
      var sx3 = cx - gesW / 2 - 14 + ((st * 71 + Math.sin(sz * 0.7 + st * 1.3) * 26 + 700) % (gesW + 28));
      var sy3 = cy - 6 + Math.sin(sz * 1.9 + st * 1.7) * 18;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(sz * 3.1 + st * 1.3));
      ctx.fillStyle = st % 3 === 0 ? '#ffe38a' : '#ffffff';
      ctx.fillRect(Math.round(sx3) - 2, Math.round(sy3), 5, 1);
      ctx.fillRect(Math.round(sx3), Math.round(sy3) - 2, 1, 5);
    }
    ctx.restore();
  };
})();
