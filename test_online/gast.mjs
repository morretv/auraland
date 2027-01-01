// Vorübergehender Online-Test: startet einen Gast in einem anderen Netzwerk
// (GitHub-Actions-Runner) und tritt dem Raum aus test_online/params.json bei.
import { chromium } from 'playwright';

const RAW = 'https://raw.githubusercontent.com/morretv/auraland/freebuff/923babeffbd9ec9e77a07510/test_online/params.json';
let params = null;
for (let i = 0; i < 150; i++) {
  try {
    const r = await fetch(RAW + '?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) {
      const p = await r.json();
      if (p && p.code && /^[A-Z0-9]{6}$/.test(p.code)) { params = p; break; }
    }
  } catch (e) {}
  await new Promise((r) => setTimeout(r, 2000));
}
if (!params) {
  console.error('FEHLER: Kein Raumcode in test_online/params.json gefunden.');
  process.exit(1);
}
console.log('Testparameter:', JSON.stringify(params));
const relay = !!params.relay;
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => logs.push(m.type() + ': ' + m.text()));
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));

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

await page.goto('http://127.0.0.1:8123/spiel/index.html?test=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.AL && AL.NET && AL.NET.gastBeitreten, null, { timeout: 30000 });
await page.waitForTimeout(500);
await page.evaluate((c) => AL.NET.gastBeitreten(c), params.code);

let info = null;
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(500);
  info = await page.evaluate(() => AL.NET.info());
  if (info.verbunden && info.framesEmpfangen >= 6) break;
}
if (!info || !info.verbunden || info.framesEmpfangen < 6) {
  const status = await page.locator('#online-gast-status').textContent().catch(() => '');
  console.error('FEHLER: keine Verbindung oder keine Bilder', JSON.stringify({ relay, info, status, logs: logs.slice(-25) }));
  await browser.close();
  process.exit(1);
}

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
console.log('ERFOLG', JSON.stringify({ relay, info: nachher, stats, logs: logs.slice(-8) }));

// Verbindung kurz offen halten, damit der Host den Relay-Typ prüfen kann.
await page.waitForTimeout(Number(params.keepOpenMs || 15000));
await browser.close();
