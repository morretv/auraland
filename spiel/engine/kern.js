/* Auraland – Kern: Grundwerte, Eingabe, Bitmap-Schrift, kleine Helfer.
   Alle Kommentare und Texte auf Deutsch. */
(function () {
  'use strict';
  var AL = window.AL = window.AL || {};

  AL.B = 480;            // interne Breite in Pixeln
  AL.H = 270;            // interne Höhe in Pixeln
  AL.K = 16;             // Kantenlänge einer Kachel in Pixeln

  AL.zeit = 0;           // Spielzeit in Millisekunden (läuft, solange das Spiel offen ist)
  AL.bildNr = 0;         // Nummer des aktuellen Bildes
  AL._frameWarten = [];

  /* ---------- Eingabe ---------- */
  AL.NEU = new Set();          // seit dem letzten Bild neu gedrückte Tasten (e.code)
  AL._neuJetzt = new Set();    // Tasten, die im aktuellen Bild ausgewertet werden
  AL.HALT = new Set();         // gerade gehaltene Tasten

  // Manche Browser und Hilfsprogramme liefern bei Tasten kein e.code. Dann hilft e.key.
  var TASTEN_NOT = {
    'Enter': 'Enter', ' ': 'Space', 'Spacebar': 'Space', 'Escape': 'Escape', 'Esc': 'Escape',
    'Backspace': 'Backspace', 'Tab': 'Tab', 'ArrowUp': 'ArrowUp', 'ArrowDown': 'ArrowDown',
    'ArrowLeft': 'ArrowLeft', 'ArrowRight': 'ArrowRight', 'Shift': 'ShiftLeft', 'F9': 'F9'
  };
  function tastencode(e) {
    if (e.code) return e.code;
    var k = e.key || '';
    if (TASTEN_NOT[k]) return TASTEN_NOT[k];
    if (k.length === 1) {
      if (k >= 'a' && k <= 'z') return 'Key' + k.toUpperCase();
      if (k >= 'A' && k <= 'Z') return 'Key' + k.toUpperCase();
      if (k >= '0' && k <= '9') return 'Digit' + k;
    }
    return k;
  }
  window.addEventListener('keydown', function (e) {
    // Texteingaben (z. B. Admin-Code oder Raumcode) nicht als Spieltasten lesen.
    var ziel = e.target;
    if (ziel && (ziel.tagName === 'INPUT' || ziel.tagName === 'TEXTAREA' || ziel.isContentEditable)) return;
    var c = tastencode(e);
    if (c === 'ArrowUp' || c === 'ArrowDown' || c === 'ArrowLeft' || c === 'ArrowRight' ||
        c === 'Space' || c === 'Tab' || c === 'F9') e.preventDefault();
    if (!e.repeat) AL.NEU.add(c);
    AL.HALT.add(c);
    if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (err) {} }
  });
  window.addEventListener('keyup', function (e) { AL.HALT.delete(tastencode(e)); });
  window.addEventListener('blur', function () { AL.HALT.clear(); });

  // Wurde eine der Tasten in diesem Bild neu gedrückt?
  AL.tippt = function () {
    var menge = AL._neuJetzt || AL.NEU;
    for (var i = 0; i < arguments.length; i++) if (menge.has(arguments[i])) return true;
    return false;
  };
  AL.aktion = function () { return AL.tippt('Space', 'Enter', 'KeyE', 'KeyZ'); };
  AL.zurueck = function () { return AL.tippt('Escape', 'Backspace', 'KeyX'); };
  AL.menueTaste = function () { return AL.tippt('Tab', 'KeyM', 'Escape'); };
  AL.gedrueckt = function () {
    for (var i = 0; i < arguments.length; i++) if (AL.HALT.has(arguments[i])) return true;
    return false;
  };
  // Richtungstasten: gibt 'up'|'down'|'left'|'right' oder null zurück (für Menüs: neu gedrückt)
  AL.richtungNeu = function () {
    if (AL.tippt('ArrowUp', 'KeyW')) return 'up';
    if (AL.tippt('ArrowDown', 'KeyS')) return 'down';
    if (AL.tippt('ArrowLeft', 'KeyA')) return 'left';
    if (AL.tippt('ArrowRight', 'KeyD')) return 'right';
    return null;
  };
  // Richtung, die gerade gehalten wird (für Laufen in der Welt)
  AL.richtungHalt = function () {
    var dx = (AL.gedrueckt('ArrowRight', 'KeyD') ? 1 : 0) - (AL.gedrueckt('ArrowLeft', 'KeyA') ? 1 : 0);
    var dy = (AL.gedrueckt('ArrowDown', 'KeyS') ? 1 : 0) - (AL.gedrueckt('ArrowUp', 'KeyW') ? 1 : 0);
    if (dx === 0 && dy === 0) return null;
    if (dx !== 0 && dy !== 0) return AL._letzteRichtung || (dy < 0 ? 'up' : 'down');
    var r = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    AL._letzteRichtung = r;
    return r;
  };

  /* ---------- Warten und Bilder ---------- */
  AL.warte = function (ms) {
    return new Promise(function (r) { setTimeout(r, Math.max(0, ms)); });
  };
  // Wartet auf das nächste Bild der Hauptschleife (rund 1/60 Sekunde).
  AL.frame = function () {
    return new Promise(function (r) { AL._frameWarten.push(r); });
  };
  AL.bilder = function (n) {
    var p = Promise.resolve();
    for (var i = 0; i < n; i++) p = p.then(function () { return AL.frame(); });
    return p;
  };

  /* ---------- Zufall und Zahlen ---------- */
  AL.zufall = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  AL.zufallF = function () { return Math.random(); };
  AL.klemme = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  AL.rng = function (saat) {
    var a = (saat >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Stabiler Zahlenwert für eine Kachelposition (für kleine Farbvarianten)
  AL.kachelZufall = function (x, y, s) {
    var n = (x * 374761393 + y * 668265263 + (s || 0) * 1442695041) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  AL.wahl = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  // Zahl mit fester Breite als Text (z. B. 007)
  AL.mitNullen = function (n, l) { var s = String(n); while (s.length < l) s = '0' + s; return s; };
  // Spielzeit als h:mm:ss
  AL.zeitText = function (ms) {
    var s = Math.floor((ms || 0) / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h + ':' + AL.mitNullen(m, 2) + ':' + AL.mitNullen(r, 2);
  };

  /* ---------- Bitmap-Schrift (5×7 Pixel, selbst gezeichnet) ---------- */
  var G = {
    'A': '.###./#...#/#...#/#####/#...#/#...#/#...#',
    'B': '####./#...#/#...#/####./#...#/#...#/####.',
    'C': '.###./#...#/#..../#..../#..../#...#/.###.',
    'D': '###../#..#./#...#/#...#/#...#/#..#./###..',
    'E': '#####/#..../#..../####./#..../#..../#####',
    'F': '#####/#..../#..../####./#..../#..../#....',
    'G': '.###./#...#/#..../#.###/#...#/#...#/.###.',
    'H': '#...#/#...#/#...#/#####/#...#/#...#/#...#',
    'I': '###../.#.../.#.../.#.../.#.../.#.../###..',
    'J': '..###/...#./...#./...#./...#./#..#./.##..',
    'K': '#...#/#..#./#.#../##.../#.#../#..#./#...#',
    'L': '#..../#..../#..../#..../#..../#..../#####',
    'M': '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
    'N': '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
    'O': '.###./#...#/#...#/#...#/#...#/#...#/.###.',
    'P': '####./#...#/#...#/####./#..../#..../#....',
    'Q': '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
    'R': '####./#...#/#...#/####./#.#../#..#./#...#',
    'S': '.####/#..../#..../.###./....#/....#/####.',
    'T': '#####/..#../..#../..#../..#../..#../..#..',
    'U': '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
    'V': '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
    'W': '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
    'X': '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
    'Y': '#...#/#...#/.#.#./..#../..#../..#../..#..',
    'Z': '#####/....#/...#./..#../.#.../#..../#####',
    'a': '...../...../.###./....#/.####/#...#/.####',
    'b': '#..../#..../####./#...#/#...#/#...#/####.',
    'c': '...../...../.###./#..../#..../#...#/.###.',
    'd': '....#/....#/.####/#...#/#...#/#...#/.####',
    'e': '...../...../.###./#...#/#####/#..../.###.',
    'f': '..##./.#..#/.#.../###../.#.../.#.../.#...',
    'g': '...../.####/#...#/#...#/.####/....#/.###.',
    'h': '#..../#..../####./#...#/#...#/#...#/#...#',
    'i': '..#../...../.##../..#../..#../..#../.###.',
    'j': '...#./...../..##./...#./...#./#..#./.##..',
    'k': '#..../#..../#..#./#.#../##.../#.#../#..#.',
    'l': '.##../..#../..#../..#../..#../..#../.###.',
    'm': '...../...../##.#./#.#.#/#.#.#/#.#.#/#.#.#',
    'n': '...../...../####./#...#/#...#/#...#/#...#',
    'o': '...../...../.###./#...#/#...#/#...#/.###.',
    'p': '...../####./#...#/#...#/####./#..../#....',
    'q': '...../.####/#...#/#...#/.####/....#/....#',
    'r': '...../...../#.##./##..#/#..../#..../#....',
    's': '...../...../.####/#..../.###./....#/####.',
    't': '.#.../.#.../###../.#.../.#.../.#..#/..##.',
    'u': '...../...../#...#/#...#/#...#/#..#./.##.#',
    'v': '...../...../#...#/#...#/#...#/.#.#./..#..',
    'w': '...../...../#...#/#.#.#/#.#.#/#.#.#/.#.#.',
    'x': '...../...../#...#/.#.#./..#../.#.#./#...#',
    'y': '...../#...#/#...#/#...#/.####/....#/.###.',
    'z': '...../...../#####/...#./..#../.#.../#####',
    '0': '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
    '1': '..#../.##../..#../..#../..#../..#../.###.',
    '2': '.###./#...#/....#/...#./..#../.#.../#####',
    '3': '####./....#/....#/.###./....#/....#/####.',
    '4': '...#./..##./.#.#./#..#./#####/...#./...#.',
    '5': '#####/#..../####./....#/....#/#...#/.###.',
    '6': '.###./#..../#..../####./#...#/#...#/.###.',
    '7': '#####/....#/...#./..#../.#.../.#.../.#...',
    '8': '.###./#...#/#...#/.###./#...#/#...#/.###.',
    '9': '.###./#...#/#...#/.####/....#/....#/.###.',
    '.': '...../...../...../...../...../.##../.##..',
    ',': '...../...../...../...../.##../..#../.#...',
    '!': '..#../..#../..#../..#../..#../...../..#..',
    '?': '.###./#...#/....#/...#./..#../...../..#..',
    ':': '...../.##../.##../...../.##../.##../.....',
    ';': '...../.##../.##../...../.##../..#../.#...',
    '-': '...../...../...../#####/...../...../.....',
    '+': '...../..#../..#../#####/..#../..#../.....',
    '*': '...../#.#.#/.###./#####/.###./#.#.#/.....',
    '/': '....#/....#/...#./..#../.#.../#..../#....',
    '(': '...#./..#../.#.../.#.../.#.../..#../...#.',
    ')': '.#.../..#../...#./...#./...#./..#../.#...',
    '"': '.#.#./.#.#./...../...../...../...../.....',
    "'": '..#../..#../...../...../...../...../.....',
    '%': '##..#/##.#./...#./..#../.#.../.#.##/#..##',
    '&': '.##../#..#./#..#./.##../#.#.#/#..#./.##.#',
    '=': '...../...../#####/...../#####/...../.....',
    '<': '...#./..#../.#.../#..../.#.../..#../...#.',
    '>': '#..../.#.../..#../...#./..#../.#.../#....',
    '…': '...../...../...../...../...../...../#.#.#',
    '↑': '..#../.###./#.#.#/..#../..#../..#../..#..',
    '↓': '..#../..#../..#../..#../#.#.#/.###./..#..',
    '←': '...../..#../.#.../#####/.#.../..#../.....',
    '→': '...../..#../...#./#####/...#./..#../.....',
    '–': '...../...../...../.###./...../...../.....',
    '—': '...../...../...../#####/...../...../.....',
    '♥': '...../.#.#./#####/#####/.###./..#../.....',
    '×': '...../...../#...#/.#.#./..#../.#.#./#...#',
    '•': '...../...../..#../.###./..#../...../.....',
    '♪': '..##./..#.#/..#../.#.../###../###../.....',
    '°': '.##../#..#./.##../...../...../...../.....',
    'ß': '####./#...#/#...#/###../#..#./#...#/###..',
    '_': '...../...../...../...../...../...../#####',
    '@': '.###./#...#/#.###/#.#.#/#.###/#..../.###.'
  };
  AL.SCHRIFT = G;

  // Zerlegt einen Glyphen-Text in Zeilen aus 0/1
  function glyphZeilen(str) { return str.split('/'); }

  // Zeichnet ein einzelnes Zeichen (mit Umlaut-Sonderfall) in eine kleine Zeichenfläche
  var glyphenCache = {};
  function glyphBild(ch, farbe, groesse, schatten) {
    var key = ch + '|' + farbe + '|' + groesse + '|' + (schatten || '-');
    if (glyphenCache[key]) return glyphenCache[key];
    var istUmlaut = 'äöüÄÖÜ'.indexOf(ch) >= 0;
    var basis = istUmlaut ? ch.replace('ä', 'a').replace('ö', 'o').replace('ü', 'u')
      .replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U') : ch;
    var def = G[basis];
    var c = document.createElement('canvas');
    var b = groesse;
    c.width = (5 * b) + (schatten ? b : 0);
    c.height = (8 * b) + (schatten ? b : 0);
    var x = c.getContext('2d');
    function mal(farbeJetzt, versatz) {
      x.fillStyle = farbeJetzt;
      if (istUmlaut) {
        // zwei Punkte über dem Buchstaben
        x.fillRect(1 * b + versatz, 0 * b + versatz, b, b);
        x.fillRect(3 * b + versatz, 0 * b + versatz, b, b);
      }
      if (!def) {
        // unbekanntes Zeichen: kleiner Kasten
        x.fillRect(b + versatz, 2 * b + versatz, 3 * b, 1 * b);
        x.fillRect(b + versatz, 5 * b + versatz, 3 * b, 1 * b);
        x.fillRect(b + versatz, 2 * b + versatz, 1 * b, 4 * b);
        x.fillRect(3 * b + versatz, 2 * b + versatz, 1 * b, 4 * b);
        return;
      }
      var zeilen = glyphZeilen(def);
      var y0 = istUmlaut ? 2 : 0;
      for (var r = 0; r < zeilen.length; r++) {
        var z = zeilen[r];
        for (var k = 0; k < 5; k++) {
          if (z.charAt(k) === '#') x.fillRect(k * b + versatz, (r + y0) * b + versatz, b, b);
        }
      }
    }
    if (schatten) mal(schatten, b);
    mal(farbe, 0);
    glyphenCache[key] = c;
    return c;
  }

  AL.ZEICHEN_B = 6;   // Zeichenbreite inklusive Abstand bei Größe 1
  AL.ZEILEN_H = 10;   // Zeilenhöhe bei Größe 1

  AL.textBreite = function (str, groesse) {
    var b = groesse || 1;
    return String(str).length * AL.ZEICHEN_B * b;
  };

  /* Zeichnet Text. opt: {farbe, groesse, schatten, ausricht:'links'|'mitte'|'rechts', maxBreite}
     Gibt die gezeichnete Breite zurück. */
  AL.text = function (ctx, str, x, y, opt) {
    opt = opt || {};
    var farbe = opt.farbe || '#f6f1e4';
    var b = opt.groesse || 1;
    var schatten = opt.schatten === undefined ? '#141220' : opt.schatten;
    str = String(str == null ? '' : str);
    var breite = str.length * AL.ZEICHEN_B * b;
    if (opt.ausricht === 'mitte') x -= Math.floor(breite / 2);
    else if (opt.ausricht === 'rechts') x -= breite;
    ctx.textBaseline = 'top';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === ' ') { x += AL.ZEICHEN_B * b; continue; }
      var g = glyphBild(ch, farbe, b, schatten);
      ctx.drawImage(g, x, y);
      x += AL.ZEICHEN_B * b;
    }
    return breite;
  };

  // Bricht Text in Zeilen um, die höchstens maxZ ein Zeichen breit sind.
  AL.umbruch = function (text, maxZ) {
    var woerter = String(text).split(/\s+/);
    var zeilen = [], aktuell = '';
    for (var i = 0; i < woerter.length; i++) {
      var w = woerter[i];
      if (!w) continue;
      if (aktuell.length === 0) aktuell = w;
      else if (aktuell.length + 1 + w.length <= maxZ) aktuell += ' ' + w;
      else { zeilen.push(aktuell); aktuell = w; }
      // sehr lange Wörter hart trennen
      while (aktuell.length > maxZ) {
        zeilen.push(aktuell.slice(0, maxZ));
        aktuell = aktuell.slice(maxZ);
      }
    }
    if (aktuell.length) zeilen.push(aktuell);
    return zeilen.length ? zeilen : [''];
  };

  /* ---------- Gestaltete Flächen (Holz, Kristall, Stoff) ---------- */
  // Zeichnet eine Platte im Auraland-Stil: dunkler Stoff, Kristallrahmen, Holz-Ecken.
  AL.platte = function (ctx, x, y, w, h, opt) {
    opt = opt || {};
    var r = 4;
    ctx.save();
    // Schatten
    ctx.fillStyle = 'rgba(10,8,22,0.35)';
    AL._rundung(ctx, x + 2, y + 2, w, h, r);
    ctx.fill();
    // Füllung (Stoff)
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, opt.oben || '#2a3358');
    g.addColorStop(1, opt.unten || '#1a2140');
    ctx.fillStyle = g;
    AL._rundung(ctx, x, y, w, h, r);
    ctx.fill();
    // Kristallrand
    ctx.lineWidth = 2;
    ctx.strokeStyle = opt.rand || '#7fd6e8';
    AL._rundung(ctx, x + 1, y + 1, w - 2, h - 2, r);
    ctx.stroke();
    // feine Innenlinie
    ctx.lineWidth = 1;
    ctx.strokeStyle = opt.innen || 'rgba(190,240,250,0.18)';
    AL._rundung(ctx, x + 4, y + 4, w - 8, h - 8, r - 1);
    ctx.stroke();
    // Holz-Ecken
    ctx.fillStyle = opt.holz || '#a9743f';
    ctx.fillRect(x + 3, y + 3, 3, 3);
    ctx.fillRect(x + w - 6, y + 3, 3, 3);
    ctx.fillRect(x + 3, y + h - 6, 3, 3);
    ctx.fillRect(x + w - 6, y + h - 6, 3, 3);
    ctx.fillStyle = opt.holzHell || '#d9a45e';
    ctx.fillRect(x + 3, y + 3, 3, 1);
    ctx.fillRect(x + w - 6, y + 3, 3, 1);
    ctx.restore();
  };

  AL._rundung = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Farbige Fläche mit Kristallrand
  AL.knopfFlaeche = function (ctx, x, y, w, h, aktiv, opt) {
    opt = opt || {};
    ctx.save();
    ctx.fillStyle = aktiv ? (opt.aktiv || '#3a6f9e') : (opt.ruhig || '#26304f');
    AL._rundung(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.lineWidth = aktiv ? 2 : 1;
    ctx.strokeStyle = aktiv ? (opt.rand || '#aef0ff') : 'rgba(140,200,225,0.45)';
    AL._rundung(ctx, x + 1, y + 1, w - 2, h - 2, 3);
    ctx.stroke();
    if (aktiv) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x + 3, y + 2, w - 6, 1);
    }
    ctx.restore();
  };

  /* ---------- Kleine Mathe-Helfer für Bewegung ---------- */
  AL.linear = function (a, b, t) { return a + (b - a) * AL.klemme(t, 0, 1); };
  AL.abklingen = function (t) { return Math.max(0, 1 - t); };
  AL.richtungDelta = function (r) {
    return r === 'left' ? [-1, 0] : r === 'right' ? [1, 0] : r === 'up' ? [0, -1] : r === 'down' ? [0, 1] : [0, 0];
  };
  AL.gegenrichtung = function (r) {
    return r === 'left' ? 'right' : r === 'right' ? 'left' : r === 'up' ? 'down' : 'up';
  };

  /* ---------- Bildschirmsteuerung für Handys und Tablets ---------- */
  (function bindeTouch() {
    var box = document.getElementById('touch');
    if (!box || !box.querySelectorAll) return;
    var mitTouch = ('ontouchstart' in window) || (navigator && navigator.maxTouchPoints > 0);
    if (mitTouch && document.body && document.body.classList) document.body.classList.add('touch');
    var knoepfe = box.querySelectorAll('button[data-k]');
    for (var i = 0; i < knoepfe.length; i++) {
      (function (btn) {
        var code = btn.getAttribute('data-k');
        function los(e) {
          e.preventDefault();
          AL.NEU.add(code); AL.HALT.add(code);
          if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (err) {} }
        }
        function ende(e) { e.preventDefault(); AL.HALT.delete(code); }
        btn.addEventListener('pointerdown', los);
        btn.addEventListener('pointerup', ende);
        btn.addEventListener('pointercancel', ende);
        btn.addEventListener('pointerleave', ende);
      })(knoepfe[i]);
    }
  })();
})();
