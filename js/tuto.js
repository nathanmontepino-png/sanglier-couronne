// Tutoriel d'une nouvelle partie (on peut le refuser, ou le passer en route) : la grand-tante fait bâtir la taverne depuis le terrain nu, jusqu'au premier client.
// L'étape courante est dans S.tuto (-1 = terminé), donc on reprend où l'on en était. Rien ne peut bloquer : voir Tuto.ensure().
// La même bulle présente ensuite chaque nouveau bouton de la barre (file S.explain, remplie par UI.reveal).
const bstep = (type, t, x) => ({
  t, build: type, pause: 1, x: () => UI.build ? 'Les emplacements possibles sont en doré. Touche celui qui te plaît.' : x,
  at: () => UI.build ? '' : UI.tab !== 'build' ? '[data-a="cat:build"]' : UI.subOf('build') !== 'rooms' ? '[data-a="page:rooms"]' : `[data-a="place:${type}"]`,
  world: () => UI.build && Tuto.lot(UI.build), ok: () => countRooms(Sim.S, type) > 0
});
const hstep = (role, t, x, tip) => ({
  t, hire: role, unlock: ['staff'], pause: 1, x: () => UI.tab === 'staff' && UI.sub.staff === 'hire' ? tip : x,
  at: () => { if (UI.tab !== 'staff') return UI.curPage() && PAGES[UI.curPage()].c === 'people' ? '[data-a="page:staff"]' : '[data-a="cat:people"]'; if (UI.sub.staff !== 'hire') return '[data-a="sub:staff:hire"]'; const c = Sim.S.candidates.find(p => p.role === role); return c ? `[data-a="hire:${c.id}"]` : '#panel'; },
  ok: () => Sim.S.staff.some(p => p.role === role)
});
const TUTO = [
  { t: 'Te voilà enfin', x: 'Je suis ta grand-tante Aliénor. Voici ton héritage : un lopin au bord du chemin et une bourse. Pas un mur ! Nous allons bâtir ta taverne ensemble, de la première poutre au premier client.', pause: 1 },
  { t: 'Le maître d’œuvre', x: 'Tout commence par des murs. Ouvre « Bâtir », en bas.', unlock: ['build'], at: '[data-a="cat:build"]', ok: () => UI.tab === 'build' || !!UI.build || countRooms(Sim.S, 'comptoir') > 0, pause: 1 },
  bstep('comptoir', 'Le comptoir', 'C’est là qu’on tire la bière. Choisis « Comptoir », puis un emplacement près de l’escalier.'),
  bstep('salle', 'La grande salle', 'Sans tables, pas de clients. Choisis « Grande salle ». Au rez-de-chaussée, tu la poses où tu veux.'),
  bstep('brasserie', 'La brasserie', 'Une taverne qui achète sa bière est une honte. Bâtis une « Brasserie » : la cuve sera le cœur de la maison.'),
  bstep('cave', 'La cave', 'Les tonneaux se gardent au frais, et la bière s’y bonifie. Creuse une « Cave à tonneaux » sous terre.'),
  hstep('brasseur', 'Un maître brasseur', 'Une cuve ne se remue pas seule. Ouvre « Gens », en bas : ton équipe y est.', 'Embauche le brasseur. Sa fiche dit son talent et son caractère.'),
  { t: 'Le premier brassin', brew: 1, unlock: ['brew'], pause: 1, x: () => UI.tab === 'brew' ? 'La recette de la petite bière est prête. Appuie sur « Brasser » : avec « Recommencer sans fin », ton brasseur rachètera le grain tout seul.' : 'La cuve est vide. Ouvre « Cave et cuisine », onglet « Brasser ».', at: () => UI.tab !== 'brew' ? (UI.curPage() && PAGES[UI.curPage()].c === 'cave' ? '[data-a="page:brew"]' : '[data-a="cat:cave"]') : UI.sub.brew === 'find' ? '[data-a="sub:brew:vat"]' : '[data-a="brew"]', ok: () => !!(Sim.ofType('brasserie')[0] || {}).brew },
  hstep('serveur', 'Des bras pour servir', 'Tu ne porteras pas toutes les chopes. Retourne dans « Gens ».', 'Sous « Embaucher », prends un serveur.'),
  { t: 'Les portes s’ouvrent', x: 'La bière fermente encore : les voisins t’offrent deux tonneaux pour l’ouverture. Accélère le temps avec les flèches, en haut, et sers ton premier client jusqu’à ce qu’il reparte.', at: '.spd', enter: () => { UI.close(); if (!Object.keys(Sim.aleStock()).length) Sim.addBarrels('petite', 50, 2); }, ok: () => Sim.S.stats.served > 0, live: 1 },
  { t: 'Un coup de balai', x: 'Quelqu’un a renversé quelque chose. Touche la tache pour la nettoyer. Une bagarre se calme en trois touches, un voleur s’attrape de même.', pause: 1, enter: () => { UI.close(); const S = Sim.S; let d = S.dirt.find(o => o.by === -1); if (!d) { const r = Sim.ofType('salle')[0]; d = { id: S.id++, x: r.c * CELL_W + 150, f: r.f, seed: 5, by: -1 }; S.dirt.push(d); } Tuto.mess = d.id; }, world: () => { const d = Sim.S.dirt.find(o => o.id === Tuto.mess); return d && { x: d.x - 26, y: -d.f * CELL_H - 44, w: 52, h: 44 }; }, ok: () => !Sim.S.dirt.some(o => o.id === Tuto.mess) },
  { t: 'Une maison qui se remodèle', x: 'Plus tard, touche une salle pour la Déplacer, la Transformer, l’Améliorer ou la Démolir. Un bouton « Annuler » rattrape ta dernière erreur.', pause: 1, enter: () => UI.close(), world: () => { const r = Sim.ofType('salle')[0]; return r && { x: r.c * CELL_W, y: -(r.f + 1) * CELL_H, w: ROOMS.salle.w * CELL_W, h: CELL_H }; } },
  { t: 'Vue du chemin', x: 'Ce bouton en forme de maison ferme les murs : tu vois ta taverne comme les passants. Touche-le quand tu veux, et encore une fois pour revoir l’intérieur.', pause: 1, enter: () => UI.close(), at: '#zoomer [data-a="facade"]' },
  { t: 'Chaque chose en son temps', x: 'En bas, tes menus : Bâtir, Cave et cuisine, Gens, et bientôt Affaires. De nouveaux onglets y apparaîtront à mesure que la maison grandira ; je te les montrerai un à un.', at: '#dock', pause: 1 },
  { t: 'Tes objectifs', x: 'Suis cette liste, chapitre après chapitre : chaque palier ouvre de nouvelles salles, bières et gens. La renommée se gagne jour après jour, sans se presser.', at: '#goals', enter: () => { UI.goalsOpen = true; }, pause: 1 },
  { t: 'À toi de jouer', x: 'Voilà de quoi tenir tes premiers jours. Ne le bois pas. Et caresse le chat de temps en temps, il aime ça.', pause: 1, end: 1 }
];
// Ce qui dépense, détruit ou détourne est suspendu le temps de la leçon
const TUTO_LOCKED = ['decor', 'work', 'up', 'demolish', 'move', 'morphing', 'morph', 'undo', 'fbuy', 'fstyle', 'fire', 'borrow', 'bulk', 'fete', 'dice', 'send', 'rumor', 'accept', 'enter', 'learn', 'raise', 'train', 'feast', 'treat', 'buy', 'buymiss', 'taste', 'auto', 'tap', 'dish', 'price', 'mix', 'recipe', 'gold', 'troupe', 'res', 'prix', 'rumeurs', 'ext', 'restart'];
const Tuto = {
  cur: -1, mess: 0, el: '', aid: 0, guest: 0,
  get on() { return UI.playing && !Game.founding && Sim.S && Sim.S.tuto >= 0 && $('modal').hidden; },
  get explaining() { return UI.playing && !Game.founding && !!Sim.S && !!(Sim.S.explain || []).length && $('modal').hidden; },
  get step() { return Sim.S && (Sim.S.lecon ? Lecon.step : TUTO[Sim.S.tuto]) || {}; },
  get paused() { return this.explaining || this.on && !!this.step.pause; },
  allows(a, p) {
    if (UI.playing && Sim.S && Sim.S.lecon) return Lecon.allows(a);
    if (!UI.playing || !Sim.S || Sim.S.tuto < 0 || !$('modal').hidden) return true;
    if (a === 'place') return p[0] === this.step.build;
    if (a === 'hire') { const c = Sim.S.candidates.find(o => o.id === +p[0]); return !!c && c.role === this.step.hire; }
    return !TUTO_LOCKED.includes(a);
  },
  lot(type) { // l’emplacement que la tante montre du doigt
    const k = Game.cam, hors = s => { const x = (s.c * CELL_W + ROOMS[type].w * CELL_W / 2 - k.x) * k.z + Game.W / 2; return x < 40 || x > Game.W - 40 ? 1 : 0; }; // d’abord un emplacement visible à l’écran
    const s = Sim.spots(type).sort((a, b) => hors(a) - hors(b) || Math.abs(a.f) - Math.abs(b.f) || a.c - b.c)[0];
    return s && { x: s.c * CELL_W, y: -(s.f + 1) * CELL_H, w: ROOMS[type].w * CELL_W, h: CELL_H };
  },
  // La leçon ne peut pas se bloquer : bourse, grain, candidats, tonneaux et premier client sont garantis
  ensure() {
    const S = Sim.S, s = this.step, purse = n => { if (S.coins >= n) return; S.coins = n; if (Date.now() - this.aid > 6000) { this.aid = Date.now(); UI.toast('Ta tante te glisse de quoi continuer.', false, 'coin'); } };
    if (s.build && !countRooms(S, s.build)) purse(Sim.buildCost(s.build));
    if (s.hire && !S.staff.some(p => p.role === s.hire)) { let c = S.candidates.find(p => p.role === s.hire); if (!c) { c = Sim.mkStaff(s.hire, 1); S.candidates.unshift(c); } purse(c.wage * 2); }
    if (s.brew) { const r = Sim.ofType('brasserie')[0]; if (r && !r.brew) { UI.mix = { orge: 3 }; UI.mixStyle = 'petite'; UI.brewery = r.id; const n = Sim.need(UI.mix, r.level + 1); S.items.orge = Math.max(S.items.orge, n.orge); } }
    if (s.live) {
      if (!Object.keys(Sim.aleStock()).length) Sim.addBarrels('petite', 50, 2); S.tap.petite = true;
      if (S.min < 1380 && Date.now() - this.guest > 3000 && !S.patrons.some(p => p.kind === 'paysan' && p.st !== 'leave')) { this.guest = Date.now(); const p = Sim.spawn('paysan'); p.food = false; p.want = 1; }
    }
  },
  stop() { const S = Sim.S; S.tuto = -1; S.dock = null; S.explain = []; this.cur = -1; for (const d of S.dirt) if (d.by === -1) d.by = 0; $('coach').hidden = $('spot').hidden = true; }, // pour les essais
  // Sans la leçon (choix à la nouvelle partie, « Recommencer », ou « Passer le tuto ») : mêmes droits et même bourse qu'à sa fin,
  // plus le prix de ce qui reste à bâtir et à embaucher — on ne peut donc pas se retrouver coincé.
  libre() {
    const S = Sim.S, base = ['build', 'brew', 'staff']; S.tuto = -1; S.tutoPaid = true; S.explain = []; this.cur = -1; $('coach').hidden = $('spot').hidden = true;
    for (const d of S.dirt) if (d.by === -1) d.by = 0;
    if (S.dock) for (const k of base) if (!S.dock.includes(k)) S.dock.push(k);
    S.vus = [...new Set((S.vus || []).concat(base))];
    let need = LEVELS[S.diff].coins + 130;
    for (const t of ['comptoir', 'salle', 'brasserie', 'cave']) if (!countRooms(S, t)) need += Sim.buildCost(t);
    for (const r of ['brasseur', 'serveur']) if (!S.staff.some(p => p.role === r)) { let c = S.candidates.find(p => p.role === r); if (!c) { c = Sim.mkStaff(r, 1); S.candidates.unshift(c); } need += c.wage * 2; }
    if (S.coins < need) S.coins = need;
    if (!Object.keys(Sim.aleStock()).length) Sim.addBarrels('petite', 50, 2); S.tap.petite = true;
  },
  skip() {
    if (!(Sim.S.tuto >= 0)) return; this.libre(); UI.build = null; UI.moving = 0; UI.close(); UI.speed = 1; UI.unlockAt = Date.now(); if (Appli.petit) UI.goalsOpen = false;
    UI.toast('Tuto passé. À vous de jouer !', false, 'star'); Game.save(); UI.draw(true); UI.next();
  },
  next() {
    const S = Sim.S, s = TUTO[S.tuto];
    if (s.end) {
      S.tuto = -1; this.cur = -1; $('coach').hidden = $('spot').hidden = true; for (const k of ['build', 'brew', 'staff']) UI.reveal(k);
      if (!S.tutoPaid) { S.tutoPaid = true; Sim.earn(Math.max(100, Math.round(LEVELS[S.diff].coins + 100 - S.coins)), 'divers'); } // jamais à sec en sortant de la leçon
      Sound.play('win'); Fx.confetti(0, -160, 500); UI.speed = 1; if (Appli.petit) UI.goalsOpen = false; Game.save(); this.choice(); return;
    }
    S.tuto++; Sound.play('page'); Game.save();
  },
  choice() {
    UI.cur = null; UI.modal(UI.sheet('Et maintenant ?', `<p>« Tu sais tenir une chope. Gardes-tu cette taverne, ou repars-tu d’un terrain nu pour tout bâtir à ta façon, sans ma leçon ? »</p><p>Ce choix reste possible plus tard, dans le menu des réglages.</p><div class="row"><button class="btn" data-a="ok">Continuer cette taverne</button><button class="btn alt" data-a="restart">Recommencer de zéro, sans tuto</button></div>`, { kind: 'tante', seed: 3 }));
  },
  tick() {
    const c = $('coach'), sp = $('spot');
    if (Sim.S && Sim.S.lecon) return Lecon.tick();
    if (Chantier.active()) { c.hidden = sp.hidden = true; return; } // on laisse admirer le chantier
    if (this.explaining) { // une nouveauté vient d'apparaître : la tante dit où cliquer
      const S = Sim.S, d = DOCK.find(o => o.k === S.explain[0]); if (!d || !UI.hasPage(d.page)) { S.explain.shift(); return; }
      const p = PAGES[d.page], cat = NAV.find(n => n.k === p.c), cur = UI.curPage(), dedans = !!cur && PAGES[cur].c === p.c, menu = UI.pagesOf(p.c).every(id => PAGES[id].u === d.k);
      this.cur = -1; this.bubble(`<div class="pt">${UI.face('tante', 3, 64)}</div><div><h3>${menu ? `Nouveau menu : ${cat.n}` : `Nouvel onglet : ${p.n}`}</h3><p class="ou">${menu ? `En bas, touche « ${cat.n} ».` : `En bas, « ${cat.n} », puis l’onglet « ${p.n} ».`}</p><p>${d.x}</p><div class="row">${S.tuto < 0 ? '<button class="btn" data-a="voir">Montre-moi</button><button class="btn alt" data-a="vu">Compris</button>' : '<button class="btn" data-a="vu">Compris</button><button class="lnk" data-a="passer">Passer le tuto</button>'}</div></div>`, dedans ? `#panel [data-a="page:${d.page}"]` : `#dock [data-a="cat:${p.c}"]`); return;
    }
    if (!this.on) { c.hidden = sp.hidden = true; return; } const S = Sim.S, s = this.step;
    if (this.cur !== S.tuto) { this.cur = S.tuto; this.el = ''; for (const k of s.unlock || []) UI.reveal(k); if (s.enter) s.enter(); UI.draw(true); if (this.explaining) return this.tick(); } // la bulle du bouton passe d'abord, sans laisser l'ancienne à l'écran
    this.ensure();
    if (s.ok && s.ok()) { this.next(); return; }
    this.bubble(`<div class="pt">${UI.face('tante', 3, 64)}</div><div><h3>${s.t}</h3><p>${typeof s.x === 'function' ? s.x() : s.x}</p><div class="row">${s.ok ? '' : `<button class="btn" data-a="tuto">${s.end ? 'Merci, ma tante' : 'Suivant'}</button>`}<small>${S.tuto + 1} sur ${TUTO.length}</small>${s.end ? '' : '<button class="lnk" data-a="passer">Passer le tuto</button>'}</div></div>`, typeof s.at === 'function' ? s.at() : s.at, s.world);
  },
  // Cerne la cible (élément d'interface ou endroit du monde) et place la bulle sans la cacher
  bubble(h, sel, world) {
    const c = $('coach'), sp = $('spot'); let e = sel && document.querySelector(sel), r = null;
    if (e) { if (this.el !== sel) { this.el = sel; if (e.closest('#pb')) e.scrollIntoView({ block: 'center' }); } const b = e.getBoundingClientRect(); r = { x: b.left, y: b.top, w: b.width, h: b.height }; }
    else { this.el = ''; const w = world && world(); if (w) { const k = Game.cam; r = { x: (w.x - k.x) * k.z + Game.W / 2, y: (w.y - k.y) * k.z + Game.H / 2, w: w.w * k.z, h: w.h * k.z }; } }
    sp.hidden = !r; if (r) sp.style.cssText = `left:${r.x - 6}px;top:${r.y - 6}px;width:${r.w + 12}px;height:${r.h + 12}px`;
    if (Appli.couche) h = h.replace(/En bas\b/g, 'À gauche').replace(/, en bas\b/g, ', à gauche'); // téléphone couché : les menus sont sur le côté
    if (UI.html.coach !== h) { UI.html.coach = h; c.innerHTML = h; } c.hidden = false;
    const W = innerWidth, H = innerHeight, w = c.offsetWidth, k = c.offsetHeight, p = $('panel').hidden ? null : $('panel').getBoundingClientRect(), hit = (x, y, b, m) => b && x < b.x + b.w + m && x + w > b.x - m && y < b.y + b.h + m && y + k > b.y - m, pr = p && { x: p.left, y: p.top, w: p.width, h: p.height };
    const mid = r ? clamp(r.x + r.w / 2 - w / 2, 10, W - w - 10) : (W - w) / 2, all = r && !e ? [[10, 74], [(W - w) / 2, 64], [mid, r.y - k - 18], [mid, r.y + r.h + 18]] : r ? [[mid, r.y + r.h + 18], [mid, r.y - k - 18], [r.x - w - 18, clamp(r.y, 70, H - k - 100)], [r.x + r.w + 18, clamp(r.y, 70, H - k - 100)], [10, 74], [10, H - k - 110], [(W - w) / 2, 64], [(W - w) / 2, 8]] : [[mid, (H - k) / 2]];
    let best = null; for (const [x, y] of all) { let bad = 0; if (x < 6 || y < 6 || x + w > W - 6 || y + k > H - 6) bad += 4; if (hit(x, y, r, 6)) bad += 3; if (hit(x, y, pr, 0)) bad += 2; if (!best || bad < best.bad) best = { x, y, bad }; }
    c.style.left = clamp(best.x, 6, Math.max(6, W - w - 6)) + 'px'; c.style.top = clamp(best.y, 6, Math.max(6, H - k - 6)) + 'px';
  }
};
