// La vie de la taverne : paroles des clients, trinquées, souris, ménestrels, portraits qui parlent, carte des expéditions.
const TROUPES = {
  rebec: { name: 'Les Deux du Rebec', cost: 60, ch: 2, renown: 140, n: 2, sat: 4, crowd: 1.06, fame: 0, desc: 'Ils connaissent quatre airs et les jouent très bien.' },
  tambour: { name: 'La Compagnie du Tambour', cost: 350, ch: 3, renown: 340, n: 3, sat: 7, crowd: 1.14, fame: 1, desc: 'On les entend depuis le pont. Les gens viennent voir.' },
  reine: { name: 'Les Chantres de la Reine', cost: 1800, ch: 4, renown: 650, n: 4, sat: 12, crowd: 1.22, fame: 5, desc: 'Ils ont chanté à la cour et le rappellent souvent.' }
};

const Vie = {
  says: [], suite: [], cheer: {}, mouse: null, t: 0, nextSay: 2, nextCheer: 8, type: 0,
  calm: matchMedia('(prefers-reduced-motion:reduce)').matches,

  /* ---------- ménestrels ---------- */
  troupe() { const S = Sim.S; return S && S.troupe && S.troupe.day === S.day && S.min >= 1080 ? TROUPES[S.troupe.k] : null; },
  hire(k) {
    const S = Sim.S, d = TROUPES[k]; if (S.troupe && S.troupe.day === S.day) return 'Des ménestrels sont déjà engagés pour ce soir'; if (Sim.lock(d)) return Sim.lock(d); if (S.min >= 1260) return 'Trop tard pour ce soir'; if (S.coins < d.cost) return 'Pas assez de deniers'; if (!Sim.ofType('salle').length) return 'Il leur faut une salle';
    Sim.pay(d.cost, 'ménestrels'); S.troupe = { k, day: S.day }; S.stats.troupes = (S.stats.troupes || 0) + 1; return '';
  },
  cards() {
    const S = Sim.S, tonight = S.troupe && S.troupe.day === S.day ? S.troupe.k : null;
    return '<h3>Engager des ménestrels</h3><p class="note">Ils jouent ce soir à partir de 18 h : plus de monde et des clients plus contents. Une troupe par jour.</p>' + Object.entries(TROUPES).map(([k, d]) => { const lock = Sim.lock(d), mine = tonight === k; return `<button class="card ${mine ? 'new' : lock || tonight || S.coins < d.cost ? 'off' : ''}" data-a="troupe:${k}" ${tonight ? 'disabled' : ''}>${UI.face(['barde', 'conteur', 'dame'][Object.keys(TROUPES).indexOf(k)], 5, 46)}<span><span class="t">${d.name}</span><br><span class="d">${lock ? lock : d.desc}${d.fame && !lock ? ` +${d.fame} de renommée.` : ''}</span></span>${mine ? UI.ico('check', 26) : lock ? UI.ico('lock', 26) : UI.cost(d.cost)}</button>`; }).join('');
  },
  // dessinés parmi les personnages, derrière les tables
  band(c, env) {
    const d = this.troupe() || (Sim.S.fete === 'bal' && Sim.S.min >= 1080 ? { n: 2 } : null); if (!d) return; const r = Sim.ofType('salle').sort((a, b) => a.f - b.f || a.c - b.c)[0]; if (!r) return; const w = ROOMS.salle.w * CELL_W, x0 = r.c * CELL_W, y = -r.f * CELL_H - SLAB, t = env.t || 0;
    const kinds = ['barde', 'conteur', 'dame', 'barde'];
    for (let i = 0; i < d.n; i++) { const x = x0 + w * (i + .6) / (d.n + .2); ArtPeople.draw(c, x, y - 4, { kind: kinds[i], seed: 31 + i * 17 }, 'play', t + i * .37, i % 2 ? -1 : 1); }
    c.save(); c.textAlign = 'center'; c.font = '800 15px serif'; c.lineWidth = 3; c.strokeStyle = '#2a1a16';
    for (let i = 0; i < d.n * 3; i++) { const u = (t * .4 + i * .29) % 1, x = x0 + w * (Math.floor(i / 3) + .6) / (d.n + .2) + Math.sin(u * 7 + i) * 14, ny = y - 62 - u * 60; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = ['#ffd977', '#fff2d2', '#f0a35c'][i % 3]; const s = i % 2 ? '♪' : '♫'; c.strokeText(s, x, ny); c.fillText(s, x, ny); }
    c.restore();
  },

  /* ---------- paroles et trinquées ---------- */
  line(p) {
    const S = Sim.S, pick = l => l[Math.random() * l.length | 0];
    if (typeof Visiteurs !== 'undefined') { const v = Visiteurs.ligne(p); if (v) return v; }
    if (p.host) return pick({ berthe: ['Ta porte ne grince plus. Je suis presque déçue.', 'Une brune, et vite : mon enclume refroidit.', 'Je tape dur, je bois doux.'], merlot: ['J’ai connu un roi… ou un cousin à lui.', 'Écoutez celle-là ! Je l’ai oubliée.', 'De mon temps, la soif était plus grande.'], sylve: ['Chut. Quelqu’un entre. C’est le courant d’air.', 'Belle soirée pour ne rien chasser.', 'J’ai suivi un lièvre. Il m’a semée.'], gobie: ['La rivière monte. Tant mieux, je flotte.', 'Mon bac, mes règles.', 'Un poisson m’a fait un clin d’œil.'], cornue: ['Intéressante, cette mousse. Explosive ?', 'Mes sourcils repoussent.', 'J’ai changé du plomb en plomb. Un début.'], ortie: ['Mon corbeau a soif.', 'Ça manque de romarin. Et d’orteil.', 'Une tisane ? Survivable.'], grondin: ['Bonne cave. Très bonne. Trop petite.', 'La mousse ne ment pas.', 'J’ai un caillou dans la botte. Un beau.'], vermeille: ['Vous n’avez rien vu.', 'La cour s’ennuie, elle.', 'Je ne suis pas là. Servez-moi quand même.'] }[p.host] || ['Santé !']);
    if (p.kind === 'voleur') return pick(['Quel joli comptoir…', 'Moi ? Je regarde.', 'Elle est lourde, votre caisse ? Simple curiosité.', 'J’ai les doigts qui s’ennuient.']);
    if (p.st === 'wait') return Gens.phrase(p);
    const fe = this.troupe(); if (fe && Math.random() < .4) return pick(['Encore un air !', 'Ça, c’est de la musique !', 'Qui danse avec moi ?']);
    if (S.fete && S.min >= 1080 && Math.random() < .4) return pick(['Quelle fête !', 'Vive le Sanglier !', 'Je reviendrai demain.']);
    if (Math.random() < .12) { const l = []; if (S.weather === 'pluie' || S.weather === 'orage') l.push('Quel temps de chien ! Même le chien le dit.', 'Je suis venu à la nage.'); if (S.weather === 'neige') l.push('J’ai les pieds gelés. Les deux, et le troisième.'); if (S.season === 1 && S.weather === 'clair') l.push('Quelle chaleur ! Je fonds par le chapeau.'); if (l.length) return pick(l); }
    return Gens.phrase(p);
  },
  dire(p, text) { this.says = this.says.filter(s => s.p !== p); this.says.push({ p, text, t: 0 }); ArtPeople.talk(p.look || p.kind || p.role, p.seed, 2.6); },
  seated() { return Sim.S.patrons.filter(p => p.seat && (p.st === 'consume' || p.st === 'wait')); },
  seen(p) { const g = Game, x = (p.x - g.cam.x) * g.cam.z + g.W / 2, y = (-p.f * CELL_H - 60 - g.cam.y) * g.cam.z + g.H / 2; return x > 40 && x < g.W - 40 && y > 90 && y < g.H - 90; },
  step(dt) {
    this.t += dt; const S = Sim.S, la = p => p.role ? S.staff.includes(p) : S.patrons.includes(p) && p.st !== 'leave'; this.says = this.says.filter(s => (s.t += dt) < 3.6 && la(s.p)); for (const id in this.cheer) if ((this.cheer[id] -= dt) <= 0) delete this.cheer[id];
    // la suite d'une causerie : chacun répond à son tour, tant que les deux sont là
    if (this.suite.length) { if (!this.suite.every(r => la(r.p))) this.suite = []; else { for (const r of this.suite) r.retard -= dt; if (this.suite[0].retard <= 0) { const r = this.suite.shift(); this.dire(r.p, r.text); if (!this.suite.length) this.nextSay = 4; } } return; }
    if ((this.nextSay -= dt) < 0) {
      this.nextSay = 2.2 + Math.random() * 3; const l = this.seated().filter(p => this.seen(p) && !this.says.some(s => Math.abs(s.p.x - p.x) < 150 && s.p.f === p.f));
      if (this.says.length >= (Game.W < 760 ? 1 : 3)) return;
      const c = Math.random() < .4 && !Game.demo && Gens.causerie(this.seated().filter(p => this.seen(p)));
      if (c) { this.suite = c.map((r, n) => ({ ...r, retard: n ? 3.7 * n : 0 })); for (let n = this.suite.length - 1; n > 0; n--) this.suite[n].retard -= this.suite[n - 1].retard; return; }
      const equipe = Math.random() < .14 ? S.staff.filter(p => this.seen(p)) : [];
      if (equipe.length) { const p = equipe[Math.random() * equipe.length | 0]; this.dire(p, Gens.phrase(p)); return; }
      if (l.length) { const p = l[Math.random() * l.length | 0]; this.dire(p, this.line(p)); if (Math.random() < .3) for (const o of l) if (o !== p && o.f === p.f && Math.abs(o.x - p.x) < 110) ArtPeople.laugh(o.look || o.kind, o.seed, 1.6); }
    }
    if ((this.nextCheer -= dt) < 0) {
      this.nextCheer = 9 + Math.random() * 12; const l = this.seated().filter(p => p.st === 'consume' && p.sat > 55), a = l[Math.random() * l.length | 0]; if (!a) return; const g = l.filter(p => p.seat.room === a.seat.room).slice(0, 4); if (g.length < 2) return;
      for (const p of g) this.cheer[p.id] = 1.7; if (this.seen(a) && !Game.demo && Game.cam.z > .7) Sound.play('sante', { pan: Game.panOf(a.x) });
    }
  },
  draw(c, env, dt) {
    this.step(Math.min(.1, dt || .016)); const S = Sim.S, t = env.t || 0;
    // une souris qui traverse la cave ou la réserve
    const m = this.mouse; if (!m) { if (Math.random() < .004) { const l = S.rooms.filter(r => r.type === 'cave' || r.type === 'reserve'), r = l[Math.random() * l.length | 0]; if (r) { const d = Math.random() < .5 ? 1 : -1, x0 = r.c * CELL_W + 8, x1 = (r.c + ROOMS[r.type].w) * CELL_W - 8; this.mouse = { x: d > 0 ? x0 : x1, end: d > 0 ? x1 : x0, d, y: -r.f * CELL_H - SLAB, seed: Math.random() * 99 | 0 }; } } }
    else { const stop = Math.sin(t * 2.3) > .7; m.x += m.d * dt * (stop ? 0 : 46); Animals.draw(c, 'mouse', m.x, m.y, { dir: m.d, t, state: stop ? 'sit' : 'walk', seed: m.seed }); if ((m.end - m.x) * m.d <= 0) this.mouse = null; }
    // bulles de paroles, lisibles quel que soit le zoom
    const z = Game.cam.z; if (Game.demo || z < .55) return; const fs = Math.max(10.5, 13 / z); c.save(); c.font = `800 ${fs}px "Alegreya Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const s of this.says) {
      const p = s.p; if (p.moodT > 0 || p.st === 'wait' && p.pat < .75) continue; const words = s.text.split(' '), lines = ['']; for (const w of words) { const i = lines.length - 1, q = (lines[i] + ' ' + w).trim(); if (c.measureText(q).width > fs * 9.5 && lines[i]) lines.push(w); else lines[i] = q; }
      const bw = Math.max(...lines.map(l => c.measureText(l).width)) + fs, bh = lines.length * fs * 1.12 + fs * .55, x = p.x, y = -p.f * CELL_H - SLAB - 70 - bh / 2, a = Math.min(1, s.t * 6, (3.6 - s.t) * 3);
      c.globalAlpha = Math.max(0, a); c.fillStyle = '#fbf3dc'; c.strokeStyle = '#2a1a16'; c.lineWidth = 1.6; c.beginPath(); const l = x - bw / 2, top = y - bh / 2, rad = fs * .5; c.moveTo(l + rad, top); c.arcTo(l + bw, top, l + bw, top + bh, rad); c.arcTo(l + bw, top + bh, l, top + bh, rad); c.lineTo(x + 6, top + bh); c.lineTo(x, top + bh + 8); c.lineTo(x - 3, top + bh); c.arcTo(l, top + bh, l, top, rad); c.arcTo(l, top, l + bw, top, rad); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2a1a16'; lines.forEach((ln, i) => c.fillText(ln, x, top + fs * .84 + i * fs * 1.12));
    }
    c.restore();
  },

  /* ---------- portraits qui parlent ---------- */
  speak() {
    clearInterval(this.type); const m = $('modal'), pt = m.querySelector('.pt.who'), p = m.querySelector('.sheet>p'); if (!pt || !p || p.children.length || this.calm || m.querySelector('.sheet.calme')) return;
    const text = p.textContent, rate = (pt.dataset.f === '1' ? 1.4 : .9) + (Math.random() - .5) * .12; p.innerHTML = '<span></span><span class="hush"></span>'; const [a, b] = p.children; b.textContent = text; let i = 0, n = 0; pt.classList.add('talk');
    const end = () => { clearInterval(this.type); a.textContent = text; b.textContent = ''; pt.classList.remove('talk'); };
    this.type = setInterval(() => { if (!p.isConnected) return clearInterval(this.type); i += 2; n++; a.textContent = text.slice(0, i); b.textContent = text.slice(i); if (n % 4 === 1 && /\p{L}/u.test(text[i] || '')) Sound.play('parle', { rate }); if (i >= text.length) end(); }, 34);
    p.parentNode.addEventListener('click', end, { once: true });
  },

  /* ---------- carte des expéditions ---------- */
  PLACES: { bois: [27, 40, 'Bois'], mine: [40, 74, 'Mine'], ruine: [53, 33, 'Temple'], tour: [66, 62, 'Tour'], mer: [87, 76, 'Île'], dragon: [81, 23, 'Dragon'] }, HOME: [11, 64], mapURL: '',
  paint() {
    if (this.mapURL) return this.mapURL; const W = 420, H = 270, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const c = cv.getContext('2d'); c.scale(2, 2); c.lineJoin = c.lineCap = 'round';
    let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, at = ([x, y]) => [x * W / 100, y * H / 100];
    c.fillStyle = '#ead7a6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${R() < .5 ? '120,80,35' : '255,248,220'},${.04 + R() * .09})`; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 7, 0, 7); c.fill(); }
    c.strokeStyle = '#4a2c1a'; const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
    // mer au sud-est et rivière
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(W, H * .5); c.bezierCurveTo(W * .8, H * .55, W * .76, H * .8, W * .72, H); c.lineTo(W, H); c.closePath(); c.fillStyle = '#8fb3bd'; c.fill(); c.stroke();
    c.lineWidth = 1; for (let i = 0; i < 26; i++) { const x = W * (.76 + R() * .22), y = H * (.62 + R() * .35); c.beginPath(); c.arc(x, y, 4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    c.lineWidth = 9; c.strokeStyle = '#7fa6b4'; c.beginPath(); c.moveTo(W * .2, 0); c.bezierCurveTo(W * .12, H * .35, W * .3, H * .5, W * .2, H); c.stroke(); c.strokeStyle = '#4a2c1a'; c.lineWidth = 1.2;
    const tree = (x, y, k) => { poly([[x - 6 * k, y], [x, y - 17 * k], [x + 6 * k, y]], R() < .5 ? '#5e7f3a' : '#476b35'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 3); c.stroke(); };
    const trees = []; for (let i = 0; i < 46; i++) trees.push([W * (.22 + R() * .16), H * (.18 + R() * .34)]); for (let i = 0; i < 14; i++) trees.push([W * (.02 + R() * .12), H * (.06 + R() * .28)]); trees.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => tree(x, y, .8 + R() * .5));
    const hill = (x, y, w, h, snow) => { poly([[x - w, y], [x, y - h], [x + w, y]], '#b39a74'); if (snow) poly([[x - w * .34, y - h * .66], [x, y - h], [x + w * .34, y - h * .66], [x + w * .1, y - h * .72], [x - w * .08, y - h * .62]], '#f6efdd'); };
    for (const [x, y, w, h, n] of [[.72, .24, 26, 36, 1], [.9, .28, 30, 44, 1], [.81, .3, 36, 62, 1], [.36, .82, 30, 30], [.45, .84, 26, 24], [.6, .14, 24, 26]]) hill(W * x, H * y, w, h, n);
    let [x, y] = at(this.PLACES.mine); c.fillStyle = '#2a1a16'; c.beginPath(); c.arc(x, y + 6, 8, Math.PI, 0); c.fill();
    [x, y] = at(this.PLACES.ruine); for (const [dx, h] of [[-13, 20], [-4, 14], [5, 22]]) poly([[x + dx, y + 8], [x + dx, y + 8 - h], [x + dx + 6, y + 11 - h], [x + dx + 6, y + 8]], '#d8cdb4');
    [x, y] = at(this.PLACES.tour); poly([[x - 7, y + 10], [x - 6, y - 18], [x + 6, y - 18], [x + 7, y + 10]], '#cbb996'); poly([[x - 9, y - 18], [x, y - 34], [x + 9, y - 18]], '#39496b');
    [x, y] = at(this.PLACES.mer); c.fillStyle = '#d9c184'; c.beginPath(); c.ellipse(x, y + 8, 22, 9, 0, 0, 7); c.fill(); c.stroke(); tree(x + 8, y + 6, 1);
    [x, y] = at(this.PLACES.dragon); c.fillStyle = '#b32d18'; c.beginPath(); c.moveTo(x - 4, y - 4); c.quadraticCurveTo(x - 26, y - 26, x - 30, y - 6); c.quadraticCurveTo(x - 18, y - 10, x - 6, y + 4); c.quadraticCurveTo(x + 8, y + 10, x + 14, y - 8); c.quadraticCurveTo(x + 4, y - 14, x - 4, y - 4); c.fill(); c.stroke();
    // le Sanglier et les chemins en pointillés
    const [hx, hy] = at(this.HOME); c.setLineDash([3, 5]); c.lineWidth = 1.8; c.strokeStyle = '#8d2313'; for (const k in this.PLACES) { const [px, py] = at(this.PLACES[k]); c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + px) / 2, (hy + py) / 2 + 22, px, py + 8); c.stroke(); } c.setLineDash([]); c.strokeStyle = '#4a2c1a'; c.lineWidth = 1.4;
    poly([[hx - 13, hy + 12], [hx - 13, hy - 4], [hx + 13, hy - 4], [hx + 13, hy + 12]], '#e8d8b4'); poly([[hx - 17, hy - 4], [hx, hy - 19], [hx + 17, hy - 4]], '#a3452c'); c.fillStyle = '#4a2c1a'; c.fillRect(hx - 3, hy + 2, 6, 10);
    // rose des vents
    c.save(); c.translate(W * .92, H * .5); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poly([[0, -17], [4, -4], [0, 0]], '#e8b23a'); poly([[0, -17], [-4, -4], [0, 0]], '#8a5c10'); } c.restore();
    c.lineWidth = 6; c.strokeStyle = 'rgba(90,50,20,.35)'; c.strokeRect(0, 0, W, H);
    return this.mapURL = cv.toDataURL();
  },
  map() {
    const S = Sim.S, e = S.exp; let mark = '';
    if (e) { const d = QUESTS[e.q], tot = d.days, done = Math.max(0, Math.min(1, (tot - (e.back - S.day) + (S.min - 480) / 960) / (tot + 1))), [hx, hy] = this.HOME, [px, py] = this.PLACES[e.q]; mark = `<span class="party" style="left:${hx + (px - hx) * done}%;top:${hy + (py - hy) * done}%">${UI.face('aventurier', e.team[0].seed, 34)}</span>`; }
    return `<div class="carte"><img src="${this.paint()}" alt="Carte du comté" width="420" height="270">` + Object.entries(this.PLACES).map(([k, [x, y, n]]) => { const lock = S.renown < QUESTS[k].renown; return `<button class="lieu ${lock ? 'lock' : ''} ${e && e.q === k ? 'on' : ''}" style="left:${x}%;top:${y}%" ${e ? 'disabled' : ''} data-a="quest:${k}" aria-label="${QUESTS[k].name}">${lock ? '?' : n}</button>`; }).join('') + mark + '</div>';
  }
};

/* ---------- branchements ---------- */
ACT.troupe = k => { if (UI.res(Vie.hire(k), TROUPES[k].name + ' joueront ce soir', 'horn')) UI.draw(true); };
{
  const menu = UI.p_menu; UI.p_menu = function (t) { const h = menu.call(this, t); return t === 'fete' ? h + Vie.cards() : h; };
  const guests = UI.p_guests; UI.p_guests = function (t) { const h = guests.call(this, t); return t !== 'hosts' && t !== 'dice' && !this.quest ? Vie.map() + h : h; };
  const modal = UI.modal; UI.modal = function (h, cls) { modal.call(this, h, cls); Vie.speak(); };
  const sub = ACT.sub; ACT.sub = (t, k) => { sub(t, k); if (t === 'books') { const p = $('panel'); p.classList.remove('turn'); void p.offsetWidth; p.classList.add('turn'); setTimeout(() => p.classList.remove('turn'), 500); } };
}

/* ---------- événements ---------- */
GAME_EVENTS.push(
  { id: 'menestrel_perdu', title: 'Un ménestrel sans public', icon: 'note', look: { kind: 'barde', seed: 44 }, w: 7, cond: S => S.renown >= 30, text: 'Il a chanté toute la route sans trouver une oreille. Il propose de jouer pour un lit et une soupe. Sa voix est… présente.', choices: [
    { label: 'Offrir la soupe', needCoins: 10, out: [{ p: .7, text: 'Il chante juste, finalement. La salle reprend le refrain.', fx: { coins: -10, moral: 8, renown: 3 } }, { p: .3, text: 'Il chante. Les clients découvrent le silence et le regrettent.', fx: { coins: -10, moral: -3, crowd: .85 } }] },
    { label: 'Souhaiter bonne route', out: [{ p: 1, text: 'Il part en composant une chanson sur votre avarice.', fx: {} }] }] },
  { id: 'colporteur', title: 'La charrette du colporteur', icon: 'cart', look: { kind: 'marchand', seed: 12 }, w: 8, cond: S => S.day > 3, text: '« Orge du sud, presque sèche, presque sans charançons. Un prix d’ami, parce que vous avez une bonne tête. »', choices: [
    { label: 'Prendre le lot', needCoins: 25, out: [{ p: .75, text: 'L’orge est bonne. Les charançons étaient en option.', fx: { coins: -25, items: { orge: 20 } } }, { p: .25, text: 'La moitié était de la paille. La tête, c’était la sienne.', fx: { coins: -25, items: { orge: 6 } } }] },
    { label: 'Non merci', out: [{ p: 1, text: 'Il repart vers une autre bonne tête.', fx: {} }] }] },
  { id: 'souris_cave', title: 'Des invitées à la cave', icon: 'cave', look: null, w: 7, cond: S => S.day > 4, text: 'On a vu une souris près des tonneaux. Puis sa cousine. Puis toute une noce.', choices: [
    { label: 'Payer le chasseur de rats', needCoins: 20, out: [{ p: 1, text: 'La noce est annulée. Le chat fait mine d’avoir tout réglé.', fx: { coins: -20 } }] },
    { label: 'Laisser faire le chat', out: [{ p: .55, text: 'Le chat se surpasse. On l’applaudit, il s’en moque.', fx: { moral: 6 } }, { p: .45, text: 'Le chat dormait. La salle n’est plus très propre.', fx: { dirt: 5, renown: -2 } }] }] },
  { id: 'peintre', title: 'Un peintre ambulant', icon: 'quill', look: { kind: 'conteur', seed: 61 }, w: 5, once: true, cond: S => S.renown >= 90, text: '« Je peins les grandes maisons. La vôtre est moyenne, mais j’ai du talent pour deux. »', choices: [
    { label: 'Commander le tableau', needCoins: 120, out: [{ p: .8, text: 'Le tableau flatte beaucoup la façade. Les voyageurs viennent vérifier.', fx: { coins: -120, renown: 14, crowd: 1.2 } }, { p: .2, text: 'On dirait une grange en feu. Il appelle cela « la lumière ».', fx: { coins: -120, renown: 3 } }] },
    { label: 'Garder ses deniers', out: [{ p: 1, text: 'Il peint la maison d’en face, par dépit.', fx: {} }] }] },
  { id: 'defi_chopes', title: 'Le concours improvisé', icon: 'mug', look: { kind: 'bucheron', seed: 9 }, w: 7, cond: S => S.renown >= 45, text: 'Deux bûcherons veulent savoir qui boit le plus vite. Toute la salle parie. Il ne manque que votre permission.', choices: [
    { label: 'Laisser faire', out: [{ p: .65, text: 'Un triomphe : on en parlera jusqu’au marché. Les chopes survivent.', fx: { coins: 35, renown: 4 } }, { p: .35, text: 'Le perdant conteste. Le banc aussi, à la fin.', fx: { coins: 15, brawl: true } }] },
    { label: 'Interdire', out: [{ p: 1, text: 'La salle boude avec dignité.', fx: { moral: -2 } }] }] }
);

// icônes dédiées pour les entrées de la barre ajoutées par le Comptoir et l'Extérieur
