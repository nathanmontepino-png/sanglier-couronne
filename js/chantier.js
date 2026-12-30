// Le chantier : la salle monte assise par assise, avec échafaudage, ouvriers et coups de marteau,
// puis l'échafaudage tombe dans la poussière et le nom de la salle s'affiche. Décoratif : rien n'est sauvegardé.
const Chantier = (() => {
  const INK = '#2a1a16', ASSISES = 6;
  // durées en secondes ; « pose » : part du temps pendant laquelle on bâtit, le reste fête le résultat
  const TYPES = { build: { dur: 2.9, pose: .66, coups: ASSISES }, up: { dur: 2.2, pose: .55, coups: 4 }, down: { dur: 1.4, pose: 1, coups: 3 } };
  const box = r => ({ x: r.c * CELL_W, y: -(r.f + 1) * CELL_H, w: ROOMS[r.type].w * CELL_W, h: CELL_H });
  const doux = k => k * k * (3 - 2 * k);

  // part déjà montée d'une salle en chantier (0 à 1), en marches successives
  function monte(a) {
    const k = clamp(a.t / (a.dur * a.pose), 0, 1) * ASSISES, i = Math.floor(k);
    return Math.min(1, (i + doux(clamp((k - i) * 1.7, 0, 1))) / ASSISES);
  }

  function bois(c, x1, y1, x2, y2, l) {
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = l + 2.5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = '#a9743c'; c.lineWidth = l; c.stroke();
  }

  function echafaudage(c, b, haut) { // poteaux, planches et croisillons jusqu'à la hauteur « haut »
    const sol = b.y + b.h - 6, n = Math.max(2, Math.round(b.w / 120) + 1), xs = Array.from({ length: n }, (_, i) => b.x + 7 + i * (b.w - 14) / (n - 1));
    const planches = []; for (let y = sol - 44; y > haut + 8; y -= 44) planches.push(y);
    let bas = sol;
    for (const y of planches.concat(Math.min(sol, haut))) {
      for (let i = 0; i < n - 1; i++) if (bas - y > 14) { bois(c, xs[i], bas, xs[i + 1], y, 1.6); }
      bas = y;
    }
    for (const x of xs) bois(c, x, sol + 4, x, haut - 16, 5);
    for (const y of planches.concat(Math.min(sol, haut))) bois(c, b.x + 2, y, b.x + b.w - 2, y, 4.5);
  }

  function assise(c, b, y) { // la rangée de pierres en cours de pose, qui cache le bord de la découpe
    const l = 26, n = Math.ceil(b.w / l);
    for (let i = 0; i < n; i++) {
      const x = b.x + i * l, w = Math.min(l - 2, b.x + b.w - x), dy = (i * 7 % 5) - 2;
      c.fillStyle = i % 3 ? '#c9b597' : '#b49c7c'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.rect(x + 1, y - 6 + dy, w, 10); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y - 4.5 + dy, Math.max(0, w - 5), 2);
    }
  }

  function ouvriers(c, b, y, t, pose, alpha) {
    if (typeof ArtPeople === 'undefined') return;
    c.save(); c.globalAlpha = alpha;
    ArtPeople.draw(c, b.x + b.w * .22, y, { kind: 'bucheron', seed: 5 }, pose, t, 1, {});
    if (b.w > 100) ArtPeople.draw(c, b.x + b.w * .78, y, { kind: 'paysan', seed: 9 }, pose, t + .37, -1, {});
    c.restore();
  }

  function banniere(c, b, texte, k) { // k : de 0 à 1 pendant la fête
    const s = k < .25 ? doux(k / .25) * 1.15 : 1 + .15 * Math.max(0, 1 - (k - .25) / .2), a = k > .82 ? (1 - k) / .18 : 1;
    c.save(); c.globalAlpha = clamp(a, 0, 1); c.translate(b.x + b.w / 2, b.y + 34 - 22 * k); c.scale(s, s);
    c.font = '800 24px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(texte, 0, 0); c.fillStyle = '#ffd65c'; c.fillText(texte, 0, 0); c.restore();
  }

  return {
    l: [], tremble: 0,
    reset() { this.l = []; this.tremble = 0; },
    active() { return this.l.length > 0; },
    busy(r) { return this.l.some(a => a.r === r && a.kind === 'build' && a.t < a.dur * a.pose); },
    start(r, kind) {
      if (!r || Game.demo || !ROOMS[r.type]) return;
      const T = TYPES[kind], calme = Fx.calm;
      this.l = this.l.filter(a => a.r !== r);
      this.l.push({ r, kind, t: 0, dur: calme ? .5 : T.dur, pose: T.pose, coups: calme ? 1 : T.coups, coup: 0, fini: false, vu: false });
    },
    // la caméra glisse vers le chantier s'il est hors de l'écran (surtout sur téléphone)
    montrer(r) {
      const b = box(r), k = Game.goal || Game.cam, sx = (b.x + b.w / 2 - k.x) * k.z + Game.W / 2, sy = (b.y + b.h / 2 - k.y) * k.z + Game.H / 2;
      if (sx > Game.W * .12 && sx < Game.W * .88 && sy > 90 && sy < Game.H - 110) return;
      Game.goal = { z: k.z, x: b.x + b.w / 2, y: b.y + b.h / 2 };
    },
    step(dt) {
      this.tremble = Math.max(0, this.tremble - dt);
      const S = Sim.S;
      for (const a of this.l) {
        if (!a.vu) { a.vu = true; if (a.kind !== 'down') this.montrer(a.r); }
        a.t += dt; const b = box(a.r), k = a.t / (a.dur * a.pose);
        if (a.coup < a.coups && k >= a.coup / a.coups) { // un coup de marteau, de la poussière et des éclats
          a.coup++; if (a.coup > 1) Sound.play('hammer');
          const y = a.kind === 'down' ? b.y + b.h * clamp(k, 0, 1) : b.y + b.h - b.h * clamp(k + 1 / a.coups, 0, 1);
          Fx.add(10, () => ({ x: b.x + Math.random() * b.w, y, vx: (Math.random() - .5) * 140, vy: -50 - Math.random() * 90, g: 420, r: 2 + Math.random() * 2.6, life: .7, k: 'chip', vr: 6, c: Math.random() < .5 ? '#c9a06a' : '#b8ab98' }));
          Fx.add(6, () => ({ x: b.x + Math.random() * b.w, y: y + 4, vx: (Math.random() - .5) * 40, vy: -6 - Math.random() * 18, g: -6, drag: 1.4, r: 8 + Math.random() * 9, life: .8, k: 'puff', c: '#d9c7a4' }));
        }
        if (!a.fini && a.t >= a.dur * a.pose && a.kind !== 'down') { // c'est fini : l'échafaudage tombe
          a.fini = true; this.tremble = Fx.calm ? 0 : .28;
          Fx.dust(b.x, b.y + b.h - SLAB, b.w); Fx.sparkle(b.x, b.y, b.w, b.h); if (a.kind === 'build') Fx.confetti(b.x, b.y + 30, b.w);
          Sound.play(a.kind === 'build' ? 'seal' : 'levelup');
        }
      }
      this.l = this.l.filter(a => a.t < a.dur && (a.kind === 'down' || S.rooms.includes(a.r)));
    },
    secousse() { return this.tremble ? Math.sin(this.tremble * 90) * this.tremble * 14 : 0; },
    // dessine une salle en la coupant à la hauteur déjà bâtie
    salle(c, r, dessin) {
      const a = this.l.find(o => o.r === r && o.kind === 'build');
      if (!a || a.t >= a.dur * a.pose) return dessin();
      const b = box(r), p = monte(a); c.save(); c.beginPath(); c.rect(b.x - 3, b.y + b.h * (1 - p), b.w + 6, b.h * p + 16); c.clip(); dessin(); c.restore();
    },
    draw(c, env, t, etat) {
      for (const a of this.l) {
        const b = box(a.r), fin = clamp((a.t - a.dur * a.pose) / (a.dur * (1 - a.pose) || 1), 0, 1), sol = b.y + b.h - 8;
        if (a.kind === 'down') { // la salle démolie s'affaisse
          const k = clamp(a.t / a.dur, 0, 1); c.save(); c.globalAlpha = 1 - k * k; c.beginPath(); c.rect(b.x, b.y + b.h * k, b.w, b.h * (1 - k)); c.clip();
          c.translate(Math.sin(a.t * 60) * 3, b.h * k * .35); ArtWorld.room(c, a.r.type, a.r.level, b.x, b.y, env, etat(a.r)); c.restore(); continue;
        }
        if (a.kind === 'build' && a.t < a.dur * a.pose) {
          const y = b.y + b.h * (1 - monte(a)); echafaudage(c, b, y); assise(c, b, y); ouvriers(c, b, Math.min(y - 2, sol), t, 'work', 1);
          continue;
        }
        if (a.kind === 'up' && a.t < a.dur * a.pose) { // un bandeau doré balaie la salle
          const k = a.t / (a.dur * a.pose), y = b.y + b.h * (1 - k), g = c.createLinearGradient(0, y - 30, 0, y + 30);
          g.addColorStop(0, 'rgba(255,214,92,0)'); g.addColorStop(.5, 'rgba(255,230,140,.75)'); g.addColorStop(1, 'rgba(255,214,92,0)');
          echafaudage(c, b, y); c.fillStyle = g; c.fillRect(b.x, Math.max(b.y, y - 30), b.w, 60); ouvriers(c, b, sol, t, 'work', 1);
          continue;
        }
        if (fin < .4) { // l'échafaudage s'effondre et un éclat de lumière passe sur la salle
          const k = fin / .4; c.save(); c.beginPath(); c.rect(b.x - 10, b.y - 30, b.w + 20, b.h + 34); c.clip(); c.globalAlpha = 1 - k; c.translate(0, k * k * b.h); echafaudage(c, b, b.y + 8); c.restore();
          c.fillStyle = `rgba(255,240,190,${.55 * (1 - k)})`; c.fillRect(b.x, b.y, b.w, b.h);
          c.strokeStyle = `rgba(255,214,92,${1 - k})`; c.lineWidth = 4 + 6 * k; c.strokeRect(b.x - k * 14, b.y - k * 14, b.w + k * 28, b.h + k * 28);
        }
        if (fin < .55) ouvriers(c, b, sol, t, 'cheer', clamp((.55 - fin) / .2, 0, 1));
        banniere(c, b, a.kind === 'up' ? `${ROOMS[a.r.type].name} : niveau ${a.r.level} !` : `${ROOMS[a.r.type].name} !`, fin);
      }
    }
  };
})();
