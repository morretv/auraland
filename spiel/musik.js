/*
 * Auraland – Musik und Klänge (spiel/musik.js)
 * ------------------------------------------------------------
 * Dieses Modul erzeugt alle Töne selbst mit der WebAudio-Schnittstelle
 * des Browsers. Es werden keine Audiodateien geladen und keine bekannten
 * Melodien verwendet. Alle Stücke und Klänge sind selbst komponiert.
 *
 * Aufbau:
 *   1. Notenhilfen (Notennamen -> Frequenz, Akkorde)
 *   2. Die 17 Musikstücke als lesbare Daten (Takte, Akkorde, Wellenform)
 *   3. Ein kleiner Schritt-Sequencer, der die Takte endlos wiederholt
 *   4. Die 18 Klangeffekte (SFX)
 *   5. Die öffentliche Schnittstelle AL.AUDIO
 *
 * Die öffentliche Schnittstelle (siehe spiel/VERTRAG.md, Abschnitt 7):
 *   AL.AUDIO.spiele(track)
 *   AL.AUDIO.stoppe()
 *   AL.AUDIO.sfx(name)
 *   AL.AUDIO.setzeLautstaerke(wert)   // 0..1
 *   AL.AUDIO.setzeMusikAn(an)         // true/false
 *   AL.AUDIO.aktuell()                // Name des Stücks oder null
 *   AL.AUDIO.wecke()                  // AudioContext nach der ersten Eingabe starten
 */
(function () {
  'use strict';

  var global = (typeof window !== 'undefined') ? window
             : (typeof globalThis !== 'undefined') ? globalThis : this;
  global.AL = global.AL || {};

  /* ============================================================
   * 1. Notenhilfen
   * ============================================================ */

  // Halbtonschritte der Stammtöne ab C
  var STAMM = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

  // Wandelt eine Notenbezeichnung wie "f#4" oder "bb3" in eine MIDI-Nummer um.
  // c4 = 60, a4 = 69. Gibt null zurück, wenn der Text keine Note ist.
  function noteZuMidi(text) {
    var m = /^([a-g])([#b]?)(\d)$/.exec(String(text).toLowerCase());
    if (!m) return null;
    var halb = STAMM[m[1]];
    if (m[2] === '#') halb += 1;
    else if (m[2] === 'b') halb -= 1;
    return 12 * (parseInt(m[3], 10) + 1) + halb;
  }

  // MIDI-Nummer -> Frequenz in Hertz (Kammerton a4 = 440 Hz)
  function hz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Ein Akkordname wie "G", "Em", "Bb", "C#m", "A7", "Dm" wird in
  // Grundton (Halbtonschritt ab C) und Intervalle zerlegt.
  function akkordInfo(name) {
    var m = /^([A-G])([#b]?)(m|maj7|7|dim|sus4)?$/.exec(name);
    if (!m) return null;
    var pc = STAMM[m[1].toLowerCase()];
    if (m[2] === '#') pc += 1;
    else if (m[2] === 'b') pc -= 1;
    pc = ((pc % 12) + 12) % 12;
    var art = m[3] || '';
    var intervalle;
    if (art === 'm') intervalle = [0, 3, 7];
    else if (art === '7') intervalle = [0, 4, 7, 10];
    else if (art === 'maj7') intervalle = [0, 4, 7, 11];
    else if (art === 'dim') intervalle = [0, 3, 6];
    else if (art === 'sus4') intervalle = [0, 5, 7];
    else intervalle = [0, 4, 7];
    return { pc: pc, intervalle: intervalle };
  }

  /* ============================================================
   * 2. Die Musikstücke
   * ------------------------------------------------------------
   * Jedes Stück ist ein Objekt:
   *   bpm       Schläge pro Minute (ein Viertelschlag = 4 Sequenzschritte)
   *   mel       Melodie: Liste von Takten, jeder Takt 16 Schritte
   *             Note = "d5" | Akkord = "c4+e4+g4" | "~" = Ton halten | "." = Pause
   *   akkorde   Akkordfolge je Takt, z. B. "G" oder "Bb C" (zwei halbe Takte)
   *   bass      Muster für die Bassstimme: 'walk' | 'lang' | 'puls' | 'treib' | 'ruhig'
   *   pad       Muster für die Akkordflächen: 'lang' | 'weich' | 'puls'
   *   schlag    Schlagzeugmuster (16 Schritte): k=Trommel, s=Snare, h=Becken, t=Tom
   *   wellen    Wellenform je Stimme (square, triangle, sine, sawtooth)
   *   laut      Lautstärke je Stimme (0..1)
   * ============================================================ */

  var STUECKE = {};
  function M(name, def) { STUECKE[name] = def; }

  // --- titel: einprägsam, hoffnungsvoll, G-Dur ---
  M('titel', (function () {
    var a = 'd5 . b4 . g4 . b4 . d5 . e5 . d5 ~ . .';
    var b = 'c5 . a4 . e4 . a4 . c5 . d5 . c5 ~ . .';
    var c = 'b4 . g4 . d4 . g4 . b4 . c5 . b4 ~ . .';
    var d = 'a4 . . . d5 . . . g5 ~ . . f#5 ~ . .';
    var e = 'b4 . g4 . d5 . b4 . g5 ~ e5 ~ d5 ~ b4 ~';
    var f = 'g4 ~ . . d5 . b4 . g4 ~ . . . . . .';
    return {
      bpm: 104,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.16, bass: 0.15, pad: 0.05, schlag: 0.15 },
      mel: [a, a, b, c, a, a, e, f],
      akkorde: ['G', 'Em', 'C', 'D', 'G', 'Em', 'C', 'G'],
      bass: 'walk', pad: 'lang', schlag: null
    };
  })());

  // --- dorf: warm und freundlich, F-Dur ---
  M('dorf', (function () {
    var a = 'a4 . c5 . f5 . e5 . d5 . c5 . a4 ~ . .';
    var b = 'f4 . a4 . d5 . c5 . b4 . a4 . f4 ~ . .';
    var c = 'd5 . f5 . d5 . bb4 . d5 . f5 . g5 ~ f5 ~';
    var d = 'e5 . g5 . e5 . c5 . g4 . c5 . e5 ~ . .';
    var e = 'a4 . c5 . f5 . a5 . g5 . f5 . e5 ~ c5 ~';
    var f = 'd5 . . . a4 . . . d5 . e5 . f5 ~ e5 ~';
    var g = 'd5 . bb4 . d5 . f5 . e5 . c5 . e5 . g5 .';
    var h = 'f5 ~ . . c5 . a4 . f4 ~ . . . . . .';
    return {
      bpm: 92,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.15, bass: 0.14, pad: 0.048, schlag: 0.14 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Bb C', 'F'],
      bass: 'walk', pad: 'lang', schlag: null
    };
  })());

  // --- wiese: leicht und lebendig, D-Dur ---
  M('wiese', (function () {
    var a = 'f#5 . e5 . d5 . a4 . d5 . e5 . f#5 ~ e5 ~';
    var b = 'd5 . b4 . d5 . f#5 . e5 . d5 . b4 ~ . .';
    var c = 'b4 . d5 . g5 . f#5 . e5 . d5 . b4 ~ d5 ~';
    var d = 'c#5 . e5 . a5 . g5 . e5 . c#5 . a4 ~ . .';
    var e = 'f#5 . a5 . f#5 . d5 . f#5 . e5 . d5 ~ . .';
    var f = 'b4 . d5 . f#5 . e5 . d5 . b4 . d5 ~ . .';
    var g = 'd5 . b4 . d5 . g5 . e5 . c#5 . e5 . a5 .';
    var h = 'd5 ~ . . a4 . d5 . d5 ~ . . . . . .';
    return {
      bpm: 116,
      wellen: { mel: 'square', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.075, bass: 0.14, pad: 0.045, schlag: 0.13 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G A', 'D'],
      bass: 'puls', pad: 'weich', schlag: 'k...h...k...h...'
    };
  })());

  // --- wald: ruhig und geheimnisvoll, E-Moll ---
  M('wald', (function () {
    var a = 'e5 . g5 . b5 . a5 . g5 . e5 . b4 ~ . .';
    var b = 'c5 . e5 . g5 . e5 . d5 . c5 . g4 ~ . .';
    var c = 'd5 . g5 . b5 . a5 . g5 . d5 . b4 ~ . .';
    var d = 'a4 . d5 . f#5 . e5 . d5 . a4 . d5 ~ e5 ~';
    var e = 'e5 . g5 . b5 . a5 . g5 . f#5 . e5 ~ . .';
    var f = 'c5 . e5 . g5 . e5 . d5 . c5 . e5 ~ . .';
    var g = 'a4 . c5 . e5 . a5 . b4 . d#5 . f#5 . b5 .';
    var h = 'e5 ~ . . b4 . e5 . e5 ~ . . . . . .';
    return {
      bpm: 100,
      wellen: { mel: 'sine', bass: 'triangle', pad: 'triangle' },
      laut: { mel: 0.17, bass: 0.14, pad: 0.04, schlag: 0.12 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am B', 'Em'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- klippe: frischer Wind über der Küste, A-Dur ---
  M('klippe', (function () {
    var a = 'e5 . a5 . e5 . c#5 . e5 . d5 . c#5 ~ b4 ~';
    var b = 'b4 . e5 . g#5 . e5 . b4 . c#5 . d5 ~ e5 ~';
    var c = 'f#5 . a5 . d5 . f#5 . e5 . d5 . a4 ~ . .';
    var d = 'a4 . c#5 . e5 . a5 . g#5 . e5 . c#5 ~ b4 ~';
    var e = 'e5 . a5 . e5 . c#5 . a4 . c#5 . e5 ~ a5 ~';
    var f = 'b5 . g#5 . e5 . b4 . e5 . g#5 . b5 ~ a5 ~';
    var g = 'f#5 . d5 . a4 . d5 . f#5 . e5 . d5 ~ . .';
    var h = 'c#5 . e5 . a5 . e5 . c#5 . a4 . a4 ~ . .';
    return {
      bpm: 120,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.15, bass: 0.14, pad: 0.045, schlag: 0.13 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['A', 'E', 'D', 'A', 'A', 'E', 'D', 'A'],
      bass: 'treib', pad: 'weich', schlag: 'k...h...k...h...'
    };
  })());

  // --- meer: ruhig wogend, D-Moll ---
  M('meer', (function () {
    var a = 'd5 ~ . f5 . a5 ~ . g5 . f5 ~ e5 ~ . .';
    var b = 'd5 ~ . f5 . bb5 ~ . a5 . g5 ~ f5 ~ . .';
    var c = 'c5 ~ . e5 . a5 ~ . g5 . f5 ~ c5 ~ . .';
    var d = 'e5 ~ . g5 . g5 ~ . f5 . e5 ~ d5 ~ e5 ~';
    var e = 'd5 ~ . f5 . a5 ~ . g5 . f5 ~ a5 ~ . .';
    var f = 'bb5 ~ . a5 . f5 ~ . d5 . f5 ~ g5 ~ . .';
    var g = 'g5 ~ . bb5 . d5 ~ . e5 . c#5 ~ a4 ~ . .';
    var h = 'd5 ~ . . a4 ~ . . d5 ~ . . . . . .';
    return {
      bpm: 80,
      wellen: { mel: 'sine', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.17, bass: 0.15, pad: 0.05, schlag: 0.12 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm A', 'Dm'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- schnee: klar und kühl, E-Dur ---
  M('schnee', (function () {
    var a = 'g#5 . e5 . b5 . g#5 . f#5 . e5 . b4 ~ . .';
    var b = 'c#5 . e5 . g#5 . e5 . c#5 . e5 . g#5 ~ . .';
    var c = 'a5 . e5 . c#5 . e5 . a5 . g#5 . e5 ~ . .';
    var d = 'b4 . d#5 . f#5 . b5 . a5 . f#5 . d#5 ~ . .';
    var e = 'g#5 . b5 . g#5 . e5 . b5 . g#5 . e5 ~ . .';
    var f = 'c#5 . e5 . g#5 . e5 . c#5 . g#5 . e5 ~ . .';
    var g = 'a4 . c#5 . e5 . a5 . b4 . d#5 . f#5 . b5 .';
    var h = 'e5 ~ . . b4 . e5 . e5 ~ . . . . . .';
    return {
      bpm: 88,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.15, bass: 0.14, pad: 0.05, schlag: 0.12 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A B', 'E'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- glut: treibend und feurig, D-Moll ---
  M('glut', (function () {
    var a = 'd5 . d5 . f5 . e5 . d5 . a4 . d5 ~ e5 ~';
    var b = 'f5 . f5 . bb5 . a5 . f5 . d5 . f5 ~ . .';
    var c = 'e5 . e5 . g5 . f5 . e5 . c5 . e5 ~ g5 ~';
    var d = 'a4 . c#5 . e5 . a5 . g5 . e5 . c#5 ~ . .';
    var e = 'd5 . a5 . d5 . f5 . a5 . f5 . d5 ~ e5 ~';
    var f = 'f5 . bb5 . f5 . d5 . f5 . g5 . a5 ~ bb5 ~';
    var g = 'g5 . e5 . c5 . e5 . a4 . c#5 . e5 . a5 .';
    var h = 'd5 ~ . . a4 . d5 . d5 ~ . . . . . .';
    return {
      bpm: 132,
      wellen: { mel: 'square', bass: 'triangle', pad: 'sawtooth' },
      laut: { mel: 0.075, bass: 0.15, pad: 0.028, schlag: 0.16 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Dm', 'Bb', 'C', 'A', 'Dm', 'Bb', 'C A', 'Dm'],
      bass: 'treib', pad: 'puls', schlag: 'k.h.s.h.k.h.s.h.'
    };
  })());

  // --- fels: erdig und standhaft, G-Moll ---
  M('fels', (function () {
    var a = 'g4 . bb4 . d5 . c5 . bb4 . g4 . d4 ~ . .';
    var b = 'eb5 . bb4 . g4 . bb4 . eb5 . d5 . bb4 ~ . .';
    var c = 'd5 . f5 . bb5 . a5 . f5 . d5 . bb4 ~ . .';
    var d = 'c5 . f5 . a5 . g5 . f5 . c5 . a4 ~ . .';
    var e = 'g4 . d5 . g5 . f5 . d5 . bb4 . g4 ~ . .';
    var f = 'eb5 . g5 . bb5 . g5 . eb5 . d5 . bb4 ~ . .';
    var g = 'c5 . eb5 . g5 . c5 . d5 . f#5 . a5 . d5 .';
    var h = 'g4 ~ . . d5 . g4 . g4 ~ . . . . . .';
    return {
      bpm: 96,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'triangle' },
      laut: { mel: 0.16, bass: 0.16, pad: 0.045, schlag: 0.15 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Eb', 'Cm D', 'Gm'],
      bass: 'walk', pad: 'lang', schlag: 'k...t...k...t...'
    };
  })());

  // --- schatten: geheimnisvoll und leis, A-Moll ---
  M('schatten', (function () {
    var a = 'a4 . . e5 . . d5 . . c5 . . b4 ~ . .';
    var b = 'a4 . . c5 . . f5 . . e5 . . c5 ~ . .';
    var c = 'd5 . . f5 . . a5 . . g5 . . f5 ~ e5 ~';
    var d = 'e5 . . g#5 . . b5 . . a5 . . g#5 ~ . .';
    var e = 'a5 . . e5 . . c5 . . e5 . . a4 ~ . .';
    var f = 'f5 . . c5 . . a4 . . c5 . . f5 ~ . .';
    var g = 'bb4 . . d5 . . f5 . . e5 . . g#5 . . b5';
    var h = 'a4 ~ . . . . . . a4 ~ . . . . . .';
    return {
      bpm: 92,
      wellen: { mel: 'sine', bass: 'triangle', pad: 'triangle' },
      laut: { mel: 0.17, bass: 0.14, pad: 0.038, schlag: 0.11 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'Bb E', 'Am'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- himmel: erhaben und weit, D-Dur ---
  M('himmel', (function () {
    var a = 'd5 ~ ~ . a5 ~ . . f#5 ~ . . a5 ~ . .';
    var b = 'b5 ~ . . f#5 ~ . . d5 ~ . . f#5 ~ . .';
    var c = 'g5 ~ . . b5 ~ . . a5 ~ . . g5 ~ . .';
    var d = 'e5 ~ . . a5 ~ . . g5 ~ . . e5 ~ . .';
    var e = 'd5 ~ . . a5 ~ . . f#5 ~ . . d5 ~ . .';
    var f = 'b4 ~ . . f#5 ~ . . b5 ~ . . a5 ~ . .';
    var g = 'g5 ~ . . b5 ~ . . a5 ~ . . e5 ~ . .';
    var h = 'd5 ~ ~ ~ . . . . d5 ~ ~ ~ . . . .';
    return {
      bpm: 84,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.16, bass: 0.14, pad: 0.055, schlag: 0.12 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G A', 'D'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- arena: energetisch und stolz, C-Moll ---
  M('arena', (function () {
    var a = 'c5 . c5 . eb5 . d5 . c5 . g4 . c5 ~ d5 ~';
    var b = 'ab4 . c5 . eb5 . d5 . c5 . ab4 . c5 ~ . .';
    var c = 'bb4 . eb5 . g5 . f5 . eb5 . bb4 . eb5 ~ . .';
    var d = 'f5 . f5 . bb5 . ab5 . f5 . d5 . f5 ~ . .';
    var e = 'c5 . g5 . c5 . eb5 . g5 . eb5 . c5 ~ d5 ~';
    var f = 'ab5 . eb5 . c5 . eb5 . ab5 . g5 . f5 ~ eb5 ~';
    var g = 'f5 . c5 . ab4 . c5 . g5 . d5 . bb4 . d5 .';
    var h = 'c5 ~ . . g4 . c5 . c5 ~ . . . . . .';
    return {
      bpm: 128,
      wellen: { mel: 'square', bass: 'triangle', pad: 'triangle' },
      laut: { mel: 0.07, bass: 0.15, pad: 0.04, schlag: 0.16 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'Fm G', 'Cm'],
      bass: 'treib', pad: 'puls', schlag: 'k.h.s.h.k.h.s.h.'
    };
  })());

  // --- kampf: schnell und spannend, E-Moll ---
  M('kampf', (function () {
    var a = 'e5 . e5 . g5 . e5 . f#5 . e5 . b4 ~ d5 ~';
    var b = 'c5 . c5 . e5 . c5 . d5 . c5 . g4 ~ b4 ~';
    var c = 'd5 . d5 . g5 . d5 . e5 . d5 . b4 ~ d5 ~';
    var d = 'a4 . a4 . d5 . f#5 . e5 . d5 . a4 ~ . .';
    var e = 'e5 . b5 . e5 . g5 . f#5 . e5 . b4 ~ d5 ~';
    var f = 'c5 . g5 . c5 . e5 . d5 . c5 . g5 ~ . .';
    var g = 'a4 . e5 . a5 . g5 . b4 . f#5 . b5 . a5 .';
    var h = 'e5 ~ . . b4 . e5 . e5 ~ . . . . . .';
    return {
      bpm: 140,
      wellen: { mel: 'square', bass: 'triangle', pad: 'square' },
      laut: { mel: 0.07, bass: 0.15, pad: 0.024, schlag: 0.16 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am B', 'Em'],
      bass: 'treib', pad: 'puls', schlag: 'k...s...k.k.s.h.'
    };
  })());

  // --- boss: dramatisch und drängend, D-Moll ---
  M('boss', (function () {
    var a = 'd5 . f5 . a5 . g5 . f5 . e5 . d5 . a4 .';
    var b = 'bb4 . d5 . f5 . e5 . d5 . c5 . bb4 ~ . .';
    var c = 'g4 . bb4 . d5 . c5 . bb4 . a4 . g4 . d5 .';
    var d = 'a4 . c#5 . e5 . g5 . f5 . e5 . c#5 . a4 .';
    var e = 'd5 . f5 . a5 . g5 . a5 . f5 . d5 ~ e5 ~';
    var f = 'f5 . bb5 . a5 . f5 . d5 . f5 . bb5 . a5 .';
    var g = 'g5 . d5 . bb4 . d5 . a5 . e5 . c#5 . e5 .';
    var h = 'd5 ~ . . a4 . d5 . d5 ~ . . . . . .';
    return {
      bpm: 152,
      wellen: { mel: 'square', bass: 'sawtooth', pad: 'square' },
      laut: { mel: 0.072, bass: 0.13, pad: 0.024, schlag: 0.17 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'Gm A', 'Dm'],
      bass: 'treib', pad: 'puls', schlag: 'k.h.s.h.k.k.s.h.'
    };
  })());

  // --- frieden: sanft und entspannt, F-Dur ---
  M('frieden', (function () {
    var a = 'f5 ~ . a5 . g5 ~ . f5 . c5 ~ a4 ~ . .';
    var b = 'g5 ~ . e5 . c5 ~ . e5 . g5 ~ f5 ~ . .';
    var c = 'a5 ~ . f5 . d5 ~ . f5 . a5 ~ g5 ~ . .';
    var d = 'f5 ~ . d5 . bb4 ~ . d5 . f5 ~ d5 ~ . .';
    var e = 'a4 ~ . c5 . f5 ~ . a5 . g5 ~ f5 ~ . .';
    var f = 'e5 ~ . g5 . c5 ~ . e5 . g5 ~ e5 ~ . .';
    var g = 'd5 ~ . f5 . bb5 ~ . a5 . g5 ~ e5 ~ . .';
    var h = 'f5 ~ . . c5 ~ . . f5 ~ . . . . . .';
    return {
      bpm: 76,
      wellen: { mel: 'sine', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.17, bass: 0.14, pad: 0.05, schlag: 0.1 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb C', 'F'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // --- ende: feierlich und hoffnungsvoll, C-Dur ---
  M('ende', (function () {
    var a = 'e5 ~ . g5 . e5 ~ . d5 . c5 ~ e5 ~ . .';
    var b = 'a5 ~ . e5 . c5 ~ . e5 . a5 ~ g5 ~ . .';
    var c = 'f5 ~ . a5 . c5 ~ . f5 . e5 ~ d5 ~ . .';
    var d = 'd5 ~ . g5 . b4 ~ . d5 . g5 ~ f5 ~ e5 ~';
    var e = 'e5 ~ . g5 . e5 ~ . d5 . c5 ~ e5 ~ g5 ~';
    var f = 'a5 ~ . e5 . c5 ~ . e5 . a5 ~ c5 ~ a4 ~';
    var g = 'f5 ~ . a5 . c5 ~ . f5 . g5 ~ b4 ~ d5 ~';
    var h = 'c5 ~ . . g4 . c5 . c5 ~ ~ . . . . .';
    return {
      bpm: 88,
      wellen: { mel: 'triangle', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.16, bass: 0.15, pad: 0.055, schlag: 0.13 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F G', 'C'],
      bass: 'walk', pad: 'lang', schlag: 'k...h...k...h...'
    };
  })());

  // --- traurig: langsam und zart, A-Moll ---
  M('traurig', (function () {
    var a = 'e5 ~ . . c5 ~ . . a4 ~ . . b4 ~ c5 ~';
    var b = 'a4 ~ . . f4 ~ . . c5 ~ . . a4 ~ . .';
    var c = 'g4 ~ . . e4 ~ . . c5 ~ . . e5 ~ . .';
    var d = 'd5 ~ . . b4 ~ . . g4 ~ . . b4 ~ . .';
    var e = 'e5 ~ . . a5 ~ . . g5 ~ . . e5 ~ . .';
    var f = 'f5 ~ . . d5 ~ . . a4 ~ . . d5 ~ . .';
    var g = 'e5 ~ . . b4 ~ . . g#4 ~ . . b4 ~ . .';
    var h = 'a4 ~ ~ ~ . . . . a4 ~ ~ ~ . . . .';
    return {
      bpm: 66,
      wellen: { mel: 'sine', bass: 'triangle', pad: 'sine' },
      laut: { mel: 0.17, bass: 0.13, pad: 0.05, schlag: 0.1 },
      mel: [a, b, c, d, e, f, g, h],
      akkorde: ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'E', 'Am'],
      bass: 'lang', pad: 'lang', schlag: null
    };
  })());

  // Pflichtliste laut Vertrag
  var PFLICHT = ['titel', 'dorf', 'wiese', 'wald', 'klippe', 'meer', 'schnee',
    'glut', 'fels', 'schatten', 'himmel', 'arena', 'kampf', 'boss', 'frieden',
    'ende', 'traurig'];

  /* ============================================================
   * 3. Prüfung der Notendaten
   * ------------------------------------------------------------
   * Damit Tippfehler in den Takten auffallen, wird jedes Stück beim
   * Laden geprüft. Probleme werden gesammelt und zusätzlich in der
   * Konsole gemeldet (siehe AL.AUDIO.probleme()).
   * ============================================================ */

  var PROBLEME = [];

  function pruefeStuecke() {
    PROBLEME.length = 0;
    for (var p = 0; p < PFLICHT.length; p++) {
      if (!STUECKE[PFLICHT[p]]) PROBLEME.push('Stück fehlt: ' + PFLICHT[p]);
    }
    for (var name in STUECKE) {
      if (!Object.prototype.hasOwnProperty.call(STUECKE, name)) continue;
      var def = STUECKE[name];
      if (!def.mel || def.mel.length < 8) PROBLEME.push(name + ': weniger als 8 Takte');
      for (var i = 0; i < def.mel.length; i++) {
        var toks = String(def.mel[i]).trim().split(/\s+/);
        if (toks.length !== 16) PROBLEME.push(name + ': Melodie-Takt ' + (i + 1) + ' hat ' + toks.length + ' Schritte statt 16');
      }
      if (def.schlag) {
        var s = schlagTokens(def.schlag);
        if (s.length !== 16) PROBLEME.push(name + ': Schlagzeugmuster hat ' + s.length + ' Schritte statt 16');
      }
      if (def.akkorde) {
        for (var j = 0; j < def.akkorde.length; j++) {
          var teile = String(def.akkorde[j]).trim().split(/\s+/);
          if (teile.length > 2) PROBLEME.push(name + ': zu viele Akkorde im Takt ' + (j + 1));
          for (var k = 0; k < teile.length; k++) {
            if (!akkordInfo(teile[k])) PROBLEME.push(name + ': unbekannter Akkord "' + teile[k] + '"');
          }
        }
      }
    }
    return PROBLEME;
  }

  /* ============================================================
   * 4. Plan-Bau: aus den Daten werden Zeitpunkte und Frequenzen
   * ============================================================ */

  function taktTokens(text) {
    var toks = String(text).trim().split(/\s+/);
    while (toks.length < 16) toks.push('.');
    if (toks.length > 16) toks = toks.slice(0, 16);
    return toks;
  }

  // Schlagzeugmuster: entweder 16 durch Leerzeichen getrennte Zeichen
  // ("k . h . s ...") oder ein kompakter Text aus genau 16 Zeichen
  // ("k.h.s.h.k.h.s.h.").
  function schlagTokens(text) {
    var roh = String(text).trim();
    var toks = /\s/.test(roh) ? roh.split(/\s+/) : roh.split('');
    return toks;
  }

  // Liefert die Akkordabschnitte eines Taktes:
  // [{ info: {pc, intervalle}, start: 0, len: 16 }] oder zwei Hälften.
  function akkordAbschnitte(def, taktNr) {
    var arr = def.akkorde;
    if (!arr || !arr.length) return null;
    var text = String(arr[taktNr % arr.length]).trim();
    var teile = text.split(/\s+/);
    var liste = [];
    if (teile.length === 1) {
      var a = akkordInfo(teile[0]);
      if (a) liste.push({ info: a, start: 0, len: 16 });
    } else {
      var a1 = akkordInfo(teile[0]), a2 = akkordInfo(teile[1]);
      if (a1) liste.push({ info: a1, start: 0, len: 8 });
      if (a2) liste.push({ info: a2, start: 8, len: 8 });
    }
    return liste;
  }

  // Baut den Abspielplan für ein Stück.
  // plan[schritt] = Liste von Ereignissen { s, f, d, w, v, a, r, p }
  function bauePlan(def) {
    var schrittDauer = 60 / def.bpm / 4; // Dauer eines 16tels in Sekunden
    var bars = def.mel ? def.mel.length : 0;
    if (def.akkorde && def.akkorde.length > bars) bars = def.akkorde.length;
    var gesamt = bars * 16;
    var plan = [];
    for (var i = 0; i < gesamt; i++) plan.push([]);

    var welleMel = (def.wellen && def.wellen.mel) || 'triangle';
    var welleBass = (def.wellen && def.wellen.bass) || 'triangle';
    var wellePad = (def.wellen && def.wellen.pad) || 'sine';
    var lautMel = (def.laut && def.laut.mel) || 0.13;
    var lautBass = (def.laut && def.laut.bass) || 0.14;
    var lautPad = (def.laut && def.laut.pad) || 0.045;
    var lautSchlag = (def.laut && def.laut.schlag) || 0.15;

    // --- Melodie ---
    if (def.mel) {
      for (var b = 0; b < def.mel.length; b++) {
        var toks = taktTokens(def.mel[b]);
        for (var s = 0; s < 16; s++) {
          var tok = toks[s];
          if (tok === '.' || tok === '-' || tok === '~') continue;
          // Tondauer: so viele Schritte, wie "~" folgen (höchstens 8)
          var halt = 1;
          while (s + halt < 16 && toks[s + halt] === '~' && halt < 8) halt++;
          var teile = tok.split('+');
          var freqs = [];
          for (var n = 0; n < teile.length; n++) {
            var midi = noteZuMidi(teile[n]);
            if (midi !== null) freqs.push(hz(midi));
          }
          if (!freqs.length) continue;
          var dauer = halt * schrittDauer * 0.96;
          plan[b * 16 + s].push({
            s: 'mel', f: freqs, d: Math.max(0.07, dauer),
            w: welleMel, v: lautMel, a: 0.008, r: 0.035
          });
        }
      }
    }

    // --- Bass, Akkorde und Schlagzeug für jeden Takt ---
    var schlagToks = def.schlag ? schlagTokens(def.schlag) : null;

    for (var bar = 0; bar < bars; bar++) {
      var abschnitte = akkordAbschnitte(def, bar);

      if (abschnitte) {
        for (var ai = 0; ai < abschnitte.length; ai++) {
          var ab = abschnitte[ai];
          var pc = ab.info.pc;
          var start = ab.start;
          var len = ab.len;

          // ----- Bass -----
          if (def.bass && def.bass !== 'kein') {
            var grund = 36 + pc;            // C2 = 36
            var quinte = grund + 7;
            var oktave = grund + 12;
            var muster = def.bass;
            if (muster === 'lang') {
              fuegeBass(plan, bar, start, grund, Math.min(6, len), schrittDauer, welleBass, lautBass);
              if (len >= 12) fuegeBass(plan, bar, start + 8, quinte, 5, schrittDauer, welleBass, lautBass);
            } else if (muster === 'ruhig') {
              fuegeBass(plan, bar, start, grund, len * 0.9, schrittDauer, welleBass, lautBass);
            } else if (muster === 'walk') {
              if (len >= 16) {
                fuegeBass(plan, bar, start, grund, 3.4, schrittDauer, welleBass, lautBass);
                fuegeBass(plan, bar, start + 4, quinte, 3.4, schrittDauer, welleBass, lautBass);
                fuegeBass(plan, bar, start + 8, oktave, 3.4, schrittDauer, welleBass, lautBass);
                fuegeBass(plan, bar, start + 12, quinte, 3.4, schrittDauer, welleBass, lautBass);
              } else {
                fuegeBass(plan, bar, start, grund, 3.4, schrittDauer, welleBass, lautBass);
                fuegeBass(plan, bar, start + 4, quinte, 3.4, schrittDauer, welleBass, lautBass);
              }
            } else {
              // 'puls' und 'treib': Achtelnoten mit kleinem Muster
              var folge = [grund, grund, quinte, grund, oktave, grund, quinte, grund];
              var anzahl = len >= 16 ? 8 : 4;
              if (len >= 16) {
                for (var q = 0; q < anzahl; q++) {
                  var note = folge[q];
                  var nd = (muster === 'treib') ? 1.7 : 1.2;
                  fuegeBass(plan, bar, start + q * 2, note, nd, schrittDauer, welleBass, lautBass);
                }
              } else {
                fuerAchtel(plan, bar, start, len, grund, quinte, oktave, muster, schrittDauer, welleBass, lautBass);
              }
            }
          }

          // ----- Akkordfläche (Pad) -----
          if (def.pad && def.pad !== 'kein') {
            var padMuster = def.pad;
            var noten = [];
            for (var t = 0; t < ab.info.intervalle.length; t++) {
              noten.push(hz(60 + pc + ab.info.intervalle[t]));
            }
            var padLaenge = (padMuster === 'puls') ? 3.2 : (padMuster === 'weich' ? len - 0.5 : len - 0.8);
            if (def.pad === 'lang' && len >= 16) {
              padSetze(plan, bar, start, 7.5, noten, schrittDauer, wellePad, lautPad);
              padSetze(plan, bar, start + 8, 7.5, noten, schrittDauer, wellePad, lautPad);
            } else if (def.pad === 'puls') {
              for (var ps = 0; ps < len; ps += 4) {
                padSetze(plan, bar, start + ps, 3.2, noten, schrittDauer, wellePad, lautPad);
              }
            } else {
              // 'weich' oder halber 'lang'-Takt: ein Akkord über den Abschnitt
              padSetze(plan, bar, start, Math.max(1.5, padLaenge), noten, schrittDauer, wellePad, lautPad);
            }
          }
        }
      }

      // ----- Schlagzeug -----
      if (schlagToks) {
        for (var z = 0; z < 16; z++) {
          var art = schlagToks[z];
          if (art === 'k' || art === 's' || art === 'h' || art === 't') {
            plan[bar * 16 + z].push({ s: 'schlag', p: art, v: lautSchlag, d: 0.1 });
          }
        }
      }
    }

    return { plan: plan, gesamt: gesamt, schrittDauer: schrittDauer };
  }

  // Hilfsfunktion für Bassnoten
  function fuegeBass(plan, bar, start, midi, dauerSteps, schrittDauer, welle, laut) {
    if (start < 0 || start >= 16) return;
    plan[bar * 16 + start].push({
      s: 'bass', f: [hz(midi)], d: Math.max(0.08, dauerSteps * schrittDauer),
      w: welle, v: laut, a: 0.012, r: 0.04
    });
  }

  // Achtel-Bassmuster für halbe Takte
  function fuerAchtel(plan, bar, start, len, grund, quinte, oktave, muster, schrittDauer, welle, laut) {
    var folge = [grund, grund, quinte, grund, oktave, grund, quinte, grund];
    var anzahl = Math.floor(len / 2);
    for (var q = 0; q < anzahl; q++) {
      var nd = (muster === 'treib') ? 1.7 : 1.2;
      fuegeBass(plan, bar, start + q * 2, folge[q % 8], nd, schrittDauer, welle, laut);
    }
  }

  // Hilfsfunktion für Akkordflächen (mehrere Töne gleichzeitig, leiser je Ton)
  function padSetze(plan, bar, start, dauerSteps, noten, schrittDauer, welle, laut) {
    if (start < 0 || start >= 16) return;
    plan[bar * 16 + start].push({
      s: 'pad', f: noten, d: Math.max(0.2, dauerSteps * schrittDauer),
      w: welle, v: laut, a: 0.07, r: 0.25
    });
  }

  /* ============================================================
   * 5. AudioContext, Lautstärke und Ablaufsteuerung
   * ============================================================ */

  var ctx = null;
  var master = null;
  var musikGain = null;
  var sfxGain = null;
  var rauschPuffer = null;

  var lautstaerke = 0.7;
  var musikAn = true;
  var aktuellerTitel = null;
  var timer = null;

  var plan = null;
  var gesamtSchritte = 0;
  var schrittDauer = 0.15;
  var schritt = 0;
  var naechsteZeit = 0;

  var TAKT_MS = 25;       // wie oft der Planer nachschaut
  var VORLAUF = 0.16;     // wie weit im Voraus Noten geplant werden (Sekunden)

  // Erzeugt den AudioContext und die Lautstärkekette, falls nötig.
  function holeKontext() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
      return null;
    }
    try {
      master = ctx.createGain();
      master.gain.value = lautstaerke;
      master.connect(ctx.destination);

      musikGain = ctx.createGain();
      musikGain.gain.value = musikAn ? 0.9 : 0;
      musikGain.connect(master);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.9;
      sfxGain.connect(master);
    } catch (e) {
      // Ohne Gain-Knoten können wir nichts abspielen – still bleiben.
      ctx = null;
      return null;
    }
    return ctx;
  }

  // Der Browser erlaubt Ton erst nach einer Nutzeraktion.
  // Die Engine ruft wecke() bei der ersten Eingabe auf; zusätzlich
  // horchen wir selbst auf die üblichen Ereignisse.
  function wecke() {
    var c = holeKontext();
    if (!c) return;
    if (c.state === 'suspended' && typeof c.resume === 'function') {
      try {
        var p = c.resume();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) { /* egal */ }
    }
    // Läuft ein Stück, aber der Planer schläft noch, dann starten wir ihn.
    if (musikAn && aktuellerTitel && !timer && plan) startePlaner();
  }

  if (global.addEventListener) {
    try {
      global.addEventListener('pointerdown', wecke, { passive: true });
      global.addEventListener('keydown', wecke, { passive: true });
      global.addEventListener('touchstart', wecke, { passive: true });
    } catch (e) { /* alte Browser ohne Optionen */ }
  }

  // --- Einzelner Ton mit weicher Hüllkurve ------------------------------
  // t = Startzeit, dauer in Sekunden, welle = Wellenform, vol = Lautstärke
  function ton(c, ziel, t, freq, dauer, welle, vol, attack, release) {
    if (!(freq > 0) || !(vol > 0)) return;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = welle || 'sine';
    if (o.frequency && typeof o.frequency.setValueAtTime === 'function') {
      o.frequency.setValueAtTime(freq, t);
    } else {
      o.frequency.value = freq;
    }
    var a = Math.max(0.004, attack || 0.008);
    var d = Math.max(dauer, a + 0.03);
    var rel = Math.max(0.01, release || 0.04);
    var tA = t + a;
    var tD = t + d;
    var tH = Math.max(tA, tD - rel);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, tA);
    g.gain.setValueAtTime(vol, tH);
    g.gain.exponentialRampToValueAtTime(0.0001, tD);
    o.connect(g);
    g.connect(ziel);
    o.start(t);
    o.stop(tD + 0.03);
  }

  // --- Rauschen (für Snare, Hi-Hat und Treffer) -------------------------
  function rausch(c, ziel, t, dauer, vol) {
    if (!c.createBuffer || !c.createBufferSource) return;
    if (!rauschPuffer) {
      try {
        var sr = c.sampleRate || 44100;
        var len = Math.floor(sr * 0.5);
        rauschPuffer = c.createBuffer(1, len, sr);
        var daten = rauschPuffer.getChannelData(0);
        for (var i = 0; i < len; i++) daten[i] = Math.random() * 2 - 1;
      } catch (e) {
        rauschPuffer = null;
        return;
      }
    }
    if (!rauschPuffer) return;
    var q = c.createBufferSource();
    q.buffer = rauschPuffer;
    q.loop = true;
    var g = c.createGain();
    var d = Math.max(0.025, dauer);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    q.connect(g);
    g.connect(ziel);
    q.start(t);
    q.stop(t + d + 0.02);
  }

  // --- Ton mit gleitender Tonhöhe (Kick, Tom, Tür, Fehler) --------------
  function gleitTon(c, ziel, t, f1, f2, dauer, welle, vol) {
    if (!(f1 > 0) || !(f2 > 0) || !(vol > 0)) return;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = welle || 'sine';
    if (typeof o.frequency.setValueAtTime === 'function') {
      o.frequency.setValueAtTime(f1, t);
      if (typeof o.frequency.exponentialRampToValueAtTime === 'function') {
        o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
      }
    } else {
      o.frequency.value = f1;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g);
    g.connect(ziel);
    o.start(t);
    o.stop(t + dauer + 0.03);
  }

  // --- Schlagzeugklänge --------------------------------------------------
  function schlagTon(c, ziel, t, art, vol) {
    if (art === 'k') {
      // Trommel: kurzer Sinaiton, der nach unten gleitet
      gleitTon(c, ziel, t, 150, 55, 0.14, 'sine', vol * 1.25);
    } else if (art === 's') {
      // Snare: Rauschen plus kurzer Ton
      rausch(c, ziel, t, 0.11, vol * 0.85);
      gleitTon(c, ziel, t, 190, 115, 0.09, 'triangle', vol * 0.55);
    } else if (art === 'h') {
      // Hi-Hat: sehr kurzes, leises Rauschen
      rausch(c, ziel, t, 0.03, vol * 0.42);
    } else if (art === 't') {
      // Tom: dunkler, weicher Ton
      gleitTon(c, ziel, t, 170, 90, 0.12, 'sine', vol * 1.0);
    }
  }

  // --- Ein Ereignis aus dem Plan abspielen --------------------------------
  function spieleEreignis(ev, t) {
    if (!ctx || !musikGain) return;
    if (ev.s === 'schlag') {
      schlagTon(ctx, musikGain, t, ev.p, ev.v);
      return;
    }
    var i;
    if (ev.s === 'pad') {
      // Akkordfläche: jeder Ton leiser, dazu ein ganz leicht verstimmter
      // Zweitklang für mehr Wärme.
      var einzel = ev.v;
      for (i = 0; i < ev.f.length; i++) {
        ton(ctx, musikGain, t, ev.f[i], ev.d, ev.w, einzel, ev.a, ev.r);
        ton(ctx, musikGain, t, ev.f[i] * 1.004, ev.d, ev.w, einzel * 0.45, ev.a, ev.r);
      }
      return;
    }
    if (ev.s === 'bass') {
      for (i = 0; i < ev.f.length; i++) {
        ton(ctx, musikGain, t, ev.f[i], ev.d, ev.w, ev.v, ev.a, ev.r);
      }
      return;
    }
    // Melodie (auch Akkorde in der Melodie)
    var laut = ev.v / Math.max(1, Math.sqrt(ev.f.length));
    for (i = 0; i < ev.f.length; i++) {
      ton(ctx, musikGain, t, ev.f[i], ev.d, ev.w, laut, ev.a, ev.r);
    }
  }

  // --- Planer: plant Noten kurz im Voraus und wiederholt endlos ----------
  function plane() {
    if (!ctx || !plan) return;
    if (ctx.state === 'closed') return;
    var jetzt = ctx.currentTime;
    // Nach einer Pause (z. B. Tab im Hintergrund) nicht in der Vergangenheit aufholen.
    if (naechsteZeit < jetzt - 0.25) naechsteZeit = jetzt + 0.06;
    var grenze = jetzt + VORLAUF;
    var sicherheit = 0;
    while (naechsteZeit < grenze && sicherheit < 32) {
      var liste = plan[schritt];
      if (liste && liste.length) {
        for (var i = 0; i < liste.length; i++) spieleEreignis(liste[i], naechsteZeit);
      }
      schritt++;
      if (schritt >= gesamtSchritte) schritt = 0;
      naechsteZeit += schrittDauer;
      sicherheit++;
    }
  }

  function stoppePlaner() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startePlaner() {
    stoppePlaner();
    if (!ctx || !plan) return;
    schritt = 0;
    naechsteZeit = ctx.currentTime + 0.08;
    timer = setInterval(plane, TAKT_MS);
    plane();
  }

  // Baut den Plan für ein Stück und merkt es sich.
  function ladeTitel(name) {
    var daten = bauePlan(STUECKE[name]);
    plan = daten.plan;
    gesamtSchritte = Math.max(1, daten.gesamt);
    schrittDauer = daten.schrittDauer;
  }

  /* ============================================================
   * 6. Klangeffekte (SFX)
   * ============================================================ */

  // Kleine Hilfe: spielt eine Tonfolge [ [Hz, StartVersatz, Dauer], ... ]
  function folge(c, ziel, t, noten, welle, vol, release) {
    for (var i = 0; i < noten.length; i++) {
      var n = noten[i];
      ton(c, ziel, t + n[1], n[0], n[2], welle, vol, 0.005, release || 0.03);
    }
  }

  var KLAENGE = {
    // Klick im Menü
    klick: function (c, ziel, t) {
      ton(c, ziel, t, 880, 0.045, 'square', 0.09, 0.004, 0.02);
    },
    // Bestätigen (zwei Töne aufwärts)
    bestaetigen: function (c, ziel, t) {
      folge(c, ziel, t, [[660, 0, 0.07], [990, 0.075, 0.13]], 'triangle', 0.15, 0.04);
    },
    // Abbrechen (zwei Töne abwärts)
    abbrechen: function (c, ziel, t) {
      folge(c, ziel, t, [[440, 0, 0.08], [294, 0.075, 0.15]], 'triangle', 0.14, 0.04);
    },
    // Leises Tippen beim Textaufbau
    text: function (c, ziel, t) {
      var f = 920 + Math.random() * 140;
      ton(c, ziel, t, f, 0.02, 'triangle', 0.032, 0.003, 0.012);
    },
    // Treffer im Kampf
    treffer: function (c, ziel, t) {
      rausch(c, ziel, t, 0.15, 0.22);
      gleitTon(c, ziel, t, 190, 60, 0.16, 'sine', 0.22);
    },
    // Sehr effektiv
    effektiv: function (c, ziel, t) {
      folge(c, ziel, t, [[523, 0, 0.07], [659, 0.055, 0.07], [784, 0.11, 0.07], [1047, 0.165, 0.24]], 'triangle', 0.15, 0.05);
    },
    // Nicht sehr effektiv
    schwach: function (c, ziel, t) {
      folge(c, ziel, t, [[330, 0, 0.1], [220, 0.1, 0.18]], 'triangle', 0.14, 0.05);
    },
    // Fangkristall wird geworfen (drei Ticks)
    fangen: function (c, ziel, t) {
      folge(c, ziel, t, [[520, 0, 0.04], [520, 0.09, 0.04], [520, 0.18, 0.04]], 'square', 0.07, 0.02);
    },
    // Fangen erfolgreich (fröhliche Tonfolge)
    fangenOk: function (c, ziel, t) {
      folge(c, ziel, t, [[523, 0, 0.09], [659, 0.09, 0.09], [784, 0.18, 0.09], [1047, 0.27, 0.2]], 'triangle', 0.15, 0.05);
      folge(c, ziel, t, [[523, 0.42, 0.5], [659, 0.42, 0.5], [784, 0.42, 0.5]], 'sine', 0.07, 0.2);
    },
    // Fangen fehlgeschlagen
    fangenNein: function (c, ziel, t) {
      folge(c, ziel, t, [[392, 0, 0.11], [311, 0.11, 0.11], [233, 0.22, 0.2]], 'triangle', 0.14, 0.04);
    },
    // Orden erhalten (kleine Fanfare)
    orden: function (c, ziel, t) {
      folge(c, ziel, t, [[523, 0, 0.13], [659, 0.14, 0.13], [784, 0.28, 0.13], [1047, 0.42, 0.34]], 'square', 0.06, 0.08);
      folge(c, ziel, t, [[523, 0.42, 0.55], [659, 0.42, 0.55], [784, 0.42, 0.55]], 'triangle', 0.09, 0.25);
    },
    // Levelaufstieg
    levelup: function (c, ziel, t) {
      var noten = [];
      var folgeHz = [523, 587, 659, 784, 880, 1047];
      for (var i = 0; i < folgeHz.length; i++) {
        noten.push([folgeHz[i], i * 0.06, i === folgeHz.length - 1 ? 0.28 : 0.08]);
      }
      folge(c, ziel, t, noten, 'triangle', 0.15, 0.05);
    },
    // Heilung (sanftes Aufsteigen)
    heilung: function (c, ziel, t) {
      folge(c, ziel, t, [[440, 0, 0.3], [554, 0.1, 0.3], [659, 0.2, 0.3], [880, 0.3, 0.4]], 'sine', 0.11, 0.12);
    },
    // Tür
    tuer: function (c, ziel, t) {
      gleitTon(c, ziel, t, 140, 70, 0.2, 'sawtooth', 0.11);
      rausch(c, ziel, t, 0.1, 0.08);
    },
    // Fehler
    fehler: function (c, ziel, t) {
      folge(c, ziel, t, [[155, 0, 0.12], [130, 0.13, 0.18]], 'square', 0.09, 0.03);
    },
    // Schalter oder Tor
    schalter: function (c, ziel, t) {
      folge(c, ziel, t, [[700, 0, 0.05], [950, 0.055, 0.1]], 'square', 0.075, 0.03);
    },
    // Gegenstand erhalten
    item: function (c, ziel, t) {
      folge(c, ziel, t, [[880, 0, 0.05], [1175, 0.06, 0.14]], 'triangle', 0.13, 0.04);
    },
    // Leiser Schritt auf der Karte
    schritt: function (c, ziel, t) {
      rausch(c, ziel, t, 0.035, 0.05);
    }
  };

  /* ============================================================
   * 7. Öffentliche Schnittstelle
   * ============================================================ */

  var AUDIO = {
    // Musikstück abspielen (gleiches Stück läuft einfach weiter).
    spiele: function (track) {
      if (!track || !STUECKE[track]) return;
      if (aktuellerTitel === track && (timer || !musikAn)) return;
      aktuellerTitel = track;
      ladeTitel(track);
      if (!musikAn) return; // Wunsch merken; startet bei setzeMusikAn(true)
      var c = holeKontext();
      if (!c) return;
      if (c.state === 'suspended' && typeof c.resume === 'function') {
        try {
          var p = c.resume();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) { /* egal */ }
      }
      startePlaner();
    },

    // Musik anhalten (Klangeffekte funktionieren weiter).
    stoppe: function () {
      stoppePlaner();
      aktuellerTitel = null;
      plan = null;
    },

    // Klangeffekt abspielen.
    sfx: function (name) {
      var f = KLAENGE[name];
      if (!f) return;
      var c = holeKontext();
      if (!c || !sfxGain) return;
      try {
        f(c, sfxGain, c.currentTime + 0.012);
      } catch (e) { /* ein Klang darf nie das Spiel stoppen */ }
    },

    // Gesamtlautstärke 0..1
    setzeLautstaerke: function (wert) {
      var w = Number(wert);
      if (!isFinite(w)) return;
      if (w < 0) w = 0;
      if (w > 1) w = 1;
      lautstaerke = w;
      if (master) {
        try {
          if (typeof master.gain.setTargetAtTime === 'function') {
            master.gain.setTargetAtTime(w, ctx.currentTime, 0.03);
          } else {
            master.gain.value = w;
          }
        } catch (e) { master.gain.value = w; }
      }
    },

    // Musik stumm schalten / wieder einschalten
    setzeMusikAn: function (an) {
      musikAn = !!an;
      if (musikGain) {
        try { musikGain.gain.value = musikAn ? 0.9 : 0; } catch (e) {}
      }
      if (!musikAn) {
        stoppePlaner();
      } else if (aktuellerTitel) {
        var c = holeKontext();
        if (c) {
          if (c.state === 'suspended' && typeof c.resume === 'function') {
            try {
              var p = c.resume();
              if (p && typeof p.catch === 'function') p.catch(function () {});
            } catch (e) {}
          }
          if (plan) startePlaner();
        }
      }
    },

    // Name des laufenden Stücks oder null
    aktuell: function () {
      return aktuellerTitel;
    },

    // Nach der ersten Nutzeraktion aufrufen (Engine macht das bei Eingaben).
    wecke: wecke,

    // Für Tests: Zustand des Klangerzeugers ('running', 'suspended' oder 'kein Kontext').
    zustand: function () { return ctx ? ctx.state : 'kein Kontext'; },

    // Für Tests und Fehlersuche: Liste der Datenprobleme (leer = alles gut).
    probleme: function () {
      return PROBLEME.slice();
    },

    // Für Tests: Namen aller Stücke und Klänge.
    tracks: function () { return PFLICHT.slice(); },
    klaenge: function () {
      var liste = [];
      for (var k in KLAENGE) {
        if (Object.prototype.hasOwnProperty.call(KLAENGE, k)) liste.push(k);
      }
      return liste;
    }
  };

  // Daten beim Laden prüfen (reine Daten, kein Audio nötig)
  var gefunden = pruefeStuecke();
  if (gefunden.length && global.console && console.warn) {
    console.warn('Auraland-Musik: Datenprobleme gefunden:\n' + gefunden.join('\n'));
  }

  global.AL.AUDIO = AUDIO;
})();
