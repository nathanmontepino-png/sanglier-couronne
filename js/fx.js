// Effets par-dessus le monde : particules, chat de la taverne, secousses. Purement décoratif, rien n'est sauvegardé.
const Fx = {
  p: [], cat: { x: 220, f: 0, tx: 220, wait: 6, dir: 1, sit: true, purr: 0 }, calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
  add(n, make) { if (this.calm) n = Math.ceil(n / 6); for (let i = 0; i < n && this.p.length < 320; i++) this.p.push(Object.assign({ t: 0, life: 1, g: 0, r: 4, rot: Math.random() * 6, vr: 0, k: 'dot', c: '#fff' }, make(i))); },
  dust(x, y, w) {
    this.add(30, i => ({ x: x + Math.random() * w, y: y - Math.random() * 12, vx: (Math.random() - .5) * 70, vy: -14 - Math.random() * 40, g: -8, drag: 1.6, r: 7 + Math.random() * 13, life: .8 + Math.random() * .8, k: 'puff', c: i % 3 ? '#dccba6' : '#a98f6c' }));
    this.add(12, () => ({ x: x + Math.random() * w, y: y - 6, vx: (Math.random() - .5) * 130, vy: -90 - Math.random() * 90, g: 420, r: 2 + Math.random() * 2.4, life: .8, k: 'chip', c: Math.random() < .5 ? '#a8743f' : '#8d8480', vr: 9, fl: y })); // éclats de bois et de pierre
    const h = typeof CELL_H === 'number' ? CELL_H : 140;
    this.add(16, i => ({ x: x + (i + Math.random()) * w / 16, y: y + 2, vx: (i < 8 ? -1 : 1) * (18 + Math.random() * 40), vy: -4 - Math.random() * 8, g: -3, drag: 1.1, r: 15 + Math.random() * 15, life: 1.5 + Math.random() * 1.1, k: 'puff', c: i % 2 ? '#e8dcc0' : '#c4ac84', t: -Math.random() * .15 })); // nappe qui roule au sol
    this.add(9, i => ({ x: x + (i + .5) * w / 9, y: y - 20 - Math.random() * h * .5, vx: (Math.random() - .5) * 14, vy: -22 - Math.random() * 18, g: -5, drag: .7, r: 12 + Math.random() * 12, life: 1.9 + Math.random() * .9, k: 'puff', c: '#b8a68c', t: -.1 - Math.random() * .3 })); // volutes qui montent
    this.add(7, () => ({ x: x + Math.random() * w, y: y - h * .7 - Math.random() * 20, vx: (Math.random() - .5) * 60, vy: -20, g: 420, r: 5 + Math.random() * 4, life: 1.5, k: 'beam', c: Math.random() < .5 ? '#96612f' : '#7a4a26', vr: (Math.random() - .5) * 12, fl: y - 2, t: -Math.random() * .25 })); // planches et chevilles
    this.add(8, () => ({ x: x + Math.random() * w, y: y - 30 - Math.random() * 50, vx: (Math.random() - .5) * 150, vy: -60 - Math.random() * 60, g: 300, r: 1.5, life: .5, k: 'spark', c: '#ffb52e', t: -Math.random() * .5 })); // coups de marteau
  },
  sparkle(x, y, w, h) {
    this.add(26, () => ({ x: x + Math.random() * w, y: y + Math.random() * h, vx: 0, vy: -14 - Math.random() * 24, r: 4 + Math.random() * 7, life: .6 + Math.random() * .9, k: 'star', c: Math.random() < .6 ? '#ffd65c' : '#fff3c4', t: -Math.random() * .4 }));
    this.add(14, () => { const a = Math.random() * 6.3, v = 60 + Math.random() * 90; return { x: x + w / 2, y: y + h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 190, drag: 1.4, r: 1.7, life: .55 + Math.random() * .4, k: 'spark', c: '#ffb52e' }; });
  },
  coins(x, y, n) {
    if (n >= 60) { const m = Math.min(30, 8 + n / 14 | 0); // gros gain : pluie d'or
      this.add(m, i => ({ x: x - 46 + Math.random() * 92, y: y - 70 - Math.random() * 60, vx: (Math.random() - .5) * 26, vy: 10 + Math.random() * 40, g: 330, r: 3.6 + Math.random() * 1.8, life: 1.7, k: 'coin', vr: 7 + Math.random() * 8, fl: y + 54 + Math.random() * 8, t: -i * .028 }));
      this.add(9, () => ({ x: x - 40 + Math.random() * 80, y: y - 40 + Math.random() * 80, vx: 0, vy: -8, r: 5 + Math.random() * 5, life: .7, k: 'star', c: '#ffe08a', t: -Math.random() * .9 })); }
    this.add(Math.min(6, 1 + n / 8 | 0), i => ({ x: x + i * 3, y, vx: (Math.random() - .5) * 80, vy: -120 - Math.random() * 70, g: 400, r: 4.6, life: 1.05, k: 'coin', vr: 8 + Math.random() * 5, fl: y + 58 }));
    this.add(4, () => ({ x: x + Math.random() * 20 - 10, y: y - 8 - Math.random() * 14, vx: 0, vy: -10, r: 5, life: .5, k: 'star', c: '#fff0b0', t: -Math.random() * .3 }));
  },
  confetti(x, y, w) { this.add(120, i => ({ x: x + Math.random() * w, y: y - Math.random() * 90, vx: (Math.random() - .5) * 100, vy: -70 - Math.random() * 140, g: 95, drag: .9, r: 4 + Math.random() * 3.6, life: 2.2 + Math.random() * 1.8, k: i % 4 === 3 ? 'ribbon' : 'petal', c: ['#d8432b', '#e8b23a', '#3a5ca8', '#f7e3d2', '#e58aa6'][i % 5], vr: 2 + Math.random() * 4, ph: Math.random() * 6 })); },
  hearts(x, y, n = 4) { this.add(n, () => ({ x: x + Math.random() * 20 - 10, y, vx: (Math.random() - .5) * 16, vy: -26 - Math.random() * 14, r: 5, life: 1.2, k: 'heart', c: '#e0523c', ph: Math.random() * 6 })); },
  splash(x, y, c) { // bière : gouttes et mousse qui retombe en bulles
    this.add(12, () => ({ x, y, vx: (Math.random() - .5) * 100, vy: -70 - Math.random() * 80, g: 330, r: 1.8 + Math.random() * 2, life: .6, k: 'drop', c: c || '#e59a2c' }));
    this.add(10, () => ({ x: x + Math.random() * 14 - 7, y, vx: (Math.random() - .5) * 46, vy: -40 - Math.random() * 40, g: 90, drag: 2, r: 2.4 + Math.random() * 3, life: .7 + Math.random() * .5, k: 'foam' }));
    this.add(7, () => ({ x: x + Math.random() * 10 - 5, y, vx: (Math.random() - .5) * 140, vy: -50 - Math.random() * 90, g: 420, r: .9 + Math.random(), life: .45, k: 'drop', c: '#ffd36a' })); // fines éclaboussures
  },
  step(dt, S, run) {
    for (const q of this.p) {
      q.t += dt; if (q.t < 0) continue; q.vy += q.g * dt; if (q.drag) { const d = Math.exp(-q.drag * dt); q.vx *= d; if (q.vy < 0 || q.k === 'petal' || q.k === 'ribbon') q.vy *= d; }
      q.x += (q.vx + (q.k === 'petal' ? Math.sin(q.t * 3 + q.ph) * 26 : 0)) * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
      if (q.fl && q.y > q.fl && q.vy > 0) { q.y = q.fl; q.vy *= -.42; q.vx *= .6; if (q.vy > -24) { q.vy = 0; q.g = 0; q.vx = 0; q.vr = 0; } } // rebond au sol
    }
    if (this.p.length) this.p = this.p.filter(q => q.t < q.life);
    // Le chat flâne de salle en salle, au même étage que l'escalier lui permet
    const c = this.cat; if (!run) return; c.purr = Math.max(0, c.purr - dt);
    if (c.wait > 0) { c.wait -= dt; c.sit = true; if (c.wait <= 0) { const r = pick(S.rooms.filter(r => r.f >= 0)); if (r) { c.tx = r.c * CELL_W + 24 + Math.random() * (ROOMS[r.type].w * CELL_W - 48); c.tf = r.f; } } return; }
    c.sit = false; if (Sim.go(c, c.tx, c.tf === undefined ? 0 : c.tf, dt, 46)) c.wait = 8 + Math.random() * 16;
  },
  drawCat(c, t) { // assis en arrivant, puis il dort un moment et se redresse avant de repartir ; dans l'escalier il suit la pente
    const k = this.cat, y = -k.f * CELL_H - SLAB, stairs = Math.abs(k.f - Math.round(k.f)) > .001;
    const state = !k.sit ? 'walk' : k.purr <= 0 && k.wait > 6 && k.wait < 17 ? 'sleep' : 'sit', o = { dir: k.dir, t, state, seed: 0 };
    if (!stairs) return Animals.draw(c, 'cat', k.x, y, o);
    c.save(); c.translate(k.x, y); c.rotate((k.tf > k.f ? -1 : 1) * k.dir * .7); o.state = 'walk'; Animals.draw(c, 'cat', 0, 0, o); c.restore();
  },
  // vignettes douces précalculées, une par couleur (teintes en nombre fini)
  soft(col) {
    const S = this.sp || (this.sp = {}); if (S[col]) return S[col]; const k = document.createElement('canvas'); k.width = k.height = 48; const c = k.getContext('2d');
    const g = c.createRadialGradient(18, 16, 2, 24, 24, 24), n = parseInt(col.slice(1), 16), q = (u, a) => `rgba(${Math.min(255, (n >> 16) * u) | 0},${Math.min(255, (n >> 8 & 255) * u) | 0},${Math.min(255, (n & 255) * u) | 0},${a})`;
    g.addColorStop(0, q(1.14, .95)); g.addColorStop(.45, q(1, .7)); g.addColorStop(.78, q(.8, .28)); g.addColorStop(1, q(.7, 0)); c.fillStyle = g; c.fillRect(0, 0, 48, 48); return S[col] = k;
  },
  draw(c) {
    if (!this.p.length) return; const INK = '#2a1a16'; c.save(); c.lineJoin = c.lineCap = 'round';
    for (const q of this.p) {
      if (q.t < 0) continue; const a = 1 - q.t / q.life, r = q.r; c.globalAlpha = Math.min(1, a * 2.2);
      if (q.k === 'puff') { const R = r * (1.9 - a * 1.1); c.globalAlpha = Math.min(1, a * 1.3) * .75; c.drawImage(this.soft(q.c), q.x - R, q.y - R * .8, R * 2, R * 1.6); continue; }
      if (q.k === 'spark') { const H = r * 4.5; c.globalCompositeOperation = 'lighter'; const al = c.globalAlpha; c.globalAlpha = al * .4; c.drawImage(this.soft(q.c), q.x - H, q.y - H, H * 2, H * 2); c.globalAlpha = al; c.globalCompositeOperation = 'source-over'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .06, q.y - q.vy * .06); c.strokeStyle = q.c; c.lineWidth = r * 1.6; c.stroke(); c.strokeStyle = '#fff6cf'; c.lineWidth = r * .7; c.stroke(); continue; }
      if (q.k === 'foam') { const R = r * (.7 + (1 - a) * .6); c.beginPath(); c.arc(q.x, q.y, R, 0, 7); c.fillStyle = '#fff8e4'; c.fill(); c.strokeStyle = 'rgba(120,70,30,.7)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.arc(q.x - R * .3, q.y - R * .3, R * .28, 0, 7); c.fillStyle = '#fff'; c.fill(); continue; }
      c.save(); c.translate(q.x, q.y); c.fillStyle = q.c || '#fff'; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath();
      if (q.k === 'star') { const s = r * Math.sin(Math.PI * Math.min(1, q.t / q.life)), e = s * .16; c.moveTo(0, -s); c.quadraticCurveTo(e, -e, s, 0); c.quadraticCurveTo(e, e, 0, s); c.quadraticCurveTo(-e, e, -s, 0); c.quadraticCurveTo(-e, -e, 0, -s); c.strokeStyle = 'rgba(150,84,20,.55)'; c.stroke(); c.fill(); c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fillStyle = '#fffdf0'; c.fill(); }
      else if (q.k === 'coin') { const w = Math.cos(q.rot), W = r * Math.abs(w) + .7; c.ellipse(1.1, .5, W, r, 0, 0, 7); c.fillStyle = '#9a6414'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 0, W, r, 0, 0, 7); c.fillStyle = w > 0 ? '#f7cf52' : '#e0a62e'; c.fill(); c.stroke(); if (W > 2.2) { c.beginPath(); c.ellipse(0, 0, W * .62, r * .62, 0, 0, 7); c.strokeStyle = '#a86f16'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.moveTo(0, -r * .42); c.lineTo(0, r * .42); c.moveTo(-W * .42, 0); c.lineTo(W * .42, 0); c.stroke(); c.beginPath(); c.ellipse(-W * .3, -r * .35, W * .2, r * .28, .5, 0, 7); c.fillStyle = '#fff6cc'; c.fill(); } }
      else if (q.k === 'petal') { c.rotate(q.rot * .5); c.scale(1, .3 + .7 * Math.abs(Math.cos(q.rot + q.ph))); c.moveTo(-r, 0); c.quadraticCurveTo(-r * .3, -r * .95, r * .9, -r * .3); c.quadraticCurveTo(r * .6, 0, r * .9, r * .3); c.quadraticCurveTo(-r * .3, r * .95, -r, 0); c.fill(); c.strokeStyle = 'rgba(42,20,22,.5)'; c.lineWidth = .7; c.stroke(); c.beginPath(); c.moveTo(-r * .8, 0); c.quadraticCurveTo(-r * .1, -r * .2, r * .5, -r * .1); c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }
      else if (q.k === 'ribbon') { c.rotate(q.rot * .3); for (let i = 0; i <= 5; i++) c.lineTo((i - 2.5) * r * .6, Math.sin(i * 1.7 + q.rot * 2) * r * .5); c.strokeStyle = 'rgba(42,20,22,.6)'; c.lineWidth = 3; c.stroke(); c.strokeStyle = q.c; c.lineWidth = 1.9; c.stroke(); }
      else if (q.k === 'chip') { c.rotate(q.rot); c.rect(-r, -r * .5, r * 2, r); c.fill(); c.lineWidth = .8; c.stroke(); }
      else if (q.k === 'beam') { c.rotate(q.rot); c.rect(-r, -r * .22, r * 2, r * .44); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-r * .8, -r * .06); c.lineTo(r * .7, -r * .06); c.strokeStyle = 'rgba(255,230,180,.45)'; c.lineWidth = .7; c.stroke(); }
      else if (q.k === 'drop') { c.rotate(Math.atan2(q.vy, q.vx)); c.moveTo(-r * 2.1, 0); c.quadraticCurveTo(-r * .2, -r, r * .7, -r * .5); c.quadraticCurveTo(r * 1.2, 0, r * .7, r * .5); c.quadraticCurveTo(-r * .2, r, -r * 2.1, 0); c.fill(); c.lineWidth = .7; c.stroke(); }
      else if (q.k === 'heart') { c.rotate(Math.sin(q.t * 5 + (q.ph || 0)) * .2); const R = r * Math.min(1, q.t * 6); c.moveTo(0, R); c.bezierCurveTo(-R * 1.7, -R * .3, -R * .7, -R * 1.4, 0, -R * .4); c.bezierCurveTo(R * .7, -R * 1.4, R * 1.7, -R * .3, 0, R); c.fill(); c.stroke(); c.beginPath(); c.arc(-R * .5, -R * .4, R * .22, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }
      else if (q.k === 'flag') { c.rotate(q.rot * .4); c.scale(1, Math.cos(q.rot)); c.fillRect(-r, -r / 2, r * 2, r); }
      else { c.arc(0, 0, r, 0, 7); c.fill(); }
      c.restore();
    }
    c.restore(); c.globalAlpha = 1;
  }
};
