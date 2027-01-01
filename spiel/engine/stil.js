/* Auraland – Grafik-Epochen und Kartenwachstum.
   Mit jedem erreichten Orden wechselt der Look des Spiels:
   0 Orden: Gen 1–2 (Game-Boy-Color)         1–2 Orden: Gen 4–5 (DS)
   3 Orden: Gen 6 (3DS)                      4–6 Orden: Gen 7 (Insel-Sonnenlicht)
   7–8 Orden: Gen 8 (HD-Kristall)
   Außerdem wächst die Karte rechts und unten mit jeder Stufe.
   Diese Datei ist ein eigenständiges klassisches Skript und benötigt nur AL
   sowie Canvas/DOMPuffer. */
(function () {
  'use strict';
  var AL = window.AL = window.AL || {};

  /* ---------- Die fünf Grafikstufen ---------- */
  AL.STUFEN = [
    {
      nr: 0, gen: 'Gen 1–2', name: 'Game-Boy-Color',
      kurz: 'GB-Farben', farbe: '#9bbc0f',
      texte: [
        'Grobe Pixel und ein feines LCD-Raster, aber mit Farben wie auf dem Game Boy Color.',
        'Gras, Wasser, Dächer und Figuren bleiben klar zu erkennen.',
        'Diese Epoche gilt bis zum ersten Orden.'
      ]
    },
    {
      nr: 1, gen: 'Gen 4–5', name: 'DS-Abenteuer',
      kurz: 'DS-Look', farbe: '#7fb6d8',
      texte: [
        'Feine Pixel, klare Kanten und ein kühler, leicht entsättigter Ton.',
        'Ein dünnes LCD-Raster erinnert an den Doppelbildschirm eines Handhelds.',
        'Diese Epoche gilt von 1 bis 2 Orden.'
      ]
    },
    {
      nr: 2, gen: 'Gen 6', name: '3DS-Glanz',
      kurz: '3DS-Glanz', farbe: '#ffb86b',
      texte: [
        'Warme Farben, kräftiger Kontrast und ein weicher Lichtschein.',
        'Kleine Scanlines geben der Oberfläche Tiefe.',
        'Diese Epoche gilt ab genau 3 Orden.'
      ]
    },
    {
      nr: 3, gen: 'Gen 7', name: 'Insel-Sonnenlicht',
      kurz: 'Sonnenlicht', farbe: '#ffd166',
      texte: [
        'Goldenes Licht, leuchtende Farben und eine warme Vignette.',
        'Alles wirkt sonniger und lebendiger als zuvor.',
        'Diese Epoche gilt von 4 bis 6 Orden.'
      ]
    },
    {
      nr: 4, gen: 'Gen 8', name: 'HD-Kristall',
      kurz: 'HD-Kristall', farbe: '#9fe8ff',
      texte: [
        'Volle 480×270 Pixel, scharfe Kanten und ein kühler Glanz.',
        'Ein klarer HD-Blick mit dezentem Bloom und ruhiger Vignette.',
        'Diese Epoche gilt ab dem siebten Orden bis zum Finale.'
      ]
    }
  ];

  function stufeAusOrden(n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    if (n <= 0) return 0;
    if (n <= 2) return 1;
    if (n === 3) return 2;
    if (n <= 6) return 3;
    return 4;
  }

  AL.stilStufe = stufeAusOrden;

  AL.stilAktuell = function () {
    if (!AL.S || !AL.S.orden) return 0;
    var n = 0;
    for (var i = 0; i < AL.S.orden.length; i++) if (AL.S.orden[i]) n++;
    return stufeAusOrden(n);
  };

  AL.stilInfo = function (stufe) {
    var s = AL.STUFEN[Math.max(0, Math.min(4, Math.floor(Number(stufe) || 0)))];
    return {
      nr: s.nr, gen: s.gen, name: s.name, kurz: s.kurz, farbe: s.farbe,
      texte: s.texte.slice()
    };
  };
  AL.stilName = function (stufe) {
    var s = AL.STUFEN[Math.max(0, Math.min(4, Math.floor(Number(stufe) || 0)))];
    return s.gen + ' · ' + s.name;
  };
  AL.stilBeschreibung = function (stufe) {
    var s = AL.STUFEN[Math.max(0, Math.min(4, Math.floor(Number(stufe) || 0)))];
    return s.texte.join(' ');
  };

  /* ---------- Puffer (werden nur einmal erzeugt) ---------- */
  var PUFFER = {};
  var BLOOM = null;

  function puffer(stufe) {
    if (PUFFER[stufe]) return PUFFER[stufe];
    if (typeof document === 'undefined' || !document.createElement) return null;
    // Grobe Stufen rechnen intern kleiner und werden danach vergrößert.
    var groessen = [[240, 135], [320, 180], [480, 270], [480, 270], [480, 270]];
    var g = groessen[stufe] || groessen[4];
    var c = document.createElement('canvas');
    c.width = g[0]; c.height = g[1];
    var x = c.getContext('2d');
    if (!x) return null;
    PUFFER[stufe] = { c: c, x: x, b: g[0], h: g[1] };
    return PUFFER[stufe];
  }

  function bloomPuffer() {
    if (BLOOM) return BLOOM;
    if (typeof document === 'undefined' || !document.createElement) return null;
    var c = document.createElement('canvas');
    c.width = 120; c.height = 68;
    var x = c.getContext('2d');
    if (!x) return null;
    BLOOM = { c: c, x: x, b: 120, h: 68 };
    return BLOOM;
  }

  function klemme(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- Farbtransformationen je Stufe ---------- */
  // Gen 1–2: Game-Boy-Color-Look – grobe 4-Stufen-Farben je Kanal, aber bunt.
  // So bleiben Wiese, Wasser, Dächer und Figuren unterscheidbar.
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var STUFE4 = [26, 94, 166, 238];
  function stufe4(v) {
    var k = Math.round(klemme(v, 0, 255) / 85);
    return STUFE4[k < 0 ? 0 : k > 3 ? 3 : k];
  }

  function paletteGB(img, w, h) {
    var d = img.data;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        if (d[i + 3] === 0) continue;
        var r = d[i], g = d[i + 1], b = d[i + 2];
        // Sättigung anheben, damit die Farben kräftig und klar bleiben.
        var grau = r * 0.299 + g * 0.587 + b * 0.114;
        r = grau + (r - grau) * 1.28;
        g = grau + (g - grau) * 1.28;
        b = grau + (b - grau) * 1.28;
        // Leichte warme Retro-Tönung.
        r = r * 0.98 + 6; g = g * 1.01 + 6; b = b * 0.94 + 2;
        // Feines Dithering vor der 4-Stufen-Rasterung.
        var dith = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 26;
        d[i] = stufe4(r + dith); d[i + 1] = stufe4(g + dith); d[i + 2] = stufe4(b + dith); d[i + 3] = 255;
      }
    }
  }

  // Gen 4–5: kühler, leicht entsättigter DS-Look mit 5-Bit-Farbstufen.
  function paletteDS(img, w, h) {
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2];
      var grau = r * 0.299 + g * 0.587 + b * 0.114;
      r = r * 0.80 + grau * 0.20;
      g = g * 0.84 + grau * 0.16;
      b = b * 0.88 + grau * 0.12;
      // Kontrast um die Mitte, danach kühle Tönung
      r = (r - 128) * 1.12 + 128 + 1;
      g = (g - 128) * 1.12 + 128 + 2;
      b = (b - 128) * 1.13 + 128 + 8;
      r = (r - 128) * 0.93 + 128 + 5;
      b *= 0.96;
      d[i] = klemme(Math.round(r), 0, 255) & 0xF8;
      d[i + 1] = klemme(Math.round(g), 0, 255) & 0xF8;
      d[i + 2] = klemme(Math.round(b), 0, 255) & 0xF8;
    }
  }

  // gemeinsamer Farbregler: Sättigung, Kontrast, additive/k multiplicative Tönung
  function farbRegler(r, g, b, sat, kon, rm, gm, bm, ra, ga, ba) {
    var grau = r * 0.299 + g * 0.587 + b * 0.114;
    r = grau + (r - grau) * sat;
    g = grau + (g - grau) * sat;
    b = grau + (b - grau) * sat;
    r = (r - 128) * kon + 128;
    g = (g - 128) * kon + 128;
    b = (b - 128) * kon + 128;
    r = r * rm + ra; g = g * gm + ga; b = b * bm + ba;
    return [r, g, b];
  }

  // Gen 6: warm, kräftig, weicher Glanz.
  function farbe3DS(img, w, h) {
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      var c = farbRegler(d[i], d[i + 1], d[i + 2], 1.22, 1.07, 1.04, 1.01, 0.97, 3, 1, 0);
      d[i] = klemme(Math.round(c[0]), 0, 255);
      d[i + 1] = klemme(Math.round(c[1]), 0, 255);
      d[i + 2] = klemme(Math.round(c[2]), 0, 255);
    }
  }

  // Gen 7: sonniges Gold, sehr lebendige Farben.
  function farbeGen7(img, w, h) {
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      var c = farbRegler(d[i], d[i + 1], d[i + 2], 1.38, 1.11, 1.10, 1.03, 0.88, 8, 3, 0);
      d[i] = klemme(Math.round(c[0]), 0, 255);
      d[i + 1] = klemme(Math.round(c[1]), 0, 255);
      d[i + 2] = klemme(Math.round(c[2]), 0, 255);
    }
  }

  // Gen 8: knackig, kühl, leicht geschärft (Unsharp Mask) + volle Auflösung.
  function farbeHD(img, w, h) {
    var d = img.data;
    var src = new Uint8ClampedArray(d);
    var i, x, y;
    // Schärfen nur innen, damit die Ränder sauber bleiben.
    for (y = 1; y < h - 1; y++) {
      for (x = 1; x < w - 1; x++) {
        i = (y * w + x) * 4;
        if (src[i + 3] === 0) continue;
        var up = i - w * 4, dn = i + w * 4;
        for (var k = 0; k < 3; k++) {
          var mittel = (src[i - 4 + k] + src[i + 4 + k] + src[up + k] + src[dn + k]) * 0.25;
          d[i + k] = klemme(Math.round(src[i + k] + (src[i + k] - mittel) * 0.38), 0, 255);
        }
      }
    }
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      var c = farbRegler(d[i], d[i + 1], d[i + 2], 1.20, 1.15, 1.02, 1.03, 1.05, 0, 1, 4);
      d[i] = klemme(Math.round(c[0]), 0, 255);
      d[i + 1] = klemme(Math.round(c[1]), 0, 255);
      d[i + 2] = klemme(Math.round(c[2]), 0, 255);
    }
  }

  /* ---------- Bildschirm-Overlays ---------- */
  function zeichneRaster(ctx, B, H, abstand, alpha, farbe) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = farbe;
    var x, y;
    for (x = 0; x < B; x += abstand) ctx.fillRect(x, 0, 1, H);
    for (y = 0; y < H; y += abstand) ctx.fillRect(0, y, B, 1);
    ctx.restore();
  }

  function zeichneScanlines(ctx, B, H, abstand, alpha, farbe) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = farbe;
    for (var y = 0; y < H; y += abstand) ctx.fillRect(0, y, B, 1);
    ctx.restore();
  }

  function zeichneBloom(ctx, p, stufe, B, H, art) {
    var bp = bloomPuffer();
    if (!bp) return;
    bp.x.setTransform(1, 0, 0, 1, 0, 0);
    bp.x.globalAlpha = 1;
    bp.x.globalCompositeOperation = 'source-over';
    bp.x.clearRect(0, 0, bp.b, bp.h);
    bp.x.imageSmoothingEnabled = true;
    try { bp.x.drawImage(p.c, 0, 0, bp.b, bp.h); } catch (e) { return; }
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = stufe === 2 ? 0.15 : stufe === 3 ? 0.24 : 0.13;
    ctx.imageSmoothingEnabled = true;
    try {
      if (contextFilterOK(ctx)) ctx.filter = 'blur(' + (stufe === 3 ? 4 : 3) + 'px)';
    } catch (e) {}
    ctx.drawImage(bp.c, 0, 0, bp.b, bp.h, 0, 0, B, H);
    ctx.restore();
    void art;
  }

  function contextFilterOK(ctx) {
    // Ältere Browser kennen ctx.filter nicht; dann bleibt der Bloom weich gezeichnet.
    return 'filter' in ctx;
  }

  function zeichneWarmlicht(ctx, B, H, art) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(0.55, 'rgba(255,170,80,0.28)');
    g.addColorStop(1, 'rgba(120,60,30,0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, B, H);
    ctx.restore();
    // kleine schwebende Lichtpunkte (nur Welt/Kampf, nicht in Menüs)
    if (art !== 'menue' && art !== 'titel' && typeof AL.zeit === 'number') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 9; i++) {
        var x = ((i * 83 + AL.zeit * 0.012 * (1 + i % 3)) % B + B) % B;
        var y = (i * 47 + 18 + Math.sin(AL.zeit / 900 + i) * 14 + H) % H;
        ctx.globalAlpha = 0.14 + 0.12 * Math.abs(Math.sin(AL.zeit / 700 + i * 1.7));
        ctx.fillStyle = '#ffe9a8';
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      ctx.restore();
    }
  }

  function zeichneVignette(ctx, B, H, staerke) {
    ctx.save();
    var g = ctx.createRadialGradient(B / 2, H / 2, Math.min(B, H) * 0.30, B / 2, H / 2, Math.max(B, H) * 0.72);
    g.addColorStop(0, 'rgba(10,8,28,0)');
    g.addColorStop(0.72, 'rgba(10,8,28,' + (staerke * 0.35) + ')');
    g.addColorStop(1, 'rgba(8,6,22,' + staerke + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, B, H);
    ctx.restore();
  }

  // Kleines Farb-Glanzband für Stufe 4 (HD-Kristall)
  function zeichneHDGlanz(ctx, B, H, art) {
    if (art === 'menue') return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var g = ctx.createLinearGradient(0, 0, B, H);
    g.addColorStop(0, 'rgba(180,240,255,0.07)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.025)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.05)');
    g.addColorStop(1, 'rgba(180,240,255,0.04)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, B, H);
    ctx.restore();
  }

  /* ---------- Stil auf den aktuellen Bildschirm anwenden ---------- */
  // art: 'welt' | 'kampf' | 'titel' | 'menue' (nur kleine Feinheiten unterscheiden sich).
  AL.stilAnwenden = function (ctx, art) {
    if (!ctx || !ctx.canvas) return;
    var B = AL.B || 480, H = AL.H || 270;
    var stufe = AL.stilAktuell();
    try {
      var p = puffer(stufe);
      if (!p) return;

      // 1) Aktuellen Bildschirm in den Puffer zeichnen (ggf. kleiner).
      p.x.setTransform(1, 0, 0, 1, 0, 0);
      p.x.globalAlpha = 1;
      p.x.globalCompositeOperation = 'source-over';
      p.x.imageSmoothingEnabled = false;
      try { if ('filter' in p.x) p.x.filter = 'none'; } catch (e) {}
      p.x.clearRect(0, 0, p.b, p.h);
      p.x.drawImage(ctx.canvas, 0, 0, B, H, 0, 0, p.b, p.h);

      // 2) Farbpalette / Look umrechnen.
      var daten = null;
      try {
        if (typeof p.x.getImageData === 'function') daten = p.x.getImageData(0, 0, p.b, p.h);
      } catch (e) { daten = null; }
      if (daten && daten.data && daten.data.length >= p.b * p.h * 4) {
        if (stufe === 0) paletteGB(daten, p.b, p.h);
        else if (stufe === 1) paletteDS(daten, p.b, p.h);
        else if (stufe === 2) farbe3DS(daten, p.b, p.h);
        else if (stufe === 3) farbeGen7(daten, p.b, p.h);
        else farbeHD(daten, p.b, p.h);
        try { p.x.putImageData(daten, 0, 0); } catch (e) {}
      }

      // 3) Puffer auf den Bildschirm zeichnen.
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.imageSmoothingEnabled = false;
      try { if ('filter' in ctx) ctx.filter = 'none'; } catch (e) {}
      ctx.drawImage(p.c, 0, 0, p.b, p.h, 0, 0, B, H);

      // 4) Stil-Overlays.
      if (stufe === 0) {
        if (art !== 'titel' && art !== 'menue') {
          zeichneRaster(ctx, B, H, 3, 0.045, '#101418');
          // leichte Randabdunklung wie bei einem alten LCD
          zeichneVignette(ctx, B, H, 0.10);
        }
      } else if (stufe === 1) {
        if (art !== 'titel' && art !== 'menue') {
          zeichneScanlines(ctx, B, H, 3, 0.055, '#0a1424');
          zeichneVignette(ctx, B, H, 0.12);
        }
      } else if (stufe === 2) {
        zeichneBloom(ctx, p, stufe, B, H, art);
        if (art !== 'titel' && art !== 'menue') zeichneScanlines(ctx, B, H, 3, 0.04, '#06101a');
      } else if (stufe === 3) {
        zeichneBloom(ctx, p, stufe, B, H, art);
        zeichneWarmlicht(ctx, B, H, art);
        zeichneVignette(ctx, B, H, 0.34);
      } else {
        zeichneBloom(ctx, p, stufe, B, H, art);
        zeichneHDGlanz(ctx, B, H, art);
        zeichneVignette(ctx, B, H, 0.19);
      }
      ctx.restore();
    } catch (e) {
      // Ein Grafikfehler darf das Spiel nie anhalten.
    }
  };

  /* ---------- Kleine Stilvorschau für Menüs ---------- */
  // Zeichnet ein Rechteck im Farbklima der Stufe (mit Mini-Landschaft).
  AL.stilIcon = function (ctx, x, y, stufe, w, h) {
    if (!ctx) return;
    var s = AL.STUFEN[klemme(Math.floor(Number(stufe) || 0), 0, 4)];
    var farben = {
      0: ['#a8dcff', '#7fc96a', '#5aa64b', '#3f6aa8'],
      1: ['#8fc3dd', '#5d94b8', '#3f6f8a', '#213f5c'],
      2: ['#ffd08a', '#f39a5a', '#7cba6a', '#2b4a6a'],
      3: ['#ffe08a', '#ff9e4a', '#4fc3a1', '#244a6e'],
      4: ['#c8f4ff', '#6fd0f5', '#5a9be8', '#23305c']
    }[s.nr];
    ctx.save();
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, farben[0]); g.addColorStop(0.55, farben[1]); g.addColorStop(1, farben[2]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    // Mini-Berge und Boden
    ctx.fillStyle = farben[3];
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.18, y + h * 0.48);
    ctx.lineTo(x + w * 0.36, y + h * 0.72);
    ctx.lineTo(x + w * 0.56, y + h * 0.34);
    ctx.lineTo(x + w * 0.82, y + h * 0.7);
    ctx.lineTo(x + w, y + h * 0.5);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = farben[2];
    ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
    if (s.nr === 0) {
      ctx.globalAlpha = 0.22; ctx.fillStyle = '#101418';
      for (var lx = x; lx < x + w; lx += 2) ctx.fillRect(lx, y, 1, h);
      for (var ly = y; ly < y + h; ly += 2) ctx.fillRect(x, ly, w, 1);
    } else if (s.nr <= 2) {
      ctx.globalAlpha = 0.12; ctx.fillStyle = '#081426';
      for (var sy = y; sy < y + h; sy += 3) ctx.fillRect(x, sy, w, 1);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = s.farbe; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  };

  /* ---------- Kartenwachstum mit der Grafikstufe ---------- */
  // Begehbare Zeichen der Oberwelt (ohne dynamische Tore/Schalter).
  var LAUFBAR = '.,wSspAmdEBP+1235><^v';
  var BLOCK = '~TFVZKIL*HhRDWXYCJ';

  function hashText(text) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  var BODEN_JE_BIOM = {
    wiese: '.', wald: '.', klippe: '.', meer: 's', schnee: 'S',
    glut: 'A', fels: '.', schatten: 'd', himmel: '.'
  };
  var RAND_JE_BIOM = {
    wiese: 'T', wald: 'T', klippe: 'F', meer: 'T', schnee: 'F',
    glut: 'V', fels: 'F', schatten: 'T', himmel: 'F'
  };
  var BEUTE_JE_STUFE = {
    1: ['Heiltrank'],
    2: ['Heiltrank', 'Fangkristall'],
    3: ['Guter Trank', 'Fangkristall', 'Statuskraut'],
    4: ['Guter Trank', 'Belebung', 'Fangkristall', 'Statuskraut']
  };

  function kopiereKarte(karte) {
    return JSON.parse(JSON.stringify(karte));
  }

  // Statische Begehbarkeit für die Expansionsprüfung (Türen nur mit Warp).
  function laufbar(ch, tuerOffen) {
    if (LAUFBAR.indexOf(ch) >= 0) return true;
    if (tuerOffen && 'DYJ'.indexOf(ch) >= 0) return true;
    return false;
  }
  function istRandBlock(ch) {
    return BLOCK.indexOf(ch) >= 0;
  }

  // Erweitert eine Karte um eine neue Fläche rechts und unten.
  // Die alten Koordinaten bleiben unverändert; nur die Ränder rechts/unten wachsen.
  AL.stilKarteErweitern = function (karte, stufe, karteId) {
    if (!karte || !karte.zeilen || !karte.zeilen.length) return karte;
    var kopie = kopiereKarte(karte);
    stufe = klemme(Math.floor(Number(stufe) || 0), 0, 4);
    if (stufe <= 0) return kopie;

    var altB = karte.zeilen[0].length;
    var altH = karte.zeilen.length;
    var dw = stufe * 5, dh = stufe * 4;
    var neuB = altB + dw, neuH = altH + dh;
    var id = String(karteId || karte.name || 'karte');
    var saat = hashText(id + '|' + stufe);
    var biome = karte.biome || 'wiese';
    var boden = BODEN_JE_BIOM[biome] || '.';
    var rand = RAND_JE_BIOM[biome] || 'T';

    // Grid als Zeichenmatrix aufbauen (alte Zeilen bleiben exakt erhalten).
    var g = [];
    var y, x;
    for (y = 0; y < altH; y++) {
      var zeile = karte.zeilen[y].split('');
      for (x = 0; x < dw; x++) zeile.push(boden);
      g.push(zeile);
    }
    for (y = altH; y < neuH; y++) {
      var neu = [];
      for (x = 0; x < neuB; x++) neu.push(boden);
      g.push(neu);
    }

    // Neue Außenkante blockieren: rechts, unten, sowie die neuen Stücke oben/links.
    for (y = 0; y < neuH; y++) g[y][neuB - 1] = rand;
    for (x = 0; x < neuB; x++) g[neuH - 1][x] = rand;
    for (x = altB; x < neuB; x++) g[0][x] = rand;
    for (y = altH; y < neuH; y++) g[y][0] = rand;

    // Reservierte alte Kacheln (Warps, NPCs, Trigger, Gegenstände) niemals öffnen.
    var reserviert = {};
    function merke(liste) {
      if (!liste) return;
      for (var i = 0; i < liste.length; i++) {
        if (liste[i] && liste[i].x != null) reserviert[liste[i].x + ',' + liste[i].y] = true;
      }
    }
    merke(karte.warps); merke(karte.npcs); merke(karte.trigger); merke(karte.gegenstaende);
    var warpSet = {};
    if (karte.warps) {
      for (var wi = 0; wi < karte.warps.length; wi++) {
        var wq = karte.warps[wi];
        warpSet[wq.x + ',' + wq.y] = true;
      }
    }

    // Sichere Öffnungen an der alten rechten und unteren Kante suchen.
    var rechts = [], unten = [];
    for (y = 2; y <= altH - 3; y++) {
      x = altB - 1;
      var ch = karte.zeilen[y].charAt(x);
      if ('TFV~'.indexOf(ch) < 0) continue;
      if (reserviert[x + ',' + y]) continue;
      if (!laufbar(karte.zeilen[y].charAt(x - 1), warpSet[(x - 1) + ',' + y])) continue;
      // Nicht direkt neben einem Rand-Warp öffnen.
      var nah = false;
      if (karte.warps) {
        for (var wj = 0; wj < karte.warps.length; wj++) {
          var wp = karte.warps[wj];
          if (wp.x === x && Math.abs(wp.y - y) <= 2) { nah = true; break; }
        }
      }
      if (nah) continue;
      var prio = hashText(id + '|r|' + y + '|' + saat);
      rechts.push({ x: x, y: y, seite: 'r', prio: prio });
    }
    for (x = 2; x <= altB - 3; x++) {
      y = altH - 1;
      var ch2 = karte.zeilen[y].charAt(x);
      if ('TFV~'.indexOf(ch2) < 0) continue;
      if (reserviert[x + ',' + y]) continue;
      if (!laufbar(karte.zeilen[y - 1].charAt(x), warpSet[x + ',' + (y - 1)])) continue;
      var nah2 = false;
      if (karte.warps) {
        for (var wk = 0; wk < karte.warps.length; wk++) {
          var wp2 = karte.warps[wk];
          if (wp2.y === y && Math.abs(wp2.x - x) <= 2) { nah2 = true; break; }
        }
      }
      if (nah2) continue;
      var prio2 = hashText(id + '|u|' + x + '|' + saat);
      unten.push({ x: x, y: y, seite: 'u', prio: prio2 });
    }
    rechts.sort(function (a, b) { return a.prio - b.prio; });
    unten.sort(function (a, b) { return a.prio - b.prio; });

    var tore = [];
    var anzahl = stufe === 1 ? 1 : 2;
    var erstRechts = (saat & 1) === 0;
    if (anzahl === 1) {
      if (erstRechts) { if (rechts.length) tore.push(rechts[0]); else if (unten.length) tore.push(unten[0]); }
      else { if (unten.length) tore.push(unten[0]); else if (rechts.length) tore.push(rechts[0]); }
    } else {
      // Bei zwei Öffnungen möglichst eine rechts und eine unten.
      var r0 = rechts[0], u0 = unten[0];
      if (r0 && u0) {
        if (erstRechts) { tore.push(r0); tore.push(u0); }
        else { tore.push(u0); tore.push(r0); }
      } else if (r0) {
        tore.push(r0);
        if (rechts[1]) tore.push(rechts[1]);
      } else if (u0) {
        tore.push(u0);
        if (unten[1]) tore.push(unten[1]);
      }
    }

    // Ohne sichere Öffnung bleibt die Karte unverändert (alte Koordinaten heil).
    if (!tore.length) {
      kopie.erweitert = { stufe: 0, alteBreite: altB, alteHoehe: altH, breite: altB, hoehe: altH, tore: [] };
      return kopie;
    }

    // Öffnungen und Wege in die neue Fläche schlagen.
    var rechteTore = [], untereTore = [];
    for (var t = 0; t < tore.length; t++) {
      var tor = tore[t];
      if (tor.seite === 'r') {
        g[tor.y][tor.x] = 'w';
        for (x = altB; x <= neuB - 2; x++) g[tor.y][x] = 'w';
        var vx = altB + 1 + (saat % Math.max(1, dw - 2));
        if (vx > neuB - 2) vx = neuB - 2;
        for (y = tor.y; y <= neuH - 2; y++) g[y][vx] = 'w';
        rechteTore.push(tor);
      } else {
        g[tor.y][tor.x] = 'w';
        for (y = altH; y <= neuH - 2; y++) g[y][tor.x] = 'w';
        var hy = altH + ((saat >>> 3) % Math.max(1, dh - 1));
        if (hy > neuH - 2) hy = neuH - 2;
        for (x = tor.x; x <= neuB - 2; x++) g[hy][x] = 'w';
        untereTore.push(tor);
      }
    }

    // Hohes Gras nur auf Karten mit Begegnungen (nicht auf Wegen).
    if (karte.begegnung && karte.begegnung.length) {
      // Fläche im rechten Streifen
      var gw = Math.max(1, Math.min(3, dw - 1));
      var gh = Math.max(1, Math.min(4, altH - 4));
      var gx0 = altB + (saat % Math.max(1, dw - 1));
      if (gx0 + gw - 1 > neuB - 2) gx0 = neuB - 1 - gw;
      var gy0 = 2 + ((saat >>> 5) % Math.max(1, altH - 4 - gh));
      if (gy0 + gh - 1 > altH - 2) gy0 = altH - 1 - gh;
      for (y = gy0; y < gy0 + gh; y++) {
        for (x = gx0; x < gx0 + gw; x++) {
          if (y > 0 && y < altH && x >= altB && x <= neuB - 2 && g[y][x] === boden) g[y][x] = ',';
        }
      }
      // Fläche im unteren Streifen
      var gw2 = Math.max(2, Math.min(6, altB - 6));
      var gh2 = Math.max(1, Math.min(3, dh - 1));
      var gx2 = 2 + ((saat >>> 7) % Math.max(1, altB - 5));
      if (gx2 + gw2 - 1 > neuB - 2) gx2 = neuB - 1 - gw2;
      var gy2 = altH + ((saat >>> 11) % Math.max(1, dh - 1));
      if (gy2 + gh2 - 1 > neuH - 2) gy2 = neuH - 1 - gh2;
      for (y = gy2; y < gy2 + gh2; y++) {
        for (x = gx2; x < gx2 + gw2; x++) {
          if (y >= altH && y <= neuH - 2 && x > 0 && x <= neuB - 2 && g[y][x] === boden) g[y][x] = ',';
        }
      }
    }

    // Neue Gegenstände hinten anhängen; nur auf freien, neuen Bodenkacheln.
    if (!kopie.gegenstaende) kopie.gegenstaende = [];
    var kandidaten = [];
    for (y = 1; y <= neuH - 2; y++) {
      for (x = 1; x <= neuB - 2; x++) {
        if (!(x >= altB || y >= altH)) continue;        // nur neue Fläche
        if (g[y][x] !== boden) continue;                // nicht auf Wegen/Gras
        kandidaten.push({ x: x, y: y, prio: hashText(id + '|i|' + x + '|' + y + '|' + saat) });
      }
    }
    kandidaten.sort(function (a, b) { return a.prio - b.prio; });
    var beute = BEUTE_JE_STUFE[stufe] || BEUTE_JE_STUFE[4];
    var neueItems = [];
    for (var b = 0; b < beute.length && b < kandidaten.length; b++) {
      var pos = kandidaten[b];
      var eintrag = { x: pos.x, y: pos.y, name: beute[b], anzahl: 1 };
      kopie.gegenstaende.push(eintrag);
      neueItems.push(eintrag);
    }

    kopie.zeilen = g.map(function (z) { return z.join(''); });
    kopie.erweitert = {
      stufe: stufe, alteBreite: altB, alteHoehe: altH, breite: neuB, hoehe: neuH,
      tore: tore.map(function (o) { return { x: o.x, y: o.y, seite: o.seite }; }),
      neueGegenstaende: neueItems.length
    };
    return kopie;
  };

  // Hilfsfunktion für Prüfungen: sind zwei Kartenflächen gleich groß und rechteckig?
  AL.stilKartePruefen = function (karte) {
    if (!karte || !karte.zeilen || !karte.zeilen.length) return false;
    var b = karte.zeilen[0].length;
    for (var i = 0; i < karte.zeilen.length; i++) if (karte.zeilen[i].length !== b) return false;
    return true;
  };
  void istRandBlock;
})();
