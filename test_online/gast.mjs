// Vorübergehender Online-Test: startet einen Gast in einem anderen Netzwerk
// (GitHub-Actions-Runner) und tritt dem Raum aus test_online/params.json bei.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BRANCH = 'freebuff/923babeffbd9ec9e77a07510';
const TOPIC = 'https://ntfy.sh/auraland-a1-923babe';
async function melde(text) {
  const zeile = '[' + new Date().toISOString() + '] ' + text;
  console.log(zeile);
  try {
    await fetch(TOPIC, { method: 'POST', body: zeile.slice(0, 3500), signal: AbortSignal.timeout(5000) });
  } catch (e) {}
}
await melde('Gast-Skript gestartet');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8'
};

// Raumcode frisch aus dem Branch holen (git fetch umgeht CDN-Caches).
await melde('Suche Raumcode in test_online/params.json ...');
let params = null;
for (let i = 0; i < 120; i++) {
  try {
    execFileSync('git', ['fetch', '--depth=1', 'origin', BRANCH], { cwd: ROOT, stdio: 'ignore', timeout: 15000 });
    const text = execFileSync('git', ['show', 'FETCH_HEAD:test_online/params.json'], { cwd: ROOT, encoding: 'utf8', timeout: 5000 });
    const p = JSON.parse(text);
    if (p && p.code && /^[A-Z0-9]{6}$/.test(p.code)) { params = p; break; }
  } catch (e) {}
  await new Promise((r) => setTimeout(r, 2000));
}
if (!params) {
  await melde('FEHLER: Kein Raumcode in test_online/params.json gefunden.');
  process.exit(1);
}
await melde('Testparameter: ' + JSON.stringify(params));
const relay = !!params.relay;

// Spiel lokal über einen kleinen HTTP-Server bereitstellen.
const server = http.createServer((req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const datei = path.resolve(ROOT, '.' + p);
    if (!datei.startsWith(ROOT) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) {
      res.writeHead(404); res.end('nicht gefunden'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(datei).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(datei).pipe(res);
  } catch (e) {
    res.writeHead(500); res.end('Fehler');
  }
});
await new Promise((resolve) => server.listen(8123, '127.0.0.1', resolve));
await melde('Lokaler Spielserver läuft.');

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
} catch (e) {
  await melde('FEHLER Browserstart: ' + String(e && e.stack ? e.stack : e));
  process.exit(1);
}
await melde('Chromium gestartet.');
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => logs.push(m.type() + ': ' + m.text()));
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
page.on('requestfailed', (req) => logs.push('requestfailed: ' + req.url() + ' ' + ((req.failure() || {}).errorText || '')));

// WebSocket-Auftritte der Seite protokollieren (nur Diagnose).
await page.addInitScript(() => {
  const OrigWS = window.WebSocket;
  if (!OrigWS) return;
  function LogWS(url, protocols) {
    console.log('TEST_WS_OPENING ' + url);
    const ws = protocols !== undefined ? new OrigWS(url, protocols) : new OrigWS(url);
    if (ws && ws.addEventListener) {
      ws.addEventListener('open', () => console.log('TEST_WS_OPEN ' + url));
      ws.addEventListener('error', () => console.log('TEST_WS_ERROR ' + url));
      ws.addEventListener('close', (e) => console.log('TEST_WS_CLOSE ' + url + ' code=' + e.code + ' reason=' + e.reason));
    }
    return ws;
  }
  LogWS.prototype = OrigWS.prototype;
  LogWS.CONNECTING = OrigWS.CONNECTING; LogWS.OPEN = OrigWS.OPEN;
  LogWS.CLOSING = OrigWS.CLOSING; LogWS.CLOSED = OrigWS.CLOSED;
  Object.setPrototypeOf(LogWS, OrigWS);
  window.WebSocket = LogWS;
});

// Im Relay-Test werden alle WebRTC-Verbindungen auf TURN beschränkt.
if (relay) {
  await page.addInitScript(() => {
    const Orig = window.RTCPeerConnection;
    if (!Orig) return;
    function Patched(config, ...rest) {
      const c = Object.assign({}, config || {});
      c.iceTransportPolicy = 'relay';
      return new Orig(c, ...rest);
    }
    Patched.prototype = Orig.prototype;
    Object.setPrototypeOf(Patched, Orig);
    window.RTCPeerConnection = Patched;
  });
}

async function aufraeumen(code) {
  try { await browser.close(); } catch (e) {}
  try { server.close(); } catch (e) {}
  process.exit(code);
}

try {
  await melde('Lade Spielseite …');
  await page.goto('http://127.0.0.1:8123/spiel/index.html?test=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
  await melde('Spielseite geladen.');
  await page.waitForFunction(() => window.AL && AL.NET && AL.NET.gastBeitreten, null, { timeout: 30000 });
  await melde('AL.NET bereit, trete Raum ' + params.code + ' bei (relay=' + relay + ').');
  await page.waitForTimeout(500);
  await page.evaluate((c) => AL.NET.gastBeitreten(c), params.code);

  let info = null;
  const diag = [];
  async function sammleDiag(label) {
    const d = await page.evaluate(async () => {
      const out = {
        info: AL.NET.info(),
        panelStatus: (document.getElementById('online-status') || {}).textContent || '',
        gastStatus: (document.getElementById('online-gast-status') || {}).textContent || '',
        gastFensterHidden: (document.getElementById('online-gast') || {}).hidden,
        peerDisconnected: AL.NET.peer ? AL.NET.peer.disconnected : null
      };
      const pc = AL.NET.conn && AL.NET.conn.peerConnection;
      if (pc) {
        out.pc = { ice: pc.iceConnectionState, conn: pc.connectionState, sig: pc.signalingState, gather: pc.iceGatheringState };
        const s = await pc.getStats();
        const cands = []; const pairs = [];
        s.forEach((r) => {
          if (r.type === 'local-candidate' || r.type === 'remote-candidate') cands.push({ side: r.type, type: r.candidateType, proto: r.protocol, port: r.port, url: r.url || '' });
          if (r.type === 'candidate-pair') pairs.push({ state: r.state, nominated: r.nominated, selected: r.selected });
        });
        out.cands = cands; out.pairs = pairs;
      }
      return out;
    });
    d.label = label;
    diag.push(d);
  }
  for (let i = 0; i < 70; i++) {
    await page.waitForTimeout(500);
    info = await page.evaluate(() => AL.NET.info());
    if (i === 9 || i === 29 || i === 48) await sammleDiag('t+' + ((i + 1) * 0.5) + 's');
    if (info.verbunden && info.framesEmpfangen >= 6) break;
  }
  if (!info || !info.verbunden || info.framesEmpfangen < 6) {
    await sammleDiag('ende');
    const relevant = logs.filter((l) => !/AudioContext/.test(l)).slice(-15);
    await melde('FEHLER: keine Verbindung oder keine Bilder ' + JSON.stringify({ relay, diag, logs: relevant }));
    await aufraeumen(1);
  }
  await melde('Verbunden, Bilder empfangen: ' + info.framesEmpfangen);

  const stats = await page.evaluate(async () => {
    const pc = AL.NET.conn && AL.NET.conn.peerConnection;
    if (!pc) return null;
    const s = await pc.getStats();
    const cands = {};
    const pairs = [];
    s.forEach((r) => {
      if (r.type === 'local-candidate' || r.type === 'remote-candidate') cands[r.id] = r;
      if (r.type === 'candidate-pair') pairs.push(r);
    });
    const sel = pairs.find((p) => p.selected || (p.state === 'succeeded' && p.nominated)) || pairs.find((p) => p.state === 'succeeded');
    return {
      ice: pc.iceConnectionState,
      connState: pc.connectionState,
      pair: sel ? {
        state: sel.state,
        nominated: !!sel.nominated,
        localType: (cands[sel.localCandidateId] || {}).candidateType,
        remoteType: (cands[sel.remoteCandidateId] || {}).candidateType
      } : null
    };
  });

  // Spieler 2 läuft nach rechts.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1600);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(400);
  const nachher = await page.evaluate(() => AL.NET.info());
  await melde('ERFOLG ' + JSON.stringify({ relay, info: nachher, stats, logs: logs.slice(-8) }));

  // Verbindung kurz offen halten, damit der Host den Relay-Typ prüfen kann.
  await page.waitForTimeout(Number(params.keepOpenMs || 15000));
  await aufraeumen(0);
} catch (e) {
  await melde('FEHLER im Test: ' + String(e && e.stack ? e.stack : e));
  await melde('Logs: ' + JSON.stringify(logs.slice(-25)));
  await aufraeumen(1);
}
