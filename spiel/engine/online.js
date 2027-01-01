/*
 * Auraland – Online-Multiplayer (spiel/engine/online.js)
 * ------------------------------------------------------------
 * Echtes Koop-Spiel über das Internet mit Raumcode:
 *   - Der Host erstellt einen Raum (6-stelliger Code) und spielt seine Welt
 *     wie gewohnt mit Spieler 1.
 *   - Ein zweiter Spieler tritt mit dem Code von einem anderen Gerät bei.
 *     Er sieht das Spielbild des Hosts als Live-Bild und steuert Spieler 2
 *     (Richtungstasten/WASD + A/Enter).
 *   - Die Verbindung läuft über WebRTC (PeerJS). Der öffentliche
 *     PeerJS-Vermittlungsserver stellt nur die Verbindung her; Spielbild,
 *     Musikname und Tasten laufen verschlüsselt direkt zwischen den beiden
 *     Geräten. Klappt das wegen NAT/Firewall nicht, leiten TURN-Relais die
 *     verschlüsselten Daten weiter. Es werden keine Spielstände auf einem
 *     Server gespeichert.
 *
 * Öffentliche Schnittstelle AL.NET:
 *   AL.NET.oeffnePanel()        Online-Fenster öffnen (aus dem Titelmenü)
 *   AL.NET.raumCode             aktueller Raumcode des Hosts oder null
 *   AL.NET.istHostAktiv()       Host eines offenen Raums?
 *   AL.NET.remoteRichtung()     Richtung von Spieler 2 (für welt.js)
 *   AL.NET.remoteAktion()       Aktion von Spieler 2 (für welt.js)
 *   AL.NET.info()               kleiner Status für Prüfungen
 */
(function () {
  'use strict';
  var AL = window.AL = window.AL || {};

  var NET = AL.NET = {
    raumCode: null,
    rolle: null,              // 'host' | 'gast' | null
    peer: null,
    conn: null,
    verbunden: false,
    framesGesendet: 0,
    framesEmpfangen: 0,
    letzteFrameGroesse: 0,
    letzterFrameZeit: 0,
    _remoteHalt: [],
    _remoteAktion: false,
    _remoteAktionZeit: 0,
    _koopVorher: false,
    _sendet: false,
    _letzteBildZeit: 0,
    _letzterZug: '',
    turnVorhanden: false
  };

  var RAUM_PREFIX = 'auraland-a1-';
  var CODE_ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  // STUN ermittelt die öffentliche Adresse. TURN-Relais leiten die Daten weiter,
  // wenn eine direkte Verbindung durch NAT oder Firewall nicht klappt (z. B.
  // Mobilfunk oder Schul-/Firmennetz). Die Daten bleiben dabei durch WebRTC
  // (DTLS) Ende-zu-Ende verschlüsselt. Die beiden TURN-Einträge sind öffentliche
  // Relais ohne Verfügbarkeitsgarantie; für einen Dauerbetrieb kann man sie
  // durch einen eigenen TURN-Server ersetzen (siehe README).
  var EIS = [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
    { urls: 'stun:global.stun.twilio.com:3478' },
    {
      urls: [
        'turn:turn.quickblox.com:3478?transport=udp',
        'turn:turn.quickblox.com:3478?transport=tcp'
      ],
      username: 'quickblox',
      credential: 'baccb97ba2d92d71e26eb9886da5f1e0'
    },
    {
      urls: 'turn:turn.bettercrewl.ink:3478?transport=udp',
      username: 'M9DRVaByiujoXeuYAAAG',
      credential: 'TpHR9HQNZ8taxjb3'
    }
  ];
  var PC_CONFIG = { iceServers: EIS, iceCandidatePoolSize: 2 };
  var PEER_OPT = { debug: 0, config: PC_CONFIG };
  NET.turnVorhanden = EIS.some(function (s) { return String(s.urls).indexOf('turn:') >= 0 || String(s.urls).indexOf('turns:') >= 0; });

  var panel, leiste, leisteText, gastFenster, gastStatus, gastBild, gastCtx, gastHinweis;
  var knopfHost, knopfJoin, eingabeCode, onlineStatus;
  var gastModus = false;
  var gastHalt = [];
  var gastGetrennt = false;
  var gastBildLaeuft = false;
  var gastBildAus = 0;
  var panelKeyAktiv = false;
  var panelAufloesen = null;
  var gastLetzterCode = null;
  var gastVersuche = 0;
  var gastTimer = null;
  var gastWiederverbindenTimer = null;

  function $(id) { return document.getElementById(id); }

  // Schließt eine Verbindung, deren ICE-Pfad endgültig gescheitert ist, damit
  // Host und Gast sauber neu verhandeln können.
  function verbindungUeberwachen(conn) {
    function pruefe() {
      var pc = conn.peerConnection;
      if (!pc) return;
      var st = pc.iceConnectionState;
      if (st === 'failed' || st === 'closed') {
        try { conn.close(); } catch (e) {}
      } else if (st === 'disconnected') {
        setTimeout(function () {
          var pc2 = conn.peerConnection;
          if (pc2 && pc2.iceConnectionState === 'disconnected') {
            try { conn.close(); } catch (e) {}
          }
        }, 6000);
      }
    }
    try {
      if (conn.peerConnection) conn.peerConnection.addEventListener('iceconnectionstatechange', pruefe);
    } catch (e) {}
    try { conn.on('iceStateChanged', pruefe); } catch (e) {}
  }

  function statusText(text, art) {
    if (!onlineStatus) return;
    onlineStatus.textContent = text || '';
    onlineStatus.className = 'online-status' + (art ? ' online-' + art : '');
  }

  function zeigeHinweis(an) {
    if (gastHinweis) gastHinweis.hidden = !an;
  }

  function normalisiereCode(text) {
    return String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function neuerCode() {
    var s = '';
    for (var i = 0; i < 6; i++) s += CODE_ZEICHEN.charAt(Math.floor(Math.random() * CODE_ZEICHEN.length));
    return s;
  }

  function sendeJson(obj) {
    try {
      if (NET.conn && NET.conn.open) NET.conn.send(JSON.stringify(obj));
    } catch (e) {}
  }

  /* ---------- Host: Raum erstellen ---------- */

  NET.istHostAktiv = function () {
    return !!(NET.rolle === 'host' && NET.raumCode && NET.peer && !NET.peer.destroyed);
  };

  NET.remoteRichtung = function () {
    if (!NET.istHostAktiv() || !NET.verbunden) return null;
    var h = NET._remoteHalt;
    if (!h || !h.length) return null;
    var d = h[h.length - 1];
    return (d === 'up' || d === 'down' || d === 'left' || d === 'right') ? d : null;
  };

  NET.remoteAktion = function () {
    if (!NET._remoteAktion) return false;
    var alt = Date.now() - NET._remoteAktionZeit;
    NET._remoteAktion = false;
    return alt < 700;
  };

  function hostLeisteAktualisieren() {
    if (!leiste) return;
    if (NET.rolle !== 'host' || !NET.raumCode) { leiste.hidden = true; return; }
    leiste.hidden = false;
    if (leisteText) {
      leisteText.textContent = 'Online-Raum: ' + NET.raumCode +
        (NET.verbunden ? ' · Spieler 2 ist verbunden' : ' · warte auf Spieler 2 …');
    }
  }

  function hostBeitretenErlauben(conn) {
    var alte = NET.conn;
    if (alte && alte.open && alte !== conn) {
      // Alte Verbindung darf nur dann ersetzt werden, wenn ihr ICE-Pfad schon
      // tot ist (z. B. nach einem Netzwechsel des Gastes). Sonst ist der Raum voll.
      var pc = alte.peerConnection;
      var altTot = !pc || pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'closed';
      if (!altTot) {
        try {
          conn.on('open', function () {
            try { conn.send(JSON.stringify({ t: 'voll' })); } catch (e) {}
            setTimeout(function () { try { conn.close(); } catch (e) {} }, 600);
          });
        } catch (e) {}
        return;
      }
      NET.conn = null;
      try { alte.close(); } catch (e) {}
    } else if (alte && alte !== conn) {
      NET.conn = null;
      try { alte.close(); } catch (e) {}
    }
    var warVerbunden = false;
    NET.conn = conn;
    conn.on('open', function () {
      if (NET.conn !== conn) return;
      warVerbunden = true;
      NET.verbunden = true;
      NET._remoteHalt = [];
      NET._remoteAktion = false;
      hostLeisteAktualisieren();
      if (AL.toast) AL.toast('Spieler 2 ist online! Pfeiltasten/WASD laufen, Enter/Space redet.', '#9ff5e6');
      if (AL.AUDIO) { try { AL.AUDIO.sfx('orden'); } catch (e) {} }
      if (!AL.OPT.koop) { AL.OPT.koop = true; if (AL.S) AL.S.koop = true; }
      // Spieler 2 immer erzeugen, auch wenn Koop schon vor dem Raum an war.
      if (AL.spieler2Aktualisieren) AL.spieler2Aktualisieren();
      sendeJson({ t: 'willkommen', raum: NET.raumCode });
      var tr = (AL.AUDIO && AL.AUDIO.aktuell) ? AL.AUDIO.aktuell() : null;
      sendeJson({ t: 'zustand', modus: AL.modus, track: tr || '' });
      verbindungUeberwachen(conn);
    });
    conn.on('data', function (daten) { hostDaten(daten); });
    conn.on('close', function () {
      if (NET.conn !== conn) return;
      NET.conn = null;
      NET.verbunden = false;
      NET._remoteHalt = [];
      NET._remoteAktion = false;
      hostLeisteAktualisieren();
      if (warVerbunden && AL.toast) AL.toast('Spieler 2 hat den Raum verlassen. Der Code bleibt gültig: ' + NET.raumCode, '#ffd166');
    });
    conn.on('error', function () {
      if (NET.conn === conn) {
        NET.verbunden = false;
        NET._remoteHalt = [];
        hostLeisteAktualisieren();
      }
    });
  }

  NET.hostStarten = function () {
    if (typeof window.Peer !== 'function') {
      statusText('Die Online-Verbindung konnte nicht geladen werden (PeerJS fehlt).', 'fehler');
      return;
    }
    if (NET.rolle === 'host' && NET.peer && !NET.peer.destroyed) {
      // Raum läuft schon: Panel schließen und Leiste zeigen.
      hostLeisteAktualisieren();
      schliessePanel();
      return;
    }
    NET.beenden(true);
    statusText('Raum wird erstellt …');
    var versuch = 0; var code, peer;
    function startePeer() {
      code = neuerCode();
      var id = RAUM_PREFIX + code.toLowerCase();
      statusText('Raum wird erstellt …');
      peer = new window.Peer(id, PEER_OPT);
      NET.peer = peer; NET.rolle = 'host'; NET.raumCode = code;
      var warSchonOffen = false;
      var netzFehler = 0;
      var netzTimer = null;

      // Kurze Aussetzer des Vermittlungsservers dürfen den Raum nicht schließen.
      // Der Raumcode bleibt gültig; die WebRTC-Verbindung zum Gast läuft ohnehin
      // direkt bzw. über TURN weiter und braucht den Vermittler nicht.
      function vermittlungWiederherstellen() {
        if (NET.peer !== peer || peer.destroyed || netzTimer) return;
        netzFehler++;
        if (netzFehler > 6) {
          statusText('Der Vermittlungsserver ist nicht erreichbar. Bitte Internetverbindung prüfen und erneut versuchen.', 'fehler');
          NET.beenden(true);
          return;
        }
        if (netzFehler === 1 && AL.toast) AL.toast('Vermittlungsserver kurz weg – der Raum bleibt offen, Verbindung wird wiederhergestellt.', '#ffd166');
        statusText('Vermittlungsserver kurz nicht erreichbar – Verbindung wird wiederhergestellt (' + netzFehler + '/6) …', 'fehler');
        var warte = Math.min(1500 * netzFehler, 9000);
        netzTimer = setTimeout(function () {
          netzTimer = null;
          if (NET.peer !== peer || peer.destroyed) return;
          try { peer.reconnect(); } catch (e) {}
          // Nach 7 Sekunden prüfen, ob der Raum wieder angebunden ist.
          netzTimer = setTimeout(function () {
            netzTimer = null;
            if (NET.peer === peer && !peer.destroyed && peer.disconnected) vermittlungWiederherstellen();
          }, 7000);
        }, warte);
      }

      peer.on('open', function () {
        if (NET.peer !== peer) return;
        if (netzTimer) { clearTimeout(netzTimer); netzTimer = null; }
        netzFehler = 0;
        if (!warSchonOffen) {
          warSchonOffen = true;
          NET._koopVorher = !!AL.OPT.koop;
          AL.OPT.koop = true;
          if (AL.S) AL.S.koop = true;
          hostLeisteAktualisieren();
          statusText('Raum ' + code + ' ist offen. Schließe dieses Fenster und starte oder lade dein Spiel; sobald dein Freund beitritt, läuft sein Spieler 2 mit.', 'ok');
          if (AL.toast) AL.toast('Online-Raum ' + code + ' erstellt. Code an deinen Freund weitergeben!', '#9ff5e6');
          schliessePanel();
        } else {
          hostLeisteAktualisieren();
          if (AL.toast) AL.toast('Vermittlungsserver wieder verbunden. Raum ' + code + ' bleibt offen.', '#9ff5e6');
        }
      });
      peer.on('connection', function (conn) { hostBeitretenErlauben(conn); });
      peer.on('disconnected', function () { vermittlungWiederherstellen(); });
      peer.on('error', function (err) {
        if (NET.peer !== peer) return;
        var typ = err && err.type ? err.type : '';
        if (typ === 'unavailable-id' && !warSchonOffen && versuch < 3) {
          versuch++;
          try { peer.destroy(); } catch (e) {}
          startePeer();
          return;
        }
        if (typ === 'network' || typ === 'server-error' || typ === 'socket-error' || typ === 'socket-closed' || typ === 'unavailable-id') {
          vermittlungWiederherstellen();
          return;
        }
        if (typ !== 'peer-unavailable') {
          statusText('Online-Raum konnte nicht geöffnet werden: ' + (err && err.message ? err.message : typ), 'fehler');
        }
      });
    }
    startePeer();
  };

  function hostDaten(daten) {
    if (typeof daten !== 'string') return;
    var msg;
    try { msg = JSON.parse(daten); } catch (e) { return; }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'richtung') {
      var erlaubt = { up: 1, down: 1, left: 1, right: 1 };
      var arr = Array.isArray(msg.dirs) ? msg.dirs : [];
      var neu = [];
      for (var i = 0; i < arr.length; i++) if (erlaubt[arr[i]] && neu.indexOf(arr[i]) < 0) neu.push(arr[i]);
      NET._remoteHalt = neu;
    } else if (msg.t === 'aktion') {
      if (AL.modus !== 'spiel') return;
      if (AL.dialog || AL.auswahlZustand || AL.kapitelKarte || AL.abspannKarte || AL.KAMPF) {
        // Dialoge, Auswahlen und Kampfmeldungen mit A/Enter bestätigen.
        if (AL.NEU) AL.NEU.add('Enter');
      } else {
        NET._remoteAktion = true;
        NET._remoteAktionZeit = Date.now();
      }
    } else if (msg.t === 'ping') {
      sendeJson({ t: 'pong', zeit: msg.zeit });
    }
  }

  function hostBildSenden() {
    if (!NET.istHostAktiv() || !NET.verbunden || !NET.conn || !NET.conn.open) return;
    if (AL.modus !== 'spiel') {
      if (NET._letzterZug !== 'titel') {
        NET._letzterZug = 'titel';
        var tr0 = (AL.AUDIO && AL.AUDIO.aktuell) ? AL.AUDIO.aktuell() : null;
        sendeJson({ t: 'zustand', modus: AL.modus || 'titel', track: tr0 || '' });
      }
      return;
    }
    // Während des Online-Raums bleibt Spieler 2 aktiv, auch wenn jemand in den
    // Optionen den lokalen Schalter umlegt.
    if (!AL.OPT.koop) {
      AL.OPT.koop = true;
      if (AL.S) AL.S.koop = true;
    }
    if (AL.W && !AL.W.p2 && AL.spieler2Aktualisieren) AL.spieler2Aktualisieren();
    var jetzt = Date.now();
    if (jetzt - NET._letzteBildZeit < 85 || NET._sendet) return;
    var dc = NET.conn.dataChannel;
    if (dc && typeof dc.bufferedAmount === 'number' && dc.bufferedAmount > 300000) return;
    var canvas = $('spiel');
    if (!canvas || typeof canvas.toBlob !== 'function') return;
    NET._letzteBildZeit = jetzt;
    NET._sendet = true;
    var conn = NET.conn;
    try {
      canvas.toBlob(function (blob) {
        NET._sendet = false;
        if (!blob || !conn || !conn.open || NET.conn !== conn) return;
        if (blob.size > 90000) return; // zu großes Bild überspringen
        var fertig = function (puffer) {
          if (!conn || !conn.open || NET.conn !== conn) return;
          try {
            var dc2 = conn.dataChannel;
            if (dc2 && typeof dc2.bufferedAmount === 'number' && dc2.bufferedAmount > 400000) return;
            conn.send(puffer);
            NET.framesGesendet++;
            NET.letzteFrameGroesse = puffer.byteLength;
            NET.letzterFrameZeit = Date.now();
          } catch (e) {}
        };
        if (blob.arrayBuffer) blob.arrayBuffer().then(fertig).catch(function () {});
        else if (window.FileReader) {
          var fr = new FileReader();
          fr.onload = function () { if (fr.result) fertig(fr.result); };
          fr.readAsArrayBuffer(blob);
        }
      }, 'image/jpeg', 0.68);
    } catch (e) { NET._sendet = false; }
    // Musikname und Spielzustand regelmäßig mitsenden (für Ton beim Gast).
    var tr = (AL.AUDIO && AL.AUDIO.aktuell) ? AL.AUDIO.aktuell() : null;
    var zug = 'spiel|' + (tr || '');
    if (zug !== NET._letzterZug || NET.framesGesendet % 40 === 0) {
      NET._letzterZug = zug;
      sendeJson({ t: 'zustand', modus: 'spiel', track: tr || '' });
    }
  }

  /* ---------- Gast: Raum beitreten ---------- */

  NET.gastBeitreten = function (code) {
    code = normalisiereCode(code);
    if (!/^[A-Z0-9]{6}$/.test(code)) { statusText('Bitte einen 6-stelligen Raumcode eingeben.', 'fehler'); return; }
    if (typeof window.Peer !== 'function') {
      statusText('Die Online-Verbindung konnte nicht geladen werden (PeerJS fehlt).', 'fehler');
      return;
    }
    NET.beenden(true);
    gastLetzterCode = code;
    gastVersuche = 0;
    if (gastWiederverbindenTimer) { clearTimeout(gastWiederverbindenTimer); gastWiederverbindenTimer = null; }
    if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (e) {} }
    verbindeGast(code, false);
  };

  function verbindeGast(code, neuerVersuch) {
    if (gastTimer) { clearTimeout(gastTimer); gastTimer = null; }
    if (gastWiederverbindenTimer) { clearTimeout(gastWiederverbindenTimer); gastWiederverbindenTimer = null; }
    // Alte Reste leise entfernen, ohne die Fenster zu schließen.
    var alterConn = NET.conn; NET.conn = null;
    if (alterConn) { try { alterConn.close(); } catch (e) {} }
    var alterPeer = NET.peer; NET.peer = null;
    if (alterPeer) { try { alterPeer.destroy(); } catch (e) {} }
    NET.verbunden = false;
    var peer = new window.Peer(undefined, PEER_OPT);
    NET.peer = peer; NET.rolle = 'gast'; NET.raumCode = null;
    if (neuerVersuch) {
      if (gastModus && gastFenster) {
        gastStatus.textContent = 'Verbindung verloren – neuer Versuch ' + gastVersuche + ' von 3 …';
        gastStatus.className = 'online-status';
      } else {
        statusText('Verbinde mit Raum ' + code + ' … (Versuch ' + (gastVersuche + 1) + ' von 3)', '');
      }
    } else {
      statusText('Verbinde mit Raum ' + code + ' …');
    }
    var conn = null;
    var warVerbunden = false;
    var zuEnde = function (text, auto) {
      if (gastTimer) { clearTimeout(gastTimer); gastTimer = null; }
      if (NET.conn === conn) NET.conn = null;
      if (conn) { try { conn.close(); } catch (e) {} }
      if (NET.peer === peer) NET.peer = null;
      try { peer.destroy(); } catch (e) {}
      NET.verbunden = false;
      if (gastModus) {
        gastVerbindungWeg(text, !!(auto && (warVerbunden || neuerVersuch)));
      } else if (auto && NET.rolle === 'gast' && gastLetzterCode && gastVersuche < 3) {
        // Kurzer Aussetzer schon beim ersten Beitritt: automatisch neu versuchen.
        gastVersuche++;
        statusText('Vermittlungsserver kurz nicht erreichbar – neuer Versuch ' + gastVersuche + ' von 3 …', 'fehler');
        if (gastWiederverbindenTimer) clearTimeout(gastWiederverbindenTimer);
        gastWiederverbindenTimer = setTimeout(function () {
          gastWiederverbindenTimer = null;
          if (!gastLetzterCode || NET.rolle !== 'gast') return;
          verbindeGast(gastLetzterCode, true);
        }, 1800);
      } else {
        statusText(text, 'fehler');
        NET.beenden(true);
      }
    };
    peer.on('open', function () {
      if (NET.peer !== peer) return;
      try {
        conn = peer.connect(RAUM_PREFIX + code.toLowerCase(), { reliable: true });
      } catch (e) {
        zuEnde('Verbindung fehlgeschlagen: ' + (e && e.message ? e.message : e), false);
        return;
      }
      NET.conn = conn;
      gastTimer = setTimeout(function () {
        gastTimer = null;
        if (NET.conn !== conn || NET.verbunden) return;
        zuEnde('Verbindung fehlgeschlagen. Der Raum ist vielleicht geschlossen oder das Netzwerk blockiert die Verbindung.', gastModus);
      }, 25000);
      conn.on('open', function () {
        if (NET.conn !== conn) return;
        if (gastTimer) { clearTimeout(gastTimer); gastTimer = null; }
        warVerbunden = true;
        gastVersuche = 0;
        gastGetrennt = false;
        NET.raumCode = code;
        NET.verbunden = true;
        statusText('');
        if (!gastModus) schliessePanel();
        gastFensterOeffnen();
        verbindungUeberwachen(conn);
        sendeJson({ t: 'richtung', dirs: [] });
      });
      conn.on('data', function (daten) { gastDaten(daten); });
      conn.on('close', function () {
        if (NET.conn !== conn) return;
        zuEnde(warVerbunden ? 'Verbindung zum Host verloren.' : 'Verbindung zum Raum fehlgeschlagen.', warVerbunden);
      });
      conn.on('error', function () {
        if (NET.conn === conn && !NET.verbunden && !gastModus) statusText('Verbindung zum Raum fehlgeschlagen. Bitte erneut versuchen.', 'fehler');
      });
    });
    peer.on('error', function (err) {
      if (NET.peer !== peer) return;
      var typ = err && err.type ? err.type : '';
      if (typ === 'peer-unavailable') {
        if (gastModus || neuerVersuch) zuEnde('Der Raum ist nicht mehr erreichbar. Der Host hat ihn vermutlich beendet.', false);
        else zuEnde('Kein Raum mit dem Code ' + code + ' gefunden. Bitte den Code prüfen.', false);
      } else if (typ === 'network' || typ === 'server-error' || typ === 'socket-error' || typ === 'socket-closed') {
        zuEnde('Der Vermittlungsserver ist kurz nicht erreichbar. Bitte Internetverbindung prüfen.', true);
      } else {
        zuEnde('Verbindung fehlgeschlagen: ' + (err && err.message ? err.message : typ), false);
      }
    });
  }

  function gastVerbindungWeg(text, automatisch) {
    var alter = NET.conn; NET.conn = null;
    if (alter) { try { alter.close(); } catch (e) {} }
    NET.verbunden = false;
    gastGetrennt = true;
    if (automatisch && gastModus && gastLetzterCode && gastVersuche < 3) {
      gastVersuche++;
      if (gastFenster) {
        gastStatus.textContent = 'Verbindung verloren – neuer Versuch ' + gastVersuche + ' von 3 …';
        gastStatus.className = 'online-status';
      }
      if (gastWiederverbindenTimer) clearTimeout(gastWiederverbindenTimer);
      gastWiederverbindenTimer = setTimeout(function () {
        gastWiederverbindenTimer = null;
        if (!gastModus || NET.rolle !== 'gast' || !gastLetzterCode) return;
        verbindeGast(gastLetzterCode, true);
      }, 1800);
      return;
    }
    // Endgültig getrennt: Relais und Vermittlung freigeben.
    var alterPeer = NET.peer; NET.peer = null;
    if (alterPeer) { try { alterPeer.destroy(); } catch (e) {} }
    if (gastFenster && !gastFenster.hidden) {
      gastStatus.textContent = text || 'Verbindung getrennt.';
      gastStatus.className = 'online-status online-fehler';
    } else {
      statusText(text || 'Verbindung getrennt.', 'fehler');
    }
  }

  function gastFensterOeffnen() {
    gastModus = true;
    gastHalt = [];
    try { document.body.classList.add('gast-aktiv'); } catch (e) {}
    if (gastFenster) {
      gastFenster.hidden = false;
      gastStatus.textContent = 'Verbunden! Warte auf das Spielbild des Hosts …';
      gastStatus.className = 'online-status online-ok';
      zeigeHinweis(true);
    }
    if (gastBild) {
      if (!gastCtx) gastCtx = gastBild.getContext('2d');
      gastCtx.fillStyle = '#0c1024';
      gastCtx.fillRect(0, 0, gastBild.width, gastBild.height);
    }
    if (AL.AUDIO) { try { AL.AUDIO.stoppe(); } catch (e) {} }
  }

  function gastFensterSchliessen() {
    gastModus = false;
    gastHalt = [];
    try { document.body.classList.remove('gast-aktiv'); } catch (e) {}
    if (gastFenster) gastFenster.hidden = true;
    if (AL.AUDIO) {
      try { AL.AUDIO.spiele('titel'); } catch (e) {}
    }
  }

  function gastDaten(daten) {
    if (typeof daten === 'string') {
      var msg;
      try { msg = JSON.parse(daten); } catch (e) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'voll') {
        gastVerbindungWeg('Dieser Raum ist schon voll (höchstens 2 Spieler).');
      } else if (msg.t === 'ende') {
        gastVerbindungWeg('Der Host hat den Raum beendet.');
      } else if (msg.t === 'zustand') {
        if (msg.track && AL.AUDIO && AL.AUDIO.spiele) {
          try {
            if (AL.AUDIO.aktuell && AL.AUDIO.aktuell() !== msg.track) AL.AUDIO.spiele(msg.track);
            else if (!AL.AUDIO.aktuell) AL.AUDIO.spiele(msg.track);
          } catch (e) {}
        } else if (msg.track === '' && AL.AUDIO && AL.AUDIO.stoppe) {
          try { AL.AUDIO.stoppe(); } catch (e) {}
        }
        if (msg.modus && msg.modus !== 'spiel') {
          gastStatus.textContent = 'Der Host ist gerade im Titelmenü …';
          gastStatus.className = 'online-status';
        } else if (NET.verbunden) {
          gastStatus.textContent = 'Verbunden mit Raum ' + NET.raumCode + ' – du steuerst Spieler 2.';
          gastStatus.className = 'online-status online-ok';
        }
      }
      return;
    }
    // Binary = Spielbild (JPEG)
    gastBildZeigen(daten);
  }

  function gastBildZeigen(daten) {
    if (!gastCtx || !gastBild) return;
    var blob;
    try {
      if (daten instanceof Blob) blob = daten;
      else if (daten instanceof ArrayBuffer) blob = new Blob([daten], { type: 'image/jpeg' });
      else if (daten && daten.buffer instanceof ArrayBuffer) blob = new Blob([daten.buffer], { type: 'image/jpeg' });
      else return;
    } catch (e) { return; }
    var nr = ++gastBildAus;
    var fertig = function () {
      if (nr < gastBildAus) return;
      NET.framesEmpfangen++;
      NET.letzterFrameZeit = Date.now();
      zeigeHinweis(false);
    };
    if (window.createImageBitmap) {
      window.createImageBitmap(blob).then(function (bmp) {
        if (nr < gastBildAus) { if (bmp.close) bmp.close(); return; }
        try { gastCtx.drawImage(bmp, 0, 0, gastBild.width, gastBild.height); } catch (e) {}
        if (bmp.close) bmp.close();
        fertig();
      }).catch(function () { gastBildAlsBild(blob, nr, fertig); });
    } else {
      gastBildAlsBild(blob, nr, fertig);
    }
  }

  function gastBildAlsBild(blob, nr, fertig) {
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      if (nr >= gastBildAus) { try { gastCtx.drawImage(img, 0, 0, gastBild.width, gastBild.height); } catch (e) {} }
      URL.revokeObjectURL(url);
      fertig();
    };
    img.onerror = function () { URL.revokeObjectURL(url); };
    img.src = url;
  }

  /* ---------- Gast-Eingabe (Tastatur + Touch) ---------- */

  function gastRichtungSenden() {
    sendeJson({ t: 'richtung', dirs: gastHalt.slice() });
  }
  function gastHaltAdd(dir) {
    if (gastHalt.indexOf(dir) >= 0) { gastHalt.splice(gastHalt.indexOf(dir), 1); }
    gastHalt.push(dir);
    gastRichtungSenden();
  }
  function gastHaltEntfernen(dir) {
    var i = gastHalt.indexOf(dir);
    if (i >= 0) { gastHalt.splice(i, 1); gastRichtungSenden(); }
  }
  function gastAktionSenden() {
    sendeJson({ t: 'aktion' });
  }

  var TASTE_DIR = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right'
  };
  function gastTasteRunter(e) {
    if (!gastModus) return;
    var c = e.code || '';
    if (c === 'Escape') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) NET.gastTrennen();
      return;
    }
    var dir = TASTE_DIR[c];
    if (dir) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) gastHaltAdd(dir);
      return;
    }
    if (c === 'Enter' || c === 'Space' || c === 'KeyE' || c === 'KeyF' || c === 'KeyZ') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) gastAktionSenden();
      return;
    }
    // Alle übrigen Tasten im Gastmodus abfangen, damit das eigene Titelmenü
    // nicht im Hintergrund reagiert.
    e.stopImmediatePropagation();
  }
  function gastTasteHoch(e) {
    if (!gastModus) return;
    var c = e.code || '';
    var dir = TASTE_DIR[c];
    if (dir) {
      e.preventDefault(); e.stopImmediatePropagation();
      gastHaltEntfernen(dir);
      return;
    }
    if (c === 'Enter' || c === 'Space' || c === 'KeyE' || c === 'KeyF' || c === 'KeyZ') {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }

  NET.gastTrennen = function () {
    var warGast = (NET.rolle === 'gast') || gastModus;
    if (gastTimer) { clearTimeout(gastTimer); gastTimer = null; }
    if (gastWiederverbindenTimer) { clearTimeout(gastWiederverbindenTimer); gastWiederverbindenTimer = null; }
    var alterConn = NET.conn; NET.conn = null;
    if (alterConn) { try { alterConn.close(); } catch (e) {} }
    if (NET.peer) { try { NET.peer.destroy(); } catch (e) {} }
    NET.peer = null; NET.verbunden = false; NET.raumCode = null; NET.rolle = null;
    gastLetzterCode = null; gastVersuche = 0;
    gastGetrennt = false;
    gastFensterSchliessen();
    statusText('');
    if (warGast && AL.toast) AL.toast('Online-Verbindung getrennt.', '#ffd166');
  };

  /* ---------- Aufräumen ---------- */

  NET.beenden = function (leise) {
    var warHost = NET.rolle === 'host';
    if (gastTimer) { clearTimeout(gastTimer); gastTimer = null; }
    if (gastWiederverbindenTimer) { clearTimeout(gastWiederverbindenTimer); gastWiederverbindenTimer = null; }
    var alterConn = NET.conn; NET.conn = null;
    if (alterConn) {
      try { if (alterConn.open) alterConn.send(JSON.stringify({ t: 'ende' })); } catch (e) {}
      try { alterConn.close(); } catch (e) {}
    }
    if (NET.peer) { try { NET.peer.destroy(); } catch (e) {} }
    NET.peer = null; NET.verbunden = false;
    NET.rolle = null; NET.raumCode = null;
    gastLetzterCode = null; gastVersuche = 0;
    NET._remoteHalt = []; NET._remoteAktion = false;
    NET._sendet = false; NET._letzterZug = '';
    if (leiste) leiste.hidden = true;
    if (warHost) {
      AL.OPT.koop = !!NET._koopVorher;
      if (AL.S) AL.S.koop = !!AL.OPT.koop;
      if (AL.spieler2Aktualisieren) AL.spieler2Aktualisieren();
      if (!leise && AL.toast) AL.toast('Online-Raum beendet. Multiplayer ist wieder wie vorher eingestellt.', '#ffd166');
      try { AL.optionenSpeichern(); } catch (e) {}
    }
  };

  /* ---------- Oberfläche ---------- */

  function schliessePanel() {
    if (!panel) return;
    panel.hidden = true;
    panelKeyAktiv = false;
    if (panelAufloesen) {
      var r = panelAufloesen; panelAufloesen = null;
      r();
    }
  }

  NET.oeffnePanel = function () {
    if (!panel) return Promise.resolve();
    panel.hidden = false;
    panelKeyAktiv = true;
    if (eingabeCode) { eingabeCode.value = ''; }
    if (NET.rolle === 'host' && NET.raumCode) {
      statusText('Raum ' + NET.raumCode + ' ist offen. ' + (NET.verbunden ? 'Spieler 2 ist verbunden.' : 'Warte auf Spieler 2 …'), 'ok');
    } else if (NET.rolle === 'gast' && gastModus) {
      statusText('Du bist mit Raum ' + NET.raumCode + ' verbunden.');
    } else {
      statusText('');
    }
    if (eingabeCode) setTimeout(function () { try { eingabeCode.focus(); } catch (e) {} }, 30);
    return new Promise(function (res) { panelAufloesen = res; });
  };

  function panelTaste(e) {
    if (!panelKeyAktiv) return;
    if (e.code === 'Escape') {
      e.preventDefault(); e.stopImmediatePropagation();
      schliessePanel();
      return;
    }
    if (e.code === 'Enter' && document.activeElement === eingabeCode) {
      e.preventDefault(); e.stopImmediatePropagation();
      NET.gastBeitreten(eingabeCode.value);
      return;
    }
    // Eingaben im Codefeld dürfen tippen, aber nicht das Titelmenü dahinter steuern.
    e.stopImmediatePropagation();
  }

  function einrichten() {
    panel = $('online-panel');
    leiste = $('online-leiste');
    leisteText = $('online-leiste-text');
    gastFenster = $('online-gast');
    gastStatus = $('online-gast-status');
    gastBild = $('online-bild');
    gastHinweis = $('online-gast-hinweis');
    knopfHost = $('online-host');
    knopfJoin = $('online-join');
    eingabeCode = $('online-code');
    onlineStatus = $('online-status');
    if (!panel) return;
    if (gastBild) gastCtx = gastBild.getContext('2d');

    knopfHost.addEventListener('click', function () {
      if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (e) {} }
      NET.hostStarten();
    });
    knopfJoin.addEventListener('click', function () {
      if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (e) {} }
      NET.gastBeitreten(eingabeCode.value);
    });
    eingabeCode.addEventListener('input', function () {
      var pos = eingabeCode.selectionStart;
      var neu = normalisiereCode(eingabeCode.value);
      if (neu !== eingabeCode.value) { eingabeCode.value = neu; try { eingabeCode.setSelectionRange(Math.min(pos, neu.length), Math.min(pos, neu.length)); } catch (e) {} }
      statusText('');
    });
    $('online-schliessen').addEventListener('click', function () { schliessePanel(); });
    $('online-raum-beenden').addEventListener('click', function () { NET.beenden(); });
    $('online-code-kopieren').addEventListener('click', function () {
      var code = NET.raumCode || '';
      if (!code) return;
      var fertig = function () { if (AL.toast) AL.toast('Raumcode ' + code + ' kopiert.', '#9ff5e6'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(fertig).catch(function () { if (AL.toast) AL.toast('Raumcode: ' + code, '#9ff5e6'); });
      } else if (AL.toast) AL.toast('Raumcode: ' + code, '#9ff5e6');
    });
    $('online-gast-trennen').addEventListener('click', function () { NET.gastTrennen(); });

    // Touch-/Maussteuerung für den Gast
    var tasten = document.querySelectorAll('#online-gast [data-gast-dir]');
    for (var i = 0; i < tasten.length; i++) {
      (function (knopf) {
        var dir = knopf.getAttribute('data-gast-dir');
        var runter = function (e) {
          if (e.preventDefault) e.preventDefault();
          if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (er) {} }
          gastHaltAdd(dir);
        };
        var hoch = function (e) {
          if (e.preventDefault) e.preventDefault();
          gastHaltEntfernen(dir);
        };
        knopf.addEventListener('pointerdown', runter);
        knopf.addEventListener('pointerup', hoch);
        knopf.addEventListener('pointercancel', hoch);
        knopf.addEventListener('pointerleave', hoch);
      })(tasten[i]);
    }
    var aktionKnopf = $('online-gast-a');
    if (aktionKnopf) {
      aktionKnopf.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (AL.AUDIO && AL.AUDIO.wecke) { try { AL.AUDIO.wecke(); } catch (er) {} }
        gastAktionSenden();
      });
    }

    window.addEventListener('keydown', panelTaste, true);
    window.addEventListener('keydown', gastTasteRunter, true);
    window.addEventListener('keyup', gastTasteHoch, true);
    window.addEventListener('blur', function () {
      if (gastModus && gastHalt.length) { gastHalt = []; gastRichtungSenden(); }
    });
    // Verbindung verlassen, wenn das Fenster geschlossen wird.
    window.addEventListener('beforeunload', function () {
      try { if (NET.conn && NET.conn.open) NET.conn.send(JSON.stringify({ t: 'ende' })); } catch (e) {}
    });
  }

  // Regelmäßig Spielbild senden (nur Host) und aufräumen.
  setInterval(function () {
    try { hostBildSenden(); } catch (e) {}
  }, 45);

  NET.info = function () {
    var pc = (NET.conn && NET.conn.peerConnection) ? NET.conn.peerConnection : null;
    return {
      rolle: NET.rolle, raumCode: NET.raumCode, verbunden: NET.verbunden,
      framesGesendet: NET.framesGesendet, framesEmpfangen: NET.framesEmpfangen,
      letzteFrameGroesse: NET.letzteFrameGroesse, letzterFrameZeit: NET.letzterFrameZeit,
      remoteHalt: NET._remoteHalt.slice(), gastModus: gastModus, gastGetrennt: gastGetrennt,
      gastVersuche: gastVersuche, turnVorhanden: NET.turnVorhanden,
      p2Bereit: !!(AL.W && AL.W.p2),
      p2: (AL.W && AL.W.p2) ? { tx: AL.W.p2.tx, ty: AL.W.p2.ty } : null,
      iceState: pc ? pc.iceConnectionState : '', connectionState: pc ? pc.connectionState : '',
      peerVorhanden: typeof window.Peer === 'function'
    };
  };

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', einrichten);
  else einrichten();
})();
