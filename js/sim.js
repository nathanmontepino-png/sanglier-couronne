// Simulation pure : aucun accès au DOM. L'état S est du JSON simple, donc sauvegardable tel quel.
const KING = { name: 'Le Roi', renown: 1e9, weight: 0, purse: 5, likes: ['royale'], food: 0, bed: 0, fame: 10 };
const Sim = {
  S: null, on: () => {},
  emit(type, d) { this.on(type, d || {}); },

  /* ---------- branchements des autres modules (voir dev/CONTRAT-v9.md) ---------- */
  mods(fn, arg) {
    for (const m of [typeof Comptoir !== 'undefined' && Comptoir, typeof Exterieur !== 'undefined' && Exterieur, typeof Visiteurs !== 'undefined' && Visiteurs, typeof Rencontres !== 'undefined' && Rencontres]) if (m && m[fn]) try { m[fn](arg); } catch (e) { if (!this.modErr) { this.modErr = 1; console.error(e); } }
  },
  price(cat, id, base, own = base) { const C = typeof Comptoir !== 'undefined' && Comptoir; return C && C.prix ? Math.max(0, Math.round(C.prix(cat, id, base))) : own; }, // prix de vente réel
  welcome(cat, id, base) { const C = typeof Comptoir !== 'undefined' && Comptoir; return C && C.accueil ? C.accueil(cat, id, base) : null; }, // { envie, humeur }
  served(c) { const C = typeof Comptoir !== 'undefined' && Comptoir; if (C && C.servi) C.servi(c); },

  /* ---------- paliers de progression ---------- */
  ch() { return this.S.ancien ? 9 : this.S.chapter; }, // les parties d'avant les paliers gardent tous leurs droits
  voie(k) { return this.S.voie === k; },
  offert(k) { return typeof Rencontres !== 'undefined' && Rencontres.a(k); },
  lock(d) { if (d.cadeau && !this.offert(d.cadeau)) return 'Se gagne lors d’une rencontre'; if (d.voie) { if (!this.voie(d.voie)) return 'Réservé à une autre spécialité'; if (this.S.rooms.some(r => ROOMS[r.type] === d)) return 'Un seul suffit'; } if ((d.ch || 0) > this.ch()) return `Débloqué au chapitre ${d.ch + 1}`; if (this.S.renown < (d.renown || 0)) return `Débloqué à ${d.renown} de renommée`; return ''; },
  feature(k) { return this.ch() >= FEATURES[k]; },
  styleOpen(k) { return this.S.known.includes(k) || (STYLES[k].ch || 0) <= this.ch(); },
  maxLevel(type) { const c = this.ch(); return Math.min(ROOMS[type].max, c >= 3 ? 3 : c >= 1 || type === 'cave' ? 2 : 1); }, // la cave s’agrandit dès le début
  renownCap() { return RENOWN_CAP[Math.min(RENOWN_CAP.length - 1, this.S.chapter)]; },
  // Filet des premiers jours : on ne peut pas rester sans le sou ni les moyens de recommencer
  rescue() {
    const S = this.S; if (S.tuto >= 0 || S.day > 12) return;
    const miss = ['comptoir', 'salle', 'brasserie', 'cave'].filter(t => !countRooms(S, t)), need = miss.reduce((a, t) => a + this.buildCost(t), 0) + (S.staff.some(p => p.role === 'brasseur') ? 0 : 60);
    const dry = !miss.length && !S.barrels.length && !this.ofType('brasserie').some(r => r.brew), floor = miss.length ? need : dry ? 90 : 0;
    if (S.coins < floor) { this.earn(floor - S.coins, 'divers'); this.emit('rescue'); }
  },

  /* ---------- création ---------- */
  // bare : terrain nu, tout est à bâtir (nouvelle partie jouée). Sans bare : petite taverne toute prête (accueil, essais).
  fresh(name, level, bare) {
    this.lastWork = null;
    const S = this.S = {
      v: 1, name: name || 'Au Sanglier Couronné', id: 1, day: 1, min: OPEN_H * 60, season: 0, weather: 'clair', crowd: 1,
      coins: 300, renown: 0, rooms: [], staff: [], patrons: [], barrels: [], dirt: [], brawls: [],
      items: {}, prices: {}, priceMods: [], tap: {}, price: {}, menu: {}, auto: {}, known: [...START_STYLES], hints: [], best: {},
      recipes: {}, kitchenQ: [], ready: [], fav: { village: 20, guilde: 10, eglise: 10, couronne: 5 }, contracts: [], offers: [], decor: [],
      candidates: [], chapter: 0, queue: [], seen: [], eventAt: [], loan: 0, loanDue: 0, debtDays: 0, won: false, over: false, king: 0,
      ledger: {}, week: 0, history: [], today: { served: 0, lost: 0, sat: 0 }, spawnAcc: 0, news: '',
      diff: LEVELS[level] ? level : 'normal', fete: null, feteNext: 0, deeds: [], bestSat: 0, tuto: -1, tutoPaid: false, eq: 2, nomsV: 2, vus: [], explain: [], boude: {}, voie: '',
      stats: { caught: 0, fetes: 0, cat: 0, served: 0, brews: 0, dishes: 0, pints: 0, lodged: 0, contracts: 0, brawls: 0, thieves: 0, earned: 0, lost: 0 }
    };
    this.plusBase(S); S.coins = LEVELS[S.diff].coins; for (const k in INGREDIENTS) { S.items[k] = 0; S.auto[k] = 0; }
    Object.assign(S.items, { orge: 24, gruit: 4, ble: 6, legumes: 4 });
    for (const k in STYLES) { S.tap[k] = true; S.price[k] = STYLES[k].price; }
    for (const k in DISHES) { S.menu[k] = true; S.price[k] = DISHES[k].price; }
    for (const k of START_STYLES) S.recipes[k] = { ...STYLES[k].ref };
    const add = (type, f, c) => S.rooms.push({ id: S.id++, type, level: 1, f, c });
    S.staff.push(this.mkStaff('tavernier', 2, 'Vous')); S.staff[0].trait = 'rapide';
    if (bare) { S.coins += this.KIT; S.dock = []; S.staff[0].x = 120; }
    else {
      S.dock = null; add('comptoir', 0, 0); add('salle', 0, 1); add('brasserie', 0, 3); add('cave', -1, 0);
      this.addBarrels('petite', 48, 2); this.addBarrels('cervoise', 55, 1); S.staff.push(this.mkStaff('brasseur', 1));
    }
    this.stations(); this.rollPrices(); this.rollCandidates(); this.rollOffers(); this.planEvents(); this.rollBand(); this.planHosts();
    S.queue.push({ type: 'chapter', n: 0 });
    this.mods('base', S); return S;
  },
  KIT: 750, // de quoi bâtir comptoir, salle, brasserie et cave
  load(o) {
    // Complète les sauvegardes plus anciennes avec les champs récents
    const base = this.fresh(); this.S = Object.assign({}, base, o);
    for (const k of ['items', 'tap', 'price', 'menu', 'auto', 'fav', 'stats', 'prices']) this.S[k] = Object.assign({}, base[k], o[k]);
    if (o.tutoV !== 2) { this.S.tuto = -1; this.S.dirt = this.S.dirt.filter(d => d.by !== -1); this.S.tutoV = 2; } // ancien tutoriel : on ne l’impose pas
    // Partie d'avant le nouvel équilibrage : tout ce qu'elle avait reste permis, et le tableau des contrats est refait
    if (o.eq !== 2) { this.S.eq = 2; if (!(this.S.tuto >= 0)) { this.S.ancien = true; this.S.offers = []; } }
    if (o.nomsV !== 2) { this.S.nomsV = 2; for (const p of this.S.staff.concat(this.S.candidates)) if (p.role !== 'tavernier') { p.name = ''; p.name = this.mkName(p.role, p.seed); } } // nouveaux noms
    // objectif du chapitre 2 devenu « 2 nouvelles bières » : ce qui était acquis (4 bières) le reste
    if (o.bieres0 === undefined && this.S.chapter === 1) this.S.bieres0 = this.S.known.length >= 4 ? this.S.known.length - 2 : 2;
    this.lastWork = null; this.plusLoad(o); this.mods('load', this.S);
    if (Voies.attend(this.S) && !this.S.queue.some(q => q.type === 'voie')) this.S.queue.push({ type: 'voie' }); return this.S;
  },
  mkStaff(role, skill, name) {
    const S = this.S, tr = Object.keys(TRAITS), trait = tr[Math.random() * tr.length | 0];
    const seed = Math.random() * 1e6 | 0;
    const wage = Math.max(3, Math.round(ROLES[role].wage * (.7 + .3 * skill) * (trait === 'frugal' ? .75 : 1)));
    return { id: S.id++, role, skill, xp: 0, trait, wage: role === 'tavernier' ? 0 : wage, moral: 75, seed,
      name: name || this.mkName(role, seed), x: 60, f: 0, dir: 1, pose: 'idle', job: null };
  },

  mkName(role, seed) {
    const fem = typeof ArtPeople !== 'undefined' && ArtPeople.isFemale && ArtPeople.isFemale({ kind: role, seed }), used = this.S.staff.concat(this.S.candidates).map(p => p.name);
    const tous = fem ? NOMS_F : NOMS_H, libres = tous.filter(n => !used.includes(n));
    return pick(libres.length ? libres : tous);
  },

  /* ---------- géométrie ---------- */
  room(id) { return this.S.rooms.find(r => r.id === id); },
  ofType(t) { return this.S.rooms.filter(r => r.type === t); },
  cell(f, c) { return this.S.rooms.find(r => r.f === f && c >= r.c && c < r.c + ROOMS[r.type].w); },
  mid(r) { return (r.c + ROOMS[r.type].w / 2) * CELL_W; },
  seats(r) {
    const d = ROOMS.salle, dx = d.seatDx[r.level - 1], out = [];
    for (const t of d.tables[r.level - 1]) out.push({ x: r.c * CELL_W + t - dx, dir: 1 }, { x: r.c * CELL_W + t + dx, dir: -1 });
    return out;
  },
  seatPos(p) { const r = p.seat && this.room(p.seat.room); return r && this.seats(r)[p.seat.i]; },
  floors() { const f = this.S.rooms.map(r => r.f); return f.length ? [Math.min(...f), Math.max(...f)] : [0, 0]; },
  open() { return this.ofType('comptoir').length > 0 && this.ofType('salle').length > 0; }, // peut-on recevoir du monde ?
  /* Règles de placement, « rien ne flotte » : au rez-de-chaussée on bâtit où l’on veut ; sous terre on creuse depuis
     l’escalier ; à l’étage il faut des salles dessous et un passage continu jusqu’à l’escalier. */
  at(list, f, c) { return list.find(r => r.f === f && c >= r.c && c < r.c + ROOMS[r.type].w); },
  zoneErr(type, f) {
    const z = ROOMS[type].zone;
    if (f < FLOOR_MIN || f > FLOOR_MAX) return 'Hors du terrain';
    if (z === 'haut' && f < 0) return 'Pas sous terre';
    if (z === 'bas' && f >= 0) return 'Seulement au sous-sol';
    if (z === 'sol' && f !== 0) return 'Seulement au rez-de-chaussée';
    if (z === 'etage' && f < 1) return 'Seulement à l’étage';
    return '';
  },
  canBuild(type, f, c, rooms = this.S.rooms) {
    const w = ROOMS[type].w;
    if (c < 0 || c + w > COLS) return 'Hors du terrain';
    const z = this.zoneErr(type, f); if (z) return z;
    for (let i = c; i < c + w; i++) if (this.at(rooms, f, i)) return 'Emplacement occupé';
    if (f !== 0 && c > 0 && !this.at(rooms, f, c - 1)) return 'Doit toucher l’escalier ou une salle voisine';
    if (f > 0) for (let i = c; i < c + w; i++) if (!this.at(rooms, f - 1, i)) return 'Il faut une salle dessous';
    return '';
  },
  unstable(rooms) { // ce qui resterait en l’air avec cette disposition
    for (const r of rooms) {
      if (r.f > 0) for (let i = r.c; i < r.c + ROOMS[r.type].w; i++) if (!this.at(rooms, r.f - 1, i)) return 'Elle soutient une salle';
      if (r.f !== 0 && r.c > 0 && !this.at(rooms, r.f, r.c - 1)) return 'Une salle voisine en dépend';
    }
    return '';
  },
  spots(type) { const o = []; for (let f = FLOOR_MIN; f <= FLOOR_MAX; f++) for (let c = 0; c < COLS; c++) if (!this.canBuild(type, f, c)) o.push({ f, c }); return o; },
  buildCost(type) { const n = Math.max(0, this.S.rooms.length - 4); return Math.round(ROOMS[type].cost * (this.friend('grondin') ? .9 : 1) * (1 + .16 * n + .012 * n * n) / 5) * 5; },
  upCost(r) { return r.level >= ROOMS[r.type].max ? 0 : Math.round(ROOMS[r.type].cost * (r.level === 1 ? 2.4 : 6) * (this.friend('berthe') ? .9 : 1) / 5) * 5; },
  build(type, f, c) {
    const S = this.S, cost = this.buildCost(type), err = this.canBuild(type, f, c);
    if (err) return err; if (this.lock(ROOMS[type])) return this.lock(ROOMS[type]); if (S.coins < cost) return 'Pas assez de deniers';
    this.pay(cost, 'travaux'); const r = { id: S.id++, type, level: 1, f, c }; S.rooms.push(r); this.stations(); this.emit('build', { r });
    if (type === 'cuisine' && countRooms(S, 'cuisine') === 1) for (const [k, n] of [['legumes', 10], ['fromage', 5], ['ble', 5], ['viande', 5]]) S.auto[k] = Math.max(S.auto[k], n);
    this.record('construction : ' + ROOMS[type].name, () => {
      if (r.brew) return 'Un brassin est en cours'; const l = this.S.rooms.filter(o => o !== r), e = this.unstable(l) || this.capErr(r); if (e) return e;
      this.evict(r); this.S.rooms = l; this.refund(cost); this.stations(); return '';
    });
    return '';
  },
  upgrade(r) {
    const cost = this.upCost(r); if (!cost) return 'Niveau maximal'; if (r.level >= this.maxLevel(r.type)) return `Niveau ${r.level + 1} au chapitre ${r.level === 1 ? 2 : 4}`; if (this.S.coins < cost) return 'Pas assez de deniers';
    this.pay(cost, 'travaux'); r.level++; this.emit('upgrade', { r });
    this.record('amélioration : ' + ROOMS[r.type].name, () => { if (!this.S.rooms.includes(r)) return 'Trop tard'; const n = { cave: 4, chai: 6 }[r.type]; if (n && this.S.barrels.length > this.barrelCap() - n) return 'Videz d’abord des tonneaux'; r.level--; this.refund(cost); return ''; });
    return '';
  },

  /* ---------- annulation du dernier chantier ---------- */
  record(label, undo) { this.lastWork = { label, undo, day: this.S.day, at: Date.now() }; },
  undoable() { const w = this.lastWork; return w && w.day === this.S.day && Date.now() - w.at < 30000 ? w : null; },
  undo() { const w = this.undoable(); if (!w) return 'Il n’y a plus rien à annuler'; const e = w.undo(); if (!e) { this.lastWork = null; this.emit('build', {}); } return e; },
  refund(n) { this.S.coins += n; this.S.ledger.travaux = (this.S.ledger.travaux || 0) + n; },
  capErr(r) { const n = { cave: 4, chai: 6 }[r.type]; return n && this.S.barrels.length > this.barrelCap() - n * r.level ? 'Videz d’abord des tonneaux' : ''; },
  evict(r) { // on fait sortir tout le monde avant de toucher aux murs
    const S = this.S, w = ROOMS[r.type].w * CELL_W;
    for (const b of [...S.brawls]) if (b.room === r.id) this.endBrawl(b, true);
    for (const p of S.patrons) if (p.seat && p.seat.room === r.id || p.bed === r.id) this.leave(p);
    for (const p of S.staff) if (p.station === r.id || p.job && p.job.room === r.id) { this.release(p); p.wx = undefined; }
    S.ready = S.ready.filter(d => d.room !== r.id); S.dirt = S.dirt.filter(d => !(d.f === r.f && d.x > r.c * CELL_W && d.x < r.c * CELL_W + w));
  },
  essential(r) { return ['salle', 'comptoir', 'brasserie'].includes(r.type) && this.ofType(r.type).length < 2 ? 'Indispensable à la taverne' : ''; },

  canDemolish(r) {
    return this.essential(r) || (r.brew ? 'Un brassin est en cours' : '') || this.unstable(this.S.rooms.filter(o => o !== r)) || this.capErr(r);
  },
  demolishGain(r) { return Math.round(ROOMS[r.type].cost * .5 * r.level); },
  demolish(r) {
    const err = this.canDemolish(r); if (err) return err; const S = this.S, n = this.demolishGain(r);
    this.evict(r); S.rooms = S.rooms.filter(o => o !== r); this.earn(n, 'divers'); this.stations(); this.emit('build', { r });
    this.record('démolition : ' + ROOMS[r.type].name, () => {
      if (this.canBuild(r.type, r.f, r.c)) return 'La place n’est plus libre'; if (this.S.coins < n) return 'Il faut rendre les deniers des matériaux';
      this.pay(n, 'divers'); this.S.rooms.push(r); this.stations(); return '';
    });
    return '';
  },

  /* ---------- transformer une salle en une autre ---------- */
  worth(type, level) { return ROOMS[type].cost * [1, 3.4, 9.4][level - 1]; },
  morphCost(r, type) { return Math.round((this.worth(type, r.level) - .7 * this.worth(r.type, r.level)) / 5) * 5; }, // négatif : on vous rend la différence
  morphSpot(r, type) { // même endroit, en s’élargissant à droite ou à gauche au besoin
    const others = this.S.rooms.filter(o => o !== r), d = ROOMS[r.type].w - ROOMS[type].w;
    let why = '';
    for (const c of d ? [r.c, r.c + d] : [r.c]) { const e = this.canBuild(type, r.f, c, others) || this.unstable(others.concat({ type, f: r.f, c, level: r.level })); if (!e) return { c }; why = why || e; }
    return why;
  },
  canMorph(r, type) {
    if (type === r.type) return 'C’est déjà cette salle';
    const e = this.essential(r) || (r.brew ? 'Un brassin est en cours' : '') || this.lock(ROOMS[type]) || this.capErr(r);
    if (e) return e; const s = this.morphSpot(r, type); return typeof s === 'string' ? s : '';
  },
  morph(r, type) {
    const e = this.canMorph(r, type); if (e) return e; const S = this.S, n = this.morphCost(r, type); if (n > 0 && S.coins < n) return 'Pas assez de deniers';
    const old = { type: r.type, c: r.c, plan: r.plan }, spot = this.morphSpot(r, type);
    this.evict(r); if (n > 0) this.pay(n, 'travaux'); else this.refund(-n);
    r.type = type; r.c = spot.c; delete r.plan; delete r.active; delete r.wait; this.stations(); this.emit('build', { r });
    this.record('transformation en ' + ROOMS[type].name, () => {
      if (!this.S.rooms.includes(r) || r.brew) return r.brew ? 'Un brassin est en cours' : 'Trop tard';
      const others = this.S.rooms.filter(o => o !== r); if (this.canBuild(old.type, r.f, old.c, others) || this.unstable(others.concat({ type: old.type, f: r.f, c: old.c }))) return 'La place n’est plus libre';
      if (this.capErr(r)) return 'Videz d’abord des tonneaux'; if (n < 0 && this.S.coins < -n) return 'Pas assez de deniers';
      this.evict(r); if (n > 0) this.refund(n); else this.pay(-n, 'travaux'); r.type = old.type; r.c = old.c; if (old.plan) r.plan = old.plan; this.stations(); return '';
    });
    return '';
  },

  /* ---------- argent et stocks ---------- */
  earn(n, cat) { const S = this.S; S.coins += n; S.ledger[cat] = (S.ledger[cat] || 0) + n; if (n > 0) { S.stats.earned += n; if (cat !== 'pret') S.week += n; } },
  pay(n, cat) { this.S.coins -= n; this.S.ledger[cat] = (this.S.ledger[cat] || 0) - n; },
  barrelCap() { return 4 + this.ofType('cave').reduce((a, r) => a + 4 * r.level, 0) + this.ofType('chai').reduce((a, r) => a + 6 * r.level, 0); },
  itemCap() { return 60 + this.ofType('reserve').reduce((a, r) => a + 40 * r.level, 0); },
  itemCount() { let n = 0; for (const k in this.S.items) n += this.S.items[k]; return n; },
  staffCap() { return 2 + this.ofType('dortoir').reduce((a, r) => a + 3 * r.level, 0); },
  crew() { return this.S.staff.filter(p => p.role !== 'tavernier'); },
  priceOf(k) {
    const S = this.S; let p = S.prices[k] || INGREDIENTS[k].price; for (const m of S.priceMods) if (m.k === k) p *= m.mult;
    if (this.perk('village')) p *= .88; if (this.knows('marchandage')) p *= .9; if (['ble', 'orge', 'seigle', 'avoine'].includes(k) && Works.has('moulin')) p *= .7; if (INGREDIENTS[k].kind === 'arome' && this.friend('ortie')) p *= .6; return Math.max(1, Math.round(p * 10) / 10);
  },
  perk(f) { return this.S.fav[f] >= 60; },
  buy(k, n) {
    const S = this.S; n = Math.min(n, this.itemCap() - this.itemCount()); if (n <= 0) return 'Garde-manger plein';
    const cost = Math.ceil(this.priceOf(k) * n); if (S.coins < cost) return 'Pas assez de deniers';
    this.pay(cost, 'denrées'); S.items[k] += n; return '';
  },
  missing(need) { let c = 0; for (const k in need) c += Math.max(0, need[k] - this.S.items[k]) * this.priceOf(k); return Math.ceil(c); },
  buyMissing(need) { const S = this.S; if (this.missing(need) > S.coins) return 'Pas assez de deniers'; for (const k in need) if (need[k] > S.items[k]) { const e = this.buy(k, need[k] - S.items[k]); if (e) return e; } return ''; },
  autoBuy() {
    const S = this.S; for (const k in S.auto) { const n = S.auto[k] - S.items[k]; if (n > 0) { const m = Math.min(n, Math.floor(Math.max(0, S.coins - 30) / this.priceOf(k))); if (m > 0) this.buy(k, m); } }
  },
  rollPrices() {
    const S = this.S, sea = S.season;
    for (const k in INGREDIENTS) {
      const d = INGREDIENTS[k]; let m = .82 + Math.random() * .4;
      if (d.kind === 'grain') m *= [1.05, 1, .8, 1.2][sea];
      if (k === 'baies') m *= [1, .7, .85, 1.5][sea]; if (k === 'legumes') m *= [1, .8, .8, 1.4][sea]; if (k === 'pommes') m *= [1.2, 1.1, .6, 1.3][sea]; if (k === 'miel') m *= [1.1, .85, .9, 1.2][sea];
      S.prices[k] = d.price * m;
    }
  },
  addBarrels(style, q, n, flop) {
    const S = this.S; let k = 0; for (; k < n && S.barrels.length < this.barrelCap(); k++) S.barrels.push({ id: S.id++, style, q: Math.round(clamp(q, 5, 100)), pints: PINTS, age: 0, flop: !!flop });
    if (!flop) S.best[style] = Math.max(S.best[style] || 0, Math.round(clamp(q, 5, 100))); return k;
  },

  bulkPrice(b) { return Math.max(1, this.price('autre', 'tonneau', Math.round(b.pints * STYLES[b.style].price * .32 * Math.max(.1, 1 - .3 * (this.S.today.bulk || 0)) * (b.flop ? .5 : 1) * (this.voie('brasserie') ? 1.3 : 1)))); },
  bulkPick(style) { return this.S.barrels.filter(b => b.style === style).sort((a, b) => a.pints - b.pints || a.q - b.q)[0]; },
  sellBulk(style) { const b = this.bulkPick(style); if (!b) return ''; const n = this.bulkPrice(b); this.S.barrels.splice(this.S.barrels.indexOf(b), 1); this.S.today.bulk = (this.S.today.bulk || 0) + 1; this.earn(n, 'gros'); return ''; },

  /* ---------- brassage ---------- */
  profile(rec) { const p = [0, 0, 0, 0, 0]; for (const k in rec) INGREDIENTS[k].v.forEach((v, i) => p[i] += v * rec[k]); return p.map(v => clamp(v, 0, 10)); },
  dist(a, b) { return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0)); },
  nearest(rec, filter) {
    const p = this.profile(rec); let best = null;
    for (const k in STYLES) if ((!STYLES[k].cadeau || this.offert(k)) && (!filter || filter(k))) { const d = this.dist(p, this.profile(STYLES[k].ref)); if (!best || d < best.d) best = { style: k, d }; }
    return best;
  },
  units(rec) { let n = 0; for (const k in rec) n += rec[k]; return n; },
  recipeError(rec) {
    const grains = ['orge', 'ble', 'seigle', 'avoine'].reduce((a, k) => a + (rec[k] || 0), 0), n = this.units(rec);
    return grains < 2 ? 'Il faut au moins 2 mesures de grain' : n > 14 ? '14 mesures au plus dans la cuve' : '';
  },
  need(rec, mult) { const o = {}; for (const k in rec) if (rec[k]) o[k] = rec[k] * mult; return o; },
  has(need) { for (const k in need) if ((this.S.items[k] || 0) < need[k]) return false; return true; },
  take(need) { for (const k in need) this.S.items[k] -= need[k]; },
  // Goûter un essai : jeu du chaud-froid vers la bière inconnue la plus proche
  taste(rec) {
    const err = this.recipeError(rec); if (err) return { err }; const need = this.need(rec, 1); if (!this.has(need)) return { err: 'Il manque des ingrédients pour l’essai' };
    if (!this.friend('cornue')) this.take(need); const n = this.nearest(rec);
    // cap vers la bière inconnue la plus proche : le trait le plus éloigné
    const vers = () => { const u = this.nearest(rec, k => !this.S.known.includes(k) && this.styleOpen(k)); if (!u) return null; const p = this.profile(rec), t = this.profile(STYLES[u.style].ref); let ax = 0; t.forEach((v, i) => { if (Math.abs(v - p[i]) > Math.abs(t[ax] - p[ax])) ax = i; }); return { d: u.d, axis: ax, more: t[ax] > p[ax] }; };
    if (n.d <= 1.05) { if (!this.styleOpen(n.style)) return { d: n.d, later: STYLES[n.style].ch }; const fresh = this.discover(n.style, rec); return { style: n.style, fresh, d: n.d, neuf: fresh ? null : vers() }; }
    return vers() || { d: 99, none: true };
  },
  discover(style, rec) {
    const S = this.S; S.recipes[style] = this.betterRecipe(style, rec); if (S.known.includes(style)) return false;
    S.known.push(style); S.renown += 3; this.gainSavoir(1); this.emit('discover', { style }); return true;
  },
  betterRecipe(style, rec) { const old = this.S.recipes[style], t = this.profile(STYLES[style].ref); return old && this.dist(this.profile(old), t) <= this.dist(this.profile(rec), t) ? old : { ...rec }; },
  brewQ(room, rec) {
    const b = this.S.staff.find(p => p.station === room.id), n = this.nearest(rec, k => this.styleOpen(k)), max =47 + (b ? b.skill : 1) * 7 + room.level * 5 + (this.knows('touraille') ? 4 : 0) + (this.knows('abbaye') ? 6 : 0) + (this.voie('brasserie') ? 4 : 0);
    if (n.d > 1.05) return { style: 'petite', q: 28, flop: true }; return { style: n.style, q: max * (1 - .3 * n.d / 1.05), flop: false };
  },
  startBrew(room, rec, repeat) {
    const err = this.recipeError(rec); if (err) return err; if (room.brew) return 'La cuve est occupée';
    const n = this.batch(room), need = this.need(rec, room.level + 1); if (!this.has(need)) return 'Ingrédients insuffisants';
    this.take(need); room.plan = { rec: { ...rec }, repeat: !!repeat }; const long = 270 * (this.nearest(rec, k => this.styleOpen(k)).style === 'braise' ? 1.2 : 1); room.brew = { rec: { ...rec }, left: long, total: long, n }; this.emit('brew', { r: room }); return '';
  },
  tickBrew(room, dt, eff) {
    const S = this.S, b = room.brew;
    if (!b) {
      room.wait = ''; const p = room.plan; if (p && p.repeat) { if (S.barrels.length + this.batch(room) > this.barrelCap()) room.wait = 'cave'; else { this.buyMissing(this.need(p.rec, room.level + 1)); if (this.startBrew(room, p.rec, true)) room.wait = 'denrées'; } }
      return !!room.brew;
    }
    if (b.left > 0) { b.left -= dt * eff * (1 + .15 * (room.level - 1)) * (this.knows('levain') ? 1.15 : 1); room.wait = ''; return true; }
    if (S.barrels.length + b.n > this.barrelCap()) { room.wait = 'cave'; return false; }
    const o = this.brewQ(room, b.rec); if (!o.flop) this.discover(o.style, b.rec);
    this.addBarrels(o.style, o.q + Math.random() * 6 - 3, b.n, o.flop); S.stats.brews++; room.brew = null;
    this.emit('brewed', { r: room, style: o.style, n: b.n, flop: o.flop }); return false;
  },

  /* ---------- personnel ---------- */
  eff(p) { return (.8 + .14 * p.skill) * (p.moral < 30 ? .7 : 1) * (p.trait === 'grognon' ? 1.15 : 1) * (this.knows('corps') ? 1.12 : 1); },
  rollCandidates() {
    const S = this.S, roles = ['serveur', 'brasseur', 'cuisinier', 'valet', 'barde', 'garde'].filter(r => (ROLES[r].ch || 0) <= this.ch()), max = 1 + Math.min(2, this.ch() >> 1);
    S.candidates = []; for (const r of ['serveur'].concat(shuffle(roles.slice()).slice(0, 4))) S.candidates.push(this.mkStaff(r, 1 + Math.floor(Math.random() * max)));
    if (S.chapter === 1 && !S.candidates.some(p => p.role === 'cuisinier')) S.candidates.push(this.mkStaff('cuisinier', 1));
  },
  hire(id) {
    const S = this.S, p = S.candidates.find(o => o.id === id); if (!p) return ''; if (this.crew().length >= this.staffCap()) return 'Plus de lits : bâtissez un dortoir';
    const fee = p.wage * 2; if (S.coins < fee) return 'Pas assez de deniers';
    this.pay(fee, 'salaires'); S.candidates = S.candidates.filter(o => o !== p); p.x = -260; p.f = 0; S.staff.push(p); this.stations(); this.emit('hire', { p }); return '';
  },
  fire(id) {
    const S = this.S, p = S.staff.find(o => o.id === id); this.release(p); S.staff = S.staff.filter(o => o !== p); for (const o of S.staff) if (o.moral && o.role !== 'tavernier') o.moral = clamp(o.moral - 4, 0, 100); this.stations();
  },
  release(p) { for (const c of this.S.patrons) if (c.order && c.order.by === p.id) c.order.by = 0; for (const d of this.S.ready) if (d.by === p.id) d.by = 0; for (const d of this.S.dirt) if (d.by === p.id) d.by = 0; if (p.cooking) { this.S.kitchenQ.unshift({ pid: p.cooking.pid, dish: p.cooking.dish }); p.cooking = null; } p.job = null; },
  raise(id) { const p = this.S.staff.find(o => o.id === id); p.wage += Math.max(1, Math.round(p.wage * .12)); p.moral = clamp(p.moral + 25, 0, 100); },
  feastCost() { return 12 * this.crew().length; },
  feast() { const c = this.feastCost(); if (!c) return 'Personne à régaler'; if (this.S.coins < c) return 'Pas assez de deniers'; if (this.S.feasted === this.S.day) return 'Un banquet par jour suffit'; this.S.feasted = this.S.day; this.pay(c, 'salaires'); for (const p of this.crew()) p.moral = clamp(p.moral + 15, 0, 100); return ''; },
  stations() {
    const S = this.S, map = { brasseur: 'brasserie', cuisinier: 'cuisine', barde: 'scene' }, used = {};
    for (const p of S.staff) { const r = p.station && this.room(p.station); if (!map[p.role] || !r || used[r.id]) p.station = 0; else used[r.id] = 1; }
    for (const p of S.staff) if (map[p.role] && !p.station) { const r = this.ofType(map[p.role]).find(o => !used[o.id]); if (r) { p.station = r.id; used[r.id] = 1; } }
  },
  addXp(p, n) {
    if (p.skill >= 5) return; p.xp += n * (p.trait === 'doue' ? 2 : 1);
    if (p.xp >= p.skill * 60) { p.xp = 0; p.skill++; if (p.wage) p.wage += Math.max(1, Math.round(ROLES[p.role].wage * .2)); this.emit('levelup', { p }); }
  },
  go(e, x, f, dt, speed) {
    // Déplacement : couloir, puis les marches de l'escalier en zigzag (voir STAIR), puis couloir
    const v = speed * dt;
    if (Math.abs(e.f - f) > .001) {
      if (Number.isInteger(e.f) && Math.abs(e.x - STAIR.xb) > 1) { e.dir = STAIR.xb > e.x ? 1 : -1; e.x += clamp(STAIR.xb - e.x, -v, v); return false; }
      const was = e.x; e.f += clamp(f - e.f, -v / 120, v / 120); if (Math.abs(e.f - f) < .001) e.f = f;
      e.x = STAIR.x(e.f); if (Math.abs(e.x - was) > .01) e.dir = e.x > was ? 1 : -1; return false;
    }
    e.f = f; if (Math.abs(x - e.x) <= v) { e.x = x; return true; } e.dir = x > e.x ? 1 : -1; e.x += e.dir * v; return false;
  },
  gap(a, b) { return a.f === b.f ? Math.abs(a.x - b.x) : Math.abs(a.x + 50) + Math.abs(b.x + 50) + 110 * Math.abs(a.f - b.f); },
  near(list, p) { let b = null, bd = 1e9; for (const o of list) { const x = o.x !== undefined ? o.x : this.mid(o), d = o.f === p.f ? Math.abs(x - p.x) : Math.abs(x + 50) + Math.abs(p.x + 50) + 150 * Math.abs(o.f - p.f); if (d < bd) { bd = d; b = o; } } return b; },

  tickStaff(p, dt) {
    const S = this.S, e = this.eff(p), rc = typeof Rencontres !== 'undefined' && Rencontres, vs = rc && (p.role === 'tavernier' || p.role === 'serveur') ? rc.vitesse('vitesse_service') * rc.ardeur(p) : 1, sp = 33 * (this.knows('cadence') ? 1.12 : 1) * (p.trait === 'rapide' ? 1.25 : 1) * (.9 + .06 * p.skill) * vs, J = p.job;
    const walk = (x, f) => { const a = this.go(p, x, f, dt, sp); p.pose = a ? 'idle' : 'walk'; return a; };
    if (p.role === 'tavernier' || p.role === 'serveur') {
      if (!J) {
        const cap = 3 + (p.skill >> 1), dishes = S.ready.filter(d => !d.by), drinks = S.patrons.filter(c => c.st === 'wait' && c.order && c.order.style && !c.order.by).sort((a, b) => a.pat - b.pat);
        if (dishes.length) { const r = dishes[0].room, l = dishes.filter(d => d.room === r).slice(0, cap); l.forEach(d => d.by = p.id); p.job = { k: 'plat', room: r, l: l.map(d => d.pid), t: 1 }; }
        else if (drinks.length && this.ofType('comptoir').length) {
          const g = drinks[0], l = [g].concat(drinks.slice(1).sort((a, b) => this.gap(a, g) - this.gap(b, g)).slice(0, cap - 1)), r = this.near(this.ofType('comptoir'), g); l.sort((a, b) => this.gap(a, { x: this.mid(r), f: r.f }) - this.gap(b, { x: this.mid(r), f: r.f })); l.forEach(c => c.order.by = p.id); p.job = { k: 'chope', room: r.id, l: l.map(c => c.id), t: (2 + l.length * 1.6) / (1 + .35 * (r.level - 1)) / e };
        } else if (p.role === 'tavernier' && S.dirt.some(d => !d.by) ) this.takeDirt(p);
        else { const r = this.ofType('comptoir')[p.id % this.ofType('comptoir').length]; if (r) walk(r.c * CELL_W + 50 + (p.id * 37) % 70, r.f); else this.wander(p, walk, dt); }
        return;
      }
      if (J.k === 'dirt') return this.clean(p, walk, dt, e);
      if (!J.got) {
        const r = this.room(J.room); if (!r) return this.release(p);
        if (!walk(this.mid(r) + (J.k === 'plat' ? 60 : 0), r.f)) return; p.pose = 'work'; J.t -= dt * vs; if (J.t > 0) return; J.got = true;
        if (J.k === 'plat') S.ready = S.ready.filter(d => d.by !== p.id);
        else for (const id of J.l) { const c = this.patron(id); if (c && c.order) this.draw(c); }
        this.emit(J.k === 'plat' ? 'cook' : 'pour', p); return;
      }
      const c = this.patron(J.l[0]), s = c && this.seatPos(c);
      if (!c || c.st !== 'wait' || !c.order || !s || J.k === 'chope' && !c.order.q) { if (c && c.order && c.order.by === p.id) c.order.by = 0; J.l.shift(); if (!J.l.length) p.job = null; return; }
      const a = this.go(p, s.x - s.dir * 14, this.room(c.seat.room).f, dt, sp); p.pose = 'carry'; p.item = J.k; if (!a) return;
      this.serve(c, p); J.l.shift(); if (!J.l.length) p.job = null; this.addXp(p, 1); return;
    }
    if (p.role === 'valet') { if (!J && S.dirt.some(d => !d.by)) this.takeDirt(p); if (p.job) return this.clean(p, walk, dt, e); return this.wander(p, walk, dt); }
    if (p.role === 'garde') {
      const t = S.brawls[0], v = S.patrons.find(c => c.kind === 'voleur' && c.spotted);
      if (t) { if (walk(t.x + 20, t.f)) { p.pose = 'angry'; t.hold = (t.hold || 0) + dt * e; if (t.hold > 4) { this.endBrawl(t, true); this.addXp(p, 12); } } return; }
      if (v) { const ov = sp; if (this.go(p, v.x, Math.round(v.f), dt, ov * 1.5)) { this.catchThief(v); this.addXp(p, 12); } else p.pose = 'walk'; return; }
      this.addXp(p, dt * .01); return this.wander(p, walk, dt);
    }
    const r = p.station && this.room(p.station);
    if (!r) return this.wander(p, walk, dt);
    const sx = { brasserie: 130, cuisine: 120, scene: 80 }[r.type];
    if (!walk(r.c * CELL_W + sx, r.f)) return;
    if (p.role === 'brasseur') { r.active = this.tickBrew(r, dt, e * (rc ? rc.vitesse('vitesse_brassage') * rc.brassin(p, r) : 1)); p.pose = r.active ? 'work' : 'idle'; p.dir = 1; if (r.active) this.addXp(p, dt * .06); }
    if (p.role === 'barde') { r.active = S.min >= 660; p.pose = r.active ? 'play' : 'idle'; if (r.active) this.addXp(p, dt * .05); }
    if (p.role === 'cuisinier') {
      if (!p.cooking) { r.active = false; p.pose = 'idle'; const q = S.kitchenQ.shift(); if (!q) return; const c = this.patron(q.pid); if (!c || c.st !== 'wait') return; const need = DISHES[q.dish].need; if (!this.has(need)) { c.order = null; c.sat -= 8; c.st = 'think'; c.noFood = true; return; } this.take(need); p.cooking = { ...q, left: DISHES[q.dish].time * (q.dish === 'galette' && S.min < 720 ? .8 : 1) }; }
      r.active = true; p.pose = 'work'; p.dir = 1; p.cooking.left -= dt * e * (1 + .25 * (r.level - 1)) * (rc ? rc.vitesse('vitesse_cuisine') : 1);
      if (p.cooking.left <= 0) { const c = this.patron(p.cooking.pid); if (c && c.order) { c.order.q = clamp(42 + p.skill * 8 + r.level * 6, 0, 100); S.ready.push({ pid: c.id, dish: p.cooking.dish, room: r.id, by: 0 }); } p.cooking = null; this.addXp(p, 2.5); }
    }
  },
  wander(p, walk, dt) {
    if (!this.ofType('salle').length) { walk(90 + (p.id * 53) % 220, 0); return; }
    if (p.wx === undefined || (p.wt -= dt) < 0) { const hs = this.ofType('salle'), r = hs[Math.random() * hs.length | 0]; p.wx = r.c * CELL_W + 20 + Math.random() * 280; p.wf = r.f; p.wt = 40 + Math.random() * 40; }
    walk(p.wx, p.wf);
  },
  takeDirt(p) { const d = this.near(this.S.dirt.filter(o => !o.by), p); d.by = p.id; p.job = { k: 'dirt', id: d.id, t: 6 }; },
  clean(p, walk, dt, e) {
    const d = this.S.dirt.find(o => o.id === p.job.id); if (!d) { p.job = null; return; }
    if (!walk(d.x, d.f)) return; p.pose = 'sweep'; p.job.t -= dt * e; if (p.job.t <= 0) { this.S.dirt = this.S.dirt.filter(o => o !== d); p.job = null; this.addXp(p, 1.5); }
  },

  /* ---------- clients ---------- */
  patron(id) { return this.S.patrons.find(p => p.id === id); },
  kind(p) { return p.host ? (this.hostKinds = this.hostKinds || {})[p.host] || (this.hostKinds[p.host] = { ...PATRONS[p.kind], name: HOSTS[p.host].name, likes: HOSTS[p.host].likes }) : p.kind === 'roi' ? KING : PATRONS[p.kind]; },
  party() { const S = this.S; return S.fete && S.min >= 1080 ? FETES[S.fete] : null; },
  throwParty(k) {
    const S = this.S, d = FETES[k]; if (S.fete) return 'Une soirée est déjà prévue'; if (this.lock(d)) return this.lock(d); if (S.day < S.feteNext) return `Prochaine soirée possible le jour ${S.feteNext}`;
    if (S.min >= 1200) return 'Trop tard pour ce soir'; if (S.coins < d.cost) return 'Pas assez de deniers'; this.pay(d.cost, 'soirées'); S.fete = k; S.feteNext = S.day + 3; S.stats.fetes++; return '';
  },
  train(id) { const S = this.S, p = S.staff.find(o => o.id === id), c = this.trainCost(p); if (p.skill >= 5) return 'Talent maximal'; if (p.trained === S.day) return 'Une leçon par jour suffit'; if (S.coins < c) return 'Pas assez de deniers'; this.pay(c, 'salaires'); p.trained = S.day; this.addXp(p, 30); return ''; },
  trainCost(p) { return 18 * p.skill; },
  moveCost(r) { return Math.round(ROOMS[r.type].cost * .2 * r.level / 5) * 5; },
  moveSpots(r) { // places libres où la salle peut aller, avec son niveau et son contenu
    const others = this.S.rooms.filter(o => o !== r), l = [];
    for (let f = FLOOR_MIN; f <= FLOOR_MAX; f++) for (let c = 0; c < COLS; c++) if ((f !== r.f || c !== r.c) && !this.canBuild(r.type, f, c, others) && !this.unstable(others.concat({ type: r.type, f, c }))) l.push({ f, c });
    return l;
  },
  swaps(r) { // salles de même largeur avec lesquelles échanger sa place
    return this.S.rooms.filter(o => o !== r && o.type !== r.type && ROOMS[o.type].w === ROOMS[r.type].w && !this.zoneErr(r.type, o.f) && !this.zoneErr(o.type, r.f));
  },
  canMove(r) { return this.moveSpots(r).length || this.swaps(r).length ? '' : 'Aucun autre emplacement possible'; },
  move(r, f, c) {
    const S = this.S, o = this.at(S.rooms, f, c), swap = o && o !== r && o.c === c && this.swaps(r).includes(o);
    if (!swap && !this.moveSpots(r).some(s => s.f === f && s.c === c)) return this.canBuild(r.type, f, c, S.rooms.filter(x => x !== r)) || 'La maison ne tiendrait pas ainsi';
    const n = this.moveCost(r); if (S.coins < n) return 'Pas assez de deniers';
    const from = { f: r.f, c: r.c };
    const place = (a, b, pos) => { this.evict(a); if (b) { this.evict(b); b.f = a.f; b.c = a.c; } a.f = pos.f; a.c = pos.c; };
    this.pay(n, 'travaux'); place(r, swap ? o : null, { f, c }); this.stations(); this.emit('build', { r });
    this.record((swap ? 'échange : ' : 'déplacement : ') + ROOMS[r.type].name, () => {
      if (!this.S.rooms.includes(r) || swap && !this.S.rooms.includes(o)) return 'Trop tard';
      if (!swap) { const rest = this.S.rooms.filter(x => x !== r); if (this.canBuild(r.type, from.f, from.c, rest) || this.unstable(rest.concat({ type: r.type, f: from.f, c: from.c }))) return 'La place n’est plus libre'; }
      place(r, swap ? o : null, from); this.refund(n); this.stations(); return '';
    });
    return '';
  },
  checkDeeds() { const S = this.S; for (const d of DEEDS) if (!S.deeds.includes(d[0]) && d[3](S) >= d[4]) { S.deeds.push(d[0]); this.addRenown(3); if (S.deeds.length % 2 === 0) this.gainSavoir(1); this.emit('deed', { name: d[1] }); } },
  spawnRate() {
    const S = this.S, h = S.min / 60 | 0, curve = [0, 0, .35, .6, 1.1, .9, .45, .4, .55, .8, 1.2, 1.5, 1.6, 1.3, .7, 0][h - 8] || 0;
    let r = curve * (2.1 + Math.sqrt(S.renown) * .34) * S.crowd * ({ clair: 1.08, pluie: .86, orage: .7, neige: .78, brume: .94 }[S.weather]);
    if (S.season === 3) r *= .85; if (S.decor.includes('cheminee') && (S.season === 3 || S.weather === 'neige')) r *= 1.3;
    if (S.decor.includes('enseigne')) r *= 1.12; if (S.decor.includes('torches') && h >= 19) r *= 1.15;
    r *= 1 + .06 * this.bard(); if (this.knows('oreille')) r *= 1.08; if (S.decor.includes('girouette')) r *= 1.1; if (Works.has('halle')) r *= 1.12; const tr = Vie.troupe(); if (tr) r *= tr.crowd; if (this.relic('lanterne') && h >= 18) r *= 1.1; const fe = this.party(); if (fe) r *= fe.crowd; return r;
  },
  bard() { let n = 0; for (const p of this.S.staff) if (p.role === 'barde' && p.station) { const r = this.room(p.station); if (r && r.active) n += r.level * .6 + p.skill * .4; } return Math.min(n, 5); },
  spawn(kind) {
    const S = this.S;
    if (!kind) { const l = Object.keys(PATRONS).filter(k => S.renown >= PATRONS[k].renown && (!PATRONS[k].voie || PATRONS[k].voie === S.voie)), foule = (VOIES[S.voie] || {}).foule || {}; let t = 0; const w = l.map(k => { let v = PATRONS[k].weight; if (k === 'voleur') v *= S.day < 4 ? 0 : this.relic('epee') ? .5 : 1; if (k === 'moine') v *= .6 + S.fav.eglise / 60; if (k === 'marchand') v *= .6 + S.fav.guilde / 60; if (k === 'noble' || k === 'chevalier') v *= (.6 + S.fav.couronne / 60) * (this.knows('grands') ? 1.7 : 1); if (['marchand', 'chevalier', 'noble', 'ambassadeur'].includes(k)) v *= 1 + .3 * this.lv('ecurie'); if ((k === 'noble' || k === 'ambassadeur') && S.decor.includes('trone')) v *= 1.8; const fe = this.party(); if (fe && fe.boost[k]) v *= fe.boost[k]; return t += v * (foule[k] || 1); }); const x = Math.random() * t; kind = l[w.findIndex(v => v > x)]; }
    const d = kind === 'roi' ? KING : PATRONS[kind];
    const p = { id: S.id++, kind, seed: Math.random() * 1e6 | 0, x: -620 - Math.random() * 60, f: 0, dir: 1, pose: 'walk', st: 'in', sat: 56, pat: 1, want: 1 + (Math.random() * 2.6 | 0), drinks: 0, food: Math.random() < d.food, spent: 0, sp: 22 + Math.random() * 8 };
    const fe = this.party(); if (fe) { p.sat += fe.sat + (S.fete === 'bal' && this.ofType('scene').length ? 4 : 0); p.want += fe.drink || 0; }
    if (kind === 'voleur') p.wait = 25; else { p.seat = this.freeSeat(); if (kind === 'roi' && !p.seat) { const v = S.patrons.find(c => c.seat && c.kind !== 'roi'); if (v) { p.seat = v.seat; this.leave(v); } } }
    S.patrons.push(p); return p;
  },
  freeSeat() {
    const used = {}; for (const p of this.S.patrons) if (p.seat) used[p.seat.room + ':' + p.seat.i] = 1;
    const o = []; for (const r of this.ofType('salle')) this.seats(r).forEach((s, i) => { if (!used[r.id + ':' + i]) o.push({ room: r.id, i, w: Math.abs(r.f) * 2 + r.c * .2 + Math.random() * 3 - r.level }); });
    o.sort((a, b) => a.w - b.w); return o.length ? { room: o[0].room, i: o[0].i } : null;
  },
  seatCount() { return this.ofType('salle').reduce((a, r) => a + 2 + 2 * r.level, 0); },
  aleStock() { const o = {}; for (const b of this.S.barrels) (o[b.style] = o[b.style] || { n: 0, q: 0, pints: 0 }, o[b.style].n++, o[b.style].pints += b.pints, o[b.style].q += b.q * b.pints); for (const k in o) o[k].q = Math.round(o[k].q / o[k].pints); return o; },
  think(p) {
    // Choix de la prochaine commande : plat, bière, lit ou départ
    const S = this.S, d = this.kind(p);
    if (p.food && !p.noFood && this.ofType('cuisine').length && S.staff.some(o => o.role === 'cuisinier' && o.station)) {
      p.food = false; const free = typeof Comptoir !== 'undefined' && !!Comptoir.accueil; // avec le Comptoir, c’est « l’envie » qui juge le prix
      const l = Object.keys(DISHES).filter(k => S.menu[k] && !this.lock(DISHES[k]) && this.has(DISHES[k].need) && (free|| S.price[k] <= DISHES[k].price * (.95 + d.purse * .35)));
      if (l.length && S.kitchenQ.length < 8) { l.sort((a, b) => DISHES[b].price - DISHES[a].price); const k = l[Math.min(l.length - 1, Math.random() * 1.7 / d.purse * l.length * .6 | 0)], w = this.welcome('plat', k, DISHES[k].price); if (!w || Math.random() < w.envie) { p.order = { dish: k, by: 0 }; S.kitchenQ.push({ pid: p.id, dish: k }); p.st = 'wait'; p.pat = Math.max(p.pat, .75); return; } }
    }
    if (p.drinks < p.want && S.min < 1410) {
      const s = this.aleStock(); let best = null;
      const free = typeof Comptoir !== 'undefined' && !!Comptoir.accueil;
      for (const k in s) { const bp = STYLES[k].price, pr = this.price('biere', k, bp, S.price[k]); if (!S.tap[k] && p.kind !== 'roi' || !free && pr > bp * (.75 + d.purse * .6)) continue; const v = (d.likes.includes(k) ? 22 : 0) + s[k].q * .35 + bp * d.purse * .9 - (pr / bp - 1) * 45 / d.purse + Math.random() * 18 + (p.kind === 'roi' && k === 'royale' ? 999 : 0); if (!best || v > best.v) best = { k, v }; }
      if (best && p.kind !== 'roi') { const w = this.welcome('biere', best.k, STYLES[best.k].price); if (w) { if (Math.random() >= w.envie) { if (w.humeur < 0) p.cher = true; best = null; } else if (!p.extra && Math.random() < w.envie - 1) { p.extra = 1; p.want++; } } }
      if (best) { p.order = { style: best.k, by: 0 }; p.st = 'wait'; p.pat = Math.max(p.pat, .7); return; }
      if (!p.drinks) { p.sat -= 26; p.mood = 'mug'; p.lostWhy = p.cher ? 'cher' : 'dry'; S.today.dry = (S.today.dry || 0) + 1; this.emit('dry', p); return this.leave(p); }
    }
    if (d.bed && S.min > 1080 && !p.bedAsked) { p.bedAsked = true; const r = this.ofType('chambre').find(r => S.patrons.filter(c => c.bed === r.id).length < r.level + (this.voie('auberge') ? this.lv('relais') : 0)); if (r) { const base = Math.round(12 * d.purse * (.7 + .4 * r.level) * (1 + .1 * this.lv('ecurie')) * (this.voie('auberge') ? 1.4 : 1)), w = this.welcome('lit', 'chambre', base); if (Math.random() < (d.bed + .15) * (w ? w.envie : 1)) { const pr = this.price('lit', 'chambre', base); this.earn(pr, 'chambres'); this.emit('coin', { x: p.x, f: p.f, n: pr }); p.spent += pr; p.sat += 4 + 4 * r.level + (w ? w.humeur : 0); p.bed = r.id; p.seat = null; p.st = 'toBed'; S.stats.lodged++; this.served(p); return; } } }
    this.leave(p);
  },
  draw(c) {
    const S = this.S, pickB = k => S.barrels.filter(b => b.style === k).sort((a, b) => a.pints - b.pints || a.q - b.q)[0]; let b = pickB(c.order.style);
    if (!b) { c.order = null; c.st = 'think'; return; }
    c.order.q = b.q; if (--b.pints <= 0) S.barrels.splice(S.barrels.indexOf(b), 1); S.stats.pints++;
  },
  serve(c, by) {
    const S = this.S, d = this.kind(c), o = c.order, k = o.style || o.dish, base = (STYLES[k] || DISHES[k]).price, cat = o.style ? 'biere' : 'plat', tarif = this.price(cat, k, base, S.price[k]), pr = k === 'racine' && S.season === 0 ? Math.ceil(tarif * 1.1) : tarif, w = this.welcome(cat, k, base);
    c.sat += (o.q - 45) * .22 + (w ? w.humeur : -(pr / base - 1) * 26 / d.purse) +(o.style && d.likes.includes(k) ? 9 : 0) + (o.dish ? 6 : 0) + (this.relic('corne') && o.style ? 3 : 0) + (S.decor.includes('chopes') && o.style ? 4 : 0) - (c.pat < .4 ? 10 : 0);
    // ce qui a manqué à ce client, en points de contentement (pour le bilan du soir)
    const why = c.why || (c.why = {}), note = (k, v) => { if (v > 0) why[k] = Math.max(why[k] || 0, v); };
    note('qualite', (72 - o.q) * .22); if (o.style && !d.likes.includes(k)) note('gout', 9); if (c.pat < .4) note('attente', 10); note('prix', w ? -w.humeur : (pr / base - 1) * 26 / d.purse);
    c.sat = clamp(c.sat, 0, 100); let tip = c.sat > 72 && Math.random() < (this.knows('sourire') ? .7 : .35) ? Math.ceil(pr * .2) : 0;
    if (c.kind === 'gourmet' && o.style && o.q >= 75) tip += pr; this.earn(pr, o.style ? 'bière' : 'cuisine'); if (tip) this.earn(tip, 'pourboires'); c.spent += pr + tip; if (typeof Rencontres !== 'undefined') Rencontres.servi(by); this.emit('serve', c); this.emit('coin', { x: c.x, f: c.f, n: pr + tip });
    if (o.style) { c.drinks++; c.held = 'drink'; c.style = k; } else { S.stats.dishes++; c.held = 'eat'; }
    c.t = (o.style ? 20 : 26) + Math.random() * 14; c.order = null; c.st = 'consume'; c.pat = 1; this.served(c);
  },
  leave(p) {
    if (p.st === 'leave') return; const S = this.S, d = this.kind(p); p.st = 'leave'; const wasSeated = p.seat; p.seat = null; p.order = null;
    S.kitchenQ = S.kitchenQ.filter(q => q.pid !== p.id); S.ready = S.ready.filter(q => q.pid !== p.id);
    if (p.kind === 'voleur') return;
    if (wasSeated || p.spent) {
      const lv = wasSeated && this.room(wasSeated.room), why = p.why || (p.why = {}); why.sale = Math.min(18, S.dirt.length * 1.6); why.confort = Math.max(0, 14 - (lv ? (lv.level - 1) * 4 : 0) - (S.decor.includes('tapisserie') ? 6 : 0) - this.bard() * 2.2 - (S.decor.includes('vitrail') ? 5 : 0)); p.sat +=(lv ? (lv.level - 1) * 4 : 0) + (S.decor.includes('tapisserie') ? 6 : 0) + this.bard() * 2.2 + (this.friend('merlot') ? 4 : 0) + (this.relic('tapis') ? 5 : 0) + (S.decor.includes('vitrail') ? 5 : 0) + (Works.has('beffroi') ? 6 : 0) + (Vie.troupe() ? Vie.troupe().sat : 0) + Math.min(6, 2 * this.lv('bains')) - Math.min(18, S.dirt.length * 1.6);
      if (Math.random() < (S.decor.includes('paille') ? .22 : .34) * (this.knows('propre') ? .6 : 1) && S.dirt.length < 24 && Math.abs(p.f % 1) < .01 && p.x > 0) S.dirt.push({ id: S.id++, x: p.x + Math.random() * 30 - 15, f: Math.round(p.f), seed: Math.random() * 1000 | 0, by: 0 });
      const extra = (cat, id, base, chance, led) => { const w = this.welcome(cat, id, base); if (Math.random() < chance * (w ? w.envie : 1)) { this.earn(this.price(cat, id, base), led); if (w) p.sat += w.humeur * .5; } };
      const games = this.ofType('jeux').reduce((a, r) => a + r.level, 0); if (games && p.spent) extra('jeu', 'jeux', Math.round((2 + games * 2) * d.purse * (this.voie('jeux') ? 2 : 1)), .45, 'jeux');
      const tr = this.voie('jeux') ? this.lv('tripot') : 0; if (tr && p.spent) extra('jeu', 'jeux', Math.round((3 + 3 * tr) * d.purse * (p.kind === 'flambeur' ? 2.5 : 1)), .3 + .08 * tr, 'jeux');
      const bl = this.lv('bains'); if (bl && p.spent) extra('bain', 'bains', Math.round((4 + 2 * Math.min(3, bl)) * d.purse), Math.min(.5, .16 + .06 * bl), 'étuves');
    }
    p.sat = clamp(p.sat, 0, 100); if (p.drinks || p.spent) { S.stats.served++; S.today.served++; S.today.sat += p.sat; const t = S.today.why || (S.today.why = {}); for (const k in p.why) t[k] = (t[k] || 0) + p.why[k]; } else { S.today.lost++; S.stats.lost++; const t = S.today.perdus || (S.today.perdus = {}), k = p.lostWhy || 'close'; t[k] = (t[k] || 0) + 1; }
    let g = (p.sat - 50) / 50 * d.fame * .25; const fe = this.party(); if (fe && fe.bet && p.spent) this.earn(Math.round(fe.bet * d.purse), 'jeux'); if (g > 0) { if (S.decor.includes('blason')) g *= 1.25; if (fe && fe.fame) g *= fe.fame; } else g *= .8; if (p.kind !== 'roi') this.addRenown(g);
    p.mood = p.sat > 70 ? 'heart' : p.sat < 40 ? 'anger' : p.mood || ''; p.moodT = 12; if (p.host && p.drinks) this.bond(p.host, 1 + (p.sat > 65 ? 1 : 0) + (this.kind(p).likes.includes(p.style) ? 1 : 0));
    if (p.kind === 'roi') { if (p.drinks) { S.won = true; S.king = 2; this.addRenown(100); this.earn(3000, 'divers'); S.queue.push({ type: 'win' }); S.chapter = KING_CH + 1; S.queue.push({ type: 'chapter', n: S.chapter }); this.checkDeeds(); this.emit('win'); } else S.king = 0; }
  },
  // Le bruit d'une bonne maison voyage lentement : au-delà du plafond du jour, presque rien. acquis : gain durable (façade, chapitre), sans plafond.
  addRenown(n, acquis) {
    const S = this.S; if (n > 0 && !acquis) { n *= (this.knows('gazette') ? 1.1 : 1) * (this.relic('couronne') ? 1.1 : 1) * Math.min(1, 700 / Math.max(1, S.renown)); const got = S.today.renown || 0, full = clamp(this.renownCap() - got, 0, n); S.today.renown = got + full; n = full + (n - full) * .08; }
    S.renown = clamp(S.renown + n, 0, 9999);
  },
  tickPatron(p, dt) {
    const S = this.S; if (p.moodT > 0) p.moodT -= dt;
    if (p.kind === 'voleur') return this.tickThief(p, dt);
    switch (p.st) {
      case 'in': {
        p.pose = 'walk';
        if (!p.seat) { if (this.go(p, -140, 0, dt, p.sp)) { p.seat = this.freeSeat(); p.pose = 'idle'; p.pat -= dt / (S.decor.includes('fontaine') ? 90 : 45); if (!p.seat && p.pat <= 0) { p.sat = 38; p.mood = 'people'; p.lostWhy = 'full'; S.today.full = (S.today.full || 0) + 1; this.leave(p); } } return; }
        const s = this.seatPos(p); if (!s) { p.seat = null; return; }
        if (this.go(p, s.x, this.room(p.seat.room).f, dt, p.sp)) { p.st = 'think'; p.pat = 1; p.dir = s.dir; } return;
      }
      case 'think': this.think(p); return;
      case 'wait': { const s = this.seatPos(p); if (!s) return this.leave(p); p.x = s.x; p.dir = s.dir; p.pose = p.pat < .3 ? 'angry' : 'sit'; p.pat -= dt / ((p.order && p.order.dish ? 150 : p.kind === 'roi' ? 600 : 95) * this.patience()); if (p.pat <= 0) { p.sat -= 30; p.mood = 'clock'; p.lostWhy = 'slow'; S.today.slow = (S.today.slow || 0) + 1; if (Math.random() < .025) return this.brawl(p); this.leave(p); } return; }
      case 'consume': { const s = this.seatPos(p); if (!s) return this.leave(p); p.x = s.x; p.dir = s.dir; p.pose = p.held; p.t -= dt; if (p.t <= 0) { const games = this.ofType('jeux').length; if (p.drinks >= 2 && Math.random() < (.012 + .008 * games) * ((this.party() || {}).brawl || 1) * (this.relic('griffe') ? .5 : 1) * (this.lv('chapelle') ? .75 : 1) * (S.staff.some(o => o.role === 'garde') ? .6 : 1) * (this.voie('jeux') ? 1.35 : 1)) return this.brawl(p); p.st = 'think'; } return; }
      case 'toBed': { const r = this.room(p.bed); if (!r) return this.leave(p); const i = S.patrons.filter(c => c.bed === r.id).indexOf(p); p.pose = 'walk'; if (this.go(p, r.c * CELL_W + 80, r.f, dt, p.sp)) { p.st = 'bed'; p.slot = i; } return; }
      case 'bed': p.pose = 'sleep'; if (S.min < 700 && S.min > 500 + p.id % 90) { p.st = 'x'; p.bed = 0; this.leave(p); } return;
      case 'fight': p.pose = 'fight'; return;
      case 'leave': p.pose = 'walk'; if (this.go(p, -700, 0, dt, p.sp)) p.gone = true;
    }
  },
  tickThief(p, dt) {
    const S = this.S; if (p.st === 'leave') { p.pose = 'walk'; if (this.go(p, -700, 0, dt, p.sp * (p.loot ? 1.15 : 1))) { p.gone = true; if (p.loot) { S.stats.thieves++; } } return; }
    const r = this.ofType('comptoir')[0]; p.pose = 'walk'; if (!r) { p.st = 'leave'; return; }
    if (this.go(p, r.c * CELL_W + 126, r.f, dt, p.sp * .8)) { p.pose = 'idle'; p.spotted = true; p.wait -= dt; if (p.wait <= 0) { p.loot = Math.max(0, Math.round(Math.min(S.coins * (S.decor.includes('verrou') ? .01 : .09), 300))); if (p.loot) this.pay(p.loot, 'vols'); p.st = 'leave'; this.emit('theft', p); } }
  },
  catchThief(p) { const S = this.S; if (p.gone) return; if (p.loot) { S.coins += p.loot; S.ledger.vols = (S.ledger.vols || 0) + p.loot; } p.gone = true; S.stats.caught++; S.fav.couronne = clamp(S.fav.couronne + 2, 0, 100); this.addRenown(1.5); this.emit('caught', p); },
  brawl(p) {
    const S = this.S; if (S.brawls.length || p.kind === 'roi' || !p.seat) { p.st = 'think'; return; }
    const o = S.patrons.find(c => c !== p && c.seat && c.kind !== 'roi' && c.seat.room === p.seat.room && ['wait', 'consume'].includes(c.st)); if (!o) return this.leave(p);
    const x = (p.x + o.x) / 2; for (const c of [p, o]) { c.st = 'fight'; c.order = null; c.lostWhy = 'fight'; } S.kitchenQ = S.kitchenQ.filter(q => q.pid !== p.id && q.pid !== o.id); S.ready = S.ready.filter(q => q.pid !== p.id && q.pid !== o.id);
    const b = { id: S.id++, x, f: this.room(p.seat.room).f, room: p.seat.room, a: p.id, b: o.id, t: 45, clicks: 0 }; S.brawls.push(b); S.stats.brawls++; this.emit('brawl', b);
  },
  endBrawl(b, ok) {
    const S = this.S; S.brawls = S.brawls.filter(o => o !== b);
    for (const id of [b.a, b.b]) { const p = this.patron(id); if (p) { p.sat = ok ? 45 : 25; p.st = 'x'; this.leave(p); } }
    if (!ok) { const n = Math.min(60, Math.round(10 + S.renown * .1)); this.pay(n, 'casse'); this.addRenown(-2); this.emit('coin', { x: b.x, f: b.f, n: -n }); } this.emit('calm', { ok });
  },

  /* ---------- le temps ---------- */
  step(dt) {
    const S = this.S; if (S.over) return; const before = S.min; S.min += dt; this.mods('tick', dt);
    for (const p of S.staff) this.tickStaff(p, dt);
    for (const p of S.patrons) this.tickPatron(p, dt);
    if (S.patrons.some(p => p.gone)) S.patrons = S.patrons.filter(p => !p.gone);
    for (const b of [...S.brawls]) { b.t -= dt; for (const p of S.patrons) if (p.seat && p.seat.room === b.room && p.st !== 'fight') p.sat = clamp(p.sat - dt * .25, 0, 100); if (b.t <= 0) this.endBrawl(b, false); }
    if (S.min < 1395 && S.min > 600 && this.open()) { S.spawnAcc += this.spawnRate() * dt / 60; while (S.spawnAcc > 1) { S.spawnAcc -= .6 + Math.random() * .8; this.spawn(); } }
    if (S.king === 1 && before < 1140 && S.min >= 1140) { for (const k of ['chevalier', 'noble', 'chevalier', 'noble']) this.spawn(k); this.spawn('roi'); this.emit('king'); }
    const lesson = S.tuto >= 0; // pas d’imprévus pendant le tutoriel
    if (S.hostAt.length && !lesson && this.open()) this.tickHosts(); if ((before / 60 | 0) !== (S.min / 60 | 0)) this.hourly();
    if (S.eventAt.length && S.min >= S.eventAt[0]) { S.eventAt.shift(); if (!lesson && this.open()) this.fireEvent(); }
    if (S.min >= CLOSE_H * 60) this.endDay();
  },
  hourly() {
    this.autoBuy(); this.checkGoals(); this.checkDeeds(); this.rescue();
    if (typeof NEWS !== 'undefined') { const l = NEWS.filter(n => { try { return !n.cond || n.cond(this.S); } catch (e) { return false; } }); if (l.length) this.S.news = pick(l).t; }
  },
  goalValue(g) { return Math.min(g[2], g[1](this.S)); },
  checkGoals() {
    const S = this.S, ch = CHAPTERS[S.chapter]; if (!ch || S.lecon || S.king === 1 || S.king === 3) return;
    if (!ch.goals.every(g => g[1](S) >= g[2])) return;
    if (S.chapter === CHAPTERS.length - 1) { S.legend = true; S.chapter++; this.earn(ch.coins, 'divers'); S.queue.push({ type: 'legend' }); this.checkDeeds(); this.emit('win'); return; }
    if (S.chapter === KING_CH) { S.king = 1; S.kingDay = S.day; S.queue.push({ type: 'kingcoming' }); if (S.min >= 1140) S.king = 3; return; }
    this.earn(ch.coins, 'divers'); this.addRenown(8, true); S.fav[ch.fav] = clamp(S.fav[ch.fav] + 10, 0, 100); S.chapter++; if (S.chapter === 1) S.bieres0 = S.known.length; this.gainSavoir(2); S.queue.push({ type: 'chapter', n: S.chapter, coins: ch.coins, fav: ch.fav }); if (S.chapter === VOIE_CH && !S.voie) S.queue.push({ type: 'voie' }); if (S.chapter === 1 && !S.candidates.some(p => p.role === 'cuisinier')) S.candidates.push(this.mkStaff('cuisinier', 1));
    if (S.chapter === FEATURES.contrats) { while (S.contest.day <= S.day) S.contest.day += 7; this.rollOffers(true); } this.emit('chapter');
  },
  taxDue() { const S = this.S; let t = S.week * .11 + S.rooms.reduce((a, r) => a + 7 * r.level, 0);t *= LEVELS[S.diff].tax; if (this.friend('vermeille')) t *= .85; if (this.perk('couronne')) t *= .75; for (const r of this.ofType('bureau')) t *= 1 - .1 * r.level; if (typeof Rencontres !== 'undefined') t *= 1 - Rencontres.remise() / 100; return Math.round(Math.max(10, t)); },
  upkeep() { const n = this.S.rooms.reduce((a, r) => a + r.level, 0); return 2 * n + Math.round(n * n / 12); }, // une grande maison coûte cher à tenir
  wages() { return this.S.staff.reduce((a, p) => a + p.wage, 0); },
  endDay() {
    const S = this.S, notes = [];
    for (const b of [...S.brawls]) this.endBrawl(b, true);
    for (const p of S.patrons) if (p.st === 'toBed') p.st = 'bed'; else if (p.st !== 'bed') { if (p.st !== 'leave') this.leave(p); p.gone = true; }
    S.patrons = S.patrons.filter(p => !p.gone); S.kitchenQ = []; S.ready = []; for (const p of S.staff) { this.release(p); p.wx = undefined; if (p.f % 1) p.f = 0; }
    if (S.king === 3 || S.king === 1) S.king = S.won ? 2 : 1;
    const w = this.wages(), paid = S.coins >= w; this.pay(w, 'salaires'); this.pay(this.upkeep(), 'entretien');
    if (S.day % SEASON_DAYS === 0) { const t = this.taxDue(); this.pay(t, 'taxe'); S.week = 0; notes.push(`Le bailli a prélevé ${t} deniers de taxe.`); }
    if (S.loan && S.day >= S.loanDue) { this.pay(S.loan, 'pret'); notes.push(`L’usurier a repris ses ${S.loan} deniers.`); S.loan = 0; }
    const dorms = this.ofType('dortoir'), dl = dorms.length ? dorms.reduce((a, r) => a + r.level, 0) / dorms.length : 0, jov = S.staff.filter(p => p.trait === 'jovial' && p.role !== 'tavernier').length;
    for (const p of this.crew()) {
      let d = -4; if (p.trait === 'robuste') d = -2; if (p.trait === 'grognon') d = -6; d += dl * 1.8 + jov * 1.2 + (this.perk('eglise') ? 2 : 0) + (this.relic('calice') ? 1 : 0) + (this.knows('corps') ? 1 : 0) + Math.min(3, this.lv('chapelle')) - (paid ? 0 : 25); p.moral = clamp(p.moral + d, 0, 100);
      if (p.moral < 12 && Math.random() < .5) { S.staff = S.staff.filter(o => o !== p); notes.push(`${p.name} a rendu son tablier.`); this.stations(); }
    }
    if (!paid) notes.push('Les salaires n’étaient pas couverts : l’équipe gronde.');
    for (const b of S.barrels) { b.age++; if (b.age <= (this.knows('chene') ? 7 : 5) && !b.flop) b.q = Math.min(100, b.q + (this.knows('chene') ? 3 : 2) + this.lv('chai')); }
    S.dirt = S.dirt.slice(0, S.dirt.length >> 1); S.dirt.forEach(d => d.by = 0);
    for (const f in S.fav) if (S.fav[f] > 50) S.fav[f] -= .5;
    for (const c of S.contracts.filter(c => c.due <= S.day)) { const d = this.penalty(c); S.fav[c.fac] = clamp(S.fav[c.fac] - 15, 0, 100); this.addRenown(-d.renown); if (d.coins) this.pay(d.coins, 'dédits'); S.boude = S.boude || {}; S.boude[c.fac] = S.day + 10; notes.push(`Contrat manqué : ${c.client} réclame ${d.coins} deniers de dédit (−${d.renown} de renommée) et ne signera plus avec vous avant le jour ${S.day + 10}.`); }
    S.contracts = S.contracts.filter(c => c.due > S.day);
    S.debtDays = S.coins < 0 ? S.debtDays + 1 : 0; if (S.coins < 0) notes.push(`Vous êtes endetté ! Saisie dans ${Math.max(0, 4 - S.debtDays)} jour(s).`);
    this.contestEnd(); if (Works.has('statue')) this.addRenown(3); if (S.troupe && S.troupe.day === S.day && TROUPES[S.troupe.k].fame) this.addRenown(TROUPES[S.troupe.k].fame); let inc = 0, exp = 0; for (const k in S.ledger) S.ledger[k] > 0 ? inc += S.ledger[k] : exp -= S.ledger[k];
    const rep = { type: 'day', day: S.day, ledger: S.ledger, inc, exp, served: S.today.served, lost: S.today.lost, dry: S.today.dry || 0, slow: S.today.slow || 0, full: S.today.full || 0, perdus: S.today.perdus || {}, why: Object.fromEntries(Object.entries(S.today.why || {}).map(([k, v]) => [k, S.today.served ? v / S.today.served : 0])), sat:S.today.served ? Math.round(S.today.sat / S.today.served) : 0, renown: S.renown, notes };
    S.history.push({ day: S.day, inc, exp, served: rep.served, renown: Math.round(S.renown), coins: Math.round(S.coins) }); if (S.history.length > 60) S.history.shift();
    if (rep.served >= 30) S.bestSat = Math.max(S.bestSat, rep.sat); S.fete = null; this.checkDeeds(); S.queue.push(rep);
    if (S.debtDays >= 4) { S.over = true; S.queue.push({ type: 'lose' }); return; }
    // Nouveau jour
    S.day++; S.min = OPEN_H * 60; S.ledger = {}; S.today = { served: 0, lost: 0, sat: 0 }; S.crowd = 1; S.spawnAcc = 0; S.season = ((S.day - 1) / SEASON_DAYS | 0) % 4;
    const x = Math.random(), W = [[.55, .85, .9, 1], [.75, .85, .88, 1], [.4, .75, .85, 1], [.4, .5, .5, .6]][S.season];
    S.weather = x < W[0] ? 'clair' : x < W[1] ? 'pluie' : x < W[2] ? 'orage' : x < W[3] ? 'brume' : 'neige';
    S.priceMods = S.priceMods.filter(m => --m.days > 0);
    for (const r of this.ofType('jardin')) { const cap = this.itemCap(); for (const k of ['gruit', 'houblon', 'legumes']) if (this.itemCount() < cap) S.items[k] += Math.min(1 + r.level, cap - this.itemCount()); }
    this.rollPrices(); this.rollCandidates(); this.rollOffers(); this.planEvents(); this.morningPlus(); this.mods('nouveauJour'); this.autoBuy(); this.checkGoals(); this.emit('newday');
  },

  /* ---------- contrats ---------- */
  // Contrats : rares, tardifs, exigeants. Payés moins qu'au comptoir, mais d'un coup et avec du renom ; manqués, ils coûtent cher.
  contractMax() { return this.ch() >= 5 || this.ofType('bureau').length ? 2 : 1; },
  penalty(c) { return { coins: c.dedit || 0, renown: 8 + 2 * c.n }; },
  rollOffers(force) {
    const S = this.S; if (!this.feature('contrats')) { S.offers = []; return; }
    S.offers = S.offers.filter(o => o.exp > S.day); const ch = Math.min(6, this.ch());
    if (S.offers.length >= this.contractMax() || !force && Math.random() > .5) return;
    const libres = Object.keys(FACTIONS).filter(f => !((S.boude || {})[f] > S.day)); if (!libres.length) return;
    const fac = pick(libres), pool = S.known.filter(k => k !== 'royale').sort((a, b) => STYLES[a].price - STYLES[b].price), style = pick(pool.slice(-4)); if (!style) return;
    const n = 3 + (Math.random() * 3 | 0) + (ch >= 5 ? 1 : 0), q = Math.round((60 + Math.random() * 8 + Math.min(10, (ch - 3) * 5)) / 5) * 5;
    const reward = Math.round(n * PINTS * STYLES[style].price * (.5 + q / 400) / 5) * 5;
    const client = pick({ village: ['Le bourgmestre Ventrapinte', 'La noce Tanneur-Boucher', 'Le meunier Alain Térieur', 'La confrérie de la Panse'], guilde: ['La Guilde des drapiers', 'Maître Otto Bénéfice, négociant', 'Dame Edmée Lapièce', 'Le maître des foires, Ray Mouleur'], eglise: ['L’abbé Chamel', 'Sœur Marie-Houblon', 'Le cellérier Jean Bon', 'Les sœurs de l’hospice'], couronne: ['Le bailli Kelkun d’Important', 'Le capitaine Yvon Arrêter', 'L’intendant Guy Chet', 'La dame de Brocéval'] }[fac]);
    S.offers.push({ id: S.id++, fac, client, style, n, q, reward, dedit: Math.round(reward * .6 / 5) * 5, days: 2 + Math.ceil(n / 2), exp: S.day + 2 + (Math.random() * 2 | 0) });
  },
  accept(id) { const S = this.S, o = S.offers.find(c => c.id === id); if (!o) return ''; if (S.contracts.length >= this.contractMax()) return this.contractMax() > 1 ? 'Deux contrats à la fois au plus' : 'Un contrat à la fois : un cabinet de tavernier en permet deux'; S.offers = S.offers.filter(c => c !== o); o.due = S.day + o.days; S.contracts.push(o); return ''; },
  dealMult() { return (this.perk('guilde') ? 1.2 : 1) * (this.knows('parleur') ? 1.15 : 1); },
  matching(c) { return this.S.barrels.filter(b => b.style === c.style && b.q >= c.q && b.pints >= PINTS && !b.flop).sort((a, b) => a.q - b.q); },
  deliver(id) {
    const S = this.S, c = S.contracts.find(o => o.id === id); if (!c) return ''; const m = this.matching(c); if (m.length < c.n) return 'Pas assez de tonneaux pleins de cette qualité';
    const go = m.slice(0, c.n); S.barrels = S.barrels.filter(b => !go.includes(b)); S.contracts = S.contracts.filter(o => o !== c);
    const r = Math.round(c.reward * this.dealMult()); this.earn(r, 'contrats'); S.fav[c.fac] = clamp(S.fav[c.fac] + 6 + c.n * 2, 0, 100); this.addRenown(3 + c.n); S.stats.contracts++; this.emit('contract', { n: r }); this.checkGoals(); return '';
  },
  borrow() { const S = this.S; if (S.loan) return 'Remboursez d’abord'; S.loan = 390; S.loanDue = S.day + 7; this.earn(300, 'pret'); return ''; },
  repay() { const S = this.S; if (S.coins < S.loan) return 'Pas assez de deniers'; this.pay(S.loan, 'pret'); S.loan = 0; return ''; },
  buyDecor(k) { const S = this.S, d = DECOR[k]; if (S.decor.includes(k)) return ''; if (this.lock(d)) return this.lock(d); if (S.coins < d.cost) return 'Pas assez de deniers'; this.pay(d.cost, 'travaux'); S.decor.push(k); this.emit('upgrade'); return ''; },

  /* ---------- événements ---------- */
  planEvents() { const S = this.S; S.eventAt = S.day === 1 ? [] : [620 + Math.random() * 260 | 0].concat(Math.random() < .35 ? [960 + Math.random() * 260 | 0] : []); },
  fireEvent() {
    const S = this.S; if (typeof GAME_EVENTS === 'undefined') return;
    const l = GAME_EVENTS.filter(e => { if (S.seen.includes(e.id) && e.once || S.seen.slice(-14).includes(e.id)) return false; try { return !e.cond || e.cond(S); } catch (x) { return false; } });
    if (!l.length) return; let t = 0; const w = l.map(e => t += e.w || 1), x = Math.random() * t, e = l[w.findIndex(v => v > x)]; S.seen.push(e.id); S.queue.push({ type: 'event', id: e.id }); this.emit('event');
  },
  choiceOk(c) { const S = this.S; return !(c.needCoins && S.coins < c.needCoins) && !(c.needItem && !this.has(c.needItem)) && !(c.needRole && !S.staff.some(p => p.role === c.needRole)); },
  choose(c) { let x = Math.random(), o = c.out[c.out.length - 1]; for (const k of c.out) { if (x < k.p) { o = k; break; } x -= k.p; } return { text: o.text, got: this.apply(o.fx || {}) }; },
  apply(fx) {
    // Renvoie la liste lisible de ce qui a réellement changé
    const S = this.S, got = [], sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
    if (fx.coins) { const n = Math.round(fx.coins); if (n > 0) this.earn(n, 'divers'); else this.pay(-n, 'divers'); got.push(['coin', sg(n)]); }
    if (fx.renown) { this.addRenown(fx.renown); got.push(['renown', sg(fx.renown)]); }
    if (fx.moral) { for (const p of this.crew()) p.moral = clamp(p.moral + fx.moral, 0, 100); got.push(['moral', sg(fx.moral)]); }
    for (const k in fx.fav || {}) { S.fav[k] = clamp(S.fav[k] + fx.fav[k], 0, 100); got.push([k, sg(fx.fav[k])]); }
    for (const k in fx.items || {}) { const b = S.items[k], room = Math.max(0, this.itemCap() - this.itemCount()); S.items[k] = Math.max(0, b + Math.min(fx.items[k], room)); if (S.items[k] !== b) got.push([k, sg(S.items[k] - b)]); }
    for (const b of fx.barrels || []) { const n = this.addBarrels(b.style, b.q, b.n || 1); if (n) got.push(['barrel', sg(n)]); }
    if (fx.loseBarrels) { const n = Math.min(fx.loseBarrels, S.barrels.length); for (let i = 0; i < n; i++) S.barrels.splice(Math.random() * S.barrels.length | 0, 1); if (n) got.push(['barrel', sg(-n)]); }
    if (fx.dirt > 0 && this.ofType('salle').length) { const h = this.ofType('salle'); for (let i = 0; i < fx.dirt; i++) { const r = pick(h); S.dirt.push({ id: S.id++, x: r.c * CELL_W + 20 + Math.random() * 280, f: r.f, seed: Math.random() * 1000 | 0, by: 0 }); } got.push(['broom', sg(fx.dirt)]); }
    if (fx.dirt < 0) { S.dirt.splice(0, -fx.dirt); for (const p of S.staff) if (p.job && p.job.k === 'dirt') this.release(p); }
    if (fx.crowd) { S.crowd *= fx.crowd; got.push(['people', fx.crowd > 1 ? 'Affluence' : 'Peu de monde']); }
    if (fx.brawl) { const p = S.patrons.find(c => c.seat && ['wait', 'consume'].includes(c.st)); if (p) this.brawl(p); }
    if (fx.discover && !S.known.includes(fx.discover)) { this.discover(fx.discover, STYLES[fx.discover].ref); got.push(['book', STYLES[fx.discover].name]); }
    if (fx.hint) { const l = Object.keys(STYLES).filter(k => !STYLES[k].cadeau && !S.known.includes(k) && !S.hints.includes(k) && this.styleOpen(k)); if (l.length) { S.hints.push(l[0]); got.push(['book', 'Indice : ' + STYLES[l[0]].name]); } }
    for (const k in fx.price || {}) { S.priceMods.push({ k, mult: fx.price[k], days: 3 }); got.push([k, fx.price[k] > 1 ? 'plus cher' : 'moins cher']); }
    if (fx.xp) for (const p of this.crew()) this.addXp(p, fx.xp);
    return got;
  }
};
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function pick(a) { return a[Math.random() * a.length | 0]; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
