/* Auraland – Hauptschleife, Titelbildschirm, Oberwelt, Kartenlogik, Kartenwechsel.
   Menüs (Team, Beutel, Auradex, Laden, Optionen) liegen in menue.js. */
(function () {
  'use strict';
  var AL = window.AL;

  AL.modus = 'laden';        // 'titel' | 'spiel'
  AL.letzteZeit = 0;
  AL.W = null;               // Oberweltzustand der aktuellen Karte
  AL.dimAktiv = false;
  AL.nachAbspann = false;
  AL.schrittSperre = 0;      // Schritte nach einem Kampf ohne Begegnung

  /* ---------- Karte laden ---------- */
  function ladeKarte(id) {
    var basisMap = AL.KARTEN[id];
    if (!basisMap) { console.error('Karte fehlt:', id); return; }
    // Je höher die Grafik-Epoche, desto größer ist die Karte (rechts und unten wächst sie).
    var stufe = AL.stilAktuell ? AL.stilAktuell() : 0;
    var map = (AL.stilKarteErweitern && stufe > 0) ? AL.stilKarteErweitern(basisMap, stufe, id) : basisMap;
    var zeilen = map.zeilen;
    var grid = [], felsen = [];
    for (var y = 0; y < zeilen.length; y++) {
      var z = zeilen[y].split('');
      for (var x = 0; x < z.length; x++) {
        if (z[x] === 'O') { felsen.push({ x: x, y: y }); z[x] = '.'; }
      }
      grid.push(z);
    }
    AL.W = {
      karte: id, map: map, grid: grid, felsen: felsen,
      gruppe1: false, gruppe3: false, zeit: 0, druck: false,
      breite: zeilen[0].length, hoehe: zeilen.length,
      npcs: (map.npcs || []).map(function (n) { return Object.assign({}, n, { blickOrig: n.blick || 'down', blickJetzt: n.blick || 'down' }); }),
      bewegung: null, heilMerker: 0, stufe: stufe,
      spur: [], begleiter: null, p2: null
    };
    AL.W.druck = pruefeDruck();
  }
  // Sucht eine freie, begehbare Nachbarkachel (für Begleiter und Spieler 2).
  function freieNebenKachel(W, x, y, extras) {
    var rich = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]];
    extras = extras || [];
    for (var i = 0; i < rich.length; i++) {
      var nx = x + rich[i][0], ny = y + rich[i][1];
      var belegt = false;
      for (var e = 0; e < extras.length; e++) {
        if (!extras[e]) continue;
        var ex = extras[e].tx != null ? extras[e].tx : extras[e].x;
        var ey = extras[e].ty != null ? extras[e].ty : extras[e].y;
        if (ex === nx && ey === ny) belegt = true;
      }
      if (!belegt && begehbar(W, nx, ny, false) && !warpAn(W, nx, ny)) return { x: nx, y: ny, i: i };
    }
    return { x: x, y: y, i: 0 };
  }
  function setzeP2(W, x, y) {
    if (!AL.OPT.koop) { W.p2 = null; return; }
    var frei = freieNebenKachel(W, x, y, []);
    W.p2 = { tx: frei.x, ty: frei.y, px: frei.x * AL.K + AL.K / 2, py: frei.y * AL.K + AL.K / 2,
      blick: frei.i === 1 ? 'left' : frei.i === 2 ? 'right' : frei.i === 0 ? 'down' : 'up', bewegung: null };
  }
  function setzeBegleiter(W, x, y, p2) {
    if (!AL.S || !AL.S.begleiter || AL.S.begleiter.aktiv === false) { W.begleiter = null; return; }
    var frei = freieNebenKachel(W, x, y, p2 ? [p2] : []);
    W.begleiter = { tx: frei.x, ty: frei.y, px: frei.x * AL.K + AL.K / 2, py: frei.y * AL.K + AL.K / 2,
      blick: 'down', bewegung: null };
  }
  function pruefeDruck() {
    var W = AL.W;
    for (var i = 0; i < W.felsen.length; i++) {
      var f = W.felsen[i];
      if (zeileAn(W, f.x, f.y) === 'P') return true;
    }
    return false;
  }
  function zeileAn(W, x, y) {
    if (y < 0 || y >= W.hoehe || x < 0 || x >= W.breite) return ' ';
    return W.grid[y][x];
  }
  function felsAn(W, x, y) {
    for (var i = 0; i < W.felsen.length; i++) if (W.felsen[i].x === x && W.felsen[i].y === y) return i;
    return -1;
  }
  function warpAn(W, x, y) {
    var w = W.map.warps || [];
    for (var i = 0; i < w.length; i++) if (w[i].x === x && w[i].y === y) return w[i];
    return null;
  }
  function npcAn(W, x, y) {
    for (var i = 0; i < W.npcs.length; i++) {
      var n = W.npcs[i];
      if (n.aktiv && n.x === x && n.y === y) return n;
    }
    return null;
  }
  function npcsAktualisieren() {
    var W = AL.W;
    for (var i = 0; i < W.npcs.length; i++) {
      var n = W.npcs[i];
      var sichtbar = AL.bedingung(n.bedingung);
      n.aktiv = sichtbar;
    }
  }
  function naheLicht(W, x, y) {
    for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy > 16) continue;
      if (zeileAn(W, x + dx, y + dy) === '*') return true;
    }
    return false;
  }
  function istBodenFrei(W, x, y) {
    var c = zeileAn(W, x, y);
    var begehbar = '.,wSs pAmdEBP+1235><^v'.replace(' ', '');
    return begehbar.indexOf(c) >= 0 && !npcAn(W, x, y) && felsAn(W, x, y) < 0;
  }

  // Kann der Held (oder ein Fels) diese Kachel betreten? dir nur für Meldungen.
  function begehbar(W, x, y, istFels) {
    if (x < 0 || y < 0 || x >= W.breite || y >= W.hoehe) return false;
    var c = zeileAn(W, x, y);
    if (c === ' ') return false;
    if ('~TFVZKIL*HhRDWXYCJ'.indexOf(c) >= 0) {
      // Türen mit Warp sind begehbar (führt zur Nachbarkarte)
      if ('DYJ'.indexOf(c) >= 0 && warpAn(W, x, y)) {
        return !istFels && !npcAn(W, x, y) && felsAn(W, x, y) < 0;
      }
      return false;
    }
    if (c === '2' && !W.gruppe1) return false;
    if (c === '4' && W.zeit <= 0) return false;
    if (c === 'Q' && !W.druck) return false;
    if (c === '=' && !W.gruppe3) return false;
    if (c === '?' && !naheLicht(W, x, y)) return false;
    if (c === 'O') return false;
    if (istFels) {
      // Ein Fels darf nur auf einfachen Boden geschoben werden
      if ('.,wSspAmdEBP'.indexOf(c) < 0) return false;
      return !npcAn(W, x, y) && felsAn(W, x, y) < 0;
    }
    if (npcAn(W, x, y)) return false;
    if (felsAn(W, x, y) >= 0) return false;
    return true;
  }

  function setzeSpieler(x, y, blick, keinGefolge) {
    var S = AL.S;
    S.tx = x; S.ty = y;
    if (blick) { S.blick = blick; if (blick === 'left') S.seite = -1; if (blick === 'right') S.seite = 1; }
    AL.W.bewegung = null;
    AL.W.px = x * AL.K + AL.K / 2;
    AL.W.py = y * AL.K + AL.K / 2;
    if (keinGefolge) return;
    AL.W.spur = [];
    setzeP2(AL.W, x, y);
    setzeBegleiter(AL.W, x, y, AL.W.p2);
  }

  AL.teleportiere = function (karte, x, y, blick) {
    if (!AL.KARTEN[karte]) { console.error('Teleportziel fehlt:', karte); return; }
    AL.S.karte = karte;
    ladeKarte(karte);
    setzeSpieler(x, y, blick || 'down');
    npcsAktualisieren();
    if (AL.AUDIO) AL.AUDIO.spiele(AL.W.map.musik || 'wiese');
  };

  /* ---------- Bewegung und Kachelereignisse ---------- */
  function starteBewegung(dir) {
    var W = AL.W, S = AL.S;
    var d = AL.richtungDelta(dir);
    var nx = S.tx + d[0], ny = S.ty + d[1];
    S.blick = dir;
    if (dir === 'left') S.seite = -1; else if (dir === 'right') S.seite = 1;
    // Schiebefels?
    var fi = felsAn(W, nx, ny);
    if (W.p2 && !W.p2.bewegung && W.p2.tx === nx && W.p2.ty === ny) return false;
    if (fi >= 0) {
      var fx = nx + d[0], fy = ny + d[1];
      if (begehbar(W, fx, fy, true)) {
        W.felsen[fi].x = fx; W.felsen[fi].y = fy;
        W.druck = pruefeDruck();
        if (AL.AUDIO) { AL.AUDIO.sfx('schalter'); }
      } else {
        return false;
      }
    } else if (!begehbar(W, nx, ny, false)) {
      return false;
    }
    // Der Mitlauf-Partner folgt der Spur des Helden.
    if (!W.spur) W.spur = [];
    W.spur.push({ x: S.tx, y: S.ty });
    if (W.spur.length > 10) W.spur.shift();
    W.bewegung = { vonX: S.tx, vonY: S.ty, nachX: nx, nachY: ny, dir: dir, t: 0 };
    return true;
  }

  /* ---------- Bewegung von Spieler 2 (lokal) ---------- */
  function starteBewegungP2(dir) {
    var W = AL.W, S = AL.S;
    if (!W || !W.p2 || W.p2.bewegung || !AL.OPT.koop) return false;
    var d = AL.richtungDelta(dir);
    var nx = W.p2.tx + d[0], ny = W.p2.ty + d[1];
    var blickAlt = W.p2.blick;
    W.p2.blick = dir;
    if (nx === S.tx && ny === S.ty) { W.p2.blick = blickAlt; return false; }
    if (W.begleiter && W.begleiter.tx === nx && W.begleiter.ty === ny) { W.p2.blick = blickAlt; return false; }
    var fi = felsAn(W, nx, ny);
    if (fi >= 0) {
      var fx = nx + d[0], fy = ny + d[1];
      if (begehbar(W, fx, fy, true) && !(fx === S.tx && fy === S.ty)) {
        W.felsen[fi].x = fx; W.felsen[fi].y = fy;
        W.druck = pruefeDruck();
        if (AL.AUDIO) AL.AUDIO.sfx('schalter');
      } else { W.p2.blick = blickAlt; return false; }
    } else if (!begehbar(W, nx, ny, false)) {
      W.p2.blick = blickAlt; return false;
    }
    W.p2.bewegung = { vonX: W.p2.tx, vonY: W.p2.ty, nachX: nx, nachY: ny, dir: dir, t: 0 };
    return true;
  }

  function p2Ankunft(W) {
    var b = W.p2.bewegung;
    W.p2.bewegung = null;
    W.p2.tx = b.nachX; W.p2.ty = b.nachY; W.p2.blick = b.dir;
    W.p2.px = W.p2.tx * AL.K + AL.K / 2; W.p2.py = W.p2.ty * AL.K + AL.K / 2;
    var c = zeileAn(W, W.p2.tx, W.p2.ty);
    var warp = warpAn(W, W.p2.tx, W.p2.ty);
    if (warp) {
      AL.teleportiere(warp.zu, warp.tx, warp.ty, warp.blick || AL.S.blick);
      AL.autoSpeichern();
      return;
    }
    if (c === '+') {
      // Heilfeld wirkt für beide, sobald es jemand betritt (P1 heilt in ankunft).
      if (AL.zeit > W.heilMerker + 1500) { AL.teamHeilen(); W.heilMerker = AL.zeit; if (AL.AUDIO) AL.AUDIO.sfx('heilung'); AL.toast('Dein Team ist geheilt!', '#9ff5e6'); }
      return;
    }
    var items = W.map.gegenstaende || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].x === W.p2.tx && items[i].y === W.p2.ty) {
        var key = 'item:' + W.karte + ':' + i;
        if (!AL.S.items[key]) {
          AL.S.items[key] = true;
          AL.gibGegenstand(items[i].name, items[i].anzahl || 1);
          if (AL.AUDIO) AL.AUDIO.sfx('item');
          AL.toast((items[i].anzahl || 1) + '× ' + items[i].name + ' gefunden (Spieler 2)!', '#ffd166');
          AL.autoSpeichern();
        }
      }
    }
    var kacheln = W.map.kacheln || [','];
    if (W.map.begegnung && W.map.begegnung.length && kacheln.indexOf(c) >= 0 && AL.schrittSperre <= 0) {
      var rate = W.map.begegnungsRate == null ? 0.1 : W.map.begegnungsRate;
      if (Math.random() < rate) { begegnungStarten(W, c); }
    }
  }

  // Wählt ein passendes wildes Auramon für die aktuelle Grafik-Epoche.
  function begegnungStarten(W, kachel) {
    var stufe = AL.stilAktuell ? AL.stilAktuell() : 0;
    var basis = W.map.begegnung || [];
    // Jedes Auramon erscheint nur in seiner Heimat-Epoche. Gibt es in einer
    // Epoche keine passende Art auf der Karte, wird die ganze Liste genutzt.
    var liste = basis.filter(function (e) { return AL.wesenHeimat(e[0]) === stufe; });
    if (!liste.length) liste = basis;
    if (!liste.length) return;
    var summe = 0, k;
    for (k = 0; k < liste.length; k++) summe += liste[k][3];
    var r = Math.random() * summe, eintrag = liste[0];
    for (k = 0; k < liste.length; k++) { r -= liste[k][3]; if (r <= 0) { eintrag = liste[k]; break; } }
    var lv = AL.zufall(eintrag[1], eintrag[2]);
    AL.schrittSperre = 4;
    void kachel;
    AL.wildKampf(eintrag[0], lv);
  }

  async function ankunft() {
    var W = AL.W, S = AL.S;
    var b = W.bewegung;
    W.bewegung = null;
    // Nur den Helden setzen – Spieler 2 und der Mitlauf-Partner behalten ihren Platz.
    setzeSpieler(b.nachX, b.nachY, b.dir, true);
    S.schritte = (S.schritte || 0) + 1;
    if (W.zeit > 0) { W.zeit--; if (W.zeit === 0 && W.map.mechanik === 'zeit') AL.toast('Das Zeittor schließt sich wieder.', '#ffb3a0'); }
    var c = zeileAn(W, S.tx, S.ty);

    // Schalter
    if (c === '1' && !W.gruppe1) {
      W.gruppe1 = true;
      if (AL.AUDIO) AL.AUDIO.sfx('schalter');
      AL.toast('Ein Kristallschalter klickt – ein Tor öffnet sich!', '#9ff5e6');
    }
    if (c === '3') {
      W.zeit = 70;
      if (AL.AUDIO) AL.AUDIO.sfx('schalter');
      AL.toast('Das Zeittor ist für 70 Schritte offen!', '#ffd166');
    }
    if (c === '5') {
      W.gruppe3 = !W.gruppe3;
      if (AL.AUDIO) AL.AUDIO.sfx('schalter');
      AL.toast(W.gruppe3 ? 'Die Lichtbrücken leuchten auf!' : 'Die Lichtbrücken erlöschen.', '#9ff5e6');
      W.bewegung = null;
    }

    // Windfeld: automatisch weiterrutschen
    if (c === '>' || c === '<' || c === '^' || c === 'v') {
      var wd = c === '>' ? 'right' : c === '<' ? 'left' : c === '^' ? 'up' : 'down';
      if (starteBewegung(wd)) return;
    }

    // Warp
    var warp = warpAn(W, S.tx, S.ty);
    if (warp) {
      if (AL.AUDIO) AL.AUDIO.sfx('tuer');
      AL.teleportiere(warp.zu, warp.tx, warp.ty, warp.blick || S.blick);
      // Trigger am Ankunftspunkt nicht sofort, erst beim Weitergehen
      AL.autoSpeichern();
      return;
    }

    // Heilfeld
    if (c === '+') {
      var heilKarte = W.karte;
      AL.teamHeilen();
      S.letztesHeil = { karte: heilKarte, x: S.tx, y: S.ty };
      if (AL.AUDIO) AL.AUDIO.sfx('heilung');
      if (AL.zeit > W.heilMerker + 1500) {
        AL.toast('Dein Team ist geheilt! Fangkristalle: ' + S.beutel.Fangkristall + '.', '#9ff5e6');
        W.heilMerker = AL.zeit;
      }
      AL.autoSpeichern();
      return;
    }

    // Gegenstand aufheben
    var items = W.map.gegenstaende || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].x === S.tx && items[i].y === S.ty) {
        var key = 'item:' + W.karte + ':' + i;
        if (!S.items[key]) {
          S.items[key] = true;
          AL.gibGegenstand(items[i].name, items[i].anzahl || 1);
          if (AL.AUDIO) AL.AUDIO.sfx('item');
          AL.toast((items[i].anzahl || 1) + '× ' + items[i].name + ' gefunden!', '#ffd166');
          AL.autoSpeichern();
        }
      }
    }

    // Begegnung im hohen Gras / auf Begegnungskacheln (nur Wesen der aktuellen Epoche)
    var kacheln = W.map.kacheln || [','];
    if (W.map.begegnung && W.map.begegnung.length && kacheln.indexOf(c) >= 0 && AL.schrittSperre <= 0) {
      var rate = W.map.begegnungsRate == null ? 0.1 : W.map.begegnungsRate;
      if (Math.random() < rate) {
        begegnungStarten(W, c);
        return;
      }
    }

    // Trigger
    triggerPruefen();
  }

  function triggerPruefen() {
    var W = AL.W, S = AL.S;
    if (AL.skriptAktiv || !W) return;
    var tr = W.map.trigger || [];
    for (var i = 0; i < tr.length; i++) {
      var t = tr[i];
      if (t.x !== S.tx || t.y !== S.ty) continue;
      if (t.einmal !== false && S.items['trig:' + W.karte + ':' + i]) continue;
      if (!AL.bedingung(t.bedingung)) continue;
      S.items['trig:' + W.karte + ':' + i] = true;
      AL.starteSkript(t.skript);
      return;
    }
  }

  /* ---------- Wildkampf ---------- */
  AL.wildKampf = async function (id, lv) {
    var S = AL.S;
    var biome = (AL.W && AL.W.map && AL.W.map.biome) || 'wiese';
    S.kaempfe = (S.kaempfe || 0) + 1;
    // Soul-Link: Jede Art darf nur einmal gefangen werden.
    var fangbar = !(S.soullink && S.dex.gefangen[id]);
    var r = await AL.kampf({ art: 'wild', wesen: id, lv: lv, hintergrund: AL.battleHintergrund(biome), fangbar: fangbar });
    AL.schrittSperre = 4;
    if (r === 'niederlage') await AL.weisseNiederlage();
    AL.autoSpeichern();
  };

  AL.weisseNiederlage = async function () {
    var S = AL.S;
    var verlust = Math.floor((S.geld || 0) * 0.1);
    S.geld = Math.max(0, (S.geld || 0) - verlust);
    AL.teamHeilen();
    var ziel = S.letztesHeil || { karte: 'lindenfurt', x: 19, y: 17 };
    if (!AL.KARTEN[ziel.karte]) ziel = { karte: 'lindenfurt', x: 19, y: 17 };
    AL.teleportiere(ziel.karte, ziel.x, ziel.y, 'down');
    AL.autoSpeichern();
    await AL.erzaehlen('Deine Auramon sind erschöpft. Du verlierst ' + verlust + ' Aura-Münzen, aber nichts, was du erreicht hast. Du wachst beim letzten Heilfeld auf.');
    if (AL.AUDIO) AL.AUDIO.spiele(AL.W.map.musik || 'wiese');
  };

  /* ---------- Interaktion (Spieler 1 oder Spieler 2) ---------- */
  async function interagiere(welcher) {
    var W = AL.W, S = AL.S;
    var wer = (welcher === 2 && AL.OPT.koop && W.p2) ? W.p2 : null;
    var tx = wer ? wer.tx : S.tx, ty = wer ? wer.ty : S.ty;
    var blick = wer ? wer.blick : S.blick;
    var d = AL.richtungDelta(blick);
    var nx = tx + d[0], ny = ty + d[1];
    var n = npcAn(W, nx, ny);
    if (!n) return;
    n.blickJetzt = AL.gegenrichtung(blick);
    if (n.skript === 'laden') {
      await AL.ladenOeffnen();
    } else {
      AL.starteSkript(n.skript);
    }
    await AL.frame();
    n.blickJetzt = n.blickOrig;
  }

  // Richtung für Spieler 1: mit Koop nur WASD, ohne Koop WASD und Pfeiltasten.
  function richtungP1() {
    var koop = !!AL.OPT.koop;
    var dx = (AL.gedrueckt('KeyD') || (!koop && AL.gedrueckt('ArrowRight')) ? 1 : 0) - (AL.gedrueckt('KeyA') || (!koop && AL.gedrueckt('ArrowLeft')) ? 1 : 0);
    var dy = (AL.gedrueckt('KeyS') || (!koop && AL.gedrueckt('ArrowDown')) ? 1 : 0) - (AL.gedrueckt('KeyW') || (!koop && AL.gedrueckt('ArrowUp')) ? 1 : 0);
    if (dx === 0 && dy === 0) return null;
    if (dx !== 0 && dy !== 0) return AL._letzteRichtung || (dy < 0 ? 'up' : 'down');
    var r = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    AL._letzteRichtung = r;
    return r;
  }
  // Richtung für Spieler 2: online kommt sie vom Gast, sonst von den Pfeiltasten.
  function richtungP2() {
    if (AL.NET && AL.NET.istHostAktiv && AL.NET.istHostAktiv()) {
      return (AL.NET.remoteRichtung && AL.NET.remoteRichtung()) || null;
    }
    var dx = (AL.gedrueckt('ArrowRight') ? 1 : 0) - (AL.gedrueckt('ArrowLeft') ? 1 : 0);
    var dy = (AL.gedrueckt('ArrowDown') ? 1 : 0) - (AL.gedrueckt('ArrowUp') ? 1 : 0);
    if (dx === 0 && dy === 0) return null;
    if (dx !== 0 && dy !== 0) return AL._letzteRichtungP2 || (dy < 0 ? 'up' : 'down');
    var r = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    AL._letzteRichtungP2 = r;
    return r;
  }

  /* ---------- Welt-Update je Bild ---------- */
  function weltUpdate(dt) {
    var W = AL.W, S = AL.S;
    if (!W || AL.skriptAktiv || AL.dialog || AL.auswahlZustand || AL.dimAktiv || AL.kapitelKarte || AL.abspannKarte) return;
    if (AL.schrittSperre > 0) AL.schrittSperre--;
    npcsAktualisieren();

    if (AL.tippt('Tab', 'KeyM', 'Escape')) {
      AL.menueOeffnen();
      return;
    }

    // 1. Mitlauf-Partner: folgt der Spur des Helden, atmet und wippt dabei.
    if (W.begleiter) {
      var bg = W.begleiter;
      if (bg.bewegung) {
        bg.bewegung.t += dt / (bg.bewegung.dauer || 160);
        var bf = Math.min(1, bg.bewegung.t);
        bg.px = (bg.bewegung.vonX + (bg.bewegung.nachX - bg.bewegung.vonX) * bf) * AL.K + AL.K / 2;
        bg.py = (bg.bewegung.vonY + (bg.bewegung.nachY - bg.bewegung.vonY) * bf) * AL.K + AL.K / 2;
        if (bg.bewegung.t >= 1) {
          bg.tx = bg.bewegung.nachX; bg.ty = bg.bewegung.nachY; bg.blick = bg.bewegung.blick;
          bg.px = bg.tx * AL.K + AL.K / 2; bg.py = bg.ty * AL.K + AL.K / 2;
          bg.bewegung = null;
        }
      }
      if (!bg.bewegung && W.spur && W.spur.length) {
        var ziel = W.spur.shift();
        var bdx = ziel.x - bg.tx, bdy = ziel.y - bg.ty;
        if (Math.abs(bdx) + Math.abs(bdy) === 1) {
          bg.bewegung = { vonX: bg.tx, vonY: bg.ty, nachX: ziel.x, nachY: ziel.y, blick: bdx < 0 ? 'left' : bdx > 0 ? 'right' : bdy < 0 ? 'up' : 'down', t: 0, dauer: 158 };
        } else if (bdx !== 0 || bdy !== 0) {
          // Zu weit weg (z. B. nach einem Sprung): Partner neu aufsetzen.
          var frei = freieNebenKachel(W, S.tx, S.ty, W.p2 && W.p2.tx !== S.tx ? [W.p2] : []);
          if (!(W.p2 && W.p2.tx === frei.x && W.p2.ty === frei.y)) {
            bg.tx = frei.x; bg.ty = frei.y; bg.px = frei.x * AL.K + AL.K / 2; bg.py = frei.y * AL.K + AL.K / 2;
          }
        }
      }
    }

    // 2. Spieler 2 (nur im lokalen Multiplayer): bewegen und interagieren.
    if (AL.OPT.koop && W.p2) {
      if (W.p2.bewegung) {
        var pb = W.p2.bewegung;
        pb.dauer = 165;
        pb.t += dt / pb.dauer;
        var pf = Math.min(1, pb.t);
        W.p2.px = (pb.vonX + (pb.nachX - pb.vonX) * pf) * AL.K + AL.K / 2;
        W.p2.py = (pb.vonY + (pb.nachY - pb.vonY) * pf) * AL.K + AL.K / 2;
        if (pb.t >= 1) { p2Ankunft(W); return; }
      } else {
        var r2 = richtungP2();
        if (r2) starteBewegungP2(r2);
      }
      if (AL.W !== W) return;
    }

    // 3. Spieler 1: laufende Bewegung fortsetzen.
    if (W.bewegung) {
      var b = W.bewegung;
      var rennen = AL.gedrueckt('ShiftLeft', 'ShiftRight');
      var dauer = rennen ? 115 : 165;
      b.dauer = dauer;
      b.t += dt / dauer;
      var f = Math.min(1, b.t);
      W.px = (b.vonX + (b.nachX - b.vonX) * f) * AL.K + AL.K / 2;
      W.py = (b.vonY + (b.nachY - b.vonY) * f) * AL.K + AL.K / 2;
      if (b.t >= 1) ankunft();
      return;
    }

    // 4. Interaktion: im Koop redet Spieler 1 mit E/Z/F, Spieler 2 mit Enter/Leertaste.
    // Im Online-Raum kommt die Aktion von Spieler 2 aus dem Netz.
    if (AL.OPT.koop) {
      var onlineHost = !!(AL.NET && AL.NET.istHostAktiv && AL.NET.istHostAktiv());
      if (onlineHost) {
        if (AL.NET.remoteAktion && AL.NET.remoteAktion()) { interagiere(2); return; }
      } else if (AL.tippt('Enter', 'Space')) { interagiere(2); return; }
      if (AL.tippt('KeyE', 'KeyZ', 'KeyF')) { interagiere(1); return; }
    } else if (AL.aktion()) {
      interagiere(1); return;
    }
    if (AL.skriptAktiv || AL.dialog || AL.auswahlZustand) return;
    var r = richtungP1();
    if (r) starteBewegung(r);
  }

  /* ---------- Welt zeichnen ---------- */
  function weltZeichnen(ctx) {
    var W = AL.W, S = AL.S;
    if (!W) return;
    // Ab Gen 6 (3 Orden) zeichnet der WebGL-Renderer die Oberwelt als echte 3D-Welt.
    var stufe3d = W.stufe != null ? W.stufe : (AL.stilAktuell ? AL.stilAktuell() : 0);
    if (stufe3d >= 2 && AL.gl3d && AL.gl3d.aktiv()) {
      if (AL.gl3d.zeichneWelt(ctx, W, S)) return;
    }
    var map = W.map, biome = map.biome || 'wiese';
    var frame = Math.floor(AL.zeit / 420);
    var mw = W.breite * AL.K, mh = W.hoehe * AL.K;
    var camX = Math.round(AL.klemme(W.px - AL.B / 2, 0, Math.max(0, mw - AL.B)));
    var camY = Math.round(AL.klemme(W.py - AL.H / 2, 0, Math.max(0, mh - AL.H)));

    // Bildschirmwackeln
    ctx.save();
    if (AL.effekte.shake > AL.zeit) {
      var st = (AL.effekte.shake - AL.zeit) / 400;
      ctx.translate(Math.round((Math.random() * 2 - 1) * 3 * st), Math.round((Math.random() * 2 - 1) * 3 * st));
    }

    // Kacheln
    var x0 = Math.floor(camX / AL.K), y0 = Math.floor(camY / AL.K);
    var x1 = Math.min(W.breite - 1, x0 + 31), y1 = Math.min(W.hoehe - 1, y0 + 18);
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var c = W.grid[y][x];
        var zustand = null;
        if (c === '2' || c === '1') zustand = W.gruppe1;
        else if (c === '4' || c === '3') zustand = W.zeit > 0;
        else if (c === 'Q') zustand = W.druck;
        else if (c === '=' || c === '5') zustand = W.gruppe3;
        else if (c === '?') zustand = naheLicht(W, x, y);
        else if (c === 'P') zustand = felsAn(W, x, y) >= 0;
        if (c === 'O') c = '.';
        var bild = AL.kachelBild(c, biome, frame, zustand, x, y);
        ctx.drawImage(bild, x * AL.K - camX, y * AL.K - camY);
      }
    }

    // Gegenstände auf der Karte
    var items = map.gegenstaende || [];
    for (var it = 0; it < items.length; it++) {
      var g = items[it];
      if (S.items['item:' + W.karte + ':' + it]) continue;
      var ix = g.x * AL.K - camX, iy = g.y * AL.K - camY;
      var wipp = Math.sin(AL.zeit / 300 + it) * 1.5;
      ctx.save();
      ctx.fillStyle = 'rgba(15,12,30,0.28)'; ctx.beginPath(); ctx.ellipse(ix + 8, iy + 13, 5, 2, 0, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#d9a45e'; AL._rundung(ctx, ix + 4, iy + 3 + wipp, 8, 8, 2); ctx.fill();
      ctx.fillStyle = '#f6e0b0'; ctx.fillRect(ix + 4, iy + 5 + wipp, 8, 2);
      ctx.fillStyle = '#7fd6e8'; ctx.fillRect(ix + 7, iy + 3 + wipp, 2, 2);
      ctx.restore();
    }

    // Schatten unter Figuren/Felsen und Zeichenreihenfolge nach y sortieren
    var zeichnen = [];
    for (var fi = 0; fi < W.felsen.length; fi++) {
      var f = W.felsen[fi];
      if (f.x < x0 - 1 || f.x > x1 + 1 || f.y < y0 - 1 || f.y > y1 + 1) continue;
      zeichnen.push({ y: f.y * AL.K + 14, art: 'fels', f: f });
    }
    for (var ni = 0; ni < W.npcs.length; ni++) {
      var n = W.npcs[ni];
      if (!n.aktiv) continue;
      if (n.x < x0 - 1 || n.x > x1 + 1 || n.y < y0 - 1 || n.y > y1 + 1) continue;
      zeichnen.push({ y: n.y * AL.K + 14, art: 'npc', n: n });
    }
    // Mitlauf-Partner und Spieler 2 werden nach Tiefe mitgezeichnet.
    if (W.begleiter && S.begleiter && S.begleiter.aktiv !== false) zeichnen.push({ y: W.begleiter.py + 7, art: 'begleiter' });
    if (AL.OPT.koop && W.p2) zeichnen.push({ y: W.p2.py + 7, art: 'p2' });
    zeichnen.push({ y: W.py, art: 'held' });
    zeichnen.sort(function (a, b) { return a.y - b.y; });

    for (var zi = 0; zi < zeichnen.length; zi++) {
      var e = zeichnen[zi];
      if (e.art === 'fels') {
        ctx.drawImage(AL.schiebeFelsBild(biome), e.f.x * AL.K - camX, e.f.y * AL.K - camY);
      } else if (e.art === 'npc') {
        AL.figurZeichnen(ctx, e.n.figur, e.n.x * AL.K + 8 - camX, e.n.y * AL.K + 15 - camY, e.n.blickJetzt || 'down', 0, true,
          { zeit: AL.zeit, seed: e.n.x * 31 + e.n.y * 17 + (e.n.figur ? e.n.figur.charCodeAt(0) : 0) * 7 });
      } else if (e.art === 'begleiter') {
        var bg = W.begleiter;
        var bbid = (S.begleiter && S.begleiter.id) || 401;
        try {
          var bbild = AL.wesenBild(bbid, 'ruhe', Math.floor(AL.zeit / 430) % 2);
          var bpx = bg.px - camX, bpy = bg.py - camY + 7;
          var bhuepf = bg.bewegung ? Math.abs(Math.sin(bg.bewegung.t * Math.PI * 2)) * 3 : Math.sin(AL.zeit / 520) * 0.8;
          ctx.save();
          ctx.fillStyle = 'rgba(15,12,30,0.25)';
          ctx.beginPath(); ctx.ellipse(Math.round(bpx), Math.round(bpy) - 1, 8, 3, 0, 0, 6.3); ctx.fill();
          ctx.imageSmoothingEnabled = false;
          if (bg.blick === 'left') { ctx.translate(Math.round(bpx), 0); ctx.scale(-1, 1); ctx.translate(-Math.round(bpx), 0); }
          ctx.drawImage(bbild, Math.round(bpx) - 13, Math.round(bpy) - 25 - bhuepf, 26, 26);
          ctx.restore();
        } catch (err) {}
      } else if (e.art === 'p2') {
        var p2 = W.p2;
        var p2px = p2.px - camX, p2py = p2.py - camY + 7;
        var p2fr = p2.bewegung ? (Math.floor(p2.bewegung.t * 4) % 2 + 1) : 0;
        AL.figurZeichnen(ctx, 'spieler2', p2px, p2py, p2.blick || 'down', p2fr, true,
          { zeit: AL.zeit, seed: 77 });
        // Kleiner Name und eigener Partner von Spieler 2
        ctx.save();
        ctx.fillStyle = 'rgba(15,20,40,0.65)'; AL._rundung(ctx, Math.round(p2px) - 10, Math.round(p2py) - 43, 20, 10, 3); ctx.fill();
        AL.text(ctx, 'P2', Math.round(p2px), Math.round(p2py) - 41, { farbe: '#ffd166', ausricht: 'mitte', schatten: '#10142a' });
        var p2partner = (S.p2Partner || S.starter || 2);
        if (p2partner === S.starter && S.starter) p2partner = S.starter === 1 ? 2 : 1;
        try {
          var pbild = AL.wesenBild(p2partner, 'ruhe', Math.floor(AL.zeit / 470 + 1) % 2);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(pbild, Math.round(p2px) + 8, Math.round(p2py) - 23, 19, 19);
        } catch (err2) {}
        ctx.restore();
      } else if (e.art === 'held') {
        AL.heldZeichnen(ctx, W.px - camX, W.py - camY + 7, {
          laeuft: !!W.bewegung, blick: S.blick, zeit: AL.zeit,
          phase: W.bewegung ? AL.klemme(W.bewegung.t / (W.bewegung.dauer || 165), 0, 1) : null
        });
        // Symbol über dem Kopf (Haltung des Helden)
        if (AL.heldGestik && AL.heldGestik.bis > AL.zeit) {
          var sy = { frage: '?', freude: '♥', ruhe: '…', erschrocken: '!' }[AL.heldGestik.art] || '!';
          var huepf = Math.sin(AL.zeit / 180) * 2;
          ctx.fillStyle = 'rgba(20,18,40,0.7)'; ctx.beginPath(); ctx.arc(W.px - camX, W.py - camY - 38 + huepf, 8, 0, 6.3); ctx.fill();
          AL.text(ctx, sy, W.px - camX, W.py - camY - 44 + huepf, { farbe: '#fff3c4', ausrichtung: 'mitte', ausricht: 'mitte' });
        }
      }
    }

    // Umgebungseffekte und Tageszeit
    if (AL.OPT.effekte !== false) {
      AL.umgebungZeichnen(ctx, biome, AL.zeit);
      AL.toenung(ctx, AL.zeit);
    }

    // Nebel mit Sichtkreis (Kapitel 7)
    if (map.nebel) {
      var fc = AL._nebelBild || (AL._nebelBild = (function () { var c = document.createElement('canvas'); c.width = AL.B; c.height = AL.H; return c; })());
      var fx = fc.getContext('2d');
      fx.globalCompositeOperation = 'source-over';
      fx.clearRect(0, 0, AL.B, AL.H);
      fx.fillStyle = 'rgba(10,8,24,0.94)'; fx.fillRect(0, 0, AL.B, AL.H);
      fx.globalCompositeOperation = 'destination-out';
      function loch(lx, ly, r) {
        var gr = fx.createRadialGradient(lx, ly, r * 0.25, lx, ly, r);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        fx.fillStyle = gr; fx.beginPath(); fx.arc(lx, ly, r, 0, 6.3); fx.fill();
      }
      loch(W.px - camX, W.py - camY, 76);
      if (W.begleiter) loch(W.begleiter.px - camX, W.begleiter.py - camY, 58);
      if (AL.OPT.koop && W.p2) loch(W.p2.px - camX, W.p2.py - camY, 72);
      for (var ly2 = Math.max(0, y0 - 3); ly2 <= Math.min(W.hoehe - 1, y1 + 3); ly2++) {
        for (var lx2 = Math.max(0, x0 - 3); lx2 <= Math.min(W.breite - 1, x1 + 3); lx2++) {
          if (W.grid[ly2][lx2] === '*') loch(lx2 * AL.K + 8 - camX, ly2 * AL.K + 8 - camY, 58);
        }
      }
      ctx.drawImage(fc, 0, 0);
    }

    ctx.restore();
  }

  /* ---------- Schrift-HUD der Welt (wird nach dem Grafikstil gezeichnet,
     damit die Schrift in jeder Epoche scharf und gut lesbar bleibt) ---------- */
  AL.weltHudZeichnen = function (ctx) {
    var W = AL.W, S = AL.S;
    if (!W || !S) return;
    var map = W.map;

    // Kopfzeile oben links (Kapitel und Ort)
    var text = AL.kapitelName(S.kapitel) + ' · ' + (map.name || '');
    var tw = AL.textBreite(text, 1) + 16;
    ctx.save(); ctx.globalAlpha = 0.90;
    AL.platte(ctx, 6, 6, tw, 18, { oben: '#263058', unten: '#161c38', rand: 'rgba(127,214,232,0.6)', holz: '#a9743f' });
    ctx.restore();
    AL.text(ctx, text, 14, 11, { farbe: '#ffffff', schatten: '#0b0f22' });

    // Epochen- und Modus-Anzeige oben rechts
    if (AL.stilInfo) {
      var si = AL.stilInfo(W.stufe != null ? W.stufe : (AL.stilAktuell ? AL.stilAktuell() : 0));
      var badges = si.gen + ' · ' + si.kurz;
      if (S.soullink) badges += ' · Soul-Link';
      if (AL.NET && AL.NET.raumCode) badges += ' · Online';
      else if (AL.OPT.koop) badges += ' · Koop';
      var btw = AL.textBreite(badges, 1) + 16;
      var btx = AL.B - btw - 6;
      ctx.save(); ctx.globalAlpha = 0.90;
      AL.platte(ctx, btx, 6, btw, 18, { oben: '#263058', unten: '#161c38', rand: si.farbe || 'rgba(127,214,232,0.6)', holz: '#a9743f' });
      ctx.restore();
      AL.text(ctx, badges, btx + 8, 11, { farbe: '#fff3c4', schatten: '#0b0f22' });
    }

    // Bildschirmeffekte
    if (AL.effekte.blitz > AL.zeit) {
      ctx.save(); ctx.globalAlpha = 0.55 * (AL.effekte.blitz - AL.zeit) / 500; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, AL.B, AL.H); ctx.restore();
    }
    if (AL.effekte.schrei > AL.zeit) {
      ctx.save(); ctx.globalAlpha = 0.25 * (AL.effekte.schrei - AL.zeit) / 900; ctx.fillStyle = '#3a0f1a'; ctx.fillRect(0, 0, AL.B, AL.H); ctx.restore();
    }
  };

  /* ---------- Titelbildschirm ---------- */
  function titelZeichnen(ctx) {
    var t = AL.zeit;
    var g = ctx.createLinearGradient(0, 0, 0, AL.H);
    g.addColorStop(0, '#141a3d'); g.addColorStop(0.55, '#2a3f7a'); g.addColorStop(1, '#e8956a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, AL.B, AL.H);
    // Sterne
    var r = AL.rng(99);
    for (var i = 0; i < 46; i++) {
      var sx = r() * AL.B, sy = r() * 150, ph = r() * 6.3;
      ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t / 900 + ph));
      ctx.fillStyle = i % 5 === 0 ? '#ffd166' : '#ffffff';
      ctx.fillRect(sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
    // ferne Berge
    ctx.fillStyle = '#1b2650'; ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(80, 138); ctx.lineTo(170, 196); ctx.lineTo(280, 120); ctx.lineTo(390, 190); ctx.lineTo(480, 150); ctx.lineTo(480, 270); ctx.lineTo(0, 270); ctx.fill();
    ctx.fillStyle = '#22315f'; ctx.beginPath(); ctx.moveTo(0, 220); ctx.quadraticCurveTo(140, 190, 300, 218); ctx.quadraticCurveTo(400, 200, 480, 214); ctx.lineTo(480, 270); ctx.lineTo(0, 270); ctx.fill();
    // Lebendiges Logo: schwebender Aurakristall, tanzende Goldbuchstaben, Glanz und Sterne
    AL.logoZeichnen(ctx, t, { cx: 240, cy: 106, skala: 4 });
    AL.text(ctx, 'Die Erinnerung der Kristalle', 240, 144, { farbe: '#bfeaff', groesse: 1, ausricht: 'mitte', schatten: '#141a3d' });
    // Der Held (Mensch) mit seinem Partner Riolu und die drei Startpartner
    AL.heldZeichnen(ctx, 404, 252, { laeuft: false, blick: 'right', zeit: t, groesse: 1.9 });
    try {
      var riolu = AL.wesenBild(401, 'ruhe', Math.floor(t / 650) % 2);
      var w1 = AL.wesenBild(1, 'ruhe', Math.floor(t / 650) % 2);
      var w2 = AL.wesenBild(2, 'ruhe', Math.floor(t / 650 + 1) % 2);
      var w3 = AL.wesenBild(3, 'ruhe', Math.floor(t / 650 + 2) % 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(w1, 36, 212, 56, 56);
      ctx.drawImage(w2, 86, 206, 52, 52);
      ctx.drawImage(w3, 132, 214, 50, 50);
      ctx.drawImage(riolu, 332, 204, 50, 50);
    } catch (e) {}
    var modusText = 'Pfeiltasten/WASD laufen · Enter OK · Esc zurück';
    if (AL.NET && AL.NET.raumCode) modusText = 'Online-Raum ' + AL.NET.raumCode + ': P1 WASD + E · Spieler 2 tritt mit Code bei';
    else if (AL.OPT.koop) modusText = 'Lokaler Koop: P1 WASD + E · P2 Pfeiltasten + Enter';
    AL.text(ctx, modusText, 240, 262, { farbe: '#c8d4e8', ausricht: 'mitte', schatten: '#10142a' });
    if (AL.NET && AL.NET.raumCode) AL.text(ctx, '● ONLINE-MULTIPLAYER · RAUM ' + AL.NET.raumCode, 240, 8, { farbe: '#9ff5e6', ausricht: 'mitte', schatten: '#10142a' });
    else if (AL.OPT.koop) AL.text(ctx, '● MULTIPLAYER (2 SPIELER, LOKAL)', 240, 8, { farbe: '#9ff5e6', ausricht: 'mitte', schatten: '#10142a' });
  }

  async function titelRunden() {
    AL.modus = 'titel';
    AL.S = null;
    AL.KAMPF = null; AL.kampfAktiv = false; AL.W = null;
    if (AL.AUDIO) { AL.AUDIO.spiele('titel'); }
    while (AL.modus === 'titel') {
      var eintraege = ['Neues Spiel'];
      if (AL.letzterSlot) eintraege.push('Weiterspielen');
      eintraege.push('Neues Spiel – Soul-Link', 'Lokaler Koop (2 Spieler): ' + (AL.OPT.koop ? 'An' : 'Aus'), 'Online-Multiplayer' + (AL.NET && AL.NET.raumCode ? ' (Raum ' + AL.NET.raumCode + ')' : ''));
      if (!(AL.adminVerbraucht && AL.adminVerbraucht())) eintraege.push('Admin-Zugang');
      eintraege.push('Optionen', 'Steuerung');
      var wahl = await AL.auswahl(eintraege, { titel: 'Auraland', x: 32, y: 152, w: 416, spalten: 2, abbruch: false });
      var text = eintraege[wahl];
      if (text === 'Neues Spiel' || text === 'Neues Spiel – Soul-Link') {
        var istSoul = text === 'Neues Spiel – Soul-Link';
        if (istSoul) {
          await AL.erzaehlen('Soul-Link-Modus: Jedes neue Auramon bildet mit dem nächsten ein Seelenpaar. Fällt ein Partner in Ohnmacht, fällt sein Seelenpartner ebenfalls. Jede Art darf nur einmal gefangen werden. Bist du bereit?');
        }
        var slot = await slotWaehlen((istSoul ? 'Soul-Link' : 'Neues Spiel') + ' – welcher Speicherplatz?', true);
        if (slot < 0) continue;
        AL.S = AL.neuerZustand(istSoul);
        AL.S.autoSlot = slot;
        AL.letzterSlot = slot;
        AL.S.karte = 'lindenfurt'; AL.S.tx = 19; AL.S.ty = 17; AL.S.blick = 'up';
        AL.S.letztesHeil = { karte: 'lindenfurt', x: 19, y: 17 };
        AL.S.koop = !!AL.OPT.koop;
        AL.speichern(slot);
        await spielStarten(true);
      } else if (text === 'Weiterspielen') {
        if (AL.laden(AL.letzterSlot)) { await spielStarten(false); }
        else { await AL.erzaehlen('Der Spielstand konnte nicht geladen werden.'); }
      } else if (text.indexOf('Online-Multiplayer') === 0) {
        if (AL.NET && AL.NET.oeffnePanel) await AL.NET.oeffnePanel();
      } else if (text.indexOf('Lokaler Koop') === 0) {
        AL.OPT.koop = !AL.OPT.koop;
        AL.optionenSpeichern();
        AL.toast(AL.OPT.koop ? 'Lokaler Multiplayer an: Spieler 2 mit Pfeiltasten + Enter, Spieler 1 mit WASD + E.' : 'Lokaler Multiplayer aus.', '#9fe8ff');
      } else if (text === 'Admin-Zugang') {
        var code = await AL.adminCodeAbfragen();
        if (code == null) continue;
        if (!AL.adminCodePruefen(code)) {
          if (AL.AUDIO) AL.AUDIO.sfx('fehler');
          await AL.erzaehlen('Dieser Admin-Code ist falsch oder gehört nicht zu Version ' + AL.VERSION + '.');
          continue;
        }
        if (!AL.adminStarten()) {
          await AL.erzaehlen('Der Admin-Zugang für Version ' + AL.VERSION + ' wurde bereits benutzt. Jedes Release hat nur einen einmaligen Zugang.');
          continue;
        }
        AL.S.karte = 'lindenfurt'; AL.S.tx = 19; AL.S.ty = 18; AL.S.blick = 'down';
        await spielStarten('admin');
      } else if (text === 'Optionen') {
        await AL.optionenMenue();
      } else if (text === 'Steuerung') {
        await AL.erzaehlen('Laufen: Pfeiltasten oder W A S D. Rennen: Shift halten. Bestätigen/Reden: Enter, Leertaste, E oder Z. Zurück: Esc oder X. Menü: Tab oder M. Spielzeitmesser: F9. Lokaler Multiplayer: Spieler 1 läuft mit W A S D und redet mit E, Spieler 2 läuft mit den Pfeiltasten und redet mit Enter. Online-Multiplayer: Im Titelmenü Online-Multiplayer wählen, Raum erstellen und den 6-stelligen Code weitergeben. Der Gast tritt mit dem Code bei und steuert Spieler 2 mit Pfeiltasten oder WASD und Enter oder Leertaste.');
      }
    }
  }

  async function slotWaehlen(titel, neu) {
    for (;;) {
      var texte = [];
      for (var i = 1; i <= AL.SLOT_ANZ; i++) {
        var info = AL.slotInfo(i);
        if (info) texte.push('Platz ' + i + ': ' + AL.kapitelName(info.kapitel) + ' · ' + AL.zeitText(info.zeit) + (info.fertig ? ' · beendet' : '') + ' · ' + info.orden + '/8 Orden');
        else texte.push('Platz ' + i + ': leer');
      }
      texte.push('Zurück');
      var wahl = await AL.auswahl(texte, { titel: titel, x: 60, y: 150, w: 360, spalten: 1, abbruch: true });
      if (wahl < 0 || wahl === AL.SLOT_ANZ) return -1;
      if (neu && AL.slotInfo(wahl + 1)) {
        var ja = await AL.auswahl(['Ja, überschreiben', 'Nein'], { titel: 'Platz ' + (wahl + 1) + ' ist belegt. Überschreiben?', x: 140, y: 160, w: 200, abbruch: true });
        if (ja !== 0) continue;
      }
      return wahl + 1;
    }
  }
  AL.slotWaehlen = slotWaehlen;

  async function spielStarten(neu) {
    AL.modus = 'spiel';
    AL.dimAktiv = false;
    var S = AL.S;
    S.koop = !!AL.OPT.koop;
    if (!S.begleiter) S.begleiter = { aktiv: true, id: 401 };
    if (!AL.KARTEN[S.karte]) { S.karte = 'lindenfurt'; S.tx = 19; S.ty = 17; }
    AL.teleportiere(S.karte, S.tx, S.ty, S.blick || 'down');
    AL.schrittSperre = 4;
    AL.heldGestik = null;
    await AL.bilder(2);
    if (neu === 'admin') {
      AL.toast('Admin-Zugang aktiv: alle Welten, alle 400 Auramon, alle Orden!', '#ffd166');
    } else if (neu) {
      // Der Eröffnungstrigger wird sofort ausgelöst und als erledigt markiert.
      var map = AL.KARTEN[S.karte];
      var tr = map.trigger || [];
      for (var i = 0; i < tr.length; i++) if (tr[i].skript === 'prolog_ankunft') S.items['trig:' + S.karte + ':' + i] = true;
      AL.starteSkript('prolog_ankunft');
      AL.toast('Riolu ist von Anfang an an deiner Seite!', '#9fe8ff');
    } else {
      AL.toast('Willkommen zurück! ' + AL.kapitelName(S.kapitel), '#9fe8ff');
    }
    if (AL.OPT.koop) AL.toast('Spieler 2 ist dabei: Pfeiltasten laufen, Enter redet.', '#9ff5e6');
    if (S.soullink) AL.toast('Soul-Link aktiv: Seelenpartner teilen ihr Schicksal.', '#ffb3d0');
  }

  /* ---------- Grafik-Epoche gewechselt (nach einem neuen Orden) ---------- */
  AL.stilKartenAktualisieren = function () {
    if (!AL.S || !AL.W || !AL.stilAktuell) return false;
    var neu = AL.stilAktuell();
    if (neu === AL.W.stufe) return false;
    var id = AL.S.karte;
    ladeKarte(id);
    setzeSpieler(AL.S.tx, AL.S.ty, AL.S.blick || 'down');
    npcsAktualisieren();
    AL.stilBanner = { t0: AL.zeit, stufe: neu };
    if (AL.AUDIO) AL.AUDIO.sfx('orden');
    if (AL.stilName) AL.toast('Neue Grafik-Epoche: ' + AL.stilName(neu) + '! Die Karte ist gewachsen.', '#fff3c4');
    return true;
  };
  // Multiplayer im laufenden Spiel an-/ausschalten.
  AL.spieler2Aktualisieren = function () {
    if (!AL.S || !AL.W) return;
    if (AL.OPT.koop) {
      if (!AL.W.p2) setzeP2(AL.W, AL.S.tx, AL.S.ty);
    } else AL.W.p2 = null;
  };
  // Mitlauf-Partner wechseln oder ausschalten.
  AL.begleiterAktualisieren = function () {
    if (!AL.S || !AL.W || !AL.S.begleiter) return;
    if (AL.S.begleiter.aktiv === false) AL.W.begleiter = null;
    else if (!AL.W.begleiter) setzeBegleiter(AL.W, AL.S.tx, AL.S.ty, AL.W.p2);
  };

  AL.zurTitel = async function () {
    if (AL.S) AL.autoSpeichern();
    AL.dimAktiv = false;
    await titelRunden();
  };

  /* ---------- Hauptschleife ---------- */
  var LEINWAND, CTX;
  function skalieren() {
    var sk = Math.max(1, Math.floor(Math.min(window.innerWidth / AL.B, (window.innerHeight - 8) / AL.H)));
    if (!isFinite(sk) || sk < 1) sk = 1;
    LEINWAND.style.width = (AL.B * sk) + 'px';
    LEINWAND.style.height = (AL.H * sk) + 'px';
  }
  function zeichne() {
    CTX.setTransform(1, 0, 0, 1, 0, 0);
    CTX.globalAlpha = 1;
    CTX.imageSmoothingEnabled = false;
    CTX.fillStyle = '#0b0d1a';
    CTX.fillRect(0, 0, AL.B, AL.H);
    if (AL.modus === 'titel' || !AL.S) {
      titelZeichnen(CTX);
    } else if (AL.KAMPF) {
      AL.kampfZeichnen(CTX);
      if (AL.stilAnwenden) AL.stilAnwenden(CTX, 'kampf');
      // Kampf-Text (Namen, Werte, Befehle) erst nach dem Stil zeichnen: bleibt scharf.
      if (AL.kampfHudZeichnen) AL.kampfHudZeichnen(CTX);
    } else {
      weltZeichnen(CTX);
      if (AL.stilAnwenden) AL.stilAnwenden(CTX, 'welt');
      if (AL.dimAktiv) {
        CTX.fillStyle = 'rgba(8,8,22,0.55)'; CTX.fillRect(0, 0, AL.B, AL.H);
      }
      // Kopfzeile und Hinweise erst nach dem Stil zeichnen: bleibt scharf.
      if (AL.weltHudZeichnen) AL.weltHudZeichnen(CTX);
    }
    AL.zeichneOverlay(CTX);
  }

  function schleife(now) {
    if (!AL.letzteZeit) AL.letzteZeit = now;
    var dt = Math.min(80, Math.max(0, now - AL.letzteZeit));
    AL.letzteZeit = now;
    AL.zeit += dt;
    AL.bildNr++;
    // Tastendrücke seit dem letzten Bild übernehmen (race-frei)
    AL._neuJetzt = AL.NEU;
    AL.NEU = new Set();

    if (AL.S && AL.modus === 'spiel') {
      AL.S.spielzeit = (AL.S.spielzeit || 0) + dt;
      var k = AL.S.kapitel || 0;
      AL.S.zeitKapitel[k] = (AL.S.zeitKapitel[k] || 0) + dt;
    }
    if (AL.tippt('F9')) AL.zeitMesserAn = !AL.zeitMesserAn;

    // Eingabe für Overlays und Kämpfe
    if (AL.KAMPF) AL.kampfEssen();
    else AL.overlayEssen();

    // Oberwelt nur, wenn nichts anderes läuft
    if (AL.modus === 'spiel' && AL.S && !AL.KAMPF && !AL.dialog && !AL.auswahlZustand && !AL.kapitelKarte && !AL.abspannKarte && !AL.abspannKarte) {
      if (!AL.dimAktiv) weltUpdate(dt);
    }
    // Nach dem Abspann zurück zum Titel
    if (AL.nachAbspann && AL.modus === 'spiel') {
      AL.nachAbspann = false;
      AL.modus = 'titel';
      AL.dimAktiv = false;
      titelRunden();
    }

    zeichne();

    // Wartende async-Abläufe wecken
    var warten = AL._frameWarten;
    AL._frameWarten = [];
    for (var i = 0; i < warten.length; i++) warten[i]();

    requestAnimationFrame(schleife);
  }

  AL.starte = async function () {
    LEINWAND = document.getElementById('spiel');
    CTX = LEINWAND.getContext('2d');
    LEINWAND.width = AL.B; LEINWAND.height = AL.H;
    LEINWAND.style.imageRendering = 'pixelated';
    window.addEventListener('resize', skalieren);
    skalieren();
    AL.optionenSpeichern();
    // Heldendateien laden (Originale aus der Scratch-Datei)
    await AL.ladeHeld();
    requestAnimationFrame(schleife);
    titelRunden();
  };

  window.addEventListener('load', function () {
    AL.starte().catch(function (e) {
      console.error('Startfehler:', e);
      var el = document.getElementById('fehler');
      if (el) { el.hidden = false; el.textContent = 'Beim Start ist ein Fehler aufgetreten: ' + (e && e.message ? e.message : e); }
    });
  });
})();
