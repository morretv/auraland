/* Auraland – Admin-Zugang (einmal pro Release).
   Jede Version hat einen eigenen Code. Der Code gilt genau einmal:
   Sobald der Admin-Zugang betreten wird, ist er für diese Version verbraucht.
   Im Admin-Zugang hat man alle 8 Orden, alle 400 Auramon, alle Gegenstände
   und kann über das Pausenmenü zu jeder Welt reisen. Speichern ist gesperrt,
   damit der Admin-Zugang keinen normalen Spielstand verändert. */
(function () {
  'use strict';
  var AL = window.AL = window.AL || {};

  AL.VERSION = '1.1.0';
  AL.ADMIN = { aktiv: false };

  function hashText(text) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  // Der Code wird aus der Version berechnet. Jedes Release hat damit einen anderen.
  AL.adminCode = function (version) {
    var v = version || AL.VERSION;
    var roh = hashText('AuralandAdmin|' + v).toString(36).toUpperCase();
    while (roh.length < 6) roh = '0' + roh;
    return 'AURA-' + v + '-' + roh.slice(0, 6);
  };
  function adminKey() { return 'auraland_admin_' + AL.VERSION; }
  AL.adminVerbraucht = function () {
    try { return localStorage.getItem(adminKey()) === '1'; } catch (e) { return false; }
  };
  AL.adminCodePruefen = function (eingabe) {
    var s = String(eingabe == null ? '' : eingabe).trim().toUpperCase().replace(/\s+/g, '');
    return s === AL.adminCode();
  };
  AL.adminAktiv = function () { return !!(AL.ADMIN && AL.ADMIN.aktiv); };

  /* ---------- Admin-Spielstand ---------- */
  function baueAdminZustand() {
    var S = AL.neuerZustand(false);
    S.name = 'Admin';
    S.kapitel = 8;
    S.geld = 999999;
    S.starter = 1;
    S.orden = [true, true, true, true, true, true, true, true];
    for (var o = 1; o <= 8; o++) S.flags['orden' + o] = true;
    S.flags.starterGewaehlt = true;
    S.flags.lume1 = true; S.flags.lume2 = true; S.flags.lume3 = true; S.flags.lumeAlle = true;
    S.letztesHeil = { karte: 'lindenfurt', x: 19, y: 17 };

    // Alle 400 Auramon: sechs im Team, alle übrigen in der Truhe.
    S.team = []; S.kiste = []; S.wesenZaehler = 0;
    S.dex = { gesehen: {}, gefangen: {} };
    S.begleiter = { aktiv: true, id: 401 };
    function neu(id, lv) {
      var w = AL.erschaffeWesen(id, lv);
      S.wesenZaehler++;
      w.uid = 'w' + S.wesenZaehler;
      return w;
    }
    S.team.push(neu(401, 60));            // Riolu, der feste Partner
    [5, 7, 9, 13, 40].forEach(function (id) { S.team.push(neu(id, 65)); });
    for (var id = 1; id <= 400; id++) {
      S.kiste.push(neu(id, 60));
      S.dex.gesehen[id] = true;
      S.dex.gefangen[id] = true;
    }
    S.beutel = { 'Fangkristall': 99, 'Heiltrank': 99, 'Guter Trank': 99, 'Belebung': 99, 'Statuskraut': 99 };
    S.items = {};
    S.autoSlot = 0;
    return S;
  }

  // Startet den Admin-Zugang. Gibt false zurück, wenn der Code schon verbraucht ist.
  AL.adminStarten = function () {
    if (AL.adminVerbraucht()) return false;
    // Ab dem Betreten ist der Zugang für dieses Release verbraucht.
    try { localStorage.setItem(adminKey(), '1'); } catch (e) {}
    AL.ADMIN.aktiv = true;
    AL.S = baueAdminZustand();
    AL.letzterSlot = 0;
    if (AL.OPT) AL.OPT.koop = false;
    return true;
  };
  // Beendet den Admin-Zugang. Der Code bleibt für dieses Release gesperrt.
  AL.adminBeenden = function () {
    AL.ADMIN.aktiv = false;
    AL.S = null;
    AL.W = null;
    AL.KAMPF = null;
    AL.kampfAktiv = false;
    AL.dimAktiv = false;
  };

  /* ---------- Guten Landeplatz je Karte finden ---------- */
  function begehbarInKarte(map, x, y) {
    if (!map || !map.zeilen || y < 0 || y >= map.zeilen.length || x < 0 || x >= map.zeilen[y].length) return false;
    var c = map.zeilen[y].charAt(x);
    if ('~TFVZKIL*HhRDWXYCJ '.indexOf(c) >= 0) return false;
    var npcs = map.npcs || [];
    for (var i = 0; i < npcs.length; i++) if (npcs[i].x === x && npcs[i].y === y) return false;
    return true;
  }
  AL.adminReiseZiel = function (karteId) {
    var ziel = AL.KARTEN[karteId];
    if (!ziel) return null;
    // 1) Bevorzugt den Ankunftspunkt eines Warps, der zu dieser Karte führt.
    var ids = Object.keys(AL.KARTEN);
    for (var i = 0; i < ids.length; i++) {
      var wl = AL.KARTEN[ids[i]].warps || [];
      for (var k = 0; k < wl.length; k++) {
        if (wl[k].zu === karteId && begehbarInKarte(ziel, wl[k].tx, wl[k].ty)) {
          return { x: wl[k].tx, y: wl[k].ty };
        }
      }
    }
    // 2) Sonst eine freie Kachel in der Nähe der Mitte.
    var my = Math.floor(ziel.zeilen.length / 2), mx = Math.floor(ziel.zeilen[0].length / 2);
    for (var r = 0; r < 20; r++) {
      for (var dy = -r; dy <= r; dy++) {
        for (var dx = -r; dx <= r; dx++) {
          if (begehbarInKarte(ziel, mx + dx, my + dy)) return { x: mx + dx, y: my + dy };
        }
      }
    }
    return null;
  };

  /* ---------- Admin-Menü (Pausenmenü) ---------- */
  AL.adminMenue = async function () {
    while (AL.adminAktiv() && AL.S) {
      var wahl = await AL.auswahl(
        ['Weltreise – alle Karten', 'Admin beenden (Zugang verbraucht)', 'Zurück'],
        { titel: 'ADMIN-ZUGANG · Version ' + AL.VERSION, x: 132, y: 86, w: 250, abbruch: true }
      );
      if (wahl < 0 || wahl === 2) return '';
      if (wahl === 1) {
        var ja = await AL.auswahl(['Ja, Admin beenden', 'Nein'], {
          titel: 'Admin-Zugang beenden? Danach ist er für diese Version gesperrt.', x: 76, y: 98, w: 330, abbruch: true
        });
        if (ja === 0) {
          AL.adminBeenden();
          AL.toast('Admin-Zugang beendet. Der Code ist für Version ' + AL.VERSION + ' verbraucht.', '#ffd166');
          return 'ende';
        }
        continue;
      }
      // Weltreise
      var ids = Object.keys(AL.KARTEN);
      var texte = ids.map(function (id) {
        return { text: (AL.KARTEN[id].name || id) + (AL.adminVerbraucht() ? '' : ''), id: id };
      });
      texte.push({ text: 'Zurück', id: null });
      var w = await AL.auswahl(texte, {
        titel: 'Admin-Reise · eine Welt wählen', x: 18, y: 14, w: 444, spalten: 3, abbruch: true,
        hinweis: 'Enter: hinreisen · Esc: zurück'
      });
      if (w < 0 || w >= ids.length) continue;
      var z = AL.adminReiseZiel(ids[w]);
      if (!z) { await AL.erzaehlen('Auf dieser Karte wurde kein freier Platz gefunden.'); continue; }
      AL.teleportiere(ids[w], z.x, z.y, 'down');
      if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
      AL.toast('Admin-Reise nach ' + (AL.KARTEN[ids[w]].name || ids[w]) + '!', '#ffd166');
      return 'reise';
    }
    return '';
  };

  /* ---------- Admin-Code im Fenster eingeben ---------- */
  AL.adminCodeAbfragen = function () {
    return new Promise(function (res) {
      if (typeof document === 'undefined') { res(null); return; }
      var box = document.getElementById('admin-panel');
      var inp = document.getElementById('admin-code');
      var ok = document.getElementById('admin-ok');
      var ab = document.getElementById('admin-abbrechen');
      var ver = document.getElementById('admin-version');
      if (!box || !inp || !ok || !ab) { res(null); return; }
      if (ver) ver.textContent = AL.VERSION;
      inp.value = '';
      box.hidden = false;
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
      function fertig(wert) {
        box.hidden = true;
        ok.onclick = null; ab.onclick = null; inp.onkeydown = null;
        res(wert);
      }
      ok.onclick = function () { fertig(inp.value); };
      ab.onclick = function () { fertig(null); };
      inp.onkeydown = function (e) {
        if (e.key === 'Enter') { e.preventDefault(); fertig(inp.value); }
        else if (e.key === 'Escape') { e.preventDefault(); fertig(null); }
      };
    });
  };

  /* ---------- Speichern im Admin-Zugang sperren ---------- */
  // admin.js wird nach spiel.js und menue.js geladen; die Funktionen werden hier umhüllt.
  if (AL.speichern) {
    var origSpeichern = AL.speichern;
    AL.speichern = function () {
      if (AL.adminAktiv()) return false;
      return origSpeichern.apply(AL, arguments);
    };
  }
  if (AL.autoSpeichern) {
    var origAuto = AL.autoSpeichern;
    AL.autoSpeichern = function () {
      if (AL.adminAktiv()) return;
      return origAuto.apply(AL, arguments);
    };
  }
})();
