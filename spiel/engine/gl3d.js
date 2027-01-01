/* Auraland – echter 3D-Renderer mit WebGL (ab Gen 6 / 3 Orden).
   Zeichnet die Oberwelt als dreidimensionale Welt mit Kamera, Häusern, Bäumen,
   Wasser, Figuren und Auramon und den Kampf als 3D-Arena.
   Kein externes Werkzeug, keine Bibliothek – reines WebGL 1.

   Aufbau:
   - Ein kleiner Shader mit Licht, Nebel, Wasserwellen und Transparenz.
   - Feste Karte (Boden, Häuser, Bäume, Kristalle, Wasser) als ein Puffer.
   - Bewegliche Dinge (Held, NPCs, Partner, Felsen, Gegenstände) je Bild.
   - Matrizen und Low-Poly-Körper werden hier selbst berechnet. */
(function () {
  'use strict';
  var AL = window.AL = window.AL || {};

  var BREITE = 800, HOEHE = 450;   // interne 3D-Auflösung (wird auf 480x270 verkleinert)
  var gl = null, leinwand = null, prog = null, U = {};
  var statPuffer = null, dynPuffer = null, statDaten = null, statAnzahl = 0;
  var bereit = false, versucht = false;
  var statSchluessel = '';
  var kamera = { x: 0, z: 0, karte: null };

  /* ---------- Farbhelfer ---------- */
  function hex(h) {
    if (Array.isArray(h)) return h;
    h = String(h || '#ffffff').replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var n = parseInt(h, 16);
    if (!isFinite(n)) return [1, 1, 1];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function hell(c, f) { return [Math.min(1, c[0] * f + (f - 1) * 0.15), Math.min(1, c[1] * f + (f - 1) * 0.15), Math.min(1, c[2] * f + (f - 1) * 0.15)]; }
  function dunkel(c, f) { return [c[0] * f, c[1] * f, c[2] * f]; }
  var WEISS = [1, 1, 1], DUNKEL = [0.10, 0.09, 0.16];

  /* ---------- Farbklima je Landschaft ---------- */
  var BIOME = {
    wiese:   { himmel1: '#4f9fe8', himmel2: '#c8ecff', boden: '#6cbb4b', gras: '#4f9f3d', weg: '#d9b778', pflaster: '#b9b3a8', sand: '#e6d29a', schnee: '#eef5ff', asche: '#7a5a4a', moos: '#4f8a5c', wasser: '#3f8fd8', baum1: '#2f8a45', baum2: '#4fb35a', stamm: '#7a5233', fels: '#8d929c', dachA: '#d85848', dachB: '#4f78c8', nebel: '#bfe4ff', licht: [0.95, 0.9, 0.78] },
    wald:    { himmel1: '#3f8ad0', himmel2: '#bfe4d8', boden: '#4f9a4a', gras: '#3f8540', weg: '#c8a66a', pflaster: '#a9a595', sand: '#d8c48a', schnee: '#eef5ff', asche: '#6a5040', moos: '#3f7f4c', wasser: '#3a82c8', baum1: '#1f6e3a', baum2: '#2f9448', stamm: '#6a4528', fels: '#7f8490', dachA: '#b8503c', dachB: '#3f6a9a', nebel: '#cfe8d8', licht: [0.9, 0.9, 0.74] },
    klippe:  { himmel1: '#3f8fe0', himmel2: '#d8f2ff', boden: '#7fb86a', gras: '#5f9f52', weg: '#d8c088', pflaster: '#b8b4aa', sand: '#eed9a0', schnee: '#f2f7ff', asche: '#8a6a50', moos: '#5a8f60', wasser: '#2f8fe0', baum1: '#2f8a55', baum2: '#4fb070', stamm: '#7a5a3a', fels: '#9a9ca8', dachA: '#e0624a', dachB: '#3f88c8', nebel: '#c8ecff', licht: [0.98, 0.93, 0.8] },
    meer:    { himmel1: '#2f8ee0', himmel2: '#d0f0ff', boden: '#dcc68f', gras: '#6aa860', weg: '#e2c890', pflaster: '#c8c2b4', sand: '#f0dca4', schnee: '#f2f7ff', asche: '#8a6a50', moos: '#4f8a5c', wasser: '#2f86e0', baum1: '#3f9a68', baum2: '#5fbf80', stamm: '#8a6a45', fels: '#9a9ca8', dachA: '#e06a50', dachB: '#3f78c0', nebel: '#c8f0ff', licht: [1.0, 0.95, 0.82] },
    schnee:  { himmel1: '#7fb4e8', himmel2: '#e8f4ff', boden: '#e8f2ff', gras: '#cfe4f5', weg: '#b8c8dc', pflaster: '#b8c4d4', sand: '#d8e2ec', schnee: '#ffffff', asche: '#8a94a8', moos: '#8aa8b8', wasser: '#5f9fe0', baum1: '#2f7f6a', baum2: '#4fa890', stamm: '#6a5038', fels: '#9aa8b8', dachA: '#b85a50', dachB: '#4f6f9a', nebel: '#e4f2ff', licht: [0.86, 0.93, 1.0] },
    glut:    { himmel1: '#8a3a3a', himmel2: '#ffb070', boden: '#8a5a48', gras: '#9a5a40', weg: '#a87858', pflaster: '#8a7a72', sand: '#b88a60', schnee: '#d8c8c0', asche: '#5a3a32', moos: '#6a4a3e', wasser: '#e0603a', baum1: '#8a3a2a', baum2: '#c85a30', stamm: '#4a2a22', fels: '#5a3a34', dachA: '#c84a30', dachB: '#6a3a4a', nebel: '#e8a078', licht: [1.0, 0.82, 0.62] },
    fels:    { himmel1: '#5f88b8', himmel2: '#e0d8c8', boden: '#b0a48e', gras: '#8a9a6a', weg: '#c8b898', pflaster: '#b0a898', sand: '#d0bc98', schnee: '#e8e4dc', asche: '#7a6a5a', moos: '#7a8a60', wasser: '#5a8ab8', baum1: '#4f7a4a', baum2: '#6a9a5a', stamm: '#7a5a3a', fels: '#9a9080', dachA: '#9a5a40', dachB: '#5a6a8a', nebel: '#e0d8c8', licht: [1.0, 0.92, 0.8] },
    schatten: { himmel1: '#2a2550', himmel2: '#8a6ac8', boden: '#4a4268', gras: '#3f3860', weg: '#6a6088', pflaster: '#5a5278', sand: '#6a6088', schnee: '#c8c0e8', asche: '#3a3250', moos: '#3a3858', wasser: '#5a4a9a', baum1: '#3a2f68', baum2: '#5a4890', stamm: '#3a2c48', fels: '#4a4268', dachA: '#8a4a9a', dachB: '#4a5aa8', nebel: '#9a88d8', licht: [0.78, 0.72, 1.0] },
    himmel:  { himmel1: '#5f9ae8', himmel2: '#f4f0ff', boden: '#bfe0f0', gras: '#8fd0d8', weg: '#e8e0c8', pflaster: '#d8d4e8', sand: '#f0e4c0', schnee: '#ffffff', asche: '#b0a8c8', moos: '#8fc8c8', wasser: '#7fc0f8', baum1: '#5fbfb0', baum2: '#8fe0d0', stamm: '#a89878', fels: '#bfc4e0', dachA: '#e8b84a', dachB: '#6a9ae0', nebel: '#f0f4ff', licht: [1.0, 0.97, 0.9] }
  };
  function biomeDaten(biome) { return BIOME[biome] || BIOME.wiese; }

  /* ---------- WebGL starten ---------- */
  function shader(typ, quelle) {
    var s = gl.createShader(typ);
    gl.shaderSource(s, quelle); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('3D-Shader:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  function starte() {
    if (versucht) return bereit;
    versucht = true;
    try {
      leinwand = document.createElement('canvas');
      leinwand.width = BREITE; leinwand.height = HOEHE;
      var opt = { alpha: true, antialias: true, premultipliedAlpha: false };
      gl = leinwand.getContext('webgl', opt) || leinwand.getContext('experimental-webgl', opt);
      if (!gl) return false;
      var vs = shader(gl.VERTEX_SHADER, [
        'attribute vec3 aPos; attribute vec3 aNor; attribute vec3 aCol; attribute float aWelle; attribute float aAlpha;',
        'uniform mat4 uProj; uniform mat4 uView; uniform float uZeit;',
        'varying vec3 vNor; varying vec3 vCol; varying vec3 vPos; varying float vAlpha;',
        'void main(){',
        '  vec3 p = aPos;',
        '  if(aWelle > 0.0){',
        '    p.y += (sin(uZeit * 2.0 + p.x * 1.1 + p.z * 0.9) + sin(uZeit * 1.35 + p.z * 1.7)) * 0.045 * aWelle;',
        '  }',
        '  vNor = aNor; vCol = aCol; vPos = p; vAlpha = aAlpha;',
        '  gl_Position = uProj * uView * vec4(p, 1.0);',
        '}'
      ].join('\n'));
      var fs = shader(gl.FRAGMENT_SHADER, [
        'precision mediump float;',
        'varying vec3 vNor; varying vec3 vCol; varying vec3 vPos; varying float vAlpha;',
        'uniform vec3 uLicht; uniform vec3 uKamera; uniform vec3 uFog; uniform float uFogStart; uniform float uFogEnd; uniform float uHemi;',
        'void main(){',
        '  vec3 n = normalize(vNor);',
        '  float d = max(dot(n, normalize(uLicht)), 0.0);',
        '  float hem = 0.5 + 0.5 * n.y;',
        '  vec3 col = vCol * (0.50 + d * 0.66) + vec3(0.10, 0.11, 0.16) * uHemi * hem;',
        '  float dist = length(vPos - uKamera);',
        '  float f = clamp((dist - uFogStart) / (uFogEnd - uFogStart), 0.0, 1.0);',
        '  col = mix(col, uFog, f * 0.94);',
        '  gl_FragColor = vec4(col, vAlpha * (1.0 - f * 0.45));',
        '}'
      ].join('\n'));
      if (!vs || !fs) return false;
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('3D-Programm:', gl.getProgramInfoLog(prog));
        return false;
      }
      ['aPos', 'aNor', 'aCol', 'aWelle', 'aAlpha'].forEach(function (n) { U[n] = gl.getAttribLocation(prog, n); });
      ['uProj', 'uView', 'uZeit', 'uLicht', 'uKamera', 'uFog', 'uFogStart', 'uFogEnd', 'uHemi'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      statPuffer = gl.createBuffer(); dynPuffer = gl.createBuffer();
      bereit = true;
    } catch (e) {
      console.warn('3D nicht verfügbar:', e);
      bereit = false;
    }
    return bereit;
  }

  /* ---------- Matrizen ---------- */
  function persp(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }
  function lookAt(eye, center, up) {
    var zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    var zl = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    var xl = Math.sqrt(xx * xx + xy * xy + xz * xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1
    ]);
  }

  /* ---------- Geometrie (alles landet in einem Zahlenfeld) ---------- */
  // Ein Vertex: x,y,z, nx,ny,nz, r,g,b, welle, alpha  (11 Zahlen)
  function ecke(a, p, n, c, welle, alpha) {
    a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], welle || 0, alpha == null ? 1 : alpha);
  }
  function viereck(a, p0, p1, p2, p3, n, c, welle, alpha) {
    ecke(a, p0, n, c, welle, alpha); ecke(a, p1, n, c, welle, alpha); ecke(a, p2, n, c, welle, alpha);
    ecke(a, p0, n, c, welle, alpha); ecke(a, p2, n, c, welle, alpha); ecke(a, p3, n, c, welle, alpha);
  }
  function dreieck(a, p0, p1, p2, n, c, alpha) {
    ecke(a, p0, n, c, 0, alpha); ecke(a, p1, n, c, 0, alpha); ecke(a, p2, n, c, 0, alpha);
  }
  function normal(p0, p1, p2) {
    var ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    var vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    return [nx / l, ny / l, nz / l];
  }
  function kasten(a, cx, y0, cz, w, h, d, col, opt) {
    opt = opt || {};
    var yaw = opt.yaw || 0, co = Math.cos(yaw), si = Math.sin(yaw);
    var alpha = opt.alpha == null ? 1 : opt.alpha;
    function P(x, y, z) { return [cx + x * co + z * si, y, cz - x * si + z * co]; }
    function N(x, z) { return [x * co + z * si, 0, -x * si + z * co]; }
    var x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2, y1 = y0 + h;
    var top = opt.top || col;
    viereck(a, P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), [0, 1, 0], top, 0, alpha);
    viereck(a, P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), N(0, 1), dunkel(col, 0.96), 0, alpha);
    viereck(a, P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), N(0, -1), dunkel(col, 0.82), 0, alpha);
    viereck(a, P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), N(1, 0), dunkel(col, 0.88), 0, alpha);
    viereck(a, P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), N(-1, 0), dunkel(col, 0.86), 0, alpha);
  }
  // Giebel-Dach: First läuft in x-Richtung, Traufe in z-Richtung.
  function dach(a, cx, y0, cz, w, d, h, col, opt) {
    opt = opt || {};
    var yaw = opt.yaw || 0, co = Math.cos(yaw), si = Math.sin(yaw);
    function P(x, y, z) { return [cx + x * co + z * si, y, cz - x * si + z * co]; }
    var x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2, yr = y0 + h;
    var vl = P(x0, y0, z1), vr = P(x1, y0, z1), hl = P(x0, yr, 0), hr = P(x1, yr, 0);
    var vl2 = P(x0, y0, z0), vr2 = P(x1, y0, z0);
    viereck(a, vl, vr, hr, hl, normal(vl, vr, hr), col, 0, 1);
    viereck(a, vr2, vl2, hl, hr, normal(vr2, vl2, hl), dunkel(col, 0.82), 0, 1);
    dreieck(a, vl2, vl, hl, normal(vl2, vl, hl), dunkel(col, 0.9), 1);
    dreieck(a, vr, vr2, hr, normal(vr, vr2, hr), dunkel(col, 0.9), 1);
  }
  function kugel(a, cx, cy, cz, rx, ry, rz, col, alpha, seg, ring) {
    seg = seg || 7; ring = ring || 4;
    var i, j;
    for (i = 0; i < ring; i++) {
      var b0 = -Math.PI / 2 + Math.PI * i / ring, b1 = -Math.PI / 2 + Math.PI * (i + 1) / ring;
      for (j = 0; j < seg; j++) {
        var a0 = 2 * Math.PI * j / seg, a1 = 2 * Math.PI * (j + 1) / seg;
        var p00 = [cx + Math.cos(b0) * Math.cos(a0) * rx, cy + Math.sin(b0) * ry, cz + Math.cos(b0) * Math.sin(a0) * rz];
        var p10 = [cx + Math.cos(b0) * Math.cos(a1) * rx, cy + Math.sin(b0) * ry, cz + Math.cos(b0) * Math.sin(a1) * rz];
        var p11 = [cx + Math.cos(b1) * Math.cos(a1) * rx, cy + Math.sin(b1) * ry, cz + Math.cos(b1) * Math.sin(a1) * rz];
        var p01 = [cx + Math.cos(b1) * Math.cos(a0) * rx, cy + Math.sin(b1) * ry, cz + Math.cos(b1) * Math.sin(a0) * rz];
        var n = [0, 0, 1];
        try { n = normal(p00, p10, p11); } catch (e) {}
        // Für eine weiche, kugelige Beleuchtung den Mittelpunkt als Normalenrichtung nehmen.
        var mx = (p00[0] + p11[0]) / 2 - cx, my = (p00[1] + p11[1]) / 2 - cy, mz = (p00[2] + p11[2]) / 2 - cz;
        var ml = Math.sqrt(mx * mx + my * my + mz * mz) || 1;
        n = [mx / ml, my / ml, mz / ml];
        ecke(a, p00, n, col, 0, alpha); ecke(a, p10, n, col, 0, alpha); ecke(a, p11, n, col, 0, alpha);
        ecke(a, p00, n, col, 0, alpha); ecke(a, p11, n, col, 0, alpha); ecke(a, p01, n, col, 0, alpha);
      }
    }
  }
  function kegel(a, cx, y0, cz, r, h, col, seg, alpha) {
    seg = seg || 7;
    var apex = [cx, y0 + h, cz];
    for (var j = 0; j < seg; j++) {
      var a0 = 2 * Math.PI * j / seg, a1 = 2 * Math.PI * (j + 1) / seg;
      var p0 = [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r];
      var p1 = [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r];
      var n = normal(p0, p1, apex);
      if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
      dreieck(a, p0, p1, apex, n, col, alpha);
    }
  }
  function pyramide(a, cx, y0, cz, halb, h, col, alpha) {
    var apex = [cx, y0 + h, cz];
    var e = [[cx - halb, y0, cz + halb], [cx + halb, y0, cz + halb], [cx + halb, y0, cz - halb], [cx - halb, y0, cz - halb]];
    for (var i = 0; i < 4; i++) {
      var p0 = e[i], p1 = e[(i + 1) % 4];
      var n = normal(p0, p1, apex);
      if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
      dreieck(a, p0, p1, apex, n, col, alpha);
    }
  }
  function oktaeder(a, cx, cy, cz, rx, ry, col, alpha) {
    var o = [cx, cy + ry, cz], u = [cx, cy - ry, cz];
    var m = [[cx + rx, cy, cz], [cx, cy, cz + rx], [cx - rx, cy, cz], [cx, cy, cz - rx]];
    for (var i = 0; i < 4; i++) {
      var p0 = m[i], p1 = m[(i + 1) % 4];
      var n1 = normal(p0, p1, o); if (n1[1] < 0) n1 = [-n1[0], -n1[1], -n1[2]];
      dreieck(a, p0, p1, o, n1, col, alpha);
      var n2 = normal(p1, p0, u); if (n2[1] > 0) n2 = [-n2[0], -n2[1], -n2[2]];
      dreieck(a, p1, p0, u, n2, dunkel(col, 0.85), alpha);
    }
  }
  function zylinder(a, cx, y0, cz, r, h, col, seg, alpha) {
    seg = seg || 10;
    for (var j = 0; j < seg; j++) {
      var a0 = 2 * Math.PI * j / seg, a1 = 2 * Math.PI * (j + 1) / seg;
      var p0 = [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r];
      var p1 = [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r];
      var q0 = [p0[0], y0 + h, p0[2]], q1 = [p1[0], y0 + h, p1[2]];
      var n = [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)];
      viereck(a, p0, p1, q1, q0, n, col, 0, alpha);
    }
  }

  /* ---------- Karte in 3D bauen ---------- */
  function naheLicht(W, x, y) {
    for (var dy = -4; dy <= 4; dy++) {
      for (var dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy > 16) continue;
        var yy = y + dy, xx = x + dx;
        if (yy < 0 || yy >= W.hoehe || xx < 0 || xx >= W.breite) continue;
        if (W.grid[yy][xx] === '*') return true;
      }
    }
    return false;
  }
  function türOffen(W, c) {
    if (c === '2') return W.gruppe1;
    if (c === '4') return W.zeit > 0;
    if (c === 'Q') return W.druck;
    return false;
  }
  function baumFarben(biome) {
    var F = biomeDaten(biome);
    return { stamm: hex(F.stamm), a: hex(F.baum1), b: hex(F.baum2), schnee: biome === 'schnee' };
  }
  function baueBaum(a, cx, cz, bi, x, y) {
    var B = baumFarben(bi);
    var z = AL.kachelZufall ? AL.kachelZufall(x, y, 3) : 0.5;
    var s = 0.86 + z * 0.34;
    kasten(a, cx, 0, cz, 0.24 * s, 1.05 * s, 0.24 * s, B.stamm);
    var breit = (bi === 'wiese' || bi === 'meer' || bi === 'himmel' || bi === 'glut');
    if (breit) {
      kugel(a, cx, 1.55 * s, cz, 0.66 * s, 0.58 * s, 0.66 * s, B.a, 1, 7, 3);
      kugel(a, cx - 0.28 * s, 1.34 * s, cz + 0.14 * s, 0.46 * s, 0.42 * s, 0.46 * s, B.b, 1, 6, 3);
      kugel(a, cx + 0.3 * s, 1.4 * s, cz - 0.12 * s, 0.44 * s, 0.4 * s, 0.44 * s, B.b, 1, 6, 3);
    } else {
      kegel(a, cx, 0.95 * s, cz, 0.62 * s, 1.15 * s, B.a, 7, 1);
      kegel(a, cx, 1.55 * s, cz, 0.48 * s, 1.0 * s, B.b, 7, 1);
      kegel(a, cx, 2.12 * s, cz, 0.32 * s, 0.85 * s, B.a, 7, 1);
    }
    if (B.schnee) {
      kugel(a, cx, 2.5 * s, cz, 0.34 * s, 0.2 * s, 0.34 * s, [0.96, 0.98, 1], 1, 6, 2);
    }
  }
  function baueFels(a, cx, cz, bi, x, y) {
    var F = biomeDaten(bi);
    var z = AL.kachelZufall ? AL.kachelZufall(x, y, 9) : 0.5;
    var col = hex(F.fels);
    var s = 0.82 + z * 0.3;
    kugel(a, cx, 0.26 * s, cz, 0.44 * s, 0.34 * s, 0.4 * s, col, 1, 6, 3);
    kugel(a, cx - 0.16 * s, 0.48 * s, cz + 0.08 * s, 0.28 * s, 0.3 * s, 0.26 * s, hell(col, 1.08), 1, 6, 3);
  }
  function baueKristall(a, cx, cz, col, w, h, alpha) {
    oktaeder(a, cx, 0.2 + h / 2, cz, w, h / 2, col, alpha);
    oktaeder(a, cx + w * 0.7, 0.15 + h * 0.34, cz + w * 0.2, w * 0.55, h * 0.34, dunkel(col, 0.86), alpha);
    oktaeder(a, cx - w * 0.65, 0.15 + h * 0.28, cz - w * 0.15, w * 0.5, h * 0.28, hell(col, 1.12), alpha);
  }
  function baueStatisch(W) {
    var a = [];
    var map = W.map, bi = map.biome || 'wiese', F = biomeDaten(bi);
    var breite = W.breite, hoehe = W.hoehe;
    var stufe = W.stufe != null ? W.stufe : 2;
    var gras = hex(F.gras), boden = hex(F.boden), weg = hex(F.weg), pflaster = hex(F.pflaster);
    var wasser = hex(F.wasser);
    for (var y = 0; y < hoehe; y++) {
      for (var x = 0; x < breite; x++) {
        var c = W.grid[y][x];
        var cx = x + 0.5 - breite / 2, cz = y + 0.5 - hoehe / 2;
        var varianz = AL.kachelZufall ? AL.kachelZufall(x, y, 11) : 0.5;
        var f = 0.93 + varianz * 0.14;
        // Brücken und Aura-Pfade: fehlen, wenn sie nicht aktiv sind (echte Lücke).
        if (c === '=' && !W.gruppe3) continue;
        if (c === '?' && !naheLicht(W, x, y)) continue;

        var bodenCol;
        if (c === '~') bodenCol = null;
        else if (c === 'w') bodenCol = weg;
        else if (c === 'B') bodenCol = hex('#a87848');
        else if (c === 's') bodenCol = hex(F.sand);
        else if (c === 'S' || c === 'E') bodenCol = hex(F.schnee);
        else if (c === 'p') bodenCol = (x + y) % 2 ? pflaster : dunkel(pflaster, 0.94);
        else if (c === 'A') bodenCol = hex(F.asche);
        else if (c === 'm' || c === 'd') bodenCol = hex(F.moos);
        else if (c === 'P' || c === '1' || c === '3' || c === '5') bodenCol = dunkel(pflaster, 0.8);
        else if (c === '=' || c === '?') bodenCol = [0.55, 0.9, 0.98];
        else if (c === ',' ) bodenCol = gras;
        else if ('><^v'.indexOf(c) >= 0) bodenCol = [0.58, 0.82, 0.96];
        else bodenCol = boden;

        if (c === '~') {
          // Wasser: bewegte Fläche, darunter dunkler Grund.
          viereck(a, [cx - 0.52, -0.32, cz - 0.52], [cx + 0.52, -0.32, cz - 0.52], [cx + 0.52, -0.32, cz + 0.52], [cx - 0.52, -0.32, cz + 0.52], [0, 1, 0], [0.08, 0.2, 0.35]);
          viereck(a, [cx - 0.52, -0.08, cz - 0.52], [cx + 0.52, -0.08, cz - 0.52], [cx + 0.52, -0.08, cz + 0.52], [cx - 0.52, -0.08, cz + 0.52], [0, 1, 0], wasser, 1.0, 0.88);
          continue;
        }
        viereck(a, [cx - 0.5, 0, cz - 0.5], [cx + 0.5, 0, cz - 0.5], [cx + 0.5, 0, cz + 0.5], [cx - 0.5, 0, cz + 0.5], [0, 1, 0], hell(bodenCol, f), 0, 1);
        // Leichte Erhöhung für Wege und Brücken
        if (c === 'B' || c === '=' || c === '?') {
          kasten(a, cx, 0, cz, 0.96, 0.12, 0.96, c === 'B' ? hex('#a87848') : [0.5, 0.9, 1.0], { alpha: c === 'B' ? 1 : 0.9 });
        }
        // Hohes Gras: ein paar Halme
        if (c === ',') {
          for (var g = 0; g < 3; g++) {
            var gx = cx + ((g * 37 + x * 13 + y * 7) % 7 - 3) * 0.1;
            var gz = cz + ((g * 53 + x * 5 + y * 11) % 7 - 3) * 0.1;
            kegel(a, gx, 0, gz, 0.07, 0.34 + (g % 2) * 0.1, g % 2 ? gras : hell(gras, 1.14), 4, 1);
          }
        }
        if (c === '1') { kasten(a, cx, 0, cz, 0.5, 0.16, 0.5, [0.3, 0.75, 0.85]); oktaeder(a, cx, 0.42, cz, 0.14, 0.24, [0.55, 0.95, 1.0]); }
        if (c === '3') { kasten(a, cx, 0, cz, 0.5, 0.16, 0.5, [0.85, 0.65, 0.3]); oktaeder(a, cx, 0.42, cz, 0.14, 0.24, [1.0, 0.85, 0.4]); }
        if (c === '5') { kasten(a, cx, 0, cz, 0.5, 0.16, 0.5, [0.5, 0.5, 0.85]); oktaeder(a, cx, 0.42, cz, 0.14, 0.24, [0.7, 0.8, 1.0]); }
        if (c === '+' || c === 'P') {
          var pc = c === '+' ? [0.55, 0.95, 0.9] : [0.7, 0.7, 0.78];
          kasten(a, cx, 0, cz, 0.8, 0.05, 0.8, pc);
          if (c === '+') { oktaeder(a, cx, 0.3, cz, 0.12, 0.2, [0.8, 1.0, 0.95], 0.9); }
        }
        // Tore
        if (c === '2' || c === '4' || c === 'Q') {
          var offen = türOffen(W, c);
          var gc = c === '2' ? [0.4, 0.85, 1.0] : c === '4' ? [1.0, 0.72, 0.35] : [0.75, 0.65, 0.55];
          if (offen) {
            kasten(a, cx, 0, cz - 0.42, 0.9, 1.9, 0.14, dunkel(gc, 0.7));
            kasten(a, cx, 0, cz + 0.42, 0.9, 1.9, 0.14, dunkel(gc, 0.7));
          } else {
            kasten(a, cx, 0, cz, 0.92, 2.15, 0.36, gc);
            oktaeder(a, cx, 2.45, cz, 0.24, 0.35, hell(gc, 1.1));
          }
        }
        if (c === '*') { baueKristall(a, cx, cz, [1.0, 0.93, 0.55], 0.3, 1.7); }
        if (c === 'K') { baueKristall(a, cx, cz, [0.4, 0.9, 1.0], 0.42, 2.3); kasten(a, cx, 0, cz, 0.7, 0.3, 0.7, [0.55, 0.57, 0.68]); }
        if (c === 'I') { kasten(a, cx, 0, cz, 0.46, 2.4, 0.46, [0.62, 0.7, 0.82]); oktaeder(a, cx, 2.65, cz, 0.18, 0.3, [0.6, 0.95, 1.0]); }
        if (c === 'L') {
          kasten(a, cx, 0, cz, 0.13, 1.55, 0.13, [0.32, 0.3, 0.36]);
          kasten(a, cx, 1.55, cz, 0.34, 0.3, 0.34, [1.0, 0.86, 0.45], { top: [1.0, 0.96, 0.72] });
          pyramide(a, cx, 1.85, cz, 0.25, 0.2, [0.25, 0.24, 0.3]);
        }
        if (c === 'T') baueBaum(a, cx, cz, bi, x, y);
        if (c === 'F') baueFels(a, cx, cz, bi, x, y);
        if (c === 'V') {
          var vc = [0.32, 0.16, 0.14];
          kugel(a, cx, 0.32, cz, 0.46, 0.4, 0.44, vc, 1, 6, 3);
          kugel(a, cx, 0.62, cz, 0.14, 0.16, 0.14, [1.0, 0.45, 0.15], 1, 5, 2);
        }
        if (c === 'Z') {
          kasten(a, cx - 0.38, 0, cz, 0.1, 0.8, 0.1, [0.55, 0.4, 0.26]);
          kasten(a, cx + 0.38, 0, cz, 0.1, 0.8, 0.1, [0.55, 0.4, 0.26]);
          kasten(a, cx, 0.42, cz, 0.88, 0.09, 0.08, [0.72, 0.55, 0.36]);
          kasten(a, cx, 0.68, cz, 0.88, 0.09, 0.08, [0.72, 0.55, 0.36]);
        }
        // Häuser, Arenen, Türme
        var wand = [0.9, 0.86, 0.78];
        if (bi === 'schnee') wand = [0.8, 0.86, 0.94];
        else if (bi === 'glut') wand = [0.62, 0.45, 0.4];
        else if (bi === 'schatten') wand = [0.45, 0.42, 0.62];
        else if (bi === 'himmel') wand = [0.88, 0.9, 0.98];
        var dachA = hex(F.dachA), dachB = hex(F.dachB);
        var dCol = ((x * 7 + y * 13) % 5 < 2) ? dachA : dachB;
        if (c === 'H' || c === 'h' || c === 'D') {
          kasten(a, cx, 0, cz, 0.98, 1.72, 0.98, wand);
          // Fachwerk
          kasten(a, cx, 1.3, cz + 0.495, 0.98, 0.1, 0.03, [0.42, 0.3, 0.22]);
          if (c === 'h') {
            kasten(a, cx, 0.85, cz + 0.5, 0.42, 0.46, 0.04, [0.36, 0.34, 0.42]);
            kasten(a, cx, 0.9, cz + 0.52, 0.3, 0.36, 0.03, [1.0, 0.86, 0.5], { top: [1.0, 0.92, 0.65] });
            kasten(a, cx, 0.85, cz - 0.5, 0.42, 0.46, 0.04, [0.36, 0.34, 0.42]);
          }
          if (c === 'D') {
            kasten(a, cx, 0, cz + 0.5, 0.46, 1.05, 0.05, [0.42, 0.28, 0.18]);
            kasten(a, cx + 0.15, 0.5, cz + 0.54, 0.08, 0.08, 0.04, [1.0, 0.82, 0.35]);
          }
        }
        if (c === 'R') {
          // Dächer: Giebel in x-Richtung, aneinander gereiht wie ein richtiges Dach.
          dach(a, cx, 1.7, cz, 1.0, 1.08, 1.1, dCol);
          if (varianz > 0.78) kasten(a, cx, 2.75, cz, 0.28, 0.5, 0.28, dunkel(wand, 0.82));
        }
        if (c === 'W' || c === 'X' || c === 'Y') {
          var wc = bi === 'himmel' ? [0.9, 0.86, 0.72] : [0.82, 0.78, 0.7];
          if (c === 'W') kasten(a, cx, 0, cz, 1.0, 2.6, 1.0, wc);
          if (c === 'Y') {
            kasten(a, cx, 0, cz, 1.0, 2.6, 1.0, wc);
            kasten(a, cx, 0, cz + 0.51, 0.52, 1.3, 0.05, [0.3, 0.25, 0.36]);
            kasten(a, cx, 1.3, cz + 0.53, 0.1, 0.1, 0.04, [1.0, 0.85, 0.4]);
          }
          if (c === 'X') {
            dach(a, cx, 2.6, cz, 1.06, 1.1, 1.0, [0.85, 0.62, 0.25]);
            oktaeder(a, cx, 3.95, cz, 0.16, 0.3, [1.0, 0.9, 0.55]);
          }
        }
        if (c === 'C' || c === 'U' || c === 'J') {
          var tc = [0.82, 0.88, 0.96];
          if (c === 'C') kasten(a, cx, 0, cz, 1.0, 3.6, 1.0, tc);
          if (c === 'J') {
            kasten(a, cx, 0, cz, 1.0, 3.6, 1.0, tc);
            kasten(a, cx, 0, cz + 0.51, 0.5, 1.35, 0.05, [0.32, 0.3, 0.42]);
          }
          if (c === 'U') pyramide(a, cx, 3.6, cz, 0.74, 1.9, [0.42, 0.52, 0.82]);
          if ((c === 'C' || c === 'J') && (y % 2 === 0)) {
            kasten(a, cx, 1.8, cz + 0.52, 0.26, 0.5, 0.04, [0.36, 0.34, 0.42]);
            kasten(a, cx, 1.86, cz + 0.54, 0.18, 0.36, 0.03, [1.0, 0.9, 0.6], { top: [1.0, 0.95, 0.7] });
          }
        }
        if ('><^v'.indexOf(c) >= 0) {
          var wc2 = [0.65, 0.9, 1.0];
          var wx = c === '>' ? cx + 0.12 : c === '<' ? cx - 0.12 : cx;
          var wz = c === 'v' ? cz + 0.12 : c === '^' ? cz - 0.12 : cz;
          kasten(a, wx, 0.04, wz, c === '>' || c === '<' ? 0.4 : 0.12, 0.06, c === 'v' || c === '^' ? 0.4 : 0.12, wc2, { alpha: 0.75 });
        }
      }
    }
    // Kartenrand: niedrige Mauer aus Fels, damit die Welt nicht ins Leere kippt.
    var randCol = dunkel(hex(F.fels), 0.82);
    for (var rx = 0; rx < breite; rx++) {
      kasten(a, rx + 0.5 - breite / 2, -0.4, -0.5 - hoehe / 2, 1.02, 1.0, 0.6, randCol);
      kasten(a, rx + 0.5 - breite / 2, -0.4, hoehe + 0.5 - hoehe / 2, 1.02, 1.0, 0.6, randCol);
    }
    for (var rz = 0; rz < hoehe; rz++) {
      kasten(a, -0.5 - breite / 2, -0.4, rz + 0.5 - hoehe / 2, 0.6, 1.0, 1.02, randCol);
      kasten(a, breite + 0.5 - breite / 2, -0.4, rz + 0.5 - hoehe / 2, 0.6, 1.0, 1.02, randCol);
    }
    void stufe;
    statDaten = new Float32Array(a);
    statAnzahl = statDaten.length / 11;
    try {
      gl.bindBuffer(gl.ARRAY_BUFFER, statPuffer);
      gl.bufferData(gl.ARRAY_BUFFER, statDaten, gl.STATIC_DRAW);
    } catch (e) { statAnzahl = 0; }
  }

  /* ---------- Menschen und Auramon als 3D-Figuren ---------- */
  function yawAusBlick(b) {
    return b === 'right' ? Math.PI / 2 : b === 'left' ? -Math.PI / 2 : b === 'up' ? Math.PI : 0;
  }
  function schattenFleck(a, x, z, r, alpha) {
    kugel(a, x, 0.035, z, r, 0.035, r * 0.72, DUNKEL, alpha == null ? 0.28 : alpha, 7, 1);
  }
  // Eine Person aus Kopf, Körper, Armen und Beinen. Farben wie in AL.FIGUREN.
  function mensch(a, x, z, blick, farbCode, opt) {
    opt = opt || {};
    var R = (AL.FIGUREN && AL.FIGUREN[farbCode]) || (AL.FIGUREN && AL.FIGUREN.dorf_m) || {};
    var yaw = yawAusBlick(blick);
    var co = Math.cos(yaw), si = Math.sin(yaw);
    var s = (R.klein ? 0.8 : 1.0) * (opt.scale || 1);
    var phase = opt.phase == null ? 0 : opt.phase;
    var lauf = opt.laeuft ? 1 : 0;
    var bob = lauf ? Math.abs(Math.sin(phase * Math.PI * 2)) * 0.05 * s : Math.sin(AL.zeit / 520 + x * 1.3) * 0.012;
    var schwung = lauf ? Math.sin(phase * Math.PI * 2) * 0.15 * s : 0;
    var haut = hex(R.haut || '#f0c8a0');
    var haar = hex(R.haar || '#5a4030');
    var oben = hex(R.oben || '#4f7aa8');
    var unten = hex(R.unten || '#3a3f58');
    var schuh = [0.25, 0.2, 0.22];
    schattenFleck(a, x, z, 0.34 * s, 0.3);
    function teil(lx, ly, lz) {
      return [x + lx * co + lz * si, ly + bob, z - lx * si + lz * co];
    }
    function kiste(lx, y0, lz, w, h, d, col, extra) {
      var p = teil(lx, 0, lz);
      kasten(a, p[0], y0 + bob, p[2], w * s, h * s, d * s, col, Object.assign({ yaw: yaw }, extra || {}));
    }
    // Beine (laufen gegenphasig)
    kiste(-0.14, 0.06, schwung, 0.17, 0.5, 0.2, unten);
    kiste(0.14, 0.06, -schwung, 0.17, 0.5, 0.2, unten);
    kiste(-0.14, 0.0, schwung + 0.04, 0.19, 0.1, 0.27, schuh);
    kiste(0.14, 0.0, -schwung + 0.04, 0.19, 0.1, 0.27, schuh);
    // Kleid oder Rock
    if (R.kleid) kiste(0, 0.35, 0, 0.56, 0.55, 0.38, unten);
    // Rucksack hinten
    if (R.rucksack) kiste(0, 0.55, -0.23, 0.34, 0.42, 0.18, hex(R.rucksack));
    // Körper
    kiste(0, 0.52, 0, 0.48, 0.54, 0.3, oben);
    // Schal / Schürze
    if (R.schal) { kiste(0, 0.99, 0.02, 0.52, 0.12, 0.34, hex(R.schal)); kiste(0.12, 0.62, 0.17, 0.1, 0.36, 0.05, hex(R.schal)); }
    if (R.schuerze) kiste(0, 0.56, 0.16, 0.3, 0.46, 0.05, hex(R.schuerze));
    // Arme
    kiste(-0.31, 0.56, -schwung, 0.13, 0.48, 0.16, oben);
    kiste(0.31, 0.56, schwung, 0.13, 0.48, 0.16, oben);
    kiste(-0.31, 0.5, -schwung, 0.12, 0.12, 0.14, haut);
    kiste(0.31, 0.5, schwung, 0.12, 0.12, 0.14, haut);
    // Kopf
    var kp = teil(0, 0, 0);
    var ky = 1.32 * s + bob;
    kugel(a, kp[0], ky, kp[2], 0.25 * s, 0.26 * s, 0.25 * s, haut, 1, 8, 4);
    // Haare (oben und hinten)
    kugel(a, kp[0], ky + 0.1 * s, kp[2] - 0.03 * s, 0.27 * s, 0.18 * s, 0.27 * s, haar, 1, 8, 3);
    if (R.frisur === 'lang') kiste(0, 1.02, -0.2, 0.42, 0.42, 0.14, haar);
    if (R.frisur === 'dutt') { var dp = teil(0, 0, -0.12); kugel(a, dp[0], ky + 0.24 * s, dp[2], 0.12 * s, 0.12 * s, 0.12 * s, haar, 1, 6, 3); }
    // Augen und Mund (vorne = +Z der Figur)
    var au = hex(R.augen || '#2a2438');
    kiste(-0.09, 1.3, 0.225, 0.055, 0.075, 0.035, au);
    kiste(0.09, 1.3, 0.225, 0.055, 0.075, 0.035, au);
    if (R.bart) kiste(0, 1.13, 0.2, 0.26, 0.15, 0.1, hex(R.bart));
    // Brille
    if (R.brille) { kiste(-0.09, 1.3, 0.25, 0.14, 0.1, 0.025, [0.25, 0.25, 0.32]); kiste(0.09, 1.3, 0.25, 0.14, 0.1, 0.025, [0.25, 0.25, 0.32]); }
    // Kopfbedeckung
    if (R.hut) {
      var hf = hex(R.hut.farbe || '#d8b24a'), ha = R.hut.art;
      if (ha === 'kappe' || ha === 'muetze') {
        var hp = teil(0, 0, 0);
        kugel(a, hp[0], ky + 0.16 * s, hp[2], 0.28 * s, 0.14 * s, 0.28 * s, hf, 1, 8, 3);
        kiste(0, 1.42, 0.26, 0.44, 0.06, 0.24, hf);
      } else if (ha === 'stroh') {
        kiste(0, 1.46, 0, 0.66, 0.06, 0.66, hf);
        kiste(0, 1.5, 0, 0.38, 0.2, 0.38, hell(hf, 1.05));
      } else if (ha === 'helm') {
        var hp2 = teil(0, 0, 0);
        kugel(a, hp2[0], ky + 0.15 * s, hp2[2], 0.29 * s, 0.2 * s, 0.29 * s, hf, 1, 8, 3);
      } else if (ha === 'kapuze') {
        var hp3 = teil(0, 0, -0.05);
        kugel(a, hp3[0], ky + 0.05 * s, hp3[2], 0.31 * s, 0.33 * s, 0.3 * s, hf, 1, 8, 4);
        kiste(0, 0.95, -0.2, 0.46, 0.5, 0.12, hf);
      } else if (ha === 'krone') {
        kiste(0, 1.5, 0, 0.36, 0.14, 0.36, hf);
      } else if (ha === 'blume') {
        var bp = teil(0.14, 0, 0.05);
        kugel(a, bp[0], ky + 0.3 * s, bp[2], 0.09 * s, 0.09 * s, 0.09 * s, hf, 1, 6, 2);
      }
    }
    // Stock für ältere Figuren
    if (R.stock) { var sp = teil(0.36, 0, 0.1); kasten(a, sp[0], 0, sp[2], 0.06, 1.15, 0.06, [0.45, 0.3, 0.18]); }
    void co; void si;
  }

  // Ein Auramon als niedliches Low-Poly-Wesen, Farben nach Typ.
  function wesen3d(a, x, z, id, opt) {
    opt = opt || {};
    var dat = (AL.WESEN && AL.WESEN[id - 1]) || { typ: ['licht'], stats: { lp: 60 } };
    var typen = dat.typ || ['licht'];
    var TF = AL.TYP_FARBEN || {};
    var cA = hex(TF[typen[0]] || '#ffd166');
    var cB = hex(TF[typen[1]] || TF[typen[0]] || '#ffd166');
    if (typen.length < 2) cB = hell(cA, 0.72);
    var bauch = hell(cA, 1.35);
    var dunk = dunkel(cA, 0.62);
    var s = (0.64 + Math.max(0, Math.min(1, ((dat.stats && dat.stats.lp) || 60) - 35) / 75 * 0.5)) * (opt.scale || 1);
    var yaw = opt.yaw || 0, co = Math.cos(yaw), si = Math.sin(yaw);
    var huepf = opt.huepf || 0;
    var y0 = opt.y || 0;
    schattenFleck(a, x, z, 0.44 * s, 0.26);
    function P(lx, ly, lz) { return [x + lx * s * co + lz * s * si, y0 + ly * s + huepf, z - lx * s * si + lz * s * co]; }
    function K(lx, y0l, lz, w, h, d, col) { var p = P(lx, 0, lz); kasten(a, p[0], y0 + y0l * s + huepf, p[2], w * s, h * s, d * s, col, { yaw: yaw }); }
    function KG(lx, ly, lz, rx, ry, rz, col, seg, ring) { var p = P(lx, 0, lz); kugel(a, p[0], y0 + ly * s + huepf, p[2], rx * s, ry * s, rz * s, col, 1, seg || 7, ring || 4); }
    function KE(lx, ly, lz, r, h, col) { var p = P(lx, 0, lz); kegel(a, p[0], y0 + ly * s + huepf, p[2], r * s, h * s, col, 6, 1); }
    function OK(lx, ly, lz, rx, ry, col) { var p = P(lx, 0, lz); oktaeder(a, p[0], y0 + ly * s + huepf, p[2], rx * s, ry * s, col); }
    // Beine / Füße
    KG(-0.2, 0.16, 0.08, 0.15, 0.16, 0.2, dunk, 6, 3);
    KG(0.2, 0.16, 0.08, 0.15, 0.16, 0.2, dunk, 6, 3);
    // Körper und heller Bauch
    KG(0, 0.56, 0, 0.42, 0.42, 0.5, cA, 8, 4);
    KG(0, 0.5, 0.14, 0.27, 0.3, 0.38, bauch, 8, 4);
    // Kopf
    KG(0, 1.02, 0.25, 0.32, 0.3, 0.32, cB, 8, 4);
    // Ohren / Hörner / Flügel je nach Typ
    var t0 = typen[0];
    if (t0 === 'feuer' || t0 === 'fels' || t0 === 'elektro') {
      KE(-0.18, 1.24, 0.24, 0.09, 0.28, dunk); KE(0.18, 1.24, 0.24, 0.09, 0.28, dunk);
    } else {
      KE(-0.2, 1.2, 0.22, 0.12, 0.3, cB); KE(0.2, 1.2, 0.22, 0.12, 0.3, cB);
    }
    if (t0 === 'wind' || t0 === 'licht' || t0 === 'frost') {
      OK(-0.5, 0.88, -0.12, 0.3, 0.26, hell(cB, 1.1)); OK(0.5, 0.88, -0.12, 0.3, 0.26, hell(cB, 1.1));
    }
    if (t0 === 'wasser') { OK(0, 1.3, 0.1, 0.1, 0.24, hell(cB, 1.15)); }
    if (t0 === 'pflanze') { KG(0, 1.26, 0.1, 0.16, 0.16, 0.16, [0.35, 0.75, 0.4], 6, 3); }
    // Schweif
    KG(0, 0.62, -0.56, 0.16, 0.2, 0.3, cB, 6, 3);
    // Augen und Bäckchen
    KG(-0.13, 1.07, 0.52, 0.06, 0.075, 0.045, [0.12, 0.1, 0.16], 6, 2);
    KG(0.13, 1.07, 0.52, 0.06, 0.075, 0.045, [0.12, 0.1, 0.16], 6, 2);
    KG(-0.13, 1.09, 0.555, 0.024, 0.03, 0.02, WEISS, 5, 2);
    KG(0.13, 1.09, 0.555, 0.024, 0.03, 0.02, WEISS, 5, 2);
    if (t0 === 'elektro') { KE(-0.38, 0.9, -0.1, 0.08, 0.3, [1.0, 0.9, 0.3]); KE(0.38, 0.9, -0.1, 0.08, 0.3, [1.0, 0.9, 0.3]); }
  }

  /* ---------- Bewegliche Dinge der Oberwelt ---------- */
  function baueDynamisch(W, S, a) {
    var bi = W.map.biome || 'wiese';
    var breite = W.breite, hoehe = W.hoehe;
    function wx(px) { return px / AL.K - breite / 2; }
    function wz(py) { return py / AL.K - hoehe / 2; }
    var i;
    // Schiebefelsen
    for (i = 0; i < W.felsen.length; i++) {
      var f = W.felsen[i];
      var fx = f.x + 0.5 - breite / 2, fz = f.y + 0.5 - hoehe / 2;
      schattenFleck(a, fx, fz, 0.5, 0.3);
      kugel(a, fx, 0.42, fz, 0.42, 0.4, 0.42, leatherFels(bi), 1, 7, 4);
      kugel(a, fx - 0.12, 0.56, fz + 0.1, 0.24, 0.22, 0.24, [0.78, 0.78, 0.82], 1, 6, 3);
      if (AL.kachelZufall && AL.kachelZufall(f.x, f.y, 5) > 0.5) oktaeder(a, fx, 0.25, fz + 0.4, 0.12, 0.14, [0.55, 0.9, 1.0]);
    }
    // Gegenstände
    var items = W.map.gegenstaende || [];
    for (i = 0; i < items.length; i++) {
      if (S.items['item:' + W.karte + ':' + i]) continue;
      var it = items[i];
      var ix = it.x + 0.5 - breite / 2, iz = it.y + 0.5 - hoehe / 2;
      var wipp = Math.sin(AL.zeit / 300 + i) * 0.05;
      schattenFleck(a, ix, iz, 0.24, 0.24);
      kasten(a, ix, 0.08 + wipp, iz, 0.34, 0.24, 0.28, [0.82, 0.56, 0.28], { yaw: 0.5 });
      kasten(a, ix, 0.32 + wipp, iz, 0.36, 0.08, 0.3, [1.0, 0.85, 0.45], { yaw: 0.5 });
      oktaeder(a, ix, 0.48 + wipp, iz, 0.07, 0.1, [0.65, 0.95, 1.0]);
    }
    // NPCs
    for (i = 0; i < W.npcs.length; i++) {
      var n = W.npcs[i];
      if (!n.aktiv) continue;
      mensch(a, n.x + 0.5 - breite / 2, n.y + 0.5 - hoehe / 2, n.blickJetzt || 'down', n.figur, {});
    }
    // Mitlauf-Partner
    if (W.begleiter && S.begleiter && S.begleiter.aktiv !== false) {
      var bg = W.begleiter;
      var bphase = bg.bewegung ? bg.bewegung.t : 0;
      var bhuepf = bg.bewegung ? Math.abs(Math.sin(bphase * Math.PI * 2)) * 0.16 : Math.sin(AL.zeit / 520) * 0.03;
      wesen3d(a, wx(bg.px), wz(bg.py), S.begleiter.id || 401, { yaw: yawAusBlick(bg.blick || 'down'), huepf: bhuepf });
    }
    // Spieler 2
    if (AL.OPT.koop && W.p2) {
      var p2 = W.p2;
      mensch(a, wx(p2.px), wz(p2.py), p2.blick || 'down', 'spieler2', { laeuft: !!p2.bewegung, phase: p2.bewegung ? p2.bewegung.t : 0 });
    }
    // Held
    mensch(a, wx(W.px), wz(W.py), S.blick || 'down', 'held', {
      laeuft: !!W.bewegung, phase: W.bewegung ? W.bewegung.t : 0
    });
    // Haltungszeichen über dem Kopf
    if (AL.heldGestik && AL.heldGestik.bis > AL.zeit) {
      var sy = { frage: '?', freude: '♥', ruhe: '…', erschrocken: '!' }[AL.heldGestik.art] || '!';
      if (sy === '♥') oktaeder(a, wx(W.px), 2.15 + Math.sin(AL.zeit / 180) * 0.08, wz(W.py), 0.14, 0.16, [1.0, 0.4, 0.55]);
      else oktaeder(a, wx(W.px), 2.15 + Math.sin(AL.zeit / 180) * 0.08, wz(W.py), 0.16, 0.2, [1.0, 0.9, 0.5]);
    }
  }
  function leatherFels(bi) {
    return { schnee: [0.78, 0.84, 0.9], glut: [0.42, 0.28, 0.24], schatten: [0.38, 0.36, 0.5], himmel: [0.72, 0.78, 0.9], fels: [0.66, 0.62, 0.55] }[bi] || [0.56, 0.56, 0.6];
  }

  /* ---------- WebGL-Zeichnen ---------- */
  function atributBinden() {
    var s = 11 * 4;
    gl.enableVertexAttribArray(U.aPos); gl.vertexAttribPointer(U.aPos, 3, gl.FLOAT, false, s, 0);
    gl.enableVertexAttribArray(U.aNor); gl.vertexAttribPointer(U.aNor, 3, gl.FLOAT, false, s, 12);
    gl.enableVertexAttribArray(U.aCol); gl.vertexAttribPointer(U.aCol, 3, gl.FLOAT, false, s, 24);
    gl.enableVertexAttribArray(U.aWelle); gl.vertexAttribPointer(U.aWelle, 1, gl.FLOAT, false, s, 36);
    gl.enableVertexAttribArray(U.aAlpha); gl.vertexAttribPointer(U.aAlpha, 1, gl.FLOAT, false, s, 40);
  }
  function zeichneGL(dyn, proj, view, opt) {
    gl.viewport(0, 0, BREITE, HOEHE);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniformMatrix4fv(U.uView, false, view);
    gl.uniform1f(U.uZeit, AL.zeit / 1000);
    gl.uniform3fv(U.uLicht, opt.licht);
    gl.uniform3fv(U.uKamera, opt.kamera);
    gl.uniform3fv(U.uFog, opt.fog);
    gl.uniform1f(U.uFogStart, opt.fogStart);
    gl.uniform1f(U.uFogEnd, opt.fogEnd);
    gl.uniform1f(U.uHemi, opt.hemi);
    if (statAnzahl > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, statPuffer); atributBinden();
      gl.drawArrays(gl.TRIANGLES, 0, statAnzahl);
    }
    if (dyn.length) {
      var fd = new Float32Array(dyn);
      gl.bindBuffer(gl.ARRAY_BUFFER, dynPuffer);
      gl.bufferData(gl.ARRAY_BUFFER, fd, gl.DYNAMIC_DRAW);
      atributBinden();
      gl.drawArrays(gl.TRIANGLES, 0, fd.length / 11);
    }
  }
  // Himmelsverlauf im 2D-Kontext (der 3D-Puffer ist durchsichtig und legt sich darüber).
  function himmel2D(ctx, biome, stufe, nacht) {
    var F = biomeDaten(biome);
    var oben = F.himmel1, unten = F.himmel2;
    if (biome === 'schatten') { oben = '#1c1838'; unten = '#6a50a8'; }
    if (stufe === 3) { oben = mixHex(ObenF(oben), [1.0, 0.7, 0.3], 0.28); unten = mixHex(unten, [1.0, 0.85, 0.55], 0.4); }
    var g = ctx.createLinearGradient(0, 0, 0, AL.H * 0.72);
    g.addColorStop(0, rgbStr(oben));
    g.addColorStop(1, rgbStr(unten));
    ctx.fillStyle = g; ctx.fillRect(0, 0, AL.B, AL.H);
    // Sonne / Mond
    ctx.save();
    var sonne = stufe === 3 ? '#ffe9a0' : '#fff6d8';
    ctx.globalAlpha = 0.85; ctx.fillStyle = sonne;
    ctx.beginPath(); ctx.arc(AL.B - 76, 42, 20, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.arc(AL.B - 76, 42, 32, 0, 6.3); ctx.fill();
    ctx.restore();
    // ein paar weiche Wolken
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = stufe === 3 ? '#ffe8c0' : '#ffffff';
    for (var i = 0; i < 4; i++) {
      var cx = ((i * 137 + 40 + AL.zeit / 90) % (AL.B + 120)) - 60, cy = 30 + i * 17;
      ctx.beginPath(); ctx.ellipse(cx, cy, 32, 9, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 22, cy + 3, 24, 8, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - 20, cy + 4, 22, 7, 0, 0, 6.3); ctx.fill();
    }
    ctx.restore();
    void nacht;
  }
  function ObenF(hexstr) { return hex(hexstr); }
  function mixHex(a, b, t) { return mix(hex(a), b, t); }
  function rgbStr(c) {
    c = typeof c === 'string' ? hex(c) : c;
    return 'rgb(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ')';
  }
  function lichtFuer(biome, stufe) {
    var F = biomeDaten(biome);
    var l = F.licht.slice();
    if (stufe === 3) l = mix(l, [1.0, 0.78, 0.45], 0.45);
    else if (stufe === 4) l = mix(l, [0.88, 0.96, 1.0], 0.4);
    return l;
  }
  function nebelFuer(biome, stufe) {
    var F = biomeDaten(biome);
    var n = hex(F.nebel);
    if (stufe === 3) n = mix(n, [1.0, 0.8, 0.5], 0.3);
    else if (stufe === 4) n = mix(n, [0.82, 0.94, 1.0], 0.3);
    return n;
  }

  /* ---------- 3D-Oberwelt ---------- */
  function zeichneWelt(ctx, W, S) {
    var stufe = W.stufe != null ? W.stufe : (AL.stilAktuell ? AL.stilAktuell() : 0);
    if (stufe < 2) return false;
    if (!starte()) return false;
    var biome = W.map.biome || 'wiese';
    var sig = [W.karte, stufe, W.gruppe1, W.gruppe3, W.zeit > 0, W.druck, W.breite, W.hoehe].join('|');
    if (sig !== statSchluessel) { baueStatisch(W); statSchluessel = sig; }

    // Himmel zuerst in 2D.
    himmel2D(ctx, biome, stufe);

    // Kamera folgt dem Helden weich.
    var hx = W.px / AL.K - W.breite / 2, hz = W.py / AL.K - W.hoehe / 2;
    var blick = S.blick || 'down';
    var zielZ = hz - (blick === 'up' ? 1.9 : blick === 'down' ? 0.7 : 0.2);
    var zielX = hx + (blick === 'right' ? 0.5 : blick === 'left' ? -0.5 : 0);
    if (kamera.karte !== W.karte) { kamera.karte = W.karte; kamera.x = zielX; kamera.z = zielZ; }
    kamera.x += (zielX - kamera.x) * 0.12;
    kamera.z += (zielZ - kamera.z) * 0.12;
    var augenHoehe = biome === 'himmel' ? 10.2 : 9.4;
    var augen = [kamera.x, augenHoehe, kamera.z + 8.6];
    var ziel = [kamera.x, 0.9, kamera.z];
    var proj = persp(46 * Math.PI / 180, BREITE / HOEHE, 0.15, 95);
    var view = lookAt(augen, ziel, [0, 1, 0]);

    var dyn = [];
    baueDynamisch(W, S, dyn);
    var nebel = nebelFuer(biome, stufe);
    zeichneGL(dyn, proj, view, {
      licht: lichtFuer(biome, stufe),
      kamera: augen,
      fog: nebel,
      fogStart: W.map.nebel ? 7 : 13,
      fogEnd: W.map.nebel ? 19 : 34,
      hemi: stufe === 3 ? 1.15 : 1.0
    });
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(leinwand, 0, 0, AL.B, AL.H);
    ctx.restore();

    // Nebel mit Sichtkreis in Kapitel 7
    if (W.map.nebel) {
      var fc = AL._nebelBild3 || (AL._nebelBild3 = (function () { var c = document.createElement('canvas'); c.width = AL.B; c.height = AL.H; return c; })());
      var fx = fc.getContext('2d');
      fx.globalCompositeOperation = 'source-over';
      fx.clearRect(0, 0, AL.B, AL.H);
      fx.fillStyle = 'rgba(10,8,24,0.94)'; fx.fillRect(0, 0, AL.B, AL.H);
      fx.globalCompositeOperation = 'destination-out';
      var gr = fx.createRadialGradient(240, 142, 18, 240, 142, 92);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      fx.fillStyle = gr; fx.beginPath(); fx.arc(240, 142, 92, 0, 6.3); fx.fill();
      ctx.drawImage(fc, 0, 0);
    }
    // Bildschirmwackeln bei Effekten
    if (AL.effekte && AL.effekte.shake > AL.zeit) {
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, AL.B, AL.H); ctx.restore();
    }
    return true;
  }

  /* ---------- 3D-Kampfarena ---------- */
  function baueKampfSzene(a, K, stufe, anim, ap) {
    var biome = K.hintergrund || 'wiese';
    var F = biomeDaten(biome);
    var S = AL.S;
    var ich = S.team[K.si], er = K.gegner[K.gi];
    // Großer Boden
    var boden = hex(F.boden);
    viereck(a, [-16, 0, -14], [16, 0, -14], [16, 0, 10], [-16, 0, 10], [0, 1, 0], boden, 0, 1);
    // Weicher Weg in der Mitte
    var weg = hex(F.weg);
    kugel(a, 0, 0.015, 0, 2.3, 0.015, 2.0, hell(weg, 1.02), 1, 12, 1);
    // Hintergrund: Bäume, Felsen, Kristalle, Wasser – je nach Landschaft
    var i;
    if (biome === 'wiese' || biome === 'wald' || biome === 'meer' || biome === 'himmel') {
      for (i = 0; i < 7; i++) {
        var tx = -6.2 + i * 2.05, tz = -4.4 - (i % 2) * 0.7;
        baueBaum(a, tx, tz, biome, i, i * 3);
      }
    }
    if (biome === 'wiese' || biome === 'wald') {
      for (i = 0; i < 14; i++) {
        var gx = -6.8 + (i * 2.31) % 13.6, gz = 0.7 + (i * 1.73) % 5.8;
        if (Math.abs(gx) < 3.6 && gz > 0.2) continue;
        kegel(a, gx, 0, gz, 0.09, 0.38, i % 2 ? hex(F.gras) : hell(hex(F.gras), 1.2), 4, 1);
      }
    }
    if (biome === 'klippe' || biome === 'fels' || biome === 'glut' || biome === 'schnee') {
      for (i = 0; i < 6; i++) {
        var fx = -6.4 + i * 2.5, fz = -4.8 - (i % 3) * 0.5;
        kugel(a, fx, 0.85 + (i % 2) * 0.4, fz, 1.1, 1.2 + (i % 3) * 0.35, 0.9, i % 2 ? hex(F.fels) : hell(hex(F.fels), 1.1), 1, 7, 4);
        if (biome === 'glut') kugel(a, fx, 2.0, fz, 0.3, 0.25, 0.3, [1.0, 0.45, 0.15], 1, 6, 2);
        if (biome === 'schnee') kugel(a, fx, 2.1, fz, 0.7, 0.24, 0.6, [0.97, 0.99, 1], 1, 7, 2);
      }
    }
    if (biome === 'schatten') {
      for (i = 0; i < 7; i++) {
        var sx = -6.2 + i * 2.1, sz = -4.5 - (i % 2) * 0.8;
        baueKristall(a, sx, sz, i % 2 ? [0.55, 0.4, 0.9] : [0.85, 0.35, 0.8], 0.42, 2.1);
      }
    }
    if (biome === 'schnee' || biome === 'meer' || biome === 'himmel') {
      // Wasserfläche hinten
      var wcol = hex(F.wasser);
      viereck(a, [-16, 0.02, -9], [16, 0.02, -9], [16, 0.02, -5.2], [-16, 0.02, -5.2], [0, 1, 0], wcol, 1.0, 0.9);
    }
    // Zwei runde Kampfplattformen
    var platEr = biome === 'glut' ? [0.45, 0.3, 0.26] : biome === 'schatten' ? [0.36, 0.32, 0.52] : biome === 'himmel' ? [0.72, 0.78, 0.95] : [0.6, 0.62, 0.42];
    zylinder(a, -1.65, 0, -0.8, 1.75, 0.14, platEr, 14, 1);
    zylinder(a, 1.75, 0, 1.35, 1.85, 0.14, hell(platEr, 1.1), 14, 1);

    // Animationsversatz
    var ichZuck = 0, erZuck = 0, ichHuepf = 0, erHuepf = 0, ichYaw = Math.PI + Math.sin(AL.zeit / 1400) * 0.08, erYaw = Math.sin(AL.zeit / 1600) * 0.08;
    if (anim) {
      if (anim.art === 'angriff' && anim.seite === 'ich') { ichZuck = Math.sin(ap * Math.PI) * 0.8; ichHuepf = Math.sin(ap * Math.PI) * 0.35; }
      if (anim.art === 'angriff' && anim.seite === 'er') { erZuck = -Math.sin(ap * Math.PI) * 0.7; erHuepf = Math.sin(ap * Math.PI) * 0.3; }
      if (anim.art === 'aura' && anim.seite === 'ich') ichHuepf = Math.sin(ap * Math.PI) * 0.5;
      if (anim.art === 'treffer' && anim.seite === 'ich') { ichZuck = -Math.sin(ap * 30) * 0.18 * (1 - ap); }
      if (anim.art === 'treffer' && anim.seite === 'er') { erZuck = Math.sin(ap * 30) * 0.18 * (1 - ap); }
      if (anim.art === 'einwechseln' && anim.seite === 'ich') ichHuepf = (1 - ap) * 1.2;
      if (anim.art === 'einwechseln' && anim.seite === 'er') erHuepf = (1 - ap) * 1.2;
    }
    var atem = Math.sin(AL.zeit / 620) * 0.04;
    if (er && !(anim && anim.art === 'besiegt' && anim.seite === 'er')) {
      // Gegner links oben, schaut zum Spieler (leicht gedreht)
      wesen3d(a, -1.65 + erZuck, -0.8 + erHuepf * 0.3, er.id, { yaw: Math.PI * 0.78 + erYaw, scale: 1.55, y: 0.14, huepf: atem + erHuepf });
    }
    wesen3d(a, 1.75 + ichZuck, 1.35 - ichHuepf * 0.3, ich.id, { yaw: ichYaw, scale: 1.62, y: 0.14, huepf: atem + ichHuepf });
    // Held klein hinter dem eigenen Partner
    if (AL.heldGeladen) {
      mensch(a, 3.65, 2.35, 'left', 'held', { scale: 0.95, laeuft: false });
    }
    // Schwebende Aurakristalle als Deko
    for (i = 0; i < 4; i++) {
      var kx = -4.8 + i * 3.2, ky = 2.5 + Math.sin(AL.zeit / 700 + i) * 0.16, kz = -3.0 + (i % 2) * 0.7;
      oktaeder(a, kx, ky, kz, 0.16, 0.3, stufe === 3 ? [1.0, 0.85, 0.45] : [0.7, 0.92, 1.0], 0.95);
    }
    // Gen 7/8: leuchtende Partikel über der Arena, je höher die Epoche, desto mehr.
    var partikelAnzahl = stufe >= 4 ? 16 : stufe === 3 ? 10 : 5;
    for (i = 0; i < partikelAnzahl; i++) {
      var px = -5.5 + (i * 2.17 + Math.sin(AL.zeit / 1800 + i) * 0.6) % 11;
      var py = 1.4 + ((i * 0.9 + AL.zeit / 1400) % 3.4);
      var pz = -2.5 + (i * 1.37) % 5.2;
      oktaeder(a, px, py, pz, 0.05, 0.09, stufe === 3 ? [1.0, 0.88, 0.5] : [0.85, 0.96, 1.0], 0.75);
    }
    void F;
  }
  function zeichneKampf(ctx, K) {
    var stufe = AL.stilAktuell ? AL.stilAktuell() : 0;
    if (stufe < 2) return false;
    if (!starte()) return false;
    var biome = K.hintergrund || 'wiese';
    himmel2D(ctx, biome, stufe);
    var jetzt = AL.zeit;
    var anim = K.anim;
    var ap = anim ? AL.klemme((jetzt - anim.t0) / anim.dauer, 0, 1) : 1;
    if (anim && ap >= 1) { K.anim = null; anim = null; }
    var a = [];
    baueKampfSzene(a, K, stufe, anim, ap);
    var augen = [Math.sin(jetzt / 5200) * 0.5, 2.65, 7.3];
    var ziel = [0, 0.9, -0.2];
    var proj = persp(44 * Math.PI / 180, BREITE / HOEHE, 0.15, 70);
    var view = lookAt(augen, ziel, [0, 1, 0]);
    var nebel = nebelFuer(biome, stufe);
    // Für den Kampf gibt es keinen festen Kartenpuffer: feste Szene leer lassen.
    var alteAnzahl = statAnzahl; statAnzahl = 0;
    zeichneGL(a, proj, view, {
      licht: lichtFuer(biome, stufe),
      kamera: augen,
      fog: nebel,
      fogStart: 16, fogEnd: 42,
      hemi: stufe === 3 ? 1.2 : 1.0
    });
    statAnzahl = alteAnzahl;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(leinwand, 0, 0, AL.B, AL.H);
    ctx.restore();
    // Fang-Kristall als kleines 2D-Symbol über der Arena
    if (K.fang) {
      var fp = AL.klemme((jetzt - K.fang.t0) / 700, 0, 1);
      var kx, ky;
      if (K.fang.phase === 'wurf') { kx = AL.linear(86, 228, fp); ky = AL.linear(178, 116, fp) - Math.sin(fp * Math.PI) * 54; }
      else { kx = 228; ky = 112; }
      ctx.save(); ctx.translate(kx, ky); ctx.rotate(K.fang.phase === 'wurf' ? fp * 6 : (Math.floor((jetzt - K.fang.t0) / 450) % 2 ? 0.25 : -0.25));
      ctx.fillStyle = '#141220'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 0); ctx.lineTo(0, 11); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#39c8c0'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, 0); ctx.lineTo(0, 8); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-4, 0, 8, 2);
      ctx.restore();
    }
    return true;
  }

  AL.gl3d = {
    aktiv: function () { return starte(); },
    zeichneWelt: zeichneWelt,
    zeichneKampf: zeichneKampf,
    // Nur für Prüfungen
    neuLaden: function () { statSchluessel = ''; kamera.karte = null; }
  };
})();
