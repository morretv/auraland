/* Auraland – Spielzustand, Wesen-Hilfen, Dialoge, Auswahlmenüs, Skripte.
   Die Oberwelt und die Bildschirme liegen in menue.js und welt.js. */
(function () {
  'use strict';
  var AL = window.AL;

  AL.ABBRUCH = { abbruch: true };   // wird geworfen, wenn ein Skript endet (Niederlage, Abspann)

  /* ---------- Typen ---------- */
  AL.TYP_NAMEN = {
    feuer: 'Feuer', wasser: 'Wasser', pflanze: 'Pflanze', fels: 'Fels', elektro: 'Elektro',
    frost: 'Frost', licht: 'Licht', schatten: 'Schatten', wind: 'Wind'
  };
  AL.TYP_FARBEN = {
    feuer: '#ff8a4c', wasser: '#5ab0ff', pflanze: '#6fcf6a', fels: '#c2a878', elektro: '#ffd83c',
    frost: '#a8ecff', licht: '#fff0a0', schatten: '#9a7ae0', wind: '#b8f0d8'
  };
  // Werte: [Angreifer][Verteidiger] = 2 (sehr effektiv), 0.5 (schwach), sonst 1
  AL.TYPEN = {
    feuer:    { pflanze: 2, frost: 2, feuer: 0.5, wasser: 0.5, fels: 0.5 },
    wasser:   { feuer: 2, fels: 2, wasser: 0.5, pflanze: 0.5, elektro: 0.5 },
    pflanze:  { wasser: 2, fels: 2, feuer: 0.5, pflanze: 0.5, frost: 0.5, wind: 0.5 },
    fels:     { feuer: 2, frost: 2, wind: 2, elektro: 2, pflanze: 0.5, wasser: 0.5, fels: 0.5 },
    elektro:  { wasser: 2, wind: 2, fels: 0.5, elektro: 0.5, pflanze: 0.5 },
    frost:    { pflanze: 2, wind: 2, feuer: 0.5, wasser: 0.5, frost: 0.5, fels: 0.5 },
    licht:    { schatten: 2, licht: 0.5, fels: 0.5 },
    schatten: { licht: 2, schatten: 0.5, fels: 0.5 },
    wind:     { pflanze: 2, fels: 0.5, elektro: 0.5, frost: 0.5, wind: 0.5 }
  };
  AL.typWirkung = function (angrTyp, vertTypen) {
    var m = 1;
    for (var i = 0; i < vertTypen.length; i++) m *= (AL.TYPEN[angrTyp] && AL.TYPEN[angrTyp][vertTypen[i]]) || 1;
    return m;
  };
  AL.wirkungText = function (m) {
    return m > 1.5 ? 'Das ist sehr effektiv!' : m < 0.75 ? 'Das ist nicht sehr effektiv …' : '';
  };

  /* ---------- Gegenstände ---------- */
  AL.GEGENSTAENDE = {
    'Fangkristall': { preis: 100, text: 'Fängt ein wildes Auramon.' },
    'Heiltrank': { preis: 60, heilung: 50, text: 'Heilt 50 KP.' },
    'Guter Trank': { preis: 180, heilung: 200, text: 'Heilt 200 KP.' },
    'Belebung': { preis: 300, wiederbeleben: true, text: 'Weckt ein erschöpftes Auramon mit halber Kraft.' },
    'Statuskraut': { preis: 50, status: true, text: 'Heilt Brand, Frost, Lähmung, Gift und Schlaf.' }
  };
  AL.STATUS_NAMEN = { brand: 'Brand', frost: 'Frost', laehmung: 'Lähmung', gift: 'Gift', schlaf: 'Schlaf' };

  /* ---------- Zustand ---------- */
  AL.S = null;
  AL.neuerZustand = function (soullink) {
    var z = {
      version: 2, name: 'Aura', geld: 300, kapitel: 0, karte: 'lindenfurt', tx: 19, ty: 17,
      blick: 'up', seite: 1, team: [], kiste: [], beutel: {},
      orden: [false, false, false, false, false, false, false, false],
      flags: {}, dex: { gesehen: {}, gefangen: {} },
      zeitKapitel: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
      spielzeit: 0, kaempfe: 0, schritte: 0, dialoge: 0,
      notizen: [], log: [], starter: 0, mikaStarter: 2, letztesHeil: { karte: 'lindenfurt', x: 19, y: 17 },
      items: {}, fertig: false,
      // Runde 3: Soul-Link, Koop und Mitlauf-Partner
      soullink: !!soullink, koop: !!(AL.OPT && AL.OPT.koop), wesenZaehler: 1,
      seelenband: [], seelenOffen: null,
      begleiter: { aktiv: true, id: 401 }
    };
    // Riolu ist von Anfang an dabei – im Soul-Link ist es das erste offene Seelenband.
    var ri = AL.erschaffeWesen(401, 5);
    ri.uid = 'w1';
    z.team.push(ri);
    if (z.soullink) z.seelenOffen = 'w1';
    return z;
  };
  AL.standardOptionen = function () {
    return { schwierigkeit: 'normal', heldOriginal: true, effekte: true, textTempo: 'mittel', lautstaerke: 70, musik: true };
  };
  AL.OPT = AL.standardOptionen();
  try {
    var rohOpt = JSON.parse(localStorage.getItem('auraland_optionen') || 'null');
    if (rohOpt) AL.OPT = Object.assign(AL.OPT, rohOpt);
  } catch (e) {}
  AL.optionenSpeichern = function () {
    try { localStorage.setItem('auraland_optionen', JSON.stringify(AL.OPT)); } catch (e) {}
    if (AL.AUDIO) {
      AL.AUDIO.setzeLautstaerke((AL.OPT.lautstaerke || 0) / 100);
      AL.AUDIO.setzeMusikAn(AL.OPT.musik !== false);
    }
  };

  AL.kapitelName = function (n) {
    return ['Prolog', 'Kapitel 1', 'Kapitel 2', 'Kapitel 3', 'Kapitel 4', 'Kapitel 5', 'Kapitel 6', 'Kapitel 7', 'Kapitel 8'][n] || ('Kapitel ' + n);
  };

  /* ---------- Speichern und Laden ---------- */
  AL.SLOT_ANZ = 3;
  AL.slotKey = function (n) { return 'auraland_spiel_' + n; };
  AL.speichern = function (slot) {
    if (!AL.S) return false;
    try {
      AL.S.autoSlot = slot;
      localStorage.setItem(AL.slotKey(slot), JSON.stringify(AL.S));
      localStorage.setItem('auraland_letzter_slot', String(slot));
      return true;
    } catch (e) { return false; }
  };
  AL.autoSpeichern = function () {
    if (!AL.S) return;
    var slot = AL.S.autoSlot || AL.letzterSlot || 1;
    try {
      localStorage.setItem(AL.slotKey(slot), JSON.stringify(AL.S));
      localStorage.setItem('auraland_letzter_slot', String(slot));
    } catch (e) {}
  };
  AL.slotInfo = function (slot) {
    try {
      var roh = localStorage.getItem(AL.slotKey(slot));
      if (!roh) return null;
      var s = JSON.parse(roh);
      return {
        kapitel: s.kapitel, zeit: s.spielzeit || 0, karte: (AL.KARTEN[s.karte] && AL.KARTEN[s.karte].name) || s.karte,
        team: (s.team || []).length, orden: (s.orden || []).filter(Boolean).length, fertig: !!s.fertig
      };
    } catch (e) { return null; }
  };
  AL.laden = function (slot) {
    try {
      var roh = localStorage.getItem(AL.slotKey(slot));
      if (!roh) return false;
      var s = JSON.parse(roh);
      var basis = AL.neuerZustand();
      AL.S = Object.assign(basis, s);
      AL.S.zeitKapitel = Object.assign(basis.zeitKapitel, s.zeitKapitel || {});
      AL.S.dex = Object.assign(basis.dex, s.dex || {});
      // Riolu gehört von Anfang an zum Team – auch bei älteren Spielständen.
      if (!AL.S.team.concat(AL.S.kiste).some(function (w) { return w && w.id === 401; })) {
        var ri = AL.erschaffeWesen(401, 5);
        ri.uid = 'w' + (++AL.S.wesenZaehler);
        AL.S.team.unshift(ri);
        if (AL.S.soullink) AL.S.seelenOffen = AL.S.seelenOffen || ri.uid;
      }
      if (!AL.S.begleiter) AL.S.begleiter = { aktiv: true, id: 401 };
      if (!AL.S.seelenband) AL.S.seelenband = [];
      var alle = AL.S.team.concat(AL.S.kiste);
      for (var i = 0; i < alle.length; i++) {
        if (alle[i] && !alle[i].uid) alle[i].uid = 'w' + (++AL.S.wesenZaehler);
      }
      // Bei älteren Soul-Link-Ständen fehlende Paare der Reihe nach bilden.
      if (AL.S.soullink) {
        var bekannt = {};
        for (var b = 0; b < AL.S.seelenband.length; b++) { bekannt[AL.S.seelenband[b][0]] = true; bekannt[AL.S.seelenband[b][1]] = true; }
        for (var k = 0; k < alle.length; k++) {
          if (!alle[k] || bekannt[alle[k].uid]) continue;
          if (!AL.S.seelenOffen) AL.S.seelenOffen = alle[k].uid;
          else { AL.S.seelenband.push([AL.S.seelenOffen, alle[k].uid]); AL.S.seelenOffen = null; }
          bekannt[alle[k].uid] = true;
        }
      }
      AL.letzterSlot = slot;
      return true;
    } catch (e) { return false; }
  };
  AL.letzterSlot = (function () {
    var n = parseInt(localStorage.getItem('auraland_letzter_slot') || '0', 10);
    return n >= 1 && n <= AL.SLOT_ANZ ? n : 0;
  })();

  /* ---------- Wesen: Werte, Erfahrung, Lernen ---------- */
  AL.wesenDat = function (id) { return AL.WESEN[id - 1]; };
  AL.wesenName = function (w) { return AL.WESEN[(w.id || w) - 1].name; };

  function werteAus(id, lv) {
    var b = AL.WESEN[id - 1].stats;
    return {
      maxlp: Math.floor(b.lp * 2 * lv / 100) + lv + 10,
      ang: Math.floor(b.ang * 2 * lv / 100) + 5,
      ver: Math.floor(b.ver * 2 * lv / 100) + 5,
      ini: Math.floor(b.ini * 2 * lv / 100) + 5
    };
  }
  AL.erschaffeWesen = function (id, lv, still) {
    lv = AL.klemme(lv || 5, 1, 60);
    var dat = AL.WESEN[id - 1];
    var w = { id: id, lv: lv, ep: 0, erbe: 0, status: null, schlafRunden: 0, attacken: [] };
    var gelernt = [];
    for (var i = 0; i < dat.lernt.length; i++) if (dat.lernt[i][0] <= lv) gelernt.push(dat.lernt[i][1]);
    if (!gelernt.length) gelernt = [dat.lernt[0][1]];
    // die letzten vier Attacken behalten
    gelernt = gelernt.slice(-4);
    for (var k = 0; k < gelernt.length; k++) {
      var a = AL.ATTACKEN[gelernt[k]];
      w.attacken.push({ name: gelernt[k], pp: a ? a.kpp : 20, max: a ? a.kpp : 20 });
    }
    var s = werteAus(id, lv);
    w.maxlp = s.maxlp; w.lp = s.maxlp; w.ang = s.ang; w.ver = s.ver; w.ini = s.ini;
    void still;
    return w;
  };
  // Setzt die Werte nach Levelaufstieg oder Entwicklung neu (KP bleiben im Verhältnis).
  AL.werteNeu = function (w, heilModus) {
    var s = werteAus(w.id, w.lv);
    var anteil = w.maxlp ? w.lp / w.maxlp : 1;
    w.maxlp = s.maxlp; w.ang = s.ang; w.ver = s.ver; w.ini = s.ini;
    if (heilModus === 'voll') w.lp = w.maxlp;
    else w.lp = Math.max(1, Math.min(w.maxlp, Math.round(w.maxlp * anteil)));
  };
  AL.epBenoetigt = function (lv) { return 8 * lv * lv + 12 * lv; };
  AL.epGewinn = function (gegner, art) {
    var dat = AL.WESEN[gegner.id - 1];
    var f = art === 'wild' ? 1.0 : 1.25;
    if (AL.OPT.schwierigkeit === 'gemuetlich') f *= 1.3;
    return Math.max(1, Math.floor(dat.ep * gegner.lv / 4 * f));
  };
  AL.geldGewinn = function (gegner, art) {
    var f = art === 'wild' ? 1 : 1.5;
    return Math.floor(gegner.lv * 12 * f);
  };
  AL.wesenHeilen = function (w) {
    w.lp = w.maxlp; w.status = null; w.schlafRunden = 0;
    for (var i = 0; i < w.attacken.length; i++) w.attacken[i].pp = w.attacken[i].max;
  };
  AL.teamHeilen = function () {
    if (!AL.S) return;
    for (var i = 0; i < AL.S.team.length; i++) AL.wesenHeilen(AL.S.team[i]);
    AL.S.kiste.forEach(AL.wesenHeilen);
    AL.S.beutel.Fangkristall = Math.max(AL.S.beutel.Fangkristall || 0, 8);
  };
  AL.hatTeam = function () { return AL.S && AL.S.team.length > 0; };
  AL.teamLeben = function () { return AL.S.team.some(function (w) { return w.lp > 0; }); };
  // Fügt ein Wesen ins Team ein; wenn das Team voll ist, in die Truhe.
  AL.gibWesen = function (w) {
    if (AL.S && !w.uid) { AL.S.wesenZaehler = (AL.S.wesenZaehler || 0) + 1; w.uid = 'w' + AL.S.wesenZaehler; }
    var ziel;
    if (AL.S.team.length < 6) { AL.S.team.push(w); ziel = { ort: 'team', w: w }; }
    else { AL.S.kiste.push(w); ziel = { ort: 'truhe', w: w }; }
    AL.seelenLinke(w);
    return ziel;
  };
  /* ---------- Soul-Link: Seelenpartner ---------- */
  // Jedes neue Wesen wird mit dem nächsten neuen Wesen zu einem Seelenpaar verbunden.
  // Fällt ein Partner in Ohnmacht, fällt sein Seelenpartner ebenfalls.
  AL.seelenLinke = function (w) {
    var S = AL.S;
    if (!S || !S.soullink || !w || !w.uid) return;
    if (!S.seelenband) S.seelenband = [];
    for (var i = 0; i < S.seelenband.length; i++) if (S.seelenband[i][0] === w.uid || S.seelenband[i][1] === w.uid) return;
    if (!S.seelenOffen) { S.seelenOffen = w.uid; return; }
    if (S.seelenOffen === w.uid) return;
    S.seelenband.push([S.seelenOffen, w.uid]);
    S.seelenOffen = null;
  };
  AL.seelenPartner = function (w) {
    var S = AL.S;
    if (!S || !S.soullink || !w || !w.uid || !S.seelenband) return null;
    for (var i = 0; i < S.seelenband.length; i++) {
      var p = S.seelenband[i];
      if (p[0] !== w.uid && p[1] !== w.uid) continue;
      var anderer = p[0] === w.uid ? p[1] : p[0];
      var alle = S.team.concat(S.kiste);
      for (var k = 0; k < alle.length; k++) if (alle[k] && alle[k].uid === anderer) return alle[k];
      return null;
    }
    return null;
  };
  // Wird nach jedem Schaden aufgerufen: fällt der Seelenpartner mit, wird er zurückgegeben.
  AL.seelenPartnerFallen = function (w) {
    if (!w || w.lp > 0) return null;
    var p = AL.seelenPartner(w);
    if (p && p.lp > 0) { p.lp = 0; p.status = null; p.schlafRunden = 0; return p; }
    return null;
  };
  /* ---------- Grafik-Epochen: Heimat jedes Auramon ---------- */
  // Jede Epoche (0..4) hat feste Auramon. Sie erscheinen nur, solange der
  // aktuelle Grafikstil zu ihrer Heimat passt. Riolu ist die Ausnahme: Es ist
  // als Gen-4-Partner von Anfang an dabei.
  AL.EPOCHE_NAMEN = ['Gen 1–2', 'Gen 4–5', 'Gen 6', 'Gen 7', 'Gen 8'];
  AL.wesenHeimat = function (id) {
    id = Number(id) || 0;
    if (id === 401) return 1;
    if (id < 1 || id > 400) return 0;
    return (id - 1) % 5;
  };
  AL.dexSehen = function (id) { if (AL.S) AL.S.dex.gesehen[id] = true; };
  AL.dexFangen = function (id) { if (AL.S) { AL.S.dex.gesehen[id] = true; AL.S.dex.gefangen[id] = true; } };
  AL.gibGegenstand = function (name, anzahl) {
    if (!AL.S.beutel[name]) AL.S.beutel[name] = 0;
    AL.S.beutel[name] += (anzahl == null ? 1 : anzahl);
  };
  AL.setzeFlagge = function (name) {
    AL.S.flags[name] = true;
    // Sonderregel: Sind alle drei Lume-Erinnerungen da, gilt auch lumeAlle.
    if (name === 'lume1' || name === 'lume2' || name === 'lume3') {
      if (AL.S.flags.lume1 && AL.S.flags.lume2 && AL.S.flags.lume3) AL.S.flags.lumeAlle = true;
    }
  };
  // Prüft eine Bedingung aus Karten oder Skripten.
  AL.bedingung = function (b) {
    if (!b) return true;
    var S = AL.S;
    if (b.flagge && !S.flags[b.flagge]) return false;
    if (b.nichtFlagge && S.flags[b.nichtFlagge]) return false;
    if (b.kapitel != null && !(S.kapitel >= b.kapitel)) return false;
    if (b.nichtKapitel != null && !(S.kapitel <= b.nichtKapitel)) return false;
    if (b.orden != null && S.orden.filter(Boolean).length < b.orden) return false;
    if (b.lume != null && AL.lumeAnzahl() < b.lume) return false;
    if (b.gefangen != null) {
      var ids = Array.isArray(b.gefangen) ? b.gefangen : [b.gefangen];
      for (var g = 0; g < ids.length; g++) if (!S.dex.gefangen[ids[g]]) return false;
    }
    if (b.gefangenAb != null && Object.keys(S.dex.gefangen).length < b.gefangenAb) return false;
    if (b.alle) { for (var i = 0; i < b.alle.length; i++) if (!AL.bedingung(b.alle[i])) return false; }
    return true;
  };
  AL.lumeAnzahl = function () {
    var n = 0; for (var i = 1; i <= 3; i++) if (AL.S.flags['lume' + i]) n++; return n;
  };

  /* ---------- Benachrichtigungen (kleine Einblendungen oben) ---------- */
  AL.toasts = [];
  AL.toast = function (text, farbe) {
    AL.toasts.push({ text: text, farbe: farbe || '#fff3c4', bis: AL.zeit + 2600 });
    if (AL.toasts.length > 4) AL.toasts.shift();
  };

  /* ---------- Dialogfenster ---------- */
  AL.dialog = null;
  AL.textTempo = function () {
    return AL.OPT.textTempo === 'langsam' ? 26 : AL.OPT.textTempo === 'schnell' ? 75 : 44;
  };
  // Baut Seiten zu je drei Zeilen aus einem Text.
  function dialogSeiten(text, maxZ) {
    var zeilen = AL.umbruch(text, maxZ || 66);
    var seiten = [];
    for (var i = 0; i < zeilen.length; i += 3) seiten.push(zeilen.slice(i, i + 3));
    return seiten;
  }
  AL.sag = function (sprich, text) {
    if (AL.S) AL.S.dialoge = (AL.S.dialoge || 0) + 1;
    var name = null, farbe = '#9fd8ff', kopf = null;
    if (sprich) {
      var p = AL.PERSONEN[sprich];
      if (p) { name = p.name; farbe = p.farbe || farbe; }
      else name = String(sprich);
      kopf = AL.figurKopf(sprich);
    }
    if (AL.S) {
      AL.S.log.push({ wer: name || '', text: String(text) });
      if (AL.S.log.length > 240) AL.S.log.splice(0, AL.S.log.length - 240);
    }
    return new Promise(function (res) {
      AL.dialog = {
        name: name, farbe: farbe, kopf: kopf, modus: 'sprechen',
        seiten: dialogSeiten(text, 66), seite: 0, zeige: 0, gesamt: 0, t0: AL.zeit, res: res
      };
      var s = AL.dialog.seiten[0];
      AL.dialog.gesamt = s.join(' ').length;
      if (AL.AUDIO) AL.AUDIO.sfx('text');
    });
  };
  AL.denken = function (text) {
    if (AL.S) AL.S.dialoge = (AL.S.dialoge || 0) + 1;
    if (AL.S) {
      AL.S.log.push({ wer: '', text: String(text) });
      if (AL.S.log.length > 240) AL.S.log.splice(0, AL.S.log.length - 240);
    }
    return new Promise(function (res) {
      AL.dialog = {
        name: null, farbe: '#d8c8f0', kopf: AL.figurKopf('held') || null, modus: 'denken',
        seiten: dialogSeiten(text, 66), seite: 0, zeige: 0, gesamt: 0, t0: AL.zeit, res: res
      };
      AL.dialog.gesamt = AL.dialog.seiten[0].join(' ').length;
      if (AL.AUDIO) AL.AUDIO.sfx('text');
    });
  };
  AL.erzaehlen = function (text) {
    return new Promise(function (res) {
      AL.dialog = {
        name: null, farbe: '#f6f1e4', kopf: null, modus: 'erzaehlen',
        seiten: dialogSeiten(text, 70), seite: 0, zeige: 0, gesamt: 0, t0: AL.zeit, res: res
      };
      AL.dialog.gesamt = AL.dialog.seiten[0].join(' ').length;
      if (AL.AUDIO) AL.AUDIO.sfx('text');
    });
  };

  // Wird von der Hauptschleife aufgerufen, wenn das Dialogfenster offen ist.
  function dialogBild() {
    var d = AL.dialog;
    if (!d) return;
    var dt = Math.min(60, AL.zeit - d.t0);
    d.t0 = AL.zeit;
    d.zeige = Math.min(d.gesamt, d.zeige + dt / 1000 * AL.textTempo());
    var fertig = d.zeige >= d.gesamt;
    if (AL.aktion()) {
      if (!fertig) d.zeige = d.gesamt;
      else if (d.seite < d.seiten.length - 1) {
        d.seite++; d.zeige = 0;
        d.gesamt = d.seiten[d.seite].join(' ').length;
        if (AL.AUDIO) AL.AUDIO.sfx('text');
      } else {
        var r = d.res; AL.dialog = null; r();
      }
    }
  }
  function dialogZeichnen(ctx) {
    var d = AL.dialog;
    if (!d) return;
    var x = 8, y = 182, w = 464, h = 82;
    AL.platte(ctx, x, y, w, h, { oben: '#27315a', unten: '#161c38', rand: d.modus === 'denken' ? '#b9a4ea' : '#7fd6e8' });
    var tx = x + 14, maxZ = 70;
    if (d.kopf) {
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,25,0.4)';
      AL._rundung(ctx, x + 12, y + 20, 36, 36, 5); ctx.fill();
      ctx.imageSmoothingEnabled = false;
      // Das Porträt atmet leicht mit
      ctx.drawImage(d.kopf, x + 16, y + 24 + Math.round(Math.sin((AL.zeit || 0) / 300)), 28, 28);
      ctx.strokeStyle = 'rgba(160,220,240,0.45)'; ctx.lineWidth = 1;
      AL._rundung(ctx, x + 12, y + 20, 36, 36, 5); ctx.stroke();
      ctx.restore();
      tx = x + 56; maxZ = 64;
    }
    if (d.name) {
      // Namensschild über dem Fenster
      var nw = AL.textBreite(d.name, 1) + 18;
      AL.platte(ctx, x + 8, y - 15, Math.max(60, nw), 20, { oben: '#343f70', unten: '#232b50', rand: d.farbe, holz: '#a9743f' });
      AL.text(ctx, d.name, x + 17, y - 9, { farbe: d.farbe, groesse: 1 });
    }
    var seite = d.seiten[d.seite];
    // Zeichenweiser Aufbau über alle Zeilen der Seite
    var sichtbar = Math.floor(d.zeige);
    for (var i = 0; i < seite.length; i++) {
      var z = seite[i];
      var teil = sichtbar <= 0 ? '' : z.slice(0, Math.min(z.length, sichtbar));
      sichtbar -= z.length + 1;
      var farbe = d.modus === 'denken' ? '#d8c8f0' : '#f6f1e4';
      AL.text(ctx, teil, tx, y + 16 + i * 14, { farbe: farbe });
    }
    if (d.zeige >= d.gesamt) {
      var blink = Math.floor(AL.zeit / 400) % 2 === 0;
      if (blink) AL.text(ctx, '▼', x + w - 20, y + h - 16, { farbe: '#ffd166' });
    }
    void maxZ;
  }

  /* ---------- Auswahlmenü (für Skripte, Kämpfe, Basare usw.) ---------- */
  AL.auswahlZustand = null;
  /* eintraege: Array aus Text oder {text, info}
     opt: {titel, x, y, w, spalten, abbruch (Standard true), start, zeilenProSpalte, hinweis} */
  AL.auswahl = function (eintraege, opt) {
    opt = opt || {};
    return new Promise(function (res) {
      var anz = eintraege.length;
      var spalten = opt.spalten || 1;
      var zeilen = Math.ceil(anz / spalten);
      var breite = opt.w || 210;
      var zeilenH = 15;
      var h = (opt.titel ? 20 : 6) + zeilen * zeilenH + 12 + (opt.hinweis ? 12 : 0);
      var bx = opt.x != null ? opt.x : Math.round((AL.B - breite) / 2);
      var by = opt.y != null ? opt.y : Math.max(6, Math.round((AL.H - h) / 2) - 10);
      AL.auswahlZustand = {
        eintraege: eintraege, opt: opt, idx: AL.klemme(opt.start || 0, 0, Math.max(0, anz - 1)),
        bx: bx, by: by, breite: breite, h: h, spalten: spalten, zeilen: zeilen, res: res
      };
    });
  };
  function auswahlBild() {
    var z = AL.auswahlZustand;
    if (!z) return;
    var r = AL.richtungNeu();
    var alt = z.idx;
    if (r === 'down') z.idx = Math.min(z.eintraege.length - 1, z.idx + z.spalten);
    else if (r === 'up') z.idx = Math.max(0, z.idx - z.spalten);
    else if (r === 'right') { if (z.spalten > 1) z.idx = Math.min(z.eintraege.length - 1, z.idx + 1); }
    else if (r === 'left') { if (z.spalten > 1) z.idx = Math.max(0, z.idx - 1); }
    if (z.idx !== alt && AL.AUDIO) AL.AUDIO.sfx('klick');
    if (AL.aktion()) {
      if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
      var wahl = z.idx; AL.auswahlZustand = null; z.res(wahl); return;
    }
    if (AL.zurueck() && z.opt.abbruch !== false) {
      if (AL.AUDIO) AL.AUDIO.sfx('abbrechen');
      AL.auswahlZustand = null; z.res(-1); return;
    }
    if (z.opt.abbruch === false && AL.tippt('KeyX')) {
      // auch ohne Abbruchmöglichkeit nichts tun
    }
  }
  function auswahlZeichnen(ctx) {
    var z = AL.auswahlZustand;
    if (!z) return;
    AL.platte(ctx, z.bx, z.by, z.breite, z.h, {});
    var y0 = z.by + 7;
    if (z.opt.titel) {
      AL.text(ctx, z.opt.titel, z.bx + 10, y0, { farbe: '#ffd166' });
      y0 += 17;
    }
    var spaltenBreite = Math.floor((z.breite - 14) / z.spalten);
    for (var i = 0; i < z.eintraege.length; i++) {
      var e = z.eintraege[i];
      var text = typeof e === 'string' ? e : e.text;
      var sp = i % z.spalten, zeile = Math.floor(i / z.spalten);
      var x = z.bx + 12 + sp * spaltenBreite;
      var y = y0 + zeile * 15;
      var aktiv = i === z.idx;
      var farbe = aktiv ? '#fff3c4' : (e && e.farbe) || '#dfe8f5';
      if (aktiv) {
        ctx.fillStyle = 'rgba(127,214,232,0.18)';
        ctx.fillRect(x - 6, y - 2, spaltenBreite - 4, 14);
        AL.text(ctx, '▶', x - 10, y, { farbe: '#7fd6e8' });
      }
      AL.text(ctx, text, x, y, { farbe: farbe });
    }
    if (z.opt.hinweis) {
      AL.text(ctx, z.opt.hinweis, z.bx + 10, z.by + z.h - 13, { farbe: '#9fb4cc' });
    }
  }

  /* ---------- Kapitelkarte und Abspann ---------- */
  AL.kapitelKarte = null;
  AL.zeigeKapitelKarte = function (titel, unter) {
    return new Promise(function (res) {
      AL.kapitelKarte = { titel: titel || '', unter: unter || '', t0: AL.zeit, res: res };
    });
  };
  function kapitelKarteBild() {
    var k = AL.kapitelKarte;
    if (!k) return;
    var dt = AL.zeit - k.t0;
    if ((dt > 1200 && AL.aktion()) || dt > 3600) {
      AL.kapitelKarte = null; k.res();
    }
  }
  function kapitelKarteZeichnen(ctx) {
    var k = AL.kapitelKarte;
    if (!k) return;
    var dt = AL.zeit - k.t0;
    var a = Math.min(1, dt / 350);
    ctx.save();
    ctx.globalAlpha = 0.72 * a;
    ctx.fillStyle = '#0c1026'; ctx.fillRect(0, 0, AL.B, AL.H);
    ctx.globalAlpha = a;
    // geschwungene Kristalllinien
    ctx.strokeStyle = 'rgba(127,214,232,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(90, 122); ctx.quadraticCurveTo(240, 108, 390, 122); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(120, 162); ctx.quadraticCurveTo(240, 174, 360, 162); ctx.stroke();
    AL.text(ctx, k.titel, 240, 120, { farbe: '#fff3c4', groesse: 3, ausricht: 'mitte' });
    AL.text(ctx, k.unter, 240, 150, { farbe: '#9fe8ff', groesse: 2, ausricht: 'mitte' });
    ctx.restore();
  }

  /* Abspann: Karten zu allen wichtigen Personen, dann eine ruhige Bilderfolge,
     dann der Rolltext. art: 'gut' oder 'normal'. */
  AL.abspann = async function (art) {
    AL.overlayAktiv = true;
    var gut = art === 'gut';
    var karten = [
      { kopf: 'oda', name: 'Tante Oda', text: gut ? 'Sie schleift wieder Kristalle in Lindenfurt. Am Fenster steht ein zweiter Stuhl für Veyr.' : 'Sie schleift wieder Kristalle in Lindenfurt und wartet geduldig, bis jemand zu Besuch kommt.' },
      { kopf: 'mika', name: 'Mika', text: gut ? 'Sie hat ihren eigenen Weg gefunden: nicht als Zweite, sondern als die, die sie sein will.' : 'Sie trainiert weiter und schickt Briefe mit großen, schnellen Buchstaben.' },
      { kopf: 'jule', name: 'Kapitänin Jule', text: 'Sie löst den Orden der Stille auf und hilft, die Kristalle neu zu entzünden.' },
      { kopf: 'quirin', name: 'Professor Quirin', text: 'Sein Auradex füllt inzwischen drei Regale. Er findet trotzdem nie seine Brille.' },
      { kopf: 'pim', name: 'Pim', text: 'Pim pflanzt vor jedem Dorf einen kleinen Kristall in den Boden. Manche leuchten schon.' },
      { kopf: 'veyr', name: 'Veyr', text: gut ? 'Er leitet wieder die Arena im Frostpass. Lume schwebt an seiner Seite, und er lässt Besuch kommen, auch wenn es weh tut.' : 'Er ging allein in den Norden. Aber die Feder, die er zurückließ, ist nicht grau.' },
      { kopf: 'aurel', name: 'Aurel', text: gut ? 'Aurel hat den Himmelsturm zu einem Ort gemacht, an dem man Erinnerungen aufbewahren kann.' : 'Aurel bewacht den Himmelsturm und die Kristalle, die nun wieder leuchten.' },
      { kopf: 'flora', name: 'Flora', text: 'In Sonnenwacht blüht der Blütenhain so dicht wie nie zuvor.' },
      { kopf: 'vejr' in {} ? 'veyr' : 'lume', name: 'Lume', text: gut ? 'Ein kleines Licht, das geblieben ist. Es erinnert sich an alles – und freut sich.' : 'Irgendwo im Frostpass flackert ein warmes Licht. Vielleicht erinnert es sich.' }
    ];
    if (AL.S && AL.S.flags.chronik_komplett) {
      karten.push({ kopf: 'alva', name: 'Chronistin Alva', text: 'Die vier Aura-Tafeln stehen wieder an ihrem Ehrenplatz. Alva liest den Kindern daraus vor – und alle hören zu.' });
    }
    if (AL.S && AL.S.flags.lied_komplett) {
      karten.push({ kopf: 'lyra', name: 'Sängerin Lyra', text: 'Das Lied der Kristalle wird wieder in allen Städten gesungen. Lyra singt die erste Strophe, und die Kinder kennen den Refrain.' });
    }
    if (AL.S && AL.S.dex.gefangen[398] && AL.S.dex.gefangen[399] && AL.S.dex.gefangen[400]) {
      karten.push({ kopf: null, name: 'Die drei Wächter', text: 'Solarix, Nocturnis und Zephyron wachen wieder über Auraland. Wer sie gefunden hat, vergisst ihren Glanz nie.' });
    }
    AL.abspannKarte = null;
    // Karten nacheinander zeigen
    for (var i = 0; i < karten.length; i++) {
      AL.abspannKarte = { art: art, karte: karten[i], index: i, anzahl: karten.length, t0: AL.zeit };
      if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
      await AL._wartenAbspann();
    }
    AL.abspannKarte = { art: art, rolltext: true, t0: AL.zeit };
    await AL._wartenAbspann(true);
    AL.abspannKarte = null;
    AL.overlayAktiv = false;
    if (AL.S) { AL.S.fertig = true; AL.S.flags['ende_' + art] = true; AL.autoSpeichern(); }
    AL.zurTitelBitte = true;
  };
  AL._wartenAbspann = function (rolltext) {
    return new Promise(function (res) {
      AL.abspannKarte.res = res;
      AL.abspannKarte.t0 = AL.zeit;
      void rolltext;
    });
  };
  function abspannBild() {
    var k = AL.abspannKarte;
    if (!k) return;
    var dt = AL.zeit - k.t0;
    if (k.rolltext) { if (dt > 3000 || (dt > 600 && AL.aktion())) { var r = k.res; k.res = null; r(); } return; }
    if (dt > 6500 || (dt > 900 && AL.aktion())) { var r2 = k.res; k.res = null; r2(); }
  }
  function abspannZeichnen(ctx) {
    var k = AL.abspannKarte;
    if (!k) return;
    ctx.save();
    ctx.fillStyle = k.art === 'gut' ? '#152445' : '#171a30'; ctx.fillRect(0, 0, AL.B, AL.H);
    // weiche Lichtkreise
    var g = ctx.createRadialGradient(240, 100, 10, 240, 100, 230);
    g.addColorStop(0, k.art === 'gut' ? 'rgba(255,214,120,0.30)' : 'rgba(127,214,232,0.20)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, AL.B, AL.H);
    if (k.rolltext) {
      var dt = AL.zeit - k.t0;
      var zeilen = [
        'AURALAND', '', 'Ein Abenteuer über Aura, Erinnerungen und Freundschaft', '',
        'Geschichte, Auramon, Auradex, Karten, Musik und Grafiken:', 'selbst erstellt für dieses Projekt', '',
        'Die Heldenfigur stammt aus den bereitgestellten Originaldateien.', '',
        k.art === 'gut' ? 'Gutes Ende: Die Erinnerungen haben gesiegt.' : 'Ende: Die Kristalle leuchten wieder.', '',
        'Danke fürs Spielen!', '', 'Drücke eine Taste …'
      ];
      var y0 = 150 - Math.min(90, dt / 1200 * 90);
      for (var i = 0; i < zeilen.length; i++) {
        AL.text(ctx, zeilen[i], 240, y0 + i * 15, { farbe: i === 0 ? '#ffd166' : '#e9f2ff', groesse: i === 0 ? 2 : 1, ausricht: 'mitte' });
      }
    } else {
      var ka = k.karte;
      var kopf = ka.kopf ? AL.figurKopf(ka.kopf) : null;
      AL.text(ctx, ka.name, 240, 44, { farbe: '#ffd166', groesse: 2, ausricht: 'mitte' });
      if (kopf) {
        ctx.fillStyle = 'rgba(10,12,30,0.45)';
        AL._rundung(ctx, 212, 68, 56, 56, 8); ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(kopf, 218, 74, 44, 44);
        ctx.strokeStyle = 'rgba(160,220,240,0.5)'; ctx.lineWidth = 1; AL._rundung(ctx, 212, 68, 56, 56, 8); ctx.stroke();
      }
      var zeilen2 = AL.umbruch(ka.text, 56);
      for (var j = 0; j < zeilen2.length; j++) {
        AL.text(ctx, zeilen2[j], 240, 140 + j * 14, { farbe: '#e9f2ff', ausricht: 'mitte' });
      }
      AL.text(ctx, (k.index + 1) + ' / ' + k.anzahl, 240, 250, { farbe: '#9fb4cc', ausricht: 'mitte' });
    }
    ctx.restore();
  }

  /* ---------- Bildschirmeffekte ---------- */
  AL.effekte = { blitz: 0, schrei: 0, shake: 0 };
  AL.loeseEffekt = function (name) {
    if (name === 'blitz') { AL.effekte.blitz = AL.zeit + 500; if (AL.AUDIO) AL.AUDIO.sfx('effektiv'); }
    if (name === 'schrei') { AL.effekte.schrei = AL.zeit + 900; AL.effekte.shake = AL.zeit + 500; if (AL.AUDIO) AL.AUDIO.sfx('treffer'); }
    if (name === 'shake') AL.effekte.shake = AL.zeit + 400;
  };
  AL.heldGestik = null;

  /* ---------- Skript-Ausführung ---------- */
  AL.skriptAktiv = false;
  AL.zurTitelBitte = false;
  AL.mikaStarterEntwicklung = function (welche, lv) {
    var ketten = { 1: [1, 4, 5], 2: [2, 6, 7], 3: [3, 8, 9] };
    var k = ketten[welche] || ketten[2];
    return lv >= 32 ? k[2] : lv >= 16 ? k[1] : k[0];
  };

  AL.starteSkript = function (id) {
    if (AL.skriptAktiv) return;
    if (!AL.SKRIPTE[id]) { console.warn('Skript fehlt:', id); return; }
    AL.skriptAktiv = true;
    AL.fuehreBefehle(AL.SKRIPTE[id]).catch(function (e) {
      if (e !== AL.ABBRUCH && !(e && e.abbruch)) console.error('Skriptfehler in ' + id + ':', e);
    }).then(function () {
      AL.skriptAktiv = false;
      if (AL.zurTitelBitte) { AL.zurTitelBitte = false; AL.nachAbspann = true; }
      AL.autoSpeichern();
    });
  };

  AL.fuehreSkript = function (id) {
    if (!AL.SKRIPTE[id]) { console.warn('Skript fehlt:', id); return Promise.resolve(); }
    return AL.fuehreBefehle(AL.SKRIPTE[id]);
  };

  AL.fuehreBefehle = async function (liste) {
    for (var i = 0; i < liste.length; i++) {
      await AL.fuehreBefehl(liste[i]);
    }
  };

  AL.fuehreBefehl = async function (b) {
    if (!b) return;
    var S = AL.S;
    if (b.sprich) { await AL.sag(b.sprich, b.text); return; }
    if (b.denken != null) { await AL.denken(b.denken); return; }
    if (b.text != null) { await AL.erzaehlen(b.text); return; }
    if (b.waehle) {
      var texte = b.waehle.map(function (o) { return o.text; });
      var idx = await AL.auswahl(texte, { abbruch: false, breite: 240 });
      if (idx >= 0 && b.waehle[idx].dann) await AL.fuehreBefehle(b.waehle[idx].dann);
      return;
    }
    if (b.kampf) {
      S.kaempfe = (S.kaempfe || 0) + 1;
      var ergebnis = await AL.kampf(b.kampf);
      if (ergebnis !== 'sieg') {
        if (ergebnis === 'niederlage') await AL.weisseNiederlage();
        throw AL.ABBRUCH;
      }
      return;
    }
    if (b.geben) {
      var g = b.geben;
      if (g.gegenstand) {
        AL.gibGegenstand(g.gegenstand, g.anzahl || 1);
        AL.toast((g.anzahl || 1) + '× ' + g.gegenstand + ' erhalten', '#ffd166');
        if (AL.AUDIO) AL.AUDIO.sfx('item');
      }
      if (g.wesen) {
        var nw = AL.erschaffeWesen(g.wesen, g.lv || 5);
        AL.dexFangen(g.wesen);
        var ziel = AL.gibWesen(nw);
        AL.toast(AL.wesenName(nw) + ' ist jetzt ' + (ziel.ort === 'team' ? 'in deinem Team' : 'in der Truhe') + '!', '#9fe8ff');
      }
      return;
    }
    if (b.geld != null) {
      S.geld = Math.max(0, S.geld + b.geld);
      if (b.geld > 0) AL.toast('+' + b.geld + ' Aura-Münzen', '#ffd166');
      return;
    }
    if (b.orden != null) {
      S.orden[b.orden] = true;
      if (AL.AUDIO) AL.AUDIO.sfx('orden');
      AL.toast('Orden erhalten! (' + (b.orden + 1) + '/8)', '#fff3c4');
      // Neue Grafik-Epoche? Karte sofort neu laden und wachsen lassen.
      if (AL.stilKartenAktualisieren) AL.stilKartenAktualisieren();
      return;
    }
    if (b.flagge) { AL.setzeFlagge(b.flagge); return; }
    if (b.flaggeAus) { delete S.flags[b.flaggeAus]; return; }
    if (b.heile) {
      AL.teamHeilen();
      if (AL.AUDIO) AL.AUDIO.sfx('heilung');
      AL.toast('Team geheilt, Fangkristalle aufgefüllt!', '#9ff5e6');
      return;
    }
    if (b.teleport) {
      AL.teleportiere(b.teleport.karte, b.teleport.x, b.teleport.y, b.teleport.blick || 'down');
      await AL.bilder(2);
      return;
    }
    if (b.titel) {
      var neu = b.kapitel != null ? b.kapitel : S.kapitel;
      S.kapitel = neu;
      await AL.zeigeKapitelKarte(b.titel, b.unter);
      AL.autoSpeichern();
      return;
    }
    if (b.starterWahl) {
      var namen = ['Glumanda (Feuer)', 'Froxy (Wasser)', 'Bauz (Pflanze)'];
      var wahl = await AL.auswahl(namen, { titel: 'Wähle deinen neuen Partner', breite: 250, abbruch: false });
      if (wahl < 0) wahl = 0;
      S.starter = wahl + 1;
      var st = AL.erschaffeWesen(S.starter, 5);
      // Riolu bleibt im Team – der gewählte Starter kommt dazu.
      var ziel = AL.gibWesen(st);
      AL.dexFangen(S.starter);
      AL.setzeFlagge('starterGewaehlt');
      AL.toast(AL.wesenName(st) + ' ist jetzt ' + (ziel.ort === 'team' ? 'in deinem Team' : 'in der Truhe') + '!', '#9fe8ff');
      if (AL.AUDIO) AL.AUDIO.sfx('fangenOk');
      return;
    }
    if (b.gibMikaStarter) {
      if (!S.mikaStarter || S.mikaStarter === S.starter) {
        S.mikaStarter = S.starter === 1 ? 2 : S.starter === 2 ? 3 : 1;
      }
      AL.dexSehen(S.mikaStarter);
      return;
    }
    if (b.lume != null) {
      AL.setzeFlagge('lume' + b.lume);
      if (AL.AUDIO) AL.AUDIO.sfx('levelup');
      AL.toast('Erinnerung an Lume gefunden (' + AL.lumeAnzahl() + '/3)', '#fff3c4');
      return;
    }
    if (b.notiz != null) {
      S.notizen.push(String(b.notiz));
      AL.toast('Notiz gespeichert', '#9fe8ff');
      return;
    }
    if (b.held) { AL.heldGestik = { art: b.held, bis: AL.zeit + 1700 }; return; }
    if (b.effekt) { AL.loeseEffekt(b.effekt); return; }
    if (b.warte != null) { await AL.warte(b.warte); return; }
    if (b.fuehre) { await AL.fuehreSkript(b.fuehre); return; }
    if (b.wenn) {
      if (AL.bedingung(b.wenn)) { if (b.wenn.dann) await AL.fuehreBefehle(b.wenn.dann); }
      else if (b.wenn.sonst) await AL.fuehreBefehle(b.wenn.sonst);
      return;
    }
    if (b.abspann) {
      await AL.abspann(b.abspann);
      throw AL.ABBRUCH;
    }
    console.warn('Unbekannter Befehl:', JSON.stringify(b).slice(0, 80));
  };

  /* ---------- Zeichnen der Overlays (werden über alles gelegt) ---------- */
  AL.zeitMesserAn = false;
  AL.zeichneOverlay = function (ctx) {
    kapitelKarteZeichnen(ctx);
    dialogZeichnen(ctx);
    auswahlZeichnen(ctx);
    abspannZeichnen(ctx);
    if (AL.auraDexZeichnen) AL.auraDexZeichnen(ctx);
    // Kurzes Banner bei einer neuen Grafik-Epoche (blockiert das Spiel nicht)
    if (AL.stilBanner && AL.stilInfo) {
      var sb = AL.stilInfo(AL.stilBanner.stufe);
      var sdt = AL.zeit - AL.stilBanner.t0;
      if (sdt > 4600) AL.stilBanner = null;
      else {
        var sa = sdt < 300 ? sdt / 300 : sdt > 3900 ? Math.max(0, 1 - (sdt - 3900) / 700) : 1;
        var bw2 = 348, bh2 = 62, bx2 = 66, by2 = 36;
        ctx.save(); ctx.globalAlpha = sa;
        AL.platte(ctx, bx2, by2, bw2, bh2, { oben: '#2d3868', unten: '#171d3c', rand: sb.farbe || '#7fd6e8' });
        AL.text(ctx, 'NEUE GRAFIK-EPOCHE', 240, by2 + 8, { farbe: '#ffd166', ausricht: 'mitte' });
        AL.text(ctx, sb.gen + ' · ' + sb.name, 240, by2 + 23, { farbe: sb.farbe || '#fff3c4', groesse: 2, ausricht: 'mitte' });
        AL.text(ctx, 'Die Karte ist gewachsen! Neuer Stil: ' + sb.kurz, 240, by2 + 45, { farbe: '#cfe4f5', ausricht: 'mitte' });
        ctx.restore();
      }
    }
    // Benachrichtigungen
    var jetzt = AL.zeit;
    AL.toasts = AL.toasts.filter(function (t) { return t.bis > jetzt; });
    var ty = 8;
    for (var i = 0; i < AL.toasts.length; i++) {
      var t = AL.toasts[i];
      var w = AL.textBreite(t.text, 1) + 20;
      AL.platte(ctx, 240 - w / 2, ty, w, 19, { oben: '#263058', unten: '#161c38', rand: '#7fd6e8', holz: '#a9743f' });
      AL.text(ctx, t.text, 240, ty + 6, { farbe: t.farbe, ausricht: 'mitte' });
      ty += 23;
    }
    // versteckter Spielzeitmesser (F9)
    if (AL.zeitMesserAn && AL.S) {
      var S = AL.S;
      var boxW = 310, boxH = 124, bx = 8, by = AL.H - boxH - 8;
      ctx.save(); ctx.globalAlpha = 0.95;
      AL.platte(ctx, bx, by, boxW, boxH, { oben: '#1a2038', unten: '#10142a', rand: '#ffd166' });
      ctx.restore();
      AL.text(ctx, 'Spielzeitmesser (Test, F9)', bx + 10, by + 7, { farbe: '#ffd166' });
      AL.text(ctx, 'Gesamt ' + AL.zeitText(S.spielzeit) + '  Kämpfe ' + (S.kaempfe || 0) + '  Dialoge ' + (S.dialoge || 0), bx + 10, by + 21, { farbe: '#e9f2ff' });
      AL.text(ctx, 'Schritte ' + (S.schritte || 0) + '  Ø Kampf ' + (S.kaempfe ? Math.round(S.spielzeit / 1000 / S.kaempfe) + ' s' : '–'), bx + 10, by + 34, { farbe: '#e9f2ff' });
      for (var k = 0; k <= 8; k++) {
        var z = S.zeitKapitel[k] || 0;
        var col = k % 2 === 0 ? bx + 10 : bx + 156;
        var row = by + 50 + Math.floor(k / 2) * 14;
        AL.text(ctx, AL.kapitelName(k) + ': ' + AL.zeitText(z), col, row, { farbe: k === S.kapitel ? '#9ff5e6' : '#c8d4e8' });
      }
    }
  };

  // Wird einmal pro Bild von der Hauptschleife aufgerufen: Eingabe für Dialog/Auswahl/Abspann.
  AL.overlayEssen = function () {
    if (AL.abspannKarte) { abspannBild(); return; }
    if (AL.kapitelKarte) { kapitelKarteBild(); return; }
    if (AL.auswahlZustand) { auswahlBild(); return; }
    if (AL.dialog) { dialogBild(); return; }
  };
})();
