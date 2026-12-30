// Animaux de la taverne : vus de profil, anatomie articulée, pelages texturés.
// Les parties fixes (tronc, tête) sont mises en cache hors écran ; pattes, cou, queue, oreilles et yeux sont animés.
// Animals.draw(ctx, kind, x, y, { dir, t, state, seed, s }) : x,y = pattes au sol, dir 1 = vers la droite.
const Animals = (() => {
  'use strict';
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, floor = Math.floor;
  const LINE = 'rgba(32,18,14,.72)', EYE = '#160d0a';
  let OW = 1; // finesse du trait : les petites bêtes ont un cerne plus fin

  /* ---------- couleurs et hasard ---------- */
  const memo = {};
  function sh(col, k) {
    const id = col + k; if (memo[id]) return memo[id];
    const n = parseInt(col.slice(1), 16), c = v => Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)).toString(16).padStart(2, '0');
    return memo[id] = '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255);
  }
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- cache des parties fixes (borné) ---------- */
  const cache = new Map(), MAXPX = 9e6; let pixels = 0, tick = 0, SC = 3;
  function spr(c, key, b, paint) {
    const id = key + '@' + SC; let e = cache.get(id);
    if (!e) {
      const cv = document.createElement('canvas'); cv.width = Math.ceil(b[2] * SC); cv.height = Math.ceil(b[3] * SC);
      const g = cv.getContext('2d'); g.scale(SC, SC); g.translate(-b[0], -b[1]); g.lineCap = g.lineJoin = 'round'; paint(g);
      e = { cv, n: cv.width * cv.height, u: 0 }; cache.set(id, e); pixels += e.n;
      if (pixels > MAXPX) for (const [q, v] of [...cache].sort((a, b) => a[1].u - b[1].u)) { if (pixels < MAXPX * .7) break; if (v !== e) { cache.delete(q); pixels -= v.n; } }
    }
    e.u = ++tick; c.drawImage(e.cv, b[0], b[1], b[2], b[3]);
  }

  /* ---------- pinceaux ---------- */
  const fill = (g, d, col) => { g.fillStyle = col; g.fill(d instanceof Path2D ? d : new Path2D(d)); };
  const line = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(d instanceof Path2D ? d : new Path2D(d)); };
  const oval = (g, x, y, rx, ry, col, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = col; g.fill(); };
  function soft(g, x, y, rx, ry, col, a) { // tache douce (muscle, reflet)
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const G = g.createRadialGradient(0, 0, 0, 0, 0, rx); G.addColorStop(0, `rgba(${col},${a})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }
  // poils : petits traits couchés vers l'arrière et vers le bas
  function fur(g, q, x0, y0, x1, y1, n, len, col, slope = .5, w = .45) {
    const a = new Path2D(), b = new Path2D();
    for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), y = y0 + q() * (y1 - y0), l = len * (.5 + q()), p = i & 1 ? a : b; p.moveTo(x, y); p.quadraticCurveTo(x - l * .6, y + l * slope * .3, x - l, y + l * slope); }
    line(g, a, sh(col, .8), w * .85); line(g, b, sh(col, 1.11), w * .85);
  }
  // forme pleine modelée : lumière d'en haut, ventre dans l'ombre
  function volume(g, d, y0, y1, col, inner, outline = 1) {
    const p = new Path2D(d); fill(g, p, col); g.save(); g.clip(p);
    if (inner) inner();
    const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, 'rgba(255,236,196,.3)'); G.addColorStop(.35, 'rgba(255,236,196,0)'); G.addColorStop(.6, 'rgba(24,8,22,0)'); G.addColorStop(1, 'rgba(24,8,22,.46)');
    g.fillStyle = G; g.fillRect(-60, y0 - 4, 120, y1 - y0 + 8);
    g.restore(); if (outline) line(g, p, LINE, .7 * outline * OW);
  }

  /* ---------- membres et queues : forme effilée passant par des articulations ---------- */
  const LX = [], LY = [], RX = [], RY = [];
  function side(c, X, Y, from, to) {
    const d = to > from ? 1 : -1;
    for (let i = from + d; i !== to; i += d) c.quadraticCurveTo(X[i], Y[i], (X[i] + X[i + d]) / 2, (Y[i] + Y[i + d]) / 2);
    c.lineTo(X[to], Y[to]);
  }
  function taper(c, P, R, col, out = 0) { // P = [x,y,…], R = rayons ; out : première articulation cernée (-1 : aucune)
    const n = R.length;
    for (let i = 0; i < n; i++) {
      const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : i, dx = P[b * 2] - P[a * 2], dy = P[b * 2 + 1] - P[a * 2 + 1], D = Math.hypot(dx, dy) || 1, nx = -dy / D * R[i], ny = dx / D * R[i];
      LX[i] = P[i * 2] + nx; LY[i] = P[i * 2 + 1] + ny; RX[i] = P[i * 2] - nx; RY[i] = P[i * 2 + 1] - ny;
    }
    c.beginPath(); c.moveTo(LX[0], LY[0]); side(c, LX, LY, 0, n - 1); c.lineTo(RX[n - 1], RY[n - 1]); side(c, RX, RY, n - 1, 0); c.closePath(); c.fillStyle = col; c.fill();
    if (out >= 0 && out < n - 1) { c.beginPath(); c.moveTo(LX[out], LY[out]); side(c, LX, LY, out, n - 1); c.lineTo(RX[n - 1], RY[n - 1]); side(c, RX, RY, n - 1, out); c.strokeStyle = LINE; c.lineWidth = .65 * OW; c.stroke(); }
  }
  const TP = [], TR = [];
  function tail(c, x0, y0, x1, y1, x2, y2, x3, y3, r0, rm, r1, col, out) { // courbe de Bézier effilée
    for (let i = 0; i <= 6; i++) { const u = i / 6, v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; TP[i * 2] = a * x0 + b * x1 + d * x2 + e * x3; TP[i * 2 + 1] = a * y0 + b * y1 + d * y2 + e * y3; TR[i] = u < .5 ? r0 + (rm - r0) * u * 2 : rm + (r1 - rm) * (u - .5) * 2; }
    TP.length = 14; TR.length = 7; taper(c, TP, TR, col, out);
  }
  function eye(c, x, y, r, shut, iris) {
    if (shut) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * .8, x + r, y); c.strokeStyle = EYE; c.lineWidth = max(.4, r * .5); c.stroke(); return; }
    c.beginPath(); c.ellipse(x, y, r, r * .82, 0, 0, TAU); c.fillStyle = iris || EYE; c.fill();
    if (iris) { c.beginPath(); c.ellipse(x + r * .1, y, r * .34, r * .72, 0, 0, TAU); c.fillStyle = EYE; c.fill(); }
    c.lineWidth = .35; c.strokeStyle = LINE; c.beginPath(); c.ellipse(x, y, r * 1.1, r * .92, 0, Math.PI, TAU); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .28, y - r * .3, r * .26, 0, TAU); c.fill();
  }
  // oreille en feuille, pointant à l'angle a (0 = droit vers le haut)
  function ear(c, x, y, a, w, h, col, inner) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-w / 2, 1); c.quadraticCurveTo(-w * .62, -h * .55, 0, -h); c.quadraticCurveTo(w * .7, -h * .5, w / 2, 1); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = LINE; c.lineWidth = .6; c.stroke();
    if (inner) { c.beginPath(); c.moveTo(-w * .18, 0); c.quadraticCurveTo(-w * .22, -h * .45, .1, -h * .76); c.quadraticCurveTo(w * .34, -h * .42, w * .22, 0); c.closePath(); c.fillStyle = inner; c.fill(); }
    c.restore();
  }
  const ease = v => v * v * (3 - 2 * v);
  // allure : F[0] = avancée du pied (-.5 … .5), F[1] = levée (0 … 1)
  const F = [0, 0];
  function gait(u, duty) {
    u -= floor(u); if (u < duty) { F[0] = .5 - u / duty; F[1] = 0; } else { const v = (u - duty) / (1 - duty); F[0] = ease(v) - .5; F[1] = sin(v * Math.PI); }
  }

  /* =================== QUADRUPÈDES =================== */
  // head : [x, y, angle] de l'articulation de la tête selon l'activité ; neck : garrot puis poitrail
  const Q = {};

  Q.horse = {
    w: 34, top: 76, lie: 23, stride: 24, period: 1.15, lift: 6,
    body: 'M-24,-43C-24,-51 -17,-53.5 -11,-51C-5,-48 2,-47 8,-50C12,-53 18,-50 21,-44C24.5,-39 24,-32 19,-29.5C14,-26 8,-25.5 3,-25.5C-4,-25 -9,-28 -13,-30.5C-17,-28.5 -22,-29.5 -24,-34C-26,-37 -26,-40 -24,-43Z',
    box: [-30, -58, 60, 36], y: [-53, -25],
    front: { x: 15, y: -32, knee: -16, past: 4.6, r: [5.6, 3.1, 1.75, 1.6, 1.8] }, hind: { x: -18, y: -39, hock: 18, stifle: 6, back: 3.4, past: 4.6, r: [8.4, 5.4, 2.5, 1.6, 1.8] }, foot: 'hoof', hw: 2.7,
    neck: [9, -49.5, 23, -34.5], crest: 4.5, throat: 2.5, poll: [-3.5, -4.6], jaw: [-1.5, 7.6],
    head: { idle: [28, -62, .82], walk: [30, -59, .72], eat: [33.5, -20, 1.28], sleep: [31, -48, 1.12], sit: [27, -40, .7], lie: [27, -37, .68] },
    headBox: [-9, -11, 36, 24], eye: [4.6, -2, 1.45], ear: [-2.6, -4.6, 3.6, 8],
    tufts: [[[20, -31, .9], [14, -27.6, 1.7], [4, -25.6, 1.9]], [[-22.6, -33, 2.6], [-24.6, -40, 3]]], tl: 1.3,
    coats: [
      { c: '#8a4a26', mane: '#241712', low: '#2c1c16', muz: '#3a2620', mark: 'blaze' }, { c: '#a8592a', mane: '#8a3f1c', low: '#8a4a26', muz: '#7a4a36', mark: 'star', sock: 1 },
      { c: '#3a2e2a', mane: '#17110f', low: '#221a17', muz: '#2a2220' }, { c: '#b9b4ad', mane: '#e6e2da', low: '#7c7670', muz: '#57504c', mark: 'dapple' },
      { c: '#c9975a', mane: '#efe0bb', low: '#b7844c', muz: '#8a6450', mark: 'blaze', sock: 1 }, { c: '#5e3822', mane: '#1c120e', low: '#1f1410', muz: '#33221c', mark: 'star' }],
    paintBody(g, C, q) {
      soft(g, -16, -42, 12, 11, '255,226,180', .22); soft(g, 15, -39, 9, 11, '255,226,180', .2); soft(g, -1, -38, 12, 7, '30,10,14', .16); soft(g, -13, -31, 6, 6, '30,10,14', .28);
      if (C.mark === 'dapple') for (let i = 0; i < 46; i++) oval(g, -23 + q() * 44, -50 + q() * 20, 1 + q() * 1.3, .9 + q(), 'rgba(240,238,232,.34)');
      fur(g, q, -24, -52, 25, -26, 260, 2, C.c, .6);
      // muscles : épaule, cuisse, encolure
      line(g, 'M11,-46C17,-42 19,-35 15,-29M-19,-48C-11,-45 -9,-37 -14,-31', 'rgba(34,10,10,.26)', 1.4); line(g, 'M13,-47C18,-43 20,-37 18,-32M-21,-49C-15,-48 -11,-44 -10,-40', 'rgba(255,230,190,.3)', .9); soft(g, -14, -46, 8, 5, '255,232,190', .24); soft(g, 4, -30, 12, 4, '30,10,14', .2);
      line(g, 'M9,-49C12,-42 17,-37 20,-31', 'rgba(30,10,10,.2)', 1); line(g, 'M-14,-50C-8,-42 -8,-35 -13,-30', 'rgba(30,10,10,.2)', 1);
    },
    paintHead(g, C, q) {
      volume(g, 'M-4,-5C1,-7.6 8,-5.4 12,-4.2L19,-3.4C23.4,-2.8 24.4,0 23.2,3C22,5.6 18.6,5.6 16.6,4.6L9,5.2C6.4,8.6 1,10 -2,8C-5.4,5.4 -6,0 -4,-5Z', -7, 10, C.c, () => {
        soft(g, 21, 1, 8, 7, hexRgb(C.muz), .95); soft(g, 0, 3.5, 6, 5, '255,226,180', .18);
        if (C.mark === 'blaze') fill(g, 'M2,-6.4C8,-5.4 14,-4.6 21,-2.6L20.6,0C14,-2.2 8,-2.8 3,-4Z', '#efe8da'); else if (C.mark === 'star') fill(g, 'M4,-6L8,-4.4L5,-3L2.6,-4Z', '#efe8da');
        fur(g, q, -5, -6, 22, 8, 90, 1.7, C.c, .3, .35);
      });
      line(g, 'M-1,6.4C3,7.4 6,5.4 8,3', 'rgba(30,10,10,.35)', .7); line(g, 'M6,-.2C9,1 13,1 16,.2', 'rgba(30,10,10,.2)', .7);
      oval(g, 20.8, -.4, 1.15, 1.5, '#140b09', -.6); line(g, 'M23,2.8C21,2.2 19,2.6 17.4,3.2', 'rgba(20,8,6,.75)', .6);
    }
  };

  Q.cow = {
    w: 34, top: 58, lie: 15, stride: 17, period: 1.35, lift: 4,
    body: 'M-27,-42C-26,-47 -21,-46.5 -18,-45C-9,-42.5 2,-44 10,-47C16,-47.5 19,-43 21,-38C24,-32 23,-24 18,-21C12,-17 7,-18 2,-16.5C-6,-14 -13,-16.5 -16,-21C-20,-21 -25,-26 -26,-31C-28.5,-35 -29,-39 -27,-42Z',
    box: [-33, -52, 62, 42], y: [-47, -15],
    front: { x: 15, y: -24, knee: -12, past: 3.6, r: [5.2, 3.3, 2.2, 2, 2.2] }, hind: { x: -20, y: -33, hock: 14, stifle: 6, back: 3, past: 3.6, r: [7.4, 5, 2.8, 2, 2.2] }, foot: 'cloven', hw: 3,
    neck: [10, -46.5, 21, -25], crest: -1, throat: 4.5, poll: [-3, -5.6], jaw: [-2, 6.6],
    head: { idle: [28, -43, .72], walk: [29, -41, .7], eat: [30.5, -16, 1.12], sleep: [27, -32, .95], sit: [27, -43, .5], lie: [28, -30, .9] },
    headBox: [-10, -15, 34, 25], eye: [4.4, -2.6, 1.5], ear: [-3.4, -3.4, 4.6, 8.4],
    tufts: [[[21, -25, .8], [12, -18, 1.8], [2, -16.6, 1.8], [-9, -17, 1.9]], [[-24, -26, 2.5], [-27.4, -34, 3.1]], [[8, -46.4, 4.4], [13, -47, 4.8]]], tl: 1.8,
    coats: [
      { c: '#8d4c28', muz: '#d9a48a', mane: '#5a2e1a', low: '#8d4c28' }, { c: '#e9e2d4', muz: '#d6a094', mane: '#2a2422', low: '#d8d0c2', patch: '#2b2422' },
      { c: '#eee4d0', muz: '#dba690', mane: '#8a3f20', low: '#e2d6c0', patch: '#9c4a24' }, { c: '#b98a54', muz: '#3c2c28', mane: '#6a4a2a', low: '#9a7040' },
      { c: '#4a3830', muz: '#a8867a', mane: '#221814', low: '#3a2a24' }],
    paintBody(g, C, q) {
      if (C.patch) for (const [x, y, r] of [[-17, -37, 9], [-10, -44, 7], [8, -31, 8], [14, -42, 6], [-24, -24, 6], [-2, -19, 4]]) blob(g, q, x, y, r, C.patch);
      soft(g, -21, -38, 9, 9, '255,226,180', .2); soft(g, -5, -27, 15, 10, '255,226,180', .1); soft(g, -13, -38, 7, 8, '30,10,14', .24); soft(g, 9, -34, 4, 10, '30,10,14', .15);
      fur(g, q, -29, -48, 24, -16, 260, 2.2, C.patch ? '#8a7c70' : C.c, .9);
      line(g, 'M-24,-44C-21,-40 -17,-41 -14,-43M-25,-30C-22,-27 -19,-25 -16,-21M11,-46C13,-37 17,-31 21,-27', 'rgba(30,10,10,.22)', .9);
    },
    paintHead(g, C, q) {
      // corne du fond, derrière le crâne
      line(g, 'M1.6,-7C3.6,-9.6 6,-10.4 8.4,-9.4', '#8d7c5e', 1.8);
      volume(g, 'M-4,-6C1,-9 6,-8 9,-6.2L16,-2.8C19.6,-1.4 20.6,1.6 19.2,4.6C17.6,7.2 14.4,7 12.4,5.8L6,5C3,7.4 -1,7.8 -3.4,5.8C-6.4,2.8 -6.4,-3 -4,-6Z', -8, 8, C.c, () => {
        if (C.patch) blob(g, q, 0, -1, 5.6, C.patch);
        fill(g, 'M14,-4C11.4,0 11.6,4 13,8H24V-4Z', C.muz); soft(g, 16, -1, 5, 3, '255,240,220', .25); fur(g, q, -5, -8, 13, 7, 60, 1.6, C.c, .5, .35);
      });
      line(g, 'M13.6,-3C11.6,0 11.6,3 12.8,5.6', 'rgba(60,20,20,.35)', .7); oval(g, 17.6, .4, 1.1, 1.4, '#3a1c18', -.5); line(g, 'M19,3.8C17,3 15,3.4 13.6,4.4', 'rgba(20,8,6,.7)', .6);
      const horn = 'M-2,-6.4C-1.6,-10.6 1.4,-13 6,-12.4C3,-11.4 1.4,-9.4 1.4,-6.8Z'; fill(g, horn, '#ddd0ac'); line(g, horn, LINE, .55); fill(g, 'M3,-12.2L6,-12.4L3.6,-11.2Z', '#4a3a2a');
      fur(g, q, -3, -9.4, 5, -6.6, 16, 2, C.mane, .6, .5);
    }
  };

  Q.dog = {
    w: 17, top: 36, lie: 8.5, stride: 12, period: .62, lift: 3,
    body: 'M-12.4,-19.6C-11,-22.6 -7,-22 -3.6,-21C0,-20.2 4,-22.4 7,-23C11,-22.4 13.4,-18 12.4,-14C11,-10 7,-9 3,-10C-1,-11 -3.4,-13 -6,-13.6C-9,-11.6 -13,-12 -13.6,-15C-14.4,-17 -13.6,-18.6 -12.4,-19.6Z',
    box: [-17, -27, 34, 21], y: [-23, -9],
    front: { x: 8, y: -13, knee: -6, past: 1.8, r: [3.2, 1.8, 1.3, 1.25, 1.5] }, hind: { x: -9.4, y: -17, hock: 6.6, stifle: 3.8, back: 2.6, past: 1.8, r: [4.6, 3.1, 1.45, 1.2, 1.5] }, foot: 'paw', hw: 1.7,
    neck: [4.5, -22, 12, -13.4], crest: 1, throat: 1, poll: [-2.6, -3.4], jaw: [-1, 3.8],
    head: { idle: [13, -26, .1], walk: [14.4, -23.6, .22], eat: [16.5, -7.6, .72], sleep: [14, -4.6, .1], sit: [9.6, -26.4, .06], lie: [13.6, -13, .08] },
    headBox: [-7, -9, 23, 16], eye: [3.4, -2.2, 1.05], ear: [-1.4, -4.4, 4.2, 6.6],
    tufts: [[[12.3, -18, .2], [12.4, -13, .9], [7, -9.6, 2], [3, -10, 2.2], [-3.4, -12.6, 2.2]], [[-11, -12.4, 2.4], [-13.8, -16, 3.1], [-12.6, -19.8, 3.6]]], tl: 1.7,
    coats: [
      { c: '#a56a34', chest: '#e8d6b4', ears: '#6e4020', flop: 1 }, { c: '#2e2624', chest: '#b9783c', ears: '#201a18', flop: 1, tan: 1 }, { c: '#8c8278', chest: '#d8d0c2', ears: '#5e554e' },
      { c: '#c89a5e', chest: '#f0e2c2', ears: '#a0743e' }, { c: '#e6ddcc', chest: '#f4eee0', ears: '#8a5026', flop: 1, patch: '#8a5026' }],
    paintBody(g, C, q) {
      if (C.patch) { blob(g, q, -9, -20, 6, C.patch); blob(g, q, 4, -20, 4, C.patch); }
      soft(g, 9, -14, 5, 7, hexRgb(C.chest), .85); soft(g, -9, -17, 6, 6, '255,226,180', .18); soft(g, -6, -13, 4, 4, '30,10,14', .28);
      if (C.tan) soft(g, -3, -20, 14, 5, '10,6,8', .4);
      fur(g, q, -14, -23, 13, -10, 170, 2, C.c, .5, .4); line(g, 'M5,-21C6,-17 9,-14 12,-13M-10,-21C-6,-18 -6,-15 -8,-12.6', 'rgba(30,10,10,.2)', .7);
    },
    paintHead(g, C, q) {
      volume(g, 'M-4,-2.6C-3,-7 3,-7 5,-4.4L7,-2.6L11.6,-2C14,-1.6 13.8,1.2 12,2.2L6.4,3.6C4,5.4 -1,5.4 -3.2,3.6C-5.2,1.6 -5.2,-.6 -4,-2.6Z', -6.5, 5, C.c, () => {
        fill(g, 'M3,1.6C7,.4 10,.6 14,-.4V7H0Z', C.chest); if (C.patch) blob(g, q, -1, -3, 3.6, C.patch); if (C.tan) { oval(g, 3, -4.4, 1.2, .8, C.chest); }
        fur(g, q, -5, -7, 9, 5, 45, 1.4, C.c, .4, .3);
      });
      oval(g, 12.5, -.8, 1.35, 1.1, '#171010'); oval(g, 12.1, -1.2, .45, .3, 'rgba(255,255,255,.55)'); line(g, 'M12.2,.4V1.2C10.4,2.2 8,2 6.4,2.4', 'rgba(20,8,6,.6)', .55);
      fill(g, 'M9,1.2l.2,.1', '#000'); for (const [x, y] of [[9.4, .2], [10.4, .6], [8.8, 1]]) oval(g, x, y, .22, .22, 'rgba(30,12,8,.6)');
    }
  };

  Q.cat = {
    w: 13, top: 25, lie: 5, stride: 10, period: .46, lift: 2.2,
    body: 'M-10,-11.6C-9,-14.6 -5,-13.8 -2,-13C2,-13.2 5,-14.6 7,-13.6C10,-12 10.2,-8.2 8,-6.6C5,-5 2,-6 -1,-6.4C-4,-6.8 -6,-5 -8,-5.8C-11,-7 -11.4,-9.4 -10,-11.6Z',
    box: [-13, -17, 26, 14], y: [-14, -5],
    front: { x: 6.2, y: -8, knee: -4, past: 1.1, r: [2.1, 1.35, 1.05, 1, 1.15] }, hind: { x: -7, y: -10, hock: 4, stifle: 3, back: 2, past: 1.1, r: [3.1, 2.2, 1.1, .95, 1.15] }, foot: 'paw', hw: 1.25,
    neck: [5, -13, 9.4, -9], crest: .4, throat: .4, poll: [-2.6, -2.4], jaw: [-.6, 3.4],
    head: { idle: [10.6, -14.6, 0], walk: [11.4, -13.6, .08], eat: [13.4, -5.4, .42], sleep: [6.4, -4.6, .24], sit: [4.8, -18.2, 0], lie: [9.4, -9.6, 0] },
    headBox: [-9, -11, 20, 19], eye: [1.1, -.7, .95], ear: [0, 0, 0, 0],
    tufts: [[[9.6, -11.6, .3], [9.4, -8.4, 1.3], [5, -6, 2.3], [-1, -6.6, 2.4], [-6, -5.6, 2.4], [-10.6, -8, 2.8], [-10.6, -11.6, 3.6]]], tl: 1.25,
    coats: [
      { c: '#d0832f', belly: '#f3dcb4', stripe: '#8e4a16', iris: '#b7a22c' }, { c: '#8b8078', belly: '#d9d0c2', stripe: '#453c38', iris: '#8ca43a' },
      { c: '#2b2529', belly: '#3b343a', iris: '#d8a622' }, { c: '#eee6d8', belly: '#fbf6ea', patch: '#c9772a', patch2: '#342a28', iris: '#6f93a8' },
      { c: '#332c2e', belly: '#f3eee4', iris: '#9ab036', tux: 1 }],
    paintBody(g, C, q) { catCoat(g, C, q, -10, -14, 10, -5); soft(g, -7, -10, 4, 4, '255,226,180', .2); line(g, 'M4,-13C4,-10 6,-8 8,-7M-7,-13C-4,-11 -4,-8 -6,-6', 'rgba(30,10,10,.22)', .55); },
    paintHead(g, C, q) {
      ear(g, 2.2, -2.8, .34, 3.2, 4.3, sh(C.patch2 || C.c, .82), '#b9766a');
      volume(g, 'M-4.4,-.6C-4.6,-4 -1.6,-5 1,-4.6C4,-4.4 5,-2.4 5,-.8C6.4,0 6.4,2 4.8,2.8C3.4,4.4 -1,4.8 -2.8,3.2C-4.2,2.2 -4.4,.8 -4.4,-.6Z', -4.8, 4.4, C.c, () => {
        if (C.patch) { blob(g, q, -3, -3, 3, C.patch); blob(g, q, 3, -4, 2.4, C.patch2); }
        soft(g, 3.8, 2.2, 3.4, 2.6, hexRgb(C.belly), 1); if (C.tux) fill(g, 'M.6,6L2.4,.8L4,-1L5,1L8,0V6Z', C.belly);
        if (C.stripe) line(g, 'M-1.4,-5L-.6,-2.8M.6,-5.2L1,-3M2.4,-5L2.2,-3.2M-4.6,-.4L-2,.2M-4.4,1.4L-2.2,1.6', C.stripe, .65);
        fur(g, q, -5, -5, 6, 4, 34, 1.1, C.c, .3, .28);
      });
      ear(g, -2.4, -2.9, -.3, 3.6, 4.6, C.patch ? C.patch : C.c, '#cf8a7c');
      fill(g, 'M4.6,.4L6,.5L5.2,1.6Z', '#b95c58'); line(g, 'M5.2,1.6V2.2C4.6,2.8 3.8,2.8 3.2,2.4', 'rgba(30,12,10,.65)', .4);
      line(g, 'M3.6,1.6C6,.8 7.6,.8 9.4,.2M3.6,2.2C6,2.2 7.6,2.6 9,3.2M3,2.4C4,3.6 5,4.4 6.4,5', 'rgba(255,250,240,.75)', .25);
    }
  };

  Q.pig = {
    w: 22, top: 33, lie: 6, stride: 10, period: .72, lift: 2.4,
    body: 'M-17,-22.4C-13,-28.4 -2,-28.6 5,-27.4C11,-26.4 14.4,-22.4 15.2,-18C16,-12.4 12.4,-9 7,-8C0,-6 -8,-7 -12,-9C-17.4,-11 -20.6,-16.4 -17,-22.4Z',
    box: [-22, -31, 40, 27], y: [-28, -7],
    front: { x: 9, y: -12, knee: -6, past: 2, r: [4.2, 2.7, 1.7, 1.45, 1.6] }, hind: { x: -13, y: -16, hock: 6, stifle: 3.4, back: 2, past: 2, r: [5.4, 3.8, 2, 1.45, 1.6] }, foot: 'cloven', hw: 2,
    neck: [5, -27, 11, -9], crest: -1, throat: 1.5, poll: [-4, -7], jaw: [-3, 6.4],
    head: { idle: [16, -18, .34], walk: [16.6, -17.4, .4], eat: [18, -9, .72], sleep: [18, -5.4, .1], sit: [16, -18, .2], lie: [17.6, -10, .28] },
    headBox: [-10, -13, 29, 24], eye: [3.6, -2.6, .85], ear: [-1.4, -5.6, 5.6, 8],
    tufts: [[[11, -24.6, 4.6], [3, -27.6, 4.4], [-8, -27.6, 4.2], [-15, -24, 3.9]]], tl: 1.5,
    coats: [{ c: '#d9a090', muz: '#d98a82' }, { c: '#6a5048', muz: '#8a625a' }, { c: '#dcab98', muz: '#d98a82', patch: '#3c302e' }, { c: '#a8683c', muz: '#b9786a' }],
    paintBody(g, C, q) {
      if (C.patch) { blob(g, q, -10, -20, 6.4, C.patch); blob(g, q, 5, -14, 4.6, C.patch); }
      soft(g, -12, -20, 8, 8, '255,226,200', .24); soft(g, 7, -19, 6, 8, '255,226,200', .14); soft(g, -5, -12, 8, 4, '255,190,170', .2); soft(g, -5, -20, 4, 9, '60,14,20', .14);
      fur(g, q, -20, -28, 15, -8, 110, 1.9, C.c, .9, .3); line(g, 'M5,-25C6,-19 9,-14 13,-12M-12,-26C-8,-20 -9,-14 -12,-10', 'rgba(60,14,20,.22)', .8);
    },
    paintHead(g, C, q) {
      volume(g, 'M-6,-7.6C0,-9 5,-6 9,-2.2L13.6,-1.4C15.6,-.6 15.6,5 13.4,5.8L8,5.2C4,8.4 -3,9 -6,6C-9,2 -9,-4 -6,-7.6Z', -9, 9, C.c, () => { if (C.patch) blob(g, q, -3, -3, 4.6, C.patch); soft(g, -1, 3, 6, 5, '255,190,170', .28); fur(g, q, -8, -8, 12, 7, 30, 1.5, C.c, .5, .3); });
      oval(g, 13.8, 2.2, 1.9, 3.7, C.muz, -.14); g.strokeStyle = LINE; g.lineWidth = .6; g.stroke(); oval(g, 14, .9, .55, .95, '#4a2220', -.2); oval(g, 14, 3.7, .55, .95, '#4a2220', -.2);
      line(g, 'M13,5.6C10,4.4 8,4.4 5.6,3', 'rgba(50,14,14,.55)', .55);
    }
  };

  Q.sheep = {
    w: 20, top: 40, lie: 9.6, stride: 10, period: .82, lift: 2.6,
    body: null, box: [-21, -36, 40, 30], y: [-32, -9],
    front: { x: 8, y: -13, knee: -6.6, past: 2.2, r: [3, 1.6, 1.15, 1.05, 1.25] }, hind: { x: -11, y: -17, hock: 7.4, stifle: 3, back: 2, past: 2.2, r: [3.8, 2.6, 1.35, 1.05, 1.25] }, foot: 'cloven', hw: 1.6,
    neck: [7, -28, 12, -17], crest: 1, throat: 1.5, poll: [-2.4, -3.6], jaw: [-2, 3.8],
    head: { idle: [16, -30.4, .5], walk: [16.6, -29, .46], eat: [18, -10, 1.06], sleep: [17, -16, .7], sit: [16, -30, .4], lie: [17, -23, .4] },
    headBox: [-8, -9, 22, 17], eye: [3.6, -1.4, .95], ear: [-1.8, -2.4, 3, 6],
    coats: [{ c: '#e8dfc9', face: '#3a2e2a', low: '#3a2e2a' }, { c: '#ece4d2', face: '#dccdb2', low: '#c9b594' }, { c: '#cfc3a8', face: '#6a4c38', low: '#5a4030' }, { c: '#5a4a42', face: '#2a201c', low: '#2a201c' }],
    paintBody(g, C, q) {
      const p = new Path2D(); // toison : silhouette en boucles
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; p.moveTo(0, 0); p.arc(-1.5 + cos(a) * 13, -20 + sin(a) * 8.4, 3.4 + q() * 1.1, 0, TAU); }
      p.moveTo(-1.5 + 13.6, -20); p.ellipse(-1.5, -20, 13.6, 9, 0, 0, TAU);
      line(g, p, LINE, 1.3); fill(g, p, C.c); g.save(); g.clip(p);
      for (let i = 0; i < 150; i++) { const x = -19 + q() * 35, y = -32 + q() * 24, r = 1 + q() * 1.2, a = q() * 6; g.beginPath(); g.arc(x, y, r, a, a + 3.6); g.strokeStyle = i % 3 ? sh(C.c, .72) : sh(C.c, 1.5); g.lineWidth = .55; g.stroke(); }
      const G = g.createLinearGradient(0, -31, 0, -9); G.addColorStop(0, 'rgba(255,244,214,.34)'); G.addColorStop(.45, 'rgba(255,244,214,0)'); G.addColorStop(1, 'rgba(40,18,30,.46)'); g.fillStyle = G; g.fillRect(-22, -36, 42, 30); g.restore();
    },
    paintHead(g, C, q) {
      volume(g, 'M-3.4,-4C1,-6 5,-4.6 10,-1.6C12.4,0 12,3 9.4,3.8C6,4.4 3,4.2 0,4.8C-3.4,4.2 -4.4,0 -3.4,-4Z', -6, 5, C.face, () => { soft(g, 9, 1, 4, 3, '255,226,200', .2); fur(g, q, -4, -5, 11, 4, 20, 1.2, C.face, .4, .3); });
      line(g, 'M10,.2L9.6,1.8M9.6,1.8C8,2.8 6,2.8 4.6,3', 'rgba(10,4,4,.65)', .55);
      for (const [x, y, r] of [[-3, -4, 2.6], [-.4, -5.2, 2.5], [2, -4.8, 1.9], [-4, -1.4, 2.2]]) { oval(g, x, y, r, r * .85, C.c); g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = .4; g.stroke(); }
    }
  };
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; }
  function blob(g, q, x, y, r, col) { // tache de robe irrégulière
    g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, k = r * (.65 + q() * .6), X = x + cos(a) * k, Y = y + sin(a) * k * .82; if (i) g.quadraticCurveTo(x + cos(a - .39) * k * 1.15, y + sin(a - .39) * k, X, Y); else g.moveTo(X, Y); } g.closePath(); g.fillStyle = col; g.fill();
  }
  function catCoat(g, C, q, x0, y0, x1, y1) {
    const w = x1 - x0, h = y1 - y0;
    if (C.patch) { blob(g, q, x0 + w * .2, y0 + h * .2, w * .26, C.patch); blob(g, q, x0 + w * .68, y0 + h * .12, w * .22, C.patch2); blob(g, q, x0 + w * .45, y0 + h * .55, w * .14, C.patch); }
    soft(g, x1 - w * .14, y1 - h * .1, w * .34, h * .6, hexRgb(C.belly), .92);
    if (C.stripe) { const p = new Path2D(); for (let i = 0; i < 6; i++) { const x = x0 + w * (.1 + i * .15) + q(); p.moveTo(x, y0 - 1); p.quadraticCurveTo(x + 1.6, y0 + h * .3, x - .4, y0 + h * (.42 + q() * .26)); } line(g, p, C.stripe, .95); }
    fur(g, q, x0, y0, x1 + 1, y1, 110, 1.5, C.c, .45, .3);
  }

  /* ---------- mémoire : allure calée sur la distance, passage en douceur d'une attitude à l'autre ---------- */
  const MEM = new Map(); let M = null;
  function recall(kind, seed, x, y, t, state, s) {
    const key = kind + '|' + seed; let m = MEM.get(key);
    if (!m) { if (MEM.size > 200) MEM.clear(); MEM.set(key, m = { t, x, y, ph: 0, moved: 0, H: null, dy: null, dt: 0, fast: 0 }); }
    let dt = t - m.t; const d = Math.hypot(x - m.x, y - m.y);
    if (dt < 0 || dt > .4 || d > 60) { dt = 0; m.H = null; m.dy = null; }
    if (d > .05 && d <= 60) m.moved = 1;
    const S = Q[kind] || BIRD[kind];
    if (state === 'walk' && S) { m.ph += m.moved ? min(d / (S.stride * 1.5 * s), dt * 2.5 / S.period) : dt / S.period; if (dt > 0) m.fast += ((d / dt > 110 * s ? 1 : 0) - m.fast) * min(1, dt * 4); }
    m.t = t; m.x = x; m.y = y; m.dt = dt; return m;
  }
  const soften = (a, b, rate = 9) => a === null || !M.dt ? b : a + (b - a) * (1 - Math.exp(-M.dt * rate));
  // mèches qui débordent de la silhouette : [x, y, direction (radians)] le long du contour
  function tufts(g, pts, col, len) {
    const q = rng(pts.length * 77 + 3), a = new Path2D(), b = new Path2D();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, d0] = pts[i], [x1, y1, d1] = pts[i + 1], n = max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.3));
      for (let j = 0; j < n; j++) { const u = (j + q() * .6) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, d = d0 + (d1 - d0) * u + (q() - .5) * .35, l = len * (.6 + q() * .8), p = q() < .5 ? a : b; p.moveTo(x - cos(d) * .8, y - sin(d) * .8); p.quadraticCurveTo(x + cos(d) * l * .5, y + sin(d) * l * .5 - .2, x + cos(d) * l, y + sin(d) * l + l * .3); }
    }
    g.lineWidth = .55; g.strokeStyle = sh(col, .72); g.stroke(a); g.strokeStyle = sh(col, 1.08); g.stroke(b);
  }
  // gueule ouverte (bâillement) au bout du museau : repère de la tête
  const MOUTH = { dog: [7, 2.4, 6, 3.6], cat: [3.4, 2.2, 2.6, 2.4], horse: [16, 4.4, 7, 4], cow: [13.6, 5, 5, 3] };
  function mouth(c, kind, k) {
    const m = MOUTH[kind]; if (!m || k < .05) return; const [x, y, w, h] = m;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y - .6); c.quadraticCurveTo(x + w * .8, y + h * k, x, y + h * k * .5); c.closePath(); c.fillStyle = '#5a1a1e'; c.fill(); c.strokeStyle = LINE; c.lineWidth = .55; c.stroke();
    c.beginPath(); c.ellipse(x + w * .45, y + h * k * .5, w * .3, h * k * .18, .1, 0, TAU); c.fillStyle = '#d8707a'; c.fill();
    c.fillStyle = '#fbf4e4'; c.beginPath(); c.moveTo(x + w * .72, y - .5); c.lineTo(x + w * .8, y + h * k * .35); c.lineTo(x + w * .9, y - .6); c.fill();
  }
  const bump = (t, period, from, to) => { const u = (t / period) % 1; return u < from || u > to ? 0 : sin((u - from) / (to - from) * Math.PI); }; // geste ponctuel, périodique

  /* ---------- pied ---------- */
  function foot(c, S, x, y, rot, col) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); const w = S.hw;
    c.beginPath();
    if (S.foot === 'paw') { c.ellipse(.5, -w * .55, w, w * .62, 0, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = LINE; c.lineWidth = .55; c.stroke(); c.beginPath(); c.moveTo(w * .5, -w * .7); c.lineTo(w * .9, -.1); c.moveTo(w * .05, -w * .5); c.lineTo(w * .3, 0); c.stroke(); }
    else {
      c.moveTo(-w * .7, -w * 1.35); c.lineTo(w * .55, -w * 1.35); c.lineTo(w * 1.15, 0); c.lineTo(-w * .95, 0); c.closePath(); c.fillStyle = S.foot === 'hoof' ? '#2e231d' : '#3a2c26'; c.fill(); c.strokeStyle = LINE; c.lineWidth = .55; c.stroke();
      if (S.foot === 'cloven') { c.beginPath(); c.moveTo(w * .25, -w * .9); c.lineTo(w * .4, 0); c.strokeStyle = '#140c0a'; c.stroke(); }
      else { c.beginPath(); c.moveTo(-w * .55, -w * 1.1); c.lineTo(w * .45, -w * 1.1); c.strokeStyle = 'rgba(255,240,220,.28)'; c.lineWidth = .6; c.stroke(); }
    }
    c.restore();
  }
  const P = [];
  // patte : far = côté opposé (plus sombre), gx = pied par rapport à l'aplomb, lf = levée
  function leg(c, S, C, hind, far, gx, lf, dy) {
    const d = hind ? S.hind : S.front, x = d.x + (far ? (hind ? 3 : -2.6) : 0), y = d.y + dy, up = lf * S.lift, fx = x + gx, k = far ? .7 : 1;
    const base = C.low && !hind ? C.c : C.c, col = sh(base, .9 * k), low = C.patch && S === Q.cow ? C.low : C.low || (C.tan ? C.chest : C.c);
    let ax, ay;
    if (hind) {
      const hx = x + gx * .55 - d.back - lf * 1.2, hy = -d.hock - up * .85 + dy * .2;
      ax = fx - d.back * .25 - lf * d.past * .9; ay = -d.past * .9 - up;
      P[0] = x; P[1] = y; P[2] = (x + hx) / 2 + d.stifle + lf * 1.4; P[3] = (y + hy) / 2 + 1; P[4] = hx; P[5] = hy; P[6] = ax; P[7] = ay - .2;
    } else {
      ax = fx - .5 - lf * d.past * 1.3; ay = -d.past - up * .95;
      const ky = d.knee - up * .8 + dy * .2;
      P[0] = x - 1.2; P[1] = y; P[2] = x + gx * .28; P[3] = (y + ky) / 2 + .8; P[4] = (x + ax) / 2 + lf * S.lift * .55 + .3; P[5] = ky; P[6] = ax; P[7] = ay;
    }
    P[8] = fx + .2 - lf * d.past * 1.7; P[9] = -up - d.past * .35; P.length = 10;
    if (lf < .12) { c.beginPath(); c.ellipse(P[8] + .4, .2, S.hw * 1.7, S.hw * .42 + .2, 0, 0, TAU); c.fillStyle = 'rgba(25,8,16,.24)'; c.fill(); }
    taper(c, P, d.r, col, far ? 1 : (hind ? 2 : 1));
    if (low !== C.c || C.sock) { // bas de jambe d'une autre teinte, balzane
      const lc = sh(C.sock && (hind ? !far : far) ? '#ece4d4' : low, C.sock && (hind ? !far : far) ? k * .96 : k), i = hind ? 4 : 4;
      tail(c, P[i], P[i + 1], P[i] + (P[6] - P[i]) * .4, P[i + 1] + (P[7] - P[i + 1]) * .4, P[6], P[7], P[8], P[9], d.r[2] * .98, d.r[3], d.r[4] * .96, lc, -1);
    }
    foot(c, S, P[8] + .1, -up + (S.foot === 'paw' ? 0 : .1), lf * (hind ? .5 : .7), S.foot === 'paw' ? sh(C.tux || C.tan ? C.belly || C.chest : C.belly || C.chest || low, k * .96) : null);
  }

  function neckHead(c, S, C, kind, v, hx, hy, ha, shut, t, ph, state) {
    const ca = cos(ha), sa = sin(ha), px = hx + S.poll[0] * ca - S.poll[1] * sa, py = hy + S.poll[0] * sa + S.poll[1] * ca, jx = hx + S.jaw[0] * ca - S.jaw[1] * sa, jy = hy + S.jaw[0] * sa + S.jaw[1] * ca;
    const dy = state.dy, wx = S.neck[0], wy = S.neck[1] + dy, bx = S.neck[2], by = S.neck[3] + dy;
    const nl = Math.hypot(px - wx, py - wy) || 1, ux = (py - wy) / nl, uy = -(px - wx) / nl, cx = (wx + px) / 2 + ux * S.crest, cy = (wy + py) / 2 + uy * S.crest;
    const tx = (jx + bx) / 2 - S.throat * .2, ty = (jy + by) / 2 + S.throat;
    const col = C.c, rgb = hexRgb(col), mx = (wx + bx) / 2 - 3, my = (wy + by) / 2 + 1, G = c.createLinearGradient(mx, my, mx + ((px + jx) / 2 - mx) * .45, my + ((py + jy) / 2 - my) * .45);
    G.addColorStop(0, `rgba(${rgb},0)`); G.addColorStop(1, col);
    c.beginPath(); c.moveTo(wx - 5, wy + 3); c.quadraticCurveTo(wx - 1, wy - .6, wx, wy + .2); c.quadraticCurveTo(cx, cy, px, py); c.lineTo(jx, jy); c.quadraticCurveTo(tx, ty, bx, by); c.quadraticCurveTo(bx - 5, by + 1, wx - 5, wy + 3); c.closePath(); c.fillStyle = G; c.fill();
    c.beginPath(); c.moveTo(jx, jy); c.quadraticCurveTo(tx, ty, bx, by); c.quadraticCurveTo(tx - 3, ty - 3, jx - 1, jy - 2.6); c.closePath(); c.fillStyle = 'rgba(30,10,20,.2)'; c.fill();
    if (kind !== 'sheep') { // poils de l'encolure
      const a = new Path2D(), b = new Path2D(), L = nl * .07 + .8;
      for (let i = 0; i < 34; i++) { const u = .12 + (i * .618 % 1) * .8, v = .12 + (i * .377 % 1) * .72, X = wx + (px - wx) * u + (bx + (jx - bx) * u - wx - (px - wx) * u) * v, Y = wy + (py - wy) * u + (by + (jy - by) * u - wy - (py - wy) * u) * v, p = i & 1 ? a : b; p.moveTo(X, Y); p.lineTo(X - L * .7, Y + L * .75); }
      c.lineWidth = kind === 'cat' ? .28 : .45; c.strokeStyle = sh(col, .66); c.stroke(a); c.strokeStyle = sh(col, 1.3); c.stroke(b);
    }
    if (C.chest) { c.beginPath(); c.moveTo(jx, jy); c.quadraticCurveTo(tx, ty, bx, by); c.quadraticCurveTo(tx - 3, ty - 2, jx - 1.4, jy - 1); c.fillStyle = C.chest; c.fill(); }
    c.strokeStyle = LINE; c.lineWidth = .65; c.beginPath(); c.moveTo(wx, wy + .2); c.quadraticCurveTo(cx, cy, px, py); c.moveTo(jx, jy); c.quadraticCurveTo(tx, ty, bx, by); c.stroke();
    if (kind === 'sheep') { for (let i = 0; i < 4; i++) { const u = i / 3.4, a = 1 - u; const x = a * a * wx + 2 * a * u * cx + u * u * px, y = a * a * wy + 2 * a * u * cy + u * u * py; c.beginPath(); c.arc(x + 1, y + 2.4, 3.1 - i * .35, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.arc(x + 1, y + 2.4, 3.1 - i * .35, 3.4, 5.6); c.strokeStyle = 'rgba(60,40,30,.5)'; c.lineWidth = .6; c.stroke(); } }
    else { c.beginPath(); for (let i = 1; i < 7; i++) { const u = i / 8, a = 1 - u, x = a * a * wx + 2 * a * u * cx + u * u * px, y = a * a * wy + 2 * a * u * cy + u * u * py + 3 + (i % 3) * 1.6; c.moveTo(x + 1.6, y); c.lineTo(x - .4, y + 1.4); } c.strokeStyle = sh(col, .72); c.lineWidth = .45; c.stroke(); }
    const [ex, ey, ew, eh] = S.ear, twitch = sin(t * .9 + ph) > .93 ? sin(t * 23) * .28 : 0;
    c.save(); c.translate(hx, hy); c.rotate(ha);
    if (kind === 'horse') ear(c, ex + 2.6, ey - .2, -ha * .55 + .32 + twitch * .5, ew, eh * .92, sh(C.c, .66));
    spr(c, kind + v + 'h', S.headBox, g => S.paintHead(g, C, rng(v * 97 + 5)));
    if (kind === 'horse') { ear(c, ex, ey, -ha * .6 - .12 + twitch, ew, eh, C.c, sh(C.c, .55)); c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(ex + 1.4 + i * .3, ey - .6); c.quadraticCurveTo(ex + 5 + i, ey - .6, ex + 5.4 + i * 1.3, ey + 1.8 + (i % 2) * 1.6); } c.strokeStyle = C.mane; c.lineWidth = .7; c.stroke(); }
    else if (kind === 'cow') ear(c, ex, ey, -1.72 - ha * .5 + twitch, ew, eh, C.patch ? C.patch : sh(C.c, .86), '#c08a76');
    else if (kind === 'sheep') ear(c, ex, ey, -2.05 - ha * .3 + twitch, ew, eh, C.face, '#a8756a');
    else if (kind === 'pig') ear(c, ex, ey, 1.02 - ha * .2 + twitch * .5, ew, eh, sh(C.patch || C.c, .9), C.muz);
    else if (kind === 'dog') { if (C.flop) ear(c, ex, ey + .6, 3.5 - ha + twitch * .5 + state.flop, ew, eh, C.ears); else { ear(c, ex + 2.6, ey, .3 - ha * .5, ew * .8, eh * .85, sh(C.ears, .8)); ear(c, ex, ey, -.2 - ha * .5 + twitch, ew, eh, C.ears, '#8a5a50'); } }
    const E = S.eye, gape = state.yawn || 0; if (gape > .5) shut = true;
    mouth(c, kind, gape);
    if (kind === 'cat') { eye(c, E[0], E[1], E[2], shut, C.iris); eye(c, E[0] + 2.9, E[1] - .05, E[2] * .72, shut, C.iris); }
    else eye(c, E[0], E[1], E[2], shut, kind === 'sheep' ? '#8a6420' : null);
    c.restore();
    if (kind === 'horse') { // crinière le long de l'encolure
      c.beginPath(); for (let i = 0; i <= 15; i++) { const u = i / 16, a = 1 - u, x = a * a * wx + 2 * a * u * cx + u * u * px, y = a * a * wy + 2 * a * u * cy + u * u * py, L = 7 + (i * 5 % 4) * 1.3, w = sin(t * 2 + i) * state.wind; c.moveTo(x + 1, y - .6); c.quadraticCurveTo(x - 2.4 + w, y + 1.6, x - 1.4 + w * 1.6 - (i % 3), y + L); }
      c.strokeStyle = sh(C.mane, .75); c.lineWidth = 1.25; c.stroke(); c.beginPath(); for (let i = 1; i <= 14; i += 2) { const u = i / 16, a = 1 - u, x = a * a * wx + 2 * a * u * cx + u * u * px, y = a * a * wy + 2 * a * u * cy + u * u * py; c.moveTo(x, y); c.quadraticCurveTo(x - 2.6, y + 1.6, x - 2, y + 5.6); } c.strokeStyle = sh(C.mane, 1.12); c.lineWidth = .6; c.stroke();
    }
  }

  function tails(c, S, C, kind, t, ph, st, dy) {
    const w = sin(t * 2.2 + ph), flick = max(0, sin(t * .7 + ph) - .8) * 5 * sin(t * 9);
    if (kind === 'horse') {
      const x = -23, y = -46 + dy, s = w * 2.2 + flick * 4 - (st.walk ? 3 : 0), end = st.lie ? -2 : -13;
      tail(c, x, y, x - 9, y, x - 7 + s * .5, y + 17, x - 6 + s, end, 2.6, 5.4, .7, C.mane, 0);
      c.beginPath(); for (let i = 0; i < 7; i++) { const o = (i - 3) * 1.6; c.moveTo(x - 1, y + .5); c.bezierCurveTo(x - 8 + o * .2, y + 1, x - 7 + o + s * .6, y + 18, x - 6.6 + o * 1.3 + s * 1.2, end + (i % 3) * 2.4); } c.strokeStyle = sh(C.mane, i2(C.mane)); c.lineWidth = .6; c.stroke();
    } else if (kind === 'cow') {
      const x = -26.4, y = -43 + dy, s = w * 2 + flick * 6, end = st.lie ? -3 : -12;
      tail(c, x, y, x - 4, y + 2, x - 3 + s * .3, y + 18, x - 2 + s, end, 1.7, 1, .7, sh(C.c, .9), 0); tail(c, x - 2 + s, end - 2, x - 2 + s, end + 1, x - 3 + s, end + 4, x - 3 + s * 1.3, end + 7, .9, 2.6, .5, C.mane, -1);
    } else if (kind === 'dog') {
      const x = -12.4, y = -19 + dy, wag = sin(t * (st.walk || st.sit ? 9 : 3) + ph) * (st.sleep ? 0 : 2.4);
      if (st.sleep) tail(c, x, y + 2, x - 6, y + 4, x - 5, -1, x + 4, -1.2, 1.9, 1.6, .5, C.c, 0);
      else { tail(c, x, y, x - 5, y - 1, x - 7 + wag, y - 6, x - 5.4 + wag * 1.5, y - 10, 1.9, 1.7, .5, C.c, 0); }
    } else if (kind === 'cat') {
      const x = -9.6, y = -11 + dy;
      tail(c, x, y, x - 6, y + 1, x - 8 + w, y - 8, x - 4 + w * 2.6, y - 12, 1.5, 1.45, .9, sh(C.patch2 || C.c, .92), 0);
      if (C.stripe) { c.beginPath(); for (const i of [2, 3, 4, 5]) { c.moveTo(TP[i * 2] - 1.2, TP[i * 2 + 1] - .2); c.lineTo(TP[i * 2] + 1.2, TP[i * 2 + 1] + .2); } c.strokeStyle = C.stripe; c.lineWidth = .6; c.stroke(); }
    } else if (kind === 'pig') {
      const x = -18.4, y = -21 + dy; c.beginPath(); c.moveTo(x + 1, y); c.bezierCurveTo(x - 4, y - 1 + w, x - 5, y + 4, x - 2.4, y + 3.4); c.bezierCurveTo(x - 1, y + 2.6, x - 2, y + .6, x - 3.6, y + 1.4); c.quadraticCurveTo(x - 6, y + 3 + w, x - 5.6, y + 6); c.strokeStyle = LINE; c.lineWidth = 1.7; c.stroke(); c.strokeStyle = sh(C.c, .9); c.lineWidth = .9; c.stroke();
    } else { // mouton : queue courte et laineuse
      const x = -15, y = -23 + dy; for (const [a, b, r] of [[0, 0, 3.4], [-1.2, 2.8, 2.6], [-1.4, 5, 2]]) { c.beginPath(); c.arc(x + a + flick * .2, y + b, r, 0, TAU); c.fillStyle = sh(C.c, .93); c.fill(); c.beginPath(); c.arc(x + a + flick * .2, y + b, r, 1.6, 4.2); c.strokeStyle = 'rgba(60,40,30,.55)'; c.lineWidth = .6; c.stroke(); }
    }
  }
  const i2 = col => parseInt(col.slice(1, 3), 16) > 170 ? .76 : 1.1;

  // corps couché : pattes repliées sous le ventre
  function folded(c, S, C, kind, far) {
    const k = far ? .7 : .92, o = far ? -2 : 0, low = sh(C.low || C.c, k), col = sh(C.c, k), f = S.front, h = S.hind, rf = f.r, x = f.x + o, hx = h.x + o;
    P[0] = x - 3; P[1] = -rf[0] - 1; P[2] = x + 3; P[3] = -rf[1] * .9; P[4] = x + f.past + 7 + (kind === 'cat' ? -3 : 0); P[5] = -rf[2]; P.length = 6;
    if (!far || kind === 'dog') taper(c, P, [rf[0] * .86, rf[1], rf[2]], col, 1);
    if (S.foot !== 'paw') { if (far) return; P[0] = x + 7; P[1] = -rf[2] - .4; P[2] = x - 1; P[3] = -rf[3] * .8; P.length = 4; taper(c, P, [rf[2], rf[3]], low, 0); foot(c, S, x - 2.6, 0, -1.2); }
    else foot(c, S, P[4] + .6, 0, 0, sh(C.belly || C.chest || C.c, k));
    if (!far) { // cuisse repliée
      const r = h.r[0];
      c.beginPath(); c.ellipse(hx + r * .5, -r * .95, r * 1.2, r * .95, -.2, 0, TAU); c.fillStyle = sh(C.c, .94); c.fill(); c.beginPath(); c.ellipse(hx + r * .5, -r * .95, r * 1.2, r * .95, -.2, -2.6, 1.2); c.strokeStyle = LINE; c.lineWidth = .65; c.stroke();
      P[0] = hx; P[1] = -h.r[2] - .6; P[2] = hx + r * 1.4; P[3] = -h.r[3]; P.length = 4; taper(c, P, [h.r[2], h.r[3]], low, 0); foot(c, S, hx + r * 1.4 + 1, 0, 0, S.foot === 'paw' ? sh(C.belly || C.chest || C.c, .95) : undefined);
    }
  }

  /* ---------- assis (chien, chat) ---------- */
  const SIT = {
    cat: { b: [-12, -20, 24, 22], d: 'M-7,0C-10.4,-2 -10.6,-8 -6.4,-11.4C-3.6,-13.6 -1.4,-16.4 2,-17.6C5.6,-19 8.4,-16 8.4,-12.4C8.4,-9 6.6,-7 6.6,-4L6.8,-1.4Q8.2,-1 8,0L4,0L3.6,-6C1.6,-5 1.6,-2.4 3,-1.6Q3.6,0 2,0Z', paint(g, C, q) { catCoat(g, C, q, -10, -18, 9, -3); soft(g, -5, -6, 5, 5, '255,226,180', .2); soft(g, -1, -2, 6, 3, '30,10,14', .25); } },
    dog: { b: [-16, -28, 32, 30], d: 'M-10,0C-14.4,-3 -13.6,-11 -8.4,-13.6C-4,-16 -.6,-21.6 4,-23.4C9,-25 12.4,-20 11.6,-15.6C11,-11 8.6,-9 8.8,-5L9,-2Q11.6,-1.6 11.4,0L6,0L5.4,-7.6C3,-6 2.6,-3 4,-1.8Q5,0 3,0Z', paint(g, C, q) { if (C.patch) { blob(g, q, -6, -9, 6, C.patch); blob(g, q, 2, -21, 4, C.patch); } soft(g, 10, -15, 5, 9, hexRgb(C.chest), .9); soft(g, -7, -8, 6, 6, '255,226,180', .2); soft(g, -1, -2, 8, 4, '30,10,14', .28); fur(g, q, -14, -24, 12, -1, 170, 2, C.c, .8, .4); } }
  };
  function sitting(c, S, C, kind, v, t, ph, br) {
    const K = SIT[kind], cat = kind === 'cat', f = S.front;
    const lick = cat ? (t * .075 + ph * .13) % 1 > .72 : 0, pant = !cat && sin(t * .4 + ph) > .3;
    if (!cat) { const wag = sin(t * 8 + ph) * (sin(t * .5 + ph) > 0 ? 3 : .4); tail(c, -10, -3, -15, -4, -17, -1 - abs(wag), -19 - wag * .4, -2.6 - abs(wag), 1.9, 1.6, .5, C.c, 0); }
    // patte avant du fond
    P[0] = cat ? 4.4 : 6.6; P[1] = cat ? -10 : -15; P[2] = P[0] + (cat ? .8 : 1); P[3] = -5; P[4] = P[0] + (cat ? .6 : .8); P[5] = -1; P.length = 6; taper(c, P, [f.r[0] * .8, f.r[2], f.r[3]], sh(C.c, .68), 1); foot(c, S, P[4] + .4, 0, 0, sh(C.belly || C.chest, .76));
    c.save(); c.scale(1, br); spr(c, kind + v + 's', K.b, g => volume(g, K.d, cat ? -18 : -24, 0, C.c, () => K.paint(g, C, rng(v * 71 + 3)))); c.restore();
    foot(c, S, cat ? 6.4 : 9.4, 0, 0, sh(C.belly || C.chest, .98)); foot(c, S, cat ? .8 : 1.4, 0, 0, sh(C.belly || C.chest, .9));
    c.beginPath(); if (cat) { c.moveTo(-6.6, -1); c.bezierCurveTo(-9, -8, -1.6, -10.4, 1, -6); c.quadraticCurveTo(1.8, -3.6, -.4, -1.6); } else { c.moveTo(-9.4, -1); c.bezierCurveTo(-12.6, -10, -2, -14, 1.4, -8); c.quadraticCurveTo(2.6, -4.6, -.6, -1.8); } c.strokeStyle = 'rgba(30,12,10,.4)'; c.lineWidth = .7; c.stroke();
    if (cat) { const tip = sin(t * 3 + ph) > .5 ? sin(t * 8) * 1.6 : 0; tail(c, -6.6, -2.4, -13, -1.4, -5, .2, 5.4 + tip * .2, -1.4 - abs(tip), 1.7, 1.5, .9, sh(C.patch2 || C.c, .9), 0); }
    const h = S.head.sit; let hx = h[0], hy = h[1], ha = h[2] + sin(t * .6 + ph) * .06;
    const scratch = !cat && bump(t + ph, 13, .55, .72) > .15, yawn = bump(t + ph * 1.7, cat ? 17 : 19, .1, .22);
    hy -= yawn * 1.6; ha -= yawn * .3;
    if (scratch) { const b = sin(t * 34) * 1.6; ha += .42 + sin(t * 34) * .05; hx += 1; hy += 2; P[0] = -5; P[1] = -5; P[2] = 3; P[3] = -8 - b * .4; P[4] = 7.6 + b * .5; P[5] = -19 + b; P.length = 6; taper(c, P, [3.4, 1.5, 1.2], C.c, 0); oval(c, 7.8 + b * .5, -19.6 + b, 1.5, 1.7, sh(C.belly || C.chest, .94)); }
    if (lick) { // toilette : la patte monte, la tête se penche et lèche
      const b = sin(t * 9); hx = 7.4; hy = -15 + b * .7; ha = .55 + b * .12;
      P[0] = 5.6; P[1] = -9; P[2] = 10.6; P[3] = -6.6; P[4] = 11.4; P[5] = -11 + b * .5; P.length = 6; taper(c, P, [2, 1.3, 1.15], C.c, 0); oval(c, 11.4, -11.6 + b * .5, 1.3, 1.5, C.belly);
    }
    const st = { dy: 0, flop: scratch ? sin(t * 34) * .25 : 0, wind: 0, yawn };
    neckHeadSit(c, S, C, kind, v, hx, hy, ha, lick || scratch || sin(t * .9 + ph * 2) > .985, t, ph, st);
    if (lick) oval(c, 11.2, -12.4 + sin(t * 9) * .7, .8, .5, '#d9787a');
    else if (pant && !yawn && !scratch) { c.save(); c.translate(hx, hy); c.rotate(ha); oval(c, 9, 3.8 + abs(sin(t * 7)) * .5, 1.2, 2, '#d8707a', -.3); c.restore(); }
  }
  function neckHeadSit(c, S, C, kind, v, hx, hy, ha, shut, t, ph, st) {
    const E = S.eye, cat = kind === 'cat', twitch = sin(t * .9 + ph) > .93 ? sin(t * 23) * .28 : 0;
    c.save(); c.translate(hx, hy); c.rotate(ha);
    spr(c, kind + v + 'h', S.headBox, g => S.paintHead(g, C, rng(v * 97 + 5)));
    if (!cat) { const [ex, ey, ew, eh] = S.ear; if (C.flop) ear(c, ex, ey + .6, 3.4 - ha + twitch * .5, ew, eh, C.ears); else { ear(c, ex + 2.6, ey, .3, ew * .8, eh * .85, sh(C.ears, .8)); ear(c, ex, ey, -.2 + twitch, ew, eh, C.ears, '#8a5a50'); } }
    mouth(c, kind, st.yawn || 0); if (st.yawn > .5) shut = true;
    eye(c, E[0], E[1], E[2], shut, cat ? C.iris : null); if (cat) eye(c, E[0] + 2.9, E[1] - .05, E[2] * .72, shut, C.iris);
    c.restore();
  }

  /* ---------- chat lové ---------- */
  function curled(c, C, v, t, ph) {
    const br = 1 + sin(t * 2 + ph) * .045;
    c.save(); c.scale(1, br);
    spr(c, 'cat' + v + 'z', [-13, -15, 26, 17], g => volume(g, 'M-10.6,-3C-11.4,-9 -5,-12.6 0,-12C6,-11.4 10.6,-7.6 10,-3.4C9.4,.4 3,.2 -2,.2C-7,.4 -10.2,0 -10.6,-3Z', -12, 0, C.c, () => { const q = rng(v * 53 + 9); catCoat(g, C, q, -11, -12, 9, -1); soft(g, -5, -7, 6, 5, '255,226,180', .2); line(g, 'M-7,-1C-7,-7 -1,-9 3,-7', 'rgba(30,10,10,.28)', .7); }));
    c.restore();
    const S = Q.cat;
    c.save(); c.translate(6.2, -4.8 + sin(t * 2 + ph) * .2); c.rotate(.28); spr(c, 'cat' + v + 'h', S.headBox, g => S.paintHead(g, C, rng(v * 97 + 5))); eye(c, 1.1, -.5, 1, true); eye(c, 4, -.55, .72, true); c.restore();
    const tw = sin(t * .8 + ph) > .9 ? sin(t * 9) * 1.2 : 0;
    tail(c, -9.4, -3, -10, 2.4, 2, .6, 8.6 + tw * .4, -1.4 - tw, 1.9, 1.7, .9, sh(C.patch2 || C.c, .88), 0);
  }

  function quad(c, kind, state, t, seed) {
    const S = Q[kind], v = seed % S.coats.length, C = S.coats[v], ph = (seed % 97) * .37, T = t + ph, br = 1 + sin(T * 2.1) * .016;
    let walk = state === 'walk'; const small = kind === 'cat' || kind === 'dog', fast = walk && small && M.fast > .5;
    const auto = small && state === 'idle' ? bump(T, 23, .4, .56) : 0, stretch = state === 'stretch' ? max(.001, ease(min(1, bump(T, 3.2, 0, 1) * 1.8))) : ease(min(1, auto * 1.8));
    if (state === 'stretch') state = 'idle';
    const cyc = walk ? M.ph + ph * .13 : 0;
    if (kind === 'cat' && state === 'sleep') return curled(c, C, v, t, ph);
    if (small && state === 'sit') return sitting(c, S, C, kind, v, t, ph, br);
    const lie = state === 'sit' || state === 'sleep' && kind !== 'horse';
    M.dy = soften(M.dy, lie ? S.lie : 0, 7);
    const dy = M.dy + (walk ? -abs(sin(cyc * TAU)) * S.lift * (fast ? .55 : .14) : 0), rear = fast ? sin(cyc * TAU) * .07 : 0;
    const yawn = stretch > .5 ? (stretch - .5) * 2 : small ? 0 : bump(T, 29, .6, .68);
    const st = { walk, lie, sleep: state === 'sleep', sit: state === 'sit', dy, flop: walk ? sin(cyc * TAU * 2) * (fast ? .4 : .16) : 0, wind: walk ? 1.6 : .4, yawn };
    // position des pieds (ordre : arrière proche, avant proche, arrière loin, avant loin)
    const G = (off, far, hind) => {
      let gx = 0, lf = 0;
      if (state === 'idle' && kind === 'horse' && hind && !far && sin(T * .19) > .35) { gx = 2.6; lf = .17; } // postérieur au repos
      else if (walk && fast) { gait(cyc + (hind ? .5 : 0) + (far ? .1 : 0), .44); gx = F[0] * S.stride * 1.5; lf = F[1] * 1.3; } // bond : les deux antérieurs puis les deux postérieurs
      else if (walk) { gait(cyc + off, .64); gx = F[0] * S.stride; lf = F[1]; }
      else if (state === 'eat' && !hind && !far && !small) gx = S.stride * .14;
      else if (state === 'sleep' && kind === 'horse' && hind && !far) { gx = 2.4; lf = .16; }
      else gx = far ? (hind ? 1.2 : -.6) : 0;
      if (stretch && !hind) gx += stretch * S.stride * .62;
      if (kind === 'horse' && state === 'idle' && !hind && !far) { const k = bump(T, 11, .2, .3); lf = max(lf, k * .8); gx += k * 2; } // frappe du sabot
      leg(c, S, C, hind, far, gx, lf, stretch && !hind ? stretch * (S.front.x - S.hind.x) * .2 : 0);
    };
    if (lie) folded(c, S, C, kind, true); else { G(.5, true, true); G(.75, true, false); }
    if (kind === 'cow' && !lie) udder(c, dy);
    if (!lie) { G(0, false, true); G(.25, false, false); }
    const h = S.head[lie ? (state === 'sleep' ? 'sleep' : 'lie') : state] || S.head.idle;
    let hx = h[0], hy = h[1], ha = h[2];
    if (stretch) { hy += stretch * (small ? 5.4 : 4); hx += stretch * 1.4; ha -= stretch * .12; }
    if (kind === 'horse' && state === 'idle') { const k = bump(T, 17, .5, .6); ha += sin(T * 24) * .16 * k; hy -= k * 2; } // s'ébroue
    if (lie && state === 'sleep' && kind === 'cow') { hx = S.head.sleep[0]; hy = S.head.sleep[1]; }
    if (state === 'eat') { // broute : mâche, puis relève parfois la tête
      const up = kind !== 'cat' && kind !== 'dog' ? max(0, min(1, (sin(T * .45) - .82) * 9)) : 0, m = sin(T * (small ? 11 : 6));
      hx += m * .35 + (S.head.idle[0] - hx) * up; hy += abs(m) * (small ? .9 : .6) + (S.head.idle[1] - hy) * up; ha += m * .045 + (S.head.idle[2] - ha) * up;
    } else if (walk) { const b = sin(T / S.period * TAU * 2); hy += b * S.lift * .2; ha += b * .045; }
    else if (state !== 'sleep') {
      const look = sin(T * .37) > .8 ? 1 : 0; hy += sin(T * 2.1) * .35 - look * 1.6; ha += sin(T * .8) * .05 - look * .14;
      if (state === 'idle' && !lie) {
        if (kind === 'dog' || kind === 'pig') { // flaire ou fouille le sol
          const e = S.head.eat, u = ease(max(0, min(1, (sin(T * .31 + 2) - .7) * 5))); hx += (e[0] - hx) * u + sin(T * 13) * .5 * u; hy += (e[1] - hy) * u + abs(sin(T * 9)) * .9 * u; ha += (e[2] - ha) * u;
        } else if (kind === 'horse') { const u = max(0, sin(T * .43) - .9) * 10; hy -= u * 3; ha += sin(T * 11) * .11 * u; } // encense
        else if (sin(T * .3) > 0) { hx += sin(T * 6.4) * .3; ha += sin(T * 6.4 + 1) * .018; } // rumine
      }
    }
    if (lie && state === 'sit' && (kind === 'cow' || kind === 'sheep')) { hx += sin(T * 5.6) * .3; ha += sin(T * 5.6 + 1) * .016; }
    else hy += sin(T * 1.6) * .6;
    if (kind === 'cat' && state === 'eat') { ha += .1; }
    hy -= yawn * (kind === 'horse' || kind === 'cow' ? 2 : 1); ha -= yawn * .22;
    const H = M.H || (M.H = [hx, hy - dy, ha]); H[0] = soften(H[0], hx, 14); H[1] = soften(H[1], hy - dy, 14); H[2] = soften(H[2], ha, 14); hx = H[0]; hy = H[1] + dy; ha = H[2]; // la tête ne saute plus d'une attitude à l'autre
    const tilt = stretch * .2 + rear, shake = (kind === 'dog' || kind === 'pig') && state === 'idle' ? bump(T, 31, .7, .745) : 0;
    tails(c, S, C, kind, t, ph, st, dy - (stretch ? 2 * stretch : 0));
    c.save(); if (tilt) { c.translate(S.hind.x, S.hind.y + dy); c.rotate(tilt); c.translate(-S.hind.x, -S.hind.y - dy); } if (shake) c.rotate(sin(t * 40) * .07 * shake);
    c.translate(0, dy + S.y[1]); c.scale(1, br); c.translate(0, -S.y[1]);
    spr(c, kind + v + 'b', S.box, g => { const q = rng(v * 131 + kind.length); if (S.body) volume(g, S.body, S.y[0], S.y[1], C.c, () => S.paintBody(g, C, q)); else S.paintBody(g, C, q); if (S.tufts) for (const l of S.tufts) tufts(g, l, C.patch && kind === 'cat' ? C.c : C.c, S.tl); });
    c.restore();
    if (lie) folded(c, S, C, kind, false);
    c.save(); if (stretch) { c.translate(0, stretch * 2); } neckHead(c, S, C, kind, v, hx, hy, ha, state === 'sleep' || sin(T * .83) > .992 || sin(T * 1.9 + 2) > .9965, t, ph, st); c.restore();
    if (kind === 'horse' && !lie) { const k = bump(T, 17, .52, .7); if (k) for (let i = 0; i < 3; i++) { const q = (T * 1.3 + i / 3) % 1; oval(c, hx + 22 + q * 9, hy + 8 + q * 3 + i, 1 + q * 2.6, .8 + q * 2, `rgba(245,240,230,${(.55 * (1 - q) * k).toFixed(2)})`); } } // souffle des naseaux
    if ((kind === 'horse' || kind === 'cow') && state !== 'sleep') for (let i = 0; i < 2; i++) { const a = t * (5 + i * 1.7) + i * 3 + ph; oval(c, hx - 6 + i * 9 + cos(a) * 6, hy - 12 + sin(a * 1.6) * 4, .5, .4, '#241a18'); } // mouches
  }

  function udder(c, dy) {
    c.save(); c.translate(-10.5, -18 + dy); c.beginPath(); c.moveTo(-6, -1); c.bezierCurveTo(-5.4, 4.6, 3, 5.2, 5, -1); c.closePath(); c.fillStyle = '#c98c80'; c.fill(); c.strokeStyle = LINE; c.lineWidth = .55; c.stroke(); c.beginPath(); c.moveTo(-3, 3); c.lineTo(-3.3, 5.2); c.moveTo(1, 3.2); c.lineTo(1.2, 5.4); c.strokeStyle = '#a96a60'; c.lineWidth = 1.1; c.stroke(); c.restore();
  }

  /* =================== OISEAUX =================== */
  // body : silhouette ; hip : hanche ; base : naissance du cou ; head : [x, y, angle]
  const BIRD = {
    hen: {
      w: 13, top: 24, hip: [-.4, -6.4], legL: 6.4, stride: 6, period: .5, leg: '#c99a3a', legW: .95, neck: [3.6, -9.6], nw: [3.1, 1.75], hr: 2.5, beak: [3.4, 1.5, '#d9a23a'], box: [-13, -19, 26, 18],
      head: { idle: [6.6, -15, 0], eat: [11.6, -3.2, .85], sleep: [3, -11.6, .3], sit: [5.8, -13.6, 0] },
      coats: [{ c: '#a5622c', w: '#7e4420', t: '#3c241a', n: '#c07a34' }, { c: '#e9e1cf', w: '#d5cab2', t: '#c4b89e', n: '#efe8d8' }, { c: '#342c30', w: '#241e24', t: '#17131a', n: '#463a3a' }, { c: '#b9a58a', w: '#948066', t: '#554638', n: '#cbb894', speck: 1 }, { c: '#7a2f1c', w: '#5a2416', t: '#123028', n: '#d99a2e', cock: 1 }],
      body: 'M-7.4,-11.6C-4,-11 0,-10.4 2.4,-11.6C5.6,-11.4 7.4,-9 6.4,-6.6C4.8,-3.6 1,-3 -2,-3.6C-5.6,-4.4 -8,-7.6 -7.4,-11.6Z', y: [-11.6, -3],
      paint(g, C, q) {
        // queue : plumes en éventail (grandes faucilles pour le coq)
        const n = C.cock ? 6 : 5;
        for (let i = 0; i < n; i++) { const u = i / (n - 1), d = C.cock ? `M-5,-9C${-7 - u * 3},${-19 + u * 3} ${-13 - u},${-17 + u * 6} ${-12 + u * 2},${-7 + u * 3}C${-11 + u},${-13 + u * 5} ${-8},${-13 + u * 3} -4,-7Z` : `M-5,-9C${-8 - u * 2},${-13 + u} ${-10 - u},${-16 + u * 5} ${-10.6 + u * .4},${-16 + u * 7}C${-8},${-13 + u * 6} -6,-10 -3,-9Z`; fill(g, d, sh(C.t, i % 2 ? 1 : 1.18)); line(g, d, LINE, .4); }
      },
      over(g, C, q) {
        const scal = (x0, y0, x1, y1, n, col) => { for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), y = y0 + q() * (y1 - y0); g.beginPath(); g.arc(x, y, .9, .5, 2.6); g.strokeStyle = col; g.lineWidth = .35; g.stroke(); } };
        scal(-7, -11, 6, -4, 46, sh(C.c, .66)); if (C.speck) for (let i = 0; i < 40; i++) oval(g, -7 + q() * 13, -11 + q() * 8, .4, .3, q() < .5 ? '#3e3226' : '#efe6d2');
      },
      wing(g, C) {
        const d = 'M2,-10C5,-8.4 4,-6 1,-5.4C-2.4,-4.8 -5.4,-6.4 -8.4,-9.4C-5,-9.6 -1,-11.2 2,-10Z'; volume(g, d, -11, -4.6, C.w, () => line(g, 'M-8,-9.2C-4,-8 -1,-8.4 2.6,-8M-6,-7.6C-3,-6.4 0,-6.6 2.6,-6.4M-4,-6C-2,-5.4 0,-5.4 1.4,-5.6', 'rgba(20,8,6,.4)', .4), .8);
      }
    },
    duck: {
      w: 14, top: 22, hip: [-.6, -4.4], legL: 4.4, stride: 5, period: .56, leg: '#d97a22', legW: 1.2, web: 1, neck: [4.6, -7.6], nw: [2.6, 1.6], hr: 2.5, beak: [4, 1.5, '#e0952a', 1], box: [-14, -15, 28, 15],
      head: { idle: [7.2, -14.6, 0], eat: [12, -3, .7], sleep: [2.6, -10.4, .4], sit: [6.4, -12.4, 0] },
      coats: [{ c: '#b6ada0', w: '#7d6b58', h: '#2f6a46', br: '#6e3824', ring: 1 }, { c: '#eee8da', w: '#ddd4c0', h: '#f4efe4' }, { c: '#8a6a48', w: '#6a4c32', h: '#8a6a48', speck: 1 }],
      body: 'M-11.6,-10.4C-7,-9.4 -3,-10.6 2,-10.2C6,-10.4 8.4,-8 7.6,-5.8C6,-3 1,-2.6 -3,-3.2C-7,-3.8 -10,-6.6 -11.6,-10.4Z', y: [-10.6, -2.6],
      over(g, C, q) { if (C.br) soft(g, 6, -6.6, 4.4, 4.4, hexRgb(C.br), .95); fur(g, q, -11, -10, 7, -3, 40, 1.6, C.c, .2, .3); if (C.speck) for (let i = 0; i < 30; i++) oval(g, -9 + q() * 15, -10 + q() * 7, .5, .3, '#3e2c1c'); },
      wing(g, C) { volume(g, 'M2.6,-9.2C4.4,-7.4 2,-5.4 -1,-5.4C-5,-5.4 -8,-7 -10.6,-9.6C-6,-9 -2,-10.2 2.6,-9.2Z', -10, -5, C.w, () => { if (C.ring) fill(g, 'M-5,-6.4L-1,-5.8L-1.4,-7L-5,-7.4Z', '#3b55a0'); line(g, 'M-9.6,-9C-6,-7.6 -2,-7.8 1.6,-7.6M-7,-7.4C-4,-6.2 -1,-6.2 1,-6.4', 'rgba(20,8,6,.4)', .4); }, .8); }
    },
    crow: {
      w: 13, top: 20, hip: [-.2, -5], legL: 5, stride: 5, period: .46, leg: '#2a2228', legW: .8, neck: [3.4, -9.4], nw: [2.9, 2.1], hr: 2.6, beak: [4.6, 1.8, '#2b2730'], box: [-15, -16, 28, 15],
      head: { idle: [5.6, -13.4, 0], eat: [10.4, -2.8, .8], sleep: [3.4, -10.8, .3], sit: [5.2, -11.6, 0] },
      coats: [{ c: '#26222c', w: '#1b1822', sheen: '110,120,190' }, { c: '#2a2628', w: '#1d1a1e', sheen: '90,130,140' }, { c: '#8c8890', w: '#1d1a22', h: '#1d1a22', sheen: '190,190,200' }],
      body: 'M-6.6,-7C-4,-10 0,-12.2 3.6,-11.4C6.4,-10.4 6.8,-7.4 4.6,-5.6C2,-3.4 -2,-3.6 -4,-4.6Z', y: [-12, -3.6],
      paint(g, C) { const d = 'M-4,-8L-13.6,-4.2L-13,-2.8L-10,-3.2L-3,-4.8Z'; fill(g, d, C.w); line(g, d, LINE, .4); line(g, 'M-4,-6.6L-12.8,-3.6', 'rgba(150,150,200,.35)', .4); },
      over(g, C, q) { soft(g, 1, -10, 5, 3, C.sheen, .42); fur(g, q, -6, -11, 6, -4, 34, 1.8, C.c, .5, .3); },
      wing(g, C) { volume(g, 'M3,-10.2C4.6,-7.6 1,-5.6 -2,-5.4L-10.6,-3.8C-7,-7.4 -2,-10.8 3,-10.2Z', -11, -4, C.w, () => { soft(g, -1, -9, 5, 2.4, C.sheen, .5); line(g, 'M-10,-4.4C-6,-6 -2,-7 2,-7.6M-7,-4.6C-4,-5.4 -1,-6 1,-6.4', 'rgba(160,165,220,.35)', .35); }, .8); }
    },
    stork: {
      w: 22, top: 58, hip: [-1, -26], legL: 26, stride: 15, period: 1.1, leg: '#cf4a2c', legW: 1.3, neck: [7, -32], nw: [3.6, 1.7], hr: 2.6, beak: [13, 1.3, '#d8542c'], box: [-21, -42, 34, 22],
      head: { idle: [10, -48, .12], eat: [17, -7, 1], sleep: [7.6, -38, .75], sit: [10, -38, .12] },
      coats: [{ c: '#f0ebdf', w: '#e2dccd' }, { c: '#e8e2d4', w: '#d4ccba' }],
      body: 'M-9,-29C-6,-35.6 2,-37.6 7,-35.4C10.6,-33 10,-29 7,-27C2,-23.6 -5,-24.4 -9,-29Z', y: [-37, -24],
      paint(g) { const d = 'M-5,-31C-10,-30 -16,-26 -19,-21.6C-14,-23 -8,-23.6 -2,-26Z'; fill(g, d, '#24202a'); line(g, d, LINE, .4); },
      over(g, C, q) { fur(g, q, -9, -36, 9, -25, 40, 2.6, C.c, .4, .3); },
      wing(g, C) { volume(g, 'M5,-34C7,-30 2,-27.6 -2,-27.4C-7,-27 -12,-25.6 -17.6,-22.6C-13,-29 -6,-35.6 5,-34Z', -35, -23, C.w, () => { fill(g, 'M-5,-31L-19,-20L-4,-24.6C-1,-26 -2,-29 -5,-31Z', '#26222c'); line(g, 'M-16,-23.6L-6,-27.6M-12,-23.6L-3,-27', 'rgba(150,150,190,.4)', .45); }, .9); }
    }
  };

  function birdLeg(c, B, hx, hy, fx, fy, far) { // le « genou » visible plie vers l'arrière
    const mx = (hx + fx) / 2 - B.legL * .2, my = (hy + fy) / 2 + .2, col = far ? sh(B.leg, .66) : B.leg;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(mx, my); c.lineTo(fx, fy - .4); c.strokeStyle = LINE; c.lineWidth = B.legW + .7; c.stroke(); c.strokeStyle = col; c.lineWidth = B.legW; c.stroke();
    const L = B.legL > 10 ? 3.6 : 2.6;
    c.beginPath(); c.moveTo(fx, fy - .4); c.lineTo(fx + L, fy); c.moveTo(fx, fy - .4); c.lineTo(fx + L * .7, fy - 1); c.moveTo(fx, fy - .4); c.lineTo(fx - L * .6, fy);
    if (B.web) { c.moveTo(fx, fy - .6); c.lineTo(fx + L, fy); c.lineTo(fx + L * .7, fy - 1); c.closePath(); c.fillStyle = col; c.fill(); }
    c.strokeStyle = col; c.lineWidth = B.legW * .66; c.stroke();
  }
  function bird(c, kind, state, t, seed) {
    const B = BIRD[kind], v = seed % B.coats.length, C = B.coats[v], ph = (seed % 89) * .41, T = t + ph, walk = state === 'walk', stork = kind === 'stork';
    const down = state === 'sit' || state === 'sleep' && !stork, peck = state === 'eat' ? max(0, sin(T * (stork ? 3 : 7))) : 0;
    const feed = state === 'eat' && sin(T * .6) < .75, dy = down ? -B.hip[1] - (kind === 'hen' ? 3.4 : 2.6) : walk ? -abs(sin(T / B.period * TAU)) * .7 : 0;
    const flap = !down && state !== 'sleep' && !walk ? bump(T, stork ? 19 : 13, .5, stork ? .62 : .58) : 0, scrape = kind === 'hen' && state === 'eat' && !feed ? 1 : 0, clack = stork && state === 'idle' ? bump(T, 27, .2, .3) : 0;
    const roll = walk && kind === 'duck' ? sin(M.ph * TAU) * .11 : kind === 'duck' && !walk && state !== 'sleep' ? sin(T * 16) * .07 * bump(T, 9, .3, .42) : 0, tilt = (feed ? (stork ? .3 : kind === 'duck' ? .24 : .4) : 0) + roll - flap * .2;
    const hipx = B.hip[0], hipy = B.hip[1];
    // repère du tronc : rotation autour de la hanche
    const cs = cos(tilt), sn = sin(tilt), rx = (x, y) => hipx + (x - hipx) * cs - (y - hipy) * sn, ry = (x, y) => hipy + dy + (x - hipx) * sn + (y - hipy) * cs;
    const feet = far => {
      let fx = hipx + (far ? -1.4 : .8), fy = 0;
      if (walk) { gait(M.ph + (far ? .5 : 0), .6); fx = hipx + F[0] * B.stride; fy = -F[1] * (stork ? 7 : 2); }
      else if (scrape && !far) { const q = (T * 2.2) % 1; fx = hipx + (q < .5 ? 3 - q * 12 : -3 + (q - .5) * 12); fy = q < .5 ? 0 : -sin((q - .5) * TAU) * 2; }
      if (stork && state === 'sleep' && far) { birdLeg(c, B, hipx + 1, hipy, hipx - 1, -13, true); return; }
      birdLeg(c, B, hipx + (far ? -.8 : .8), hipy + dy, fx + .6, fy, far);
    };
    if (!down) { feet(true); feet(false); }
    const br = 1 + sin(T * 2.4) * .022;
    c.save(); c.translate(hipx, hipy + dy); c.rotate(tilt); c.scale(1, br); c.translate(-hipx, -hipy);
    spr(c, kind + v + 'b', B.box, g => { const q = rng(v * 41 + kind.length); if (B.paint) B.paint(g, C, q); volume(g, B.body, B.y[0], B.y[1], C.c, () => B.over(g, C, q)); });
    c.restore();
    // tête : à-coups à la marche, picore à terre
    let h = B.head[state] || B.head.idle, hx = h[0], hy = h[1], ha = h[2];
    if (walk) { h = B.head.idle; const u = (M.ph * 2) % 1; hx = h[0] + (u < .7 ? .5 - u / .7 : -.5 + (u - .7) / .3) * (stork ? 3 : 2.2); hy = h[1] + dy; ha = 0; }
    else if (state === 'eat') { if (feed) { hx += peck * 1.2 - 1; hy -= (1 - peck) * (stork ? 6 : 3.4); ha += (peck - .6) * .2; } else { hx = B.head.idle[0]; hy = B.head.idle[1]; ha = 0; } }
    else if (state === 'sleep') hy += sin(T * 1.7) * .3 + (down && kind === 'hen' ? 2 : down ? 1.4 : 0);
    else { const tic = floor(T * 1.1 + sin(T * .7)); hx += ((tic * 7) % 3 - 1) * .5; ha = ((tic * 5) % 4 - 1) * .09; hy += down ? 1.6 : 0; }
    hy -= flap * 2.2; if (clack) { hx -= clack * 4; hy += clack * 2; ha -= clack * 1.5 + sin(t * 30) * .08 * clack; }
    const bx = rx(B.neck[0], B.neck[1]), by = ry(B.neck[0], B.neck[1]), nc = sh(C.h && (kind === 'duck' || kind === 'crow') ? C.h : C.n || C.c, 1);
    const long = stork || kind === 'duck';
    P[0] = bx - 1; P[1] = by; P[2] = (bx + hx) / 2 + (long ? (state === 'eat' && feed ? 2 : -2.4) : .2); P[3] = (by + hy) / 2 + (state === 'eat' && feed ? -2 : .4); P[4] = hx - .4; P[5] = hy + .3; P.length = 6;
    taper(c, P, [B.nw[0], (B.nw[0] + B.nw[1]) * .42, B.nw[1]], kind === 'duck' && C.ring ? C.h : nc, long || state === 'eat' ? 0 : 1);
    if (C.ring) { const x = P[2] * .7 + bx * .3, y = P[3] * .7 + by * .3; c.beginPath(); c.moveTo(x - 1.8, y - .2); c.quadraticCurveTo(x, y + 1, x + 1.9, y - .4); c.strokeStyle = '#f2ede0'; c.lineWidth = .8; c.stroke(); }
    if (kind === 'hen') { c.beginPath(); for (let i = 0; i < 6; i++) { const u = i / 6, x = bx + (hx - bx) * u - 1, y = by + (hy - by) * u; c.moveTo(x + 1, y); c.lineTo(x - .8 + (i % 2), y + 2.6); } c.strokeStyle = sh(nc, 1.28); c.lineWidth = .4; c.stroke(); }
    // tête
    const r = B.hr, [bl, bw, bc, flat] = B.beak;
    c.save(); c.translate(hx, hy); c.rotate(ha);
    const open = peck > .8 || walk && false ? .1 : 0;
    c.beginPath(); if (flat) { c.moveTo(r * .6, -.9); c.quadraticCurveTo(r + bl * .5, -.4, r + bl - .6, .5); c.quadraticCurveTo(r + bl, 1.5, r + bl - 1.2, 1.7); c.lineTo(r * .6, 1.6); } else { c.moveTo(r * .6, -bw * .62); c.quadraticCurveTo(r + bl * .6, -bw * .5, r + bl, .2 + open * 2); c.quadraticCurveTo(r + bl * .4, bw * .5, r * .6, bw * .6); } c.closePath(); c.fillStyle = bc; c.fill(); c.strokeStyle = LINE; c.lineWidth = .45; c.stroke();
    c.beginPath(); c.moveTo(r * .7, flat ? .8 : .2); c.lineTo(r + bl * .82, flat ? .9 : .3); c.strokeStyle = 'rgba(20,8,6,.55)'; c.lineWidth = .35; c.stroke();
    if (kind === 'hen') { // crête et barbillons
      c.beginPath(); const k = C.cock ? 1.55 : 1; c.moveTo(-1.6, -r + .6); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-1.4 + i * 1.05, -r - 2.1 * k, -.6 + i * 1.05, -r + .2 + i * .18); c.closePath(); c.fillStyle = '#c4291f'; c.fill(); c.strokeStyle = LINE; c.lineWidth = .4; c.stroke();
      oval(c, r * .7, r * .9 + (C.cock ? .6 : 0), .75, 1.2 * k, '#b8241c');
    }
    c.beginPath(); c.ellipse(0, 0, r, r * .92, 0, 0, TAU); c.fillStyle = C.h || C.n || C.c; c.fill(); c.beginPath(); c.arc(0, 0, r * .93, 2.4, 6.6); c.strokeStyle = LINE; c.lineWidth = .55; c.stroke();
    oval(c, -.5, -r * .4, r * .55, r * .3, 'rgba(255,240,215,.24)');
    if (stork) { c.beginPath(); c.moveTo(-r * .2, -.5); c.lineTo(r * .9, -.6); c.strokeStyle = '#1a141a'; c.lineWidth = .9; c.stroke(); }
    const blink = state === 'sleep' || sin(T * 1.3) > .99;
    if (kind === 'crow') { oval(c, .8, -.5, .72, .72, '#8a8090'); eye(c, .8, -.5, .55, blink); } else eye(c, .7, -.5, .68, blink, kind === 'hen' ? '#d9822a' : null);
    c.restore();
    c.save(); c.translate(hipx, hipy + dy); c.rotate(tilt); c.scale(1, br); c.translate(-hipx, -hipy);
    if (flap > .02) { const wx = B.neck[0] - 1, wy = B.neck[1], a = flap * (.55 + .55 * sin(t * 26)); c.translate(wx, wy); c.rotate(a); c.scale(1 + flap * .25, 1 + flap * .4); c.translate(-wx, -wy); }
    spr(c, kind + v + 'w', B.box, g => B.wing(g, C)); c.restore();
    if (kind === 'hen' && down) { c.beginPath(); c.ellipse(-.4, -.8, 6, 1, 0, 0, TAU); c.fillStyle = sh(C.c, .7); c.fill(); }
  }

  /* =================== SOURIS =================== */
  const MICE = [['#8b7a6c', '#cfc0ae'], ['#6e6a68', '#b9b2ac'], ['#8a5c3a', '#d9c4a0']];
  function mouse(c, state, t, seed) {
    const [col, belly] = MICE[seed % MICE.length], walk = state === 'walk', T = t + seed % 13, sleep = state === 'sleep', sit = state === 'sit' || state === 'eat';
    const w = sin(T * (walk ? 13 : 1.7)), dy = walk ? -abs(w) * .4 : 0;
    c.beginPath(); c.moveTo(-3.6, -1.6 + dy); if (sleep) c.bezierCurveTo(-7, 1, -2, .8, 3, -.4); else c.bezierCurveTo(-7, -.6 + w * .8, -8, -2.8 - w, -11.4, -1.2 + w * .9); c.strokeStyle = '#a8766a'; c.lineWidth = .75; c.stroke();
    if (!sleep) { c.beginPath(); for (const [x, p] of [[-2.4, 0], [2.2, .5]]) { const s = walk ? sin(T * 13 + p * TAU) * 1.3 : 0; c.moveTo(x, -1.6); c.lineTo(x + s, -.2); c.lineTo(x + s + 1, -.1); } c.strokeStyle = '#c48e80'; c.lineWidth = .7; c.stroke(); }
    c.save(); c.translate(0, dy); if (sit) c.rotate(-.42 - bump(T, 5, .3, .7) * .45 + sin(T * 21) * .02);
    const d = 'M-4.2,-1.4C-4.6,-4.6 -1.6,-5.8 .8,-5C2.4,-5.4 4,-5 4.8,-3.8L7,-2.4C7.4,-1.9 7,-1.4 6,-1.4L3.2,-1C1,-.4 -3,-.2 -4.2,-1.4Z';
    c.translate(0, sleep ? .5 : 0); const p = MOUSE || (MOUSE = new Path2D(d)); c.fillStyle = col; c.fill(p); c.strokeStyle = LINE; c.lineWidth = .45; c.stroke(p);
    c.beginPath(); c.ellipse(.4, -1.7, 3.4, 1, -.05, 0, TAU); c.fillStyle = belly; c.fill(); oval(c, -1.2, -4, 2, .8, 'rgba(255,240,220,.28)', -.2);
    oval(c, 2.5, -5.1, 1.5, 1.7, col, -.3); c.strokeStyle = LINE; c.stroke(); oval(c, 2.6, -5, .85, 1.05, '#c99084', -.3);
    eye(c, 4.6, -3.4, .62, sleep); oval(c, 7, -2, .5, .45, '#c4706a');
    const tw = sin(T * 17) * .25; c.beginPath(); c.moveTo(5.8, -2.3); c.lineTo(8.6, -3.6 + tw); c.moveTo(5.8, -2.1); c.lineTo(8.8, -2.3 - tw); c.moveTo(5.8, -1.9); c.lineTo(8.2, -.9 + tw); c.strokeStyle = 'rgba(250,244,232,.7)'; c.lineWidth = .25; c.stroke();
    if (sit) oval(c, 4.2, -.9, .9, .7, '#c48e80');
    c.restore();
  }
  let MOUSE = null;

  /* =================== ENTRÉE =================== */
  function shadow(c, w, a) { c.beginPath(); c.ellipse(0, 0, w, w * .13 + .8, 0, 0, TAU); c.fillStyle = `rgba(25,8,16,${a})`; c.fill(); c.beginPath(); c.ellipse(0, 0, w * .66, w * .08 + .4, 0, 0, TAU); c.fill(); }
  function draw(ctx, kind, x, y, o) {
    o = o || {}; const s = o.s || 1, info = Q[kind] || BIRD[kind]; if (!info && kind !== 'mouse') return;
    const m = ctx.getTransform(), k = Math.hypot(m.a, m.b) * s || 1;
    if (!m.b && !m.c && ctx.canvas) { const X = x * m.a + m.e, Y = y * m.d + m.f, r = 60 * s * abs(m.a); if (X < -r || X > ctx.canvas.width + r || Y < -r || Y > ctx.canvas.height + 90 * s * abs(m.d)) return; }
    SC = k <= 1.7 ? 1.5 : k <= 3.4 ? 3 : 5;
    const t = +o.t || 0, state = o.state || 'idle', seed = abs(floor(+o.seed || 0));
    M = recall(kind, seed, x, y, t, state, s);
    ctx.save(); ctx.translate(x, y); ctx.scale((o.dir < 0 ? -1 : 1) * s, s); ctx.lineCap = ctx.lineJoin = 'round';
    shadow(ctx, info ? info.w : 6, .17);
    OW = kind === 'cat' ? .62 : kind === 'dog' || BIRD[kind] ? .8 : 1;
    if (Q[kind]) quad(ctx, kind, state, t, seed); else if (BIRD[kind]) bird(ctx, kind, state, t, seed); else mouse(ctx, state, t, seed);
    ctx.restore();
  }
  const variants = kind => Q[kind] ? Q[kind].coats.length : BIRD[kind] ? BIRD[kind].coats.length : MICE.length;
  return { draw, variants, stats: () => ({ sprites: cache.size, pixels }) };
})();
