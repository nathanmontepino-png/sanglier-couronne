// Boucle de jeu, caméra, rendu du monde et entrées à la souris ou au doigt.
const Game = {
  cam: { x: 330, y: -90, z: 1 }, floats: [], t: 0, KEY: 'sanglier-couronne-1', hover: null, menuS: null,
  init() {
    this.cv = $('cv'); this.ctx = this.cv.getContext('2d'); addEventListener('resize', () => { this.size(); this.fit(); }); this.size(); this.input(); new ResizeObserver(() => { const h = $('top').offsetHeight; if (h) document.documentElement.style.setProperty('--th', h + 'px'); }).observe($('top')); new ResizeObserver(() => { const h = $('dock').offsetHeight; if (h) document.documentElement.style.setProperty('--dh', h + 'px'); }).observe($('dock')); Sim.on = (t, d) => this.event(t, d);
    try { const p = JSON.parse(localStorage.getItem(this.KEY + 'p') || '{}'); for (const k of ['sfx', 'music', 'vs', 'vm', 'big']) if (typeof p[k] === typeof UI[k]) UI[k] = p[k]; } catch (e) {}
    this.bigText(); this.volumes(); const hot = window.claude && window.claude.hot, boot = d => { if (d && d.S && !d.S.lecon) { Parties.init(); this.start(d.S); } else this.titleScreen(); };
    if (hot && hot.snapshot) hot.snapshot(() => ({ S: UI.playing ? Sim.S : null })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
    let last = performance.now(); const loop = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; this.adapt(dt); try { this.frame(dt); } catch (e) { if (!this.err) { this.err = 1; console.error(e); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    addEventListener('visibilitychange', () => { if (document.hidden) this.save(); }); addEventListener('pagehide', () => this.save());
  },
  titleScreen() {
    // Décor d'accueil : une taverne prospère un soir d'été
    this.demo = true; Sim.fresh(); const S = Sim.S, add = (type, f, c, level) => S.rooms.push({ id: S.id++, type, level, f, c });
    S.rooms.forEach(r => r.level = 2); S.rooms[2].plan = { rec: { orge: 3 }, repeat: true }; add('cuisine', 0, 5, 2); add('salle', 1, 0, 3); add('scene', 1, 2, 2); add('chambre', 1, 3, 2); add('jeux', 1, 4, 1); add('chambre', 2, 0, 3); add('jardin', 2, 1, 2); add('cave', -1, 1, 3); add('cave', -1, 2, 2); add('reserve', -1, 3, 2);
    S.renown = 380; S.coins = 1e6; S.items.orge = 60; S.items.legumes = 30; S.items.viande = 20; S.items.fromage = 10; S.min = 1080; S.day = 9; S.season = 1; S.eventAt = []; S.queue = [];
    for (const k of ['blonde', 'rouge', 'amere', 'hydromel', 'brune', 'blanche']) Sim.addBarrels(k, 80, 2); for (const r of ['serveur', 'serveur', 'barde', 'cuisinier', 'garde']) { const p = Sim.mkStaff(r, 3); S.staff.push(p); } Sim.stations();
    for (let i = 0; i < 24; i++) Sim.spawn(); for (let i = 0; i < 190; i++) Sim.step(.5); this.demo = true; this.floats = []; this.fit(); Parties.init(); const s = this.stored(); UI.title(s && s.day);
  },
  stored() { return Parties.read(); },
  save() { if (UI.playing && !Sim.S.over && !Sim.S.lecon && !Lecon.on) Parties.write(Parties.n, Sim.S); },
  prefs() { try { localStorage.setItem(this.KEY + 'p', JSON.stringify({ sfx: UI.sfx, music: UI.music, vs: UI.vs, vm: UI.vm, big: UI.big })); } catch (e) {} },
  bigText() { document.documentElement.classList.toggle('big', !!UI.big); },
  volumes() { Sound.setSfx(UI.sfx); Sound.setMusic(UI.music); if (Sound.setVolume) { Sound.setVolume('music', UI.vm); Sound.setVolume('sfx', UI.vs); } },
  // Nouvelle partie : terrain nu, avec le tuto (ou sans : opt.tuto === false). opt.libre (essais) : petite taverne toute prête.
  start(o, opt) {
    this.demo = false; this.floats = []; UI.sure = 0; this.founding = false; Lecon.on = !!(opt && opt.lecon); Chantier.reset(); const k = opt && opt.keep, neuf = !o && !(opt && opt.libre), lecon = neuf && !k && !(opt && opt.tuto === false); if (o) Sim.load(o); else { Sim.fresh('', opt && opt.level, neuf); if (neuf) { Sim.S.tuto = lecon ? 0 : -1; Sim.S.tutoV = 2; } }
    if (k) { const S = Sim.S; if (k.blason) S.blason = k.blason; S.name = k.name; S.vus = k.vus.slice(); }
    if (neuf && !lecon) Tuto.libre();
    UI.indoors(); UI.lastPage = {}; UI.build = null; UI.moving = 0; UI.neuf = {}; UI.unlockAt = Date.now(); Tuto.cur = -1; Fx.p = []; Fx.cat = { x: 220, f: 0, tx: 220, tf: 0, wait: 6, dir: 1, sit: true, purr: 0 }; UI.cur = null; UI.closeModal(); UI.close(); UI.playing = true; UI.speed = 1; UI.mix = { orge: 3 }; UI.mixStyle = 'petite'; UI.brewery = 0;
    for (const i of ['top', 'dock', 'goals', 'zoomer']) $(i).hidden = false; Sound.unlock(); this.fit(true);
    if (neuf && !k && typeof Comptoir !== 'undefined' && Comptoir.fonder) { this.founding = true; UI.draw(true); Comptoir.fonder(() => { this.founding = false; UI.draw(true); this.fit(true); this.save(); UI.next(); }); return; }
    UI.draw(true); this.save(); UI.next();
  },

  // Recommencer de zéro sans la leçon : terrain nu, même nom, même blason, même difficulté
  restart() { const o = Sim.S; this.start(null, { level: o.diff, keep: { blason: o.blason && { ...o.blason }, name: o.name, vus: o.vus || [] } }); },

  /* ---------- événements de la simulation ---------- */
  event(t, d) {
    if (this.demo) return; const P = n => Sound.play(n);
    if (t === 'coin') { if (this.floats.length < 40) this.floats.push({ x: d.x, y: -d.f * CELL_H - 90, n: d.n, t: 0 }); if (d.n > 0) { Sound.play('coin', { pan: this.panOf(d.x) }); Fx.coins(d.x, -d.f * CELL_H - 62, d.n); } }
    else if (t === 'pour') P('pour'); else if (t === 'cook') P('cook'); else if (t === 'serve') P('serve');
    else if (t === 'build') { P('build'); const r = d.r; if (r) Chantier.start(r, Sim.S.rooms.includes(r) ? 'build' : 'down'); } else if (t === 'upgrade') { P('upgrade'); const r = d.r; if (r) Chantier.start(r, 'up'); else Fx.sparkle(-TOWER_W, -260, 700, 240); }
    else if (t === 'deed') { P('levelup'); UI.toast('Haut fait : ' + d.name, false, 'star'); Fx.confetti(100, -150, 400); } else if (t === 'brew') P('brew'); else if (t === 'rescue') UI.toast('Votre grand-tante vous fait passer une bourse pour repartir.', false, 'coin');
    else if (t === 'brewed') UI.toast(d.flop ? 'Le brassin a tourné en bibine' : `${d.n} tonneaux de ${STYLES[d.style].name} en cave`, d.flop, 'barrel');
    else if (t === 'discover') { P('discover'); UI.toast('Découverte : ' + STYLES[d.style].name, false, 'star'); }
    else if (t === 'levelup') { P('levelup'); Fx.sparkle(d.p.x - 20, -d.p.f * CELL_H - 80, 40, 60); UI.toast(d.p.role === 'tavernier' ? `Vous passez au talent ${d.p.skill}` : `${d.p.name} passe au talent ${d.p.skill}`, false, 'star'); }
    else if (t === 'brawl') { P('brawl'); UI.toast('Bagarre ! Cliquez dessus pour la calmer', true, 'anger'); }
    else if (t === 'theft') { P('error'); if (d.loot) UI.toast(`Un voleur file avec ${d.loot} deniers : cliquez dessus !`, true, 'skull'); }
    else if (t === 'caught') { P('win'); UI.toast('Voleur attrapé' + (d.loot ? ', butin récupéré' : ''), false, 'sword'); }
    else if (t === 'contract') { P('win'); UI.toast(`Contrat honoré : +${nb(d.n)} deniers`, false, 'scroll'); }
    else if (t === 'win') Fx.confetti(0, -200, 900); else if (t === 'king') { P('horn'); UI.toast('Le roi est à la porte !', false, 'crown'); } else if (t === 'newday') P('door');
    else if (t === 'learn') { P('unlock'); UI.toast('Savoir acquis : ' + d.name, false, 'grimoire'); } else if (t === 'savoir') UI.toast(`+${d.n} savoir, à dépenser dans Affaires, onglet Savoirs`, false, 'grimoire');
    else if (t === 'host') { P('friend'); UI.toast(d.first ? `Un nouveau visage : ${HOSTS[d.k].name}` : `${HOSTS[d.k].name} arrive`, false, 'host'); } else if (t === 'bond') P('friend'); else if (t === 'quest') { P('quest'); UI.toast('L’expédition prend la route', false, 'map'); }
  },

  /* ---------- caméra ---------- */
  adapt(dt) {
    // Écran trop gourmand : on baisse la définition plutôt que la fluidité
    if (document.hidden || dt > .09) return; this.slow = (this.slow === undefined ? .016 : this.slow) * .985 + dt * .015; if (this.slow > .04 && this.dpr > 1 && this.t > 6) { this.cap = Math.max(1, this.dpr * .75); this.slow = .016; this.size(); }
  },
  size() { this.W = innerWidth; this.H = innerHeight; this.dpr = Math.min(this.cap || 2, devicePixelRatio || 1); this.cv.width = this.W * this.dpr; this.cv.height = this.H * this.dpr; },
  fit(now) {
    if (this.outside() && Exterieur.cadrer) return Exterieur.cadrer();
    const S = Sim.S, from = { ...this.cam }; this.aim();
    if (!now && !this.demo && UI.playing && !Fx.calm) { this.goal = { ...this.cam }; this.cam = from; } else this.goal = null;
  },
  aim() {
    const S = Sim.S; if (!S) return; let [a, b] = Sim.floors(); let cols = Math.max(5, ...S.rooms.map(r => r.c + ROOMS[r.type].w)); if (UI.build) { a = Math.max(FLOOR_MIN, a - 1); b = Math.min(FLOOR_MAX, b + 1); cols = COLS; }
    const couche = Appli.couche, phone = this.W <= 760 && !couche, bord = couche ? $('dock').offsetWidth + 10 : 0, L = -190, R = cols * CELL_W + 70, T = -(b + 1) * CELL_H - 150, B = -a * CELL_H + 40, top = ($('top').offsetHeight || 64) + 6, bot = (couche ? 10 : Math.max(phone ? 80 : 100, this.demo ? 0 : $('dock').offsetHeight + 18)) + (UI.build ? 60 : 0), left = this.demo || phone ? 0 : couche ? bord + (UI.goalsOpen ? 230 : 0) : UI.goalsOpen ? 280 : 0;
    const w = this.W - left, h = this.H - top - bot; let z = clamp(Math.min(w / (R - L), h / (B - T)), .45, 1.7); if (phone && !UI.build) z = clamp(h / (B - T), .5, 1.1);
    let cx = (L + R) / 2, cy = (T + B) / 2; if (phone && !UI.build) cx = L + this.W / 2 / z; this.cam = { z, x: cx - left / 2 / z, y: Math.min(cy + (bot - top) / 2 / z, B + 30 / z - (this.H / 2 - bot) / z) }; if (this.demo) { // tour à droite du titre, sol aux deux tiers
      const wide = this.W > 760, dz = wide ? clamp(this.H * .68 / 560, .6, 1.7) : clamp(this.H * .5 / 560, .45, 1); this.cam = { z: dz, x: -110 + this.W * (wide ? .06 : .44) / dz, y: -this.H * (wide ? .22 : .03) / dz };
    }
  },
  toWorld(x, y) { return { x: (x - this.W / 2) / this.cam.z + this.cam.x, y: (y - this.H / 2) / this.cam.z + this.cam.y }; },
  bound() { const c = this.cam; c.z = clamp(c.z, .4, 2.6); c.x = clamp(c.x, -500, 1600); c.y = clamp(c.y, -720, 330); },
  input() {
    const cv = this.cv, pts = new Map(); let moved = 0, pinch = 0;
    cv.addEventListener('pointerdown', e => { if (this.demo) return; this.goal = null; cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; pinch = 0; Sound.unlock(); });
    cv.addEventListener('pointermove', e => {
      this.mouse = { x: e.clientX, y: e.clientY, type: e.pointerType, over: true }; const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (pinch) this.zoom(mx, my, d / pinch); pinch = d; this.cam.x -= dx / 2 / this.cam.z; this.cam.y -= dy / 2 / this.cam.z; } else if (moved > 6) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; } this.bound();
    });
    cv.addEventListener('pointerleave', () => { if (this.mouse) this.mouse.over = false; });
    const up = e => { const had = pts.delete(e.pointerId); if (had && e.type === 'pointerup' && moved <= 8 && !pts.size) this.tap(e.clientX, e.clientY); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); if (!this.demo) this.zoom(e.clientX, e.clientY, Math.exp(-e.deltaY * .0013)); }, { passive: false });
    addEventListener('keydown', e => {
      if (!UI.playing || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!$('modal').hidden) { if (e.key === 'Escape' && !UI.cur) { ACT.ok(); UI.draw(true); } return; }
      if (this.founding) return; if (e.code === 'Space') { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); if (UI.speed) { this.prev = UI.speed; UI.speed = 0; } else UI.speed = this.prev || 1; } else if (['1', '2', '3'].includes(e.key)) UI.speed = [1, 2, 4][e.key - 1]; else if (e.key === 'Escape') { if (UI.build) { UI.build = null; UI.moving = 0; } else if (UI.tab) UI.close(); else if (typeof Exterieur !== 'undefined' && Exterieur.actif) UI.indoors(); else UI.gameMenu(); } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) ACT.facade(); else { const id = Object.keys(PAGES).find(k => PAGES[k].key === e.key.toLowerCase()); if (!id || e.ctrlKey || e.metaKey || e.altKey || !UI.hasPage(id) || !Tuto.allows('page', [id])) return; if (UI.curPage() === id) UI.close(); else ACT.page(id); } UI.draw(true);
    });
  },
  zoom(x, y, k) { this.goal = null; const a = this.toWorld(x, y); this.cam.z = clamp(this.cam.z * k, .4, 2.6); const b = this.toWorld(x, y); this.cam.x += a.x - b.x; this.cam.y += a.y - b.y; this.bound(); },
  sites() { const r = UI.moving && Sim.room(UI.moving); return r ? Sim.moveSpots(r) : Sim.spots(UI.build); },
  outside() { return !this.demo && typeof Exterieur !== 'undefined' && !!Exterieur.actif && !!Exterieur.facade; }, // vue de dehors
  pickAt(w) {
    const out = this.outside(), S = Sim.S, hit = (o, r, dy = 30) => (!out || o.x < -TOWER_W) && Math.abs(o.x - w.x) < r && Math.abs(-o.f * CELL_H - SLAB - dy - w.y) < r + 12, near = Math.max(1, .8 / this.cam.z);
    let o = S.brawls.find(b => hit(b, 46 * near)); if (o) return { k: 'brawl', o }; o = S.patrons.find(p => p.kind === 'voleur' && (p.spotted || p.loot) && hit(p, 28 * near)); if (o) return { k: 'thief', o };
    o = S.dirt.find(d => hit(d, 18 * near, 2)); if (o) return { k: 'dirt', o }; o = Fx.cat; if (hit(o, 14 * near, 10)) return { k: 'cat', o };
    const f = Math.floor(-w.y / CELL_H), c = Math.floor(w.x / CELL_W), r = !out && Sim.cell(f, c); return r ? { k: 'room', o: r } : null;
  },
  personne(w) { // le client ou l'employé sous le doigt
    const S = Sim.S, out = this.outside(), marge = Math.max(15, 17 / this.cam.z), ecart = p => Math.abs(p.x - w.x), hit = p => p.st !== 'bed' && (!out || p.x < -TOWER_W) && ecart(p) < marge && Math.abs(-p.f * CELL_H - 44 - w.y) < 36;
    return [...S.patrons, ...S.staff].filter(hit).sort((a, b) => ecart(a) - ecart(b))[0] || null;
  },
  tap(x, y) {
    const S = Sim.S, w = this.toWorld(x, y);
    if (UI.build) { const mv = UI.moving && Sim.room(UI.moving), f = Math.floor(-w.y / CELL_H), c = Math.floor(w.x / CELL_W), wd = ROOMS[UI.build].w;
      const o = mv && Sim.cell(f, c), swap = o && Sim.swaps(mv).includes(o); // toucher une salle « bleue » : on échange les places
      const off = o => Math.abs((o.c + wd / 2) * CELL_W - w.x), h = swap ? o : this.sites().filter(o => o.f === f && c >= o.c && c < o.c + wd).sort((a, b) => off(a) - off(b))[0]; // l’emplacement le mieux centré sous le doigt
      const e = h ? mv ? Sim.move(mv, h.f, h.c) : Sim.build(UI.build, h.f, h.c) : Sim.canBuild(UI.build, f, c) || 'Choisissez un emplacement doré'; if (UI.res(e, ROOMS[UI.build].name + (mv ? swap ? ' : places échangées' : ' : déplacement terminé' : ' : construction terminée'))) { UI.build = null; UI.moving = 0; this.fit(); } UI.draw(true); return;
    }
    if (Chantier.hater(w)) { Gens.fermer(); return; } // toucher le chantier : les ouvriers pressent le pas
    const p = this.pickAt(w), g = this.personne(w);
    // une bagarre, un voleur, une flaque ou le chat passent avant ; sinon on parle à la personne touchée
    if (g && (!p || p.k === 'room')) { Gens.ouvrir(g); return; }
    Gens.fermer(); if (!p) { UI.close(); UI.draw(true); return; }
    if (p.k === 'brawl') { Sound.play('brawl'); if (++p.o.clicks >= 3) { Sim.endBrawl(p.o, true); UI.toast('Bagarre calmée'); } } else if (p.k === 'thief') Sim.catchThief(p.o);
    else if (p.k === 'cat') { if (!p.o.purr) { S.stats.cat++; for (const q of Sim.crew()) q.moral = clamp(q.moral + .5, 0, 100); } p.o.purr = 3; p.o.wait = Math.max(p.o.wait, 4); Sound.play('cat'); Fx.hearts(p.o.x, -p.o.f * CELL_H - 44); } else if (p.k === 'dirt') { Fx.dust(p.o.x - 14, -p.o.f * CELL_H - SLAB, 28); S.dirt = S.dirt.filter(d => d !== p.o); Sound.play('sweep'); } else { UI.tab = ''; UI.sel = p.o.id; UI.sure = 0; UI.open('room'); if (p.o.type === 'brasserie') UI.brewery = p.o.id; }
  },

  /* ---------- fiche au survol (souris) ---------- */
  hoverCard(w) {
    const el = $('tip'), S = Sim.S, on = this.mouse.type === 'mouse' && this.mouse.over && $('modal').hidden && !UI.build, hit = p => p.st !== 'bed' && Math.abs(p.x - w.x) < 15 && Math.abs(-p.f * CELL_H - 44 - w.y) < 34; const p = on && (S.staff.find(hit) || S.patrons.find(hit)); if (!p || Gens.ouverte) { el.hidden = true; return; }
    let h; if (p.role) h = `<b>${esc(p.name)}</b>${ROLES[p.role].name}, talent ${p.skill}/5${p.wage ? `, moral ${Math.round(p.moral)}` : ''}`;
    else { const d = Sim.kind(p), qui = Gens.nom(p), l = d.likes.map(k => S.known.includes(k) || k === 'royale' ? STYLES[k].name : 'une bière inconnue'); h = `<b>${esc(qui)}</b>${qui === d.name ? '' : d.name + '<br>'}${p.kind === 'voleur' ? 'Regarde beaucoup votre caisse' : p.st === 'wait' && p.order ? `Attend : ${(STYLES[p.order.style] || DISHES[p.order.dish]).name}` : p.st === 'consume' ? 'Savoure' : p.st === 'leave' ? 'S’en va' : p.st === 'in' && !p.seat ? 'Attend une place' : 'Arrive'}${p.kind === 'voleur' ? '' : `<br>Contentement ${Math.round(p.sat)} %<br>Aime ${[...new Set(l)].join(', ')}`}`; }
    if (this.tipH !== h) { this.tipH = h; el.innerHTML = h; } el.hidden = false; el.style.left = Math.min(this.W - el.offsetWidth - 8, this.mouse.x + 16) + 'px'; el.style.top = Math.max(70, this.mouse.y - el.offsetHeight - 14) + 'px';
  },

  /* ---------- image ---------- */
  frame(dt) {
    const S = Sim.S; if (!S) return; this.t += dt; this.dt = dt; const run = UI.playing && !this.founding && $('modal').hidden && !UI.build && !Tuto.paused ? UI.speed : this.demo ? .8 : 0;
    if (run) { let m = dt * 4 * run; while (m > 0 && (this.demo || !S.queue.length)) { const s = Math.min(m, .5); Sim.step(s); m -= s; } if (this.demo && S.min > 1300) S.min = 1080; }
    Fx.step(dt, S, run > 0); Chantier.step(dt); Gens.tick(); if (this.goal) { const k = 1 - Math.exp(-dt * 7), a = this.cam, b = this.goal; for (const i of ['x', 'y', 'z']) a[i] += (b[i] - a[i]) * k; if (Math.abs(a.z - b.z) < .002 && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < .6) this.goal = null; }
    if (UI.playing) { const sun = document.querySelector('#top .sun i'); if (sun) sun.style.width = clamp((S.min - 480) / 9.6, 0, 100) + '%'; UI.next(); Tuto.tick(); this.zoomer();this.uiT = (this.uiT || 0) + dt; if (this.uiT > .3) { this.uiT = 0; UI.draw(); } this.saveT = (this.saveT || 0) + dt; if (this.saveT > 15) { this.saveT = 0; this.save(); } }
    this.after(dt, S, run);
  },
  zoomer() { // le bouton « façade » reste toujours à l’écran ; panneau ouvert, il se range à côté
    const z = $('zoomer'), f = z.querySelector('[data-a="facade"]'), on = this.outside(); z.classList.toggle('seul', !!UI.tab);
    if (f && f.classList.contains('on') !== on) { f.classList.toggle('on', on); f.setAttribute('aria-pressed', on); f.title = on ? 'Revoir l’intérieur (F)' : 'Voir la taverne de dehors (F)'; }
  },
  steps(dt, S) { // les marches craquent sous ceux qu'on voit monter
    if ((this.stepT = (this.stepT || 0) - dt) > 0) return; this.stepT = .3;
    const k = clamp((this.cam.z - .45) / 1.1, 0, 1), l = [...S.patrons, ...S.staff].filter(p => !Number.isInteger(p.f) && Math.abs((p.x - this.cam.x) * this.cam.z) < this.W / 2 && Math.abs((-p.f * CELL_H - this.cam.y) * this.cam.z) < this.H / 2);
    if (k && l.length) { const p = pick(l); Sound.play('footstep', { pan: this.panOf(p.x), gain: .3 + .6 * k }); }
  },
  panOf(x) { return clamp((x - this.cam.x) * this.cam.z / (this.W / 2), -1, 1) * .7; },
  listen(S) { // les salles visibles, d'autant plus audibles qu'on zoome dessus
    const z = clamp((this.cam.z - .55) / 1.1, 0, 1), l = []; if (!z) return;
    for (const r of S.rooms) { const sx = ((r.c + ROOMS[r.type].w / 2) * CELL_W - this.cam.x) * this.cam.z / (this.W / 2), sy = (-(r.f + .5) * CELL_H - this.cam.y) * this.cam.z / (this.H / 2); if (Math.abs(sx) < 1 && Math.abs(sy) < 1) l.push({ t: r.type, pan: sx * .7, k: z * (1 - .6 * Math.min(1, Math.hypot(sx, sy))) }); }
    l.sort(() => Math.random() - .5); Sound.listen(l);
  },
  after(dt, S, run) {
    const mood = Dice.g ? 'des' : this.demo ? 'titre' : S.fete === 'banquet' && S.min >= 1080 ? 'banquet' : S.fete && S.min >= 1080 ? 'fete' : S.min > 1320 ? 'nuit' : Vie.troupe() || S.patrons.some(p => p.kind === 'roi') || Sim.bard() > 2 ? 'fete' : S.min > 1080 ? 'soir' : 'jour'; if (mood !== this.mood) { this.mood = mood; Sound.setMood(mood); }
    if ((this.crT = (this.crT || 0) - dt) < 0) { this.crT = 1; Sound.crowd(run && !this.demo ? Math.min(1, S.patrons.filter(p => p.seat).length / 26) : 0); if (Sound.setScene) Sound.setScene({ hour: S.min / 60, season: S.season, weather: S.weather }); if (Sound.listen && run && !this.demo) this.listen(S); }
    if (run && !this.demo) this.steps(dt, S);
    this.render();
  },
  person(p, kind) {
    const S = Sim.S, c = this.ctx, look = { kind: p.look || kind, seed: p.seed }; let y = -p.f * CELL_H - SLAB, x = p.x;
    if (p.st === 'bed') { const r = Sim.room(p.bed); if (!r) return; const b = this.bed(r, p.slot || 0); x = b.x; y = b.y; }
    let pose = p.pose; if (Vie.cheer[p.id]) pose = 'cheer'; if (p.st === 'in' && pose === 'idle' && Sim.party()) pose = 'dance'; const o = { item: p.item, mood: p.sat > 72 || p.moral > 80 ? 'joie' : p.sat < 40 || p.moral < 30 || p.pat < .3 && p.st === 'wait' ? 'colere' : '' };
    ArtPeople.draw(c, x, y, look, pose, this.t + p.id * .37, p.dir, o);
  },
  bed(r, i) { return { x: r.c * CELL_W + 116 - i * 14, y: -(r.f + 1) * CELL_H + 108 }; },
  render() {
    const S = Sim.S, c = this.ctx, k = this.cam, env = { hour: S.min / 60, season: S.season, weather: S.weather, t: this.t, decor: S.decor, fete: S.fete ? S.min >= (FETES[S.fete].season === undefined ? 960 : 540) ? S.fete : null : !this.demo && S.contest.day === S.day ? 'concours' : null, cups: S.stats.cups, relics: S.relics, crowd: Math.min(1, S.patrons.length / 30) }; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ArtWorld.background(c, this.W, this.H, k, env); c.save(); c.translate(this.W / 2, this.H / 2); c.scale(k.z, k.z); c.translate(-k.x, -k.y + Chantier.secousse()); Works.draw(c, env);
    const [lo, hi] = Sim.floors(), top = Math.max(0, hi), stock = S.barrels.length / Sim.barrelCap(), itm = Math.min(1, Sim.itemCount() / Sim.itemCap());
    const out = this.outside(), shown = p => !out || p.x < -TOWER_W; // vue extérieure : seuls ceux du dehors restent visibles
    const st = r => ({ active: r.type === 'four' ? S.min < 960 : !!r.active, progress: r.brew ? 1 - Math.max(0, r.brew.left) / r.brew.total : 0, fill: r.type === 'cave' ? stock : r.type === 'reserve' ? itm : 0, seed: r.id });
    if (out) Exterieur.facade(c, S, env); else if (S.rooms.length) {
      for (let f = lo; f <= top; f++) ArtWorld.tower(c, f, -TOWER_W, -(f + 1) * CELL_H, f === top, env);
      for (const r of S.rooms) Chantier.salle(c, r, () => ArtWorld.room(c, r.type, r.level, r.c * CELL_W, -(r.f + 1) * CELL_H, env, st(r)));
      for (let f = 0; f <= top; f++) { let s = -1; for (let i = 0; i <= COLS; i++) { const q = i < COLS && Sim.cell(f, i), o = q && !Chantier.busy(q) && !(f < FLOOR_MAX && Sim.cell(f + 1, i)); if (o && s < 0) s = i; if (!o && s >= 0) { ArtWorld.roof(c, s * CELL_W, -(f + 1) * CELL_H, (i - s) * CELL_W, env); s = -1; } } }
      if (ArtWorld.stairs) ArtWorld.stairs(c, lo, top, env);
      ArtWorld.towerRoof(c, -TOWER_W, -(top + 1) * CELL_H, env); ArtWorld.sign(c, -135, -150, env);
    } else ArtWorld.sign(c, -135, -150, env); // terrain nu : l’enseigne seule
    for (const d of S.dirt) if (shown(d)) ArtWorld.dirt(c, d.x, -d.f * CELL_H - SLAB, d.seed);
    const seat = p => p.seat && p.st !== 'in' && p.st !== 'leave'; if (!out) for (const p of S.patrons) if (p.st === 'bed' || seat(p) && p.st !== 'fight') this.person(p, p.kind);
    if (!out) Vie.band(c, env); for (const p of S.staff) if (shown(p)) this.person(p, p.role); for (const p of S.patrons) if (p.st !== 'bed' && p.st !== 'fight' && !seat(p) && shown(p)) this.person(p, p.kind);
    if (!out) { for (const r of S.rooms) Chantier.salle(c, r, () => ArtWorld.roomFront(c, r.type, r.level, r.c * CELL_W, -(r.f + 1) * CELL_H, env, st(r)));
      if (ArtWorld.stairsFront && S.rooms.length) ArtWorld.stairsFront(c, lo, top, env);
      for (const b of S.brawls) ArtPeople.draw(c, b.x, -b.f * CELL_H - SLAB, { kind: 'paysan', seed: b.id }, 'fight', this.t, 1); }
    if (!out && typeof ArtRencontres !== 'undefined') ArtRencontres.decor(c, this.t);
    Chantier.draw(c, env, this.t, st, out);
    if (shown(Fx.cat)) Fx.drawCat(c, this.t); if (ArtWorld.light) ArtWorld.light(c, out ? [] : S.rooms.filter(r => !Chantier.busy(r)).map(r => ({ type: r.type, level: r.level, x: r.c * CELL_W, y: -(r.f + 1) * CELL_H, w: ROOMS[r.type].w * CELL_W, h: CELL_H, active: !!r.active })), env); Fx.draw(c); if (!out) Vie.draw(c, env, this.dt);
    if (!this.demo && !out) {
      for (const p of S.patrons) { const y = -p.f * CELL_H - SLAB - 70; if (p.st === 'wait' && p.pat < .75) ArtPeople.bubble(c, p.x, y + 8, 'patience', p.pat); else if (p.moodT > 0 && p.mood) ArtPeople.bubble(c, p.x, y, 'icon', p.mood); else if (p.kind === 'voleur' && p.spotted) ArtPeople.bubble(c, p.x, y, 'icon', 'warning'); }
      for (const p of S.patrons) if (p.host && !(p.moodT > 0) && (p.st === 'in' || p.st === 'consume')) ArtPeople.bubble(c, p.x, -p.f * CELL_H - SLAB - 70, 'icon', 'host');
      for (const b of S.brawls) ArtPeople.bubble(c, b.x, -b.f * CELL_H - 100, 'icon', 'anger');
      for (const r of S.rooms) if (r.type === 'brasserie' && (!r.brew || r.wait) && !Chantier.busy(r)) ArtPeople.bubble(c, Sim.mid(r), -(r.f + 1) * CELL_H + 40, 'icon', 'warning');
      for (const p of S.staff) if (p.moral < 25 && p.role !== 'tavernier') ArtPeople.bubble(c, p.x, -p.f * CELL_H - SLAB - 70, 'icon', 'moral');
    }
    if (UI.build) { for (const s of this.sites()) ArtWorld.ghost(c, s.c * CELL_W, -(s.f + 1) * CELL_H, ROOMS[UI.build].w, true);
      const mv = UI.moving && Sim.room(UI.moving); if (mv) for (const o of Sim.swaps(mv)) { const x = o.c * CELL_W + 5, y = -(o.f + 1) * CELL_H + 5, w = ROOMS[o.type].w * CELL_W - 10; c.fillStyle = 'rgba(72,118,214,.26)'; c.fillRect(x, y, w, CELL_H - 10); c.strokeStyle = '#8fb4ff'; c.lineWidth = 3 / k.z; c.setLineDash([9, 6]); c.strokeRect(x, y, w, CELL_H - 10); c.setLineDash([]); } }
    if (UI.sel && !out) { const r = Sim.room(UI.sel); if (r) { c.strokeStyle = '#e8b23a'; c.lineWidth = 4 / k.z; c.strokeRect(r.c * CELL_W, -(r.f + 1) * CELL_H, ROOMS[r.type].w * CELL_W, CELL_H); } }
    c.textAlign = 'center'; c.font = '800 17px "Alegreya Sans",sans-serif'; c.lineWidth = 4; c.lineJoin = 'round'; for (const f of this.floats) { f.t += .016; c.globalAlpha = Math.min(1, 2.4 - f.t * 2); c.strokeStyle = '#2a1a16'; c.fillStyle = f.n > 0 ? '#ffd65c' : '#ff8d77'; const s = (f.n > 0 ? '+' : '−') + Math.abs(f.n), y = f.y - f.t * 34; c.strokeText(s, f.x, y); c.fillText(s, f.x, y); } c.globalAlpha = 1; this.floats = this.floats.filter(f => f.t < 1.15);
    c.restore(); ArtWorld.weather(c, this.W, this.H, env); if (ArtWorld.foreground) ArtWorld.foreground(c, this.W, this.H, k, env);
    if (UI.playing && this.mouse) { const w = this.toWorld(this.mouse.x, this.mouse.y); this.cv.classList.toggle('pt', !!(UI.build || this.pickAt(w) || this.personne(w))); this.hoverCard(w); }
  }
};
Game.init();
