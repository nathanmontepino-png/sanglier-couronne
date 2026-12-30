// Textures de l'interface (bois, parchemin), peintes une fois puis posées en variables CSS.
const Skin = {
  rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; },
  paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return `url(${c.toDataURL()})`; },
  // Motif raccordable : chaque tache est répétée de l'autre côté des bords
  wrap(x, w, h, px, py, r, col) { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const X = px + ox, Y = py + oy; if (X < -r || Y < -r || X > w + r || Y > h + r) continue; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } },
  page(x, w, h) {
    const R = Skin.rnd(77); for (let i = 0; i < 26; i++) Skin.wrap(x, w, h, R() * w, R() * h, 30 + R() * 70, R() < .5 ? 'rgba(178,128,58,.10)' : 'rgba(255,250,228,.22)');
    x.lineWidth = 1; for (let i = 0; i < 260; i++) { const X = 6 + R() * (w - 26), Y = 4 + R() * (h - 8); x.strokeStyle = R() < .5 ? 'rgba(120,80,35,.10)' : 'rgba(255,252,238,.28)'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 7, Y + R() * 4 - 2, X + 14, Y + R() * 4 - 2); x.stroke(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(110,70,30,' + (.07 + R() * .1) + ')'; x.fillRect(R() * w, R() * h, 1.4, 1.4); }
    // fibres du vélin et rousseurs du temps
    x.lineWidth = .5; for (let i = 0; i < 420; i++) { const X = 4 + R() * (w - 12), Y = 4 + R() * (h - 12), a = R() * 6.28, l = 2 + R() * 5; x.strokeStyle = R() < .55 ? 'rgba(115,78,36,.13)' : 'rgba(255,253,240,.4)'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a + 1) * l * .5, Y + Math.sin(a + 1) * l * .5, X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
    for (let i = 0; i < 9; i++) Skin.wrap(x, w, h, R() * w, R() * h, 2.5 + R() * 5, 'rgba(148,92,36,.13)');
  },
  wood(x, w, h) {
    const R = Skin.rnd(41), n = 3, b = h / n; for (let i = 0; i < n; i++) {
      x.fillStyle = ['#593620', '#50301c', '#5f3a23'][i]; x.fillRect(0, i * b, w, b);
      for (let k = 0; k < 22; k++) { const y = i * b + 3 + R() * (b - 6), a = R() * 2.2, p = R() * 6.28; x.strokeStyle = R() < .6 ? 'rgba(30,15,7,.22)' : 'rgba(255,205,140,.09)'; x.lineWidth = .7 + R() * 1.1; x.beginPath(); for (let X = 0; X <= w; X += 8) x.lineTo(X, y + Math.sin(X / w * 6.283 * (k % 2 + 1) + p) * a); x.stroke(); }
      const kx = 30 + R() * (w - 60), ky = i * b + b / 2; for (let r = 6; r > 1; r -= 1.6) { x.strokeStyle = 'rgba(28,13,6,.4)'; x.lineWidth = 1; x.beginPath(); x.ellipse(kx, ky, r * 1.9, r, 0, 0, 7); x.stroke(); }
      x.fillStyle = 'rgba(255,214,150,.13)'; x.fillRect(0, i * b, w, 1.5); x.fillStyle = 'rgba(22,10,5,.65)'; x.fillRect(0, (i + 1) * b - 2, w, 2);
    }
  },
  // Blason du titre : hure de sanglier couronnée sur écu de gueules, rinceaux de vigne et de houblon (300 × 132)
  blason(x) {
    x.scale(2, 2); x.lineCap = x.lineJoin = 'round';
    const INK = '#24130e', P = d => new Path2D(d), f = (d, col) => { x.fillStyle = col; x.fill(P(d)); }, l = (d, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(P(d)); }, o = (d, col, w = 2) => { f(d, col); l(d, INK, w); }, or = () => { const g = x.createLinearGradient(0, 10, 0, 125); g.addColorStop(0, '#fff0b0'); g.addColorStop(.5, '#e8b23a'); g.addColorStop(1, '#9c6316'); return g; };
    const feuille = (px, py, a, k, col) => { x.save(); x.translate(px, py); x.rotate(a); x.scale(k, k); o('M0,0C4,-9 14,-9 20,0C14,9 4,9 0,0Z', col, 1.6 / k); l('M2,0H16M8,0l4,-4M8,0l4,4', 'rgba(20,40,10,.45)', .9); x.restore(); };
    for (const side of [1, -1]) {
      x.save(); x.translate(150, 0); x.scale(side, 1);
      const rinceau = 'M38,88C64,108 92,104 108,90C124,76 130,52 116,46C106,42 98,54 108,60C112,62 118,60 117,55';
      l(rinceau, INK, 6); l(rinceau, or(), 3);
      for (const [px, py, a, k] of [[52, 98, .9, .8], [70, 101, -.6, .95], [90, 100, .5, .9], [106, 90, -1.1, 1], [121, 68, .35, .85], [118, 49, -1.3, .75]]) feuille(px, py, a, k, a > 0 ? '#5f8a35' : '#7fa847');
      for (const [px, py] of [[82, 82], [128, 82]]) { l(`M${px - 3},${py - 8}q2,4 3,6`, INK, 2); for (const [dx, dy] of [[0, 0], [-4, 5], [4, 5], [0, 9], [-2, 13], [2, 15]]) { o(`M${px + dx},${py + dy - 4}q6,3 0,8q-6,-5 0,-8Z`, '#b9cf62', 1.1); } }
      x.restore();
    }
    // écu
    const ecu = 'M102,34Q150,22 198,34V72Q196,108 150,128Q104,108 102,72Z';
    o(ecu, or(), 3); o('M109,40Q150,30 191,40V72Q189,102 150,120Q111,102 109,72Z', '#9c2b1f', 1.8); f('M112,43Q150,34 188,43V54Q150,44 112,54Z', 'rgba(255,190,150,.18)');
    // hure : oreilles, tête, crins, groin, défenses
    for (const side of [1, -1]) { x.save(); x.translate(150, 0); x.scale(side, 1); o('M17,62L37,45Q40,62 29,74Z', '#6b4024'); f('M22,63L33,53Q34,63 28,69Z', '#c07a62'); x.restore(); }
    o('M150,50C172,50 182,66 180,80C178,98 165,113 150,113C135,113 122,98 120,80C118,66 128,50 150,50Z', '#7d4c2a', 2.4); f('M150,56C164,56 171,67 170,78Q160,72 150,73Q140,72 130,78C129,67 136,56 150,56Z', '#94603a');
    l('M138,58l-3,-7M144,55l-1,-8M150,54v-9M156,55l1,-8M162,58l3,-7M126,86l-6,3M128,93l-6,5M174,86l6,3M172,93l6,5', '#3f2414', 2.2);
    for (const side of [1, -1]) { x.save(); x.translate(150, 0); x.scale(side, 1);
      o('M8,75Q15,70 21,77Q15,81 8,75Z', '#fbf1d8', 1.4); f('M12,75.6a3,3 0 1,0 6,0a3,3 0 1,0 -6,0Z', INK); f('M15,74.4h1.6v1.6h-1.6Z', '#fff'); l('M6,69Q15,65 24,73', '#3f2414', 2.6);
      o('M17,99C27,103 33,94 29,83C27,92 23,94 16,93Z', '#fff3d4', 1.6); x.restore(); }
    o('M150,82C163,82 169,89 168,96C167,104 159,107 150,107C141,107 133,104 132,96C131,89 137,82 150,82Z', '#c98a70'); f('M141,93a3.4,4.4 -20 1,0 6,0a3.4,4.4 -20 1,0 -6,0ZM153,93a3.4,4.4 20 1,0 6,0a3.4,4.4 20 1,0 -6,0Z', INK); l('M137,88Q150,83 163,88', '#ecb59a', 2);
    // couronne
    o('M122,44L116,13L133,27L150,5L167,27L184,13L178,44Q150,36 122,44Z', or(), 2.6); l('M123,37Q150,29 177,37', INK, 1.4);
    for (const [px, py, r, col] of [[116, 13, 3.6, '#fff0b0'], [150, 5, 4.4, '#fff0b0'], [184, 13, 3.6, '#fff0b0'], [150, 36, 3.6, '#2f6fb0'], [134, 38, 2.6, '#3f8a4a'], [166, 38, 2.6, '#3f8a4a'], [133, 27, 2, '#d8432b'], [167, 27, 2, '#d8432b']]) { o(`M${px - r},${py}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`, col, 1.3); }
  },
  // Filet à rinceaux sous les titres (300 × 18) ; « sombre » sur le parchemin
  filet(col, bord) {
    return x => { x.scale(2, 2); x.lineCap = x.lineJoin = 'round'; const trace = (w, c) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
      for (const side of [1, -1]) { x.save(); x.translate(150, 9); x.scale(side, 1); x.beginPath(); x.moveTo(12, 0); x.bezierCurveTo(40, -9, 62, 9, 92, 0); x.bezierCurveTo(108, -5, 120, -6, 122, 0); x.bezierCurveTo(123, 5, 114, 6, 115, 1); x.moveTo(30, -2); x.quadraticCurveTo(36, -9, 46, -7); x.moveTo(60, 2); x.quadraticCurveTo(68, 9, 78, 7); x.moveTo(126, 0); x.lineTo(142, 0); trace(3.6, bord); trace(1.8, col); x.restore(); }
      x.beginPath(); x.moveTo(150, 1.5); x.lineTo(158, 9); x.lineTo(150, 16.5); x.lineTo(142, 9); x.closePath(); x.fillStyle = col; x.fill(); trace(1.4, bord); x.beginPath(); x.arc(150, 9, 2.4, 0, 7); x.fillStyle = '#b32d18'; x.fill(); };
  },
  init() { const s = document.documentElement.style; s.setProperty('--blason', this.paint(600, 264, this.blason)); s.setProperty('--filet', this.paint(600, 36, this.filet('#f6c854', '#24130e'))); s.setProperty('--filet2', this.paint(600, 36, this.filet('#a9741f', 'rgba(70,40,15,.55)'))); s.setProperty('--page', this.paint(320, 320, this.page)); s.setProperty('--wood-t', this.paint(384, 108, this.wood)); }
};
try { Skin.init(); } catch (e) { console.warn(e); }
