/* Auraland – Menüs: Pausenmenü, Team, Beutel, Auradex, Logbuch, Speichern,
   Optionen, Steuerung und der Basar (Händler). */
(function () {
  'use strict';
  var AL = window.AL;

  function wesenInfoText(w) {
    var dat = AL.WESEN[w.id - 1];
    var typen = dat.typ.map(function (t) { return AL.TYP_NAMEN[t]; }).join(' / ');
    var atk = w.attacken.map(function (a) {
      var t = AL.ATTACKEN[a.name];
      return a.name + ' (' + (t ? AL.TYP_NAMEN[t.typ] : '?') + ', ' + a.pp + '/' + a.max + ' KP)';
    }).join(', ');
    var fehlt = AL.epBenoetigt(w.lv) - w.ep;
    var zusatz = '';
    if (AL.S && AL.S.soullink) {
      var sp = AL.seelenPartner ? AL.seelenPartner(w) : null;
      zusatz = '\nSeelenband: ' + (sp ? AL.wesenName(sp) + ' (Lv ' + sp.lv + ')' : 'noch offen – wartet auf das nächste Wesen');
    }
    if (AL.wesenHeimat) zusatz += '\nHeimat-Epoche: ' + AL.EPOCHE_NAMEN[AL.wesenHeimat(w.id)] + (w.id === 401 ? ' (Riolu-Ausnahme als Startpartner)' : '');
    return dat.name + ' · Lv ' + w.lv + '\n' +
      'Typ: ' + typen + '   KP ' + w.lp + '/' + w.maxlp + (w.status ? '   ' + AL.STATUS_NAMEN[w.status] : '') + '\n' +
      'Angriff ' + w.ang + ' · Verteidigung ' + w.ver + ' · Initiative ' + w.ini + ' · EP bis Level-up: ' + Math.max(0, fehlt) + '\n' +
      'Attacken: ' + atk + '\n' +
      'Auradex: ' + dat.dex + zusatz;
  }

  /* ---------- Team ---------- */
  async function teamMenue() {
    for (;;) {
      var S = AL.S;
      var texte = S.team.map(function (w) {
        var herz = '';
        if (S.soullink && AL.seelenPartner) { var sp = AL.seelenPartner(w); if (sp) herz = ' ♥' + AL.wesenName(sp); }
        return { text: AL.wesenName(w) + ' Lv' + w.lv + '  KP ' + w.lp + '/' + w.maxlp + (w.status ? ' ' + AL.STATUS_NAMEN[w.status] : '') + (w.lp <= 0 ? ' (erschöpft)' : '') + herz };
      });
      if (!texte.length) {
        await AL.erzaehlen('Du hast noch kein Auramon in deinem Team.');
        return;
      }
      var begName = (S.begleiter && S.begleiter.aktiv !== false) ? AL.WESEN[((S.begleiter && S.begleiter.id) || 401) - 1].name : 'aus';
      texte.push({ text: 'Mitlauf-Partner: ' + begName, begleiter: true });
      texte.push({ text: 'Truhe (' + S.kiste.length + ' Auramon)' , truhe: true });
      texte.push({ text: 'Zurück', zurueck: true });
      var wahl = await AL.auswahl(texte, { titel: 'Team (' + S.team.length + '/6)' + (S.soullink ? ' · Soul-Link' : ''), x: 80, y: 30, w: 330, abbruch: true });
      if (wahl < 0 || texte[wahl].zurueck) return;
      if (texte[wahl].begleiter) {
        // Mitlauf-Partner wählen: alle Team-Mitglieder oder ausschalten.
        var ble = S.team.map(function (w) { return { text: AL.wesenName(w) + ' Lv' + w.lv + ((S.begleiter && S.begleiter.id === w.id && S.begleiter.aktiv !== false) ? '  (läuft mit)' : ''), id: w.id }; });
        ble.push({ text: 'Kein Begleiter', id: 0 });
        ble.push({ text: 'Zurück', id: -1 });
        var bw = await AL.auswahl(ble, { titel: 'Wer soll neben dir herlaufen?', x: 110, y: 60, w: 260, abbruch: true });
        if (bw >= 0 && ble[bw].id >= 0) {
          if (ble[bw].id === 0) { S.begleiter = { aktiv: false, id: 401 }; AL.toast('Dein Partner läuft jetzt nicht mehr mit.', '#9fb4cc'); }
          else { S.begleiter = { aktiv: true, id: ble[bw].id }; AL.toast(AL.WESEN[ble[bw].id - 1].name + ' läuft ab jetzt neben dir her!', '#9fe8ff'); }
          if (AL.begleiterAktualisieren) AL.begleiterAktualisieren();
          if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
        }
        continue;
      }
      if (texte[wahl].truhe) { await truheMenue(); continue; }
      var w = S.team[wahl];
      var unter = ['Info anzeigen', 'Als erstes setzen', 'Mit Truhen-Auramon tauschen', 'Zurück'];
      var u = await AL.auswahl(unter, { titel: AL.wesenName(w) + ' Lv ' + w.lv, x: 130, y: 90, w: 220, abbruch: true });
      if (u === 0) {
        await AL.sag(null, wesenInfoText(w));
      } else if (u === 1) {
        if (wahl === 0) { await AL.erzaehlen(AL.wesenName(w) + ' steht schon an erster Stelle.'); }
        else {
          S.team.splice(wahl, 1); S.team.unshift(w);
          if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
        }
      } else if (u === 2) {
        if (!S.kiste.length) { await AL.erzaehlen('In der Truhe ist noch kein Auramon.'); continue; }
        var ktexte = S.kiste.map(function (k) { return AL.wesenName(k) + ' Lv' + k.lv + '  KP ' + k.lp + '/' + k.maxlp; });
        ktexte.push('Zurück');
        var kw = await AL.auswahl(ktexte, { titel: 'Welches Auramon aus der Truhe?', x: 100, y: 70, w: 280, abbruch: true });
        if (kw >= 0 && kw < S.kiste.length) {
          var k = S.kiste[kw];
          S.kiste[kw] = w; S.team[wahl] = k;
          if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
          AL.toast(AL.wesenName(k) + ' ist jetzt im Team.', '#9fe8ff');
        }
      }
    }
  }
  async function truheMenue() {
    for (;;) {
      var S = AL.S;
      if (!S.kiste.length) { await AL.erzaehlen('Die Truhe ist leer. Gefangene Auramon kommen hierher, wenn dein Team voll ist.'); return; }
      var texte = S.kiste.map(function (w) { return AL.wesenName(w) + ' Lv' + w.lv + '  KP ' + w.lp + '/' + w.maxlp; });
      texte.push('Zurück');
      var kw = await AL.auswahl(texte, { titel: 'Truhe (' + S.kiste.length + ')', x: 100, y: 60, w: 280, abbruch: true });
      if (kw < 0 || kw === S.kiste.length) return;
      var w = S.kiste[kw];
      var u = await AL.auswahl(['Info anzeigen', 'Ins Team holen', 'Zurück'], { titel: AL.wesenName(w) + ' Lv ' + w.lv, x: 140, y: 100, w: 200, abbruch: true });
      if (u === 0) await AL.sag(null, wesenInfoText(w));
      else if (u === 1) {
        if (S.team.length < 6) { S.kiste.splice(kw, 1); S.team.push(w); AL.toast(AL.wesenName(w) + ' ist jetzt im Team.', '#9fe8ff'); }
        else { AL.toast('Das Team ist voll (6). Tausche zuerst im Team-Menü.', '#ffb3a0'); }
      }
    }
  }

  /* ---------- Beutel ---------- */
  async function beutelMenue() {
    var S = AL.S;
    var namen = Object.keys(AL.GEGENSTAENDE);
    for (;;) {
      var texte = namen.map(function (n) { return n + '  ×' + (S.beutel[n] || 0); });
      texte.push('Zurück');
      var wahl = await AL.auswahl(texte, { titel: 'Beutel · Geld: ' + S.geld, x: 120, y: 50, w: 240, abbruch: true, hinweis: '' });
      if (wahl < 0 || wahl === namen.length) return;
      var name = namen[wahl];
      var g = AL.GEGENSTAENDE[name];
      var anzahl = S.beutel[name] || 0;
      if (anzahl <= 0) { await AL.erzaehlen(name + ': ' + g.text + ' Du hast keins davon.'); continue; }
      if (name === 'Fangkristall') {
        await AL.erzaehlen('Fangkristall: ' + g.text + ' Du hast ' + anzahl + ' Stück. Im Kampf gegen wilde Auramon einsetzen.');
        continue;
      }
      // Ziel wählen
      var ziele = S.team.map(function (w) { return AL.wesenName(w) + ' Lv' + w.lv + '  KP ' + w.lp + '/' + w.maxlp + (w.status ? ' ' + AL.STATUS_NAMEN[w.status] : ''); });
      ziele.push('Zurück');
      var z = await AL.auswahl(ziele, { titel: name + ' – bei wem einsetzen?', x: 90, y: 70, w: 300, abbruch: true });
      if (z < 0 || z === S.team.length) continue;
      var w = S.team[z];
      if (g.heilung) {
        if (w.lp <= 0) { await AL.erzaehlen(AL.wesenName(w) + ' ist erschöpft. Dafür brauchst du eine Belebung.'); continue; }
        if (w.lp >= w.maxlp) { await AL.erzaehlen('Die KP sind schon voll.'); continue; }
        var alt = w.lp;
        w.lp = Math.min(w.maxlp, w.lp + g.heilung);
        S.beutel[name]--; if (AL.AUDIO) AL.AUDIO.sfx('heilung');
        AL.toast(AL.wesenName(w) + ' erhält ' + (w.lp - alt) + ' KP zurück.', '#8ff5a8');
      } else if (g.wiederbeleben) {
        if (w.lp > 0) { await AL.erzaehlen(AL.wesenName(w) + ' ist nicht erschöpft.'); continue; }
        w.lp = Math.max(1, Math.floor(w.maxlp / 2)); w.status = null;
        S.beutel[name]--; if (AL.AUDIO) AL.AUDIO.sfx('heilung');
        AL.toast(AL.wesenName(w) + ' ist wieder wach!', '#8ff5a8');
      } else if (g.status) {
        if (!w.status) { await AL.erzaehlen(AL.wesenName(w) + ' fühlt sich schon gut.'); continue; }
        w.status = null; S.beutel[name]--; if (AL.AUDIO) AL.AUDIO.sfx('heilung');
        AL.toast(AL.wesenName(w) + ' ist wieder wohlauf.', '#8ff5a8');
      }
    }
  }

  /* ---------- Auradex (400 Auramon) ---------- */
  var dexIdx = 0;
  var dexSil = {};
  var DEX_FORM_ART = { blob: 'Kugel', tier: 'Tier', kaefer: 'Käfer', wurm: 'Wurm', wolke: 'Wolke', geist: 'Geist', qualle: 'Qualle', fels: 'Fels', vogel: 'Vogel', blume: 'Blume' };

  function dexSilhouette(id) {
    if (!dexSil[id]) {
      var c = document.createElement('canvas'); c.width = 32; c.height = 32;
      var x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.drawImage(AL.wesenKopf(id), 0, 0);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = '#12172c'; x.fillRect(0, 0, 32, 32);
      dexSil[id] = c;
    }
    return dexSil[id];
  }
  function dexTextZeilen(ctx, text, x, y, maxZ, opt, maxZeilen) {
    var zeilen = AL.umbruch(text, maxZ);
    if (maxZeilen && zeilen.length > maxZeilen) {
      zeilen = zeilen.slice(0, maxZeilen);
      var letzte = zeilen[maxZeilen - 1];
      zeilen[maxZeilen - 1] = letzte.slice(0, Math.max(0, maxZ - 1)) + '…';
    }
    for (var i = 0; i < zeilen.length; i++) AL.text(ctx, zeilen[i], x, y + i * 9, opt || {});
    return y + zeilen.length * 9;
  }
  function dexBalken(ctx, x, y, w, h, anteil, farbe) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,12,30,0.65)'; AL._rundung(ctx, x, y, w, h, 3); ctx.fill();
    var bw = Math.max(1, Math.round((w - 2) * Math.max(0, Math.min(1, anteil))));
    ctx.fillStyle = farbe; AL._rundung(ctx, x + 1, y + 1, bw, h - 2, 2); ctx.fill();
    ctx.restore();
  }
  function dexTypen(ctx, dat, x, y, rechts) {
    var bx = x;
    if (rechts) {
      var ges = 0;
      for (var i = 0; i < dat.typ.length; i++) ges += AL.textBreite(AL.TYP_NAMEN[dat.typ[i]], 1) + 22;
      bx = x - ges + 8;
    }
    for (var k = 0; k < dat.typ.length; k++) {
      var tn = AL.TYP_NAMEN[dat.typ[k]];
      var bw = AL.textBreite(tn, 1) + 14;
      ctx.save();
      ctx.fillStyle = AL.TYP_FARBEN[dat.typ[k]] || '#9fb4cc';
      AL._rundung(ctx, bx, y, bw, 12, 3); ctx.fill();
      ctx.restore();
      AL.text(ctx, tn, bx + 7, y + 3, { farbe: '#141830', schatten: '#ffffff' });
      bx += bw + 4;
    }
  }
  function dexDaten(dat) {
    return {
      kategorie: dat.kategorie || (AL.TYP_NAMEN[dat.typ[0]] + '-' + (DEX_FORM_ART[dat.rezept.form] || 'Aura') + '-Auramon'),
      groesse: dat.groesseText || ((0.3 + (dat.stats.lp / 110) * 0.9).toFixed(1).replace('.', ',') + ' m'),
      gewicht: dat.gewichtText || ((1.2 + dat.stats.ver * 0.18).toFixed(1).replace('.', ',') + ' kg')
    };
  }

  async function dexMenue() {
    var S = AL.S;
    var zustand = { idx: AL.klemme(dexIdx, 0, 399), detail: false };

    function zeichnen(ctx) {
      AL.platte(ctx, 4, 4, 472, 262, {});
      var id = zustand.idx + 1;
      var dat = AL.WESEN[id - 1];
      var gesehen = !!S.dex.gesehen[id], gefangen = !!S.dex.gefangen[id];
      if (!zustand.detail) {
        // Kopfzeile
        AL.text(ctx, 'AURADEX', 14, 10, { farbe: '#ffd166', groesse: 2 });
        var seite = Math.floor(zustand.idx / 16) + 1;
        AL.text(ctx, 'Seite ' + seite + '/25', 112, 14, { farbe: '#9fe8ff' });
        var ges = Math.min(400, Object.keys(S.dex.gesehen).length);
        var gef = Math.min(400, Object.keys(S.dex.gefangen).length);
        AL.text(ctx, 'gesehen ' + ges + '/400 · gefangen ' + gef + '/400', 466, 14, { farbe: '#dfe8f5', ausricht: 'rechts' });
        ctx.save(); ctx.fillStyle = 'rgba(127,214,232,0.25)'; ctx.fillRect(14, 25, 452, 1); ctx.restore();
        // Raster 4 × 4
        var basis = Math.floor(zustand.idx / 16) * 16;
        ctx.imageSmoothingEnabled = false;
        for (var i = 0; i < 16 && basis + i < 400; i++) {
          var eid = basis + i + 1;
          var ed = AL.WESEN[eid - 1];
          var eGesehen = !!S.dex.gesehen[eid], eGefangen = !!S.dex.gefangen[eid];
          var col = i % 4, row = Math.floor(i / 4);
          var cx = 12 + col * 114, cy = 30 + row * 48;
          var aktiv = basis + i === zustand.idx;
          if (aktiv) {
            ctx.save();
            ctx.fillStyle = 'rgba(127,214,232,0.16)'; AL._rundung(ctx, cx, cy, 110, 44, 4); ctx.fill();
            ctx.strokeStyle = 'rgba(127,214,232,0.8)'; ctx.lineWidth = 1; AL._rundung(ctx, cx, cy, 110, 44, 4); ctx.stroke();
            ctx.restore();
          }
          var bild = eGesehen ? AL.wesenKopf(eid) : dexSilhouette(eid);
          ctx.drawImage(bild, cx + 3, cy + 6, 32, 32);
          AL.text(ctx, 'Nr. ' + AL.mitNullen(eid, 3), cx + 37, cy + 5, { farbe: '#9fb4cc' });
          var name = eGesehen ? ed.name : '?????';
          if (name.length > 12) name = name.slice(0, 11) + '…';
          AL.text(ctx, name, cx + 37, cy + 16, { farbe: eGefangen ? '#fff3c4' : eGesehen ? '#dfe8f5' : '#6f7f99' });
          AL.text(ctx, eGefangen ? '★ gefangen' : eGesehen ? '· gesehen' : '?', cx + 37, cy + 28, { farbe: eGefangen ? '#8ff5a8' : eGesehen ? '#ffe08a' : '#6f7f99' });
        }
        AL.text(ctx, 'Pfeiltasten: wählen · Enter: Eintrag · Esc: zurück', 240, 246, { farbe: '#9fb4cc', ausricht: 'mitte' });
        return;
      }
      // Detailansicht
      AL.text(ctx, 'AURADEX', 14, 10, { farbe: '#ffd166' });
      AL.text(ctx, 'Nr. ' + AL.mitNullen(id, 3), 64, 10, { farbe: '#9fb4cc' });
      AL.text(ctx, 'Esc: zurück', 466, 10, { farbe: '#9fb4cc', ausricht: 'rechts' });
      AL.text(ctx, gesehen ? dat.name : '???', 14, 22, { farbe: gesehen ? '#fff3c4' : '#6f7f99', groesse: 2 });
      if (gesehen) dexTypen(ctx, dat, 466, 26, true);
      // Bild links
      ctx.save();
      ctx.fillStyle = 'rgba(10,12,30,0.45)'; AL._rundung(ctx, 14, 44, 104, 104, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(160,220,240,0.35)'; ctx.lineWidth = 1; AL._rundung(ctx, 14, 44, 104, 104, 6); ctx.stroke();
      ctx.restore();
      ctx.imageSmoothingEnabled = false;
      if (gesehen) {
        ctx.drawImage(AL.wesenBild(id, 'ruhe', Math.floor(AL.zeit / 650) % 2), 18, 48, 96, 96);
      } else {
        ctx.drawImage(dexSilhouette(id), 18, 48, 96, 96);
      }
      if (gesehen) dexTypen(ctx, dat, 14, 154, false);
      AL.text(ctx, gefangen ? '★ Gefangen' : gesehen ? 'Nur gesehen' : 'Unbekannt', 14, 171, { farbe: gefangen ? '#8ff5a8' : gesehen ? '#ffe08a' : '#6f7f99' });
      ctx.save(); ctx.fillStyle = 'rgba(127,214,232,0.22)'; ctx.fillRect(14, 181, 452, 1); ctx.restore();

      if (!gefangen) {
        var x0 = 132, y0 = 46;
        if (!gesehen) {
          AL.text(ctx, 'Nr. ' + AL.mitNullen(id, 3), x0, y0, { farbe: '#9fb4cc' });
          AL.text(ctx, 'Noch nicht gesehen', x0, y0 + 14, { farbe: '#ffd166', groesse: 2 });
          dexTextZeilen(ctx, 'Dieses Auramon wurde noch nicht entdeckt. Erforsche Auraland weiter – vielleicht begegnest du ihm schon bald.', x0, y0 + 44, 46, { farbe: '#dfe8f5' });
        } else {
          AL.text(ctx, 'Noch nicht gefangen', x0, y0 + 4, { farbe: '#ffd166', groesse: 2 });
          dexTextZeilen(ctx, 'Fange dieses Auramon, um alle Auradex-Daten zu sehen: Art, Größe, Gewicht, Basiswerte, Entwicklung, Attacken, Fundort und Beschreibung.', x0, y0 + 30, 46, { farbe: '#dfe8f5' });
          dexTextZeilen(ctx, 'Typ: ' + dat.typ.map(function (t) { return AL.TYP_NAMEN[t]; }).join(' / '), x0, y0 + 72, 46, { farbe: '#9fe8ff' });
        }
        AL.text(ctx, 'Pfeiltasten: blättern · Esc: zurück', 240, 250, { farbe: '#9fb4cc', ausricht: 'mitte' });
        return;
      }

      // Vollständige Daten nach dem Fangen
      var zus = dexDaten(dat);
      var rx = 132, rw = 52;
      AL.text(ctx, 'Art: ' + zus.kategorie, rx, 44, { farbe: '#dfe8f5' });
      AL.text(ctx, 'Größe ' + zus.groesse + ' · Gewicht ' + zus.gewicht, rx, 55, { farbe: '#dfe8f5' });
      AL.text(ctx, 'Fangrate ' + dat.fangrate + ' · EP ' + dat.ep, rx, 66, { farbe: '#dfe8f5' });
      AL.text(ctx, 'Basiswerte', rx, 79, { farbe: '#ffd166' });
      var werte = [
        ['LP', dat.stats.lp, 110, '#8ff5a8'],
        ['Angriff', dat.stats.ang, 115, '#ffb38a'],
        ['Verteidigung', dat.stats.ver, 115, '#9fd8ff'],
        ['Initiative', dat.stats.ini, 115, '#ffe08a']
      ];
      for (var w = 0; w < 4; w++) {
        var wy = 90 + w * 10;
        AL.text(ctx, werte[w][0], rx, wy, { farbe: '#c8d4e8' });
        AL.text(ctx, String(werte[w][1]), 254, wy, { farbe: '#ffffff', ausricht: 'rechts' });
        dexBalken(ctx, 264, wy + 1, 150, 5, werte[w][1] / werte[w][2], werte[w][3]);
      }
      var entw = 'Keine';
      if (dat.entwicklung) entw = 'ab Lv ' + dat.entwicklung.stufe + ' zu ' + AL.WESEN[dat.entwicklung.zu - 1].name;
      AL.text(ctx, 'Entwicklung: ' + entw, rx, 134, { farbe: '#dfe8f5' });
      dexTextZeilen(ctx, 'Fundort: ' + dat.fundort, rx, 146, rw, { farbe: '#dfe8f5' }, 2);
      // Attacken links unten
      AL.text(ctx, 'Attacken (Lv):', 14, 187, { farbe: '#ffd166' });
      for (var a = 0; a < dat.lernt.length; a++) {
        var sp = a % 2, zeile = Math.floor(a / 2);
        var atx = 14 + sp * 108, aty = 199 + zeile * 9;
        AL.text(ctx, dat.lernt[a][0] + ' ' + dat.lernt[a][1], atx, aty, { farbe: '#dfe8f5' });
      }
      // Beschreibung rechts unten
      AL.text(ctx, 'Auradex-Text:', 246, 187, { farbe: '#ffd166' });
      dexTextZeilen(ctx, dat.dex, 246, 199, 36, { farbe: '#dfe8f5' }, 5);
      AL.text(ctx, 'Pfeiltasten: blättern · Esc: zurück', 240, 251, { farbe: '#9fb4cc', ausricht: 'mitte' });
    }

    AL.auraDexZeichnen = zeichnen;
    if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
    try {
      for (;;) {
        await AL.frame();
        if (!zustand.detail) {
          var r = AL.richtungNeu();
          var alt = zustand.idx;
          if (r === 'right') zustand.idx = Math.min(399, zustand.idx + 1);
          else if (r === 'left') zustand.idx = Math.max(0, zustand.idx - 1);
          else if (r === 'down') zustand.idx = Math.min(399, zustand.idx + 4);
          else if (r === 'up') zustand.idx = Math.max(0, zustand.idx - 4);
          if (AL.tippt('PageDown')) zustand.idx = Math.min(399, zustand.idx - (zustand.idx % 16) + 16);
          if (AL.tippt('PageUp')) zustand.idx = Math.max(0, zustand.idx - (zustand.idx % 16) - 16);
          if (zustand.idx !== alt && AL.AUDIO) AL.AUDIO.sfx('klick');
          if (AL.aktion()) { zustand.detail = true; if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen'); }
          else if (AL.zurueck() || AL.tippt('Tab', 'KeyM')) { if (AL.AUDIO) AL.AUDIO.sfx('abbrechen'); break; }
        } else {
          var rd = AL.richtungNeu();
          var ad = zustand.idx;
          if (rd === 'right') zustand.idx = Math.min(399, zustand.idx + 1);
          else if (rd === 'left') zustand.idx = Math.max(0, zustand.idx - 1);
          else if (rd === 'down') zustand.idx = Math.min(399, zustand.idx + 4);
          else if (rd === 'up') zustand.idx = Math.max(0, zustand.idx - 4);
          if (zustand.idx !== ad && AL.AUDIO) AL.AUDIO.sfx('klick');
          if (AL.zurueck() || AL.aktion() || AL.tippt('Tab', 'KeyM')) { zustand.detail = false; if (AL.AUDIO) AL.AUDIO.sfx('abbrechen'); }
        }
      }
    } finally {
      dexIdx = zustand.idx;
      AL.auraDexZeichnen = null;
    }
  }

  AL.auraDexOeffnen = dexMenue;

  /* ---------- Logbuch und Notizen ---------- */
  async function logMenue() {
    var S = AL.S;
    for (;;) {
      var texte = [
        { text: 'Notizen (' + S.notizen.length + ')', art: 'notizen' },
        { text: 'Erinnerungen an Lume: ' + AL.lumeAnzahl() + '/3', art: 'lume' },
        { text: 'Gesprächslogbuch (' + S.log.length + ' Einträge)', art: 'log' },
        { text: 'Zurück', art: 'zu' }
      ];
      var wahl = await AL.auswahl(texte, { titel: 'Logbuch', x: 130, y: 70, w: 220, abbruch: true });
      if (wahl < 0 || texte[wahl].art === 'zu') return;
      if (texte[wahl].art === 'notizen') {
        if (!S.notizen.length) { await AL.erzaehlen('Noch keine Notizen. Unterwegs notiert der Held, was wichtig ist.'); continue; }
        var nw = await AL.auswahl(S.notizen.slice(-12).reverse(), { titel: 'Notizen (neueste zuerst)', x: 40, y: 40, w: 400, abbruch: true });
        void nw;
      } else if (texte[wahl].art === 'lume') {
        await AL.erzaehlen('Erinnerungen an Lume: ' + AL.lumeAnzahl() + ' von 3. Drei Menschen, die Lume gekannt haben, können von ihm erzählen: eine alte Leuchtturmwärterin in Möwenhafen, ein reisender Chronist in Glutstatt und eine Steinmetzwitwe in Steinfurt.');
      } else if (texte[wahl].art === 'log') {
        var letzte = S.log.slice(-10).reverse().map(function (e) {
          var wer = e.wer ? e.wer + ': ' : '';
          var t = wer + e.text;
          return t.length > 46 ? t.slice(0, 45) + '…' : t;
        });
        letzte.push('Zurück');
        var lw = await AL.auswahl(letzte, { titel: 'Letzte Einträge (neueste zuerst)', x: 30, y: 36, w: 420, abbruch: true });
        if (lw >= 0 && lw < letzte.length - 1) {
          var orig = S.log.slice(-10).reverse()[lw];
          await AL.sag(null, (orig.wer ? orig.wer + ': ' : '') + orig.text);
        }
      }
    }
  }

  /* ---------- Optionen ---------- */
  AL.optionenMenue = async function () {
    var O = AL.OPT;
    for (;;) {
      var schw = { gemuetlich: 'Gemütlich', normal: 'Normal', fordernd: 'Fordernd' }[O.schwierigkeit];
      var tempo = { langsam: 'Langsam', mittel: 'Mittel', schnell: 'Schnell' }[O.textTempo];
      var texte = [
        { text: 'Schwierigkeit: ' + schw, art: 'schw' },
        { text: 'Effekte (Partikel, Tageszeit): ' + (O.effekte !== false ? 'An' : 'Aus'), art: 'effekt' },
        { text: 'Texttempo: ' + tempo, art: 'tempo' },
        { text: 'Musik: ' + (O.musik !== false ? 'An' : 'Aus'), art: 'musik' },
        { text: 'Lautstärke: ' + O.lautstaerke + ' %', art: 'laut' },
        { text: 'Lokaler Koop (2 Spieler): ' + (O.koop ? 'An' : 'Aus'), art: 'koop' },
        { text: 'Zurück', art: 'zu' }
      ];
      var wahl = await AL.auswahl(texte, { titel: 'Optionen', x: 60, y: 24, w: 360, abbruch: true });
      if (wahl < 0 || texte[wahl].art === 'zu') break;
      var art = texte[wahl].art;
      if (art === 'schw') {
        var liste = ['gemuetlich', 'normal', 'fordernd'];
        O.schwierigkeit = liste[(liste.indexOf(O.schwierigkeit) + 1) % 3];
        AL.toast('Schwierigkeit: ' + { gemuetlich: 'Gemütlich (Gegner 25 % schwächer, mehr EP)', normal: 'Normal', fordernd: 'Fordernd (klügere Gegner)' }[O.schwierigkeit], '#ffd166');
      } else if (art === 'koop') {
        if (AL.NET && AL.NET.istHostAktiv && AL.NET.istHostAktiv()) {
          AL.toast('Im Online-Raum bleibt Spieler 2 aktiv. Beende zuerst den Raum.', '#ffd166');
        } else {
          O.koop = !O.koop;
          if (AL.S) AL.S.koop = !!O.koop;
          if (AL.spieler2Aktualisieren) AL.spieler2Aktualisieren();
          AL.toast(O.koop ? 'Lokaler Koop an: Spieler 2 mit Pfeiltasten + Enter, Spieler 1 mit WASD + E.' : 'Lokaler Koop aus.', '#9fe8ff');
        }
      }
      else if (art === 'effekt') O.effekte = O.effekte === false;
      else if (art === 'tempo') { var tl = ['langsam', 'mittel', 'schnell']; O.textTempo = tl[(tl.indexOf(O.textTempo) + 1) % 3]; }
      else if (art === 'musik') { O.musik = O.musik === false; }
      else if (art === 'laut') {
        var lw = ['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100'].map(function (n) { return n + ' %'; });
        lw.push('Zurück');
        var li = await AL.auswahl(lw, { titel: 'Lautstärke', x: 160, y: 60, w: 160, abbruch: true });
        if (li >= 0 && li < 11) O.lautstaerke = li * 10;
      }
      AL.optionenSpeichern();
      if (AL.AUDIO && art === 'laut') AL.AUDIO.sfx('klick');
    }
    AL.optionenSpeichern();
  };

  /* ---------- Basar (Händler) ---------- */
  AL.ladenOeffnen = async function () {
    var S = AL.S;
    var namen = Object.keys(AL.GEGENSTAENDE);
    var begruessung = false;
    for (;;) {
      var texte = namen.map(function (n) {
        return n + '  –  ' + AL.GEGENSTAENDE[n].preis + ' Münzen   (' + AL.GEGENSTAENDE[n].text + ')';
      });
      texte.push('Fertig');
      var wahl = await AL.auswahl(texte, {
        titel: 'Basar · Dein Geld: ' + S.geld + ' Aura-Münzen', x: 34, y: 56, w: 412, abbruch: true,
        hinweis: 'Enter: kaufen · Esc: fertig'
      });
      if (wahl < 0 || wahl === namen.length) break;
      var name = namen[wahl];
      var preis = AL.GEGENSTAENDE[name].preis;
      if (S.geld < preis) {
        await AL.sag('haendler', 'Das sind ' + preis + ' Münzen, und du hast nur ' + S.geld + '. Spar noch ein bisschen, ja?');
        continue;
      }
      S.geld -= preis;
      AL.gibGegenstand(name, 1);
      if (AL.AUDIO) AL.AUDIO.sfx('item');
      AL.toast(name + ' gekauft. Noch ' + S.geld + ' Münzen.', '#ffd166');
      begruessung = true;
    }
    void begruessung;
    AL.autoSpeichern();
  };

  /* ---------- Hilfe ---------- */
  function hilfeZielText() {
    var S = AL.S, f = S.flags || {};
    if (f.finale_besiegt) return 'Du hast Veyr besiegt und die Kristalle entzündet. Auraland leuchtet wieder! Jetzt warten die Nebenkampagne „Der Klang der vier Tafeln“ auf dem Kristallmarkt, Revanchekämpfe, drei Mika-Duelle, die 400 Auramon und viele Geheimnisse.';
    if (f.k8_boss_besiegt) return 'Alle acht Orden sind beisammen. Geh in Himmelsstadt zum Himmelsturm und stelle dich oben Veyr.';
    if (S.kapitel <= 0) {
      if (!f.starter_gewaehlt) return 'Sprich in Lindenfurt auf dem Dorfplatz mit Professor Quirin. Dein Riolu ist von Anfang an an deiner Seite. Bei Quirin wählst du zusätzlich einen Startpartner: Glumanda (Feuer), Froxy (Wasser) oder Bauz (Pflanze).';
      if (!f.mika1_besiegt) return 'Mika wartet auf dem Dorfplatz in Lindenfurt auf einen ersten Kampf. Danach geht es nach Osten in den Blütenhain. Dort lockt die Arena in Sonnenwacht.';
      return 'Geh östlich von Lindenfurt in den Blütenhain. Der Weg nach Sonnenwacht ist von einem Kristalltor versperrt. Finde den Kristallschalter im hohen Gras nördlich des Weges, dann geh durch das Tor und fordere Arenaleiterin Flora heraus.';
    }
    var orte = { 1: 'Sonnenwacht', 2: 'Windau', 3: 'Möwenhafen', 4: 'Frostpass', 5: 'Glutstatt', 6: 'Steinfurt', 7: 'Dunkelstatt', 8: 'Himmelsstadt' };
    var ort = orte[S.kapitel] || 'die nächste Stadt';
    if (S.kapitel === 8) return 'Du bist in Himmelsstadt. Besiege Arenaleiter Aurel für den achten Orden. Danach öffnet sich der Himmelsturm, und Veyr wartet oben.';
    if (S.kapitel === 7) return 'In Dunkelstatt wartet Arenaleiterin Nyx auf dich. Wenn sie dich erst zu Mika schickt: Mika steht auch in Dunkelstatt. Gewinne den Kampf und hol dir den siebten Orden.';
    return 'Dein nächstes großes Ziel ist die Arena in ' + ort + '. Besiege die Arenaleitung dort und hol dir den nächsten Orden. Danach treibst du den Orden der Stille weiter.';
  }
  function hilfeTippText() {
    var S = AL.S;
    var tipps = {
      0: 'Fangen: Schwäche ein wildes Auramon zuerst. Wirf dann einen Fangkristall – je schwächer es ist, desto leichter klappt der Fang. In Kämpfen heilen Tränke, im Beutel findest du sie.',
      1: 'Blütenhain: Ein Kristallschalter öffnet das Tor nach Sonnenwacht. Er liegt nördlich im hohen Gras. Feuer ist stark gegen Pflanze, Wasser stark gegen Feuer und Fels, Pflanze stark gegen Wasser und Fels.',
      2: 'Windhügel: Windfelder tragen dich immer geradeaus, bis ein Hindernis kommt. Windspalten blasen dich nach oben oder unten. Schau vor dem Schritt, wo du landest.',
      3: 'Kristallküste: Zeitschalter öffnen Tore nur kurz. Tritt auf den Schalter und lauf ohne Pause weiter, solange das Tor offen ist.',
      4: 'Frostpfad: Hier kannst du Eisblöcke schieben. Ein Block lässt sich nur bewegen, wenn hinter ihm freier Platz ist. Überleg dir die Reihenfolge.',
      5: 'Glutkluft: Der Brückenschalter schaltet Lichtbrücken an und aus. Prüfe, welche Brücke du brauchst, bevor du trittst – sonst stehst du plötzlich im Leeren.',
      6: 'Steinbruch: Der Aura-Pfad ist nur in der Nähe eines Lichtkristalls begehbar. Bleib immer dicht am Licht, sonst trägt dich der Boden nicht.',
      7: 'Schattenkamm: Im Nebel siehst du nur einen kleinen Kreis. Der Brückenschalter liegt westlich; Lichtbrücken führen über die Abgründe.',
      8: 'Himmelsstufen: Hier kommt alles zusammen – Schalter, Zeit, Brücken und Aura. Achte auf jede Art von Platte und nimm dir für jeden Abschnitt Zeit.'
    };
    return tipps[S.kapitel] || tipps[0];
  }
  AL.hilfeMenue = async function () {
    for (;;) {
      var eintraege = ['Mein Ziel gerade', 'Tipp für diese Gegend', 'Kämpfe und Fangen', 'Auramon und Auradex', 'Grafik-Epochen & Kartenwachstum', 'Nebenkampagne & Klang der vier Tafeln', 'Soul-Link & Mitlauf-Partner', 'Multiplayer (2 Spieler)', 'Geheimnisse', 'Steuerung', 'Zurück'];
      var wahl = await AL.auswahl(eintraege, { titel: 'Hilfe – was nun?', x: 120, y: 26, w: 240, abbruch: true });
      if (wahl < 0 || wahl === eintraege.length - 1) return;
      if (wahl === 0) await AL.sag(null, hilfeZielText());
      else if (wahl === 1) await AL.sag(null, hilfeTippText());
      else if (wahl === 2) await AL.sag(null, 'Im Kampf wählst du mit den Pfeiltasten: Kampf für eine Attacke, Team zum Wechseln, Beutel für Tränke und Fangkristalle, Flucht für wilde Kämpfe. Jede Attacke hat einen Typ. Ein Typvorteil macht mehr Schaden, ein Nachteil weniger. Bei einer Niederlage verlierst du nur Münzen, keine Auramon.');
      else if (wahl === 3) await AL.sag(null, 'Dein Team fasst bis zu sechs Auramon. Weitere Auramon landen in der Truhe im Team-Menü. Im Auradex siehst du nach dem Fangen alle Daten: Größe, Gewicht, Werte, Entwicklung, Fundort, Attacken und Text. Jedes Auramon hat eine Heimat-Epoche und erscheint nur im Wildwuchs, wenn der aktuelle Grafikstil zu ihr passt.');
      else if (wahl === 4) await AL.sag(null, 'Der Grafikstil wechselt mit deinen Orden: Bis zum 1. Orden Gen 1–2 (Game-Boy-Color, bunte Pixel), bei 1–2 Orden Gen 4–5 (DS), bei 3 Orden Gen 6 (3DS-Glanz), bei 4–6 Orden Gen 7 (Sonnenlicht) und ab 7 Orden Gen 8 (HD-Kristall). Nach jedem Epochenwechsel wächst die Karte rechts und unten. Bisher unerreichbare Flächen, hohes Gras und neue Gegenstände kommen hinzu.');
      else if (wahl === 5) await AL.sag(null, 'Auf dem Kristallmarkt bei Lindenfurt beginnt die optionale Nebenkampagne „Der Klang der vier Tafeln“. Mara und Selma schicken dich in sechs neue Gebiete: Sternenwald, Spiegelsee, Vergessene Küste, Uhrental, Wolkenkloster und zurück zum Markt. Dort warten neue Trainer, drei Mika-Kämpfe und Revanchen gegen alle acht Arenaleiter.');
      else if (wahl === 6) await AL.sag(null, 'Soul-Link: Jedes neue Auramon bildet mit dem nächsten ein Seelenpaar. Fällt einer in Ohnmacht, fällt sein Partner ebenfalls. Jede Art darf nur einmal gefangen werden. Im Team-Menü siehst du die Paare mit ♥. Deinen Mitlauf-Partner wählst du im Team-Menü unter „Mitlauf-Partner“; Riolu läuft von Anfang an neben dir her.');
      else if (wahl === 7) await AL.sag(null, 'Lokaler Koop: Schalte ihn im Titelbildschirm oder in den Optionen an. Spieler 1 läuft mit W A S D und redet mit E (Rennen: Shift). Spieler 2 läuft mit den Pfeiltasten und redet mit Enter. Beide bewegen sich gleichzeitig, sammeln Gegenstände ein und sprechen mit Figuren. Im Kampf kann Spieler 2 einmal pro Kampf mit einer Partner-Aura helfen. Online-Multiplayer: Wähle im Titelbildschirm Online-Multiplayer, erstelle einen Raum und gib den 6-stelligen Code weiter. Dein Freund tritt mit dem Code bei und steuert Spieler 2 über das Internet.');
      else if (wahl === 8) await AL.sag(null, 'Es gibt vier alte Aura-Tafeln in der Welt und drei legendäre Wächter an geheimen Orten. Menschen in den Städten geben Hinweise. Sängerin Lyra in Sonnenwacht kennt das Lied der Kristalle: Ihre Strophen findest du in Windau, Möwenhafen und Frostpass.');
      else if (wahl === 9) await AL.sag(null, 'Laufen: Pfeiltasten oder W A S D. Rennen: Shift halten. Bestätigen und Reden: Enter, Leertaste, E oder Z. Zurück: Esc oder X. Pausenmenü: Tab oder M. Im Koop: Spieler 1 mit WASD + E, Spieler 2 mit Pfeiltasten + Enter. Im Pausenmenü findest du auch diese Hilfe.');
    }
  };

  /* ---------- Pausenmenü ---------- */
  AL.menueOeffnen = async function () {
    if (!AL.S || AL.dimAktiv) return;
    AL.dimAktiv = true;
    var neuLaden = false;
    try {
      for (;;) {
        var S = AL.S;
        var eintraege = ['Team', 'Beutel', 'Auradex', 'Logbuch', 'Hilfe', 'Speichern', 'Laden', 'Optionen', 'Steuerung'];
        if (AL.adminAktiv && AL.adminAktiv()) eintraege.push('Admin-Reise');
        eintraege.push('Zum Titel', 'Zurück');
        var wahl = await AL.auswahl(eintraege, {
          titel: AL.kapitelName(S.kapitel) + ' · ' + S.geld + ' Münzen · ' + AL.zeitText(S.spielzeit),
          x: 140, y: 26, w: 200, abbruch: true
        });
        if (wahl < 0) break;
        var tat = eintraege[wahl];
        if (tat === 'Zurück') break;
        if (tat === 'Team') await teamMenue();
        else if (tat === 'Beutel') await beutelMenue();
        else if (tat === 'Auradex') await dexMenue();
        else if (tat === 'Logbuch') await logMenue();
        else if (tat === 'Hilfe') await AL.hilfeMenue();
        else if (tat === 'Optionen') await AL.optionenMenue();
        else if (tat === 'Steuerung') {
          await AL.erzaehlen('Laufen: Pfeiltasten oder W A S D. Rennen: Shift halten. Bestätigen/Reden: Enter, Leertaste, E oder Z. Zurück: Esc oder X. Menü: Tab oder M. Die Taste F9 blendet für Tests einen Spielzeitmesser ein.');
        } else if (tat === 'Admin-Reise') {
          var adminErg = await AL.adminMenue();
          if (adminErg === 'ende') { AL.dimAktiv = false; AL.zurTitel(); return; }
          if (adminErg === 'reise') return;
        } else if (tat === 'Speichern') {
          if (AL.adminAktiv && AL.adminAktiv()) { await AL.erzaehlen('Im Admin-Zugang kann nicht gespeichert werden. Der Zugang gilt nur einmal und verändert keine normalen Spielstände.'); continue; }
          var slot = await AL.slotWaehlen('Auf welchen Platz speichern?', true);
          if (slot > 0) {
            S.autoSlot = slot;
            AL.letzterSlot = slot;
            if (AL.speichern(slot)) AL.toast('Auf Platz ' + slot + ' gespeichert.', '#8ff5a8');
            else AL.toast('Speichern nicht möglich (Browser-Speicher voll?).', '#ffb3a0');
          }
        } else if (tat === 'Laden') {
          if (AL.adminAktiv && AL.adminAktiv()) { await AL.erzaehlen('Im Admin-Zugang kann nicht geladen werden. Beende zuerst den Admin-Zugang.'); continue; }
          var lslot = await AL.slotWaehlen('Welchen Platz laden?', false);
          if (lslot > 0) {
            if (AL.laden(lslot)) {
              AL.teleportiere(AL.S.karte, AL.S.tx, AL.S.ty, AL.S.blick || 'down');
              AL.toast(AL.kapitelName(AL.S.kapitel) + ' geladen.', '#8ff5a8');
              neuLaden = true;
              break;
            } else await AL.erzaehlen('Dieser Platz ist leer oder beschädigt.');
          }
        } else if (tat === 'Zum Titel') {
          if (AL.adminAktiv && AL.adminAktiv()) {
            var jaA = await AL.auswahl(['Ja, Admin beenden', 'Nein'], { titel: 'Admin-Zugang beenden? Der Code ist danach verbraucht.', x: 66, y: 100, w: 348, abbruch: true });
            if (jaA === 0) { AL.adminBeenden(); AL.toast('Admin-Zugang beendet. Der Code ist verbraucht.', '#ffd166'); AL.dimAktiv = false; AL.zurTitel(); return; }
          } else {
            var ja = await AL.auswahl(['Ja, zum Titel (wird gespeichert)', 'Nein'], { titel: 'Zum Titelbildschirm?', x: 110, y: 100, w: 260, abbruch: true });
            if (ja === 0) { AL.dimAktiv = false; AL.zurTitel(); return; }
          }
        }
      }
    } finally {
      if (!neuLaden) AL.dimAktiv = false;
    }
    AL.autoSpeichern();
  };
})();
