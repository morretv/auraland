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
    frida:     { haut: '#f0c8a4', haar: '#d8b45a', frisur: 'pony', oben: '#6a8a4a', unten: '#4a4a3a', hut: { art: 'stroh', farbe: '#d8b46a' }, rucksack: '#8a5a34', augen: '#2a2438' }
  };

  var figurenCache = {};
  function figurBild(code, blick, frame) {
    var key = code + '|' + blick + '|' + frame;
    if (figurenCache[key]) return figurenCache[key];
    var R = AL.FIGUREN[code] || AL.FIGUREN.dorf_m;
    var c = document.createElement('canvas'); c.width = 20; c.height = 28;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    function p(farbe, a, b, w, h) { x.fillStyle = farbe; x.fillRect(a, b, w == null ? 1 : w, h == null ? 1 : h); }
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
    // Körper
    p(dk, 3, 11, 14, 10);
    p(R.oben, 4, 12, 12, 8);
    p('rgba(255,255,255,0.18)', 5, 12, 10, 1);
    if (R.schuerze) { p(R.schuerze, 6, 14, 8, 7); p('rgba(0,0,0,0.12)', 6, 20, 8, 1); }
    if (R.schal) { p(R.schal, 4, 11, 12, 2); p(R.schal, 9, 13, 2, 5); }
    if (R.knopf) { p(R.knopf, 9, 14, 2, 2); p(R.knopf, 9, 17, 2, 2); }
    // Arme / Hände
    p(dk, 1, 12, 3, 8); p(dk, 16, 12, 3, 8);
    p(R.oben, 2, 12, 2, 5); p(R.oben, 16, 12, 2, 5);
    p(R.haut, 2, 17, 2, 3); p(R.haut, 16, 17, 2, 3);
    if (R.stock) { p('#7a5233', 17, 14, 1, 13); p('#5a3b26', 17, 14, 1, 1); }
    // Kopf
    p(dk, 4, 2, 12, 11); p(dk, 5, 1, 10, 1);
    p(R.haut, 5, 3, 10, 9);
    // Ohren
    p(R.haut, 4, 7, 1, 2); p(R.haut, 15, 7, 1, 2);
    // Haare
    var h = R.haar;
    if (R.frisur !== 'glatze') {
      p(h, 5, 2, 10, 3); p(h, 4, 4, 2, 3); p(h, 14, 4, 2, 3);
      if (R.frisur === 'lang') { p(h, 4, 6, 2, 9); p(h, 14, 6, 2, 9); p(h, 5, 5, 10, 1); }
      if (R.frisur === 'pony') { p(h, 3, 1, 3, 3); p(h, 5, 0, 3, 2); p(h, 9, 1, 2, 2); p(h, 14, 5, 3, 8); p(h, 16, 9, 2, 6); }
      if (R.frisur === 'dutt') { p(h, 8, 0, 4, 3); p(h, 9, 0, 2, 1); p(h, 5, 2, 10, 2); }
      if (R.frisur === 'wuschel') { p(h, 4, 1, 12, 3); p(h, 3, 2, 2, 2); p(h, 15, 2, 2, 2); p(h, 7, 0, 3, 2); }
    }
    if (R.bart) { p(R.bart, 5, 10, 10, 3); p(R.bart, 6, 13, 8, 2); p(R.haut, 8, 11, 4, 1); }
    // Gesicht
    var au = R.augen || '#2a2438';
    if (blick === 'down') {
      p(au, 7, 7, 2, 2); p(au, 11, 7, 2, 2);
      p('#ffffff', 7, 7, 1, 1); p('#ffffff', 11, 7, 1, 1);
      if (!R.bart) p('#b06a5a', 9, 10, 2, 1);
      p(h, 6, 4, 8, 1);
    } else if (blick === 'up') {
      p(h, 5, 3, 10, 7); p(h, 4, 5, 12, 5);
    } else {
      // Seitenansicht (links; rechts wird gespiegelt)
      p(au, 7, 7, 2, 2); p('#ffffff', 7, 7, 1, 1);
      p(R.haut, 5, 9, 1, 1);
      p(h, 6, 4, 9, 2); p(h, 12, 5, 3, 7);
    }
    if (R.brille) {
      p('#2a2438', 6, 6, 4, 1); p('#2a2438', 10, 6, 4, 1); p('#bfe9f2', 7, 7, 2, 2); p('#bfe9f2', 11, 7, 2, 2); p('#2a2438', 9, 7, 1, 1);
    }
    // Kopfbedeckung
    if (R.hut) {
      var hu = R.hut, f = hu.farbe, art = hu.art;
      if (art === 'kappe') {
        p(dk, 4, 1, 12, 4); p(f, 5, 1, 10, 3); p(f, 4, 4, 12, 2);
        if (seite) { p(f, 1, 5, 5, 2); } else { p(f, 4, 5, 12, 2); p('rgba(0,0,0,0.2)', 4, 6, 12, 1); }
      } else if (art === 'muetze') {
        p(dk, 4, 0, 12, 5); p(f, 5, 1, 10, 3); p(f, 4, 4, 12, 2); p('#ffffff', 9, 0, 2, 1);
      } else if (art === 'kapuze') {
        p(dk, 3, 0, 14, 12); p(f, 4, 1, 12, 10);
        if (blick === 'down') { p(R.haut, 6, 4, 8, 7); p(h, 6, 3, 8, 1); }
        else if (blick === 'up') { p(f, 4, 1, 12, 11); }
        else { p(R.haut, 6, 4, 5, 7); p(f, 10, 3, 6, 9); }
      } else if (art === 'helm') {
        p(dk, 4, 0, 12, 6); p(f, 5, 1, 10, 4); p('rgba(255,255,255,0.35)', 6, 1, 4, 1); p(f, 3, 5, 14, 2); p(dk, 4, 7, 12, 1);
      } else if (art === 'stroh') {
        p(dk, 2, 2, 16, 3); p(f, 3, 2, 14, 2); p(dk, 5, 0, 10, 3); p(f, 6, 1, 8, 2); p('#c98a52', 3, 4, 14, 1);
      } else if (art === 'krone') {
        p(dk, 4, 0, 12, 4); p(f, 5, 1, 2, 3); p(f, 9, 0, 2, 4); p(f, 13, 1, 2, 3); p(f, 5, 3, 10, 1); p('#e0563c', 9, 2, 2, 1);
      } else if (art === 'blume') {
        p('#4fae5a', 14, 0, 3, 3); p(f, 13, 0, 2, 2); p(f, 16, 1, 2, 2); p('#ffd166', 15, 1, 1, 1);
      }
    }
    figurenCache[key] = c;
    return c;
  }
  AL.figurBild = figurBild;

  // Zeichnet eine Figur mit Füßen auf (x, y) in Weltkoordinaten.
  // frame: 0 stehen, 1/2 laufen. Schatten als halbtransparente Ellipse.
  AL.figurZeichnen = function (ctx, code, x, y, blick, frame, schatten) {
    var R = AL.FIGUREN[code] || AL.FIGUREN.dorf_m;
    if (schatten !== false) {
      ctx.save(); ctx.fillStyle = 'rgba(15,12,30,0.28)';
      ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) + 1, 7, 2.6, 0, 0, 6.3); ctx.fill(); ctx.restore();
    }
    var b = figurBild(code, blick || 'down', frame || 0);
    if (R.klein) {
      ctx.drawImage(b, Math.round(x) - 8, Math.round(y) - 23, 16, 23);
    } else {
      ctx.drawImage(b, Math.round(x) - 10, Math.round(y) - 27);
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

  // Zeichnet den Helden mit Füßen auf (x, y).
  // opt: {laeuft, blick (1 rechts, -1 links), zeit, original, bild, phase}
  // phase (0..1) ist der Fortschritt des aktuellen Schritts. Then wechseln
  // sich lauf1 und lauf3 ab; lauf2 ist eine Standpose und gehört nicht in den Laufzyklus.
  AL.heldZeichnen = function (ctx, x, y, opt) {
    opt = opt || {};
    var bildName = opt.bild;
    if (!bildName) {
      if (opt.laeuft) {
        var takt = opt.phase != null ? (opt.phase < 0.5 ? 0 : 1) : (Math.floor((opt.zeit || 0) / 135) % 2);
        bildName = takt === 0 ? 'lauf1' : 'lauf3';
      } else {
        bildName = 'steh' + (Math.floor((opt.zeit || 0) / 520) % 2 === 0 ? 1 : 2);
      }
    }
    var eintrag = AL.HELD_BILDER[bildName];
    var S = AL.HELD_FAKTOR[bildName] || 1;
    var K = AL.HELD_K * (opt.groesse || 1);
    var blick = opt.blick || 1;
    var fuss = AL.HELD_FUSSLINIE[bildName] || 474;
    // Schatten unter den Füßen
    if (opt.schatten !== false) {
      ctx.save(); ctx.fillStyle = 'rgba(15,12,30,0.28)';
      ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) + 1, 10 * (opt.groesse || 1), 3.2, 0, 0, 6.3); ctx.fill(); ctx.restore();
    }
    if (!eintrag) {
      // Ersatz, falls ein Bild nicht geladen werden konnte (sollte nicht vorkommen)
      ctx.save(); ctx.fillStyle = '#2f7fc4'; ctx.fillRect(x - 7, y - 30, 14, 30); ctx.restore();
      return;
    }
    var w = 480 * K * S * 2;      // Bildbreite (Vorlage 960 breit)
    var h = 294 * K * S * 2;      // Bildhöhe (Vorlage 588 hoch)
    var fussAbstand = (fuss - 294) * K * S * 2;   // Füße liegen so weit unter der Bildmitte
    var anker = AL.HELD_ANKER_X[bildName] || 480;
    var xVersatz = -(anker - 480) * K * S * 2 * 0.5;  // Figurenmitte auf x legen
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (blick < 0) ctx.scale(-1, 1);
    var original = opt.original !== false;
    ctx.imageSmoothingEnabled = original;
    if (original) {
      ctx.drawImage(eintrag.bild, xVersatz - w / 2, -fussAbstand - h / 2, w, h);
    } else {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(eintrag.pixel, xVersatz - w / 2, -fussAbstand - h / 2, w, h);
    }
    ctx.restore();
  };
})();
