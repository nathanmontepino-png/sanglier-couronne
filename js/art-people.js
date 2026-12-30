// Personnages, portraits, bulles et icônes. Tout est vectoriel ; têtes, torses, mains, bottes, plumes,
// accessoires et icônes sont mis en cache hors écran (taille selon le zoom), membres et étoffes animés en direct.
const ArtPeople = (() => {
  'use strict';
  const INK = '#2a1a16', GOLD = '#e8b23a', RED = '#d8432b', BLUE = '#2f4a7c', PARCH = '#f1e2bd', WOOD = '#9a6236', STEEL = '#b9c0c6', LEAF = '#6f9440';
  const SHADE = 'rgba(46,14,52,.28)', LIGHT = 'rgba(255,246,212,.36)';
  // proportions adultes (≈ 4,5 têtes) : échelle de tête, centre de la tête au-dessus des hanches, torse étiré, hanches debout
  const HS = .66, HY = -26, TSX = 1.02, TSY = 1.1, HIP = -26.6, LEG = 11.6, ARM = 9.3;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, floor = Math.floor;

  /* ---------- Pinceaux (g = contexte de la vignette en cours) ---------- */
  let g = null, LW = 1.2, LX = 1; // LX : côté d'où vient la lumière dans le repère local (−1 si le personnage est retourné)
  const E = (x, y, rx, ry = rx) => `M${x - rx},${y}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0Z`;
  const R = (x, y, w, h, r = 2) => `M${x + r},${y}h${w - 2 * r}q${r},0 ${r},${r}v${h - 2 * r}q0,${r} ${-r},${r}h${2 * r - w}q${-r},0 ${-r},${-r}v${2 * r - h}q0,${-r} ${r},${-r}Z`;
  // boîte approchée d'un tracé (points de contrôle compris) : règle l'épaisseur des ombres
  const ARGS = { m: 2, l: 2, t: 2, h: 1, v: 1, c: 6, q: 4, a: 7 };
  function box(d) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, x = 0, y = 0, cmd = '', a = [];
    const see = (X, Y) => { x0 = min(x0, X); x1 = max(x1, X); y0 = min(y0, Y); y1 = max(y1, Y); };
    for (const k of d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []) {
      if (/^[a-zA-Z]$/.test(k)) { cmd = k; a = []; continue; }
      a.push(+k); const lo = cmd.toLowerCase(), rel = lo === cmd, X = rel ? x : 0, Y = rel ? y : 0;
      if (a.length < ARGS[lo]) continue;
      if (lo === 'h') x = X + a[0]; else if (lo === 'v') y = Y + a[0];
      else if (lo === 'a') { see(x, y - a[1]); see(x, y + a[1]); x = X + a[5]; y = Y + a[6]; }
      else { for (let i = 0; i < a.length; i += 2) see(X + a[i], Y + a[i + 1]); x = X + a[a.length - 2]; y = Y + a[a.length - 1]; }
      see(x, y); a = [];
    }
    return [x0, y0, x1, y1];
  }
  const crescent = (p, dx, dy, col) => {
    const q = new Path2D(); q.rect(-300, -300, 900, 900); q.addPath(p, { a: 1, b: 0, c: 0, d: 1, e: dx, f: dy });
    g.fillStyle = col; g.fill(q, 'evenodd');
  };
  // forme pleine : aplat, détail, modelé doux, ombre franche en bas à droite, liseré clair en haut à gauche, contour
  function s(d, fill, inner, lw) {
    const p = new Path2D(d), [x0, y0, x1, y1] = box(d), w = x1 - x0, h = y1 - y0, k = min(w, h);
    g.fillStyle = fill; g.fill(p);
    g.save(); g.clip(p);
    if (inner) inner();
    const G = LX > 0 ? g.createLinearGradient(x0, y0, x0 + w * .8, y1) : g.createLinearGradient(x1, y0, x1 - w * .8, y1);
    G.addColorStop(0, 'rgba(255,240,190,.24)'); G.addColorStop(.45, 'rgba(255,240,190,0)'); G.addColorStop(.55, 'rgba(60,16,50,0)'); G.addColorStop(1, 'rgba(60,16,50,.2)');
    g.fillStyle = G; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    crescent(p, -LX * max(1.1 * LW, min(w * .2, k * .3, 3.6 * LW)), -max(.8 * LW, min(h * .13, k * .22, 2.8 * LW)), SHADE);
    if (k > 7) crescent(p, -LX * .55 * LW, -.5 * LW, 'rgba(255,168,92,.3)');
    crescent(p, LX * .95 * LW, .85 * LW, LIGHT);
    g.restore();
    g.lineWidth = lw || LW; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p);
  }
  const f = (d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
  const l = (d, col = INK, w = LW) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
  // tige ronde : contour, couleur, ombre et reflet
  const tb = (d, col, W, w) => {
    l(d, INK, W); l(d, col, w); g.save(); g.translate(w * .2 * LX, w * .2); l(d, SHADE, w * .5); g.translate(-w * .42 * LX, -w * .42); l(d, 'rgba(255,246,212,.5)', w * .24); g.restore();
  };
  const o = (d, col, w) => tb(d, col, w + 2 * LW, w);
  const at = (x, y, rot, k, fn) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); fn(); g.restore(); };

  /* ---------- Cache ---------- */
  const cache = new Map(); let pixels = 0, tick = 0, SC = 3;
  const BUCKETS = [1.5, 3, 4];
  const scaleOf = ctx => { const m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }; return Math.hypot(m.a, m.b) || 1; };
  let FAR = 0; // personnage petit à l'écran : reflets secondaires omis
  function setScale(ctx) { const k = scaleOf(ctx); FAR = k < .95; SC = k <= 1.6 ? 1.5 : k <= 3.2 ? 3 : 4; }
  let made = 0, madeAt = 0;
  function make(key, w, h, k, paint) {
    const cv = document.createElement('canvas');
    cv.width = max(1, Math.ceil(w * k)); cv.height = max(1, Math.ceil(h * k));
    const og = g, olw = LW; g = cv.getContext('2d'); g.scale(k, k);
    try { paint(); } finally { g = og; LW = olw; }
    const e = { cv, u: ++tick, n: cv.width * cv.height };
    cache.set(key, e); pixels += e.n;
    if (pixels > 30e6) {
      for (const [q, v] of [...cache].sort((a, b) => a[1].u - b[1].u)) { if (pixels < 22e6) break; if (v !== e) { cache.delete(q); pixels -= v.n; } }
    }
    return e;
  }
  // vignette : b = [x, y, w, h] en unités locales
  function spr(ctx, key, b, paint) {
    const id = LX < 0 ? key + '<' : key; let e = cache.get(id + '@' + SC);
    if (!e) {
      const now = performance.now(); if (now - madeAt > 12) { madeAt = now; made = 0; }
      if (made >= 8 && !(e = cache.get((LX < 0 ? key : key + '<') + '@' + SC))) for (const k of BUCKETS) if ((e = cache.get(id + '@' + k) || cache.get(key + '@' + k))) break; // étale le coût d'un changement de zoom
      if (!e) { made++; e = make(id + '@' + SC, b[2], b[3], SC, () => { LW = 1.2; g.translate(-b[0], -b[1]); paint(); }); }
    }
    e.u = ++tick;
    ctx.drawImage(e.cv, b[0], b[1], b[2], b[3]);
  }

  /* ---------- Couleurs, hasard ---------- */
  const dkMemo = {};
  function dk(col, k = .74) { // éclaircit ou assombrit ; toujours un #rrggbb
    const id = col + k; if (dkMemo[id]) return dkMemo[id];
    const n = parseInt(col.slice(1), 16), c = v => Math.round(min(255, v * k)).toString(16).padStart(2, '0');
    return dkMemo[id] = '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255);
  }
  const dkh = dk;
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const SKIN = ['#f3c9a2', '#eebb92', '#f6d3b3', '#d99c6c', '#b87749', '#8a5434'];
  const HAIR = ['#5a3620', '#3a2620', '#8a5528', '#c98a3a', '#e3bd68', '#b4502a', '#8d8680', '#2b2024'];

  /* ---------- Costumes ---------- */
  const FEM = { paysan: .5, bucheron: .25, pelerin: .5, soldat: .25, marchand: .4, moine: 0, chevalier: .25, noble: .5, voleur: .3, tavernier: .35, serveur: .6, brasseur: .3, cuisinier: .45, valet: .4, barde: .4, garde: .3, roi: 0, tante: 1, forgeronne: 1, conteur: 0, chasseresse: 1, alchimiste: 0, roulier: .2, gourmet: .25, flambeur: .35, passeur: 0, dame: 1, aventurier: .5, nain: 0, sorciere: 1, ambassadeur: 0, v_mage: 0, v_petit: 1, v_rodeur: 0, v_forge: 1, v_elfe: 1, v_traque: 1, v_exil: 0, v_veilleur: 0, v_errant: 1, v_moine: 0, v_beau: 0, v_apprenti: 0, v_perce: 0, v_dragees: 1, v_tyrelire: 0, v_gerard: 0 };
  const COST = {
    roulier: (p, F) => ({ top: p(['#6d5a3a', '#4f5f6a', '#7a3a34']), hose: '#4a3a2c', hat: 'chaperon', hatC: p(['#8a5a34', '#5f6f3a']), skirt: 12, belt: '#c9a046', beard: p([1, 2, 3]), bag: 1, b: [10, 10.5, 9] }),
    gourmet: (p, F) => ({ top: p(['#2f4a7c', '#6a2f50', '#2f6b5a']), hose: '#3a2a3c', hat: 'chaperon', hatC: p(['#d99a2e', '#c2452f']), skirt: 16, belt: '#e8b23a', beard: p([3, 6, 2]), b: [9, 11, 10] }),
    flambeur: (p, F) => ({ top: p(['#a3281f', '#7a2f8a', '#c2752a']), hose: p(['#2c2a3a', '#4a2a2a']), hat: 'paille', hatC: p(['#3a2a3a', '#6a2430']), skirt: 8, belt: '#e8b23a', beard: p([0, 2, 6]) }),
    paysan: (p, F) => ({ top: p(['#8a9a4a', '#c08a3e', '#a86a45', '#6f8a7a']), hose: p(['#7a5a3c', '#5f5a48']), hat: F ? p(['fichu', 'paille']) : p(['paille', 'paille', 'beguin']), hatC: p(['#c9553a', '#e9dcc0', '#6f86a8']), skirt: F ? 17 : 8, belt: '#d9b978', beard: p([0, 1, 2, 3]) }),
    bucheron: (p, F) => ({ top: '#b8372a', hose: '#4f4a3c', boots: '#3f2a1e', hat: 'fourrure', hatC: '#6b4a30', skirt: 5, belt: '#4a2f1e', beard: F ? 0 : p([4, 5, 5]), b: [10.5, 10.5, 8.5], k: 1.05, back: ['hache', -3, -8, -.6] }),
    pelerin: (p, F) => ({ top: p(['#a99a80', '#b7a27a', '#93907f']), hose: '#6b5a44', hat: 'coquille', hatC: '#6e4a30', skirt: 17, cape: p(['#5b6f78', '#6a6153', '#4f6a5e']), belt: '#6b4a2a', beard: p([0, 3, 5]), hold: 'bourdon' }),
    soldat: (p, F) => ({ top: '#b5432f', sleeve: '#9a978f', hose: '#5a4a3e', hat: 'chapel', skirt: 9, belt: '#4a2f1e', beard: p([0, 1, 2, 3]), glove: '#6b4a30', back: ['epee', -4, 0, 2.55], b: [9.5, 9, 8] }),
    marchand: (p, F) => { const c = p(['#5d3a72', '#1f6a6a', '#8a5a1e']); return { top: c, hose: '#4a3040', hat: 'chaperon', hatC: p(['#c2452f', '#d99a2e', '#7a2f50']), skirt: 15, belt: '#e8b23a', beard: p([0, 2, 6, 3]), b: [9.5, 11.5, 10.5], bag: 1 }; },
    moine: p => ({ top: p(['#6d4a30', '#7a5636', '#5d4334']), hose: '#6d4a30', boots: '#8a5a34', hat: 'tonsure', skirt: 19, belt: '#eadcb8', beard: p([0, 0, 0, 3]), b: [9.5, 11.5, 10.5] }),
    chevalier: (p, F) => ({ top: p(['#c23a2c', '#2f4a7c', '#3c6a45']), sleeve: '#b9c0c6', hose: '#aab2b9', boots: '#8b949c', hat: 'heaume', hatC: p(['#d8432b', '#e8b23a', '#f1e2bd']), skirt: 9, belt: '#6b4326', cape: p(['#8c1f2e', '#20304f', '#7a2f50']), beard: p([0, 2, 6]), glove: '#98a1a9', back: ['epee', -4, 0, 2.55], b: [10.5, 9.5, 8], k: 1.05 }),
    noble: (p, F) => ({ top: p(['#8c1f3f', '#274a86', '#5a2f74']), hose: '#e9dcc0', boots: '#6a2333', hat: F ? 'hennin' : 'plume', hatC: p(['#e8b23a', '#c2452f', '#6a86c0']), skirt: F ? 20 : 7, belt: '#e8b23a', beard: p([0, 6, 6]), puff: 1, b: [9.5, 8.5, 8.5] }),
    voleur: (p, F) => ({ top: '#3d4438', hose: '#33302e', boots: '#241c1a', hat: 'capuche', hatC: p(['#39443a', '#403a4a']), skirt: 7, cape: '#39443a', belt: '#7a5a34', beard: 0, glove: '#33302e', b: [8, 7.5, 7], k: .97, mask: 1 }),
    tavernier: (p, F) => ({ top: '#b23a2a', sleeve: '#f0e4c8', bare: 1, hose: '#4f3b2e', hat: F ? 'fichu' : 'aucun', hatC: '#d99a2e', skirt: F ? 17 : 10.5, apron: '#f3ead2', belt: '#8a5a34', beard: p([2, 7]), b: [10, 11.5, 10], bald: !F }),
    serveur: (p, F) => ({ top: p(['#2f7a74', '#3f6a9a', '#c2772c']), sleeve: '#f0e4c8', hose: '#5a4636', hat: F ? 'coiffe' : 'calot', hatC: '#c2452f', skirt: F ? 17 : 10, apron: '#faf3e0', belt: '#7a4a2a', beard: p([0, 0, 2]), b: [8.5, 8, 8] }),
    brasseur: (p, F) => ({ top: '#5f7a3a', bare: 1, hose: '#5a4636', boots: '#3f2a1e', hat: 'houblon', hatC: '#d9a23a', skirt: 11, apron: '#8a4f2a', apronBib: 1, belt: '#5a3219', beard: F ? 0 : p([5, 5, 4]), b: [10, 11, 9.5] }),
    cuisinier: (p, F) => ({ top: '#efe6d2', hose: '#6a7686', hat: 'toque', skirt: F ? 17 : 8, apron: '#fffaf0', belt: '#c9b890', beard: p([0, 2, 7]), scarf: '#d8432b', b: [9.5, 10.5, 9.5] }),
    valet: (p, F) => ({ top: p(['#8a7a9a', '#7f8f98', '#a08a6a']), hose: '#6b5a48', hat: 'mou', hatC: p(['#5f7a8a', '#9a5a3a', '#6a5a80']), skirt: F ? 16 : 6, belt: '#c9a870', beard: 0, b: [7.8, 7.5, 7], k: .93, patch: 1 }),
    barde: (p, F) => ({ top: '#2f7f56', sleeve: '#e8b23a', sleeve2: '#c2452f', hose: '#c2452f', hose2: '#e8b23a', boots: '#6a3a24', hat: 'robin', hatC: '#c2452f', skirt: F ? 13 : 7, belt: '#6b4326', beard: p([0, 6, 0]), collar: '#e8b23a', back: ['luth', -5, -8, -2.2], b: [8.5, 8, 7.5] }),
    garde: (p, F) => ({ top: '#2f4a86', sleeve: '#8f979d', hose: '#4a4650', boots: '#3a2a22', hat: 'bacinet', skirt: 10, belt: '#6b4326', beard: p([0, 2, 3, 4]), glove: '#6b4a30', b: [10.5, 9.5, 8.5], k: 1.04, hold: 'hallebarde' }),
    roi: () => ({ top: '#8c1f3f', hose: '#e9dcc0', boots: '#6a2333', hat: 'couronne', skirt: 19, cape: '#c2302a', ermine: 1, belt: '#e8b23a', beard: 5, hairC: '#ddd5cb', b: [10, 11, 10], k: 1.05, hold: 'sceptre' }),
    tante: () => ({ top: '#27457f', sleeve: '#27457f', hose: '#4a3a3a', boots: '#4a2c22', hat: 'cornette', hatC: '#fdf8ec', skirt: 20, belt: '#8a5a34', apron: '#f7efdc', b: [9, 9.6, 10], k: .95, hem: 1, fix: { old: 1, hair: '#d8d0c4', trim: '#e8b23a', skin: '#f3c9a2', nose: 1, freck: 0, eye: '#2f5a6a', style: 1, face: 1, jewel: '#d8432b' } }),
    forgeronne: () => ({ top: '#6d7480', bare: 1, hose: '#4a3f3c', boots: '#2f221e', hat: 'bandeau', hatC: '#d8432b', skirt: 12, apron: '#7a4526', apronBib: 1, belt: '#3f2a1e', b: [11, 9.8, 9.2], k: 1.07, back: ['masse', -4, -4, -.5], fix: { old: 0, hair: '#b4502a', skin: '#e0a47a', freck: 0, suie: 1, style: 2, trim: '#e8b23a', face: 0 } }),
    conteur: () => ({ top: '#3a2f6a', sleeve: '#2b3f7c', hose: '#4a4050', boots: '#5a3a26', hat: 'songe', hatC: '#2b3f7c', skirt: 20, cape: '#22315c', stars: 1, belt: '#e8b23a', beard: 10, hairC: '#e6dfd4', b: [9.5, 9, 9], hem: 1, hold: 'baton', fix: { old: 1, hair: '#e6dfd4', beard: 10, trim: '#e8b23a', eye: '#2f5a6a', face: 0 } }),
    chasseresse: () => ({ top: '#7a5232', sleeve: '#c9b48a', hose: '#5a5a3c', boots: '#4a2f1e', hat: 'capverte', hatC: '#3f7a43', skirt: 8, cape: '#336a3a', belt: '#4a2f1e', glove: '#6b4326', b: [8.6, 7.8, 8.2], k: 1.02, back: ['arc', -4, -8, .22], fix: { old: 0, hair: '#8a4a22', style: 1, trim: '#e8b23a', eye: '#4a6a34', face: 2 } }),
    alchimiste: () => ({ top: '#8a4a86', sleeve: '#8a4a86', hose: '#4a3f46', hat: 'savant', hatC: '#2f5a58', skirt: 18, apron: '#e6d9b4', apronBib: 1, belt: '#5a3219', beard: 6, glasses: 1, b: [8.6, 8.4, 8.4], hold: 'fiole', fix: { hair: '#cfc6ba', beard: 6, style: 2, nose: 2, face: 2, old: 0, trim: '#7fd0b0' } }),
    passeur: () => ({ top: '#e9dcc0', sleeve: '#e9dcc0', bare: 1, hose: '#3f5a6b', boots: '#5a4030', hat: 'large', hatC: '#6a5a44', skirt: 7, belt: '#c2452f', beard: 11, b: [10, 11, 9.6], k: 1.03, back: ['filet', -6, -9, 0], hold: 'gaffe', fix: { hair: '#8d8680', beard: 11, skin: '#c98a5c', nose: 1, old: 1, trim: '#c2452f', face: 1 } }),
    dame: () => ({ top: '#c22c26', sleeve: '#2b2230', hose: '#2b2230', boots: '#1f161c', hat: 'loup', hatC: '#2b2230', skirt: 21, cape: '#241a26', belt: '#e8b23a', puff: 1, mask: 1, glove: '#2b2230', b: [8.4, 7.2, 8.2], k: 1.02, hem: 1, fix: { hair: '#2b2024', style: 2, trim: '#e8b23a', jewel: '#3a86c8', old: 0, freck: 0, face: 2, skin: '#f6d3b3' } }),
    nain: () => ({ top: '#6a5a4a', sleeve: '#b5432f', hose: '#4a4038', boots: '#33241c', hat: 'mineur', hatC: '#8b949c', skirt: 8, belt: '#3a2418', apron: '#7a4a2a', beard: 12, b: [11.6, 12.2, 10.8], k: .78, back: ['pic', -5, -6, -.5], fix: { old: 0, hair: '#c4572a', beard: 12, skin: '#e8b08a', nose: 1, face: 1, trim: '#e8b23a', brow: .1, suie: 1, freck: 0, eye: '#2f5a6a', k: .78 } }),
    sorciere: () => ({ top: '#4d3a6e', sleeve: '#5f7a4a', hose: '#3a3040', boots: '#3f2a1e', hat: 'pointu', hatC: '#4a3568', skirt: 20, cape: '#3d5a40', belt: '#8a6a3a', apron: '#c9b98a', b: [8.6, 8.2, 8.8], k: .97, hem: 1, hold: 'bouquet', fix: { old: 1, hair: '#c9c0cc', style: 0, trim: '#d99a2e', nose: 2, skin: '#eebb92', eye: '#4a7a3a', face: 2, freck: 1, jewel: '#6fd08a' } }),
    ambassadeur: () => ({ top: '#1f6a6a', sleeve: '#8c1f3f', hose: '#e9dcc0', boots: '#8a2a2a', hat: 'turban', hatC: '#f3ead2', skirt: 21, cape: '#8c1f3f', belt: '#e8b23a', beard: 13, b: [9.4, 9, 9], k: 1.03, hem: 1, hold: 'missive', fix: { old: 0, hair: '#2b2024', beard: 13, skin: '#b87749', nose: 2, face: 0, trim: '#e8b23a', jewel: '#d8432b', eye: '#3a2418', freck: 0, style: 0 } }),
    /* voyageurs de légende (js/visiteurs.js) : tenues originales, stables d'une visite à l'autre */
    v_mage: () => ({ top: '#5d6b3a', sleeve: '#6a7a44', hose: '#4a4636', boots: '#5a3a26', hat: 'lentille', hatC: '#7a4a2a', skirt: 21, cape: '#a8782e', belt: '#6b4326', beard: 8, b: [9.4, 9.2, 9], k: 1.02, hem: 1, hold: 'lanterne', fix: { old: 1, hair: '#efe9dc', hairC: '#efe9dc', beard: 8, style: 2, nose: 1, skin: '#eebb92', eye: '#2f6a6a', trim: '#e8b23a', face: 0, patches: 1 } }),
    v_petit: () => ({ top: '#d99a2e', sleeve: '#f0e4c8', hose: '#7a5a3c', boots: '#f0b890', hat: 'fleurs', hatC: '#c9553a', skirt: 12, apron: '#8aa04a', belt: '#6b4326', b: [9, 9.6, 9.4], k: .68, bare: 1, back: ['sac', -8, -7, 0], fix: { old: 0, hair: '#a8602a', style: 0, skin: '#f0c29a', freck: 1, nose: 2, face: 3, trim: '#c2452f', eye: '#4a6a34', nupieds: 1 } }),
    v_rodeur: () => ({ top: '#6a5240', sleeve: '#4f5a4a', hose: '#3f3a34', boots: '#3a2618', hat: 'capverte', hatC: '#6a4a62', skirt: 9, cape: '#57405a', belt: '#3f2a1e', glove: '#5a3a24', beard: 1, b: [9.8, 8.8, 8.2], k: 1.07, back: ['arc', -6, -8, .3], back2: ['epee', -4, 1, 2.5], fix: { old: 0, hair: '#4a3020', beard: 3, scar: 1, skin: '#d99c6c', eye: '#2f5a6a', trim: '#b9c0c6', face: 1 } }),
    v_forge: () => ({ top: '#b5653a', sleeve: '#c9b48a', bare: 1, hose: '#4a3a34', boots: '#2f221e', hat: 'lunettes', hatC: '#2f6a72', skirt: 13, apron: '#5a3a2a', apronBib: 1, belt: '#c98a3e', b: [11.6, 11.8, 10.6], k: .79, back: ['masse', -6, -5, -.5], fix: { old: 0, hair: '#d9642a', style: 1, skin: '#e8b08a', suie: 1, freck: 1, eye: '#3f6a3a', trim: '#e8b23a', face: 1, nose: 1 } }),
    v_elfe: () => ({ top: '#8fb6a0', sleeve: '#d6e4d8', hose: '#5a6a5a', boots: '#4a5a40', hat: 'feuilles', hatC: '#c9d8b0', skirt: 17, cape: '#3f6a5a', belt: '#c9ced2', glove: '#5f7a5a', b: [7.6, 6.8, 7.4], k: 1.08, back: ['arc', -4, -9, .2], hem: 1, fix: { old: 0, hair: '#e9ecd8', style: 1, skin: '#f6d3b3', freck: 0, eye: '#4a7a8a', trim: '#e6eef0', face: 4, brow: .9, ears: 1, jewel: '#6fd0c0' } }),
    v_traque: () => ({ top: '#4a3038', sleeve: '#7a5232', hose: '#3a3438', boots: '#2a1c18', hat: 'large', hatC: '#3f3038', skirt: 11, cape: '#7a2f30', belt: '#8a6a3a', glove: '#4a2f1e', b: [9, 8, 8.4], k: 1.03, hold: 'epieu', fix: { old: 0, hair: '#2b2024', style: 1, scar: 1, skin: '#b87749', eye: '#8a5a1a', trim: '#e8d6b0', face: 3, fourrure: '#8a7a66' } }),
    v_exil: () => ({ top: '#4a3a72', sleeve: '#6a5a8a', hose: '#4a4048', boots: '#4a2a2a', hat: 'diademe', hatC: '#e8b23a', skirt: 14, cape: '#6a2438', belt: '#b9903a', beard: 1, b: [9.8, 8.6, 8.4], k: 1.05, back2: ['epee', -5, 1, 2.45], fix: { old: 0, hair: '#1f1a20', beard: 6, style: 2, skin: '#eebb92', eye: '#3a4a7a', trim: '#e8b23a', face: 1, patches: 1 } }),
    v_veilleur: () => ({ top: '#7f9ab0', sleeve: '#98a1a9', hose: '#56606e', boots: '#4a3a30', hat: 'fourrure', hatC: '#e9eef0', skirt: 15, cape: '#c4d4de', belt: '#4a5a6a', glove: '#6a5040', beard: 5, b: [11, 10.4, 9.4], k: 1.06, hold: 'bourdon', back: ['pic', -6, -7, -.55], fix: { old: 0, hair: '#8a6a48', beard: 5, skin: '#f3c9a2', eye: '#3a86c8', trim: '#e6f0f6', face: 1, fourrure: '#eef2f2', givre: 1 } }),
    v_errant: () => ({ top: '#8a9aa4', sleeve: '#b9a488', hose: '#8b949c', boots: '#6a747c', hat: 'marmite', hatC: '#a86a3a', skirt: 8, cape: '#5f7a3a', belt: '#7a4a2a', glove: '#98a1a9', b: [10, 9, 8.8], k: 1.02, back: ['ecu', -8, -8, -.15], back2: ['epee', -4, 1, 2.5], fix: { old: 0, hair: '#c4572a', style: 1, skin: '#f6d3b3', freck: 1, eye: '#4a6a34', trim: '#e8b23a', face: 3 } }),
    v_moine: () => ({ top: '#8a857a', sleeve: '#8a857a', hose: '#6a655c', boots: '#8a5a34', hat: 'tonsure', hatC: '#8a857a', skirt: 20, belt: '#eadcb8', beard: 0, b: [8.6, 9.2, 9.4], k: .97, glasses: 1, hem: 1, hold: 'loupe', fix: { old: 1, hair: '#8d8680', skin: '#f3c9a2', nose: 0, eye: '#3a2418', trim: '#e9dcc0', face: 2, glasses: 1 } }),
    v_beau: () => ({ top: '#1f7a7a', sleeve: '#f1e2bd', hose: '#e9dcc0', boots: '#7a3a2a', hat: 'plume', hatC: '#d99a2e', skirt: 9, cape: '#c2452f', belt: '#e8b23a', beard: 0, puff: 1, b: [11, 9, 8.2], k: 1.08, back: ['ecu', -8, -8, -.15], fix: { old: 0, hair: '#e3bd68', style: 2, skin: '#f3c9a2', freck: 0, eye: '#3a86c8', trim: '#e8b23a', face: 1 } }),
    v_apprenti: () => ({ top: '#2f6b5a', sleeve: '#3f7a63', hose: '#4a4050', boots: '#5a3a26', hat: 'pointu', hatC: '#c2772c', skirt: 18, cape: '#6a4a86', belt: '#c9a870', beard: 0, b: [7.6, 7.2, 7.2], k: .86, hem: 1, hold: 'baton', fix: { old: 0, hair: '#c98a3a', style: 0, skin: '#f6d3b3', freck: 1, nose: 2, eye: '#4a6a34', trim: '#e8b23a', face: 3, patches: 1 } }),
    v_perce: () => ({ top: '#a9b1b8', sleeve: '#8f979d', hose: '#8b949c', boots: '#6a747c', hat: 'bacinet', skirt: 12, cape: '#3f7a43', belt: '#7a4a2a', glove: '#98a1a9', beard: 0, b: [9.6, 9, 8.6], k: 1.02, back: ['ecu', -8, -8, -.15], back2: ['epee', -4, 1, 2.5], fix: { old: 0, hair: '#8a5528', style: 0, skin: '#eebb92', freck: 0, nose: 2, eye: '#5a7a9a', trim: '#e8b23a', face: 3 } }),
    v_dragees: () => ({ top: '#c8567e', sleeve: '#f7e6ee', hose: '#6a3a52', boots: '#5a2a3a', hat: 'fichu', hatC: '#7a2f8a', skirt: 20, apron: '#fff3e0', belt: '#e8b23a', b: [8.8, 8.4, 9.6], k: 1, hem: 1, back: ['sac', -8, -7, 0], fix: { old: 0, hair: '#2b2024', style: 1, skin: '#d99c6c', freck: 0, eye: '#6a3a18', trim: '#ffd27a', face: 2, jewel: '#f07aa0' } }),
    v_tyrelire: () => ({ top: '#2f4a7c', sleeve: '#e8b23a', hose: '#4a3040', boots: '#4a2a2a', hat: 'calot', hatC: '#6a2f50', skirt: 16, cape: '#6a2f50', belt: '#e8b23a', beard: 6, glasses: 1, b: [9.6, 10.4, 9.8], k: .76, hem: 1, hold: 'missive', fix: { old: 0, hair: '#3a2620', beard: 6, style: 2, skin: '#eebb92', nose: 1, eye: '#2f5a6a', trim: '#e8b23a', face: 1, glasses: 1 } }),
    v_gerard: () => ({ top: '#6a5232', sleeve: '#8a6a43', hose: '#4a4438', boots: '#33241c', hat: 'mou', hatC: '#4a3a2a', skirt: 11, cape: '#4a5a3a', belt: '#3f2a1e', glove: '#4a2f1e', beard: 3, b: [10.6, 9.6, 8.8], k: 1.05, back: ['filet', -6, -9, 0], back2: ['epee', -4, 1, 2.5], fix: { old: 0, hair: '#5a3620', beard: 3, style: 1, scar: 1, skin: '#c98a5c', nose: 1, eye: '#3a2418', trim: '#c9b890', face: 0 } }),
    aventurier: (p, F) => ({ top: p(['#8a5a34', '#4f6b7a', '#7a2f3a', '#5f7a3a', '#c08a3e']), sleeve: p(['#e9dcc0', '#9a978f', '#c9b48a', '#5a4a3e']), hose: p(['#5a4a3e', '#3f4a5a', '#6b5a44']), boots: p(['#4a2f1e', '#6a3a24']), hat: p(['robin', 'capverte', 'chapel', 'mou', 'bandeau', 'aucun', 'fourrure', 'large']), hatC: p(['#c2452f', '#2f5a86', '#3f7a43', '#d99a2e', '#6a3f7a', '#6b4a30']), cape: p(['#a3312f', '#2c4a78', '#3f6b45', '#6a4a86', '#8a6a3a', '#3a3a48']), skirt: F ? p([8, 13]) : p([5, 8]), belt: '#4a2f1e', beard: p([0, 0, 1, 2, 3, 5, 6]), glove: p([0, 0, '#6b4326']), b: F ? [8.6, 7.8, 8] : p([[9.5, 9, 8], [10.4, 9.6, 8.4], [8.6, 7.8, 7.4]]), k: p([.95, 1, 1.04]), back: ['sac', -8, -8, 0], back2: ['epee', -5, 1, 2.45] })
  };
  // 0-2 : mâchoires marquées ; 3-4 : traits plus fins
  const FACES = ['M-10,-2C-10.2,-11.5 9.8,-12 10.4,-2C10.7,3.6 9.6,7.6 7.4,11Q4,13 .4,12.2C-4,11 -8.2,7.6 -9.4,3Q-10.1,.6 -10,-2Z', 'M-10.3,-2C-10.3,-11.5 10,-12 10.7,-2C11.4,4.6 10,9 7,11.2Q3,13.2 -1.6,12C-6.6,10.6 -10.2,7 -10.6,2Z', 'M-9.8,-2C-10,-11.5 9.6,-12 10.2,-2C10.3,3.4 8.6,8 6,11.6Q4,13.4 1.4,12.2C-3.6,10 -8.6,6 -9.8,-2Z', 'M-9.6,-2C-9.8,-11.5 9.4,-12 10,-2C10.1,3 8.6,7.6 5.6,11Q3.6,12.6 1.6,11.6C-3,9.6 -8.4,5.4 -9.6,-2Z', 'M-9.9,-2C-10,-11.5 9.6,-12 10.2,-2C10.5,4 8.8,8.6 5.4,10.8Q3,12 .6,11C-4.6,9 -9.6,5 -9.9,-2Z'];
  // variations ajoutées après coup, tirées à part : genre, coiffe et teintes de base d'un seed ne bougent pas
  function vary(L, q) {
    const p = a => a[Math.floor(q() * a.length)], k = L.kind;
    L.face = L.F ? p([3, 3, 4]) : L.b[1] > 11 ? 1 : p([0, 1, 2]); L.old = q() < .16 && k !== 'valet'; L.scar = q() < .3 && (k === 'soldat' || k === 'garde' || k === 'voleur' || k === 'chevalier') ? 1 : 0;
    L.trim = p(['#e8b23a', '#f1e2bd', '#c2452f', '#3f6a9a']); L.jewel = p(['#d8432b', '#3a86c8', '#4f9a5a']); L.pat = Math.floor(q() * 3);
    if (L.old && k !== 'roi') L.hair = p(['#bdb4a8', '#d8d0c4', '#8d8680']);
    if (!L.F && (L.beard === 5 || L.beard === 4) && k !== 'roi' && q() < .55) L.beard = p([8, 9]);
    if (k === 'noble') { L.top = p(['#8c1f3f', '#274a86', '#5a2f74', '#1f6a5a']); L.skirtC = L.sleeve = L.top; L.sleeve2 = dk(L.top, .8); L.hatC = p(['#e8b23a', '#c2452f', '#6a86c0', '#b77aa8']); L.trim = GOLD; }
    if (k === 'chevalier' || k === 'marchand' || k === 'roi' || k === 'garde') L.trim = GOLD;
    if (k === 'barde') { L.hatC = p(['#c2452f', '#c2452f', '#5a2f74']); L.trim = GOLD; }
    if (k === 'garde' || k === 'soldat') L.trim = p(['#e8b23a', '#d8432b']);
    if (k === 'paysan' || k === 'valet' || k === 'serveur' || k === 'pelerin' || k === 'brasseur') { L.mot = p([0, 1, 2, 3, 4, 5]); L.acc = p([0, 0, 1, 2, 3]); L.gil = p(['#6b4326', '#4a5a6a', '#7a3a34', '#4f6a45', '#8a6a3a']); }
    if (k === 'paysan') L.hose = p(['#7a5a3c', '#5f5a48', '#6a4a4a', '#4f5f6a']);
    const w = .93 + q() * .15; L.b = [L.b[0] * w, L.b[1] * w, L.b[2] * w]; // carrures variées
  }

  const LOOKS = {};
  function res(look) {
    const kind = look && COST[look.kind] ? look.kind : 'paysan', v = abs(Math.floor(+(look && look.seed) || 0)) % 40, id = kind + v;
    if (LOOKS[id]) return LOOKS[id];
    let h = 7; for (let i = 0; i < kind.length; i++) h = h * 31 + kind.charCodeAt(i) | 0;
    const r = rng(h ^ Math.imul(v + 1, 2654435761)); r();
    const p = a => a[Math.floor(r() * a.length)], F = r() < FEM[kind], C = COST[kind](p, F);
    const L = Object.assign({ boots: '#5a3a26', b: F ? [8.2, 7.6, 8.2] : [9, 8.6, 8], k: 1, sleeve: C.top }, C, { id, kind, F });
    if (F) { L.beard = 0; L.k *= .97; }
    L.k *= .95 + r() * .09; L.skin = r() < .8 ? SKIN[Math.floor(r() * 3)] : SKIN[3 + Math.floor(r() * 3)];
    L.hair = C.hairC || p(HAIR); L.style = Math.floor(r() * 3); L.nose = Math.floor(r() * 3); L.brow = r(); L.freck = r() < .22; L.ph = r() * 20;
    L.eye = p(['#3a2418', '#3a2418', '#2f5a6a', '#4a6a34']);
    vary(L, rng(h ^ Math.imul(v + 11, 1597334677)));
    if (L.fix) Object.assign(L, L.fix); if (L.F) L.beard = 0;
    L.cuff = L.kind === 'chevalier' || L.kind === 'garde' ? '#dfe4e7' : L.kind === 'noble' || L.kind === 'roi' ? '#fdf8ec' : L.kind === 'marchand' ? '#7d5a40' : L.kind === 'moine' || L.kind === 'pelerin' || L.kind === 'voleur' ? dk(L.top, .7) : L.kind === 'cuisinier' ? '#fffaf0' : L.trim;
    L.hand = L.glove || L.skin; L.skirtC = L.top; L.hose2 = L.hose2 || dk(L.hose); L.sleeve2 = L.sleeve2 || dk(L.sleeve, .8);
    return LOOKS[id] = L;
  }

  const star4 = (x, y, r, col) => { const q = r * .28; f(`M${x},${y - r}L${x + q},${y - q}L${x + r},${y}L${x + q},${y + q}L${x},${y + r}L${x - q},${y + q}L${x - r},${y}L${x - q},${y - q}Z`, col); };

  /* ---------- Tête (centre 0,0 ; regarde à droite) ---------- */
  const plume = (x, y, col, k = 1, rot = 0) => at(x, y, rot, k, () => {
    s('M0,0C-3,-9 -11,-14 -19,-10C-16,-9 -17,-7 -20,-5C-15,-5 -15,-3 -17,-1C-10,-2 -5,1 0,0Z', col); l('M-1,-1C-5,-6 -10,-8 -16,-7.6', dk(col, .55), .9); l('M-5,-5L-7,-9.4M-8,-6.6L-10.6,-10.4M-11,-7.6L-13.8,-10.6M-5,-4.4L-8,-2.6M-9,-6.4L-13,-3.6', dk(col, .68), .6);
  });
  const crownShape = (c = GOLD) => {
    s('M-10,-5L-12,-17L-6.5,-11.5L-3.5,-19L1,-12L5.5,-19L7.5,-11.5L13,-16.5L11.2,-4.5Q0,-8.5 -10,-5Z', c);
    f(E(-3.4, -18.6, 1.3) + E(5.6, -18.6, 1.3) + E(-11.6, -16.4, 1.2) + E(12.6, -16, 1.2), '#fff0b8'); f(E(1, -9.6, 1.9, 1.6), '#d8432b'); f(E(-6, -8.8, 1.3) + E(7.6, -8.6, 1.3), '#3a62a8');
  };
  const HATBACK = {
    hennin: L => s('M-6,-10C-16,-14 -20,-2 -19,14C-15,12 -12,14 -9,12L-4,-4Z', '#f7efe0'),
    capuche: L => s('M-4,-15C-17,-15 -17,4 -14,14Q0,19 12,13L10,-6Z', dk(L.hatC, .7)),
    heaume: L => s('M-11,-6L-12,11Q0,17 11,11L10,-6Z', '#8e979f'),
    capverte: L => s('M-4,-15C-17,-15 -17,4 -14,14Q0,19 12,13L10,-6Z', dk(L.hatC, .6)),
    bacinet: L => s('M-11,-6L-12.5,12Q0,17 11.5,12L10,-6Z', '#8a9198'),
    chapel: L => s('M-11,-6L-12,12Q0,17 11,12L10,-6Z', '#8a9198')
  };
  const HAT = {
    mineur(L) { // casque de fer cabossé, chandelle collée devant
      s('M-11.6,-3.4C-14,-17 -7,-22 0,-22C8,-22 13.6,-16 11.6,-4.4Q0,-9.6 -11.6,-3.4Z', L.hatC, () => { l('M0,-22Q1.4,-14 .4,-8', '#5d666e', 1.4); l('M-7,-16Q-4,-19.6 -1,-20', '#fff', 1.4); f(E(-6, -11, 1) + E(6.6, -11.4, 1) + E(-1.4, -11.6, 1), '#4f565e'); f(E(7, -16, 2.2, 1.4), 'rgba(40,20,30,.28)'); });
      s('M-14.6,-2.4Q-13,-6.6 -10,-6.6Q0,-11.4 11,-7.4Q14.6,-6.4 15.4,-3Q0,-8.4 -14.6,-2.4Z', dk(L.hatC, .84), null, 1.1);
      f('M1,-14.6h8.4v1.8H1Z', INK); s('M3.4,-23.4h4v9h-4Z', '#f7ecd0', () => l('M4.4,-22v6', '#fff', .9), .9); f(E(5.4, -27, 6), 'rgba(255,200,90,.3)'); f('M5.4,-32.6Q8.6,-27.6 5.4,-23.6Q2.2,-27.6 5.4,-32.6Z', '#f0762c'); f('M5.4,-30Q7.2,-26.8 5.4,-24Q3.6,-26.8 5.4,-30Z', '#ffe58a');
    },
    pointu(L) { // chapeau mou, pointe pliée, ruban et herbes
      s('M-10.6,-6C-11,-16 -7,-21 -4,-27C-7,-30 -13,-31 -18.6,-25.6C-18,-34 -7,-37 2,-31.6C7,-26 10.6,-16 10.8,-6.4Q0,-11 -10.6,-6Z', L.hatC, () => { l('M-3,-27Q2,-24 3.6,-19M-6,-19Q-2,-17.6 0,-14', dk(L.hatC, .6), 1); l('M-7.6,-13Q-5,-19 -2.4,-23', dk(L.hatC, 1.6), 1.1); s('M4,-20h4.4v4.2h-4.4Z', '#7a8a5a', null, .7); });
      l('M-10.6,-8Q0,-12.8 10.8,-8.4', INK, 4.6); l('M-10.6,-8Q0,-12.8 10.8,-8.4', '#d99a2e', 3); for (const [x, a] of [[-6, -.5], [-4, 0], [-2, .5]]) at(x, -10.4, a, 1, () => { s('M0,0Q-2.4,-4 0,-7.4Q2.4,-4 0,0Z', '#6f9440', null, .7); }); f(E(-4, -10.6, 1.4), RED);
      s('M-20.4,-1.6Q-16,-8 -9.6,-7.8Q0,-11.6 10.4,-8Q17,-8 21,-3.4Q16,-2.6 11.4,-4.8Q0,-7.2 -10.6,-4Q-15,-1 -20.4,-1.6Z', L.hatC, () => l('M-16,-4Q-9,-6.6 0,-7Q10,-6.8 17,-4.4', dk(L.hatC, 1.5), .8));
    },
    turban(L) { // toque brodée enroulée d'étoffe, aigrette et joyau
      s('M-7.6,-14C-8,-23 -4,-25 1,-25C6,-25 9,-22 8.4,-14Z', '#8c1f3f', () => { l('M-4,-24V-13M1,-25V-13M5.6,-24V-13', GOLD, .9); }); s(E(1, -25.4, 1.6), GOLD, null, .8);
      const W = L.hatC; s('M-13.4,-5C-16.4,-12 -10,-18.6 -2,-17.4C6,-19.6 15.6,-15 13,-5.4Q8,-10.4 0,-9.4Q-8,-8.8 -13.4,-5Z', W, () => { l('M-13,-8Q-4,-17 9,-17M-12,-5.6Q-1,-14.6 13,-13M-14,-12Q-8,-17 -2,-17.6M2,-9.6Q8,-12.6 13.6,-9', 'rgba(110,70,60,.55)', 1); l('M-11.6,-9.6Q-3,-16 7,-16.4', '#fff', .9); });
      s('M3,-15C2,-22 5,-29 10.4,-31C11,-25 9,-19 5.4,-14Z', '#f7efe0', () => l('M4,-15Q5,-23 9.6,-29', '#c9a86a', .8), .9); s(E(4.4, -13, 2.4, 2.8), GOLD, () => f(E(4.4, -13, 1.4, 1.7), L.jewel), .9);
    },
    aucun() {},
    paille(L) {
      s('M-9.5,-6C-10,-19 8,-20 10,-6Z', '#e6c266'); f('M-9.8,-7.5Q0,-12 10,-7.5L10,-5L-9.8,-5Z', L.hatC);
      s('M-19,-4.5Q-10,-11 0,-9.5Q11,-10.5 20,-3.5Q12,-1.5 0,-4Q-10,-3.5 -19,-4.5Z', '#e6c266');
      l('M-14,-5.4Q-6,-7.8 0,-7.4M4,-7.2Q11,-7.2 15,-4.6M-5,-14.5Q0,-17 5,-14.5', '#b98a34', .8); l('M-18.6,-4.6l-2.6,-1.4M19.6,-3.6l2.4,.6', '#b98a34', .9);
    },
    beguin(L) { s('M-10.5,4C-14,-15 8,-17 10.6,-4.5Q3,-9 -4,-6Q-7,-3 -6.8,6Z', L.hatC); l('M-6.8,5Q-5,10 0,11', dk(L.hatC, .7), 1.1); },
    fichu(L) {
      s('M-10.8,4C-14,-15 8,-18 11,-4.5Q3,-9.5 -4,-6Q-7.5,-3 -8,5Z', L.hatC);
      f(E(-7, -7, 1) + E(-2, -11, 1) + E(4, -11.5, 1) + E(-9, -1, 1), 'rgba(255,245,215,.75)');
    },
    coiffe(L) { s('M-10.6,3C-17,-4 -13,-15 -3,-15.5C5,-17 11,-12 11,-5Q3,-9 -4,-6.5Q-8,-4 -8,3Z', '#fbf4e4'); l('M-8,2.4Q-8,-4 -4,-6.5Q3,-9 11,-5', L.top, 1.5); },
    calot(L) { s('M-10.6,-3Q-11,-15 0,-15.5Q10,-15.5 10.8,-4.5Q0,-9.5 -10.6,-3Z', L.hatC); l('M-10,-4.6Q0,-10.6 10.4,-6', L.trim === '#c2452f' ? PARCH : L.trim, 1.7); },
    fourrure(L) {
      s('M-10,-6C-9,-18 9,-19 10.4,-6Z', '#8c2f28'); s('M-12,-3.5q-1.5,-3 1,-4.6q1,-2.8 4,-2.2q2,-2.4 5,-1.4q3,-1.6 5.4,.4q3.4,-.4 4.6,2.4q3.2,1.4 2.4,4.6q-2.4,2 -5,.4q-3,1 -5,-.8q-3,1.6 -5.4,.2q-3,1.6 -7,1Z', L.hatC);
      l('M-7,-6.6l1,2M-1,-7.4l.6,2M5,-7l.4,2', dk(L.hatC, .6), 1);
    },
    coquille(L) {
      s('M-9.5,-6C-10,-18 9,-19 10,-6Z', L.hatC); s('M-18.5,-6.5Q-12,-6.5 -9,-10Q0,-6.5 10,-10Q13,-6 19.5,-5Q10,-.5 0,-4Q-10,-1.5 -18.5,-6.5Z', L.hatC);
      s('M1,-6.5C-5,-9 -5,-15 1,-16C7,-15 7,-9 1,-6.5Z', '#fbeed2', null, 1); l('M1,-7.4V-14.6M.2,-7.6L-2,-13.4M1.8,-7.6L4,-13.4', '#c99a62', .8);
    },
    chapel() {
      s('M-10,-6C-10,-18 10,-19 10.6,-6Z', '#b4bcc2'); l('M0,-17V-7', '#7d868d', 1.2);
      s('M-17.5,-2Q-10,-10.5 0,-9.6Q11,-10.5 18.5,-1.5Q10,-3.4 0,-5Q-9,-4 -17.5,-2Z', '#c6cdd2'); f(E(-7, -6.4, .8) + E(0, -7.4, .8) + E(7, -6.4, .8), INK);
    },
    chaperon(L) {
      s('M-3,-12C-6,-20 6,-24 11,-17C16,-16 15,-10 9,-9Z', dk(L.hatC, 1.12)); s('M-12.5,-4C-15,-13 -4,-15 1,-14C10,-15 14.5,-10 12,-4.5C5,-8.6 -4,-8 -12.5,-4Z', L.hatC);
      l('M-8,-12.4L-6.4,-6.8M-2,-14L-1.4,-7.6M4.6,-14L4.2,-7.8M10,-12L8.6,-6.6', dk(L.hatC, .7), 1); s(E(5, -10.6, 1.9), GOLD, null, 1);
    },
    tonsure(L) {
      s('M-10.4,4C-14,-7 -9,-12.6 0,-12.6C9.6,-12.6 12.6,-7 10.8,-.6Q9.6,-5 6.6,-5.2Q4.4,-3.8 2,-5.2Q-.6,-3.6 -3,-5Q-6,-4 -6.6,-.6L-7.2,4.4Z', L.hair);
      s('M-7.6,-9.6Q-4,-15 1,-15Q6.4,-15 9.4,-9.8Q1,-6.4 -7.6,-9.6Z', L.skin, null, 1.1); l('M-2.4,-12.8Q0,-13.8 3,-13.2', 'rgba(255,255,255,.75)', 1.3);
    },
    heaume(L) {
      s('M-11.6,5C-14.5,-17 10,-21 11.6,-6Q2,-10.5 -5.4,-6.4Q-7,0 -6.4,8Z', '#c3cad0'); l('M-9.4,-9Q0,-17 9,-10.6', '#7d868d', 1);
      s('M-7.6,-7C-6,-16.4 10,-18 13.4,-9.4Q6,-10.6 -7.6,-7Z', '#dfe4e7'); l('M-2,-11.6L8.6,-12.6', INK, 1.2); s(E(-7.4, -6.6, 1.7), GOLD, null, 1);
    },
    bacinet() {
      s('M-11.8,6C-15,-14 -3,-21 1,-22.5C7,-19 11,-13 11.4,-6Q2,-10.4 -5.4,-6.4Q-7,0 -6.4,9Z', '#aab3ba'); l('M1,-21.4Q-1,-14 0,-9.4', '#79838b', 1.1); f(E(-6.4, -3, .8) + E(-6.4, 1, .8) + E(-3, -7.2, .8) + E(4, -8.4, .8), INK);
    },
    plume(L) {
      s('M-12.5,-5C-15,-15 2,-19 9,-14C14,-11 14,-7 12,-4.5Q0,-9.5 -12.5,-5Z', L.top); l('M-12,-5.6Q0,-10.4 11.8,-5.4', L.hatC, 2.2); s(E(-4.6, -9, 2), GOLD, null, 1); f(E(-4.6, -9, .8), RED);
    },
    hennin(L) {
      s('M-11.4,0C-13,-6 -14.5,-20 -15.5,-30Q-3,-24 8,-10.4Q2,-9 -4,-6.4Q-8,-4 -8,2Z', L.hatC); l('M-13.8,-19Q-7,-18 -2,-20M-12.6,-11Q-3,-10.6 4.4,-14', '#fff0c0', 1.5);
      l('M-8,1.6Q-8,-4 -4,-6.4Q2,-9 8,-10.4', '#fff6dc', 2.2);
    },
    capuche(L) {
      s('M-11.4,10C-16,-8 -14,-15 -6,-17C-1,-21 9,-17 11.4,-6Q8,-11.6 1,-10.6Q-6,-9 -7.4,-2Q-8,5 -4,12Z', L.hatC); f('M10.8,-5Q8,-11.4 1,-10.4Q-6,-9 -7.2,-2Q-1,-8 10.8,-5Z', 'rgba(20,10,20,.45)');
    },
    houblon(L) {
      s('M-11.4,-4C-14,-16 -2,-19 4,-17C11,-16 12.4,-9 11.6,-4.4Q0,-9 -11.4,-4Z', L.hatC); l('M-11,-5Q0,-10 11.4,-5.4', dk(L.hatC, .6), 1.8);
      s('M-10,-8q-5,-1 -5,-6q4,-1 6,2Z', '#7fae45', null, 1); s('M-8,-7c-4,-3 -4,-9 0,-11c4,2 4,8 0,11Z', '#a9cf5a', null, 1.1); l('M-10.4,-12.4q2.4,2 4.8,0M-10,-9.6q2,1.6 4,0', '#5f8a30', .9);
    },
    toque() {
      s('M-9,-8C-17,-11 -15,-22 -7,-21C-5,-27 6,-27.4 8,-21.6C16,-22 16,-11.6 10,-8.4Z', '#fffaf0'); l('M-4,-19L-3,-11M3,-20V-11.4M9,-17.6L7.4,-11', '#cfc2ab', 1.1); s('M-10.4,-3.6L-9.8,-10.4Q0,-14 10.2,-10.4L10.8,-4.4Q0,-8.6 -10.4,-3.6Z', '#f1e7d4');
    },
    mou(L) { s('M-11,-3.6C-20,-4 -19,-13 -11,-13.6C-6,-19.6 10,-18 11.2,-5Q0,-9.6 -11,-3.6Z', L.hatC); l('M-10.6,-4.8Q0,-10.4 11,-6', dk(L.hatC, .65), 1.6); l('M-9,-13l2.4,3M-6.6,-12.6l-2.2,2.6', PARCH, .9); },
    robin(L) { s('M-13,-3C-13,-12 -6,-18.6 4,-17.6C9,-15 11,-11 19,-5.4Q8,-7.6 -1,-7.4Q-8,-6.6 -13,-3Z', L.hatC); l('M-12.4,-4.4Q-4,-9.4 5,-8.6Q12,-8 17,-6', GOLD, 1.7); },
    couronne() { crownShape(); },
    cornette(L) { // coiffe empesée à volants
      s('M-10.8,5C-19,0 -17,-17 -4,-18.6C7,-20 13,-13 11.6,-4.6Q3,-9.6 -4,-6.8Q-8,-4 -7.6,5Z', '#fdf8ec', () => l('M-8,-13Q-13,-7 -12,1M-3,-16Q-8,-11 -8.6,-6M3,-17Q0,-13 0,-9M8,-15Q6,-12 5.6,-9', '#cbbfa8', .9));
      s('M-8.4,5.6q-2.6,-1.6 -1,-3.6q-2.2,-2 -.2,-3.8q-1.6,-2.6 1,-3.6q-.2,-2.8 2.6,-3q.8,-2.6 3.4,-1.8q1.6,-2.2 3.8,-.8q2.2,-1.6 3.8,.2q2.6,-.8 3.4,1.4q2.6,-.2 2.8,2.4q1.6,.8 1,2.6Q3,-7.6 -3.4,-5.4Q-6.4,-3 -6,5Z', '#fff', null, 1); l('M-13.6,-5Q-10,-15.6 1,-16.4', '#2f4a7c', 1.5);
    },
    bandeau(L) { l('M-9,-5.4q-5,1 -8,5M-9,-5.4q-3,3.4 -4,8', INK, 4); l('M-9,-5.4q-5,1 -8,5M-9,-5.4q-3,3.4 -4,8', L.hatC, 2); s('M-10.8,-3.6Q-11.4,-6.6 -10.4,-8.4Q0,-13.4 10.6,-8.6Q11.6,-6.4 11,-4.2Q0,-9 -10.8,-3.6Z', L.hatC, () => l('M-9,-6.6Q0,-11.6 10,-7', 'rgba(255,240,200,.4)', .8)); },
    songe(L) { // bonnet pointu étoilé, retombant
      s('M-11.6,-4C-14,-15 -8,-24 -3,-30C-8,-30 -14,-27 -19,-20C-19,-28 -10,-34 -1,-32C8,-28 12,-14 11.6,-4.8Q0,-10 -11.6,-4Z', L.hatC, () => { for (const [x, y, k] of [[-4, -13, .8], [4, -17, 1], [-3, -23, .6], [8, -9, .6], [-8.6, -8, .6]]) star4(x, y, 2.6 * k, '#ffd867'); }); s(E(-19, -19, 2.4), GOLD, null, 1);
      s('M-12.4,-2.6Q-13.4,-6.6 -11,-8Q0,-13.4 11.4,-8.4Q13.4,-6.8 12.2,-3.4Q0,-8.6 -12.4,-2.6Z', '#6a4a86', () => l('M-11,-5Q0,-10.6 11.6,-5.8', GOLD, 1));
    },
    capverte(L) {
      s('M-11.6,11C-17,-6 -15,-15 -9,-17.6Q-14,-19 -18,-16Q-15,-23 -5,-20.4C4,-22 11.6,-15 11.8,-5.4Q8,-11.6 1,-10.6Q-6,-9 -7.4,-2Q-8,5 -4.4,12.4Z', L.hatC, () => l('M-8,-15Q-13,-5 -9.6,8M-3,-17Q-10,-10 -9.6,-2', dk(L.hatC, .62), .9)); l('M11.2,-6Q8,-11.4 1,-10.4Q-6,-9 -7.2,-2Q-7.8,5 -4.4,12', dk(L.hatC, 1.5), 1.2);
      f('M10.8,-5Q8,-11 1,-10Q-6,-8.6 -7,-2Q-1,-7.6 10.8,-5Z', 'rgba(20,16,20,.34)'); s('M-7,-15.4C-6,-23 -1,-29 5,-31C5,-24 0,-18 -5,-13.4Z', '#f3e3bd', () => l('M-6,-14Q-1,-22 4,-29', '#a8743c', .9), 1);
    },
    savant(L) { // bonnet carré de docteur, oreillettes
      s('M-11.6,6C-13.6,-4 -12,-9 -9,-10L-5,-8Q-8,-3 -7.6,5Z', dk(L.hatC, .8), null, 1); s('M-11.4,-4C-13,-10 -14,-15 -12.4,-18.4Q-8,-16.4 -4.6,-18.6Q.4,-16.6 5,-18.8Q9,-16.8 13,-18Q13.6,-11 11.4,-4.8Q0,-9.8 -11.4,-4Z', L.hatC, () => l('M-4.6,-18.4Q-5.4,-12 -4.6,-7.6M5,-18.6Q5.6,-12 4.8,-8', dk(L.hatC, .62), 1)); l('M-11,-5.4Q0,-11 11.4,-6.2', GOLD, 1.5);
    },
    large(L) { // feutre détrempé à larges bords, flotteurs et hameçon
      s('M-9.8,-6C-11,-19 -4,-19.6 0,-17.6C5,-20 11,-17 10.4,-6Z', L.hatC); l('M-9.8,-7.4Q0,-11.6 10.4,-7.4', L.kind === 'passeur' ? '#c2452f' : GOLD, 2.2);
      s('M-21,-1Q-18,-8.6 -9.4,-8.6Q0,-11.4 10,-8.8Q18.6,-8.4 22,-.6Q17,-1.4 12,-4.4Q0,-6.6 -11,-3.8Q-16,-1.4 -21,-1Z', L.hatC, () => l('M-17,-4Q-10,-7.4 0,-7.6Q11,-7.4 18,-3.6', dk(L.hatC, .66), .8)); if (L.kind === 'passeur') { s(E(-6, -10.6, 2), '#f1e2bd', null, .9); s(E(-2.4, -11.4, 2), RED, null, .9); l('M5,-12q3,1 1.6,3.4q-1.6,1.4 -2.4,-.6', '#dfe4e7', .9); }
    },
    loup(L) { s('M-7,-12C-6,-17.4 5,-18 8,-12.6Q1,-14.6 -7,-12Z', '#2b2230', () => f(E(-3, -14.6, .7) + E(1, -15.4, .7) + E(5, -14.6, .7), '#f7efe0')); s(E(-7.6, -10.6, 2.6), '#d8432b', () => l('M-9,-10.8q1.6,-1.6 2.8,.2q-.6,1.6 -1.8,.6', '#7a1416', .7), 1); },
    lentille(L) { // calotte de cuir rapiécée, loupe de laiton relevée sur le front
      s('M-11,-3C-13,-18 10,-19 11,-4.4Q0,-9.4 -11,-3Z', L.hatC, () => { l('M0,-17Q-2,-12 -1,-8M-7,-12L-5,-10M6,-13L5,-10', dk(L.hatC, .55), 1); });
      s('M-9,-16h6v5h-6Z', '#8a9a4a', null, .7); l('M-11,-5Q0,-10.4 11,-6', '#c98a3e', 2); s(E(6.4, -10.6, 3.6), GOLD, () => { f(E(6.4, -10.6, 2.4), '#bfeef0'); l('M5,-12q1,-1 2.4,-.6', '#fff', .8); }, 1);
      for (const [x, y] of [[-11, 1], [-12.6, 5]]) s(E(x, y, 1.6), GOLD, null, .7);
    },
    fleurs(L) { // chapeau de paille piqué de fleurs des champs
      HAT.paille(L); for (const [x, y, c] of [[-7, -12, '#fdf6e4'], [-2, -14.6, '#d8432b'], [4, -13.6, '#8a6ac0'], [8, -10, '#fdf6e4']]) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; f(E(x + cos(a) * 2, y + sin(a) * 2, 1.4), c); } f(E(x, y, 1.1), '#e8b23a'); }
    },
    feuilles(L) { // diadème de feuilles d'argent
      l('M-11,-6Q0,-12.6 11,-7', '#c9ced2', 1.6); for (const [x, y, a] of [[-9, -8, -1], [-5, -10.6, -.55], [-.6, -11.6, -.1], [4, -11, .4], [8.4, -9, .9]]) at(x, y, a, 1, () => s('M0,1Q-2.6,-2.6 0,-6.4Q2.6,-2.6 0,1Z', L.hatC, () => l('M0,0V-4.6', '#6f8a5a', .6), .8)); s(E(2.2, -10, 1.6), L.jewel, null, .8);
    },
    lunettes(L) { // fichu noué et lunettes de forge sur le front
      HAT.fichu(L); l('M-11,-9Q0,-15 11,-9', '#4a2f1e', 2.6); for (const x of [-.6, 7]) { s(E(x, -12, 3.5), '#c98a3e', () => { f(E(x, -12, 2.2), '#7fb8c0'); l(`M${x - 1.4},-13q.8,-1 2,-.8`, '#fff', .8); }, 1); }
    },
    marmite(L) { // une marmite en guise de heaume
      s('M-11.6,-3C-13,-17 -8,-20 0,-20C9,-20 13,-16 11.8,-4Q0,-9 -11.6,-3Z', L.hatC, () => { l('M-7,-15Q-4,-18.4 1,-18.6', '#ffd9a8', 1.6); f(E(5, -13, 2.6, 2) + E(-6, -8, 1.6, 1.2), 'rgba(60,30,20,.35)'); });
      s('M-13.6,-2.6Q0,-10.6 13.8,-4.2L13,-1.6Q0,-7.4 -13,-.2Z', dk(L.hatC, 1.2), null, 1.1); l('M-10,-16q-6,0 -6,6q0,5 4,6', INK, 3); l('M-10,-16q-6,0 -6,6q0,5 4,6', '#8b949c', 1.3); l('M-1,-20q-1,-4 3,-5', INK, 3); l('M-1,-20q-1,-4 3,-5', '#6f9440', 1.4);
    },
    diademe(L) { // mince couronne brisée, portée bas
      l('M-10.8,-5.6Q0,-12 11,-6.4', INK, 3.6); l('M-10.8,-5.6Q0,-12 11,-6.4', L.hatC, 2); s('M-1,-9.6L.8,-14.6L3,-9.8Z', L.hatC, null, .8); s('M5,-9L7.4,-12.4L8,-8.2Z', L.hatC, null, .8); s(E(1, -9.4, 1.4), '#3a62a8', null, .7); l('M-5.6,-9.6l1,1.4', INK, .9);
    },
    nuit() { s('M-4,-14C-14,-16 -22,-8 -20,2L-16.6,1C-17,-4 -14,-6 -9,-5Z', '#d8dfe8'); s('M-11,-3C-13,-16 9,-18 11,-4.6Q0,-9 -11,-3Z', '#d8dfe8'); l('M-10.4,-5.6Q0,-11.4 10.4,-7', '#7f9ac0', 2); s(E(-18.4, 3.4, 2.7), '#d8432b', null, 1); }
  };
  const COVER = { marmite: 1, lunettes: 1, lentille: 1, cornette: 1, capverte: 1, heaume: 1, bacinet: 1, chapel: 1, capuche: 1, hennin: 1, fichu: 1, beguin: 1, coiffe: 1, tonsure: 1 }; // cheveux avant masqués
  // ce qui flotte derrière la tête : [clé, x, y, boîte, dessin, amplitude]
  const BP = [-28, -22, 34, 30], BT = [-16, -5, 26, 50];
  function trails(L) {
    if (L.tr) return L.tr; const T = L.tr = [], H = L.hair, hid = COVER[L.hat] && L.hat !== 'coiffe' && L.hat !== 'fichu' && L.hat !== 'tonsure';
    if (L.hat === 'heaume') T.push(['pl' + L.hatC, -1.4, -14, BP, () => plume(0, 1, L.hatC, 1.15, .16), .8]);
    if (L.hat === 'plume') { T.push(['plb' + L.hatC, -3, -10, BP, () => plume(0, 0, L.hatC, .95, .55), .8]); T.push(['plw', -4, -10, BP, () => plume(0, 0, '#f7efe0', 1.15, .15), 1]); }
    if (L.hat === 'robin') T.push(['plr', -6, -10, BP, () => plume(0, 0, '#f3dfae', 1.05, .25), 1.1]);
    if (L.hat === 'hennin') T.push(['voile', -15, -29, BT, () => { f('M0,0C-10,8 -11,26 -5,40Q-1,43 2,39C-1,26 1,12 0,0Z', 'rgba(253,246,234,.72)'); l('M0,0C-10,8 -11,26 -5,40Q-1,43 2,39C-1,26 1,12 0,0M-1,6Q-7,20 -2.6,38', 'rgba(120,96,88,.65)', .8); }, .5]);
    if (L.hat === 'chaperon') T.push(['corn' + L.hatC, -9, -6, BT, () => { s('M1,-2C-8,1 -8,12 -5.4,24L-7,31L-1,29L.4,22C-2,13 0,6 4,2Z', dk(L.hatC, .85)); l('M-3.6,4Q-5.4,12 -3,24', dk(L.hatC, .6), .8); }, .7]);
    if (L.hat === 'fichu') T.push(['noeud' + L.hatC, -9, 1, BT, () => { s('M1,1C-4,3 -8,8 -8,14L-3.6,12L-1,14.6C0,10 2,6 3,3Z', dk(L.hatC, .8)); s('M2,-1C-4,-3 -8,-1 -10,4L-5,4L-4,8Q0,5 3,2Z', dk(L.hatC, .92)); }, 1]);
    if (L.hat === 'loup') { T.push(['plv', -6, -11, BP, () => plume(0, 0, '#2b2230', 1.05, .5), .9]); T.push(['plr2', -5, -12, BP, () => plume(0, 0, '#d8432b', .95, .05), 1]); }
    if (L.kind === 'sorciere') T.push(['corbeau', -14, 14, BP, () => { s('M-13,6L-7,0L-3,4Z', '#17141f', null, .9); s('M-9,3C-9,-5 -3,-9 1,-8C4,-13 11,-12 10.6,-7C10,-1 5,6 -2,6Q-7,6.4 -9,3Z', '#2b2836', () => l('M-6,3Q-1,2.6 2,-3M-4,5Q2,4 5,-1', '#5a5a80', 1)); s('M10,-9.4L16,-7L10.2,-6Z', '#8d8680', null, .9); f(E(7.6, -8.6, 1.3), '#ffd867'); f(E(7.8, -8.6, .6), INK); l('M-1,6v3M2,5.4v3.2', '#8d8680', 1.1); }, .35]);
    if (L.F && L.style === 1 && L.hat === 'capverte') T.push(['tresseV' + H, 3, 11, BT, () => { for (let i = 0; i < 5; i++) s(E(-1 - (i % 2) * 1.2, 1 + i * 3.4, 3 - i * .2, 2.5), H, () => l(`M-4,${i * 3.4}q3,3 6,.6`, dk(H, .62), .6), 1); s('M-3,17.4L1,17.4L.6,22.6L-1.4,21L-3.6,22.8Z', H, null, 1); l('M-3.2,17.2H1', L.trim, 2); }, .4]);
    if (L.F && !hid && L.style === 1) T.push(['tresse' + H + L.trim, -9.6, 4, BT, () => { for (let i = 0; i < 6; i++) s(E(-1 - (i % 2) * 1.2, 1 + i * 3.5, 3.2 - i * .2, 2.6), H, () => l(`M${-4},${i * 3.5}q3,3 6,.6`, dk(H, .62), .6), 1); s('M-3,21.4L1,21.4L.6,26.6L-1.4,25L-3.6,26.8Z', H, null, 1); l('M-3.2,21.2H1', L.trim, 2); }, 1.1]);
    return T;
  }
  function paintHead(L, ex, night) {
    const hat = night ? 'nuit' : L.hat, F = L.F, H = L.hair, HD = dk(H, .6), HL = dk(H, 1.4), skD = dk(L.skin, .66), bald = L.bald && !night || L.kind === 'moine', cross = ex === 'angry' || ex === 'cross';
    const strand = () => { for (let i = 0; i < 10; i++) l(`M${-3 + i * 1.1},-16Q${-18 + i * 4},-5 ${-16 + i * 3.4},17`, i % 3 ? HD : HL, i % 3 ? .5 : .8); };
    const bstr = () => { for (let i = 0; i < 9; i++) l(`M${-9 + i * 2.5},1Q${-7.6 + i * 2.2},10 ${-4 + i * 1.4},21`, i % 3 ? HD : HL, i % 3 ? .55 : .8); };
    const sheen = () => { l('M-12.6,-4Q-10,-10.6 -3.6,-11.6', 'rgba(255,244,214,.42)', 2.1); l('M-.6,-11.9Q4.6,-12.2 8.4,-9.2', 'rgba(255,244,214,.26)', 1.5); l('M-14,8Q-13.4,2 -12.4,-1', 'rgba(255,244,214,.3)', 1.2); };
    const hr = (d, lw) => s(d, H, () => { strand(); sheen(); }, lw);
    if (HATBACK[hat]) HATBACK[hat](L);
    const hidden = COVER[hat] && hat !== 'coiffe' && hat !== 'fichu' && hat !== 'tonsure';
    if (F && !hidden) {
      if (L.style === 0) hr('M-7,-10C-16,-8 -13.6,6 -15.4,15Q-14,19.6 -10,17.6Q-6,20 -3,15L9,12Q12,2 9,-8Z');
      else if (L.style === 1) hr('M-8,-8C-14,-4 -13,6 -11,9L10,9L10,-6Z');
      else { hr('M-6.4,-5a5,5.4 0 1,0 -10,0a5,5.4 0 1,0 10,0Z'); l('M-15,-7q3,-3 6,1M-15.4,-4q3,-2.4 5.6,1.4', HD, .7); hr('M-9,-8L-10.4,6L-2,9L9,6L9,-7Z'); l('M-7.6,-9.6Q-9.6,-6 -8,-1.4', L.trim, 1.6); }
    }
    if (!F && L.style === 2 && !bald && !hidden) hr('M-9,-8C-14.6,-2 -13.6,8 -11.4,12.4Q-8,10.8 -6,12.6L-2,11L6,-8Z');
    s(FACES[L.face], L.skin, () => { // joues, ombre portée de la coiffe
      f(E(1.4, -3.6, 6, 3), 'rgba(255,246,222,.22)'); f(E(.4, 10.6, 8.6, 2.6), 'rgba(110,34,50,.15)'); f(E(3.6, .4, .9, 2.6), 'rgba(255,240,214,.3)'); f(E(5.4, 5.6, 2.8, 1), 'rgba(120,40,50,.14)'); l('M-4.6,4.4Q-2.4,7.6 .4,8.6M-6.4,7Q-3.6,10.4 -.4,11.4', 'rgba(110,40,48,.16)', 1.3); // pommette et mâchoire
      f(E(-7.6, 3, 2.6, 6), 'rgba(110,34,50,.13)');
      f(E(-3, 5, 3, 2.1) + E(9.6, 4.8, 2, 1.9), cross ? 'rgba(214,50,30,.42)' : ex === 'drink' || ex === 'foam' || ex === 'laugh' ? 'rgba(206,82,66,.3)' : L.F ? 'rgba(206,92,80,.24)' : 'rgba(196,96,74,.15)');
      if (hat !== 'aucun' && hat !== 'tonsure') f('M-12,-12H12V-3.8Q0,-7.4 -12,-1.4Z', 'rgba(70,24,50,.24)');
      if (cross) f('M-12,-12H12V0Q0,-4 -12,0Z', 'rgba(214,50,30,.2)');
      if (L.beard === 1) { f('M-9,2Q-6,5 0,4.4Q8,4 11,1L10,12H-8Z', 'rgba(60,40,40,.17)'); f([[-5, 7], [-3, 8.6], [-1, 9.6], [1.6, 9.8], [4, 9.6], [6.4, 8.4], [-6, 5]].map(q => E(q[0], q[1], .34)).join(''), 'rgba(50,30,30,.55)'); }
    });
    if (!hidden && !(F && L.style === 0 && !L.apron)) { s(E(-8.8, 1.8, 2.4, 3.1), L.skin); l('M-9.6,.4q2,.2 1.4,2.8', skD, .7); if (F) s(E(-8.8, 5.6, 1.1, 1.3), GOLD, null, .7); }
    if (L.ears) s('M-7,4.6C-11.4,4 -12.6,.6 -16.6,-7.6C-11,-6 -7.4,-3 -6.6,1Z', L.skin, () => l('M-8.4,2.4Q-10.6,0 -13,-4.4', skD, .8), 1);
    if (L.suie) { f(E(9, 5.4, 1.8, 1) + E(-5, 6.6, 2, 1.1) + E(-3, -5.4, 2.4, .9), 'rgba(50,30,36,.34)'); }
    if (L.freck) f(E(-1.6, 4, .45) + E(.2, 4.8, .45) + E(-3.4, 4.6, .45) + E(8.6, 3.9, .45) + E(-2.6, 5.8, .4), skD);
    if (L.old) { l('M-5.2,1.4l-1.6,-.6M-5,2.6l-1.6,.5M-1.6,3.9q1.6,.8 3,.2', skD, .6); if (hat === 'aucun') l('M-3,-6.6Q2,-7.8 7,-6.6', skD, .6); }
    if (L.scar) l('M8.8,2.6l-2.2,4.6M6.8,4.2l2,1M6.2,5.8l1.8,.8', dk(L.skin, .55), .8);
    // barbe
    const b = L.beard, B4 = 'M-9.6,-.5C-9.6,9 -5,14.6 2,15C9.6,14.6 11.8,7 10.7,-.5C9.6,3 7.6,4.4 4.4,4.3C0,4.6 -5,5 -6.6,1Z';
    if (b === 3 || b === 4) s(B4, H, bstr);
    if (b === 5) s('M-9.8,-1C-10.6,8 -9,15 -3,19Q0,23.6 3,21.6Q10,18 11.4,8Q11.8,3 10.8,-1C9.6,3 7.6,4.4 4.4,4.3C0,4.6 -5,5 -6.6,1Z', H, bstr);
    if (b === 8) { // barbe à deux nattes
      for (const x of [-1.8, 5.4]) { s(E(x, 14.4, 2.7, 2.2), H, null, 1); s(`M${x - 1.8},17.4h3.6l-1.8,4.6Z`, H, null, 1); l(`M${x - 1.5},16.9h3`, L.trim, 1.9); }
      s(B4, H, bstr);
    }
    if (b === 10) { // longue barbe tressée, bague d'or
      for (let i = 4; i >= 0; i--) s(E(2.6 + (i % 2 ? 1 : -1), 15.6 + i * 3, 4.3 - i * .45, 2.8), H, () => l(`M${-1.4},${14.4 + i * 3}q4,3 8,0`, HD, .7), 1); l('M.4,28.6H5', GOLD, 2.4); s('M1,29.6H4.6L3,34Z', H, null, 1);
      s('M-9.8,-1C-10.6,8 -8,13 -3,16Q2.6,19 8,15.6Q11.6,10 11.4,6Q11.8,3 10.8,-1C9.6,3 7.6,4.4 4.4,4.3C0,4.6 -5,5 -6.6,1Z', H, bstr);
    }
    if (b === 12) { // grande barbe rousse à deux grosses tresses baguées
      for (const [x, q] of [[-5.4, -1], [8.4, 1]]) { for (let i = 3; i >= 0; i--) s(E(x + q * i * .5 + (i % 2 ? .7 : -.7), 12.6 + i * 3.1, 3.7 - i * .35, 2.6), H, () => l(`M${x - 3},${11.6 + i * 3.1}q3,2.6 6,0`, HD, .7), 1); l(`M${x + q * 1.6 - 2.4},24.6h4.8`, GOLD, 2.2); s(`M${x + q * 1.6 - 1.8},25.6h3.6l-1.8,4Z`, H, null, 1); }
      s('M-10,-1.4C-11.6,8 -10,14 -4,16.4Q1.6,20.4 7,16.4Q12.4,13 11.8,6Q12,2 11,-1.4C9.8,3 7.6,4.4 4.4,4.3C0,4.6 -5,5 -6.6,1Z', H, () => { bstr(); l('M-7,4Q-6,11 0,16M9.6,4Q9.4,11 5,16', HL, .9); });
    }
    if (b === 9) s('M-9.8,-1q-2,3 -.4,5q-1.6,3 .8,5q-.4,3.4 3,4q1.4,3.4 4.6,2q2.6,2.2 5,-.2q3.4,.4 4,-2.8q3.4,-1 2.8,-4.4q2.4,-2 .8,-4.6q1,-2 0,-4C9.6,3 7.6,4.4 4.4,4.3C0,4.6 -5,5 -6.6,1Z', H, () => { for (const [x, y] of [[-7, 6], [-4, 10], [0, 12.4], [4, 10.4], [8, 8], [6, 13], [-2, 7.4]]) l(`M${x - 1.4},${y}a1.5,1.5 0 1,1 1.6,1.4`, HD, .7); });
    if (b === 6) s('M1.6,8.4Q4.4,7.4 7,8.4Q7.6,13.6 4.4,16.4Q1.2,13.6 1.6,8.4Z', H, bstr, 1);
    // yeux
    const mk = L.mask && !night, shut = ex === 'blink' || ex === 'sleep' || ex === 'drink', gay = ex === 'happy' || ex === 'laugh' || ex === 'foam', LN = mk ? PARCH : INK, px = ex === 'look' ? -1.5 : 0, wide = ex === 'oh' ? 1.12 : 1;
    if (mk) s('M-9.6,-3.8Q0,-5.6 10.8,-3.8Q11.2,2 7.4,3.7Q4.6,3 3.8,1.8Q2,4 -1.4,3.6Q-6,2.8 -9.6,-1Z', L.maskC || (L.kind === 'dame' ? '#241a26' : '#2b2230'), null, 1);
    if (mk && L.kind === 'dame') { l('M-9.2,-3.6Q0,-5.4 10.4,-3.6Q10.8,1.6 7.4,3.3Q4.6,2.6 3.8,1.4Q2,3.6 -1.4,3.2Q-6,2.4 -9.2,-1', GOLD, .9); s('M3.8,-5.8l1.3,1.7l-1.3,1.7l-1.3,-1.7Z', RED, null, .7); }
    for (const [x, y, k] of [[.3, .4, .84], [6.9, .4, .72]]) {
      const w = 2.3 * k;
      if (shut) { l(`M${x - w},${y + .2}Q${x},${y + 2.8} ${x + w},${y + .2}`, LN, 1.25); if (F) l(`M${x - w},${y + .6}l-1,1M${x + w},${y + .6}l.9,.9`, LN, .8); }
      else if (gay) l(`M${x - w},${y + 1.3}Q${x},${y - 2.8} ${x + w},${y + 1.3}`, LN, 1.45);
      else {
        const eye = new Path2D(E(x, y, w * wide, 1.6 * wide)); g.fillStyle = '#f6eee2'; g.fill(eye); g.save(); g.clip(eye);
        f(E(x + .4 + px * .7, y + .1, 1.4 * k, 1.45), L.eye); f(E(x + .45 + px * .7, y + .2, .85 * k, .95), '#170d0c'); f(E(x + .05 + px * .7, y - .45, .45), '#fff');
        f(`M${x - 4},${y - 5}H${x + 4}V${y - 1.3}Q${x},${y - 2} ${x - 4},${y - 1}Z`, 'rgba(70,24,50,.35)');
        if (cross) f(x < 3 ? `M${x - 4},${y - 5}H${x + 4}V${y + .2}L${x - 4},${y - 2.6}Z` : `M${x - 4},${y - 5}H${x + 4}V${y - 2.6}L${x - 4},${y + .2}Z`, mk ? '#2b2230' : dk(L.skin, .86));
        g.restore();
        if (cross) l(x < 3 ? `M${x - w},${y - 2.2}L${x + w},${y - .3}` : `M${x - w},${y - .3}L${x + w},${y - 2.2}`, INK, 1.2);
        else { l(`M${x - w - .1},${y - .4}Q${x},${y - 2.7 * (wide > 1 ? 1.2 : 1)} ${x + w + .1},${y - .4}`, INK, 1.15); l(`M${x - w * .6},${y + 2.1}Q${x},${y + 2.6} ${x + w * .7},${y + 2}`, skD, .45); }
        if (F) l(x < 3 ? `M${x - w + .1},${y - .8}l-1.5,-.8M${x - w + .7},${y - 1.6}l-1.1,-1` : `M${x + w - .1},${y - .8}l1.3,-.8`, INK, .8);
        if (L.old) l(`M${x - 1.8},${y + 3.9}Q${x},${y + 4.7} ${x + 1.8},${y + 3.9}`, skD, .6);
      }
      if (hat !== 'capuche') {
        const by = y - 4.1 - L.brow * .5 - (gay || ex === 'smile' ? .8 : ex === 'oh' || ex === 'sing' ? 1.5 : 0), a = cross ? (x < 3 ? 1.6 : -1.6) : (x < 3 ? -.35 : .25), yb = cross ? by + 1.9 : by;
        l(`M${x - 2.4 * k},${yb - a}Q${x},${yb - .9} ${x + 2.3 * k},${yb + a}`, dk(H, L.old ? .75 : .5), F ? 1.1 : 1.8);
      }
    }
    if (L.glasses) { for (const [x, w] of [[.1, 4], [7.4, 3.5]]) { f(E(x, .5, w, 4), 'rgba(190,235,235,.28)'); l(E(x, .5, w, 4), INK, 2); l(E(x, .5, w, 4), GOLD, .9); l(`M${x - 2.2},-1.4q1,-1.4 2.4,-1.4`, '#fff', .9); } l('M-3.9,0L-9.6,-1', INK, 1.1); }
    // nez : arête, ombre de l'aile, narine
    const ns = dk(L.skin, .9), red = L.kind === 'tavernier' || L.kind === 'nain';
    const NZ = ['M3.4,-2Q4.6,.8 6.3,2.9Q6.6,4.5 4.4,4.4', 'M3.6,-1.8Q4.4,.2 6.6,2Q8,4 5.6,4.6Q4.6,4.8 3.6,4.4', 'M3.4,-2.2L6.9,2.6Q7,4.2 4.6,4.2'][L.nose];
    f(NZ + 'Q3,2 3.4,-2Z', red ? '#d9866a' : ns); l(NZ, dk(L.skin, .6), .95); l('M4.4,-.6L5.6,2', 'rgba(255,244,222,.5)', .8); l('M3.8,4.3q.8,.6 1.6,.2', dk(L.skin, .5), .7);
    // bouche
    const open = (d, teeth, ton) => { const p = new Path2D(d); g.fillStyle = '#5e191f'; g.fill(p); g.save(); g.clip(p); if (ton) f(ton, '#d8705e'); if (teeth) f(teeth, '#fffaf0'); g.restore(); l(d, INK, .9); };
    if (ex === 'happy' || ex === 'foam') open('M1.2,6.6Q4.2,7.4 7.2,6.4Q6.8,9.2 4.2,9.3Q1.8,9.2 1.2,6.6Z', 'M0,5H9V7.4Q4,8.2 0,7.4Z', E(4.2, 9.4, 1.8, .9));
    else if (ex === 'laugh') open('M.4,6.3Q4,7.2 8,6Q8,10.8 4.3,10.9Q1,10.8 .4,6.3Z', 'M-1,5H9V7.5Q4,8.4 -1,7.5Z', E(4.4, 10.8, 2.4, 1.5));
    else if (ex === 'angry') { f(R(.6, 6.2, 6.8, 3.1, 1.1), '#fff'); l(R(.6, 6.2, 6.8, 3.1, 1.1) + 'M2.8,6.3v2.9M5.1,6.3v2.9M.7,7.8h6.6', INK, .75); }
    else if (ex === 'cross') l('M1,8.6Q4.2,5.9 7.4,8.2', INK, 1.3);
    else if (ex === 'chew') { f(E(-1.8, 6.4, 2.6, 2.2), 'rgba(226,92,70,.4)'); l('M2,7.4Q4.4,6.2 6.6,7.4Q4.4,9.2 2,7.4Z', INK, 1); }
    else if (ex === 'sleep' || ex === 'oh') open(E(4.4, 7.8, 1.4, 1.7));
    else if (ex === 'sing') open(E(4.2, 8, 2.4, 2.9), null, E(4.2, 10.2, 1.8, 1.4));
    else if (ex === 'talk') open('M1.6,6.8Q4.2,7.4 6.8,6.6Q6.4,9.3 4.2,9.3Q2,9.3 1.6,6.8Z', null, E(4.2, 9.3, 1.6, .9));
    else {
      const smile = ex === 'smile', col = b >= 3 && b !== 6 && b !== 7 && b !== 13 ? '#f0a890' : F ? '#a8322c' : INK;
      l(smile ? (F ? 'M1.4,6.8Q4.2,9 7,6.4' : 'M1,7Q4.4,9 7.8,6.4M7.6,5.8l.6,1') : F ? 'M1.6,6.8Q4.2,8.9 6.8,6.6' : L.kind === 'voleur' ? 'M1.4,7.6Q5,8.4 8,5.6' : 'M.8,6.6Q4,9.2 7.4,6.2', col, F ? 1.35 : 1.2);
      if (F && !smile) l('M3.2,9.1h2', skD, .7);
    }
    // moustaches
    if (b === 13) { l('M4.2,5.2Q.6,4 -1.6,6.2Q-4,8 -5.6,5.2M4.6,5.2Q8.2,4 10,6Q12.4,7.6 13.4,4.8', INK, 1.5); s('M2.8,9.2Q4.4,8.4 6,9.2Q6,12.4 4.4,14.4Q2.8,12.4 2.8,9.2Z', H, null, .8); }
    if (b === 2 || b === 12 || b === 7 || b === 5 || b === 4 || b === 8 || b === 9 || b === 10) s(b === 7 ? 'M4.4,4.6Q0,3.2 -2,7Q-4.4,7.6 -5,4.4Q-7.6,9.8 -1.6,9.8Q3,9.6 4.4,6.8Q6,9.4 9.6,9.2Q13.4,8.6 12,4.4Q11,7.2 9.6,6.6Q8,3.2 4.4,4.6Z' : 'M4.4,4.6Q.8,3.4 -2.2,7.8Q1.6,8.8 4.4,6.5Q7.2,8.6 10.6,7.2Q8.2,3.4 4.4,4.6Z', H, () => l('M4.4,5.4Q1,5 -1.6,7.4M4.6,5.4Q8,5 10,7', HL, .6), 1);
    if (b === 11) s('M4.4,4.2Q-1,2.6 -4,7Q-6.4,9.4 -9.4,8Q-8,13.4 -2,12.8Q3,12 4.4,8.4Q6.4,12 11,12.2Q16.4,12 16.4,7.4Q13.8,9 12,6.6Q9.4,2.8 4.4,4.2Z', H, () => l('M3.6,5.6Q-1,5.4 -4,9.6M3.8,7.4Q1,8 -2,11M5.2,5.6Q9.6,5.6 12,9.4M5,7.4Q8,8.4 11,11', HD, .7), 1.1);
    if (b === 6) l('M4,5.4Q1.6,5 -.4,6.6M4.8,5.4Q7,5 9,6.4', dk(H, .7), 1.6);
    if (ex === 'foam') { f(E(1.4, 5.8, 2, 1.4) + E(4.3, 5.4, 2.1, 1.5) + E(7.1, 5.7, 1.8, 1.4), INK); f(E(1.5, 5.7, 1.5, .95) + E(4.3, 5.3, 1.7, 1.1) + E(7, 5.6, 1.4, .95), '#fffaf0'); }
    // cheveux devant
    if (bald) { if (hat === 'aucun') { hr('M-10.4,4.4Q-15,0 -11.6,-6.6Q-8.6,-7.4 -7.4,-3.6Q-7.8,1 -7,4.4Z'); l('M-3.6,-8.8Q1,-10.8 4.4,-9.4', 'rgba(255,255,255,.7)', 1.5); l('M-3,-10.6q1,-3.4 4.4,-2.6M-1,-10.8q1.6,-2 4,-1', H, 1); } }
    else if (F && (hat === 'coiffe' || hat === 'fichu')) hr('M-7.4,4C-9,-7 -2,-9 3,-8.6Q8,-8.4 10.6,-4Q6,-6.6 2.6,-6.2Q-4,-5 -5.4,1Z', 1);
    else if (!COVER[hat]) {
      if (F) hr('M-9.4,5C-13.4,-9 -6,-13.4 1,-13.2C9,-13.2 12,-8 10.8,-1Q9.6,-5.4 4,-7.4Q-3,-6 -6.4,-1Q-7,3 -7.4,6Z');
      else if (L.style === 0) hr('M-10.4,2C-14.4,-9 -8,-14.4 0,-14C8,-15 12.6,-9 10.8,-3Q8.6,-7.4 5.4,-7Q2,-4.6 -2,-6.6Q-5.6,-6 -7,-2L-8,2.4Z');
      else if (L.style === 1) hr('M-10.4,3q-4,-3 -1.6,-6q-2.6,-4 1.4,-6q.4,-4.4 5,-4q3,-3 6.4,-.8q4.4,-1.6 6.4,2q4.6,1.6 3.6,5.6q1.6,2.6 -.6,4.2q-2.8,-3.6 -6.2,-3.4q-3,1.4 -5.6,-.4q-4.4,.4 -5.4,3.4q-.4,3.6 -3.4,5.4Z');
      else hr('M-10.8,4C-14.4,-9 -8,-14.6 0,-14.2C8,-14.8 12.6,-9 11,-2.4Q4,-6 -5.6,-4.6L-7.6,5Z');
    }
    HAT[hat](L);
  }
  const HB = [-24, -34, 48, 62];
  const head = (ctx, L, ex, night) => spr(ctx, 'h' + L.id + ex + (night ? 'n' : ''), HB, () => paintHead(L, ex, night));
  function headFull(c, L, ex, flap) {
    for (const q of trails(L)) { c.save(); c.translate(q[1], q[2]); c.rotate(flap * q[5]); spr(c, 'q' + q[0], q[3], q[4]); c.restore(); }
    head(c, L, ex);
  }

  /* ---------- Torse (origine : hanches) ---------- */
  const fleur = (x, y, k, col) => at(x, y, 0, k, () => f('M0,-5Q2.4,-2 .9,.6Q3.6,-2.4 4.4,.4Q4.4,2.4 1.6,1.8L2.2,4.6H-2.2L-1.6,1.8Q-4.4,2.4 -4.4,.4Q-3.6,-2.4 -.9,.6Q-2.4,-2 0,-5Z', col));
  const chain = (y, col) => { l(`M-6.6,-16.4Q1,${y * 2 + 16} 8,-16.4`, INK, 2.2); g.save(); g.setLineDash([1.1, 1.3]); l(`M-6.6,-16.4Q1,${y * 2 + 16} 8,-16.4`, col, 1.5); g.restore(); };
  // motifs d'étoffe et petits accessoires : varient d'un seed à l'autre
  function motif(L) {
    const T = L.top, D = dk(T, .72), H = dk(T, 1.32);
    if (L.mot === 1) l('M-9,-20V5M-5.4,-20V5M-1.8,-20V5M1.8,-20V5M5.4,-20V5M9,-20V5', D, 1.2);
    else if (L.mot === 2) { f('M-12,-15H12V-12.4H-12ZM-12,-9.4H12V-6.8H-12ZM-12,-3.8H12V-1.2H-12ZM-8,-20H-5.4V5H-8ZM-1,-20H1.6V5H-1ZM6,-20H8.6V5H6Z', 'rgba(50,16,40,.24)'); l('M-12,-13.7H12M-12,-8.1H12M-12,-2.5H12', 'rgba(255,240,200,.3)', .6); }
    else if (L.mot === 3) { let q = ''; for (let i = 0; i < 12; i++) q += E(-8 + i % 4 * 5.4 + (i >> 2) % 2 * 2.6, -14 + (i >> 2) * 5, .85); f(q, L.trim); }
    else if (L.mot === 4) { s('M-7.6,-7.6h5v4.6h-5Z', dk(L.trim, .85), () => l('M-5,-8v6', 'rgba(50,16,40,.3)', .7), .8); l('M-8.4,-7l1.4,.4M-8.4,-4.6l1.4,.2M-3.2,-7.4l1.2,.3M-3.2,-4.4l1.2,.3', PARCH, .6); }
    else if (L.mot === 5 && !L.apronBib) { for (const q of [1, -1]) f(q > 0 ? 'M-14,-20H-2.4Q-3.4,-8 -4.6,5H-14Z' : 'M14,-20H5Q5.4,-8 4.6,5H14Z', L.gil); l('M-2.4,-20Q-3.4,-8 -4.6,5M5,-20Q5.4,-8 4.6,5', L.trim, 1.1); f(E(-4.2, -11, .7) + E(-4.6, -7.6, .7) + E(-5, -4.4, .7), GOLD); }
    if (!L.mot) l(`M-9,-16L-6,-5M8,-16L6,-5`, H, .8);
    l('M-11,-13l22,5M-11,-8l22,5M-11,-18l22,5', 'rgba(255,246,212,.09)', 1.4); // trame
  }
  function parure(L) {
    if (L.acc === 1) { s('M-7,-16.4Q0,-20 7.6,-16.4L5,-13L7,-7.6L2.4,-11.6L-.6,-8.4L-1,-13Z', L.jewel, () => l('M-4,-17l8,3.4M-1,-18l7,3', 'rgba(255,240,200,.45)', .7), 1); }
    else if (L.acc === 2) { l('M-6.4,-16Q1,-7.4 7,-16', INK, 1.7); g.save(); g.setLineDash([.1, 1.9]); l('M-6.4,-16Q1,-7.4 7,-16', L.trim, 1.5); g.restore(); }
    else if (L.acc === 3) { l('M-8,-16L7.4,-2', INK, 3); l('M-8,-16L7.4,-2', '#7a4a28', 1.8); s('M4,-3.4h6.4v6.4q-3.2,1.6 -6.4,0Z', '#a8682e', () => l('M4,-.6h6.4', INK, .8), 1); }
  }
  // matière : laine grenue, lin croisé, mailles et reflets du métal
  const WOOL = { paysan: 1, pelerin: 1, moine: 1, valet: 1, voleur: 1, sorciere: 1, bucheron: 1, nain: 1, chasseresse: 1, aventurier: 1 };
  const LINEN = { serveur: 1, cuisinier: 1, tavernier: 1, passeur: 1, brasseur: 1, forgeronne: 1, alchimiste: 1 };
  function cloth(L) {
    if (WOOL[L.kind]) { let a = '', b = ''; for (let i = 0; i < 70; i++) { const x = -12 + (i * 7.31 % 24), y = -19 + (i * 3.77 % 23); if (i & 1) a += `M${x.toFixed(1)},${y.toFixed(1)}l.5,.8`; else b += `M${x.toFixed(1)},${y.toFixed(1)}l.7,-.3`; } l(a, 'rgba(40,14,20,.3)', .55); l(b, 'rgba(255,240,205,.3)', .5); }
    else if (LINEN[L.kind]) { let d = ''; for (let i = -12; i <= 12; i += 1.6) d += `M${i},-20L${i + 1.4},5`; for (let j = -19; j <= 4; j += 1.6) d += `M-13,${j}l26,.6`; l(d, 'rgba(60,35,20,.13)', .35); }
    else if (L.kind === 'chevalier' || L.kind === 'garde') { f('M-9.6,-20h3.4L-8.4,4h-2.4Z', 'rgba(255,255,255,.42)'); f('M9.4,-20h1.2L9.4,4h-1Z', 'rgba(255,255,255,.3)'); }
    else l('M-9,-20Q-6,-10 -8,4M8,-20Q6,-8 7.6,4', 'rgba(255,240,215,.16)', 2.2); // velours, soie
  }
  function paintTorso(L) {
    const [S, B, H] = L.b, T = L.top, D = dk(T, .6), HI = dk(T, 1.3), F = L.F;
    s('M-3.4,-14V-21H4V-14Z', dk(L.skin, .86));
    const body = `M${-S + 2.4},-17Q0,-19 ${S - 2.4},-17Q${S + 1},-15.6 ${B},-7Q${B + .6},-1 ${H},2.4Q0,4 ${-H},2.4Q${-B - .6},-1 ${-B},-7Q${-S - 1},-15.6 ${-S + 2.4},-17Z`;
    const seam = (a, b, col) => { l(`M${a},-20L${a + 1},4M${b},-20L${b - .6},4`, col, 1.3); };
    s(body, T, () => {
      l(`M${-B + 1},-3Q${-B + 3},-6 ${-B + 2.4},-10M${B - 1},-3Q${B - 3.4},-6 ${B - 2.6},-9M${-S + 2},-13.6Q${-S + 5},-12 ${-S + 6},-9.6M${S - 2},-13.6Q${S - 4.6},-12 ${S - 5},-10`, D, .9); // plis
      l(`M${-B + 2.6},-3.4Q${-B + 4.4},-6 ${-B + 3.8},-9`, HI, .8);
      if (L.mot != null) motif(L);
      cloth(L);
      if (L.patches) for (const [x, y, c] of [[-7, -7, '#8a5a34'], [5.4, -13, '#7a4a6a'], [3, 0, '#c9a060']]) { f(`M${x},${y}l4.6,-.8l.6,4.2l-4.6,.6Z`, c); g.save(); g.setLineDash([1, 1]); l(`M${x},${y}l4.6,-.8l.6,4.2l-4.6,.6Z`, '#f1e2bd', .6); g.restore(); }
      if (L.kind === 'v_errant') { f('M-13,-19H-4L-3,4H-13Z', '#b9c0c6'); l('M-12,-12H-4M-12,-7H-4', '#6b747c', .9); f(E(5, -10, 3.4), '#a86a3a'); l(E(5, -10, 3.4), INK, .8); f(E(4, -11, .6) + E(6.4, -9, .6), '#f1e2bd'); l('M-3,-14L9,-1', '#7a4a28', 2); }
      f(`M${-B - 1},-13Q${-B + 4.4},-7 ${-H + 1},3H${-H - 3}Z`, 'rgba(46,14,52,.2)'); // flanc dans l'ombre
      f(`M-1.6,-16Q1,-9 .2,-4.4Q2.6,-9 1.4,-16ZM${B - 3.4},-12Q${B - 6},-7 ${B - 5},-2Q${B - 3.4},-7 ${B - 2},-11Z`, 'rgba(46,14,52,.13)');
      l(`M2.2,-15Q3.6,-10 2.8,-6M${-B + 5},-1Q${-2},${-4} ${1},-3`, 'rgba(255,246,212,.22)', 1.1);
      switch (L.kind) {
        case 'nain': f('M-13,-9H13V-6.4H-13Z', '#4a3a30'); l('M-6,-19L-8,4M7,-19L8,4', INK, 3.6); l('M-6,-19L-8,4M7,-19L8,4', '#7a4a2a', 2.3); f(E(-7, -7.6, 1.2) + E(7.6, -7.6, 1.2), GOLD); break;
        case 'sorciere': l('M-3,-14L4.6,-11.6M4.6,-14L-2.6,-11.6M-2.4,-9.8L4,-7.4M4,-9.8L-2.2,-7.4', '#d99a2e', .9); f('M-9.6,-6l4,-.6l.6,4l-4,.4Z', '#6f8a4a'); l('M-9.6,-6l4,-.6l.6,4', PARCH, .6); break;
        case 'ambassadeur': for (const [x, y] of [[-6, -13], [7, -13], [-7, -7], [8, -7], [-6, -1], [7, -1]]) { f(`M${x},${y - 2.6}Q${x + 2.4},${y} ${x},${y + 2.6}Q${x - 2.4},${y} ${x},${y - 2.6}Z`, GOLD); f(E(x, y, .7), '#8c1f3f'); } f('M-2.6,-20H5L4,4H-1.6Z', '#f3e2b4'); seam(-2.8, 5, GOLD); f(E(1.2, -9.6, .9) + E(1.2, -6.4, .9), '#8c1f3f'); break;
        case 'bucheron': f('M-12,-13H12V-10H-12ZM-12,-6H12V-3H-12ZM-7,-20H-4V4H-7ZM1,-20H4V4H1ZM8,-20H10V4H8Z', 'rgba(50,14,20,.4)'); l('M-12,-11.5H12M-12,-4.5H12M-5.5,-20V4M2.5,-20V4', 'rgba(255,190,120,.35)', .6); l('M-5,-18L-6,3M6,-18L6.6,3', INK, 3.4); l('M-5,-18L-6,3M6,-18L6.6,3', '#7a5232', 2.2); f(E(-5.6, -5.4, 1.1) + E(6.4, -5.4, 1.1), GOLD); break;
        case 'soldat': l('M-10,-12.4L10,-12.4M-10,-7.4H11', D, .9); l('M-6,-18V4M-1.6,-18V4M3,-18V4M7.4,-18V4', D, .9); { let r = ''; for (const y of [-14.6, -9.8, -4.8]) for (const x of [-7.8, -3.8, .8, 5.2, 9]) r += E(x, y, .75); f(r, '#e6d3a0'); } break;
        case 'chevalier': f('M-13,-19H-5L-4,4H-13ZM13,-19H7L6.6,4H13Z', '#b9c0c6'); l('M-12,-12H-5M-12,-7.4H-4.6M8,-12H13M8,-7.4H13', '#6b747c', .9); seam(-5, 7, GOLD); if (L.pat === 0) fleur(1.2, -8.4, 1.15, GOLD); else if (L.pat === 1) { l('M1.2,-14.6V-3.6M-2.8,-10.6H5.2', GOLD, 2.4); } else { s('M1.4,-14.4l3.8,1.6v3.6q0,3.4 -3.8,5q-3.8,-1.6 -3.8,-5v-3.6Z', GOLD, () => f('M1.4,-16H6V-2H1.4Z', L.hatC), .9); } break;
        case 'garde': f('M-13,-19H-6V4H-13ZM13,-19H8.4V4H13Z', '#8f979d'); l('M-13,-14q1.4,1.4 2.8,0q1.4,1.4 2.8,0M-13,-10.6q1.4,1.4 2.8,0q1.4,1.4 2.8,0M-13,-7.2q1.4,1.4 2.8,0q1.4,1.4 2.8,0M-13,-3.8q1.4,1.4 2.8,0q1.4,1.4 2.8,0M8.6,-13q1.4,1.4 2.8,0M8.6,-9.4q1.4,1.4 2.8,0', '#5d666e', .7); seam(-6, 8, GOLD); s('M-3.4,-13.4l2.3,2.4l2.3,-3.8l2.3,3.8l2.3,-2.4l-.8,7.2h-7.6Z', GOLD, null, .9); f(E(1.2, -8, .9), RED); break;
        case 'barde': f('M1,-20H14V6H1Z', '#e8b23a'); for (const [x, y, c2] of [[-6, -10, '#c2452f'], [-1.8, -14, '#e8b23a'], [-1.8, -6, '#e8b23a'], [4.4, -9, '#2f7f56'], [8.4, -13, '#c2452f'], [8.4, -5, '#c2452f']]) f(`M${x - 2},${y}l2,-3l2,3l-2,3Z`, c2); l('M1,-20V4', D, .8); break;
        case 'noble': for (const [x, y] of [[-6, -12], [-5.4, -5], [8, -11], [7, -4.4]]) fleur(x, y, .42, GOLD); f('M-3,-20H5.6L4,4H-1Z', '#f3e6c6'); seam(-3, 5.4, INK); seam(-2.7, 5.1, GOLD); l('M-1.4,-13.4l5,2.6m0,-2.6l-5,2.6M-1,-8.6l4.4,2.4m0,-2.4l-4.4,2.4', L.jewel, .9); break;
        case 'marchand': f('M-2.4,-20H5L4.6,4H-1.2Z', '#f0dcae'); seam(-2.4, 5, D); seam(-3.3, 5.9, GOLD); f(E(1.4, -9.4, .95) + E(1.4, -6, .95), '#7a4a1e'); break;
        case 'tavernier': f('M-3,-20H5V4H-2Z', '#f0e4c8'); seam(-3, 5, D); l('M-2.4,-13.6L4.4,-11M4.4,-13.6L-2.2,-11M-2,-9L4.4,-6.6M4.4,-9L-1.8,-6.6', '#7a4a2a', .9); break;
        case 'moine': l('M-5,-14Q1,-9 6,-14M-4,-9.6Q-3,-4 -5,1M5.4,-9Q4,-5 5.4,0', D, 1); break;
        case 'valet': f('M-7.4,-9h5.4v5.4h-5.4Z', dk(T, 1.25)); g.save(); g.setLineDash([1.2, 1]); l('M-7.4,-9h5.4v5.4h-5.4Z', PARCH, .8); g.restore(); f(E(2, -11.6, .8) + E(2, -8, .8), PARCH); break;
        case 'roi': for (const [x, y] of [[-6.6, -9], [-5.4, -3.4], [8, -8], [7.4, -3]]) fleur(x, y, .42, GOLD); f('M-2,-20H5L5,4H-1.6Z', '#f3e6c6'); seam(-2.2, 5.2, GOLD); f(E(1.6, -5.4, .9) + E(1.6, -1.8, .9), GOLD); break;
        case 'cuisinier': f('M-3.4,-20H6.4V4H-3Z', 'rgba(255,255,255,.55)'); l('M6.6,-20V4', '#c9b890', .9); f(E(-1.4, -11, .95) + E(-1.4, -6.8, .95) + E(4.4, -11, .95) + E(4.4, -6.8, .95), '#a8463a'); break;
        case 'paysan': if (F) { f('M-3,-20H5V-5L1,-3L-2.6,-5Z', '#f3e6c6'); l('M-3,-14L4.8,-11M4.8,-14L-2.8,-11M-2.8,-10L4.6,-7M4.6,-10L-2.6,-7', '#6b3c1c', .9); seam(-3.2, 5.2, D); } else { l('M1.6,-17V-9.6', D, 1.8); l('M-.4,-15h4M-.4,-12.4h4M-.4,-9.8h4', PARCH, .9); } break;
        case 'serveur': l('M-8,-13.4Q-4.6,-12 -4.4,-6M8,-13.4Q6,-12 6,-6', L.trim, 1.1); break;
        case 'pelerin': l('M-9,-15L7.4,1', INK, 3.4); l('M-9,-15L7.4,1', '#7a5232', 2.1); break;
        case 'tante': f('M-3.4,-20H5.4L4.4,4H-2.4Z', '#fdf8ec'); seam(-3.6, 5.2, GOLD); l('M-2.4,-13L4.2,-10.6M4.2,-13L-2.2,-10.6M-2,-8.8L4,-6.4M4,-8.8L-1.8,-6.4', RED, .9); break;
        case 'conteur': for (const [x, y, k] of [[-6, -9, 1], [-3, -3, .7], [6.6, -8, .8], [5, -2, 1], [.6, -12, .6]]) star4(x, y, 2.4 * k, '#ffd867'); l('M1,-17V4', GOLD, 1.2); break;
        case 'chasseresse': l('M-3.4,-16V4M4.6,-16V4', D, 1); l('M-3,-13.4L4.4,-11M4.4,-13.4L-2.8,-11M-2.8,-9L4.2,-6.6M4.2,-9L-2.6,-6.6', PARCH, .8); l('M-10,-15L8,-1', INK, 3.2); l('M-10,-15L8,-1', '#4a2f1e', 2); break;
        case 'passeur': f('M-13,-15.6H13V-13H-13ZM-13,-10.8H13V-8.2H-13ZM-13,-6H13V-3.4H-13Z', '#2f5a78'); break;
        case 'dame': f('M-3.4,-20H5.8L3.4,4H-.4Z', '#241a26'); seam(-3.2, 5.6, GOLD); f(E(1.4, -12, .9) + E(1.4, -8.6, .9) + E(1.4, -5.2, .9), GOLD); l('M-8,-15Q-6,-8 -6.6,0M8.6,-15Q7,-8 7.4,0', '#241a26', 1.2); break;
        case 'aventurier': if (L.pat === 0) { f('M-13,-11H13V-6H-13Z', dk(T, .72)); l('M-13,-11H13M-13,-6H13', L.trim, .9); } else if (L.pat === 1) { f('M-3,-20H5V4H-2Z', dk(T, 1.35)); seam(-3, 5, L.trim); } else for (const [x, y] of [[-5, -12], [5, -12], [-5, -6], [5, -6], [0, -9]]) f(E(x, y, 1), STEEL); l('M-9,-15L8,-2', INK, 3.4); l('M-9,-15L8,-2', '#7a5232', 2.1); s(R(-1.6, -10.4, 3.6, 3.4, .8), GOLD, null, .8); break;
        case 'forgeronne': l('M-7,-15Q-4,-12 -4,-8M7,-15Q5,-12 5,-8', D, .9); break;
        case 'voleur': l('M-9,-14L8,-2', INK, 3.2); l('M-9,-14L8,-2', '#6b4a30', 2); f(E(2.4, -6, 1.1), STEEL); break;
      }
    });
    if (L.apron && (L.apronBib || L.kind !== 'tavernier')) {
      s(`M-4.4,-14.6H6L${H - .6},3H${-H + 2.4}L-5,-6Z`, L.apron, () => { l('M-3.4,-13.2H5.2', L.apronBib ? '#d99a5a' : L.trim, .9); l('M-2.4,-6Q-3,-2 -4,2M4.6,-6Q4.6,-2 5.4,2', dk(L.apron, .72), .8); if (L.apronBib) { g.save(); g.setLineDash([1, 1]); l(`M-3.4,-12L-4,-6.4L${-H + 3.6},1.8M5,-12L5.8,-6L${H - 2},1.8`, 'rgba(255,222,170,.65)', .5); g.restore(); l('M-2,-9q2,1.4 4.4,.2M.4,-3q1.8,1 3.6,0', 'rgba(40,14,10,.4)', .6); f('M-3,-12h2L-3.6,0h-1Z', 'rgba(255,225,180,.22)'); } }, 1); l('M-4.2,-14.4L-5.4,-18M5.8,-14.4L5.4,-18', INK, 2.4); l('M-4.2,-14.4L-5.4,-18M5.8,-14.4L5.4,-18', dk(L.apron, .84), 1.2);
    }
    if (L.kind === 'forgeronne') { s('M-3,-9H4.6V-4.6Q.8,-3 -3,-4.6Z', dk(L.apron, .8), null, .9); l('M-1,-10.6V-7M2.4,-11V-7', STEEL, 1.6); f(E(-3.4, -.4, 1.2, .8) + E(5, -12, .9), 'rgba(30,16,18,.5)'); }
    if (L.kind === 'alchimiste') f(E(-1.6, -9, 1.7, 1.3) + E(-.2, -7.6, .7), '#6fae5a') , f(E(4, -5, 1.6, 1.2), '#b35a9a'), f(E(-2.6, -2, 1.4, 1), '#d99a2e'), f(E(3.4, -11.6, .9), '#4f83b8');
    if (L.kind === 'brasseur') { s('M-3,-8.4H4.6V-4.2Q.8,-2.8 -3,-4.2Z', dk(L.apron, .84), null, .9); l('M3,-9.8V-6', '#a9cf5a', 1.8); }
    // ceinture
    if (L.belt) {
      const y = L.b[1] > 11 ? -1.4 : -2.6, d = `M${-B + 1.1},${y - .5}Q0,${y + 2} ${B - 1.1},${y - .5}`; l(d, INK, 4); l(d, L.belt, 2.4); l(`M${-B + 1},${y - 1.2}Q0,${y + 1.4} ${B - 1.4},${y - 1.2}`, 'rgba(255,246,212,.45)', .7);
      if (L.kind === 'moine') { tb(`M4,${y + 1}Q5,2 4.4,6M5.8,${y + 1}Q7,1 6.8,4`, L.belt, 2.8, 1.4); f(E(4.4, 3, 1) + E(6.8, 2, 1), dk(L.belt, .8)); }
      else if (L.kind === 'roi' || L.kind === 'noble') { s(E(2, y + .8, 2.5, 2.1), GOLD, null, .9); f(E(2, y + .8, 1.1, .9), L.jewel); f(E(-3.4, y + .5, .8) + E(-6.4, y + .1, .8) + E(6.4, y + .3, .8), '#fff0b8'); }
      else if (!L.apron && L.kind !== 'paysan' && L.kind !== 'valet') { s(R(.6, y - 1.5, 4.8, 4.6, 1), GOLD, null, .9); f(R(1.9, y - .3, 2.2, 2.2, .4), L.belt); l(`M3,${y + .8}h2`, INK, .8); }
      else if (!L.apron) o(`M3,${y + 1}q1.6,2 .6,4.6M3,${y + 1}q-1.6,1.6 -2,4`, L.belt, 1.1);
    }
    if (L.kind === 'tante') { l('M6,-1.4v2', INK, 1.6); l(E(6, 2.8, 2.6), INK, 2.6); l(E(6, 2.8, 2.6), GOLD, 1.3); for (const [x, a] of [[4, .35], [6, 0], [8, -.35]]) at(x, 4.8, a, 1, () => { l('M0,0V5.4M0,5.2h1.8M0,3.4h1.5', INK, 2.3); l('M0,0V5.4M0,5.2h1.8M0,3.4h1.5', GOLD, 1); }); }
    if (L.kind === 'alchimiste') for (const [x, col] of [[-7, '#5fae6a'], [-3.6, '#d8432b'], [6.4, '#4f9ad0']]) { s(`M${x - .8},-3v2.4l-1.2,3.2q0,1.6 2,1.6q2,0 2,-1.6l-1.2,-3.2v-2.4Z`, '#dcecea', () => f(`M${x - 3},1H${x + 3}V6H${x - 3}Z`, col), .8); f(`M${x - 1},-3.8h2v1.3h-2Z`, '#a8743c'); }
    if (L.kind === 'aventurier') { s('M-9.4,-.6h5.6v5.6q-2.8,1.6 -5.6,0Z', '#8a5a34', () => l('M-9.4,1.6h5.6', INK, .8), 1); if (L.pat !== 1) { s(R(5, -1, 3.6, 5.4, 1), '#dcecea', () => f('M4,1.4H10V6H4Z', RED), .8); } }
    if (L.bag) { s('M-9.4,.6Q-11,6.6 -6.6,7.4Q-2,7 -3.4,.6Z', '#a8682e', null, 1); l('M-9,.9h5.6', GOLD, 1.5); f(E(-6.4, 4.4, 1.2), GOLD); }
    if (L.kind === 'pelerin') s(R(3, -1.6, 7, 6.4, 1.6), '#8a5a34', () => l('M3,.8Q6.4,3.4 10,.8', INK, .8), 1);
    if (L.kind === 'tavernier') tb('M-6.6,1.2a1.5,1.5 0 1,0 .1,0M-6.4,4.2V7.6h1.4', GOLD, 2.6, 1);
    if (L.kind === 'nain') { s('M-9.8,-.4q-1.4,6 1.6,6.8q4,.4 3.8,-6.6Z', '#5a4a3a', null, 1); f('M-8.6,3l1.8,-1.8l1.8,1.6l-1.6,1.8Z', '#7fd8e8'); }
    if (L.kind === 'sorciere') { for (const [x, col] of [[-7.6, '#5f8a4a'], [6.8, '#8a6a9a']]) { l(`M${x},-1.4L${x - 1.8},5M${x},-1.4V5.6M${x},-1.4L${x + 1.8},5`, INK, 2.4); l(`M${x},-1.4L${x - 1.8},5M${x},-1.4V5.6M${x},-1.4L${x + 1.8},5`, col, 1.4); f(E(x, -1, 1.1), '#d99a2e'); } }
    // cols
    if (L.acc) parure(L);
    if (L.kind === 'sorciere') { s('M-10,-12.6Q-6,-20 0,-18.6Q7,-20 10.4,-12.6Q4,-8.4 1,-9.4Q-4,-7.6 -10,-12.6Z', '#5f7a4a', () => l('M-7,-14Q-3,-10.4 0,-10.6M8,-14Q5,-10.6 2.4,-10.6', '#3a4f30', .9)); s(E(1, -10.8, 2), '#6fd08a', () => f(E(.4, -11.4, .7), '#e8ffe8'), .9); }
    if (L.kind === 'ambassadeur') { s('M-10,-13.4Q-6,-20 0,-18.6Q7,-20 10.4,-13.4Q6,-10.6 1.4,-11.4Q-5,-10 -10,-13.4Z', '#8c1f3f', () => l('M-9,-13.8Q-4,-10.8 1.4,-12Q6,-11.4 9.6,-13.8', GOLD, 1.1)); chain(-8.6, GOLD); s(E(1.2, -8.2, 2.5), GOLD, () => f(E(1.2, -8.2, 1.3), '#3a86c8'), .9); }
    if (L.kind === 'marchand') { chain(-10, GOLD); s(E(1.2, -9, 2), GOLD, () => f(E(1.2, -9, .9), L.jewel), .9); s('M-9.4,-15Q-6,-20 0,-18.6Q7,-20 9.8,-15Q8,-11.4 3,-12.6Q-4,-10.4 -9.4,-15Z', '#7d5a40', () => l('M-7,-16.4l1,2.4M-4,-15.6l.6,2.6M-1,-16v2.8M2,-16l.2,2.6M4.8,-16l-.6,2.4M7.4,-16l-.8,2.2', '#4f3524', .9)); }
    else if (L.ermine) { s('M-11,-13Q-7,-20.4 0,-18.8Q8,-20.4 11.4,-13Q7,-8.6 1.6,-9.6Q-6,-8 -11,-13Z', '#fdf8ec', () => l('M-7.4,-14.4l-.4,2.4M-3.6,-13l-.2,2.4M.2,-13.6v2.2M3.6,-12.8v2M7.8,-14.6l.4,2.2', '#2a1a16', 1.4)); chain(-7.6, GOLD); s(E(1, -7.4, 2.4), GOLD, () => f(E(1, -7.4, 1.2), RED), 1); }
    else if (L.kind === 'pelerin') s('M-10,-11Q-7,-20 0,-18.8Q7,-20 10.4,-11Q0,-6 -10,-11Z', L.cape, () => { l('M-5,-16Q-6,-12 -6.4,-9M7,-16Q7.4,-12 7,-9', dk(L.cape, .65), .9); at(3.6, -11, 0, 1, () => { s('M0,2.4C-3.4,1 -3,-2.6 0,-3C3,-2.6 3.4,1 0,2.4Z', '#fbeed2', null, .8); l('M0,2V-2M-.6,1.8L-1.6,-1.4M.6,1.8L1.6,-1.4', '#c99a62', .5); }); });
    else if (L.kind === 'moine') { s('M-9,-14Q-5,-20 0,-18.6Q7,-20 9.6,-14Q2,-9.6 -9,-14Z', dk(T, 1.14), () => l('M-6,-15Q1,-11.4 7,-15', D, .9)); l('M-3,-12.4Q1,-7 5,-12.4', '#3f2a1e', .9); o('M1,-9.2V-4.4M-.8,-7.6H2.8', '#d9a86a', 1.1); }
    else if (L.fourrure) { s('M-12,-11q-1,-3 2,-4q0,-3 4,-3q1,-2.6 4,-2q2,-1.6 4,.2q3,-1 4,1.6q4,0 3.6,3.4q2.6,1.6 .6,4q-3,1.6 -5,0q-2,2.6 -5,1q-2.6,2 -5,0q-3,1.8 -4.6,-.6q-3,.6 -2.6,-.6Z', L.fourrure, () => l('M-8,-13l-1,2.4M-4,-12l-.4,2.6M0,-12.4v2.8M4,-12l.4,2.6M8,-13l1,2.4', dk(L.fourrure, .68), .9)); if (L.kind === 'v_traque') { l('M-5,-10Q1,-4 7,-10', '#3f2a1e', .9); for (const [x, y] of [[-3, -7.8], [1, -6.6], [5, -7.8]]) s(`M${x - 1.3},${y}h2.6l-1.3,4.6Z`, '#f3ead2', null, .7); } else { f(E(-7, -5, .7) + E(6, -3, .8) + E(1, -7, .6) + E(-4, 0, .6) + E(8, -7, .5), '#f4fbff'); s(E(1, -8, 2), '#c9ced2', () => f(E(1, -8, .9), '#3a86c8'), .9); } }
    else if (L.kind === 'v_exil') { chain(-8, '#b9903a'); s(E(1.2, -8, 2.2), '#8a8a92', () => l('M-.4,-9.4L2.8,-6.6M2.4,-9.6L1,-6', '#4a4a55', .7), .9); }
    else if (L.kind === 'v_mage') { s('M-10,-13Q-6,-20 0,-18.6Q7,-20 10.4,-13Q4,-9 1,-10Q-4,-8 -10,-13Z', L.cape, () => l('M-7,-15l2,3M7,-15l-2,3', dk(L.cape, .6), .9)); f(E(-8, -12.6, 2.2, 1.4) + E(-6, -14.4, 1.6, 1.2), '#7fa045'); s(E(7.4, -3, 2.4, 2), '#c2553a', () => f(E(6.8, -3.6, .5) + E(8.2, -2.8, .5), '#fff0d0'), .8); l('M7.4,-1.4v3', '#efe6d2', 1.6); }
    else if (L.kind === 'voleur') { s('M-9.4,-13Q-6,-20 0,-18.6Q7,-20 9.6,-13Q0,-8 -9.4,-13Z', L.hatC, () => l('M-6,-15Q-4,-11.6 -1,-10.4M7,-15Q6,-12 4,-11', dk(L.hatC, .6), .9)); s(E(1, -12.4, 1.8), STEEL, null, .9); }
    else if (L.kind === 'soldat' || L.kind === 'garde' || L.kind === 'chevalier') s('M-9,-14.6Q-5,-20 0,-18.6Q6,-20 9.4,-14.6Q1,-10.4 -9,-14.6Z', '#98a1a9', () => l('M-8,-16q1.4,1.6 2.8,0q1.4,1.6 2.8,0q1.4,1.6 2.8,0q1.4,1.6 2.8,0q1.4,1.6 2.8,0M-6.6,-14q1.4,1.6 2.8,0q1.4,1.6 2.8,0q1.4,1.6 2.8,0q1.4,1.6 2.8,0', '#5d666e', .75));
    else if (L.kind === 'noble') { chain(-9, GOLD); s(E(1.2, -8.8, 2), GOLD, () => f(E(1.2, -8.8, 1), L.jewel), .9); s('M-7,-16Q-9.6,-19.6 -4,-19.6L1,-17L6,-19.6Q11,-19.4 8,-15.6Q1,-12 -7,-16Z', '#fdf8ec', () => l('M-5,-18.4Q-4.4,-16.6 -5,-15M-2,-17.6v3M4,-17.6v3M7,-18.4Q6.6,-16.6 7,-15', '#c9bca4', .8)); }
    else if (L.kind === 'tante') { s('M-11,-12.4Q-7,-20 0,-18.6Q8,-20 11,-12.4L6,-8.8L2.4,-4.6L-1.6,-9.4Z', '#c2452f', () => { l('M-7.6,-15Q-3,-9 2.2,-6M9,-14Q6,-9.6 2.6,-6.6', 'rgba(60,10,20,.45)', .9); f(E(-6, -13, .7) + E(-2.4, -11, .7) + E(6, -12.6, .7) + E(2, -9, .7), '#ffe3a0'); }); s(E(1.8, -9.8, 1.9), GOLD, () => f(E(1.8, -9.8, .9), '#3a86c8'), .9); }
    else if (L.kind === 'conteur') { s('M-12,-9.6Q-8,-20.4 0,-18.8Q8,-20.4 12,-9.6Q6,-6.4 1.6,-9.4Q-5,-5.6 -12,-9.6Z', '#22315c', () => { for (const [x, y] of [[-7, -11], [-3, -14], [7.4, -11], [4.6, -14.4]]) star4(x, y, 1.9, '#ffd867'); }); l('M-11.4,-9.8Q-5,-6.4 1.6,-9.8Q6,-7 11.4,-9.8', GOLD, 1); s(E(1.4, -11, 1.9), '#c9d8ee', null, .9); }
    else if (L.kind === 'chasseresse' || L.kind === 'aventurier') { const k = L.kind === 'aventurier' ? L.cape : L.hatC; s('M-9.6,-13Q-6,-20 0,-18.6Q7,-20 10,-13Q1,-8.6 -9.6,-13Z', k, () => l('M-6,-15.6Q-4,-12 -1,-11M7,-15.6Q6,-12.6 4,-11.6', dk(k, .6), .9)); s(E(2, -11.4, 1.8), L.kind === 'aventurier' ? STEEL : GOLD, null, .9); }
    else if (L.kind === 'passeur') s('M-6,-17Q0,-20 7.4,-17L5,-13.4L7.6,-8.6L2.6,-12L-.6,-8.6L-1,-13.4Z', '#c2452f', () => f(E(-2.6, -16, .5) + E(1, -16.4, .5) + E(4.6, -15.8, .5), '#ffe9c0'));
    else if (L.kind === 'dame') { s('M-8,-14.6Q-12,-21.4 -5,-20.6L1,-16.4L7,-20.6Q13,-21.4 9.4,-14.4Q1,-11 -8,-14.6Z', '#241a26', () => l('M-8,-19Q-6,-16.6 -6,-14M9,-19Q7.4,-16.6 7.4,-14', '#d8432b', .9)); s(E(1.2, -13.6, 1.7), '#d8432b', null, .9); }
    else if (L.collar) { s('M-8,-15L-5,-19H5.6L9,-15L6,-11.4L3.6,-14L.8,-10.6L-2,-14L-5,-11.4Z', L.collar); s(E(-5, -10.6, 1.1) + E(.8, -9.8, 1.1) + E(6, -10.6, 1.1), '#fff0b8', null, .7); }
    else if (L.scarf) { s('M-6,-16.6Q0,-20 7,-16.6L4,-13.6L6,-8.8L1.6,-12.2L-1.4,-9L-.6,-13.8Z', L.scarf, () => f(E(-3, -16, .5) + E(1, -16.4, .5) + E(4.4, -15.8, .5) + E(4, -11.4, .5) + E(-.4, -11.6, .5), '#ffe9c0')); }
    else if (L.kind === 'paysan' || L.kind === 'serveur') s('M-5.8,-17.4Q0,-19.6 6.8,-17.4L4.6,-13.4L1,-15L-2.8,-13.4Z', L.kind === 'paysan' ? L.hatC : '#fbf4e4', null, 1);
    if (L.kind === 'serveur' && F) { l('M-4,-16Q1,-11.4 5.6,-16', L.jewel, .9); f(E(1, -13, 1), GOLD); }
    if (L.kind === 'tavernier') s('M-9,-16.6Q-5.4,-18.8 -3.8,-16.8L-4.4,-6.6H-9.6Z', '#fbf4e4', () => l('M-10,-10.4h7M-10,-8.6h7', RED, .9), 1);
    if (L.kind === 'chevalier' || L.kind === 'garde') s(`M${-S - 1.6},-12.6Q${-S - 1},-18.6 ${-S + 4},-17.8Q${-S + 6},-15 ${-S + 4.6},-12Q${-S + 1},-10.6 ${-S - 1.6},-12.6Z`, '#c3cad0', () => l(`M${-S - 1},-14Q${-S + 2},-12.8 ${-S + 5},-14.2`, '#6b747c', .8), 1);
    if (L.puff) s(E(-S + .4, -14, 4.2, 4.2), dk(T, 1.15), () => l(`M${-S - 1.6},-18Q${-S - 2.6},-14 ${-S - 1.4},-10M${-S + .6},-18.4v8.6M${-S + 2.8},-18Q${-S + 3.8},-14 ${-S + 2.6},-10`, GOLD, 1));
    f(`M-5.4,-20.4H8.4Q9.6,-15.6 1.6,-14.4Q-6.4,-15.6 -5.4,-20.4Z`, 'rgba(46,14,52,.3)'); // ombre du menton
  }
  const TB = [-16, -24, 32, 34];
  const torso = (ctx, L) => spr(ctx, 't' + L.id, TB, () => paintTorso(L));

  /* ---------- Accessoires (origine : point de prise) ---------- */
  const PROP = {
    chope: [[-9, -9, 18, 18], () => { l('M4,-3q5,-.6 4.4,3q-.4,3 -4.4,2.6', INK, 3.4); l('M4,-3q5,-.6 4.4,3q-.4,3 -4.4,2.6', '#c9ced2', 1.3); s('M-4.4,-5H4.4L5,5.4H-5Z', '#b98a4e', () => { l('M-2,-5V5M1.4,-5V5', '#7a4f24', .7); f('M-6,-2.4H6V-.8H-6ZM-6,2.4H6V4H-6Z', '#a9b2b8'); l('M-6,-.7H6M-6,4.1H6', '#5d666e', .5); }); s('M-5.2,-4q-1.6,-3 1.2,-3.6q1.4,-1.8 3.4,-.6q2,-1.4 3.6,.4q3,.4 2,3.4q-1.4,1.4 -2.6,.2q-1,2.4 -2.4,.4q-2.8,1.4 -5.2,-.2Z', '#fff8e6', null, 1); f(E(-2.4, -6, .7) + E(1.4, -6.4, .8) + E(3.4, -4.8, .5), '#fff'); s('M-3.6,-3.4q-.4,3.4 .8,3.4q1,-.2 .7,-3.2Z', '#fff8e6', null, .7); }],
    plat: [[-11, -10, 22, 14], () => { s('M-4,-4C-4,-10 6,-10 6,-3Z', '#a85a2a', () => l('M-1,-7l1.6,3M2.4,-7.6l1.6,3', '#e8a860', 1)); s(E(-4.4, -3.4, 2.6, 2), '#7fa045', null, 1); s('M-9,-3H9Q7,2.4 0,2.4Q-7,2.4 -9,-3Z', '#d8c4a0'); }],
    ecuelle: [[-9, -9, 18, 14], () => { s('M-5,-3Q-3,-7.6 0,-5.8Q3,-8 5,-3Z', '#b5652e', null, 1); s('M-7,-3.4H7Q6.4,3 2.6,3H-2.6Q-6.4,3 -7,-3.4Z', '#a8703c'); }],
    cuillere: [[-3, -10, 6, 16], () => { o('M0,4V-3', '#c9a06a', 1.4); s(E(0, -5.4, 2.1, 2.8), '#c9a06a', null, 1.1); }],
    plateau: [[-15, -4, 30, 9], () => s('M-13,-2H13Q13,2.6 9,2.6H-9Q-13,2.6 -13,-2Z', '#a86c3a', () => l('M-13,.2H13', '#e0a868', .9))],
    balai: [[-9, -30, 18, 58], () => { o('M0,-14V10', '#b98350', 2); s('M-2.6,9H2.6Q7,17 7.4,25Q0,28 -7.4,25Q-7,17 -2.6,9Z', '#e0b758', () => l('M-3,13L-5,26M0,13V26M3,13L5,26', '#a87a2c', 1)); l('M-3.4,12.4H3.4', RED, 2); }],
    luth: [[-14, -10, 42, 20], () => { o('M7,0H21', '#7a4a28', 2.6); s('M20,-2.6L26,-5V3.6L20,2.4Z', '#5a3219'); s('M9,0Q7,-3.4 1,-7.4C-6,-10 -12,-6 -12,0C-12,6 -6,10 1,7.4Q7,3.4 9,0Z', '#d98f3e'); f(E(-1, 0, 2.7), '#5a2c18'); l('M-8,-2.4V2.4', INK, 1.6); l('M-8,-1.2H22M-8,1.2H22', '#fff0c8', .6); }],
    pic: [[-13, -24, 26, 46], () => { o('M0,18V-15', '#a9713f', 2.4); s('M-12,-9Q-8,-18 0,-19Q8,-18 12,-9Q6,-14 0,-14Q-6,-14 -12,-9Z', '#aab4bb', () => l('M-9,-13Q-4,-17.6 3,-17', '#fff', .9)); s(R(-2.6, -20, 5.2, 7, 1), '#7d868e', null, 1); }],
    bouquet: [[-8, -18, 16, 28], () => { for (const [a, col] of [[-.5, '#5f8a4a'], [-.2, '#8a6a9a'], [.15, '#6f9440'], [.45, '#d99a2e']]) at(0, 0, a, 1, () => { l('M0,4V-12', INK, 1.9); l('M0,4V-12', '#5f7a3a', 1); for (let i = 0; i < 4; i++) f(E(i % 2 ? 1.4 : -1.4, -7 - i * 2, 1.5, 1.1), col); }); l('M-2.4,1.6H2.4', RED, 2); }],
    missive: [[-7, -14, 14, 28], () => { s('M-3,-11H3V9H-3Z', '#f3e6c4', () => l('M-1.4,-8V6M1,-8V6', '#c9b088', .7)); s(R(-4, -13, 8, 3, 1.2), '#e6d3a0', null, .9); s(R(-4, 8, 8, 3, 1.2), '#e6d3a0', null, .9); l('M-3,-1H3', RED, 1.6); s(E(0, -1, 2.3), '#c42d22', null, .8); f(E(-.6, -1.6, .6), '#ff9a86'); }],
    hache: [[-9, -22, 20, 42], () => { o('M0,17V-17', '#a9713f', 2.2); s('M-1.6,-17H3Q9,-21 9.4,-13Q9,-5 3,-9H-1.6Z', '#c3cad0'); }],
    epee: [[-6, -8, 12, 34], () => { s('M-2,0H2V18L0,22L-2,18Z', '#7a4a2a', () => l('M-3,15H3M-3,2H3', GOLD, 1.4)); o('M-4,-.6H4', GOLD, 1.6); o('M0,-2V-5', '#5a3219', 1.6); s(E(0, -6, 1.6), GOLD, null, 1); }],
    bourdon: [[-6, -34, 14, 62], () => { o('M0,24V-26', '#9a6a3c', 2.1); s(E(0, -28, 2.6), '#b98350', null, 1.2); s('M1,-20q5,1 4.4,6q-2.6,3.4 -5,.4Z', '#c98a3e', null, 1.1); }],
    hallebarde: [[-9, -42, 22, 70], () => { o('M0,24V-28', '#8a5a34', 2.1); s('M-1.4,-27L0,-40L1.6,-27Z', '#d5dade'); s('M1,-29Q8,-33 10,-27Q9.6,-20 1,-21.4Z', '#c3cad0'); s('M-1,-28L-7,-25L-1,-22Z', '#c3cad0'); s('M-1,-20q-4,4 -2,8l3,-2Z', RED, null, 1); }],
    sceptre: [[-5, -22, 10, 34], () => { o('M0,9V-12', GOLD, 1.8); s(E(0, -15, 3.2), '#d8432b', null, 1.2); o('M0,-18V-20.4', GOLD, 1); }],
    pagaie: [[-6, -24, 12, 48], () => { o('M0,-22V8', '#b98350', 2); s('M-3.6,7H3.6V20Q0,23 -3.6,20Z', '#c9965a', () => f(E(0, 11, 1.2) + E(0, 16, 1.2), INK)); }],
    louche: [[-5, -14, 12, 28], () => { o('M0,-12V6', STEEL, 1.5); s('M-3.4,5H4.6Q4.4,11 .6,11Q-3,11 -3.4,5Z', '#c3cad0', null, 1.2); }],
    couteau: [[-3, -3, 20, 8], () => { o('M-1,0H3', '#5a3219', 2.2); s('M4,-2H15Q14.6,3 9,3H4Z', '#dfe4e7', null, 1.1); }],
    torchon: [[-7, -4, 14, 12], () => s('M-4,-3Q0,-4 4,-2.4Q6,3 3.4,6Q0,4 -2.6,6.4Q-6,2 -4,-3Z', '#fbf4e4', () => l('M-5,3H5', RED, 1.1), 1.1)],
    masse: [[-10, -22, 20, 42], () => { o('M0,18V-12', '#a9713f', 2.4); s(R(-8, -20, 16, 8.4, 1.4), '#8b949c', () => l('M-7,-17.6H7', '#dfe4e7', 1)); l('M-2.6,-12h5.2', GOLD, 1.4); }],
    baton: [[-10, -38, 20, 66], () => { o('M0,24Q2,8 -.6,-4Q-1,-16 1,-25', '#8a5a34', 2.2); l('M1,-25Q-7,-29 -3.4,-34Q2,-37.4 6,-32.6Q7,-28 3,-28', INK, 4.2); l('M1,-25Q-7,-29 -3.4,-34Q2,-37.4 6,-32.6Q7,-28 3,-28', '#a8743c', 2); f(E(1.4, -30.6, 5), 'rgba(255,220,120,.3)'); star4(1.4, -30.6, 3.4, '#fff0b0'); l('M-2,-9H1.8M-1.6,-6.6H2', RED, 1.4); }],
    arc: [[-12, -26, 26, 52], () => { s('M-7.6,-14l5,-1.4l3.6,18l-5,1.4Z', '#6b4326', () => l('M-7,-11l5,-1.4', GOLD, 1.2), 1); for (const [x, y] of [[-6.4, -17], [-4.4, -19], [-2.6, -17.4]]) { l(`M${x},${y}l.8,4`, INK, 2.2); s(`M${x - 1.6},${y - 4}l1.6,-1.6l1.6,1.6v3.6h-3.2Z`, '#f1e2bd', null, .7); } l('M4,-24L4,22', '#efe6d2', .8); l('M4,-24Q15,-12 8.6,-1Q15,10 4,22', INK, 4); l('M4,-24Q15,-12 8.6,-1Q15,10 4,22', '#a8652f', 2); l('M9,-3v4', RED, 2.6); }],
    fiole: [[-7, -13, 14, 20], () => { s('M-1.8,-8V-3L-5,3Q-5,6 0,6Q5,6 5,3L1.8,-3V-8Z', '#dcecea', () => { f('M-7,.6Q0,-1 7,.6V8H-7Z', '#6fd08a'); f(E(-1.4, 3, .9) + E(1.6, 1.8, .7) + E(.4, 4.4, .6), '#dfffe0'); }, 1.1); s(R(-2.4, -10.4, 4.8, 3, .8), '#a8743c', null, .9); l('M-2.8,1.6Q-3.4,3 -2.6,4', '#fff', .8); }],
    filet: [[-12, -10, 24, 32], () => { s('M-2,-8Q8,-8 8,-1Q9,10 3,18Q-3,22 -8,16Q-11,6 -8,-2Q-6,-8 -2,-8Z', 'rgba(150,170,150,.55)', () => { l('M-12,-4L10,18M-12,2L6,20M-10,-9L12,13M-4,-10L12,6M10,-8L-12,14M12,-2L-8,18M4,-10L-12,6M12,5L0,18', '#4f5d4c', .8); s('M-6,9q5,-4 9,0l3,-2v5l-3,-2q-4,4 -9,-1Z', '#b9c8d0', null, .8); }, 1.1); for (const [x, y] of [[-8, 12], [-3, 19], [4, 16], [7, 8]]) s(E(x, y, 1.6), '#d8432b', null, .7); }],
    gaffe: [[-7, -40, 16, 68], () => { o('M0,26V-32', '#b98350', 2); l('M0,-32V-38M0,-33Q7,-34 5,-28', INK, 3.4); l('M0,-32V-38M0,-33Q7,-34 5,-28', '#c3cad0', 1.5); l('M-1.4,-20H1.4M-1.4,-18H1.4', PARCH, 1.4); }],
    sac: [[-11, -14, 22, 30], () => { s('M-7,-8Q-9,-11 -6,-11.6H5Q8,-11 6.4,-8V10Q0,13.4 -7,10Z', '#9a6a3c', () => { l('M-8,1H8', dk('#9a6a3c', .6), .9); f('M-10,5H10V8H-10Z', 'rgba(60,20,20,.25)'); }); s('M-8,-7Q-8,-12 0,-12Q7.6,-12 7.4,-7V-2.4Q0,.6 -8,-2.4Z', '#b98350', null, 1.1); s(R(-9.4, -13.4, 17.6, 5, 2.4), '#5f8a7a', () => l('M-6,-13v5M4,-13v5', '#5a3219', 1.4), 1); l('M-.4,-3v4', GOLD, 1.8); }],
    lanterne: [[-12, -36, 28, 64], () => { o('M0,24Q-2,6 1,-8L0,-28', '#7a5a34', 2.2); l('M0,-28Q2,-35 9,-31', INK, 3.6); l('M0,-28Q2,-35 9,-31', '#7a5a34', 1.6); l('M9,-31V-27', INK, 1); f(E(9, -21, 9), 'rgba(255,214,110,.28)'); s('M5,-27H13L14,-17H4Z', '#8b949c', () => { f('M5.4,-25.6H12.6L13.2,-18.4H4.8Z', '#ffe08a'); f(E(9, -21.6, 2, 2.6), '#fff8d8'); l('M9,-27V-17', '#6a5a3a', .7); }, 1); l('M-2,2H2.4M-2,4.6H2.4', '#c98a3e', 1.4); }],
    epieu: [[-9, -42, 18, 70], () => { o('M0,24V-28', '#6b4326', 2.1); s('M0,-41Q5,-33 2,-27H-2Q-5,-33 0,-41Z', '#d5dade', () => l('M0,-39V-28', '#8b949c', .8)); s('M-6,-28L-1.6,-27.6L-2,-24Z', '#c3cad0', null, .8); s('M6,-28L1.6,-27.6L2,-24Z', '#c3cad0', null, .8); l('M-2,-24H2', '#c2452f', 2.6); l('M1,-23q4,3 2,8', '#c2452f', 1.4); }],
    loupe: [[-9, -14, 20, 22], () => { o('M0,5L2,-3', '#6b4326', 2.4); s(E(3.6, -7.4, 5), GOLD, () => { f(E(3.6, -7.4, 3.6), 'rgba(196,238,244,.95)'); l('M1.6,-9.4q1.4,-1.6 3.4,-1', '#fff', 1); }, 1.1); }],
    ecu: [[-13, -16, 26, 34], () => { s('M-10,-12Q0,-16 10,-12V0Q9,11 0,16Q-9,11 -10,0Z', '#e9dcc0', () => { f('M-12,-16H12V-8H-12Z', '#5f7a3a'); s('M-4,-2Q-6,7 0,11Q6,7 4,-2Q0,-4 -4,-2Z', '#a54a8a', () => f('M-6,3H6V14H-6Z', '#f6eef2'), .9); s('M0,-3Q-5,-10 -7,-8Q-4,-6 -1,-2ZM0,-3Q4,-10 7,-8Q4,-5 1,-2Z', '#6f9440', null, .8); l('M-7,8l4,2M5,-6l3,1', '#8a7a6a', .9); }); l('M-10,-12Q0,-16 10,-12V0Q9,11 0,16Q-9,11 -10,0Z', '#8b949c', 1.6); }],
    cruche: [[-9, -10, 18, 20], () => { l('M-5,-4q-5,1 -3,6q1,3 4,2', INK, 3.2); l('M-5,-4q-5,1 -3,6q1,3 4,2', '#b5754a', 1.4); s('M-3,-7H3L5,-8.6L4,-5Q7,0 5,5Q3,8 0,8Q-4,8 -5,4Q-7,-1 -3,-5Z', '#b5754a', () => l('M-6,0Q0,2.6 6,0', '#e8c09a', 1.2)); }],
    pain: [[-7, -5, 14, 10], () => s('M-5,1Q-6,-4 0,-4Q6,-4 5,1Q4,3 -4,3Z', '#d99a4a', () => l('M-3,-2l1.4,2.4M0,-2.6l1.4,2.4M2.6,-2l1,2', '#fff0c8', .9))],
    marteau: [[-7, -14, 14, 20], () => { o('M0,4V-7', '#b98350', 2); s(R(-5, -12, 10, 5.4, 1), '#9aa3aa', null, 1.2); }]
  };
  function prop(ctx, name, x, y, rot, k) {
    const P = PROP[name]; if (!P) return;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k) ctx.scale(k, k);
    spr(ctx, 'p' + name, P[0], P[1]); ctx.restore();
  }

  /* ---------- Membres animés ---------- */
  let JX = 0, JY = 0;
  // membre à deux segments, effilé de l'épaule au poignet : contour, aplat, ombre du côté opposé à la lumière
  function limb(c, x0, y0, x1, y1, len, bend, col, w, dim) {
    let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || .01; const m = 2 * len - .05;
    if (d > m) { x1 = x0 + dx * m / d; y1 = y0 + dy * m / d; dx = x1 - x0; dy = y1 - y0; d = m; }
    const h = Math.sqrt(max(0, len * len - d * d / 4)) * bend;
    const jx = (x0 + x1) / 2 + dy / d * h, jy = (y0 + y1) / 2 - dx / d * h;
    const a1 = Math.hypot(jx - x0, jy - y0) || 1, a2 = Math.hypot(x1 - jx, y1 - jy) || 1, ux = -(jy - y0) / a1, uy = (jx - x0) / a1, vx = -(y1 - jy) / a2, vy = (x1 - jx) / a2;
    let kx = ux + vx, ky = uy + vy; const kl = Math.hypot(kx, ky) || 1; kx /= kl; ky /= kl;
    const A = w * .57, B = w * .48, C = w * .34;
    c.beginPath(); c.moveTo(x0 + ux * A, y0 + uy * A); c.quadraticCurveTo(jx + kx * B * 1.25, jy + ky * B * 1.25, x1 + vx * C, y1 + vy * C);
    c.lineTo(x1 - vx * C, y1 - vy * C); c.quadraticCurveTo(jx - kx * B * 1.25, jy - ky * B * 1.25, x0 - ux * A, y0 - uy * A);
    c.arc(x0, y0, A, Math.atan2(-uy, -ux), Math.atan2(uy, ux)); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke();
    if (dim) { c.fillStyle = SHADE; c.fill(); }
    else if (!FAR) { // ombre le long du bord opposé à la lumière, lueur sur l'autre
      const sd = (-uy * LX + ux * .7) < 0 ? -1 : 1;
      c.beginPath(); c.moveTo(x0 + ux * A * .5 * sd, y0 + uy * A * .5 * sd); c.quadraticCurveTo(jx + kx * B * .7 * sd, jy + ky * B * .7 * sd, x1 + vx * C * .5 * sd, y1 + vy * C * .5 * sd); c.strokeStyle = SHADE; c.lineWidth = w * .34; c.stroke();
      c.beginPath(); c.moveTo(x0 - ux * A * .55 * sd, y0 - uy * A * .55 * sd); c.quadraticCurveTo(jx - kx * B * .7 * sd, jy - ky * B * .7 * sd, x1 - vx * C * .5 * sd, y1 - vy * C * .5 * sd); c.strokeStyle = 'rgba(255,246,212,.3)'; c.lineWidth = .9; c.stroke();
    }
    JX = x1; JY = y1; return [jx, jy];
  }
  const boot = (c, L, x, y, rot, far) => {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(.87, .87);
    if (L.nupieds) { spr(c, 'np' + L.skin + L.hair + (far ? 'f' : ''), [-6, -9, 18, 12], () => { const col = far ? dkh(L.skin, .82) : L.skin; s('M-3,-7H2.6L3,-3.4Q8.6,-3.6 9,-.6Q9,.6 7,.6H-2Q-4.6,.4 -3.6,-3Z', col, () => l('M5.6,-1.6v2M7.2,-1.6v1.8', dk(L.skin, .6), .6)); l('M0,-4q1,-2.4 2.6,-2.6M1.6,-3.4q1.4,-1.8 3,-1.8M3.4,-2.8q1.4,-1.4 3,-1', L.hair, 1); }); c.restore(); return; }
    spr(c, 'b' + L.boots + (far ? 'f' : ''), [-6, -10, 16, 13], () => {
      const m = L.kind === 'chevalier', col = far ? dkh(L.boots, .72) : L.boots;
      s('M-3.1,-7H2.8L3.1,-3.8Q7.4,-3.2 7.6,.4H-3.3Z', col, () => { l('M-3.3,.1H7.6', 'rgba(20,8,10,.55)', 1.2); if (m) l('M3,-4L1.4,0M5.2,-3L4,0', '#5d666e', .8); }); s(R(-3.9, -8.4, 7.4, 2.7, 1.1), m ? '#dfe4e7' : dkh(col, 1.3), null, 1);
    }); c.restore();
  };
  // jambe : cuisse, genou, mollet et cheville d'épaisseurs différentes, pli au genou
  function leg(c, L, hx, hy, fx, fy, far, bend = 1, rot = 0, len = 10, knee = null) {
    fy -= rot > 0 ? rot * 5.5 : -rot * 2.6; // la pointe ou le talon reste au sol
    let x1 = fx + rot * 4, y1 = fy - 5, dx = x1 - hx, dy = y1 - hy, d = Math.hypot(dx, dy) || .01; const m = 2 * len - .05;
    if (d > m) { x1 = hx + dx * m / d; y1 = hy + dy * m / d; dx = x1 - hx; dy = y1 - hy; d = m; }
    const h = Math.sqrt(max(0, len * len - d * d / 4)) * bend, jx = knee ? knee[0] : (hx + x1) / 2 + dy / d * h, jy = knee ? knee[1] : (hy + y1) / 2 - dx / d * h;
    const nrm = (ax, ay) => { const D = Math.hypot(ax, ay) || 1; return [ay / D, -ax / D]; }; // vers l'avant de la jambe
    const [ux, uy] = nrm(jx - hx, jy - hy), [vx, vy] = nrm(x1 - jx, y1 - jy), kx = (ux + vx) / 2, ky = (uy + vy) / 2;
    const mx = mix(jx, x1, .36), my = mix(jy, y1, .36);
    const front = () => { c.moveTo(hx + ux * 3, hy + uy * 3); c.quadraticCurveTo(mix(hx, jx, .55) + ux * 3.1, mix(hy, jy, .55) + uy * 3.1, jx + kx * 2.3, jy + ky * 2.3); c.quadraticCurveTo(mx + vx * 2, my + vy * 2, x1 + vx * 1.7, y1 + vy * 1.7); };
    const back = () => { c.lineTo(x1 - vx * 1.8, y1 - vy * 1.8); c.quadraticCurveTo(mx - vx * 3.7, my - vy * 3.7, jx - kx * 2.2, jy - ky * 2.2); c.quadraticCurveTo(mix(hx, jx, .5) - ux * 3.2, mix(hy, jy, .5) - uy * 3.2, hx - ux * 3, hy - uy * 3); };
    c.beginPath(); front(); back(); c.closePath(); c.fillStyle = far ? L.hose2 : L.hose; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke();
    if (far) { c.fillStyle = SHADE; c.fill(); }
    else if (!FAR) {
      c.beginPath(); c.moveTo(hx - ux * 1.7 * LX, hy - uy * 1.7 * LX); c.quadraticCurveTo(jx - kx * 1.2 * LX, jy - ky * 1.2 * LX, x1 - vx * LX, y1 - vy * LX); c.strokeStyle = SHADE; c.lineWidth = 1.8; c.stroke();
      c.beginPath(); c.moveTo(jx + kx * 1.6, jy + ky * 1.6 - .8); c.quadraticCurveTo(jx, jy + .2, jx - kx * 1.2, jy - ky * 1.2 + 1); c.strokeStyle = 'rgba(46,14,30,.42)'; c.lineWidth = .8; c.stroke();
    }
    JX = x1; JY = y1; boot(c, L, fx, fy, rot, far);
  }
  // main vue de côté, poignet à l'origine, doigts vers +x
  function hand(c, L, x, y, a, far, grip) {
    const ring = L.kind === 'ambassadeur' || L.kind === 'noble';
    c.save(); c.translate(x, y); c.rotate(a); if (cos(a) < -.2) c.scale(1, -1); c.scale(.9, .9);
    spr(c, 'm' + L.hand + (ring ? 'r' : '') + (far ? 'f' : '') + (grip ? 'g' : ''), [-5, -6, 13, 12], () => {
      const col = far ? dkh(L.hand, .88) : L.hand, d = dkh(L.hand, .58);
      if (grip) { s('M-2,-2.6Q1.4,-3.8 3.6,-2.4Q5,0 3.6,2.5Q1,3.8 -2,2.5Z', col, () => { l('M1.2,-1.2H4.4M1.2,.5H4.6M1.2,2H4', d, .6); l('M3.2,-1.9h.8M3.6,-.4h.8M3.4,1.2h.8', 'rgba(255,250,230,.6)', .6); if (ring) l('M2,-.4v1.8', GOLD, 1.1); }, 1); s('M-1,-1.8Q.6,-4.8 2.8,-3.6Q3,-2 1.4,-1.2Z', col, null, .9); }
      else { s('M-2,-2.2Q1,-3 3.6,-2.2Q6,-1.5 5.9,-.4Q6.5,.5 5.3,1.1Q5.3,2.3 3.8,2.4Q1,3 -2,2.3Z', col, () => { l('M2.6,-.8L6,-.45M2.4,.5L5.6,.95M2.6,1.6L4.2,1.8', d, .55); l('M-.6,-1.7Q1.6,-2.4 3.4,-1.7', 'rgba(255,250,230,.5)', .7); if (ring) l('M3.4,-.8l-.2,1.2', GOLD, 1.2); }, 1); s('M-.8,-1.6Q1.4,-4.8 3.4,-4Q3.8,-2.4 1.8,-1Z', col, null, .9); }
    }); c.restore();
  }
  function arm(c, L, sx, sy, hx, hy, far, bend = -1, grip = 0) {
    const w = L.puff || L.b[0] > 9.8 ? 5.3 : 4.6, col = far ? L.sleeve2 : L.sleeve, j = limb(c, sx, sy, hx, hy, ARM, bend, col, w, far);
    const dx = JX - j[0], dy = JY - j[1], X = JX, Y = JY, a = Math.atan2(dy, dx);
    if (!far && !FAR) { // plis d'étoffe au creux du coude
      const bx = (sx - j[0] + dx) / 2, by = (sy - j[1] + dy) / 2, D = Math.hypot(bx, by) || 1, ix = bx / D, iy = by / D;
      c.beginPath(); c.moveTo(j[0] + ix * w * .45, j[1] + iy * w * .45); c.lineTo(j[0] - ix * w * .1 - iy * .9, j[1] - iy * w * .1 + ix * .9); c.moveTo(j[0] + ix * w * .4 + iy * 1.8, j[1] + iy * w * .4 - ix * 1.8); c.lineTo(j[0] + iy * 1.2, j[1] - ix * 1.2); c.strokeStyle = 'rgba(46,14,30,.45)'; c.lineWidth = .7; c.stroke();
    }
    if (L.bare) { // manche retroussée
      c.beginPath(); c.moveTo(j[0] + dx * .3, j[1] + dy * .3); c.lineTo(X, Y); c.strokeStyle = INK; c.lineWidth = w * .66 + 1.6; c.stroke(); c.strokeStyle = far ? dk(L.skin, .84) : L.skin; c.lineWidth = w * .66; c.stroke();
    }
    const p = L.bare ? .3 : .74; c.lineCap = 'butt'; c.beginPath(); c.moveTo(j[0] + dx * p, j[1] + dy * p); c.lineTo(j[0] + dx * (p + .24), j[1] + dy * (p + .24)); c.strokeStyle = INK; c.lineWidth = w * .8 + 1.9; c.stroke();
    c.beginPath(); c.moveTo(j[0] + dx * (p + .05), j[1] + dy * (p + .05)); c.lineTo(j[0] + dx * (p + .19), j[1] + dy * (p + .19)); c.strokeStyle = L.cuff; c.lineWidth = w * .8 + .4; c.stroke(); c.lineCap = 'round';
    hand(c, L, X, Y, a, far, grip); JX = X; JY = Y;
  }
  function cape(c, L, hy, len, sway) {
    const top = hy - 16, S = L.b[0], y = hy + len, a = -S - 5 - sway;
    const edge = () => { c.beginPath(); c.moveTo(-S + 2, top); c.quadraticCurveTo(-S - 5 - sway * .5, hy - 4, a, y); c.quadraticCurveTo(a + 3.4, y + 2.8, a + 6.4, y + .6); c.quadraticCurveTo(-1, y + 2.8, 1, y + .4); c.quadraticCurveTo(S - 2, y + 2, S + 2.6 - sway * .3, y - 1); c.quadraticCurveTo(S + 2, hy - 6, S - 2, top); c.closePath(); };
    edge(); c.fillStyle = L.cape; c.fill();
    c.beginPath(); c.moveTo(-S + 3, top + 3); c.quadraticCurveTo(-S - 1 - sway * .5, hy - 2, a + 6.4, y + .4); c.lineTo(1, y); c.lineTo(S + 2, y - 1); c.lineTo(S - 2, top); c.closePath(); c.fillStyle = 'rgba(46,14,52,.34)'; c.fill();
    c.beginPath(); c.moveTo(-S + .6, top + 6); c.quadraticCurveTo(-S - 3 - sway * .5, hy, a + 2.6, y); c.strokeStyle = 'rgba(255,246,212,.28)'; c.lineWidth = 1.1; c.stroke();
    if (L.ermine) { c.beginPath(); c.moveTo(a + .8, y - 1.2); c.quadraticCurveTo(-S + 2 - sway, y + 1.4, 0, y - 1); c.strokeStyle = '#fdf8ec'; c.lineWidth = 3.4; c.stroke(); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(a + 1.6 + i * 3.4, y - 1.4); c.lineTo(a + 1.4 + i * 3.4, y + .8); } c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); }
    if (L.stars) { c.fillStyle = '#ffd867'; for (const [u, v, r] of [[.3, .62, 1.7], [.12, .86, 2.1], [.5, .85, 1.5], [.2, .4, 1.2]]) { const X = -S - 2 - sway * v + u * 10, Y = top + (y - top) * v; c.beginPath(); c.moveTo(X, Y - r); c.lineTo(X + r * .3, Y - r * .3); c.lineTo(X + r, Y); c.lineTo(X + r * .3, Y + r * .3); c.lineTo(X, Y + r); c.lineTo(X - r * .3, Y + r * .3); c.lineTo(X - r, Y); c.lineTo(X - r * .3, Y - r * .3); c.closePath(); c.fill(); } }
    edge(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
  }
  const mix = (a, b, k) => a + (b - a) * k;
  function skirt(c, L, hy, xa, xb, sw) {
    const n = L.skirt * (hy < -18 ? 1.22 : 1), H = L.b[2], q = n / 22, y = min(-1.6, hy + n), w = H + n * .14, sd = LX > 0 ? 1 : -1;
    const x1 = min(xa, xb) * q - w - sw * q, x2 = max(xa, xb) * q + w - sw * q * .5, m = (x1 + x2) / 2, long = n > 11;
    const X = k => mix(x1, x2, k), Yb = k => y + 2.2 * sin(k * Math.PI) + (long ? sin(k * 15 + sw) * .5 : 0) - TILT * mix(x1, x2, k);
    const hem = () => { for (let i = 1; i <= 6; i++) c.lineTo(X(i / 6), Yb(i / 6)); };
    const edge = () => { c.beginPath(); c.moveTo(H, hy - 1); c.lineTo(-H, hy - 1); c.quadraticCurveTo(-H - 1.4, hy + n * .5, x1, y); hem(); c.quadraticCurveTo(H + 1.4, hy + n * .5, H, hy - 1); };
    edge(); c.fillStyle = L.skirtC; c.fill();
    // ombre franche côté opposé à la lumière, puis plis
    const e = sd > 0 ? x2 : x1, i0 = mix(m, e, .42);
    c.beginPath(); c.moveTo(sd * H * .35, hy); c.quadraticCurveTo(sd * H * .5, hy + n * .5, i0, y + 1.6); c.lineTo(mix(m, e, .75), y + 1.2); c.lineTo(e, y); c.quadraticCurveTo(sd * (H + 1.2), hy + n * .5, sd * H, hy); c.closePath(); c.fillStyle = SHADE; c.fill();
    c.beginPath(); const ks = long ? [.2, .4, .62, .82] : [.28, .56, .8];
    for (const k of ks) { c.moveTo(mix(-H, H, k) * .8, hy + n * .22); c.quadraticCurveTo(mix(-H, H, k), hy + n * .5, X(k), Yb(k) - .8); } c.strokeStyle = 'rgba(46,14,30,.42)'; c.lineWidth = .9; c.stroke();
    if (long && !FAR) { c.beginPath(); for (const k of [.13, .33, .54]) { c.moveTo(mix(-H, H, k) * .8, hy + n * .4); c.quadraticCurveTo(mix(-H, H, k), hy + n * .6, X(k), Yb(k) - 1.6); } c.strokeStyle = 'rgba(255,246,212,.3)'; c.lineWidth = 1.1; c.stroke(); }
    if (L.hem || L.kind === 'noble' || L.kind === 'roi' || L.kind === 'marchand' || L.kind === 'garde' || L.F && (L.kind === 'paysan' || L.kind === 'serveur' || L.kind === 'tavernier')) {
      const up = L.ermine ? 1.9 : 1.6; c.beginPath(); c.moveTo(x1 + .7, y - up); for (let i = 1; i <= 6; i++) c.lineTo(mix(x1 + .7, x2 - .7, i / 6), Yb(i / 6) - up); c.strokeStyle = L.ermine ? '#fdf8ec' : L.trim; c.lineWidth = L.ermine ? 3.2 : 1.7; c.stroke();
      if (L.ermine || L.kind === 'noble' || L.kind === 'marchand') { c.setLineDash(L.ermine ? [1, 2.8] : [.9, 1.5]); c.strokeStyle = L.ermine ? INK : L.kind === 'noble' ? L.jewel : '#8a4a1e'; c.lineWidth = L.ermine ? 1.7 : .8; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round'; c.setLineDash(NODASH); }
    }
    if (!FAR && (L.mot === 1 || L.mot === 2 || L.kind === 'ambassadeur') && n > 11) { c.beginPath(); for (const v of [.5, .72]) { const Y = hy + n * v; c.moveTo(mix(-H, x1, v), Y); c.quadraticCurveTo(m, Y + 2.6, mix(H, x2, v), Y); } c.strokeStyle = L.kind === 'ambassadeur' ? GOLD : L.trim; c.globalAlpha = .7; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; }
    if (L.apron) {
      const yb = min(y - 1.2, hy + 15), k = (yb - hy) / n, a = -H + 1.6 + (x1 + H) * k * .5, b = H + (x2 - H) * k * .6 - 1.4;
      c.beginPath(); c.moveTo(-H + 2.4, hy); c.lineTo(a, yb); c.quadraticCurveTo(m + 1, yb + 2.4, b, yb); c.lineTo(H - 1, hy); c.closePath(); c.fillStyle = L.apron; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
      const z = sd > 0 ? b : a; c.beginPath(); c.moveTo(sd * H * .35, hy + .6); c.lineTo(mix((a + b) / 2, z, .5), yb + 1); c.lineTo(z - sd * .4, yb - .3); c.lineTo(sd * (H - 1.6), hy + .6); c.closePath(); c.fillStyle = 'rgba(46,14,52,.2)'; c.fill();
      c.beginPath(); c.moveTo(a + 1, yb - 2.2); c.quadraticCurveTo(m + 1, yb, b - 1, yb - 2.2); c.strokeStyle = L.apronBib ? '#d99a5a' : L.trim; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(-1, hy + 2); c.lineTo(mix(a, b, .4), yb - 3); c.strokeStyle = 'rgba(46,14,30,.35)'; c.lineWidth = .8; c.stroke();
    }
    if (!FAR && long) { // trame de laine : points clairs et sombres
      c.beginPath(); for (let i = 0; i < 22; i++) { const u = (i * .618 % .86) + .07, v = .14 + (i * .377 % .76), X0 = mix(mix(-H, x1, v), mix(H, x2, v), u), Y = hy + n * v - TILT * X0 * v; c.moveTo(X0, Y); c.lineTo(X0 + .5, Y + 1.1); }
      c.strokeStyle = 'rgba(46,14,30,.26)'; c.lineWidth = .65; c.stroke();
    }
    edge(); c.closePath(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke();
  }
  const NODASH = [], STEEP = 1.09; // hauteur / longueur d'une volée
  let TILT = 0; // pente sous les pieds, vue dans le sens de la marche
  // dans la cage d'escalier (voir STAIR) : 1 = on monte, −1 = on descend, 0 = à plat
  function stairs(x, y, dir) {
    if (typeof STAIR === 'undefined') return 0;
    const f = -(y + SLAB) / CELL_H, h = f - floor(f);
    if (h < .002 || h > .998 || abs(x - STAIR.x(f)) > .6) return 0;
    return (h <= .5) === (dir < 0) ? 1 : -1;
  }
  function thighs(c, L, hy, far) { // assis : cuisse + jambe, étoffe comprise
    const x = far ? 1.6 : -1.5, kx = far ? 13 : 10.6, ky = hy - (far ? .6 : 0), long = L.skirt > 11, tap = far ? 0 : max(0, sin(L.now * 5)) * (sin(L.now * .6) > .5 ? .22 : 0);
    if (!long) leg(c, L, x, hy, kx + 1.6, 0, far, 1, -tap, LEG, [kx, ky]); else boot(c, L, kx + 1.8, 0, -tap, far);
    const col = L.skirtC;
    if (!long) {
      if (far) return; const H = L.b[2];
      const flap = b => { c.beginPath(); c.moveTo(-H + .4, hy - 2.4); c.quadraticCurveTo(-H - 1.4, hy + 3, -H + 1.4, hy + 5); c.quadraticCurveTo(0, hy + 6.4, 6.4, hy + 4.6); c.quadraticCurveTo(8.4, hy, 5.4, hy - 4.6); if (b) c.closePath(); };
      flap(1); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(-H, hy + 2.4); c.quadraticCurveTo(0, hy + 4, 7, hy + 1.6); c.lineTo(6.4, hy + 4.6); c.quadraticCurveTo(0, hy + 6.4, -H + 1.4, hy + 5); c.closePath(); c.fillStyle = SHADE; c.fill();
      c.beginPath(); c.moveTo(-3, hy + 1); c.quadraticCurveTo(-1, hy + 3, -1.4, hy + 5); c.moveTo(2, hy); c.quadraticCurveTo(3.4, hy + 2.4, 3, hy + 4.8); c.strokeStyle = 'rgba(46,14,30,.42)'; c.lineWidth = .9; c.stroke(); flap(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke();
      if (L.apron) { c.beginPath(); c.moveTo(-2, hy - 1.6); c.lineTo(5, hy - 2.6); c.quadraticCurveTo(7.6, hy, 5.6, hy + 3.4); c.quadraticCurveTo(2, hy + 4.4, -2.4, hy + 4); c.closePath(); c.fillStyle = L.apron; c.fill(); c.lineWidth = 1; c.stroke(); }
      return;
    }
    // robe : couvre la cuisse, casse sur le genou et tombe aux chevilles
    const cloth = () => { c.beginPath(); c.moveTo(x - 5, hy - 2); c.quadraticCurveTo(kx - 6, ky - 4.6, kx + .6, ky - 3.6); c.quadraticCurveTo(kx + 4.6, ky - 2.4, kx + 3.8, ky + 3); c.quadraticCurveTo(kx + 3.6, -9, kx + 5.4, -3.2); c.quadraticCurveTo(kx + .6, -1.6, kx - 5, -3); c.quadraticCurveTo(kx - 4, -9, kx - 5, hy + 6); c.quadraticCurveTo(x, hy + 7, x - 5, hy + 3); c.closePath(); };
    cloth(); c.fillStyle = col; c.fill(); if (far) { c.fillStyle = SHADE; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke(); return; }
    c.beginPath(); c.moveTo(x - 5, hy + 2); c.quadraticCurveTo(x, hy + 3.6, kx - 3, hy + 3); c.quadraticCurveTo(kx - 1.6, -9, kx - .4, -2.4); c.lineTo(kx - 5, -3); c.quadraticCurveTo(kx - 4, -9, kx - 5, hy + 6); c.quadraticCurveTo(x, hy + 7, x - 5, hy + 3); c.closePath(); c.fillStyle = SHADE; c.fill();
    c.beginPath(); c.moveTo(kx - .2, hy + 5); c.quadraticCurveTo(kx - 1, -10, kx + .4, -3.2); c.moveTo(kx + 2.2, hy + 4.4); c.quadraticCurveTo(kx + 1.6, -9, kx + 2.8, -3.4); c.moveTo(1, hy + 2.6); c.quadraticCurveTo(5, hy + .4, 8, hy + 1); c.strokeStyle = 'rgba(46,14,30,.42)'; c.lineWidth = .85; c.stroke();
    c.beginPath(); c.moveTo(x - 1, hy - 2.6); c.quadraticCurveTo(kx - 4, ky - 3, kx + .6, ky - 2.4); c.strokeStyle = 'rgba(255,246,212,.3)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(kx - 4.4, -4.8); c.quadraticCurveTo(kx, -3.4, kx + 4.8, -4.8); c.strokeStyle = L.kind === 'moine' || L.kind === 'pelerin' ? 'rgba(46,14,30,.4)' : L.ermine ? '#fdf8ec' : L.trim; c.lineWidth = L.ermine ? 2.4 : 1.3; c.stroke();
    cloth(); c.strokeStyle = INK; c.lineWidth = 1.05; c.stroke();
    if (L.apron) { c.beginPath(); c.moveTo(x + 1, hy - 2); c.quadraticCurveTo(kx - 3, ky - 3.4, kx + 2, ky - 2.6); c.lineTo(kx + 1.6, ky + 3); c.quadraticCurveTo(kx - 4, ky + 1.6, x + 1, hy + 1); c.closePath(); c.fillStyle = L.apron; c.fill(); c.lineWidth = .9; c.stroke(); }
  }

  function zzz(c, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const p = (t * .4 + i / 3) % 1, k = 1.6 + p * 2.6, X = x + p * 9 + sin(p * 6) * 2, Y = y - p * 20, d = LX; // LX : les Z restent lisibles une fois retournés
      c.globalAlpha = sin(p * Math.PI) * .95; c.beginPath(); c.moveTo(X - k * d, Y - k); c.lineTo(X + k * d, Y - k); c.lineTo(X - k * d, Y + k); c.lineTo(X + k * d, Y + k);
      c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#fff3cf'; c.lineWidth = 1.4; c.stroke();
    }
    c.globalAlpha = 1;
  }
  const NOTE = new Path2D('M-1,3V-5L5,-6.6V1.4'), NOTEH = new Path2D(E(-2.6, 3.2, 2, 1.6) + E(3.4, 1.6, 2, 1.6));
  function notes(c, x, y, t, dir) {
    for (let i = 0; i < 3; i++) {
      const p = (t * .35 + i / 3) % 1; c.save(); c.translate(x + p * 16 + sin(p * 9 + i) * 3, y - p * 24); c.scale(dir * (.7 + p * .35), .7 + p * .35); c.rotate(sin(t * 3 + i) * .2); c.globalAlpha = min(1, sin(p * Math.PI) * 1.6);
      c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(NOTE); c.stroke(NOTEH); c.strokeStyle = c.fillStyle = i % 2 ? '#f6c84e' : '#ff8a5c'; c.lineWidth = 1.5; c.stroke(NOTE); c.fill(NOTEH); c.restore();
    }
  }
  const STAR = new Path2D('M0,-6L1.7,-1.9L6,-1.6L2.7,1.2L3.7,5.4L0,3.1L-3.7,5.4L-2.7,1.2L-6,-1.6L-1.7,-1.9Z');
  function fight(c, L, t) {
    c.save(); c.translate(0, -25);
    for (let i = 0; i < 4; i++) { // membres qui dépassent
      const a = t * 2.3 + i * 1.7 + sin(t * 5 + i) * .5, r = 23 + 7 * abs(sin(t * 7 + i * 2)), X = cos(a) * r, Y = sin(a) * r * .72;
      if (i === 2) { c.save(); c.translate(X, Y); c.rotate(a + 1); c.scale(1.5, 1.5); boot(c, L, 0, 0, 0, false); c.restore(); }
      else if (i === 3) prop(c, 'chope', X, Y, t * 6);
      else { c.beginPath(); c.moveTo(X * .5, Y * .5); c.lineTo(X, Y); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = L.sleeve; c.lineWidth = 5.2; c.stroke(); c.save(); c.translate(X, Y); c.scale(1.45, 1.45); hand(c, L, 0, 0, Math.atan2(Y, X), false, 1); c.restore(); }
    }
    const hp = (t * .9 + L.ph) % 2, hx = hp < 1 ? 13 : -13;
    c.save(); c.translate(hx, -8 - 13 * sin((hp % 1) * Math.PI)); c.rotate(sin(t * 11) * .22 + hx * .02); c.scale(hx > 0 ? .8 : -.8, .8); head(c, L, 'angry'); c.restore();
    const P = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .7; P.push(cos(a) * (15 + 2.5 * sin(t * 6 + i * 2)), 5 + sin(a) * 10, 9 + 2 * sin(t * 8 + i * 1.9)); }
    P.push(0, 5, 15);
    for (const [e, col, dx, dy] of [[1.3, INK, 0, 0], [0, '#b99c76', 0, 0], [-1.6, '#dcc79c', -1.1 * LX, -1.3], [-4.2, '#f7ebcb', -2.8 * LX, -3]]) {
      c.beginPath(); for (let i = 0; i < P.length; i += 3) { c.moveTo(P[i] + dx + P[i + 2] + e, P[i + 1] + dy); c.arc(P[i] + dx, P[i + 1] + dy, max(1, P[i + 2] + e), 0, TAU); } c.fillStyle = col; c.fill();
    }
    c.lineWidth = 1.4; c.strokeStyle = '#a58c62'; c.beginPath(); for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, X = cos(a) * 9, Y = 5 + sin(a) * 6; c.moveTo(X + 4, Y); c.arc(X, Y, 4, 0, 4); } c.stroke();
    for (let i = 0; i < 3; i++) { const p = (t * 1.3 + i / 3) % 1, a = i * 2.2 + Math.floor(t * 1.3 + i / 3) * 1.3; c.save(); c.translate(cos(a) * (12 + p * 24), -2 + sin(a) * (10 + p * 16)); c.rotate(t * 4 + i); const k = .5 + sin(p * Math.PI) * .7; c.scale(k, k); c.fillStyle = i ? '#ffd24a' : '#ff7a4a'; c.fill(STAR); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(STAR); c.restore(); }
    c.restore();
  }
  function sleep(c, L, t) { // sur le dos, tête à l'opposé de dir, y = matelas
    const b = sin(t * 1.7) * 1.35, col = L.cape || L.top, stir = max(0, sin(t * .23 + L.ph) - .93) * 14;
    c.beginPath(); c.ellipse(-22, -4.4, 10.5, 4.8, -.12, 0, TAU); c.fillStyle = '#f7efdc'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.ellipse(-21, -2.6, 8.6, 2.4, -.1, 0, TAU); c.fillStyle = 'rgba(46,14,52,.16)'; c.fill();
    c.save(); c.translate(-19, -11.6 - b * .3 - stir); c.rotate(-1.12 + b * .015 + stir * .14); c.scale(.68, .68); head(c, L, 'sleep', true); c.restore();
    const cover = () => { c.beginPath(); c.moveTo(-11, .6); c.quadraticCurveTo(-13, -11, -5, -13.6 - b); c.quadraticCurveTo(5, -15 - b * 1.4, 13, -10.6 - b * .5); c.quadraticCurveTo(19, -9, 22, -12); c.quadraticCurveTo(28, -14, 29, -6); c.quadraticCurveTo(30, -1, 29, .6); c.closePath(); };
    cover(); c.fillStyle = col; c.fill();
    c.beginPath(); c.moveTo(-6, .4); c.quadraticCurveTo(2, -4.6, 14, -4); c.quadraticCurveTo(21, -4, 24, -7); c.quadraticCurveTo(28, -8, 29.2, -5); c.lineTo(29, .6); c.closePath(); c.fillStyle = SHADE; c.fill();
    c.beginPath(); c.moveTo(3, -4); c.quadraticCurveTo(12, -8, 18, -3); c.moveTo(21.4, -10); c.quadraticCurveTo(24, -6, 22.6, -1.4); c.moveTo(7, -12 - b); c.quadraticCurveTo(10, -8, 8, -5); c.strokeStyle = 'rgba(42,26,22,.4)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(1, -12.8 - b); c.quadraticCurveTo(7, -13.4 - b, 13, -9.4 - b * .5); c.quadraticCurveTo(19, -7.6, 23, -11); c.strokeStyle = 'rgba(255,246,212,.4)'; c.lineWidth = 1.2; c.stroke();
    cover(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(-11, .4); c.quadraticCurveTo(-13, -11, -5, -13.4 - b); c.lineTo(0, -14 - b); c.quadraticCurveTo(-6, -8, -5, .4); c.closePath(); c.fillStyle = '#f7efdc'; c.fill(); c.lineWidth = 1.1; c.stroke();
    arm(c, L, -7, -9.6 - b, 4, -12.6 - b, false, 1);
    zzz(c, -10, -25, t);
    const r = max(0, sin(t * 1.7)) * 2.6; if (r > .8 && !stir) { c.beginPath(); c.arc(-9, -13 - r * .4, r, 0, TAU); c.fillStyle = 'rgba(214,236,244,.75)'; c.fill(); c.strokeStyle = 'rgba(60,90,120,.8)'; c.lineWidth = .7; c.stroke(); }
  }
  function foam(c, x, y, t, n, spread) { // gouttes de mousse projetées
    for (let i = 0; i < n; i++) { const p = (t * 1.5 + i / n) % 1, X = x + (i - (n - 1) / 2) * spread * p, Y = y - 9 * p + 17 * p * p; c.globalAlpha = 1 - p * .7; c.beginPath(); c.arc(X, Y, 1.7 - p * .7, 0, TAU); c.fillStyle = '#fff8e6'; c.fill(); c.strokeStyle = INK; c.lineWidth = .7; c.stroke(); } c.globalAlpha = 1;
  }

  /* ---------- Mémoire du mouvement : phase du pas, transitions, demi-tours, paroles ---------- */
  const MEM = new Map();
  function recall(L, look, x, y, pose, t, dir) {
    const key = L.kind + '|' + (look && look.seed); let M = MEM.get(key);
    if (!M) { if (MEM.size > 600) MEM.clear(); MEM.set(key, M = { t, x, y, pose, dir, ph: 0, moved: 0, since: -9, turn: -9, from: null, last: null, prev: pose, talk: 0, rire: 0 }); }
    let dt = t - M.t; const d = Math.hypot(x - M.x, y - M.y);
    if (dt < 0 || dt > .4 || d > 60) { dt = 0; M.from = null; M.since = M.turn = -9; M.dir = dir; M.pose = pose; }
    if (d > .05 && d <= 60) M.moved = 1;
    // le pas suit la distance réellement parcourue (les pieds ne glissent plus) ; sans déplacement connu, il suit le temps
    if (pose === 'walk' || pose === 'carry') M.ph += M.moved ? min(d / (34 * L.k), dt * 3.2) * TAU : dt * 8.6;
    if (pose !== M.pose) { M.prev = M.pose; M.from = M.last; M.since = t; M.pose = pose; }
    if (dir !== M.dir) { M.turn = t; M.dir = dir; }
    M.t = t; M.x = x; M.y = y; return M;
  }
  const memKey = (kind, seed) => MEM.get((COST[kind] ? kind : 'paysan') + '|' + seed);
  // Vie (ou un autre module) signale qu'un personnage parle ou rit : ses gestes suivent
  function talk(kind, seed, sec = 3) { const M = memKey(kind, seed); if (M) M.talk = performance.now() + sec * 1000; }
  function laugh(kind, seed, sec = 2) { const M = memKey(kind, seed); if (M) M.rire = performance.now() + sec * 1000; }
  const seatedPose = p => p === 'sit' || p === 'drink' || p === 'eat';
  // jet de liquide et gouttes, pour les gestes de travail
  function stream(c, x0, y0, x1, y1, col, t) {
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y0, x1, y1); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.7; c.stroke();
    c.fillStyle = '#fff8e6'; for (let i = 0; i < 3; i++) { const p = (t * 2.3 + i / 3) % 1; c.beginPath(); c.arc(x1 + (i - 1) * 2.4 * p, y1 - 3 * sin(p * Math.PI), 1.1 * (1 - p) + .4, 0, TAU); c.fill(); }
  }

  /* ---------- Personnage ---------- */
  const ease = p => p * p * (3 - 2 * p), up = (p, a, b, c, d) => p < a ? 0 : p < b ? ease((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - ease((p - c) / (d - c)) : 0;
  // pas : appui (pied au sol, vitesse constante) puis balancé ; FT = [avance −1..1, hauteur, rotation]
  const FT = [0, 0, 0];
  function step(u) {
    u -= Math.floor(u); if (u < .56) { FT[0] = 1 - 2 * u / .56; FT[1] = 0; FT[2] = u < .1 ? -.38 * (1 - u / .1) : u > .4 ? (u - .4) / .16 * .62 : 0; }
    else { const v = (u - .56) / .44, e = ease(v); FT[0] = -1 + 2 * e; FT[1] = -sin(v * Math.PI) * 5; FT[2] = v < .5 ? .62 * (1 - v * 1.5) : .155 - (v - .5) * 1.07; }
  }
  function shadow(ctx, k) { // ombre douce, étirée à l'opposé de la lumière
    spr(ctx, 'ombre', [-20, -6, 44, 12], () => { g.save(); g.translate(2.4, 0); g.scale(1, .24); const G = g.createRadialGradient(0, 0, 2, 0, 0, 19); G.addColorStop(0, 'rgba(25,8,16,.5)'); G.addColorStop(.55, 'rgba(25,8,16,.3)'); G.addColorStop(1, 'rgba(25,8,16,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.restore(); });
  }
  function draw(ctx, x, y, look, pose, t, dir, opt) { try { LX = dir < 0 ? -1 : 1; paint(ctx, x, y, look, pose, t, LX, opt || NOOPT); } finally { LX = 1; } }
  const NOOPT = {};
  function paint(ctx, x, y, look, pose, t, dir, opt) {
    if (ctx.getTransform && ctx.canvas) { const m = ctx.getTransform(); if (!m.b && !m.c) { const X = x * m.a + m.e, Y = y * m.d + m.f, q = 52 * abs(m.a); if (X < -q || X > ctx.canvas.width + q || Y < -8 * abs(m.d) || Y > ctx.canvas.height + 95 * abs(m.d)) return; } } // hors champ
    const L = res(look), c = ctx; t = +t || 0; const T = t + L.ph; L.now = T;
    const M = recall(L, look, x, y, pose, t, dir), now = performance.now(), tk = (t - M.since) / (seatedPose(pose) !== seatedPose(M.prev) ? .42 : .26), K = M.from && tk < 1 ? ease(max(0, tk)) : 1;
    c.save(); setScale(c); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
    if (pose === 'fight') { c.translate(sin(T * 23) * 1.6, -abs(sin(T * 9)) * 4); c.scale(dir * L.k, L.k); fight(c, L, T); c.restore(); return; }
    if (pose === 'sleep') { c.scale(dir * L.k, L.k); sleep(c, L, T); c.restore(); return; }

    const settle = seatedPose(pose) && !seatedPose(M.prev) && K < .55, seated = seatedPose(pose) && !settle, walk = pose === 'walk' || pose === 'carry', joy = opt.mood === 'joie', mad = opt.mood === 'colere';
    const S = L.b[0], bend = (L.b[1] - 8) * .5, B = sin(T * 2.1);
    let hy = HIP, lean = 0, hx = 1.2, hdy = 0, hr = 0, sway = 0, sw = 0, flap = B * .05, sq = 1, hop = 0, ex = 'ok';
    let fa = -3.4, fay = 0, fb = 3.6, fby = 0, ra = 0, rb = 0; // pieds proche, lointain, et leur rotation
    let nx = -S - 1 + bend * -.3, ny = 2.6, mx = S + 1.6, my = 2.4, nb = -1, mb = -1; // mains proche (n), lointaine (m), relatives aux hanches
    const br = B * .6, look1 = (T * .083) % 1, climb = walk ? stairs(x, y, dir) : 0;
    if (look1 > .44 && look1 < .56) ex = 'look';
    if (walk) {
      const p = M.ph + L.ph * 2, a = sin(p), k = cos(p), u = p / TAU + .75, heavy = L.b[1] > 11 ? 1.5 : 1; step(u); fa = FT[0] * 10.4; fay = FT[1] * 1.15; ra = FT[2]; step(u + .5); fb = FT[0] * 10.4; fby = FT[1] * 1.15; rb = FT[2];
      // poids : le corps tombe à la pose du pied, s'élève au passage, les épaules et la tête suivent avec un temps de retard
      const h = sin(p - .35), hk = abs(h), imp = Math.pow(abs(a), 8);
      hop = k * k * 2.3 - imp * .65 * heavy; hy -= hop; hx += a * .65 * heavy + sin(p * 2 + .4) * .3; lean = .068 + sin(p * 2) * .022 + a * .014 * heavy; hr = sin(p * 2 + .9) * .045 - a * .018; hdy = sin(p * 2 + 2.3) * .8; sway = 2.6 + sin(p * 2 + .6) * 2; sw = 1 + sin(p * 2 + .1) * 1.15; flap = .1 + sin(p * 2 - .9) * .13;
      nx = -S + 2 - h * 10.8; ny = 2.6 - hk * 2.4 - max(0, -h) * 2.6; mx = S - 3 + h * 10.8; my = 2.6 - hk * 2.4 - max(0, h) * 2.6;
      if (climb) { // les pieds se posent sur les marches : un genou monte haut, l'autre jambe pousse
        const m = climb * STEEP, up = climb > 0;
        step(u); fa = FT[0] * 6; fay = -m * fa + FT[1] * (up ? 1.5 : .8); ra = up ? max(0, FT[2]) * .7 : FT[2] * .45;
        step(u + .5); fb = FT[0] * 6; fby = -m * fb + FT[1] * (up ? 1.5 : .8); rb = up ? max(0, FT[2]) * .7 : FT[2] * .45;
        hop = k * k * 1.1; hy = HIP + .3 + max(0, fay, fby) * .72 - hop; lean = up ? .2 + sin(p * 2) * .025 : -.05; hr = up ? -.07 : .13; flap = .1 + sin(p * 2) * .08;
        nx = -S + 1.6 - a * 6.4; ny = .4 - abs(a) * 2; mx = S - 2 + a * 6.4; my = .4 - abs(a) * 2; sway = up ? 1.6 + sin(p * 2) : 3.2 + sin(p * 2) * 1.4;
      }
    } else { sway = sin(T * 1.3) * .8; sw = sin(T * 1.3) * .5; hdy = -br * .9; }
    const held = !seated && L.hold && (walk ? pose === 'walk' : pose === 'idle' || pose === 'angry') ? L.hold : 0;
    let play = 0, mug = 0, pr = null, ng = 0, mg = 0, gulp = 0, tip = 0, twin = 0, fx = '';
    switch (pose) {
      case 'idle': default: {
        if (!walk) {
          const q = (T * .13) % 1, w = sin(T * .55); hr = sin(T * .7) * .04; ny += br; my += br; lean = w * .014; hx += w * .5; ra = 0;
          if (q > .55 && !held && !L.glove) { const u = up(q, .55, .6, .93, .99); nx = mix(nx, -S + .6, u); ny = mix(ny, -1.6, u); nb = u > .3 ? 1 : -1; } // main sur la hanche
          if (q > .3 && q < .42) { hr -= .05; ex = 'happy'; } else if (q > .1 && q < .2) { ex = 'talk'; const u = up(q, .1, .125, .175, .2); if (!held) { mx = mix(mx, S + 6, u); my = mix(my, -8 + sin(T * 9) * 1.4, u); } if (sin(T * 14) < 0) ex = 'ok'; }
          if (q > .8 && q < .9) { rb = -max(0, sin(T * 9)) * .3; } // le pied bat la mesure
          if (!held && q > .42 && q < .53 && (floor(T * .13) + floor(L.ph)) % 3 === 2) { const u = up(q, .42, .455, .5, .53); nx = mix(nx, -S - 3, u); ny = mix(ny, -27, u); mx = mix(mx, S + 5, u); my = mix(my, -28, u); nb = u > .4 ? 1 : -1; lean -= .07 * u; hr -= .16 * u; hdy -= u; if (u > .6) ex = 'sing'; } // s'étire
          if (L.kind === 'garde') { hr += sin(T * .45) * .07; lean = -.015; nx = -S + 1; ny = -1; nb = 1; if (sin(T * .45) < -.55) ex = 'look'; }
          const n = floor(T * .13) + floor(L.ph);
          if (!held && q > .64 && q < .78 && n % 3 === 1) { nx = -2 + sin(T * 15) * 1.2; ny = -30.5; nb = 1; hr += .08; ex = 'look'; } // se gratte la tête
          else if (q > .82 && q < .95 && n % 2) { ex = 'laugh'; hr = -.08 + sin(T * 11) * .025; hdy -= abs(sin(T * 11)) * .8; }
        }
        break;
      }
      case 'carry': mx = 14; my = -8.6 + sin(T * 17.2 + .7) * .45; mb = -1; if (ex === 'ok') ex = L.ph % 2 < 1 ? 'smile' : ex; break;
      case 'sit': case 'drink': case 'eat': {
        hy = -17.5; fa = 10; fb = 13; nx = 10.5; ny = -11.4; mx = 15; my = -11.6; lean = .03 + B * .008; hr = sin(T * .8) * .045;
        if (pose === 'drink') {
          const p = (T * .2) % 1, u = up(p, .1, .23, .55, .66); mug = 1; gulp = u > .97 ? max(0, sin(T * 7)) : 0; tip = u; ng = 1;
          nx = 13.5 - u * 3; ny = -13.6 - u * 7.4 - gulp * .5; nb = u > .5 ? 1 : -1; hr = -.27 * u - gulp * .025; lean -= .08 * u; hdy -= gulp * .5;
          pr = ['chope', 0, -.6 - u * .6, -1.05 * u - gulp * .08, .88]; if (u > .8) ex = 'drink'; else if (p > .6 && p < .9) { ex = 'foam'; if (p > .72) { hr = -.06; ny += sin(T * 10) * .5; } }
          if (p > .9 || p < .04) { const w = up((p + .1) % 1, 0, .05, .11, .14); mx = mix(15, 6 + sin(T * 16) * 1.6, w); my = mix(-11.6, -22, w); mb = w > .4 ? 1 : -1; if (w > .5) ex = 'happy'; } // s'essuie d'un revers de manche
          if (joy && (floor(T * .2) + floor(L.ph)) % 3 === 0) { nx = 13.5 + u * 1.5; ny = -13.6 - u * 14 - u * abs(sin(T * 8)) * 1.5; nb = 1; hr = -.08 * u; lean = .03 - .04 * u; gulp = 0; pr = ['chope', 0, -.6 - u * .6, u * sin(T * 4) * .16, .88]; ex = u > .5 ? 'laugh' : 'smile'; } // « santé ! » : chope levée
        } else if (pose === 'eat') {
          const p = (T * .55) % 1, u = up(p, .1, .32, .46, .66), bread = (floor(T * .55) + floor(L.ph)) % 4 === 3; ng = 1; nx = 14.5 - u * 5.6; ny = -12.6 - u * 7; nb = 1; hr = .07 - u * .07; lean += .09 * (1 - u); pr = bread ? ['pain', 1.6, -1.4, -.3 * u] : ['cuillere', 1.4, -2.4, 1.1 - u * 1.9]; if (p > .66) { hdy += abs(sin(T * 9.4)) * .7; mx = 14 + sin(T * 2) * .6; } ex = u > .6 ? 'sing' : p > .5 || p < .1 ? 'chew' : ex; if (p > .5) hdy += sin(T * 15) * .35;
        } else {
          const q = (T * .11) % 1, n = floor(T * .11) + floor(L.ph); // n : un geste différent d'un tour à l'autre
          if (q > .72) { ex = 'laugh'; hr = -.07 + sin(T * 11) * .025; hdy -= abs(sin(T * 11)) * .7; nx -= 1; ny = -12.4 + sin(T * 7) * 1.2; if (n % 2) { ny = -11.4 - abs(sin(T * 8)) * 7; nb = 1; hr -= .08; } } // parfois la main claque la table
          else if (q > .6) {
            if (joy) { const d = abs(sin(T * 11)); nx = 11.6 - d * 3.4; ny = -12 + d * 1.6; nb = -1; mx = 12.6 + d * 3.8; my = -12.8 - d * 2.6; mb = -1; twin = 2; ex = 'laugh'; hr = sin(T * 5.5) * .09; hdy -= d; } // tape des mains en mesure
            else if (n % 3 === 0) { nx = 7.4; ny = -20; nb = 1; hr = -.14; ex = 'sing'; hdy -= .8; } // bâillement, main devant la bouche
          }
          else if (q > .4 && q < .6) { const u = up(q, .4, .44, .55, .6); ex = sin(T * 13) > -.2 ? 'talk' : 'ok'; nx += u * 2; ny -= u * (4 + sin(T * 6) * 1.6); nb = 1; }
          else if (q > .12 && q < .3) { const u = up(q, .12, .16, .26, .3); mx = mix(15, 8.6, u); my = mix(-11.6, -17.6, u); mb = 1; hr += .08 * u; if (u > .5) ex = 'look'; } // menton dans la main
        }
        break;
      }
      case 'work': {
        const a = T * 6; lean = .06 + sin(a) * .03; hr = .06 + sin(a - .5) * .02; sway = sin(a) * .8; sw = sway * .6; ng = 1; mg = 1; flap = sin(a) * .06;
        const q = (T * .14) % 1;
        if (L.kind === 'brasseur') {
          if (q < .62) { const b = T * 3.6; nx = 9 + cos(b) * 4.2; ny = -7.6 + sin(b) * 2; mx = nx + 3; my = ny - 7; lean = .08 + cos(b) * .07; hx += cos(b) * 1.1; fa = -5; fb = 6; pr = ['pagaie', 1.4, -1.6, .28 + cos(b) * .2]; }
          else if (q < .78) { const u = up(q, .62, .66, .74, .78); nx = mix(10, -1 + sin(T * 9) * 3, u); ny = mix(-8, -29, u); nb = 1; mg = 0; mx = S + 3; my = -2; lean = -.04 * u; hr = -.12 * u; ex = 'oh'; } // s'éponge le front
          else { const u = up(q, .78, .84, .94, 1); lean = .06 + .16 * u; hr = .06 + .18 * u; nx = mix(10, 12, u); ny = mix(-8, -13 + sin(T * 8) * 1.6, u); nb = 1; mx = 12; my = -4; ex = u > .7 ? 'blink' : 'smile'; } // hume le moût
        } else if (L.kind === 'cuisinier') {
          if (q < .34) { const u = abs(sin(T * 9.5)); nx = 9; ny = -7.4 - u * 5.4; mx = 15; my = -5; hr = .14; pr = ['couteau', 1, .4, .12 - u * .45]; }
          else if (q < .66) { const b = T * 5; nx = 12 + cos(b) * 3.4; ny = -9 + sin(b) * 1.5; my = -3; mx = 8; pr = ['louche', .4, 1, .15 + cos(b) * .24]; ex = 'smile'; }
          else if (q < .82) { const u = up(q, .66, .72, .78, .82); nx = mix(12, 10.5, u); ny = mix(-9, -25, u); nb = u > .5 ? -1 : 1; mx = 8; my = -3; lean = -.03 * u; hr = -.1 * u; pr = ['louche', 0, 0, mix(.15, -.9, u)]; ex = u > .8 ? 'drink' : u > .2 ? 'chew' : 'smile'; } // goûte
          else { nx = 11 + sin(T * 13) * 1.2; ny = -21 + abs(sin(T * 13)) * 2; nb = 1; mx = 13; my = -5; hr = .12; fx = 'sel'; } // une pincée de sel
        } else if (L.kind === 'tavernier' || L.kind === 'serveur') {
          if (q < .5) { const u = up(q, 0, .1, .42, .5); nx = 13; ny = mix(-7, -10, u); mx = 12; my = mix(-10, -21, u); mb = 1; lean = .05 + .04 * u; hr = .12; fx = u > .7 ? 'verse' : 'cruche'; ex = 'smile'; } // verse à la cruche
          else { mx = 12; my = -9; nx = 10.5 + cos(a) * 2.6; ny = -9.6 + sin(a) * 2; mug = 2; pr = ['torchon', 1, 0, sin(a) * .3]; ex = ex === 'ok' && sin(T * .5) > 0 ? 'smile' : ex; }
        } else if (L.kind === 'valet') { const b = sin(T * 7); lean = .3; hr = .1; hy += 3; fa = -6; fb = 7; nx = 12 + b * 4; ny = 1; mx = 9 - b * 2; my = -1; pr = ['torchon', 1, 1, b * .4]; }
        else { const b = (T * 1.5) % 1, u = b < .7 ? ease(b / .7) : 1 - ease((b - .7) / .3); nx = 13 - u * 1.5; ny = -3 - u * 10; nb = 1; mx = 14; my = -4; lean = .12 - u * .1; pr = ['marteau', 0, -1, 1.35 - u * 1.8]; if (b > .97 || b < .09) fx = 'choc'; }
        break;
      }
      case 'play': { const a = T * 9; play = 1; nx = 1.6 + sin(a) * 1.3; ny = -5 + cos(a) * 2.2; mx = 14 + sin(T * 2.3) * 1.6; my = -12.6 - sin(T * 2.3) * .9; mb = -1; mg = 1; const w = sin(T * 3.1); lean = w * .06; hr = sin(T * 3.1 + .6) * .12; hop = abs(w) * 1.2; hy += hop; fb = 5; rb = -max(0, sin(T * 6.2)) * .45; sw = w * 1.4; sway = w * 1.6; flap = w * .13; ex = (T * .4) % 1 < .6 ? (sin(T * 8) > -.4 ? 'sing' : 'talk') : 'happy'; break; }
      case 'sweep': { const a = sin(T * 4.6); lean = .1 + a * .05; hr = .1 - a * .03; const q = -.3 + a * .3; nx = 9 + a * 3.4; ny = -3.4; mx = nx + 1.6 + sin(q) * 10; my = ny + 1 - cos(q) * 10; fa = -5; fb = 6; sway = a * 1.4; sw = a * 1.5; flap = a * .1; ng = mg = 1; break; }
      case 'angry': { const a = T * 15; ex = sin(T * 2.3) > -.3 ? 'angry' : 'cross'; hr = sin(a) * .05; lean = .06; mx = 13 + sin(a) * 1.8; my = -21 + cos(a) * 2.4; mb = 1; nx = -S + .4; ny = -1.4; nb = 1; fby = -max(0, sin(T * 7)) * 3.4; fb = 6; hdy = -abs(sin(a * .5)) * .6; ng = mg = 1; flap = sin(a) * .06; break; }
      case 'cheer': {
        const a = T * 7, h = abs(sin(a)); hop = h * 2.6; hy -= hop; fay = fby = -max(0, h - .45) * 3.4; ra = rb = h * .16; lean = sin(a) * .03; hr = -.09 + sin(a) * .05; sway = 1.4 - h * 2; sw = sin(a) * .8; flap = cos(a * 2) * .12; ex = h > .25 || L.ph % 2 < 1 ? 'laugh' : 'happy';
        if (opt.item === 'chope' || !opt.item && L.ph % 2 < 1.1) { twin = 1; mg = ng = 1; mx = 14.6 + sin(a * .5) * 2; my = -26.5 - h * 2; mb = 1; nx = -S - 1.6; ny = -3 - h * 5; nb = 1; } // chope levée
        else { const d = abs(sin(T * 11)); nx = 11.6 - d * 3.4; ny = -9.6 + d * 1.6; nb = -1; mx = 12.6 + d * 3.8; my = -10.4 - d * 2.6; mb = -1; twin = 2; }
        break;
      }
      case 'dance': {
        const a = T * 6.6, w = sin(a), h = abs(w), q = (T * .31) % 2, e = min(q % 1, 1 - q % 1), alt = Math.floor(a / Math.PI / 4) % 2; // demi-tour tous les quatre pas
        sq = (q < 1 ? 1 : -1) * (e < .032 ? max(.45, e / .032) : 1); hop = h * 4.4; hy -= hop; lean = sin(a) * .07; hr = -sin(a - .5) * .1; sway = w * 3; sw = w * 2.6; flap = cos(a * 2) * .2; hdy = -h * .4;
        if (w > 0) { fb = 5 + h * 5.4; fby = -h * 8; rb = -h * .55; fa = -2; fay = -max(0, h - .5) * 3; } else { fa = -4 - h * 4.6; fay = -h * 7; ra = h * .7; fb = 3; fby = -max(0, h - .5) * 3; }
        if (alt) { nx = -S - 4; ny = -27 - h * 2; nb = 1; mx = S + 1.4; my = -1.8; mb = -1; } else { mx = S + 6; my = -26 - h * 2; mb = 1; nx = -S + .4; ny = -1.6; nb = 1; }
        ex = (T * .37) % 1 < .6 ? 'laugh' : 'happy'; break;
      }
    }
    // humeur demandée, puis clignement
    if (joy && (ex === 'ok' || ex === 'look')) ex = (T * .21) % 1 < .62 ? 'smile' : (T * .21) % 1 < .86 ? 'happy' : 'laugh';
    if (mad && ex !== 'drink' && ex !== 'chew' && ex !== 'sing') { ex = (T * .27) % 1 < .55 ? 'cross' : 'angry'; hr += sin(T * 13) * .02; }
    const busy = pose === 'drink' && (ex === 'drink' || ex === 'foam');
    if (M.talk > now && !busy) { // parle : la bouche, la tête et une main accompagnent la phrase
      const m = sin(T * 17) + sin(T * 11.3); ex = m > .55 ? 'talk' : m < -1.15 ? 'oh' : mad ? 'angry' : 'smile'; hr += sin(T * 4.6) * .05; hdy += sin(T * 9.2) * .3; lean += sin(T * 2.3) * .015;
      if (!walk && !held && !play) { if (seated) { nx = 12.5 + sin(T * 5.3) * 3; ny = -17 + cos(T * 6.7) * 3; nb = 1; pr = null; ng = 0; mug = 0; } else if (pose === 'idle') { mx = S + 7 + sin(T * 5.3) * 2.4; my = -10 + cos(T * 6.7) * 3.4; mb = 1; } }
    } else if (M.rire > now && !busy) { ex = 'laugh'; hr += -.09 + sin(T * 13) * .03; hdy -= abs(sin(T * 13)) * 1.1; hy += abs(sin(T * 13)) * .5; lean -= .05; }
    if ((ex === 'ok' || ex === 'look' || ex === 'smile' || ex === 'cross') && ((T + sin(T * .73) * 1.4 + 9) % 3.6 < .12 || T % 11.1 > 10.7 && T % 11.1 < 10.82 || T % 11.1 > 10.92 && T % 11.1 < 11.02)) ex = 'blink';
    // transition de pose : on glisse depuis la dernière posture au lieu de sauter
    const V = [hy, lean, hx, hdy, hr, sway, sw, flap, fa, fay, fb, fby, ra, rb, nx, ny, mx, my];
    if (K < 1) { for (let i = 0; i < V.length; i++) V[i] = M.from[i] + (V[i] - M.from[i]) * K; if (K < .5) { pr = null; mug = 0; fx = ''; twin = 0; } }
    M.last = V; [hy, lean, hx, hdy, hr, sway, sw, flap, fa, fay, fb, fby, ra, rb, nx, ny, mx, my] = V;

    // l'ombre reste à terre et se resserre quand le corps quitte le sol
    c.save(); const sk = 1 - (pose === 'dance' || pose === 'cheer' ? hop * .045 : hop * .02); c.scale(L.k * sk * (seated ? 1.12 : 1), L.k); if (seated) c.translate(dir * 4, 0); if (climb) c.rotate(-dir * climb * .83); const kl = LX; LX = 1; shadow(c); LX = kl; c.restore();
    const turn = (t - M.turn) / .2; if (turn >= 0 && turn < 1) sq *= .35 + .65 * ease(turn); // demi-tour
    const face = dir * (sq < 0 ? -1 : 1); LX = face; c.scale(dir * sq * L.k, L.k);
    const up0 = () => { c.save(); c.translate(0, hy); c.rotate(lean); };
    if (L.cape) cape(c, L, hy, seated ? 11 : L.ermine ? 25 : 19, sway);
    if (L.back && !(play && L.back[0] === 'luth') && !(seated && L.back[0] === 'hache')) { up0(); prop(c, L.back[0], L.back[1], L.back[2] - (walk ? hdy : 0), L.back[3] + sway * .025, L.back[0] === 'luth' ? .82 : 1); c.restore(); }
    if (L.back2 && !seated) { up0(); prop(c, L.back2[0], L.back2[1], L.back2[2], L.back2[3] + sway * .03); c.restore(); }
    if (seated) thighs(c, L, hy, true);
    else { leg(c, L, 2.2, hy, fb, fby, true, 1, rb, LEG); leg(c, L, -2, hy, fa, fay, false, 1, ra, LEG); }
    const sy = -15 - br * .7, front = pose === 'carry' || twin;
    up0();
    if (held) { mx = S + 4.4; my = -7 + (walk ? sin(T * 8.6) * 1.2 : 0); if (pose === 'angry') my -= 6; mg = 1; prop(c, held, mx, my, walk ? sin(T * 8.6) * .09 + .05 : .03); }
    if (!play && !front) arm(c, L, S - 3, sy, mx, my, true, mb, mg);
    c.restore();
    if (!seated) { TILT = climb * STEEP * .5; skirt(c, L, hy, fa, fb, sw); TILT = 0; }
    up0(); c.save(); c.scale((1 + B * .013) * TSX, (1 + B * .03) * TSY); torso(c, L); c.restore(); c.restore(); // respiration
    if (seated) thighs(c, L, hy, false);
    up0();
    if (play) { arm(c, L, S - 3, sy, mx, my, true, -1, 1); const X = JX, Y = JY; prop(c, 'luth', 2.4, -5, -.5 + sin(T * 3.1) * .04, 1.05); hand(c, L, X, Y, -.9, true, 1); }
    c.save(); c.translate(hx, HY + hdy + (seated ? .4 : 0)); c.rotate(hr); c.scale(HS, HS); headFull(c, L, ex, flap); c.restore();
    if (pose === 'carry') { const d = opt.item === 'plat'; arm(c, L, S - 3.4, sy, mx, my, true, mb, 0); prop(c, 'plateau', mx + 3.4, my - 4.6, -lean); prop(c, d ? 'plat' : 'chope', mx + 4.6, my - (d ? 9.4 : 12.4) + sin(T * 17.2) * .4, -lean + sin(T * 17.2) * .02, d ? .95 : 1.05); }
    if (twin) { // bras levé devant la tête, ou mains qui battent
      if (twin === 1) { const r = .12 + sin(T * 3.5) * .16; prop(c, 'chope', mx + 1.2, my - 2.4, r, 1.05); foam(c, mx + 1.4, my - 11, T, 4, 7); }
      arm(c, L, S - 3.4, sy, mx, my, true, mb, mg);
      if (twin === 2 && abs(sin(T * 11)) < .35) { c.beginPath(); c.moveTo(18.4, -15.6); c.lineTo(20.8, -18.8); c.moveTo(20, -11.4); c.lineTo(23.8, -12); c.moveTo(18.8, -7.4); c.lineTo(21.6, -5); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ffe9a8'; c.lineWidth = 1.2; c.stroke(); }
    }
    if (mug === 2) prop(c, 'chope', mx + 1, my - 2, .2, .88);
    if (pose === 'eat') prop(c, 'ecuelle', 18, -11.6, -lean, .88);
    if (pose === 'sweep') { const a = sin(T * 4.6); prop(c, 'balai', nx + 1.6, ny + 1, -.3 + a * .3); arm(c, L, S - 3, sy, mx, my, true, -1, 1); }
    if (pr) prop(c, pr[0], nx + pr[1] + (mug === 1 ? 1 : 0), ny + pr[2], pr[3], pr[4]);
    if (mug === 1 && gulp > .5) foam(c, 8, -19.4, T, 2, 5);
    if (fx === 'cruche' || fx === 'verse') { const v = fx === 'verse'; prop(c, 'chope', nx + 2, ny - 1, 0, .92); prop(c, 'cruche', mx + 1, my - 1, v ? 1.05 : .1, 1); if (v) stream(c, mx + 7.4, my - .6, nx + 2.2, ny - 5.4, '#e9a62e', T); }
    arm(c, L, -S + 2.8, sy, nx, ny, false, nb, ng);
    if (fx === 'sel') { c.fillStyle = '#fffaf0'; for (let i = 0; i < 5; i++) { const q = (T * 1.7 + i / 5) % 1; c.fillRect(nx + 2 + (i % 3) * 1.8 - 1.8, ny + 2 + q * 12, 1.3, 1.3); } }
    else if (fx === 'choc') { c.beginPath(); for (let i = 0; i < 5; i++) { const q = -.3 - i * .62; c.moveTo(19 + cos(q) * 3, -1 + sin(q) * 3); c.lineTo(19 + cos(q) * 8, -1 + sin(q) * 8); } c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = '#ffd867'; c.lineWidth = 1.4; c.stroke(); }
    c.restore();
    if (pose === 'angry' || mad) { // bouffées de colère
      for (let i = 0; i < 2; i++) { const p = (T * 1.4 + i * .5) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.arc(-10 - p * 9, (seated ? -55 : -62) - p * 9 + i * 3, 1.6 + p * 3.2, 0, TAU); c.fillStyle = '#fbeedd'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); } c.globalAlpha = 1;
    }
    if (pose === 'sweep') { const a = cos(T * 4.6); if (a > 0) { c.globalAlpha = a * .55; c.fillStyle = '#e2cfa4'; c.beginPath(); c.arc(20, -3, 3, 0, TAU); c.arc(25 + a * 3, -5 - a * 2, 2.2, 0, TAU); c.arc(24, -1.6, 2, 0, TAU); c.arc(30 + a * 3, -3 - a * 3, 1.2, 0, TAU); c.fill(); c.globalAlpha = 1; } }
    if (play) notes(c, 12, -48, T, dir);
    c.restore();
  }

  /* ---------- Portrait ---------- */
  function portrait(ctx, look, size) {
    if (!(size > 0)) return;
    const L = res(look), px = max(8, Math.round(size * scaleOf(ctx))), key = 'P' + L.id + '|' + px; let e = cache.get(key);
    if (!e) e = make(key, 64, 64, px / 64, () => {
      LW = px < 44 ? 1.35 : 1.1; const h = L.hat, tall = h === 'hennin' || h === 'toque' || h === 'bacinet' || h === 'chaperon' || h === 'couronne' || h === 'savant' || h === 'cornette' || h === 'turban', pl = h === 'loup' || h === 'capverte' || h === 'heaume' || h === 'robin' || h === 'plume', songe = h === 'songe' || h === 'mineur' || h === 'pointu' || h === 'turban', large = h === 'large' || h === 'paille' || h === 'coquille' || h === 'chapel', k = h === 'hennin' || songe ? 1.17 : pl ? 1.25 : tall ? 1.3 : large ? 1.36 : 1.42;
      g.beginPath(); g.rect(0, 0, 64, 64); g.clip(); g.translate(h === 'hennin' ? 36 : songe ? 34 : pl ? 36.5 : 31, h === 'hennin' ? 40 : songe ? 39 : pl ? 36.5 : tall ? 34.5 : large ? 31 : 31); g.scale(k, k);
      const S = L.b[0];
      if (L.cape) s('M-8,8Q-17,12 -18,34H18Q17,12 8,8Z', L.cape, () => l('M-12,14Q-15,22 -15,30M12,14Q15,22 15,30', 'rgba(46,14,30,.45)', 1));
      if (L.back2) at(-13, 24, 0, 1.1, PROP.sac[1]); if (L.kind === 'chasseresse') at(-10, 20, .2, 1.1, PROP.arc[1]); if (L.kind === 'conteur') at(18.5, 28, .06, 1, PROP.baton[1]); if (L.kind === 'forgeronne') at(-13, 14, -.5, 1, PROP.masse[1]); if (L.kind === 'nain') at(-15, 16, -.45, 1, PROP.pic[1]); if (L.kind === 'sorciere') at(17, 26, .2, 1.1, PROP.bouquet[1]); if (L.kind === 'ambassadeur') at(17, 27, .2, 1.1, PROP.missive[1]); if (L.kind === 'v_mage') at(19, 30, .08, .95, PROP.lanterne[1]); if (L.kind === 'v_elfe' || L.kind === 'v_rodeur') at(-12, 20, .25, 1.1, PROP.arc[1]); if (L.kind === 'v_traque') at(18, 31, .1, 1, PROP.epieu[1]); if (L.kind === 'v_errant') at(-16, 24, -.2, 1.05, PROP.ecu[1]); if (L.kind === 'v_veilleur') at(-16, 17, -.45, 1, PROP.pic[1]); if (L.kind === 'v_moine') at(16, 24, .2, 1.4, PROP.loupe[1]);
      for (const q of trails(L)) at(q[1], q[2], 0, 1, q[4]);
      g.save(); g.translate(-1.2, 10.4); g.scale(1.3, 1.24); g.translate(0, 17); // carrure d'adulte
      for (const [q, col] of [[1, L.sleeve2], [-1, L.sleeve]]) s(`M${q * (S - 4)},-16.6Q${q * (S + 5)},-15.6 ${q * (S + 5)},-6L${q * (S + 5.4)},6H${q * (S - 2)}Z`, col, () => l(`M${q * (S + 2)},-12Q${q * (S + 1)},-8 ${q * (S + 2.6)},-4`, 'rgba(46,14,30,.4)', .9));
      paintTorso(L); g.restore(); paintHead(L, L.kind === 'voleur' ? 'look' : L.ph % 5 < .8 ? 'happy' : L.ph % 4 < 2 ? 'smile' : 'ok');
      // éclairage de peintre : chaleur en haut à gauche, pénombre en bas à droite
      g.setTransform(px / 64, 0, 0, px / 64, 0, 0); g.globalCompositeOperation = 'source-atop';
      const G = g.createLinearGradient(8, 6, 58, 62); G.addColorStop(0, 'rgba(255,214,140,.2)'); G.addColorStop(.4, 'rgba(255,214,140,0)'); G.addColorStop(.62, 'rgba(34,14,44,0)'); G.addColorStop(1, 'rgba(34,14,44,.34)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64);
      g.globalCompositeOperation = 'source-over';
    });
    e.u = ++tick; ctx.drawImage(e.cv, 0, 0, size, size);
  }

  /* ---------- Icônes (carré 64) ---------- */
  const beer = (x, y, k, col) => at(x, y, 0, k, () => {
    tb('M42,28h6q8,0 8,9v4q0,9 -8,9h-6', '#d3dbe0', 11, 5);
    s('M10,18H44L42,57Q27,61 12,57Z', col, () => { f('M14,24H19L20,54H16Z', 'rgba(255,255,255,.4)'); f(E(28, 44, 2) + E(34, 34, 2) + E(27, 32, 1.6) + E(35, 50, 1.6), 'rgba(255,255,255,.55)'); });
    s('M8,22Q2,12 13,11Q17,3 26,7Q35,2 40,10Q51,11 46,22Q43,28 39,24Q35,31 30,25Q22,32 18,24Q12,28 8,22Z', '#fff7e2');
  });
  const barrel = (x, y, k, col) => at(x, y, 0, k, () => {
    s('M14,6H50Q60,32 50,58H14Q4,32 14,6Z', '#b0713a', () => { l('M23,4Q17,32 23,60M32,4V60M41,4Q47,32 41,60', '#7c4823', 2); f('M0,12H64V19H0ZM0,45H64V52H0Z', '#7d868d'); });
    s(E(32, 32, 11.5), col);
  });
  const flame = (x, y, k) => at(x, y, 0, k, () => { s('M0,-26C4,-16 14,-12 13,2C12,12 6,16 0,16C-7,16 -13,11 -13,2C-13,-6 -7,-8 -6,-15C-2,-13 -1,-18 0,-26Z', '#f0762c'); f('M1,-10C3,-4 8,-2 7,5C6,11 3,13 0,13C-4,13 -7,10 -7,5C-7,0 -2,-3 1,-10Z', '#ffd45a'); });
  const coin = (x, y, r = 11) => { s(E(x, y, r), GOLD); l(E(x, y, r * .66), '#a86f16', 1.8); };
  const leafp = (x, y, rot, k, col = LEAF) => at(x, y, rot, k, () => { s('M0,0C-9,-6 -9,-18 0,-26C9,-18 9,-6 0,0Z', col); l('M0,-3V-19', dk(col, .65), 1.8); });
  const ear = (x, y, rot, k, col, awn) => at(x, y, rot, k, () => {
    if (awn) l('M-6,-14L-13,-34M0,-18V-38M6,-14L13,-34', awn, 2);
    l('M0,30V-10', INK, 6); l('M0,30V-10', dk(col, .9), 3.2);
    for (let i = 0; i < 3; i++) { s(`M0,${6 - i * 11}q-14,-3 -13,-16q12,2 13,12Z`, col, null, 1.8); s(`M0,${6 - i * 11}q14,-3 13,-16q-12,2 -13,12Z`, col, null, 1.8); } s('M0,-20q-7,-7 0,-16q7,9 0,16Z', col, null, 1.8);
  });
  const bedIcon = (cov) => { s(R(5, 12, 7, 44, 2), WOOD); s(R(52, 28, 7, 28, 2), WOOD); s(R(10, 38, 44, 10, 1), WOOD); s(R(12, 25, 17, 13, 5), '#fdf6e4'); s('M24,40V31Q26,25 34,26H48Q54,27 54,34V40Z', cov); };
  const sack = (x, y, k, col, mark) => at(x, y, 0, k, () => { s('M22,14Q16,8 20,6Q32,9 44,6Q48,8 42,14Q58,28 55,48Q54,58 44,58H20Q10,58 9,48Q6,28 22,14Z', col); l('M21,15Q32,19 43,15', '#8a4a26', 4); if (mark) mark(); });
  const crownI = (y = 0, c = GOLD) => { s(`M10,${50 + y}L5,${20 + y}L20,${32 + y}L32,${11 + y}L44,${32 + y}L59,${20 + y}L54,${50 + y}Q32,${56 + y} 10,${50 + y}Z`, c, () => l(`M8,${43 + y}Q32,${49 + y} 56,${43 + y}`, '#a86f16', 2)); s(E(32, 10 + y, 4), '#fff0b8'); s(E(5.6, 19 + y, 3.4), '#fff0b8'); s(E(58.4, 19 + y, 3.4), '#fff0b8'); f(E(32, 40 + y, 4), RED); f(E(19, 40 + y, 3) + E(45, 40 + y, 3), '#3a62a8'); };
  const heartD = 'M32,56C10,40 5,30 6,21C8,8 25,7 32,20C39,7 56,8 58,21C59,30 54,40 32,56Z';
  const starD = 'M32,5L40,23L60,25L45,38L50,58L32,47L14,58L19,38L4,25L24,23Z';
  const cloud = (y, col) => s(`M16,${44 + y}C2,${44 + y} 2,${27 + y} 14,${26 + y}C15,${11 + y} 36,${8 + y} 41,${20 + y}C54,${16 + y} 62,${30 + y} 55,${39 + y}Q52,${44 + y} 46,${44 + y}Z`, col);
  const swordI = (rot) => at(32, 32, rot, 1, () => { s('M-5,-28L0,-36L5,-28V10H-5Z', '#dbe2e6', () => l('M0,-30V10', '#8b959d', 2)); s(R(-14, 9, 28, 7, 3), GOLD); s('M-3.6,16H3.6V26H-3.6Z', '#7a4526'); s(E(0, 30, 5), GOLD); });
  const shield = (a, b, mark) => { s('M8,9Q32,2 56,9V30Q55,50 32,61Q9,50 8,30Z', a, () => { f('M32,0H64V64H32Z', b); if (mark) mark(); }); };
  const lockI = (y = 0) => { l(`M20,${32 + y}V${21 + y}Q20,${8 + y} 32,${8 + y}Q44,${8 + y} 44,${21 + y}V${32 + y}`, INK, 11); l(`M20,${32 + y}V${21 + y}Q20,${8 + y} 32,${8 + y}Q44,${8 + y} 44,${21 + y}V${32 + y}`, '#c3cad0', 5); s(R(11, 29 + y, 42, 29, 5), GOLD); f(E(32, 41 + y, 4.6) + `M30,${42 + y}h4l2,10h-8Z`, INK); };
  const die = (x, y, rot, k, dots) => at(x, y, rot, k, () => { s(R(-14, -14, 28, 28, 5), '#fbf1da'); f(dots.map(d => E(d[0] * 7, d[1] * 7, 2.8)).join(''), '#8c1f2e'); });
  const BTN = '#f3d488';
  const star5 = (x, y, q, col) => at(x, y, 0, q / 27, () => { g.translate(-32, -33); f(starD, col); });
  const ground = col => s('M2,60Q4,52 32,52Q60,52 62,60Z', col);
  const FACE = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [1, -1], [-1, 1]], [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]], [[-1, -1], [1, 1], [1, -1], [-1, 1], [-1, 0], [1, 0]]];
  const bone = n => { s(R(5, 5, 54, 54, 11), '#f6ead0', () => { l('M10,20Q30,14 56,22M8,46Q30,52 58,42', 'rgba(170,120,60,.16)', 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(new Path2D(R(10, 10, 44, 44, 9))); }); for (const [x, y] of FACE[n - 1]) { const X = 32 + x * 14, Y = 32 + y * 14, r = n === 1 ? 8 : 6.2; f(E(X + .9, Y + 1.1, r), 'rgba(255,255,255,.95)'); f(E(X, Y, r), n === 1 ? '#a3241c' : '#3a2320'); f(E(X + 1, Y + 1.6, r * .66), n === 1 ? '#d8432b' : '#6b463a'); } };
  const pomme = (x, y, k, col) => at(x, y, 0, k, () => { s('M0,-9C-6,-15 -16,-11 -15,1C-14,11 -6,16 0,13C6,16 14,11 15,1C16,-11 6,-15 0,-9Z', col); f(E(-7, -3, 2.6, 4.4), 'rgba(255,255,255,.6)'); l('M0,-9Q0,-15 4,-18', INK, 3); s('M2,-14Q8,-20 13,-16Q9,-10 2,-14Z', LEAF, null, 1.8); });
  const ICON = {
    relais() { s('M4,20H60V56H4Z', '#8a5a34', () => l('M4,32H60M22,20V56M42,20V56', '#6b3d20', 2)); s('M10,30L32,44L54,30V50H10Z', '#f4ead2'); l('M10,30L32,44L54,30', INK, 2); s(E(32, 44, 6), '#c2352a'); },
    chai() { s('M10,8Q32,0 54,8Q64,32 54,56Q32,64 10,56Q0,32 10,8Z', '#a5662f', () => l('M6,20Q32,14 58,20M6,44Q32,50 58,44', '#4a4652', 4)); s(E(32, 32, 14), '#c98a45'); s(E(32, 40, 4.5), GOLD); },
    tripot() { s('M8,24H38V54H8Z', '#fdf8ec'); f(E(15, 31, 3.4) + E(23, 39, 3.4) + E(31, 47, 3.4), INK); s('M32,8L56,14L50,40L26,34Z', '#c2352a'); f(E(36, 17, 3) + E(46, 29, 3), '#fdf8ec'); s(E(48, 52, 11, 5), GOLD); s(E(48, 46, 11, 5), GOLD); },
    pommes() { pomme(20, 26, 1, '#d8432b'); pomme(45, 27, .95, '#e8b23a'); pomme(32, 44, 1.15, '#c2352a'); },
    tourbe() { s('M4,44L30,36L60,42V52L34,60L4,54Z', '#4a3020', () => l('M8,50L32,55L58,48M14,46l8,2M40,47l8,-2', '#7a5434', 2)); s('M12,28L34,22L54,28V38L34,45L12,39Z', '#5d3e28', () => { l('M16,34L34,39L52,33', '#8a6240', 2); f('M34,30H60V50H34Z', 'rgba(30,10,20,.25)'); }); s('M22,14L36,10L48,14V22L36,27L22,23Z', '#6e4b30', () => l('M26,18L36,21L46,18', '#9a7048', 2)); l('M20,28l-3,-6M44,26l4,-6', '#8fa04a', 2.4); },
    poisson() { s('M46,32L61,17Q57,32 61,47Z', '#5f8aa0'); s('M22,18Q32,6 42,16Z', '#5f8aa0'); s('M3,34Q18,12 38,20Q50,26 50,32Q48,42 36,47Q16,52 3,34Z', '#8fb8c8', () => { f('M2,38Q24,44 52,34V60H2Z', '#e9efe6'); l('M22,22Q28,33 21,45', '#4f7a90', 2.2); l('M28,28q4,4 0,8M35,26q4,5 0,10M42,28q3,4 0,7', '#4f7a90', 1.8); }); f(E(13, 30, 3.8), '#fff'); f(E(13, 30, 2), INK); },
    friture() { s('M6,34H58Q54,56 32,57Q10,56 6,34Z', '#a8703c', () => l('M8,40Q32,47 56,40', '#d9a468', 2.4)); for (const [x, y, a] of [[18, 28, -.5], [31, 24, .1], [44, 28, .5], [26, 33, -.2], [40, 34, .3]]) at(x, y, a, 1, () => { s('M-3,-13Q5,-8 3,5L7,12L0,9L-6,12L-3,5Q-7,-5 -3,-13Z', '#e8a53c', () => l('M-2,-6l4,2M-3,-1l5,2', '#a8651f', 1.6), 2); f(E(-1.4, -8, 1.2), INK); }); s('M46,42a9,9 0 0,0 15,-7l-9,-3Z', '#ffe14a', null, 2); },
    galette() { s(E(32, 44, 27, 11), '#c9923e'); s(E(32, 34, 26, 11), '#dca650'); s(E(32, 24, 24, 11), '#eebb66', () => f(E(24, 22, 3, 2) + E(38, 26, 3, 2) + E(33, 19, 2.4, 1.6), '#b87a36')); },
    tarte() { s('M4,38Q32,30 60,38L54,54Q32,60 10,54Z', '#d99a4a', () => l('M12,40l3,14M22,39l2,17M32,39v18M42,39l-2,17M52,40l-3,14', '#a8651f', 2)); s(E(32, 34, 29, 13), '#eebb66'); s(E(32, 33, 23, 9), '#d8602a', null, 2); for (const [x, y] of [[18, 33], [27, 29], [38, 29], [46, 33], [36, 36], [26, 37]]) { l(`M${x - 5},${y + 1}Q${x},${y - 6} ${x + 5},${y + 1}`, '#ffd98a', 4); l(`M${x - 5},${y - .6}Q${x},${y - 7.4} ${x + 5},${y - .6}`, '#c2352a', 1.8); } l('M26,14q-4,-4 0,-8M36,14q-4,-4 0,-8', '#fff6dc', 3); },
    chapon() { s('M2,48Q32,42 62,48Q56,59 32,59Q8,59 2,48Z', '#d9dfe4'); s('M46,30L58,18', INK); tb('M44,34L57,20', PARCH, 9, 5); f(E(58, 16, 4) + E(61, 20, 3.6), INK); f(E(58, 16, 2.4) + E(61, 20, 2.2), '#fff'); s('M8,42C6,24 22,14 36,20C50,24 54,36 50,46Q30,54 12,49Q8,47 8,42Z', '#c9752e', () => { f(E(22, 27, 8, 4.4), 'rgba(255,224,160,.65)'); }); s('M26,40Q32,28 43,34Q46,44 36,47Q27,48 26,40Z', '#b5621f', null, 2); leafp(8, 50, -1, .6); leafp(56, 51, 1, .6); },
    four() { s('M5,58V34Q6,8 32,8Q58,8 59,34V58Z', '#b5654a', () => { l('M4,24H60M4,36H60M4,48H60M18,10V24M44,10V24M10,24V36M54,24V36M8,48V58M56,48V58', '#7a3a2c', 2); }); s('M15,52V38Q16,24 32,24Q48,24 49,38V52Z', '#2a1016', () => f(E(32, 54, 17, 15), '#e2602a')); f('M22,52Q20,42 26,34Q28,40 32,30Q37,38 39,36Q44,44 42,52Z', '#ffb347'); s('M20,50Q22,42 32,42Q42,42 44,50Z', '#d99a4a', () => l('M27,44l2,4M33,43l2,4', '#fff0c8', 2)); s(R(10, 50, 44, 7, 2), '#a99a92'); },
    ecurie() { s('M17,60C19,48 13,43 9,42C3,42 1,36 5,32L22,13L23,4L30,10C46,12 56,28 58,60Z', '#a8622f', () => { f('M22,60Q30,40 22,30L40,60Z', 'rgba(60,20,20,.22)'); }); s('M29,8C44,8 60,22 62,60H52C52,42 44,26 33,20Z', '#3f2418'); s('M26,20L31,14L23,8Z', '#3f2418', null, 1.8); f(E(23, 23, 2.6), INK); f(E(22.4, 22.2, .9), '#fff'); f(E(8, 36, 1.6), INK); l('M13,26L20,40L33,26', RED, 3.4); f(E(20, 40, 2.6), GOLD); },
    bains() { for (const x of [18, 32, 46]) l(`M${x},24q-6,-6 0,-11t0,-10`, '#fff6dc', 4); s(E(32, 32, 27, 7), '#8fd0dc'); f(E(18, 30, 5, 3.6) + E(25, 32, 4, 3) + E(46, 31, 5, 3.6), '#fff'); s('M5,32Q32,44 59,32L55,56Q32,63 9,56Z', '#a8703c', () => { l('M14,34l2,26M24,36l1,26M34,36v26M44,36l-1,26M52,34l-2,26', '#6f4426', 2); f('M2,46Q32,56 62,46V52Q32,61 2,52Z', '#8b949c'); }); },
    chapelle() { s('M10,60V24Q12,6 32,3Q52,6 54,24V60Z', '#b9ad9f'); s('M16,56V26Q18,12 32,9Q46,12 48,26V56Z', '#2f5aa0', () => { f('M16,9H32V28H16Z', '#c2352a'); f('M32,28H48V44H32Z', '#c2352a'); f('M16,44H32V58H16Z', '#4f9a5a'); f('M32,44H48V58H32Z', GOLD); }); l('M32,9V56M16,28H48M16,44H48', INK, 2.6); s(E(32, 27, 9), GOLD); s('M32,20l2,5l5,2l-5,2l-2,5l-2,-5l-5,-2l5,-2Z', '#fff6dc', null, 1.4); },
    vitrail() { s(E(32, 32, 29), '#b9ad9f'); const C = ['#d8432b', '#e8b23a', '#2f6ab0', '#4f9a5a']; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8; f(`M32,32L${32 + cos(a) * 24},${32 + sin(a) * 24}L${32 + cos((a + b) / 2) * 25.4},${32 + sin((a + b) / 2) * 25.4}L${32 + cos(b) * 24},${32 + sin(b) * 24}Z`, C[i % 4]); l(`M32,32L${32 + cos(a) * 24},${32 + sin(a) * 24}`, INK, 2.2); } l(E(32, 32, 24), INK, 2.6); l(E(32, 32, 15), INK, 1.8); s(E(32, 32, 7), GOLD); l('M15,22Q20,14 28,12', 'rgba(255,255,255,.75)', 3); },
    girouette() { tb('M32,62V28', '#8b949c', 7, 3); l('M14,50H50', INK, 5); l('M14,50H50', '#8b949c', 2); s(E(32, 50, 4), GOLD); s('M5,36L1,30H12L16,33H52V30L62,35L52,40V37H16L12,41H1Z', '#c98f2e', null, 2); s('M10,24C10,12 22,10 32,12C40,6 50,10 53,17L61,21L58,26L50,27L48,33H43L42,28H26L24,33H19L18,28Q11,28 10,24Z', GOLD); s('M34,12Q38,4 44,9Z', '#c98f2e', null, 1.8); f(E(50, 18, 1.8), INK); l('M56,25l1,-5', '#fff', 2.4); l('M10,22q-6,-2 -4,-7', INK, 2.4); },
    fontaine() { l('M32,22Q20,6 13,32M32,22Q44,6 51,32', '#eafcff', 6); l('M32,22Q20,6 13,32M32,22Q44,6 51,32', '#5fb0d0', 3); s('M27,54L29,24H35L37,54Z', '#b9ad9f'); s('M18,26H46Q43,34 32,34Q21,34 18,26Z', '#cfc4b4'); s(E(32, 19, 5), '#cfc4b4'); s(E(32, 44, 28, 7), '#6fc0d8'); f(E(20, 43, 7, 2) + E(43, 45, 6, 1.6), '#dff6fa'); s('M3,44Q32,56 61,44L57,58Q32,64 7,58Z', '#a89c90', () => l('M18,48v13M32,50v13M46,48v13M4,54Q32,64 60,54', '#6f655c', 2)); },
    trone() { s('M13,58V14Q14,8 20,10L32,2L44,10Q50,8 51,14V58Z', GOLD); s('M19,42V17Q32,8 45,17V42Z', '#a3242e', () => { f(E(26, 22, 1.6) + E(38, 22, 1.6) + E(32, 29, 1.6) + E(26, 36, 1.6) + E(38, 36, 1.6), '#ffd98a'); }); s(R(11, 40, 42, 9, 3), '#c2352a'); s('M7,30H15V58H7ZM49,30H57V58H49Z', '#c98f2e'); s(E(11, 29, 5) + E(53, 29, 5), GOLD); s(R(15, 49, 34, 9, 1), '#8a4a2b'); f(E(32, 7, 2.6), RED); },
    mai() { ground('#6f9a4a'); tb('M32,58V8', '#f1e2bd', 8, 4.6); for (const [x, col] of [[6, '#d8432b'], [16, GOLD], [48, '#3a86c8'], [58, '#d8432b']]) { l(`M32,14Q${32 + (x - 32) * .3},34 ${x},50`, INK, 5.4); l(`M32,14Q${32 + (x - 32) * .3},34 ${x},50`, col, 3); } s(E(32, 16, 13, 5.4), '#5f8a3a'); for (const [x, y, q] of [[21, 16, 0], [27, 20, 1], [34, 20.6, 2], [42, 17, 0], [32, 6, 1]]) s(E(x, y, 3.4), ['#ffe3ee', '#d8432b', '#ffd45a'][q], null, 1.6); },
    jean() { flame(32, 32, 1.5); for (const [a, b] of [[-1.15, '#7a4a28'], [1.15, '#94602f']]) at(32, 52, a, 1, () => { s(R(-4.5, -25, 9, 50, 3), b); s(E(0, -25, 4.5, 2.6), '#e0b87a', null, 1.8); }); f(E(9, 14, 1.8) + E(54, 10, 2) + E(50, 26, 1.5) + E(13, 30, 1.4), '#ffb347'); },
    vendange() { s('M4,34H36L32,58H8Z', '#b98350', () => l('M4,42H36M6,50H34M12,34V58M20,34V58M28,34V58', '#7a4f24', 1.8)); pomme(13, 28, .62, '#d8432b'); pomme(27, 27, .62, '#e8b23a'); s('M35,46C33,34 43,30 48,33C54,30 63,35 61,46C60,57 53,59 48,58C42,59 36,56 35,46Z', '#e8792c', () => l('M42,34Q38,46 43,57M48,33V58M54,34Q58,46 53,57', '#a84a1a', 2.2)); s('M46,33L45,25L51,24L51,33Z', '#6f8a3a', null, 2); ear(46, 22, .25, .62, '#ffd45a', '#e0a838'); ear(54, 24, .5, .55, '#f0c24a', '#d99a2a'); },
    noel() { s('M27,50H37V61H27Z', '#7a4a28'); s('M8,53Q18,46 20,38L14,40Q22,30 24,24L19,25Q28,16 32,7Q36,16 45,25L40,24Q42,30 50,40L44,38Q46,46 56,53Q32,59 8,53Z', '#2f6b45', () => { l('M16,41Q26,45 34,40M20,27Q30,31 38,26M12,52Q30,56 46,49', '#eef6fb', 3.4); }); f(E(26, 34, 2.8) + E(39, 45, 3), RED); f(E(37, 32, 2.6) + E(22, 48, 2.8), GOLD); star5(32, 8, 9.4, INK); star5(32, 8, 7.2, '#ffd45a'); },
    coupe() { l('M16,14Q2,14 6,26Q9,34 20,34M48,14Q62,14 58,26Q55,34 44,34', INK, 8); l('M16,14Q2,14 6,26Q9,34 20,34M48,14Q62,14 58,26Q55,34 44,34', GOLD, 4); s('M20,58Q21,51 28,49V40H36V49Q43,51 44,58Z', GOLD); s('M14,8H50Q51,36 32,42Q13,36 14,8Z', GOLD, () => f('M18,8H24Q23,26 29,38Q17,30 18,8Z', 'rgba(255,255,255,.55)')); star5(33, 23, 8, '#a86f16'); s(R(15, 56, 34, 6, 1.6), '#7a3a22'); },
    cygne() { s('M4,46Q32,58 60,46V60H4Z', '#2f6a92', () => l('M8,53q6,-4 12,0t12,0t12,0t12,0', '#9fd4e4', 2.2)); s('M14,38C22,30 34,30 44,34C52,30 58,26 61,24C62,42 52,54 34,53C20,53 12,48 14,38Z', '#fdfaf2', () => l('M28,40Q42,44 56,34M30,46Q42,49 52,42', '#a9b6c6', 2)); s('M14,42C6,30 24,26 20,15C18,10 13,11 11,15L4,17Q6,7 15,5C28,3 30,16 24,25C19,32 22,36 25,40Z', '#fdfaf2'); s('M11,12L2,17L10,18.6Z', '#e8792c', null, 1.8); f(E(15.6, 11, 1.7), INK); },
    calendrier() { s(R(6, 10, 52, 50, 4), PARCH, () => { f('M0,0H64V24H0Z', '#c2352a'); g.fillStyle = '#8a6a4a'; for (let i = 0; i < 12; i++) if (i !== 6) g.fillRect(12 + i % 4 * 11, 30 + (i / 4 | 0) * 10, 6, 5.4); }); star5(38, 43, 8, INK); star5(38, 43, 6, GOLD); for (const x of [18, 46]) { l(`M${x},4V16`, INK, 7); l(`M${x},5V15`, '#c9ced2', 3.4); } },
    des1() { bone(1); }, des2() { bone(2); }, des3() { bone(3); }, des4() { bone(4); }, des5() { bone(5); }, des6() { bone(6); },
    orge() { ear(18, 39, -.3, .8, '#f0c24a', '#d99a2a'); ear(44, 38, .22, .95, '#ffd866', '#e0a838'); s('M20,49h24l1,7h-26Z', RED); },
    ble() { sack(0, 0, 1, '#ead9b0', () => { l('M32,50V28', '#a8741e', 2.6); f(E(27, 30, 3, 5) + E(37, 30, 3, 5) + E(27, 39, 3, 5) + E(37, 39, 3, 5) + E(32, 24, 3, 5), '#cf9426'); }); },
    seigle() { ear(33, 37, .12, 1.05, '#c98f54'); s('M20,50h24l1,7h-26Z', '#4f83b8'); },
    avoine() { tb('M32,60Q30,36 36,8', '#b9a55c', 5.6, 2.6); for (const [x, y, q] of [[33, 40, -1], [33, 36, 1], [33, 25, -1], [34, 21, 1]]) { l(`M${x},${y}q${q * 8},-8 ${q * 15},-3`, INK, 4.4); l(`M${x},${y}q${q * 8},-8 ${q * 15},-3`, '#b9a55c', 1.8); s(E(x + q * 15, y + 5, 6.4, 9.6), '#f7e6ae', null, 2); } s(E(37, 9, 4.6, 7.6), '#efdca0'); },
    houblon() { tb('M32,14Q34,6 42,4', '#5f8a30', 6, 3); leafp(28, 16, -1.25, .85, '#5f9438'); s('M32,60C14,50 10,30 20,16Q32,8 44,16C54,30 50,50 32,60Z', '#a6cf56'); l('M17,26Q24,34 32,25Q40,34 47,26M15,38Q23,46 32,37Q41,46 49,38M21,50Q27,54 32,48Q37,54 43,50', '#55812c', 2.6); },
    gruit() { leafp(30, 40, -.75, 1.2, '#7ea24a'); leafp(34, 40, .75, 1.2, '#5d8a52'); leafp(32, 40, 0, 1.35, '#8fb656'); tb('M32,38L25,58M32,38L32,60M32,38L40,58', '#6f8a3a', 5.4, 2.4); s(R(23, 39, 18, 7, 3), '#d9a86a'); f(E(14, 20, 3.4) + E(50, 20, 3.4), '#b06ac0'); },
    miel() { s('M14,22H50Q58,38 48,57Q32,61 16,57Q6,38 14,22Z', '#f0a526', () => { f('M12,20H52V28Q48,38 43,29Q38,46 32,30Q26,36 22,29Q16,34 12,28Z', '#ffd868'); }); s(R(12, 14, 40, 9, 3), '#d9a86a'); o('M40,17L54,3', '#b98350', 3); s('M22,40h20v11h-20Z', PARCH); f(E(32, 45.5, 4, 3), '#7a4a1e'); },
    baies() { leafp(34, 20, 1.1, .9); leafp(30, 20, -1, .8, '#5d8a42'); s(E(20, 40, 13), '#c92f45'); s(E(44, 38, 13), '#7a2f78'); s(E(32, 48, 12.5), '#e04a54'); f(E(16, 35, 3) + E(40, 33, 3) + E(28, 43, 3), 'rgba(255,255,255,.75)'); },
    epices() { s('M6,34H58Q56,56 40,58H24Q8,56 6,34Z', '#3a62a8', () => l('M8,44H56', GOLD, 3)); s('M10,34Q18,12 32,13Q46,12 54,34Z', '#d9581f', () => f(E(26, 25, 1.8) + E(36, 21, 1.8) + E(42, 29, 1.8) + E(20, 31, 1.8), '#ffc04a')); at(46, 16, .5, 1, () => { s(R(-4, -13, 8, 26, 3), '#8a4a26'); }); at(19, 13, 0, 1, () => { s('M0,-9L2.6,-3L9,-2.6L4,1.6L6,8L0,4.4L-6,8L-4,1.6L-9,-2.6L-2.6,-3Z', '#7a4420'); }); },
    viande() { o('M44,42L55,53', '#fbf1da', 6); s(E(55, 57, 4) + E(59, 52, 4), '#fbf1da'); s('M45,45C36,54 12,50 7,33C4,16 20,5 34,8C52,12 56,32 45,45Z', '#b8432c'); s('M36,34C32,40 20,38 17,29C15,20 24,15 31,18C40,21 41,29 36,34Z', '#f0a08a'); s(E(28, 27, 4.4), '#fbf1da'); },
    legumes() { tb('M22,20Q14,8 8,10M24,20Q24,6 20,4M26,20Q32,10 36,10', '#6fa03c', 8, 4); s('M14,22Q24,14 34,22Q34,44 24,60Q14,44 14,22Z', '#ee8a2c', () => l('M14,30h8M26,37h8M16,43h6', '#b85a16', 2.4)); s('M34,30Q46,20 57,32Q61,50 47,56Q32,52 34,30Z', '#efe4ec', () => f('M30,20H64V38Q46,44 30,38Z', '#a54a8a')); tb('M45,26Q44,18 50,13', '#6fa03c', 7, 3); },
    fromage() { s('M4,34L42,10Q58,16 60,34Z', '#ffe08a'); s('M4,34H60V54H4Z', '#f4bc3a'); s(E(20, 45, 5), '#c98a1e', null, 2); s(E(42, 43, 4), '#c98a1e', null, 2); s(E(41, 24, 5, 3.4), '#e0a02c', null, 2); },
    soupe() { l('M22,20q-5,-5 0,-10M33,18q-5,-6 0,-12M44,20q-5,-5 0,-10', '#fff3d6', 3.4); s(E(32, 32, 27, 9), '#a8703c'); f(E(32, 32, 22, 6), '#e08a2e'); f(E(24, 31, 4, 2.4) + E(40, 33, 4, 2.4), '#7fae45'); f(E(33, 30, 3.6, 2), '#f4552e'); s('M5,33Q32,46 59,33Q58,54 42,58H22Q6,54 5,33Z', '#b9793f'); },
    tartine() { s('M8,26Q2,12 18,11H44Q60,12 54,26V50Q53,55 47,55H15Q9,55 8,50Z', '#c9803a'); f('M14,26Q9,17 20,17H42Q53,17 48,26V47Q47,49 44,49H18Q14,49 14,47Z', '#f2d196'); s('M14,34L36,20L52,34L30,46Z', '#ffc93e'); f(E(28, 33, 3) + E(38, 32, 2.4), '#d08e1c'); },
    ragout() { l('M24,16q-4,-5 0,-10M38,16q-4,-5 0,-10', '#fff3d6', 3.4); s(E(9, 34, 5, 6), '#5b6066'); s(E(55, 34, 5, 6), '#5b6066'); s('M9,28H55V44Q54,58 40,58H24Q10,58 9,44Z', '#6d747b'); s(E(32, 27, 23, 9), '#6d747b'); f(E(32, 27, 18.6, 6), '#8a4420'); s(E(25, 26, 6, 4), '#c26a3a', null, 2); f(E(38, 27, 5, 3), '#ee8a2c'); f(E(33, 23.5, 3, 1.8), '#7fae45'); },
    tourte() { s('M6,34Q8,14 32,14Q56,14 58,34Z', '#e0a04a'); l('M32,18v8M22,21l3,7M42,21l-3,7', '#8a4a1e', 3); s('M3,34q4,-6 9,-2q5,-5 10,-1q5,-4 10,0q5,-4 10,1q5,-4 10,2q8,-2 9,2q-1,6 -6,6H9q-6,-1 -6,-8Z', '#c9803a'); s('M9,41H55L50,55H14Z', '#8f6a50'); leafp(33, 17, .5, .5); },
    roti() { s(E(32, 48, 29, 9), '#d5dade'); s('M10,40C6,20 24,10 38,14C54,18 58,34 52,44Q32,52 10,40Z', '#b5561f'); l('M20,24Q28,18 38,20M17,32Q30,25 46,29', '#ffc24a', 4); f('M12,40Q20,36 24,43Q34,38 38,45L28,49Z', '#f0a526'); o('M50,24L57,14', '#fbf1da', 4); s(E(58, 11, 4), '#fbf1da'); f(E(13, 45, 4) + E(50, 46, 4), '#7fae45'); },
    comptoir() { s('M6,34H58V58H6Z', '#8f5a30', () => l('M23,40V60M41,40V60', '#5f381c', 2.4)); s(R(2, 28, 60, 8, 2), '#c98a4e'); beer(8, 3, .44, '#f0b03a'); at(46, 16, 0, 1, () => { s(R(-10, -12, 20, 23, 4), '#b0713a', () => f('M-10,-7H10V-4H-10ZM-10,4H10V7H-10Z', '#6b747c')); }); },
    salle() { s(R(3, 24, 58, 9, 2), '#c98a4e'); s('M12,33H19L16,58H9ZM45,33H52L55,58H48Z', '#8f5a30'); s(R(23, 44, 18, 6, 2), '#c98a4e'); l('M27,51V58M37,51V58', INK, 4.4); beer(23, 2, .37, '#f0b03a'); at(48, 24, 0, 1, () => { s('M-3,0V-9H3V0Z', '#fdf6e4'); flame(0, -12, .3); }); },
    cuisine() { flame(20, 52, .55); flame(44, 52, .55); flame(32, 50, .65); s('M8,20H56V32Q55,46 42,46H22Q9,46 8,32Z', '#5f666d'); s(R(4, 15, 56, 7, 3), '#7d858c'); l('M24,11q-4,-4 0,-8M38,11q-4,-4 0,-8', '#fff3d6', 3.2); },
    brasserie() { s('M12,26Q12,10 30,9V4H36V9Q52,10 52,26V54Q32,62 12,54Z', '#cf7238', () => { f('M10,30H54V34H10ZM10,46H54V50H10Z', '#8e4420'); f('M17,18Q18,13 24,12L22,52H17Z', 'rgba(255,230,180,.45)'); }); o('M52,20Q62,20 60,36', '#cf7238', 4); s(E(32, 40, 5), GOLD); },
    cave() { s('M4,60V30Q5,4 32,4Q59,4 60,30V60Z', '#8d8580'); f('M11,60V31Q12,12 32,12Q52,12 53,31V60Z', '#3a2830'); for (const [x, y] of [[21, 48], [43, 48], [32, 30]]) { s(E(x, y, 11), '#b0713a'); l(E(x, y, 6.4), '#6b3c1c', 2); } },
    reserve() { s(R(4, 40, 56, 6, 1), WOOD); s('M10,46h6v14h-6ZM48,46h6v14h-6Z', WOOD); sack(3, 12, .46, '#ead9b0'); s('M34,40V28L56,18V40Z', '#f4bc3a'); f(E(43, 33, 2.6) + E(51, 29, 2.4), '#c98a1e'); o('M17,10V2', '#c9a870', 2); s('M10,8Q17,4 24,8Q24,13 17,14Q10,13 10,8Z', '#b8432c'); },
    dortoir() { s(R(4, 4, 6, 56, 2), WOOD); s(R(54, 4, 6, 56, 2), WOOD); for (const [y, col] of [[16, '#c2452f'], [40, '#3f6a9a']]) { s(R(9, y + 7, 46, 6, 1), WOOD); s(R(11, y - 3, 13, 10, 4), '#fdf6e4'); s(`M22,${y + 8}V${y + 1}Q24,${y - 3} 30,${y - 3}H46Q53,${y - 2} 53,${y + 4}V${y + 8}Z`, col); } },
    chambre() { bedIcon('#7a3f86'); s('M44,4A10,10 0 1 0 55,17A9,9 0 0 1 44,4Z', '#ffe08a'); },
    scene() { s('M3,50H61V60H3Z', '#a86c3a'); f('M8,8H56V50H8Z', '#4a1f2a'); at(27, 37, -.9, 1, () => { o('M8,0H24', '#7a4a28', 4); s('M10,0C2,-13 -14,-12 -14,0C-14,12 2,13 10,0Z', '#e39a42'); f(E(-3, 0, 3.6), '#5a2c18'); }); s('M3,4H20Q20,30 6,50H3Z', RED); s('M61,4H44Q44,30 58,50H61Z', RED); s('M2,3H62V10Q54,18 47,11Q39,19 32,11Q25,19 17,11Q10,18 2,10Z', '#b2301f'); },
    jardin() { leafp(24, 38, -.7, 1.05, '#5d8a42'); leafp(40, 38, .7, 1.05, '#5d8a42'); leafp(32, 38, 0, 1.3, '#8fb656'); s(E(14, 16, 4), '#e86a8a'); s(E(50, 16, 4), '#ffd24a'); s('M13,40H51L46,60H18Z', '#c4663a'); s(R(9, 35, 46, 8, 2), '#d97a48'); },
    jeux() { die(23, 40, -.2, 1.15, [[-1, -1], [1, 1], [0, 0], [1, -1], [-1, 1]]); die(46, 20, .35, .9, [[-1, -1], [1, 1]]); },
    bureau() { s('M6,42H46V52Q46,58 40,58H12Q6,58 6,52Z', '#3f4a6a'); s(R(12, 34, 28, 9, 2), '#5a688c'); f(E(26, 37, 9, 2), '#1c1418'); at(26, 40, .55, 1, () => { s('M0,-2C-10,-16 -6,-36 6,-46C14,-32 12,-14 3,-6Z', '#f7ead0'); l('M1,0Q0,-22 5,-40', '#a88a5a', 2.2); }); },
    village() { s('M40,30L50,18L61,30V56H40Z', '#d9b98a'); s('M36,31L50,12L63,31Z', '#8a4a2c'); s('M8,30H42V58H8Z', '#f3e3bd', () => l('M8,42H42M14,30L14,58M36,30V58', '#7a4a28', 3)); s('M2,32L25,7L48,32Z', '#c9552f'); s('M20,58V44Q25,38 30,44V58Z', '#6b3c1c'); f('M47,38h7v7h-7Z', '#ffd45a'); },
    guilde() { o('M32,8V54', GOLD, 4); s('M18,60Q20,52 32,52Q44,52 46,60Z', GOLD); o('M8,17Q32,10 56,17', GOLD, 4); s(E(32, 9, 5), GOLD); l('M10,18L4,38M10,18L20,38M54,18L44,34M54,18L62,34', '#f7e6b0', 2.2); s('M1,37H23Q21,47 12,47Q3,47 1,37Z', '#c3cad0'); s('M41,33H63Q61,43 52,43Q43,43 41,33Z', '#c3cad0'); s(E(12, 34, 5, 4), '#ffd45a'); },
    eglise() { s('M20,60V26L32,14L44,26V60Z', '#cfc6b8'); s('M5,60V40L20,34V60ZM59,60V40L44,34V60Z', '#b9afa2'); s('M17,28L32,10L47,28Z', '#4f6a94'); o('M32,11V2M28,5H36', GOLD, 2.2); s('M26,60V50Q32,42 38,50V60Z', '#6b3c1c'); s(E(32, 34, 5.4), '#5fa8d8'); f('M10,46h4v7h-4ZM50,46h4v7h-4Z', '#3a62a8'); },
    couronne() { shield('#2f4a86', '#2f4a86', () => {}); at(32, 32, 0, .68, () => { g.translate(-32, -32); crownI(); }); },
    enseigne() { o('M8,60V6M8,12H56M10,28Q22,26 24,13', '#7f8a94', 4); l('M22,14V25M50,14V25', INK, 3); s('M14,25H58V46Q56,58 36,58Q16,58 14,46Z', '#b0713a'); at(24, 28, 0, .42, () => beer(0, 0, 1, '#f0b03a')); },
    chopes() { for (const [x, y, k] of [[34, 6, .8], [2, 18, .8]]) at(x, y, 0, k, () => { tb('M30,20q12,-2 11,10q-1,11 -12,10', '#c3cad0', 9, 4); s('M5,14H31L34,52H2Z', '#c9d1d6', () => { f('M0,22H36V26H0ZM0,42H36V46H0Z', '#8b959d'); f('M8,14H12V52H7Z', 'rgba(255,255,255,.7)'); }); s('M4,14Q18,2 32,14Z', '#dfe5e8'); s(E(18, 6, 3), '#c9d1d6'); }); },
    torches() { o('M32,2V18', '#8b959d', 3); s('M6,34Q32,52 58,34L55,42Q32,58 9,42Z', '#8b959d'); l('M32,16L10,36M32,16L54,36', INK, 3); for (const x of [11, 32, 53]) { const y = x === 32 ? 42 : 35; s(R(x - 4, y - 11, 8, 12, 2), '#fdf6e4'); flame(x, y - 16, .4); } },
    paille() { s('M6,24Q32,14 58,24V52Q32,62 6,52Z', '#e8bd4e', () => { l('M10,30L22,27M28,32L40,28M44,34L55,31M12,42L24,44M30,40L42,44M46,46L55,43M16,50L28,52M34,51L46,52', '#b07f22', 2.6); }); tb('M20,19V57M44,19V57', '#b5562c', 7, 3.4); o('M8,22L2,14M16,19L13,9M50,19L55,10', '#e8bd4e', 2); },
    tapisserie() { s('M9,10H55V54L47,48L40,56L32,48L24,56L17,48L9,54Z', '#9a2438', () => { l('M14,14H50V46M14,14V46', GOLD, 2.6); }); f('M32,18L38,28H26ZM32,42L38,32H26ZM20,30L25,25V35ZM44,30L39,25V35Z', GOLD); f(E(32, 30, 3), '#6fa8d8'); o('M4,9H60', '#a9713f', 4); s(E(4, 9, 3.4), GOLD); s(E(60, 9, 3.4), GOLD); },
    cheminee() { s('M8,16H56V60H8Z', '#a59b92', () => l('M8,26H18M8,38H16M8,50H16M46,26H56M48,38H56M48,50H56M13,16V26M51,16V26', '#6f655f', 2)); s('M17,60V38Q18,26 32,26Q46,26 47,38V60Z', '#33201f'); flame(32, 47, .72); o('M22,57H42', '#7a4526', 4); s(R(3, 9, 58, 9, 2), WOOD); },
    verrou() { s('M6,30Q6,12 22,12H42Q58,12 58,30Z', '#a8652f', () => f('M14,8H20V32H14ZM44,8H50V32H44Z', '#7d868d')); s('M6,29H58V56H6Z', '#93552a', () => f('M14,28H20V58H14ZM44,28H50V58H44Z', '#7d868d')); for (const x of [17, 32, 47]) { s(R(x - 5, 28, 10, 12, 2), GOLD, null, 2.2); f(E(x, 33, 1.8) + `M${x - 1},33h2v5h-2Z`, INK); } },
    blason() { shield('#c2302a', '#2f4a86', () => { l('M32,0V64', GOLD, 4); l('M0,31H64', GOLD, 4); }); f('M20,13l2.4,6l6,.4l-4.6,4l1.6,6l-5.4,-3.4l-5.4,3.4l1.6,-6l-4.6,-4l6,-.4Z', GOLD); at(43, 43, 0, .26, () => { g.translate(-32, -32); f('M10,50L5,20L20,32L32,8L44,32L59,20L54,50Z', GOLD); }); f(E(43, 20, 4.4), PARCH); f('M18,38h8v4h-3v8h-4v-8h-3v-4Z', PARCH); },
    coin() { s(E(32, 32, 27), '#e8b23a'); l(E(32, 32, 20), '#a86f16', 3); at(32, 33, 0, .5, () => { g.translate(-32, -34); f('M10,50L5,20L20,32L32,8L44,32L59,20L54,50Z', '#9a6210'); }); l('M14,22Q19,13 28,11', '#fff3c4', 4); },
    renown() { at(32, 32, 0, 1, () => { for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const a = .5 + i * .52; at(q * sin(a) * 23, cos(a) * 23, q * (Math.PI - a + 1.1), .68, () => { s('M0,8C-9,2 -7,-12 0,-18C7,-12 9,2 0,8Z', '#93bd50', null, 2); }); } }); at(32, 30, 0, .6, () => { g.translate(-32, -32); s(starD, '#ffc93e'); }); },
    moral() { s(E(32, 32, 27), '#ffc93e'); f(E(23, 26, 3.6, 5) + E(41, 26, 3.6, 5), INK); f('M15,36Q32,42 49,36Q47,52 32,52Q17,52 15,36Z', '#7a1f22'); f('M17,38Q32,43 47,38L46,42Q32,47 18,42Z', '#fff'); f(E(13, 34, 4, 3) + E(51, 34, 4, 3), 'rgba(230,80,50,.45)'); },
    people() { s('M34,58Q34,38 47,38Q61,38 61,58Z', '#3f6a9a'); s(E(47, 26, 10), '#e0a77c'); s('M37,24Q37,13 48,14Q58,15 57,24Q48,19 37,24Z', '#5a3620'); s('M3,60Q3,38 22,38Q41,38 41,60Z', '#c2452f'); s(E(22, 24, 12.5), '#f3c9a2'); s('M9,24Q8,9 23,10Q36,11 35,23Q24,16 9,24Z', '#c98a3a'); },
    clock() { s('M14,4H50V11H14ZM14,53H50V60H14Z', WOOD); s('M18,11H46Q46,25 35,32Q46,39 46,53H18Q18,39 29,32Q18,25 18,11Z', '#dcebf0'); f('M22,20H42Q39,26 32,31Q25,26 22,20ZM32,33V44Q42,46 43,52H21Q22,46 32,44Z', '#e8b23a'); l('M32,30V46', '#e8b23a', 2.4); },
    barrel() { barrel(0, 0, 1, GOLD); },
    mug() { beer(3, 1, 1, '#f0a92e'); },
    heart() { s(heartD, '#e0402f'); f(E(18, 20, 5, 4), 'rgba(255,255,255,.65)'); },
    anger() { s('M32,3L39,16L53,9L50,24L63,31L50,39L55,54L40,48L32,62L25,48L9,54L14,39L1,31L14,24L11,9L25,16Z', RED); l('M20,24L28,29M44,24L36,29', '#fff3d6', 4.6); f(E(25, 33, 3) + E(39, 33, 3), '#fff3d6'); l('M23,45Q32,37 41,45', '#fff3d6', 4.6); },
    sleep() { for (const [x, y, k] of [[22, 40, 1.15], [46, 17, .75]]) at(x, y, 0, k, () => { const z = 'M-14,-14H14L-14,14H14'; tb(z, '#a9c8f0', 14, 7); }); },
    broom() { at(32, 32, .7, 1, () => { o('M0,-36V8', '#b98350', 4.6); s('M-7,6H7Q15,18 15,32Q0,37 -15,32Q-15,18 -7,6Z', '#e8bd4e', () => l('M-6,14L-9,34M0,14V35M6,14L9,34', '#a87a2c', 2.4)); l('M-8.6,11H8.6', RED, 5); }); },
    sword() { swordI(.75); },
    note() { o('M24,48V13L50,7V42', GOLD, 4.6); tb('M25,18L49,12', GOLD, 11, 5.6); s(E(17, 49, 9.6, 7.6), GOLD); s(E(43, 43, 9.6, 7.6), GOLD); },
    hammer() { at(32, 32, .7, 1, () => { o('M0,30V-10', '#b98350', 6); s('M-19,-26H13L20,-18L13,-9H-19Z', '#b9c0c6'); }); },
    book() { s('M5,12Q20,6 32,14Q44,6 59,12V54Q44,48 32,56Q20,48 5,54Z', '#8c2f28'); s('M10,10Q22,6 32,14V50Q22,43 10,47Z', '#fbf1da'); s('M54,10Q42,6 32,14V50Q42,43 54,47Z', '#fbf1da'); l('M15,19Q22,17 27,20M15,27Q22,25 27,28M15,35Q22,33 27,36M37,20Q42,17 49,19M37,28Q42,25 49,27M37,36Q42,33 49,35', '#a88a5a', 2.6); },
    cart() { sack(13, 0, .55, '#ead9b0'); o('M48,38L61,28', WOOD, 4); s('M4,22H50L46,44H9Z', '#a86c3a', () => l('M4,32H50', '#6b3c1c', 2.6)); s(E(28, 47, 13), '#8f5a30'); f(E(28, 47, 8), '#3a2420'); l('M28,37V57M18,47H38M21,40L35,54M35,40L21,54', '#c98a4e', 2.8); s(E(28, 47, 3.6), GOLD); },
    scroll() { s('M14,10H50V52H14Z', '#f6e8c4'); l('M21,22H43M21,30H43M21,38H36', '#8a6a42', 3); s(R(7, 4, 50, 10, 5), '#e3cd98'); s(R(7, 49, 50, 10, 5), '#e3cd98'); s(E(43, 43, 6), RED); },
    gear() { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = (r, b) => `${(32 + cos(a + b) * r).toFixed(1)},${(32 + sin(a + b) * r).toFixed(1)}`; d += (i ? 'L' : 'M') + q(20, -.26) + 'L' + q(28, -.18) + 'L' + q(28, .18) + 'L' + q(20, .26); } s(d + 'Z', '#c3cad0'); s(E(32, 32, 8), '#4a3230'); },
    star() { s(starD, '#ffc93e'); },
    lock() { lockI(); },
    bed() { bedIcon('#c2452f'); },
    skull() { s('M32,5C12,5 5,20 8,33Q10,41 18,43V54Q32,60 46,54V43Q54,41 56,33C59,20 52,5 32,5Z', '#f3ead6'); f(E(21, 30, 6.4, 7) + E(43, 30, 6.4, 7) + 'M32,37l4,7h-8Z', INK); l('M26,49V55M32,50V57M38,49V55', INK, 2.6); },
    crown() { crownI(); },
    pause() { s(R(13, 10, 14, 44, 4), BTN); s(R(37, 10, 14, 44, 4), BTN); },
    play() { s('M15,11Q15,6 20,8L52,28Q56,32 52,36L20,56Q15,58 15,53Z', BTN); },
    fast() { s('M7,14Q7,9 12,12L32,28V14Q32,9 37,12L58,29Q61,32 58,35L37,52Q32,55 32,50V36L12,52Q7,55 7,50Z', BTN); },
    fastest() { for (const x of [2, 21, 40]) s(`M${x},16Q${x},11 ${x + 4},14L${x + 20},29Q${x + 23},32 ${x + 20},35L${x + 4},50Q${x},53 ${x},48Z`, BTN); },
    sound() { s('M6,23H18L34,9V55L18,41H6Z', BTN); tb('M42,23Q48,32 42,41M49,15Q61,32 49,49', BTN, 8.6, 4.4); },
    music() { at(30, 34, -.8, 1, () => { o('M10,0H32', '#7a4a28', 5); s('M30,-6L39,-8V8L30,6Z', '#7a4a28'); s('M15,0C5,-18 -22,-17 -22,0C-22,17 5,18 15,0Z', '#e39a42'); f(E(-3, 0, 5), '#5a2c18'); l('M-15,-3H33M-15,3H33', '#fff0c8', 1.6); }); },
    chart() { s(R(8, 36, 12, 20, 2), '#4f83b8'); s(R(26, 25, 12, 31, 2), GOLD); s(R(44, 10, 12, 46, 2), '#7fa545'); tb('M4,59H60', PARCH, 6, 2.4); },
    plus() { s('M25,8H39V25H56V39H39V56H25V39H8V25H25Z', '#8dbb4c'); },
    check() { tb('M11,34L26,49L53,16', '#8dbb4c', 17, 10); },
    cross() { tb('M15,15L49,49M49,15L15,49', '#e4533a', 17, 10); },
    sun() { for (let i = 0; i < 8; i++) at(32, 32, i / 8 * TAU, 1, () => s('M-5,-19L0,-31L5,-19Z', '#ff9d2e')); s(E(32, 32, 16), '#ffd045'); },
    rain() { cloud(-6, '#a9bccb'); tb('M18,46L14,57M32,46L28,59M46,46L42,57', '#5fb0ea', 8, 4); },
    snow() { const d = 'M32,6V58M9.5,19L54.5,45M54.5,19L9.5,45M25,10L32,17L39,10M25,54L32,47L39,54M9,28L18,25L16,15M55,36L46,39L48,49M55,28L46,25L48,15M9,36L18,39L16,49'; tb(d, '#dff2ff', 8.4, 4.2); },
    storm() { cloud(-6, '#7f8aa4'); s('M34,30L20,47H30L25,62L44,42H34L40,30Z', '#ffd045'); },
    fog() { cloud(-10, '#dcdfe0'); tb('M8,44H44M52,44H57M14,55H20M28,55H56', '#dcdfe0', 8.4, 4.4); },
    save() { s('M6,24H58V56H6Z', '#93552a'); s('M6,25Q6,9 20,9H44Q58,9 58,25Z', '#b0713a'); s('M27,20H37V34H27Z', GOLD); f(E(32, 26, 2.4) + 'M31,26h2v5h-2Z', INK); l('M32,39V51M26,46L32,52L38,46', PARCH, 4); },
    ressources() { sack(1, 4, .72, '#ead9b0', () => { l('M32,50V30', '#a8741e', 3); f(E(27, 34, 3, 5) + E(37, 34, 3, 5) + E(32, 27, 3, 5), '#cf9426'); }); at(44, 50, 0, 1, () => { for (const [x, y] of [[-6, 4], [8, 4], [1, -6]]) { s(E(x, y, 8), '#b0713a', () => l(E(x, y, 4.4), '#6b3c1c', 2)); } }); pomme(49, 24, .62, '#d8432b'); },
    prix() { s('M28,5H56Q60,5 60,9V37L32,61Q30,62 28,60L5,37Q3,35 5,33Z', '#f6e8c4', () => l('M30,11H53V34', 'rgba(150,100,40,.45)', 2)); s(E(49, 16, 4.6), '#8b949c'); l('M49,15Q53,2 62,3', '#8c2f28', 3); coin(29, 35, 15); at(29, 35.6, 0, .34, () => { g.translate(-32, -32); f('M10,50L5,20L20,32L32,8L44,32L59,20L54,50Z', '#8a5410'); }); },
    rumeurs() { s('M6,8Q6,4 12,4H48Q54,4 54,10V34Q54,40 48,40H28L12,54L17,40H12Q6,40 6,34Z', '#fbf1da'); for (const x of [18, 30, 42]) s(E(x, 22, 4), '#8c2f28', null, 2); s('M44,32C56,30 62,38 60,46C58,54 52,52 50,58Q48,63 42,61Q38,58 42,54Q46,52 44,47C38,46 36,34 44,32Z', '#f3c9a2', () => l('M48,40Q56,38 54,46Q50,46 50,50', '#a8643c', 2.2)); },
    exterieur() { ground('#6f9a4a'); s('M10,56V30H46V56Z', '#f3e3bd', () => l('M10,42H46M19,30V56M37,30V56', '#7a4a28', 3)); s('M4,32L28,8L52,32Z', '#c9552f', () => l('M14,24H42M10,28H46', '#8a3420', 2)); s('M36,10H43V22L36,16Z', '#a59b92', null, 2); s('M23,56V46Q28,40 33,46V56Z', '#6b3c1c'); f('M13,33h5v6h-5ZM38,33h5v6h-5Z', '#ffd45a'); s('M54,58V46H58V58Z', '#7a4a28', null, 1.6); s(E(56, 40, 8, 10), '#5f8a3a'); l('M34,6q-1,-3 3,-4', '#fff6dc', 2.6); },
    voyageur() { s('M14,58Q10,32 24,26H40Q54,32 50,58Z', '#5a4a72'); s('M17,30C12,10 24,4 32,4C40,4 52,10 47,30Q40,20 32,21Q24,20 17,30Z', '#4a3a5a'); s('M22,28Q22,18 32,19Q42,18 42,28Q42,40 32,40Q22,40 22,28Z', '#2a1a24', () => f(E(27, 28, 2.6, 2) + E(37, 28, 2.6, 2), '#ffd867'), 2); o('M55,60V12', '#8a5a34', 3); star4(55, 10, 8, '#ffd867'); },
    grimoire() { s('M8,8Q8,4 13,4H54V54H14Q8,54 8,58Z', '#5a2f74'); s('M9,58Q8,51 15,51H54V60H14Q10,60 9,58Z', '#fbf1da', () => l('M13,54H54M13,57H54', '#b99a6a', 1.4)); l('M16,5V50', '#3a1c4e', 3); f('M46,4H54V12ZM46,50H54V42Z', GOLD); s(E(34, 27, 11.5), GOLD); star5(34, 27, 9, '#5a2f74'); s(E(34, 27, 2.6), '#7fe0d0', null, 1.4); },
    dice() { die(22, 40, -.22, 1.2, [[-1, -1], [1, 1], [0, 0], [1, -1], [-1, 1]]); die(45, 21, .3, .98, [[-1, -1], [0, 0], [1, 1]]); },
    relic() { l('M32,3V9M10,12L14,16M54,12L50,16M4,32H10M54,32H60', '#ffd867', 3.4); s('M14,58Q14,50 24,49H40Q50,50 50,58Z', '#7a4a26'); s(R(26, 38, 12, 12, 2), GOLD); s('M16,14H48Q50,40 32,42Q14,40 16,14Z', GOLD, () => f('M20,14H25Q24,32 30,40Q18,36 20,14Z', 'rgba(255,255,255,.5)')); l('M15,18Q5,18 8,28Q10,33 18,33M49,18Q59,18 56,28Q54,33 46,33', INK, 6.4); l('M15,18Q5,18 8,28Q10,33 18,33M49,18Q59,18 56,28Q54,33 46,33', GOLD, 2.6); s('M32,18l6,8l-6,9l-6,-9Z', RED, null, 2); },
    map() { s('M4,14L22,7L42,14L60,7V50L42,57L22,50L4,57Z', '#f1e2bd', () => { f('M22,0H42V64H22Z', 'rgba(120,70,30,.17)'); f('M44,10Q52,16 64,14V0H44Z', '#8fc0cf'); }); g.save(); g.setLineDash([5, 4]); l('M11,45Q20,32 28,38T44,27', '#7a4a26', 3); g.restore(); l('M44,18L54,28M54,18L44,28', RED, 5); s('M12,28L17,18L22,28Z', '#7f9a5a', null, 1.8); },
    host() { beer(0, 1, .92, '#f0a92e'); at(41, 38, .1, .56, () => { g.translate(-32, -32); s(heartD, '#e0402f', null, 4.4); f(E(18, 20, 6, 5), 'rgba(255,255,255,.7)'); }); },
    coins() { for (const [x, y, n] of [[20, 54, 3], [44, 54, 5]]) for (let i = 0; i < n; i++) { const Y = y - i * 7.4; s(`M${x - 14},${Y - 4}V${Y}A14,5 0 0 0 ${x + 14},${Y}V${Y - 4}Z`, '#c98f22'); s(E(x, Y - 4, 14, 5), GOLD); } l(E(44, 20.4, 8, 2.2), '#a86f16', 1.8); l(E(20, 35.2, 8, 2.2), '#a86f16', 1.8); at(22, 18, .2, 1, () => { s(E(0, 0, 11), GOLD); l(E(0, 0, 6.6), '#a86f16', 2); }); },
    seal() { s('M20,38L12,61L21,57L27,63L32,44ZM44,38L52,61L43,57L37,63L32,44Z', '#2f4a86'); s('M32,4q7,-3 11,3q8,0 9,8q7,5 3,12q2,8 -5,11q-3,7 -11,5q-7,5 -13,-1q-9,0 -10,-8q-7,-5 -3,-12q-2,-9 6,-11q4,-7 13,-7Z', '#c42d22'); l(E(32, 25, 13), '#7d1512', 2.4); at(32, 26, 0, .36, () => { g.translate(-32, -32); f('M10,50L5,20L20,32L32,8L44,32L59,20L54,50Z', '#7d1512'); }); l('M20,14Q24,9 30,9', '#ff9a86', 3); },
    quill() { s('M20,46C16,26 30,8 58,4C58,24 46,42 26,48Z', '#f7ead0', () => l('M34,18l-4,-3M42,30l6,4M28,28l-5,-3M36,38l5,3', '#b99a6a', 2)); l('M50,11Q30,24 20,46L12,60', INK, 5); l('M50,11Q30,24 20,46L13,58', '#c98a3e', 2.2); s('M36,50H58V60H36Z', '#2f4a7c'); s(R(39, 44, 16, 7, 2), '#4f6ba0'); },
    lute() { ICON.music(); },
    key() { at(32, 32, .78, 1, () => { l(E(0, -17, 10), INK, 12); l(E(0, -17, 10), GOLD, 6.4); o('M0,-6V28', GOLD, 6); tb('M2,26H13M2,17H10', GOLD, 9, 4.4); s(E(0, -5, 4.6, 3), GOLD); }); },
    r_corne() { s('M10,12Q13,8 30,9L33,24Q34,42 58,46Q44,60 26,54Q10,46 10,12Z', '#e9d9b4', () => { f('M8,34Q20,36 32,24L40,50L16,60Z', 'rgba(120,70,30,.22)'); l('M16,30Q18,46 34,50', '#fff8e4', 2.6); }); l('M13,30Q22,33 32,25M25,53Q31,47 34,37', INK, 7.4); l('M13,30Q22,33 32,25M25,53Q31,47 34,37', GOLD, 4); s('M7,9Q20,3 33,8L33,16Q20,12 8,18Z', GOLD); s(E(57, 47, 4.4), GOLD); f(E(20, 11, 2.2), RED); },
    r_calice() { s('M20,58Q22,50 29,48V38H35V48Q42,50 44,58Q32,62 20,58Z', GOLD); s('M13,8H51Q53,34 32,38Q11,34 13,8Z', GOLD, () => f('M17,8H23Q22,24 28,36Q16,30 17,8Z', 'rgba(255,255,255,.55)')); s(E(32, 9, 19, 5), '#8c1f3f'); s(E(32, 42, 5.4, 3.6), RED); f(E(23, 24, 2.8) + E(41, 24, 2.8), '#3a62a8'); s(E(32, 25, 3.6), RED, null, 1.6); },
    r_griffe() { s('M16,56Q4,30 20,16Q36,3 58,10Q40,14 36,28Q34,44 40,54Q28,62 16,56Z', '#4f7a5a', () => { for (const [x, y] of [[18, 46], [27, 48], [17, 35], [26, 37], [21, 26], [30, 27]]) l(`M${x - 4},${y}q4,5 8,0`, '#2a4a36', 2); }); s('M20,17Q36,2 61,9Q46,12 38,24Q28,16 20,17Z', '#f3e6c4', () => l('M28,14Q42,7 54,9', '#fff', 2)); s(R(12, 49, 32, 9, 3), GOLD); f(E(28, 53.5, 3), RED); },
    r_oeuf() { s('M10,46Q18,60 32,60Q46,60 54,46Q44,52 32,51Q20,52 10,46Z', '#a8743c', () => l('M14,51L30,57M50,51L34,57M22,55L42,53', '#e8c27a', 2)); s('M32,4C44,4 50,24 50,36C50,48 42,53 32,53C22,53 14,48 14,36C14,24 20,4 32,4Z', '#ffc93e', () => { l('M12,34q5,-6 10,0t10,0t10,0t10,0', '#a86f16', 2.4); l('M12,24q5,-5 10,0t10,0t10,0t10,0', '#a86f16', 1.6); f(E(24, 17, 4, 7), 'rgba(255,255,255,.75)'); }); f(E(22, 40, 2.4) + E(32, 42, 2.4) + E(42, 40, 2.4), RED); },
    r_lanterne() { l('M22,13Q32,-2 42,13', INK, 5); l('M22,13Q32,-2 42,13', '#8b949c', 2); s('M16,20L32,8L48,20Z', '#5a6470'); s(R(17, 20, 30, 32, 3), '#123a44', () => { f(E(32, 36, 15, 17), 'rgba(90,240,200,.45)'); f('M32,22C37,30 41,33 40,40C39,47 25,47 24,40C24,34 30,31 32,22Z', '#7dffd8'); f(E(32, 41, 4, 4.6), '#f0fff6'); f(E(30, 40, .9, 1.4) + E(34, 40, .9, 1.4), INK); }); l('M24,20V52M40,20V52', '#5a6470', 2.6); s(R(13, 51, 38, 8, 2), '#5a6470'); },
    r_tapis() { s('M4,18L44,10L60,44L20,54Z', '#a3242e', () => { l('M10,21L42,14L54,42L23,49Z', GOLD, 2.8); f('M32,22L42,30L32,41L21,33Z', '#2f4a86'); f('M32,27L37,31L32,36L26,32Z', GOLD); }); l('M4,19L1,21M7,25L4,27M11,32L8,34M14,39L11,41M18,46L15,48M60,43L63,41M57,37L60,35M53,29L56,27M50,22L53,20M47,15L50,13', GOLD, 2.6); s('M18,53Q12,46 16,42Q22,41 24,48L60,40Q63,46 59,48Z', '#c2453a'); },
    r_epee() { s('M4,60Q6,42 20,40Q34,34 46,42Q58,44 60,60Z', '#8d8a90', () => { l('M16,50L26,46M38,54L48,49', '#5f5b66', 2.2); f(E(12, 56, 5, 2.4) + E(47, 45, 5, 2), '#7f9a5a'); }); s('M28,18H36V42L32,45L28,42Z', '#b9a08a', () => { l('M32,18V42', '#7d5a44', 1.8); f(E(30, 28, 1.6, 2.6) + E(34, 35, 1.4, 2.2), '#a8562a'); }); s(R(18, 13, 28, 6, 2), '#c98f3e'); s('M29.4,4H34.6V13H29.4Z', '#6b3a24', null, 2); s(E(32, 4.6, 4), GOLD); },
    r_couronne() { s('M9,48L4,24L14,34L17,14L26,30L32,8L38,30L47,14L50,34L60,24L55,48Q32,56 9,48Z', '#c9a23a', () => { f(E(16, 40, 5, 3) + E(48, 42, 5, 3), 'rgba(80,140,100,.45)'); l('M8,42Q32,49 56,42', '#7a5414', 2.2); }); f(E(32, 36, 4.4, 5.4), '#2f8a6a'); f(E(20, 38, 2.8) + E(44, 38, 2.8), '#f1e2bd'); l('M40,12L36,20', INK, 2); s(E(32, 7, 3.4), '#f1e2bd', null, 2); },
    q_bois() { ground('#3f5a34'); for (const [x, y, k, c2] of [[48, 47, .8, '#35604a'], [18, 49, .95, '#2f5a42'], [33, 55, 1.2, '#467a4a']]) at(x, y, 0, k, () => { s('M-3,0H3V-8H-3Z', '#5a3824', null, 2); for (let i = 0; i < 3; i++) s(`M${-14 + i * 3},${-6 - i * 10}L0,${-24 - i * 10}L${14 - i * 3},${-6 - i * 10}Q0,${-2 - i * 10} ${-14 + i * 3},${-6 - i * 10}Z`, c2, null, 2.2); }); f(E(29, 50, 1.4) + E(35, 50, 1.4), '#ffd867'); },
    q_mine() { ground('#6d6470'); s('M4,58L16,24L28,12L44,16L58,36L61,58Z', '#8d8580'); s('M18,58V36Q20,26 32,26Q44,26 46,36V58Z', '#1c1218'); s('M14,58V32H20V58ZM44,58V32H50V58ZM11,26H53V33H11Z', '#a06a3a'); l('M26,58L30,44M38,58L34,44M25,55H39M27.4,50H36.6', '#8b949c', 2.2); f(E(24, 40, 2) + E(40, 45, 1.8), '#ffd45a'); },
    q_ruine() { ground('#8a9a5a'); s('M6,56V18H14L16,24H20V56Z', '#c9bda8'); s('M44,56V28L50,24L58,30V56Z', '#b9ac98'); s('M6,20Q8,4 30,4Q38,4 42,8L37,15Q22,10 20,24Z', '#d8ccb4'); s('M26,56V44H38V56Z', '#a89c88'); s('M24,38h16v7h-16Z', '#c9bda8'); leafp(12, 20, 2.6, .6); leafp(52, 28, -2.6, .6); l('M8,30h6M50,38h6M9,44h7', '#8a7e6c', 2); },
    q_tour() { s(E(44, 17, 12), '#f7e3a0', null, 2); s('M20,58L23,22H41L44,58Z', '#8f8a98'); s('M18,22V12H24V16H29V12H35V16H40V12H46V22Z', '#a8a2ae'); s('M18,12L32,-1L46,12Z', '#5a2f74'); f('M29,28h6v9h-6Z', '#ffd45a'); f('M27,58V47Q32,41 37,47V58Z', '#3a2830'); l('M25,42h5M35,40h5M24,52h4', '#5f5a68', 2); ground('#4a5a48'); },
    q_mer() { s('M2,44Q10,36 18,44T34,44T50,44T62,42V60H2Z', '#2f6a92', () => l('M6,52Q12,47 18,52T32,52T46,52T58,51', '#9fd4e4', 2.6)); o('M32,8V42', '#8a5a34', 3); s('M35,10Q56,16 54,34Q44,31 35,34Z', '#fbf1da', () => l('M40,14Q46,24 42,33', RED, 4)); s('M29,14Q14,20 13,33Q22,31 29,34Z', '#f1e2bd'); s('M8,38H56Q52,50 42,51H22Q12,49 8,38Z', '#a0622f'); s('M32,3l10,3l-10,3Z', RED, null, 1.8); },
    q_dragon() { s('M50,52Q30,62 16,52Q4,40 14,28Q8,26 6,18Q14,22 18,20Q18,10 14,4Q24,8 28,14Q46,12 54,24L62,30Q60,38 50,38L40,36Q40,42 50,44Q56,46 50,52Z', '#4f8a54', () => { f('M30,38Q38,44 50,44V60H20Q34,52 30,38Z', '#e6d48a'); l('M18,34q3,4 6,0M16,42q3,4 6,0', '#2f5a38', 2.2); }); f(E(36, 23, 4.4, 3.8), '#ffd45a'); f(E(37, 23, 1.4, 3.4), INK); f(E(57, 30, 1.5), INK); s('M44,38l2,5l3,-4.4Z', '#fff', null, 1.4); s('M52,41q9,-1 11,5q-6,-1 -7,3q-2,-4 -6,-3Z', '#f0762c', null, 1.8); },
    warning() { s('M28,9Q32,3 36,9L60,52Q62,58 56,59H8Q2,58 4,52Z', '#ffc93e'); l('M32,23V39', INK, 6.6); f(E(32, 49.4, 3.9), INK); }
  };
  function cached(ctx, key, size, paint) {
    const px = min(1024, max(4, Math.round(size * scaleOf(ctx)))), k = 'i' + key + '|' + px; let e = cache.get(k);
    if (!e) e = make(k, 64, 64, px / 64, () => { LW = px < 30 ? 3.2 : 2.6; paint(); });
    e.u = ++tick; ctx.drawImage(e.cv, 0, 0, size, size);
  }
  const has = n => typeof n === 'string' && Object.prototype.hasOwnProperty.call(ICON, n);
  function icon(ctx, name, size) {
    if (!(size > 0)) return;
    if (has(name)) cached(ctx, name, size, ICON[name]);
    else cached(ctx, '?', size, () => { s('M32,6L56,32L32,58L8,32Z', GOLD); });
  }
  const tint = c => typeof c === 'string' && c ? c : GOLD;
  const barrelIcon = (ctx, color, size) => { if (size > 0) cached(ctx, 'B' + tint(color), size, () => barrel(0, 0, 1, tint(color))); };
  const mugIcon = (ctx, color, size) => { if (size > 0) cached(ctx, 'M' + tint(color), size, () => beer(3, 1, 1, tint(color))); };

  /* ---------- Bulles ---------- */
  const BUB = new Path2D('M0,0L-4.4,-6.4H-9Q-14,-6.4 -14,-11.4V-26Q-14,-31 -9,-31H9Q14,-31 14,-26V-11.4Q14,-6.4 9,-6.4H4.4Z');
  function bubble(ctx, x, y, kind, value) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = ctx.lineCap = 'round';
    if (kind === 'patience') {
      const v = max(0, min(1, +value || 0)), hue = v * 112;
      ctx.beginPath(); ctx.arc(0, -9, 7.4, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); ctx.arc(0, -9, 4.9, -Math.PI / 2, -Math.PI / 2 + TAU * max(.03, v)); ctx.strokeStyle = `hsl(${hue},72%,52%)`; ctx.lineWidth = 3.2; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(30,14,16,.25)'; ctx.translate(1.4, 1.4); ctx.fill(BUB); ctx.translate(-1.4, -1.4);
      ctx.fillStyle = '#fbf0d2'; ctx.fill(BUB); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(BUB);
      ctx.translate(-10, -28.7); icon(ctx, value, 20);
    }
    ctx.restore();
  }
  return { draw, portrait, bubble, icon, barrelIcon, mugIcon, talk, laugh, isFemale: look => res(look).F, icons: Object.keys(ICON) };
})();
