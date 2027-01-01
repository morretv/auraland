/* Auraland – Rundenbasierter Kampf mit Animationen.
   Aufruf: AL.kampf(konfig) → Promise mit 'sieg' | 'niederlage' | 'flucht'.
   Den Bildschirm zeichnet AL.kampfZeichnen, die Eingabe verarbeitet AL.kampfEssen. */
(function () {
  'use strict';
  var AL = window.AL;

  AL.KAMPF = null;               // aktueller Kampfzustand (null = kein Kampf)
  AL.kampfAktiv = false;

  var HINTERGRUENDE = ['wiese', 'wald', 'klippe', 'meer', 'schnee', 'glut', 'fels', 'schatten', 'himmel'];
  var HINTERGRUND_AUS_BIOM = {
    wiese: 'wiese', wald: 'wald', klippe: 'klippe', meer: 'meer', schnee: 'schnee',
    glut: 'glut', fels: 'fels', schatten: 'schatten', himmel: 'himmel'
  };
  AL.battleHintergrund = function (biome) { return HINTERGRUND_AUS_BIOM[biome] || 'wiese'; };

  function wert(w, feld, schluessel) {
    var st = feld[schluessel] || 0;
    var mult = st >= 0 ? (2 + st) / 2 : 2 / (2 - st);
    if (schluessel === 'ini' && w.status === 'laehmung') mult *= 0.5;
    if (schluessel === 'ang' && w.status === 'brand') mult *= 0.6;
    return Math.max(1, Math.floor(w[schluessel] * mult));
  }

  // Schadensberechnung. art: 'spieler' oder 'gegner' (wer angreift)
  function schaden(angreifer, verteidiger, feldA, feldV, attacke, art) {
    var roh = Math.floor(((2 * angreifer.lv / 5 + 2) * attacke.staerke * wert(angreifer, feldA, 'ang') / wert(verteidiger, feldV, 'ver')) / 50) + 2;
    var eff = AL.typWirkung(attacke.typ, AL.WESEN[verteidiger.id - 1].typ);
    var stab = AL.WESEN[angreifer.id - 1].typ.indexOf(attacke.typ) >= 0 ? 1.2 : 1;
    var zuf = 0.85 + Math.random() * 0.15;
    var dmg = Math.floor(roh * eff * stab * zuf);
    if (art === 'gegner') {
      if (AL.OPT.schwierigkeit === 'gemuetlich') dmg = Math.floor(dmg * 0.75);
      else if (AL.OPT.schwierigkeit === 'fordernd') dmg = Math.floor(dmg * 1.08);
    }
    return { dmg: Math.max(1, dmg), eff: eff };
  }

  function leerFeld() { return { ang: 0, ver: 0, ini: 0 }; }

  function gegnerTeamAus(konfig) {
    var team = konfig.team;
    if (!team && konfig.wesen) team = [{ wesen: konfig.wesen, lv: konfig.lv || 5 }];
    if (!team) team = [];
    var out = [];
    for (var i = 0; i < team.length; i++) {
      var e = team[i];
      var id = e.wesen;
      if (id === 'mikaStarter') {
        var start = AL.S.mikaStarter || 2;
        id = AL.mikaStarterEntwicklung(start, e.lv);
      }
      var w = AL.erschaffeWesen(Number(id), e.lv || 5);
      AL.dexSehen(w.id);
      out.push(w);
    }
    return out;
  }

  var AURA_TEXT = { schlag: 'Schlag', kugel: 'Aurakugel', p2: 'Partner-Aura' };

  /* ---------- Hauptfunktion ---------- */
  AL.kampf = async function (konfig) {
    var S = AL.S;
    if (!S.team.length) return 'flucht';
    // erster lebender Partner wird aktiv
    var startIdx = 0;
    for (var i = 0; i < S.team.length; i++) if (S.team[i].lp > 0) { startIdx = i; break; }
    var art = konfig.art || 'wild';
    var hintergrund = konfig.hintergrund || 'wiese';
    if (HINTERGRUENDE.indexOf(hintergrund) < 0) hintergrund = 'wiese';
    var musik = konfig.musik || (art === 'arena' ? 'arena' : art === 'boss' ? 'boss' : 'kampf');
    var K = {
      aktiv: true, konfig: konfig, art: art, name: konfig.name || '', hintergrund: hintergrund,
      gegner: gegnerTeamAus(konfig), gi: 0, si: startIdx,
      feldIch: leerFeld(), feldEr: leerFeld(),
      fangbar: art === 'wild' && konfig.fangbar !== false,
      text: '', textBis: 0, menue: null,
      anim: null, zahlen: [], shake: 0, flashBis: 0,
      hpIch: 1, hpEr: 1, letzteZeit: AL.zeit,
      gegnerPotion: AL.OPT.schwierigkeit === 'fordernd' && art !== 'wild' ? (art === 'arena' || art === 'boss' ? 2 : 1) : 0,
      p2Hilfe: !!AL.OPT.koop,
      nachricht: ''
    };
    AL.KAMPF = K;
    AL.kampfAktiv = true;
    function aktIch() { return S.team[K.si]; }
    function aktEr() { return K.gegner[K.gi]; }
    function dat(w) { return AL.WESEN[w.id - 1]; }
    K.hpIch = aktIch().lp / aktIch().maxlp;
    K.hpEr = aktEr().lp / aktEr().maxlp;
    if (AL.AUDIO) { AL.AUDIO.spiele(musik); }
    var ergebnis = 'flucht';
    try {
      ergebnis = await rumpf();
    } catch (e) {
      if (e !== AL.ABBRUCH) console.error('Kampffehler:', e);
      ergebnis = 'flucht';
    }
    AL.kampfAktiv = false;
    AL.KAMPF = null;
    if (AL.AUDIO && AL.S) AL.AUDIO.spiele((AL.KARTEN[AL.S.karte] && AL.KARTEN[AL.S.karte].musik) || 'wiese');
    return ergebnis;

    /* ---------- Meldung im unteren Balken ---------- */
    async function meldung(text, ms) {
      K.nachricht = text;
      K.text = text;
      var ende = AL.zeit + (ms == null ? 950 : ms);
      var t0 = AL.zeit;
      while (AL.zeit < ende && AL.zeit - t0 < 5000) {
        await AL.frame();
        if (AL.aktion() || AL.zurueck()) {
          if (AL.zeit - t0 > 120) break;
        }
      }
      K.text = '';
      await AL.bilder(2);
    }
    // kurze Pause, die mit einer Taste übersprungen werden kann
    async function pause(ms, ueberspringbar) {
      var ende = AL.zeit + ms;
      while (AL.zeit < ende) {
        await AL.frame();
        if (ueberspringbar && (AL.aktion() || AL.zurueck())) break;
      }
    }
    function heileTeamFallsNoetig() {}

    /* ---------- Menü im unteren Balken ---------- */
    function bMenue(eintraege, opt) {
      opt = opt || {};
      return new Promise(function (res) {
        K.menue = { eintraege: eintraege, opt: opt, idx: opt.start || 0, res: res };
      });
    }

    /* ---------- Statusmeldungen ---------- */
    function statusSchaden(w, feld, seite) {
      if (w.lp <= 0) return;
      if (w.status === 'brand') {
        var d = Math.max(1, Math.floor(w.maxlp / 16));
        w.lp = Math.max(0, w.lp - d);
        K.zahlen.push({ wert: d, seite: seite, t0: AL.zeit, farbe: '#ff8a4c' });
      } else if (w.status === 'gift') {
        var g = Math.max(1, Math.floor(w.maxlp / 8));
        w.lp = Math.max(0, w.lp - g);
        K.zahlen.push({ wert: g, seite: seite, t0: AL.zeit, farbe: '#c07ae0' });
      }
      void feld;
    }
    async function nachwirkung() {
      var w = aktIch();
      if (w.lp > 0 && (w.status === 'brand' || w.status === 'gift')) {
        await meldung(AL.wesenName(w) + ' leidet unter ' + AL.STATUS_NAMEN[w.status] + '!', 750);
        statusSchaden(w, K.feldIch, 'ich');
        if (AL.AUDIO) AL.AUDIO.sfx('schwach');
        await pause(350);
        await seelenFolge(w, 'ich');
      }
      w = aktEr();
      if (w.lp > 0 && (w.status === 'brand' || w.status === 'gift')) {
        await meldung(AL.wesenName(w) + ' leidet unter ' + AL.STATUS_NAMEN[w.status] + '!', 750);
        statusSchaden(w, K.feldEr, 'er');
        if (AL.AUDIO) AL.AUDIO.sfx('schwach');
        await pause(350);
        await seelenFolge(w, 'er');
      }
    }
    // Soul-Link: Fällt ein Wesen in Ohnmacht, fällt sein Seelenpartner ebenfalls.
    async function seelenFolge(w, seite) {
      if (!w || w.lp > 0 || !AL.seelenPartnerFallen) return;
      var partner = AL.seelenPartnerFallen(w);
      if (!partner) return;
      await meldung('Seelenband! ' + AL.wesenName(partner) + ' fällt mit ' + AL.wesenName(w) + ' in Ohnmacht!', 1250);
      if (AL.AUDIO) AL.AUDIO.sfx('schwach');
      if (partner === aktIch()) K.hpIch = 0;
      if (partner === aktEr()) { K.hpEr = 0; partner.lp = 0; }
      void seite;
    }

    /* ---------- Angriff ausführen ---------- */
    async function pruefeStatusVorZug(w, seite) {
      if (w.status === 'schlaf') {
        if (w.schlafRunden > 0) w.schlafRunden--;
        if (w.schlafRunden <= 0) {
          w.status = null;
          await meldung(AL.wesenName(w) + ' wacht auf!', 800);
          return true;
        }
        await meldung(AL.wesenName(w) + ' schläft tief und fest …', 850);
        return false;
      }
      if (w.status === 'frost') {
        if (Math.random() < 0.2) {
          w.status = null;
          await meldung(AL.wesenName(w) + ' taut auf!', 800);
          return true;
        }
        if (Math.random() < 0.2) {
          await meldung(AL.wesenName(w) + ' ist eingefroren und kann nicht angreifen!', 900);
          return false;
        }
      }
      if (w.status === 'laehmung' && Math.random() < 0.25) {
        await meldung(AL.wesenName(w) + ' ist gelähmt und kann nicht angreifen!', 900);
        return false;
      }
      return true;
    }

    // Richtet Schaden an und spielt die Trefferanimation
    async function trefferEinstecken(zielSeite, schadenWert, eff, typ) {
      var ziel = zielSeite === 'ich' ? aktIch() : aktEr();
      ziel.lp = Math.max(0, ziel.lp - schadenWert);
      K.anim = { art: 'treffer', seite: zielSeite, typ: typ, t0: AL.zeit, dauer: 460 };
      K.shake = AL.zeit + 260;
      K.zahlen.push({ wert: schadenWert, seite: zielSeite, t0: AL.zeit, farbe: eff > 1.5 ? '#ffe066' : eff < 0.75 ? '#b8c4d8' : '#ffffff' });
      if (AL.AUDIO) AL.AUDIO.sfx('treffer');
      await pause(520);
      if (ziel.lp <= 0) await seelenFolge(ziel, zielSeite);
      if (ef1(eff)) { /* Platzhalter, damit die Struktur klar bleibt */ }
    }
    function ef1(x) { return x > 1.5; }

    async function fuehreAttackeAus(seite, name, opt) {
      opt = opt || {};
      var angreifer = seite === 'ich' ? aktIch() : aktEr();
      var ziel = seite === 'ich' ? aktEr() : aktIch();
      var zielSeite = seite === 'ich' ? 'er' : 'ich';
      if (angreifer.lp <= 0 || ziel.lp <= 0) return;
      if (!opt.aura && !(await pruefeStatusVorZug(angreifer, seite))) return;

      // Attackendaten holen (Aura-Angriffe des Helden haben eigene Werte)
      var atk, anzeigeName = name;
      if (opt.aura) {
        anzeigeName = AURA_TEXT[name] || name;
        atk = name === 'kugel'
          ? { typ: 'aura', staerke: 0, genau: 70, name: anzeigeName }
          : { typ: 'licht', staerke: 0, genau: 100, name: anzeigeName };
      } else {
        atk = AL.ATTACKEN[name];
        if (!atk) return;
        var eintrag = angreifer.attacken.find(function (a) { return a.name === name; });
        if (eintrag) eintrag.pp = Math.max(0, eintrag.pp - 1);
      }

      if (opt.aura && name === 'p2') await meldung('Spieler 2 hilft mit einer Partner-Aura!', 750);
      else await meldung((seite === 'ich' ? (opt.aura ? 'Der Held setzt ' : '') : '') + (seite === 'er' ? AL.wesenName(angreifer) + ' setzt ' : '') + anzeigeName + (opt.aura && seite === 'ich' ? ' ein!' : ' ein!'), 700);

      // Genauigkeit
      if (atk.genau && Math.random() * 100 >= atk.genau) {
        await meldung(anzeigeName + ' geht daneben!', 850);
        return;
      }

      // Angriffsanimation
      K.anim = { art: 'angriff', seite: seite, typ: atk.typ, t0: AL.zeit, dauer: 520 };
      if (AL.AUDIO) AL.AUDIO.sfx('klick');
      await pause(300, true);

      if (opt.aura) {
        // Heldenangriff: fester Schaden, keine Typentabelle
        var orden = AL.S.orden.filter(Boolean).length;
        var basis = name === 'kugel' ? 32 + 7 * orden : name === 'p2' ? 30 + 6 * orden : 22 + 5 * orden;
        var dmgA = Math.max(1, Math.floor(basis * (0.9 + Math.random() * 0.2)));
        K.anim = { art: 'aura', seite: seite, t0: AL.zeit, dauer: 520, name: name };
        await pause(260, true);
        await trefferEinstecken(zielSeite, dmgA, 1, name === 'kugel' ? 'aura' : 'licht');
        if (AL.AUDIO) AL.AUDIO.sfx('effektiv');
      } else if (atk.staerke > 0) {
        var erg = schaden(angreifer, ziel, seite === 'ich' ? K.feldIch : K.feldEr, seite === 'ich' ? K.feldEr : K.feldIch, atk, seite === 'ich' ? 'spieler' : 'gegner');
        if (AL.AUDIO && erg.eff > 1.5) AL.AUDIO.sfx('effektiv');
        else if (AL.AUDIO && erg.eff < 0.75) AL.AUDIO.sfx('schwach');
        await trefferEinstecken(zielSeite, erg.dmg, erg.eff, atk.typ);
        var wt = AL.wirkungText(erg.eff);
        if (wt) await meldung(wt, 750);
      }

      // Zusatzeffekte
      if (atk.effekt && ziel.lp > 0) {
        var ef = atk.effekt;
        var zielW = ef.ziel === 'selbst' ? angreifer : ziel;
        var zielFeld = ef.ziel === 'selbst' ? (seite === 'ich' ? K.feldIch : K.feldEr) : (seite === 'ich' ? K.feldEr : K.feldIch);
        if (Math.random() * 100 < (ef.chance == null ? 100 : ef.chance)) {
          if (ef.art === 'status') {
            var typen = AL.WESEN[zielW.id - 1].typ;
            var immun = (ef.status === 'brand' && typen.indexOf('feuer') >= 0) || (ef.status === 'frost' && typen.indexOf('frost') >= 0) || (ef.status === 'gift' && typen.indexOf('fels') >= 0);
            if (!zielW.status && !immun) {
              zielW.status = ef.status;
              if (ef.status === 'schlaf') zielW.schlafRunden = 1 + Math.floor(Math.random() * 3);
              await meldung(AL.wesenName(zielW) + ' erleidet ' + AL.STATUS_NAMEN[ef.status] + '!', 850);
              if (AL.AUDIO) AL.AUDIO.sfx('schwach');
            }
          } else if (ef.art === 'wert') {
            var alt = zielFeld[ef.wert] || 0;
            zielFeld[ef.wert] = AL.klemme(alt + ef.stufe, -3, 3);
            if (zielFeld[ef.wert] !== alt) {
              var wname = ef.wert === 'ang' ? 'Angriff' : ef.wert === 'ver' ? 'Verteidigung' : 'Initiative';
              var richtung = ef.stufe > 0 ? 'steigt!' : 'sinkt!';
              await meldung((ef.ziel === 'selbst' ? 'Der ' : 'Die ') + wname + ' von ' + AL.wesenName(zielW) + ' ' + richtung, 800);
            }
          } else if (ef.art === 'heilung') {
            var hv = Math.floor(zielW.maxlp * (ef.anteil || 0.5));
            var vorher = zielW.lp;
            zielW.lp = Math.min(zielW.maxlp, zielW.lp + hv);
            K.zahlen.push({ wert: '+' + (zielW.lp - vorher), seite: ef.ziel === 'selbst' ? seite : zielSeite, t0: AL.zeit, farbe: '#8ff5a8' });
            await meldung(AL.wesenName(zielW) + ' erholt sich!', 800);
          }
        }
      }
    }

    /* ---------- Gegner-KI ---------- */
    function kiAktion() {
      var er = aktEr(), ich = aktIch();
      var stufe = AL.OPT.schwierigkeit;
      var schlau = stufe === 'fordernd' ? 0.95 : stufe === 'gemuetlich' ? 0.35 : 0.72;
      // kluge Items in der fordernden Stufe
      if (K.gegnerPotion > 0 && er.lp > 0 && er.lp < er.maxlp * 0.35 && Math.random() < 0.7) {
        return { art: 'item', name: 'Guter Trank' };
      }
      // kluger Wechsel in der fordernden Stufe
      if (stufe === 'fordernd' && K.art !== 'wild' && K.gegner.length > 1 && Math.random() < 0.3) {
        var bester = -1, bestWert = -1;
        for (var i = 0; i < K.gegner.length; i++) {
          if (i === K.gi || K.gegner[i].lp <= 0) continue;
          var bedrohung = 0;
          for (var j = 0; j < ich.attacken.length; j++) {
            var a2 = AL.ATTACKEN[ich.attacken[j].name];
            if (a2 && a2.staerke > 0) bedrohung += a2.staerke * AL.typWirkung(a2.typ, AL.WESEN[K.gegner[i].id - 1].typ);
          }
          if (bedrohung > bestWert) { bestWert = bedrohung; bester = i; }
        }
        if (bester >= 0 && Math.random() < 0.5) return { art: 'wechsel', index: bester };
      }
      // beste Attacke suchen
      var beste = null, bestePunkt = -1;
      var optionen = [];
      for (var m = 0; m < er.attacken.length; m++) {
        var a = AL.ATTACKEN[er.attacken[m].name];
        if (!a || er.attacken[m].pp <= 0) continue;
        var punkt;
        if (a.staerke > 0) {
          var eff = AL.typWirkung(a.typ, AL.WESEN[ich.id - 1].typ);
          punkt = a.staerke * eff * (a.genau ? a.genau / 100 : 1);
        } else {
          punkt = 14 + (ich.status ? -10 : 0);
        }
        optionen.push({ name: er.attacken[m].name, punkt: punkt });
      }
      if (!optionen.length) return { art: 'attacke', name: 'Verzweiflung' };
      if (Math.random() < schlau) {
        for (var k = 0; k < optionen.length; k++) if (optionen[k].punkt > bestePunkt) { bestePunkt = optionen[k].punkt; beste = optionen[k].name; }
        return { art: 'attacke', name: beste };
      }
      return { art: 'attacke', name: AL.wahl(optionen).name };
    }

    /* ---------- Erfahrung, Level, Lernen, Entwicklung ---------- */
    async function lerneAttacke(w, name, interaktiv) {
      var atk = AL.ATTACKEN[name];
      if (!atk) return;
      if (w.attacken.some(function (a) { return a.name === name; })) return;
      if (w.attacken.length < 4) {
        w.attacken.push({ name: name, pp: atk.kpp, max: atk.kpp });
        if (interaktiv) await meldung(AL.wesenName(w) + ' lernt ' + name + '!', 1000);
        return;
      }
      if (!interaktiv) return;
      await meldung(AL.wesenName(w) + ' möchte ' + name + ' lernen!', 900);
      var texte = w.attacken.map(function (a) { return a.name + ' (' + a.pp + '/' + a.max + ')'; });
      texte.push('Nicht lernen');
      var wahl = await bMenue(texte, { titel: 'Welche Attacke vergessen?', spalten: 1, abbruch: false, liste: true });
      if (wahl >= 0 && wahl < w.attacken.length) {
        var alt = w.attacken[wahl].name;
        w.attacken[wahl] = { name: name, pp: atk.kpp, max: atk.kpp };
        await meldung(AL.wesenName(w) + ' vergisst ' + alt + ' und lernt ' + name + '!', 1000);
      }
    }
    async function pruefeEntwicklung(w) {
      var liste = [w];
      var daten = dat(w);
      if (!daten.entwicklung || w.lv < daten.entwicklung.stufe) return;
      var altName = daten.name, neuId = daten.entwicklung.zu;
      w.id = neuId;
      AL.werteNeu(w);
      AL.dexSehen(neuId); AL.dexFangen(neuId);
      if (AL.AUDIO) AL.AUDIO.sfx('levelup');
      K.flashBis = AL.zeit + 600;
      await meldung('Was? ' + altName + ' entwickelt sich zu ' + AL.WESEN[neuId - 1].name + '!', 1400);
      await pause(500, true);
      // Weitere Entwicklung nicht nötig (Ketten haben zwei Stufen)
      // Attacken, die das neue Wesen auf diesem Level kann, werden nicht doppelt geprüft
    }
    async function epGeben(w, menge, aktiv) {
      if (w.lv >= 60) return;
      w.ep += menge;
      if (aktiv) await meldung(AL.wesenName(w) + ' erhält ' + menge + ' EP.', 700);
      while (w.lv < 60 && w.ep >= AL.epBenoetigt(w.lv)) {
        w.ep -= AL.epBenoetigt(w.lv);
        w.lv++;
        AL.werteNeu(w);
        if (AL.AUDIO) AL.AUDIO.sfx('levelup');
        if (aktiv) {
          await meldung(AL.wesenName(w) + ' erreicht Level ' + w.lv + '!', 1000);
          var daten = dat(w);
          for (var i = 0; i < daten.lernt.length; i++) {
            if (daten.lernt[i][0] === w.lv) await lerneAttacke(w, daten.lernt[i][1], true);
          }
          await pruefeEntwicklung(w);
          if (w.lp > 0) K.hpIch = w.lp / w.maxlp;
        } else {
          var d2 = dat(w);
          for (var j = 0; j < d2.lernt.length; j++) if (d2.lernt[j][0] === w.lv) await lerneAttacke(w, d2.lernt[j][1], false);
          await pruefeEntwicklung(w);
        }
      }
    }
    async function epVerteilen(besiegter) {
      var artWert = K.art === 'wild' ? 'wild' : 'trainer';
      var ep = AL.epGewinn(besiegter, artWert);
      for (var i = 0; i < AL.S.team.length; i++) {
        var w = AL.S.team[i];
        if (w.lp <= 0) continue;
        await epGeben(w, i === K.si ? ep : Math.max(1, Math.floor(ep * 0.5)), i === K.si);
      }
    }

    /* ---------- Fangen ---------- */
    async function versucheFangen() {
      var er = aktEr();
      AL.S.beutel.Fangkristall = Math.max(0, (AL.S.beutel.Fangkristall || 0) - 1);
      K.fang = { t0: AL.zeit, phase: 'wurf' };
      if (AL.AUDIO) AL.AUDIO.sfx('fangen');
      await pause(700);
      var fangrate = AL.WESEN[er.id - 1].fangrate || 0;
      if (fangrate <= 0) {
        K.fang = null;
        await meldung('Dieses Auramon lässt sich nicht fangen!', 1000);
        return false;
      }
      K.fang.phase = 'wackeln';
      var bonus = er.status === 'schlaf' || er.status === 'frost' ? 2 : er.status ? 1.5 : 1;
      var p = ((3 * er.maxlp - 2 * er.lp) / (3 * er.maxlp)) * (fangrate / 255) * bonus;
      p = Math.min(0.95, Math.max(0.03, p));
      var erfolg = Math.random() < p;
      var wackler = erfolg ? 3 : Math.floor(Math.random() * 3);
      for (var s = 0; s < 3; s++) {
        await pause(450);
        if (s < wackler) { if (AL.AUDIO) AL.AUDIO.sfx('fangen'); await meldung('Der Kristall wackelt …', 450); }
        else if (!erfolg && s === wackler) {
          break;
        }
      }
      if (erfolg) {
        er.status = null;
        var ziel = AL.gibWesen(er);
        AL.dexFangen(er.id);
        if (AL.AUDIO) AL.AUDIO.sfx('fangenOk');
        await meldung('Geschafft! ' + AL.wesenName(er) + ' wurde gefangen!', 1200);
        await meldung(ziel.ort === 'team' ? AL.wesenName(er) + ' ist jetzt in deinem Team.' : 'Dein Team ist voll. ' + AL.wesenName(er) + ' wartet in der Truhe.', 1100);
        K.fang = null;
        K.gegner.splice(K.gi, 1);
        if (K.gegner.length === 0 || K.gi >= K.gegner.length) K.gi = Math.max(0, K.gegner.length - 1);
        return 'gefangen';
      }
      if (AL.AUDIO) AL.AUDIO.sfx('fangenNein');
      K.fang = null;
      await meldung('Mist! ' + AL.wesenName(er) + ' ist ausgebrochen!', 950);
      return false;
    }

    /* ---------- Wechsel ---------- */
    async function wechsleEigenen(index) {
      var alt = aktIch();
      K.si = index;
      K.feldIch = leerFeld();
      var neu = aktIch();
      K.hpIch = neu.lp / neu.maxlp;
      if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
      await meldung('Komm zurück, ' + AL.wesenName(alt) + '! Los, ' + AL.wesenName(neu) + '!', 1000);
      K.anim = { art: 'einwechseln', seite: 'ich', t0: AL.zeit, dauer: 350 };
      await pause(350);
    }
    async function wechsleGegner(index) {
      K.gi = index;
      K.feldEr = leerFeld();
      var neu = aktEr();
      K.hpEr = neu.lp / neu.maxlp;
      await meldung(K.name ? K.name + ' schickt ' + AL.wesenName(neu) + ' in den Kampf!' : 'Ein wildes ' + AL.wesenName(neu) + ' erscheint!', 1000);
      K.anim = { art: 'einwechseln', seite: 'er', t0: AL.zeit, dauer: 350 };
      await pause(350);
    }

    // Auswahl eines lebenden Partners (für erzwungenen Wechsel)
    async function partnerWaehlen(erzwungen) {
      for (;;) {
        var texte = [];
        for (var i = 0; i < AL.S.team.length; i++) {
          var w = AL.S.team[i];
          texte.push({ text: AL.wesenName(w) + ' Lv' + w.lv + '  ' + w.lp + '/' + w.maxlp + (w.lp <= 0 ? ' ✕' : i === K.si ? ' •' : ''), wert: i });
        }
        if (!erzwungen) texte.push({ text: 'Zurück', wert: -2 });
        var wahl = await bMenue(texte, { titel: erzwungen ? 'Wer soll als Nächstes kämpfen?' : 'Team', spalten: 1, abbruch: !erzwungen, liste: true });
        if (wahl < 0 || texte[wahl].wert === -2) {
          if (erzwungen) continue;
          return -1;
        }
        var idx = texte[wahl].wert;
        if (idx === K.si) { await meldung(AL.wesenName(AL.S.team[idx]) + ' kämpft schon!', 650); continue; }
        if (AL.S.team[idx].lp <= 0) { await meldung(AL.wesenName(AL.S.team[idx]) + ' ist erschöpft!', 650); continue; }
        return idx;
      }
    }

    // Beutel im Kampf
    async function beutelWaehlen() {
      var namen = ['Fangkristall', 'Heiltrank', 'Guter Trank', 'Belebung', 'Statuskraut'];
      for (;;) {
        var texte = [];
        for (var i = 0; i < namen.length; i++) texte.push({ text: namen[i] + '  ×' + (AL.S.beutel[namen[i]] || 0), wert: namen[i] });
        texte.push({ text: 'Zurück', wert: null });
        var wahl = await bMenue(texte, { titel: 'Beutel', spalten: 1, abbruch: true, liste: true });
        if (wahl < 0 || texte[wahl].wert === null) return null;
        var name = texte[wahl].wert;
        if ((AL.S.beutel[name] || 0) <= 0) { await meldung('Davon hast du keins mehr.', 700); continue; }
        return name;
      }
    }

    /* ---------- Eine Aktion ausführen ---------- */
    async function aktionAusfuehren(seite, aktion) {
      var w = seite === 'ich' ? aktIch() : aktEr();
      if (!aktion) return;
      if (aktion.art === 'attacke') {
        if (w.lp <= 0) return;
        await fuehreAttackeAus(seite, aktion.name, aktion.aura ? { aura: true } : {});
        return;
      }
      if (aktion.art === 'item') {
        if (seite === 'gegner') {
          // Gegner trinkt einen Guten Trank (nur fordernde Stufe)
          K.gegnerPotion--;
          var hv = 120;
          var vorher = w.lp;
          w.lp = Math.min(w.maxlp, w.lp + hv);
          if (AL.AUDIO) AL.AUDIO.sfx('heilung');
          await meldung(K.name + ' benutzt einen Guten Trank! (' + (w.lp - vorher) + ' KP)', 950);
          K.hpEr = w.lp / w.maxlp;
        }
        return;
      }
      if (aktion.art === 'wechsel') {
        if (seite === 'gegner') { await wechsleGegner(aktion.index); return; }
        return;
      }
    }

    /* ---------- Spielerzug vorbereiten ---------- */
    async function spielerWahl() {
      for (;;) {
        var w = aktIch();
        if (w.lp <= 0) return null;
        var haupt = [
          { text: 'Kampf', art: 'unter', wert: 'kampf' },
          { text: 'Aura', art: 'unter', wert: 'aura' },
          { text: 'Team', art: 'unter', wert: 'team' },
          { text: 'Beutel', art: 'unter', wert: 'beutel' },
          { text: 'Flucht', art: 'unter', wert: 'flucht', gesperrt: K.art !== 'wild' }
        ];
        if (AL.OPT.koop) haupt.push({ text: K.p2Hilfe ? 'P2 hilft' : 'P2 (bereit)', art: 'unter', wert: 'p2' });
        var wahl = await bMenue(haupt, { titel: 'Was soll ' + AL.wesenName(w) + ' tun?', spalten: 2, abbruch: false, haupt: true });
        if (wahl < 0) continue;
        var artWahl = haupt[wahl].wert;
        if (artWahl === 'kampf') {
          var ak = [];
          for (var i = 0; i < w.attacken.length; i++) {
            var a = w.attacken[i];
            var atk = AL.ATTACKEN[a.name];
            ak.push({ text: a.name + '  ' + a.pp + '/' + a.max, farbe: AL.TYP_FARBEN[atk ? atk.typ : 'licht'], wert: { art: 'attacke', name: a.name }, tot: a.pp <= 0 });
          }
          if (!ak.some(function (e) { return !e.tot; })) {
            await meldung(AL.wesenName(w) + ' hat keine Kraft mehr und greift verzweifelt an!', 900);
            return { art: 'attacke', name: 'Verzweiflung' };
          }
          ak.push({ text: 'Zurück', wert: null });
          var wa = await bMenue(ak, { titel: 'Welche Attacke?', spalten: 2, abbruch: true, attacken: true });
          if (wa < 0 || ak[wa].wert === null) continue;
          if (ak[wa].tot) { await meldung('Diese Attacke hat keine Kraft mehr!', 700); continue; }
          return ak[wa].wert;
        }
        if (artWahl === 'aura') {
          var orden = AL.S.orden.filter(Boolean).length;
          var auraListe = [
            { text: 'Schlag  (Sicher, ' + (22 + 5 * orden) + ' Schaden)', wert: { art: 'attacke', name: 'schlag', aura: true } },
            { text: 'Aurakugel  (70 %, ' + (32 + 7 * orden) + ' Schaden)', wert: { art: 'attacke', name: 'kugel', aura: true } },
            { text: 'Zurück', wert: null }
          ];
          var wu = await bMenue(auraListe, { titel: 'Der Held greift mit Aura an!', spalten: 1, abbruch: true, liste: true });
          if (wu < 0 || auraListe[wu].wert === null) continue;
          return auraListe[wu].wert;
        }
        if (artWahl === 'team') {
          var idx = await partnerWaehlen(false);
          if (idx < 0) continue;
          return { art: 'wechsel', index: idx };
        }
        if (artWahl === 'beutel') {
          var name = await beutelWaehlen();
          if (!name) continue;
          if (name === 'Fangkristall') {
            if (!K.fangbar) {
              var schonGefangen = K.art === 'wild' && AL.S.soullink && AL.S.dex.gefangen[aktEr().id];
              await meldung(schonGefangen ? 'Soul-Link: Diese Art hast du schon gefangen!' : 'Fangkristalle wirken nur bei wilden Auramon!', 950);
              continue;
            }
            return { art: 'fangen' };
          }
          var g = AL.GEGENSTAENDE[name];
          if (name === 'Heiltrank' || name === 'Guter Trank') {
            if (w.lp >= w.maxlp) { await meldung('Die KP sind schon voll!', 700); continue; }
            AL.S.beutel[name]--;
            var alt = w.lp;
            w.lp = Math.min(w.maxlp, w.lp + g.heilung);
            K.hpIch = w.lp / w.maxlp;
            if (AL.AUDIO) AL.AUDIO.sfx('heilung');
            await meldung(AL.wesenName(w) + ' trinkt ' + name + ' und erhält ' + (w.lp - alt) + ' KP zurück!', 900);
            return { art: 'item' };
          }
          if (name === 'Belebung') {
            var ziel = -1;
            for (var b = 0; b < AL.S.team.length; b++) if (AL.S.team[b].lp <= 0) { ziel = b; break; }
            if (ziel < 0) { await meldung('Kein Auramon ist erschöpft.', 700); continue; }
            AL.S.beutel[name]--;
            AL.S.team[ziel].lp = Math.max(1, Math.floor(AL.S.team[ziel].maxlp / 2));
            AL.S.team[ziel].status = null;
            if (AL.AUDIO) AL.AUDIO.sfx('heilung');
            await meldung(AL.wesenName(AL.S.team[ziel]) + ' wird mit halber Kraft geweckt!', 900);
            if (ziel === K.si) K.hpIch = AL.S.team[ziel].lp / AL.S.team[ziel].maxlp;
            return { art: 'item' };
          }
          if (name === 'Statuskraut') {
            if (!w.status) { await meldung(AL.wesenName(w) + ' fühlt sich schon gut.', 700); continue; }
            AL.S.beutel[name]--;
            w.status = null;
            if (AL.AUDIO) AL.AUDIO.sfx('heilung');
            await meldung(AL.wesenName(w) + ' wird vom Statuskraut befreit!', 850);
            return { art: 'item' };
          }
          continue;
        }
        if (artWahl === 'p2') {
          if (!K.p2Hilfe) { await meldung('Spieler 2 hat in diesem Kampf schon geholfen!', 800); continue; }
          K.p2Hilfe = false;
          return { art: 'attacke', name: 'p2', aura: true };
        }
        if (artWahl === 'flucht') {
          if (K.art !== 'wild') { await meldung('Aus einem Trainer-Kampf kann man nicht fliehen!', 850); continue; }
          return { art: 'flucht' };
        }
      }
    }

    async function fluchtVersuchen() {
      var ich = aktIch(), er = aktEr();
      var chance = 0.55 + (wert(ich, K.feldIch, 'ini') - wert(er, K.feldEr, 'ini')) / 200;
      chance = AL.klemme(chance, 0.3, 0.95);
      if (Math.random() < chance) {
        await meldung('Du bist entkommen!', 900);
        return true;
      }
      await meldung('Die Flucht ist misslungen!', 850);
      return false;
    }

    /* ---------- Hauptablauf ---------- */
    async function rumpf() {
      var S = AL.S;
      // Auftakt
      if (K.art === 'wild') {
        await meldung('Ein wildes ' + AL.wesenName(aktEr()) + ' (Lv ' + aktEr().lv + ') erscheint!', 1100);
      } else {
        await meldung(K.name + ' will kämpfen!', 1000);
        await meldung(K.name + ' schickt ' + AL.wesenName(aktEr()) + ' in den Kampf!', 900);
      }
      await meldung('Los, ' + AL.wesenName(aktIch()) + '!', 800);

      for (;;) {
        // Ist der eigene aktive Partner kampfunfähig?
        if (aktIch().lp <= 0) {
          if (!AL.teamLeben()) return 'niederlage';
          await meldung(AL.wesenName(aktIch()) + ' ist erschöpft!', 850);
          var nidx = await partnerWaehlen(true);
          await wechsleEigenen(nidx);
        }
        if (aktEr().lp <= 0) {
          await gegnerBesiegt();
          if (K.gegner.length === 0 || !K.gegner.some(function (g) { return g.lp > 0; })) {
            await kampfGewonnen();
            return 'sieg';
          }
          var naechster = K.gegner.findIndex(function (g) { return g.lp > 0; });
          await wechsleGegner(naechster);
        }
        var meine = await spielerWahl();
        if (!meine) continue;
        if (meine.art === 'fangen') {
          var fangErg = await versucheFangen();
          if (fangErg === 'gefangen') return 'sieg';
          // Fehlschlag: Gegner ist am Zug
          var kiNachFang = kiAktion();
          await aktionAusfuehren('gegner', kiNachFang);
          await nachwirkung();
          continue;
        }
        if (meine.art === 'flucht') {
          if (await fluchtVersuchen()) return 'flucht';
          await aktionAusfuehren('gegner', kiAktion());
          await nachwirkung();
          continue;
        }
        var gegnerAktion = kiAktion();

        // Reihenfolge bestimmen
        var vorrang = function (a, w, feld) {
          if (!a) return 0;
          if (a.art === 'wechsel' || a.art === 'item' || a.art === 'flucht') return 6;
          if (a.aura) return 1;
          var atk = AL.ATTACKEN[a.name];
          var prio = atk ? (atk.prio || 0) : 0;
          return prio;
        };
        var pIch = vorrang(meine, aktIch(), K.feldIch);
        var pEr = vorrang(gegnerAktion, aktEr(), K.feldEr);
        var ichZuerst = pIch > pEr || (pIch === pEr && wert(aktIch(), K.feldIch, 'ini') >= wert(aktEr(), K.feldEr, 'ini'));

        async function spielerAktionAusfuehren() {
          if (meine.art === 'wechsel') { await wechsleEigenen(meine.index); return; }
          if (meine.art === 'attacke') { await fuehreAttackeAus('ich', meine.name, meine.aura ? { aura: true } : {}); return; }
          if (meine.art === 'item') { return; }
        }
        if (ichZuerst) {
          await spielerAktionAusfuehren();
          if (aktEr().lp > 0 && aktIch().lp > 0) await aktionAusfuehren('gegner', gegnerAktion);
        } else {
          await aktionAusfuehren('gegner', gegnerAktion);
          if (aktIch().lp > 0 && aktEr().lp > 0) await spielerAktionAusfuehren();
        }
        await nachwirkung();

        K.hpIch = aktIch().lp / aktIch().maxlp;
        K.hpEr = aktEr().lp / aktEr().maxlp;

        // Besiegte Wesen abhandeln
        if (aktEr().lp <= 0) {
          await gegnerBesiegt();
          if (K.gegner.every(function (g) { return g.lp <= 0; })) {
            await kampfGewonnen();
            return 'sieg';
          }
        }
        if (aktIch().lp <= 0) {
          if (!AL.teamLeben()) return 'niederlage';
          await meldung(AL.wesenName(aktIch()) + ' ist erschöpft!', 850);
          var nidx2 = await partnerWaehlen(true);
          await wechsleEigenen(nidx2);
        }
      }
    }

    async function gegnerBesiegt() {
      var er = aktEr();
      if (er.lp > 0) return;
      if (AL.AUDIO) AL.AUDIO.sfx('schwach');
      K.anim = { art: 'besiegt', seite: 'er', t0: AL.zeit, dauer: 600 };
      await meldung((K.art === 'wild' ? 'Das wilde ' : '') + AL.wesenName(er) + ' ist erschöpft!', 950);
      await epVerteilen(er);
    }

    async function kampfGewonnen() {
      if (AL.AUDIO) AL.AUDIO.sfx('levelup');
      await meldung('Du hast den Kampf gewonnen!', 950);
      if (K.art !== 'wild') {
        var geld = K.konfig.belohnung != null ? K.konfig.belohnung : AL.geldGewinn(aktEr(), K.art);
        AL.S.geld += geld;
        if (AL.AUDIO) AL.AUDIO.sfx('orden');
        await meldung('Du erhältst ' + geld + ' Aura-Münzen.', 950);
      }
      K.hpIch = aktIch().lp / aktIch().maxlp;
    }
  };

  /* ============================================================
     Zeichnen des Kampfbildschirms
     ============================================================ */
  AL.kampfEssen = function () {
    var K = AL.KAMPF;
    if (!K || !K.menue) return;
    var m = K.menue;
    var r = AL.richtungNeu();
    var sp = (m.opt.liste && m.eintraege.length > 4) ? 2 : (m.opt.spalten || 1);
    var alt = m.idx;
    if (r === 'down') m.idx = Math.min(m.eintraege.length - 1, m.idx + (m.opt.haupt ? 2 : sp));
    else if (r === 'up') m.idx = Math.max(0, m.idx - (m.opt.haupt ? 2 : sp));
    else if (r === 'right') m.idx = Math.min(m.eintraege.length - 1, m.idx + 1);
    else if (r === 'left') m.idx = Math.max(0, m.idx - 1);
    if (m.idx !== alt && AL.AUDIO) AL.AUDIO.sfx('klick');
    if (AL.aktion()) {
      var e = m.eintraege[m.idx];
      if (e && e.gesperrt) { if (AL.AUDIO) AL.AUDIO.sfx('fehler'); return; }
      if (AL.AUDIO) AL.AUDIO.sfx('bestaetigen');
      K.menue = null; m.res(m.idx);
      return;
    }
    if (AL.zurueck() && m.opt.abbruch !== false) {
      if (AL.AUDIO) AL.AUDIO.sfx('abbrechen');
      K.menue = null; m.res(-1);
    }
  };

  AL.kampfZeichnen = function (ctx) {
    var K = AL.KAMPF;
    if (!K) return;
    var jetzt = AL.zeit;
    var S = AL.S;
    var ich = S.team[K.si], er = K.gegner[K.gi];
    var dt = Math.min(64, jetzt - (K.letzteZeit || jetzt));
    K.letzteZeit = jetzt;
    // HP-Anzeigen weich nachführen
    var zielIch = ich.lp / ich.maxlp, zielEr = er ? er.lp / er.maxlp : 0;
    K.hpIch += (zielIch - K.hpIch) * Math.min(1, dt / 130);
    K.hpEr += (zielEr - K.hpEr) * Math.min(1, dt / 130);
    if (Math.abs(zielIch - K.hpIch) < 0.004) K.hpIch = zielIch;
    if (Math.abs(zielEr - K.hpEr) < 0.004) K.hpEr = zielEr;

    ctx.save();
    // Bildschirmwackeln
    if (K.shake > jetzt) {
      var st = (K.shake - jetzt) / 260;
      ctx.translate(Math.round((Math.random() * 2 - 1) * 4 * st), Math.round((Math.random() * 2 - 1) * 3 * st));
    }
    // Ab Gen 6 (3 Orden) wird der Kampf in einer echten 3D-Arena gezeigt.
    if (AL.gl3d && AL.gl3d.aktiv() && AL.stilAktuell && AL.stilAktuell() >= 2) {
      if (AL.gl3d.zeichneKampf(ctx, K)) { ctx.restore(); return; }
    }
    zeichneHintergrund(ctx, K.hintergrund, jetzt);

    // Animationsfortschritt
    var anim = K.anim;
    var ap = anim ? AL.klemme((jetzt - anim.t0) / anim.dauer, 0, 1) : 1;
    if (anim && ap >= 1) { K.anim = null; anim = null; }

    // Positionen
    var erX = 352, erY = 118, ichX = 122, ichY = 168;
    var erW = 92, ichW = 98;
    var ichZuck = 0, erZuck = 0, ichBlinke = false, erBlinke = false;
    if (anim) {
      if (anim.art === 'angriff' && anim.seite === 'ich') { ichZuck = Math.sin(ap * Math.PI) * 26; }
      if (anim.art === 'angriff' && anim.seite === 'er') { erZuck = -Math.sin(ap * Math.PI) * 22; }
      if (anim.art === 'treffer' && anim.seite === 'ich') { ichZuck = Math.sin(ap * 30) * 5 * (1 - ap); ichBlinke = ap < 0.55 && Math.floor(ap * 12) % 2 === 0; }
      if (anim.art === 'treffer' && anim.seite === 'er') { erZuck = Math.sin(ap * 30) * 5 * (1 - ap); erBlinke = ap < 0.55 && Math.floor(ap * 12) % 2 === 0; }
    }
    if (anim && anim.art === 'einwechseln') {
      if (anim.seite === 'ich') ichBlinke = true; else erBlinke = true;
    }

    // Plattformen
    zeichnePlattform(ctx, erX, erY + 22, 90, 16, K.hintergrund, 'er');
    zeichnePlattform(ctx, ichX, ichY + 24, 96, 18, K.hintergrund, 'ich');

    // Held klein am linken Rand (zeigt, wer die Aura einsetzt)
    if (AL.heldGeladen) {
      if (AL.AUDIO) { /* kein Klang hier */ }
      // Held im Kampfbildschirm dezent hinter dem eigenen Partner
      ctx.save();
      if (anim && anim.art === 'aura' && anim.seite === 'ich') {
        ctx.translate(Math.sin(ap * Math.PI) * 8, 0);
      }
      AL.heldZeichnen(ctx, 38, 186, { laeuft: false, blick: 1, zeit: jetzt, original: AL.OPT.heldOriginal !== false, groesse: 0.78 });
      ctx.restore();
    }

    // Eigener Partner (gespiegelt, damit er nach rechts schaut)
    var ichBild, erBild;
    var ichZustand = (anim && anim.art === 'angriff' && anim.seite === 'ich') ? 'angriff'
      : (anim && anim.art === 'treffer' && anim.seite === 'ich') ? 'treffer' : 'ruhe';
    var erZustand = (anim && anim.art === 'angriff' && anim.seite === 'er') ? 'angriff'
      : (anim && anim.art === 'treffer' && anim.seite === 'er') ? 'treffer' : 'ruhe';
    var atem = Math.floor(jetzt / 650) % 2;
    var einw = anim && anim.art === 'einwechseln';
    if (!(anim && anim.art === 'besiegt' && anim.seite === 'er')) {
      ctx.save();
      var einwY = einw && anim.seite === 'er' ? (1 - ap) * 30 : 0;
      erBild = AL.wesenBild(er.id, erZustand, erZustand === 'ruhe' ? atem : 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = erBlinke ? 0.45 : 1;
      ctx.translate(erX + erZuck, erY + erZuck - einwY + (erZustand === 'ruhe' ? (atem ? 1 : 0) : 0));
      ctx.drawImage(erBild, -erW / 2, -erW * 0.86, erW, erW);
      ctx.restore();
    } else {
      // Gegner sinkt langsam ab
      erBild = AL.wesenBild(er.id, 'treffer', 0);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - ap * 1.4);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(erBild, erX - erW / 2, erY + ap * 26, erW, erW);
      ctx.restore();
    }
    ctx.save();
    var einwY2 = einw && anim.seite === 'ich' ? (1 - ap) * 30 : 0;
    ichBild = AL.wesenBild(ich.id, ichZustand, ichZustand === 'ruhe' ? atem : 0);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = ichBlinke ? 0.45 : 1;
    ctx.translate(ichX + ichZuck, ichY + ichZuck - einwY2 + (ichZustand === 'ruhe' ? (atem ? 1 : 0) : 0));
    ctx.scale(-1, 1);
    ctx.drawImage(ichBild, -ichW / 2, -ichW * 0.86, ichW, ichW);
    ctx.restore();

    // Partikel der Attacke
    if (anim && (anim.art === 'angriff' || anim.art === 'aura')) {
      var zielX = anim.seite === 'ich' ? erX : ichX, zielY = anim.seite === 'ich' ? erY - 6 : ichY - 6;
      partikel(ctx, anim.typ, zielX, zielY, ap, jetzt);
    }

    // Fang-Kristall
    if (K.fang) {
      var fp = AL.klemme((jetzt - K.fang.t0) / 700, 0, 1);
      var kx, ky;
      if (K.fang.phase === 'wurf') {
        kx = AL.linear(70, erX, fp);
        ky = AL.linear(170, erY - 4, fp) - Math.sin(fp * Math.PI) * 60;
      } else {
        kx = erX; ky = erY + 2;
        var wackel = Math.floor((jetzt - K.fang.t0) / 450) % 2 === 0 ? 0.25 : -0.25;
        ctx.save(); ctx.translate(kx, ky); ctx.rotate(wackel); kristallForm(ctx, 0, 0, 1); ctx.restore();
      }
      if (K.fang.phase === 'wurf') { ctx.save(); ctx.translate(kx, ky); ctx.rotate(fp * 6); kristallForm(ctx, 0, 0, 1); ctx.restore(); }
    }

    ctx.restore();
  };

  /* ---------- Kampf-Text (wird nach dem Grafikstil gezeichnet,
     damit Namen, Werte und Befehle in jeder Epoche scharf bleiben) ---------- */
  AL.kampfHudZeichnen = function (ctx) {
    var K = AL.KAMPF;
    if (!K) return;
    var jetzt = AL.zeit;
    var S = AL.S;
    var ich = S.team[K.si], er = K.gegner[K.gi];
    var erX = 352, erY = 118, ichX = 122, ichY = 168;

    // Schadenszahlen
    K.zahlen = K.zahlen.filter(function (z) { return jetzt - z.t0 < 800; });
    for (var zi = 0; zi < K.zahlen.length; zi++) {
      var z = K.zahlen[zi];
      var zp = (jetzt - z.t0) / 800;
      var zx = z.seite === 'er' ? erX : ichX;
      var zy = (z.seite === 'er' ? erY - 46 : ichY - 46) - zp * 26;
      ctx.save();
      ctx.globalAlpha = 1 - zp * zp;
      AL.text(ctx, String(z.wert), zx, zy, { farbe: z.farbe, groesse: 2, ausricht: 'mitte', schatten: '#141220' });
      ctx.restore();
    }

    // Info-Boxen
    zeichneInfo(ctx, 10, 8, er, K.hpEr, false, K.art !== 'wild' ? K.name : null, null);
    var xpAnteil = ich.lv >= 60 ? 1 : ich.ep / AL.epBenoetigt(ich.lv);
    zeichneInfo(ctx, 256, 146, ich, K.hpIch, true, null, xpAnteil);

    // Statusanzeige (kleine Plakette)
    if (er.status) AL.text(ctx, AL.STATUS_NAMEN[er.status], 190, 14, { farbe: '#ffd166', schatten: '#141220' });
    if (ich.status) AL.text(ctx, AL.STATUS_NAMEN[ich.status], 436, 152, { farbe: '#ffd166', ausricht: 'rechts', schatten: '#141220' });

    // Befehlsleiste unten
    zeichneLeiste(ctx, K, ich, er);

    // Weißes Aufblitzen bei Entwicklung
    if (K.flashBis > jetzt) {
      ctx.save(); ctx.globalAlpha = 0.5 * (K.flashBis - jetzt) / 600; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, AL.B, AL.H); ctx.restore();
    }
  };

  // Für die Übersichtsseite: Kampfhintergrund einzeln zeichnen
  AL.kampfHintergrundVorschau = function (ctx, art, t) { zeichneHintergrund(ctx, art, t || 0); };

  function kristallForm(ctx, x, y, s) {
    ctx.fillStyle = '#141220';
    ctx.beginPath(); ctx.moveTo(x, y - 11 * s); ctx.lineTo(x + 8 * s, y); ctx.lineTo(x, y + 11 * s); ctx.lineTo(x - 8 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#39c8c0';
    ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 6 * s, y); ctx.lineTo(x, y + 9 * s); ctx.lineTo(x - 6 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b6fbf4';
    ctx.beginPath(); ctx.moveTo(x, y - 7 * s); ctx.lineTo(x + 2 * s, y - 1 * s); ctx.lineTo(x - 2 * s, y + 1 * s); ctx.lineTo(x - 3 * s, y - 2 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 4 * s, y, 8 * s, 2 * s);
  }

  /* ---------- Hintergründe mit drei Ebenen ---------- */
  function zeichneHintergrund(ctx, art, t) {
    var B = AL.B, HH = 190;
    var wolke = function (x, y, s, farbe) {
      ctx.fillStyle = farbe;
      ctx.beginPath(); ctx.ellipse(x, y, 22 * s, 9 * s, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 18 * s, y + 3 * s, 18 * s, 8 * s, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 18 * s, y + 4 * s, 16 * s, 7 * s, 0, 0, 6.3); ctx.fill();
    };
    var g;
    if (art === 'wiese') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#6fbdf0'); g.addColorStop(1, '#d8f3ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.arc(402, 38, 20, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; wolke((60 + t / 90) % 560 - 40, 44, 1, '#ffffff'); wolke((250 + t / 140) % 560 - 40, 64, 0.8, '#ffffff');
      ctx.fillStyle = '#8fc7d8'; ctx.beginPath(); ctx.moveTo(0, 128); ctx.quadraticCurveTo(110, 74, 230, 122); ctx.quadraticCurveTo(350, 80, 480, 126); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      ctx.fillStyle = '#73bd63'; ctx.beginPath(); ctx.moveTo(0, 142); ctx.quadraticCurveTo(140, 112, 300, 140); ctx.quadraticCurveTo(400, 120, 480, 138); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      ctx.fillStyle = '#5aa64b'; ctx.fillRect(0, 174, B, 16);
    } else if (art === 'wald') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#4d9c8a'); g.addColorStop(1, '#d4f0d0'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      for (var x = -20; x < B + 40; x += 46) {
        ctx.fillStyle = '#3d7f6a'; ctx.beginPath(); ctx.arc(x, 92, 34, 0, 6.3); ctx.fill(); ctx.fillRect(x - 5, 110, 10, 60);
      }
      for (var x2 = -10; x2 < B + 40; x2 += 62) {
        ctx.fillStyle = '#2e6a4f'; ctx.beginPath(); ctx.arc((x2 + 24) % 540, 118, 40, 0, 6.3); ctx.fill(); ctx.fillRect(x2 + 20, 138, 9, 52);
      }
      ctx.fillStyle = '#3f8a46'; ctx.fillRect(0, 154, B, 36);
      ctx.fillStyle = 'rgba(255,240,170,0.25)'; ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(430, 0); ctx.lineTo(390, HH); ctx.lineTo(260, HH); ctx.fill();
    } else if (art === 'klippe') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#7cc4f2'); g.addColorStop(1, '#e9f7ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; wolke((120 + t / 110) % 560 - 40, 48, 0.9, '#ffffff');
      ctx.fillStyle = '#4f9ad6'; ctx.fillRect(0, 118, B, 60);
      for (var w = 0; w < 8; w++) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect((w * 67 + t / 20) % 520 - 20, 126 + (w % 3) * 14, 22, 2); }
      ctx.fillStyle = '#a8a29a'; ctx.beginPath(); ctx.moveTo(0, 146); ctx.lineTo(120, 120); ctx.lineTo(250, 144); ctx.lineTo(360, 112); ctx.lineTo(480, 140); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      ctx.fillStyle = '#8cc06a'; ctx.fillRect(0, 172, B, 18);
    } else if (art === 'meer') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#ffb07a'); g.addColorStop(0.55, '#ffe6b0'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(240, 106, 26, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#3d8fc9'; ctx.fillRect(0, 112, B, 60);
      for (var w2 = 0; w2 < 10; w2++) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect((w2 * 53 + t / 25) % 520 - 20, 118 + (w2 % 4) * 10, 18, 2); }
      ctx.fillStyle = '#d9c98f'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(200, 138, 360, 150); ctx.quadraticCurveTo(430, 156, 480, 150); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
    } else if (art === 'schnee') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#9fc3e8'); g.addColorStop(1, '#eef6fd'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#c9d6e8'; ctx.beginPath(); ctx.moveTo(0, 140); ctx.lineTo(90, 64); ctx.lineTo(170, 128); ctx.lineTo(270, 48); ctx.lineTo(370, 128); ctx.lineTo(440, 84); ctx.lineTo(480, 132); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(90, 64); ctx.lineTo(120, 92); ctx.lineTo(90, 86); ctx.lineTo(66, 94); ctx.fill();
      ctx.beginPath(); ctx.moveTo(270, 48); ctx.lineTo(304, 80); ctx.lineTo(270, 74); ctx.lineTo(240, 82); ctx.fill();
      ctx.fillStyle = '#e8eef5'; ctx.fillRect(0, 160, B, 30);
      ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 26; s++) { var sx = (s * 97 + t / 12 * (1 + s % 3)) % 500 - 10, sy = (s * 61 + t / 9 * (1 + s % 2)) % 190; ctx.fillRect(sx, sy, 2, 2); }
    } else if (art === 'glut') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#3a1c2e'); g.addColorStop(1, '#b3472a'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#5b2e3a'; ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(110, 66); ctx.lineTo(210, 124); ctx.lineTo(340, 54); ctx.lineTo(480, 126); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      ctx.fillStyle = '#ff7a3c'; ctx.beginPath(); ctx.moveTo(340, 54); ctx.lineTo(352, 34); ctx.lineTo(364, 60); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,60,0.35)'; ctx.beginPath(); ctx.arc(346, 50, 26 + Math.sin(t / 200) * 4, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#4a2a2e'; ctx.fillRect(0, 156, B, 34);
      for (var e = 0; e < 10; e++) { ctx.fillStyle = 'rgba(255,150,60,' + (0.35 + 0.3 * Math.sin(t / 200 + e)) + ')'; ctx.fillRect(20 + e * 47, 160 + (e % 3) * 7, 20, 2); }
    } else if (art === 'fels') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#1f2436'); g.addColorStop(1, '#4a4f66'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      // Höhlendecke mit Stalaktiten
      ctx.fillStyle = '#2a2f44';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(B, 0); ctx.lineTo(B, 26);
      for (var st = B; st >= 0; st -= 40) { ctx.lineTo(st - 20, 26 + ((st / 40) % 2) * 26); ctx.lineTo(st - 40, 26); }
      ctx.fill();
      ctx.fillStyle = '#555b76'; ctx.beginPath(); ctx.moveTo(0, 140); ctx.lineTo(80, 96); ctx.lineTo(170, 140); ctx.lineTo(260, 90); ctx.lineTo(360, 142); ctx.lineTo(440, 108); ctx.lineTo(480, 140); ctx.lineTo(480, HH); ctx.lineTo(0, HH); ctx.fill();
      // weiche Lichtkreise
      ctx.fillStyle = 'rgba(255,220,140,0.10)'; ctx.beginPath(); ctx.arc(120, 60, 46, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,140,0.10)'; ctx.beginPath(); ctx.arc(390, 70, 40, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#6a6357'; ctx.fillRect(0, 164, B, 26);
    } else if (art === 'schatten') {
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#1d1838'); g.addColorStop(1, '#5a4a8a'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#f0e6b0'; ctx.beginPath(); ctx.arc(392, 42, 18, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#2a2248';
      for (var tb = -10; tb < B + 30; tb += 56) {
        ctx.fillRect(tb + 20, 108, 8, 66);
        ctx.beginPath(); ctx.moveTo(tb, 116); ctx.quadraticCurveTo(tb + 24, 70, tb + 48, 116); ctx.lineTo(tb + 38, 108); ctx.lineTo(tb + 24, 124); ctx.lineTo(tb + 10, 104); ctx.fill();
      }
      ctx.fillStyle = '#3a3260'; ctx.fillRect(0, 160, B, 30);
      for (var w3 = 0; w3 < 6; w3++) { ctx.fillStyle = 'rgba(180,150,240,' + (0.12 + 0.1 * Math.sin(t / 400 + w3)) + ')'; ctx.beginPath(); ctx.arc((w3 * 90 + t / 40) % 520 - 20, 150, 16, 0, 6.3); ctx.fill(); }
    } else { // himmel
      g = ctx.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#7fa8e8'); g.addColorStop(0.6, '#ffe2b0'); g.addColorStop(1, '#fff6de'); ctx.fillStyle = g; ctx.fillRect(0, 0, B, HH);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(240, 88, 34, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; wolke((90 + t / 120) % 560 - 40, 50, 1, '#ffffff'); wolke((360 + t / 160) % 560 - 40, 72, 1.1, '#ffffff');
      // schwebende Kristallsäulen
      for (var p = 0; p < 4; p++) {
        var px2 = 50 + p * 126, py2 = 116 - (p % 2) * 12 + Math.sin(t / 700 + p) * 3;
        ctx.fillStyle = '#b7a8d8'; ctx.fillRect(px2, py2, 14, 60);
        ctx.fillStyle = '#e8dcff'; ctx.fillRect(px2 + 2, py2, 4, 60);
        ctx.fillStyle = '#8f7fc0'; ctx.fillRect(px2 - 4, py2 + 56, 22, 6);
      }
      ctx.fillStyle = '#fff3d8'; ctx.beginPath(); ctx.ellipse(240, 176, 300, 22, 0, 0, 6.3); ctx.fill();
    }
  }

  function zeichnePlattform(ctx, x, y, rx, ry, art, seite) {
    ctx.save();
    var farbe = '#e9e2c8', rand = '#c9bf9c', schatten = 'rgba(20,16,40,0.25)';
    if (art === 'glut') { farbe = '#a86a4a'; rand = '#7a4630'; }
    else if (art === 'schnee' || art === 'himmel') { farbe = '#f6f8ff'; rand = '#cdd6e8'; }
    else if (art === 'fels') { farbe = '#8a8a92'; rand = '#5f5f6a'; }
    else if (art === 'schatten') { farbe = '#7f74a8'; rand = '#5a4f80'; }
    else if (art === 'meer') { farbe = '#d9c98f'; rand = '#b8a26a'; }
    else if (art === 'wald') { farbe = '#9fbf7a'; rand = '#7a9a58'; }
    ctx.fillStyle = schatten; ctx.beginPath(); ctx.ellipse(x, y + 5, rx + 4, ry + 3, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = rand; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.ellipse(x, y - 2, rx - 4, ry - 3, 0, 0, 6.3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y - 2, rx - 10, ry - 6, 0, Math.PI, Math.PI * 2); ctx.stroke();
    if (seite === 'er') { ctx.fillStyle = 'rgba(60,160,120,0.5)'; ctx.beginPath(); ctx.ellipse(x, y + 2, rx - 10, ry - 4, 0, 0.2, 2.9); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- Partikel je Element ---------- */
  function partikel(ctx, typ, x, y, p, zeit) {
    ctx.save();
    var farben;
    if (typ === 'feuer') farben = ['#ff7a3c', '#ffb347', '#ffe066'];
    else if (typ === 'wasser') farben = ['#5ab0ff', '#9fe0ff', '#ffffff'];
    else if (typ === 'pflanze') farben = ['#6fcf6a', '#3d9a4a', '#d6f5a0'];
    else if (typ === 'fels') farben = ['#c2a878', '#8f7a5a', '#e6d6b0'];
    else if (typ === 'elektro') farben = ['#ffe066', '#fff3a0', '#ffd83c'];
    else if (typ === 'frost') farben = ['#a8ecff', '#e6fbff', '#7fd0f5'];
    else if (typ === 'schatten') farben = ['#9a7ae0', '#5a3f9a', '#2a2048'];
    else if (typ === 'wind') farben = ['#e6fff4', '#b8f0d8', '#ffffff'];
    else if (typ === 'aura') farben = ['#7fd6e8', '#c8f6ff', '#ffd166'];
    else farben = ['#fff3a0', '#ffffff', '#ffd166'];
    var r = AL.rng(Math.floor(zeit / 40) + 7);
    if (typ === 'elektro') {
      // Blitze
      ctx.strokeStyle = farben[0]; ctx.lineWidth = 2;
      for (var b = 0; b < 3; b++) {
        ctx.beginPath();
        var bx = x + (b - 1) * 22, by = y - 46;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + (r() - 0.5) * 26, by + 18);
        ctx.lineTo(bx + (r() - 0.5) * 26, by + 34);
        ctx.lineTo(x + (r() - 0.5) * 30, y + 6);
        ctx.stroke();
      }
    } else if (typ === 'wind') {
      ctx.strokeStyle = farben[0]; ctx.lineWidth = 2; ctx.globalAlpha = 1 - p * 0.5;
      for (var w = 0; w < 3; w++) {
        ctx.beginPath(); ctx.arc(x - 10, y + (w - 1) * 16, 26 + w * 6, 0.4 + p, 1.9 + p); ctx.stroke();
      }
    } else if (typ === 'aura') {
      // Aurakugel: leuchtende Kugel mit Ring
      var kx = AL.linear(90, x, p), ky = AL.linear(150, y, p) - Math.sin(p * Math.PI) * 24;
      ctx.fillStyle = 'rgba(127,214,232,0.35)'; ctx.beginPath(); ctx.arc(kx, ky, 18, 0, 6.3); ctx.fill();
      ctx.fillStyle = farben[0]; ctx.beginPath(); ctx.arc(kx, ky, 10, 0, 6.3); ctx.fill();
      ctx.fillStyle = farben[1]; ctx.beginPath(); ctx.arc(kx - 3, ky - 3, 4, 0, 6.3); ctx.fill();
      ctx.fillStyle = farben[2]; ctx.beginPath(); ctx.arc(kx + 2, ky + 2, 2, 0, 6.3); ctx.fill();
    } else {
      var n = 14;
      for (var i = 0; i < n; i++) {
        var wink = r() * 6.28, rad = (0.3 + r() * 0.7) * (10 + p * 34);
        var px = x + Math.cos(wink) * rad, py = y + Math.sin(wink) * rad * 0.75 - (typ === 'feuer' ? p * 22 : p * 6);
        ctx.globalAlpha = (1 - p) * 0.95;
        ctx.fillStyle = farben[i % farben.length];
        var gr = 2 + Math.floor(r() * 3);
        if (typ === 'pflanze') { ctx.fillRect(px, py, gr + 2, 2); ctx.fillRect(px + 1, py - 2, 2, 2); }
        else if (typ === 'fels') { ctx.fillRect(px, py, gr + 1, gr + 1); }
        else if (typ === 'frost') { ctx.fillRect(px - 2, py, 5, 1); ctx.fillRect(px, py - 2, 1, 5); }
        else if (typ === 'schatten') { ctx.beginPath(); ctx.arc(px, py, gr, 0, 6.3); ctx.fill(); }
        else if (typ === 'wasser') { ctx.beginPath(); ctx.arc(px, py, gr - 1, 0, 6.3); ctx.fill(); }
        else { ctx.fillRect(px, py, gr, gr); }
      }
      if (typ === 'feuer' || typ === 'wasser' || typ === 'licht') {
        // Aufprallblitz am Ziel
        ctx.globalAlpha = (1 - p) * 0.8; ctx.fillStyle = farben[2];
        var rr = 8 + p * 26;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.3); ctx.lineWidth = 2; ctx.strokeStyle = farben[0]; ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ---------- Info-Box im Kampf ---------- */
  function zeichneInfo(ctx, x, y, w, hpAnteil, eigen, gegnerName, xpAnteil) {
    var breite = 214, hoehe = 42;
    ctx.save();
    ctx.fillStyle = 'rgba(14,16,36,0.82)';
    AL._rundung(ctx, x, y, breite, hoehe, 5); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = eigen ? '#7fd6e8' : '#ffd166';
    AL._rundung(ctx, x + 1, y + 1, breite - 2, hoehe - 2, 5); ctx.stroke();
    // Holz-Ecke
    ctx.fillStyle = '#a9743f'; ctx.fillRect(x + 3, y + 3, 3, 3); ctx.fillRect(x + breite - 6, y + 3, 3, 3);
    var dat = AL.WESEN[w.id - 1];
    AL.text(ctx, dat.name, x + 10, y + 6, { farbe: '#f6f1e4' });
    AL.text(ctx, 'Lv ' + w.lv, x + breite - 10, y + 6, { farbe: '#ffd166', ausricht: 'rechts' });
    if (gegnerName) AL.text(ctx, gegnerName, x + 10, y + 19, { farbe: '#9fb4cc' });
    // Typ-Plaketten
    var tx = x + 10, ty = y + (gegnerName ? 29 : 19);
    if (!gegnerName) {
      for (var i = 0; i < dat.typ.length; i++) {
        var tn = AL.TYP_NAMEN[dat.typ[i]];
        ctx.fillStyle = AL.TYP_FARBEN[dat.typ[i]]; AL._rundung(ctx, tx, ty, AL.textBreite(tn) + 10, 11, 3); ctx.fill();
        AL.text(ctx, tn, tx + 5, ty + 2, { farbe: '#1a1830', schatten: null });
        tx += AL.textBreite(tn) + 14;
      }
      ty += 0;
    }
    // KP-Leiste
    var bx = x + 10, by = y + (gegnerName ? 31 : 30), bw = breite - 20;
    if (gegnerName) by = y + 29;
    // Bei eigener Box stehen die Typen links und die KP-Leiste rechts daneben
    if (!gegnerName) {
      bx = x + 96; by = y + 24; bw = breite - 106;
    } else {
      bx = x + 96; by = y + 30; bw = breite - 106;
    }
    ctx.fillStyle = '#0c0e22'; AL._rundung(ctx, bx, by, bw, 8, 3); ctx.fill();
    var farbe = hpAnteil > 0.5 ? '#5fe07a' : hpAnteil > 0.2 ? '#ffd166' : '#ff6a5c';
    ctx.fillStyle = farbe;
    var fw = Math.max(0, Math.round((bw - 4) * hpAnteil));
    if (fw > 2) { AL._rundung(ctx, bx + 2, by + 2, fw, 4, 2); ctx.fill(); }
    AL.text(ctx, Math.ceil(w.lp) + '/' + w.maxlp, bx + bw, by - 11, { farbe: '#dfe8f5', ausricht: 'rechts' });
    // EP-Leiste für den eigenen Partner
    if (xpAnteil != null) {
      var ex = x + 10, ey = y + hoehe - 6;
      ctx.fillStyle = '#0c0e22'; ctx.fillRect(ex, ey, breite - 20, 3);
      ctx.fillStyle = '#7fd6e8'; ctx.fillRect(ex, ey, Math.round((breite - 20) * AL.klemme(xpAnteil, 0, 1)), 3);
    }
    ctx.restore();
  }

  /* ---------- Befehlsleiste unten (Holz, Kristall, Stoff) ---------- */
  function zeichneLeiste(ctx, K, ich, er) {
    var y0 = 190;
    // Holzleiste oben
    ctx.fillStyle = '#6b4526'; ctx.fillRect(0, y0, AL.B, 6);
    ctx.fillStyle = '#a9743f'; ctx.fillRect(0, y0, AL.B, 3);
    ctx.fillStyle = '#d9a45e'; ctx.fillRect(0, y0, AL.B, 1);
    for (var h = 20; h < AL.B; h += 46) { ctx.fillStyle = '#8a5a30'; ctx.fillRect(h, y0, 2, 3); }
    // Stofffläche
    var g = ctx.createLinearGradient(0, y0 + 6, 0, AL.H);
    g.addColorStop(0, '#27315a'); g.addColorStop(1, '#151b38');
    ctx.fillStyle = g; ctx.fillRect(0, y0 + 6, AL.B, AL.H - y0 - 6);
    // Kristalllinien
    ctx.strokeStyle = 'rgba(127,214,232,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, y0 + 12); ctx.lineTo(AL.B, y0 + 12); ctx.stroke();
    // Ecken mit Kristallen
    kristallMini(ctx, 8, y0 + 30); kristallMini(ctx, 472, y0 + 30);

    var m = K.menue;
    if (m) {
      // Menü zeichnen
      var opt = m.opt;
      if (opt.titel) {
        AL.platte(ctx, 12, y0 + 9, AL.B - 24, 16, { oben: '#313c6e', unten: '#232b52', rand: 'rgba(127,214,232,0.55)', holz: '#a9743f' });
        AL.text(ctx, opt.titel, 22, y0 + 13, { farbe: '#ffd166' });
      }
      if (opt.haupt) {
        // Große Schaltflächen in zwei Spalten
        for (var i = 0; i < m.eintraege.length; i++) {
          var e = m.eintraege[i];
          var sp = i % 2, zeile = Math.floor(i / 2);
          var bx = 22 + sp * 224, by = y0 + 30 + zeile * 17;
          var bw = 212, bh = 15;
          var aktiv = i === m.idx;
          AL.knopfFlaeche(ctx, bx, by, bw, bh, aktiv && !e.gesperrt, { aktiv: '#3d6f9e', ruhig: '#242d50', rand: '#aef0ff' });
          if (e.gesperrt) AL.text(ctx, e.text, bx + 22, by + 4, { farbe: '#6a7690' });
          else AL.text(ctx, e.text, bx + 22, by + 4, { farbe: aktiv ? '#fff8d8' : '#dfe8f5' });
          if (aktiv) AL.text(ctx, '▶', bx + 8, by + 4, { farbe: '#ffd166' });
        }
        return;
      }
      if (opt.attacken) {
        // Attacken als große 2×2 Schaltflächen mit Typfarbe
        for (var a = 0; a < m.eintraege.length; a++) {
          var ea = m.eintraege[a];
          var spa = a % 2, zeilea = Math.floor(a / 2);
          var ax = 22 + spa * 224, ay = y0 + 30 + zeilea * 17;
          var aw = 212, ah = 15;
          var akt = a === m.idx;
          var istZurueck = ea.wert === null;
          AL.knopfFlaeche(ctx, ax, ay, aw, ah, akt, { aktiv: '#374a7e', ruhig: '#1d2542', rand: '#aef0ff' });
          if (!istZurueck) { ctx.fillStyle = ea.farbe || '#7fd6e8'; ctx.fillRect(ax + 4, ay + 3, 3, ah - 6); }
          AL.text(ctx, (akt ? '▶ ' : '  ') + ea.text, ax + 10, ay + 4, { farbe: ea.tot ? '#6a7690' : akt ? '#fff8d8' : '#dfe8f5' });
        }
        return;
      }
      // Listenmenü (Team, Beutel, Aura): bei vielen Einträgen zweispaltig
      var zweiSpalten = m.eintraege.length > 4;
      for (var l = 0; l < m.eintraege.length; l++) {
        var el = m.eintraege[l];
        var akt2 = l === m.idx;
        var spalteL = zweiSpalten ? (l % 2) : 0;
        var zeileL = zweiSpalten ? Math.floor(l / 2) : l;
        var lx = 22 + spalteL * 224;
        var ly = y0 + 30 + zeileL * 13;
        if (akt2) {
          ctx.fillStyle = 'rgba(127,214,232,0.2)'; AL._rundung(ctx, lx - 6, ly - 2, zweiSpalten ? 212 : AL.B - 32, 13, 3); ctx.fill();
        }
        AL.text(ctx, (akt2 ? '▶ ' : '  ') + el.text, lx, ly, { farbe: akt2 ? '#fff3c4' : '#dfe8f5' });
      }
      return;
    }
    // Textzeile (Kampfmeldung)
    if (K.nachricht) {
      var zeilen = AL.umbruch(K.nachricht, 68).slice(0, 2);
      for (var z = 0; z < zeilen.length; z++) AL.text(ctx, zeilen[z], 24, y0 + 26 + z * 15, { farbe: '#f6f1e4' });
      if (!opt_abbruch_platzhalter()) { /* nichts */ }
    }
    void ich; void er;
  }
  function opt_abbruch_platzhalter() { return false; }
  function kristallMini(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#7fd6e8';
    ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 10); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e6fbff';
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 2, y - 1); ctx.lineTo(x - 2, y + 1); ctx.lineTo(x - 3, y - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3b8fb0';
    ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
})();
