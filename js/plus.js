// Savoirs, habitués, expéditions et dés : données, règles et panneaux. Étend Sim, UI et ACT.
const SAVOIRS = {
  brassage: { name: 'Brassage', nodes: [
    ['levain', 'Levain de famille', 'Brassins 15 % plus rapides', 1, 'clock'], ['touraille', 'Malt touraillé', '+4 qualité à chaque brassin', 2, 'orge'],
    ['pleine', 'Cuve bien pleine', 'Un tonneau de plus par brassin', 3, 'barrel'], ['chene', 'Fûts de chêne', 'La bière vieillit plus vite et deux nuits de plus', 4, 'cave'], ['abbaye', 'Secret de l’abbaye', '+6 qualité à chaque brassin', 5, 'star']] },
  service: { name: 'Service', nodes: [
    ['cadence', 'Pas cadencés', 'L’équipe marche 12 % plus vite', 1, 'people'], ['bancs', 'Bancs rembourrés', 'Clients 20 % plus patients', 2, 'salle'],
    ['sourire', 'Sourire en coin', 'Pourboires deux fois plus fréquents', 3, 'coin'], ['propre', 'Maison propre', '40 % de saletés en moins', 4, 'broom'], ['corps', 'Esprit de corps', 'Équipe 12 % plus efficace, moral plus solide', 5, 'moral']] },
  renom: { name: 'Renom', nodes: [
    ['oreille', 'Bouche à oreille', '8 % de clients en plus', 1, 'host'], ['marchandage', 'Marchandage', 'Denrées 10 % moins chères', 2, 'cart'],
    ['parleur', 'Beau parleur', 'Contrats payés 15 % de plus', 3, 'scroll'], ['gazette', 'Gazette du bourg', '10 % de renommée en plus', 4, 'renown'], ['grands', 'Table des grands', 'Nobles et chevaliers bien plus nombreux', 5, 'crown']] }
};
// Habitués : base = comportement (clé de PATRONS), look = apparence
const HOSTS = {
  berthe: { name: 'Berthe Tapedur', job: 'Forgeronne', look: 'forgeronne', base: 'bucheron', renown: 0, likes: ['brune', 'cervoise'], perk: 'Améliorer une salle coûte 10 % de moins',
    intro: 'Elle ferre les chevaux du bourg et ne parle qu’au troisième coup de marteau.',
    s: ['« Ta porte grince. » Elle ressort, revient avec un marteau, et la porte ne grince plus. Elle pose aussi une bourse sur le comptoir : le reste d’un vieux pari.', '« Le secret du fer, c’est d’attendre. La bière aussi, non ? » Vous avez noté la phrase dans le registre.', 'Elle grave son nom sous sa table, à l’envers, là où seuls les gens tombés par terre le liront. « Pour tes travaux, viens me voir d’abord. »'] },
  merlot: { name: 'Papy Radotte', job: 'Conteur', look: 'conteur', base: 'pelerin', renown: 15, likes: ['petite', 'blanche'], perk: 'Ses histoires rendent tous les clients un peu plus contents',
    intro: 'Il prétend avoir connu trois rois. Le compte change selon les soirs.',
    s: ['Il paie son ardoise en racontant comment il a payé son ardoise ailleurs. La salle rit, les pièces tombent.', '« Un bon conte, c’est un mensonge qui a trouvé un toit. » Il vous apprend à écouter la salle avant de parler.', 'Il a accroché son bâton près de l’âtre. On ne raccroche pas son bâton chez n’importe qui.'] },
  sylve: { name: 'Diane Gibier', job: 'Chasseresse', look: 'chasseresse', base: 'soldat', renown: 50, likes: ['rouge', 'amere'], perk: 'Elle dépose chaque matin de la viande et des baies',
    intro: 'Elle s’assied toujours face à la porte et sait qui entre avant qu’il entre.',
    s: ['Elle pose un lièvre sur le comptoir. « Il courait moins vite que ma soif. » Le reste, elle le paie comptant.', 'Elle vous montre quelles herbes poussent sous quelles pierres. Votre nez ne sera plus jamais le même.', '« La forêt donne trop à une seule personne. » Il y aura désormais un panier devant votre porte, chaque matin.'] },
  gobie: { name: 'Capitaine Barbotte', job: 'Passeur', look: 'passeur', base: 'marchand', renown: 90, likes: ['noire', 'blonde'], perk: 'Vos expéditions sont mieux guidées : +15 % de réussite',
    intro: 'Son bac traverse la rivière. Sa moustache la traverse avant lui.',
    s: ['Il a repêché une cassette sans propriétaire. Après une longue enquête d’une minute, il la partage avec vous.', 'Il étale une carte tachée de bière. « Les taches, ce sont les bons endroits. » Vous prenez des notes.', '« Envoie tes aventuriers par mon bac. Je leur dirai où ne pas mettre les pieds. »'] },
  cornue: { name: 'Maître Alain Bic', job: 'Alchimiste', look: 'alchimiste', base: 'moine', renown: 140, likes: ['triple', 'hydromel'], perk: 'Vos essais de brassage ne consomment plus rien',
    intro: 'Il cherche l’or. En attendant, il a trouvé trois façons de perdre ses sourcils.',
    s: ['Il a raté l’or mais réussi un très beau laiton, qu’un marchand distrait vous a échangé contre de vraies pièces.', '« La levure est vivante. Moi, à midi, moins sûr. » Il vous dessine un schéma étonnamment utile.', 'Il installe trois fioles derrière votre cuve. « Goûte avec ceci. Plus besoin de gâcher du grain. »'] },
  ortie: { name: 'Mère Lafiole', job: 'Sorcière', look: 'sorciere', base: 'sorciere', renown: 180, likes: ['mai', 'cidree'], perk: 'Les arômes coûtent 40 % de moins au marché',
    intro: 'Son corbeau commande avant elle. Il a de meilleurs goûts.',
    s: ['Le corbeau laisse tomber une pièce, puis dix. Mère Lafiole jure qu’il les a gagnées honnêtement.', '« Une potion, c’est une soupe avec de l’ambition. » Vous repartez avec trois pages de notes et une verrue qui n’est pas à vous.', 'Elle murmure deux mots aux herbes du marché. Depuis, les marchands vous les cèdent presque avec soulagement.'] },
  grondin: { name: 'Roch Caillasse', job: 'Mineur nain', look: 'nain', base: 'nain', renown: 110, likes: ['fumee', 'noire'], perk: 'Bâtir une salle coûte 10 % de moins',
    intro: 'Il juge les maisons à leurs caves et les gens à leur mousse.',
    s: ['Il tape trois fois sur votre mur, écoute, hoche la barbe. « Solide. » Venant de lui, cela vaut bien la bourse qu’il laisse.', 'Il vous explique la pierre pendant quatre heures. La quatrième était passionnante.', '« La prochaine fois que tu creuses, appelle mes cousins. Ils travaillent pour la bière. »'] },
  vermeille: { name: 'Dame Inès Cognito', job: 'Mystérieuse', look: 'dame', base: 'noble', renown: 220, likes: ['ambree', 'royale'], perk: 'Un mot au bailli : taxe réduite de 15 %',
    intro: 'Masquée, élégante, et toujours assise sous la seule fenêtre qui donne sur le château.',
    s: ['Elle laisse un gant sur la table. Dans le gant, des pièces. Le gant était la partie précieuse, dit-elle.', '« On juge un royaume à ses tavernes. » Elle vous confie comment la cour choisit les siennes.', 'Elle ôte son masque un instant. Vous reconnaissez le profil des monnaies. « Vous n’avez rien vu. Et le bailli non plus. »'] }
};
const HEARTS = [3, 7, 12];
const RELICS = {
  corne: ['Corne du chasseur', 'Bière mieux appréciée'], griffe: ['Griffe de dragon', 'Bagarres deux fois plus rares'], lanterne: ['Lanterne follette', '10 % de clients en plus le soir'], calice: ['Calice d’étain béni', 'Moral de l’équipe +1 par nuit'],
  epee: ['Épée dans la pierre', 'Les voleurs hésitent : deux fois plus rares'], tapis: ['Tapis d’Orient', 'Clients plus contents'], oeuf: ['Œuf d’or', '15 deniers chaque matin'], couronne: ['Couronne antique', '10 % de renommée en plus']
};
const QUESTS = {
  bois: { name: 'Le bois des murmures', danger: 2, days: 1, renown: 25, coins: 70, relics: ['corne'], desc: 'Les arbres y parlent, surtout pour se plaindre.', ok: 'Les arbres murmuraient surtout des potins. Vos aventuriers les ont échangés contre quelques pièces au village.', ko: 'Perdus trois fois autour du même chêne, ils sont rentrés en suivant un écureuil.' },
  mine: { name: 'La mine abandonnée', danger: 3, days: 1, renown: 70, coins: 130, relics: ['lanterne'], desc: 'Abandonnée par tous, sauf par ce qui y vit.', ok: 'Au fond, une lueur, puis un filon oublié. Ils remontent noirs de suie et riches.', ko: 'Un éboulement leur a barré la route. Ils rapportent un caillou, joli mais caillou.' },
  ruine: { name: 'Le vieux temple', danger: 5, days: 2, renown: 130, coins: 200, relics: ['calice', 'epee'], desc: 'Personne ne sait quel dieu l’habitait, lui non plus.', ok: 'Énigmes, dalles piégées et une statue vexée. Ils ont fini par s’entendre avec la statue.', ko: 'La troisième énigme portait sur les chèvres. Aucun ne savait rien des chèvres.' },
  tour: { name: 'La tour de l’astrologue', danger: 6, days: 2, renown: 190, coins: 260, relics: ['tapis'], desc: 'Il avait prédit votre visite. Il a donc changé la serrure.', ok: 'L’astrologue avait prédit leur victoire et préparé le thé. Et le trésor.', ko: 'Il y a quatre cents marches. Ils en ont monté trois cents.' },
  mer: { name: 'L’île aux goélands', danger: 7, days: 3, renown: 260, coins: 360, relics: ['oeuf'], desc: 'Un trésor, une plage et mille oiseaux très territoriaux.', ok: 'Les goélands ont négocié ferme. L’île valait le voyage.', ko: 'Le mal de mer a gagné avant les goélands.' },
  dragon: { name: 'L’antre du dragon', danger: 9, days: 3, renown: 340, coins: 560, relics: ['griffe', 'couronne'], desc: 'Il dort. En théorie.', ok: 'Le dragon ronflait. Ils ont pris ce qui dépassait, sur la pointe des pieds.', ko: 'Il ne dormait pas. Ils ont couru si vite que leurs bottes sont arrivées après eux.' }
};

/* ================= règles ================= */
Object.assign(Sim, {
  knows(k) { return this.S.savoirs.includes(k); },
  relic(k) { return this.S.relics.includes(k); },
  friend(k) { const h = this.S.hosts[k]; return !!h && h.pts >= HEARTS[2]; },
  gainSavoir(n) { this.S.savoir += n; this.emit('savoir', { n }); },
  learn(k) {
    const S = this.S; for (const b of Object.values(SAVOIRS)) { const i = b.nodes.findIndex(n => n[0] === k); if (i < 0) continue; const n = b.nodes[i]; if (this.knows(k)) return ''; if (i && !this.knows(b.nodes[i - 1][0])) return 'Apprenez d’abord le savoir précédent'; if (S.savoir < n[3]) return 'Pas assez de points de savoir'; S.savoir -= n[3]; S.savoirs.push(k); this.emit('learn', { name: n[1] }); }
    return '';
  },
  canLearn() { return Object.values(SAVOIRS).some(b => { const n = b.nodes.find(n => !this.knows(n[0])); return n && n[3] <= this.S.savoir; }); },
  batch(r) { return r.level + 1 + (this.knows('pleine') ? 1 : 0) + (this.voie('brasserie') ? 1 : 0); },
  patience() { return LEVELS[this.S.diff].pat * (this.knows('bancs') ? 1.2 : 1); },

  /* habitués */
  planHosts() {
    const S = this.S, l = this.ch() >= 1 ? Object.keys(HOSTS).filter(k => S.renown >= HOSTS[k].renown) : []; S.hostAt = [];
    const n = l.length > 3 ? 2 : 1; l.sort((a, b) => ((S.hosts[a] || {}).day || 0) - ((S.hosts[b] || {}).day || 0) + Math.random() - .5);
    for (const k of l.slice(0, n)) S.hostAt.push({ k, min: 800 + Math.random() * 380 | 0 });
  },
  tickHosts() { const S = this.S; for (const h of [...S.hostAt]) if (S.min >= h.min) { if (!this.freeSeat()) { h.min += 20; if (h.min > 1320) S.hostAt.splice(S.hostAt.indexOf(h), 1); continue; } S.hostAt.splice(S.hostAt.indexOf(h), 1); this.spawnHost(h.k); } },
  spawnHost(k) {
    const S = this.S, d = HOSTS[k], p = this.spawn(d.base); p.host = k; p.look = d.look; p.seed = 11; p.want = 2 + (Math.random() * 2 | 0); p.sat = Math.max(p.sat, 62); const first = !S.hosts[k]; if (first) S.hosts[k] = { pts: 0, day: S.day, seen: 0 }; S.hosts[k].day = S.day; this.emit('host', { k, first });
  },
  present(k) { return this.S.patrons.find(p => p.host === k && p.st !== 'leave'); },
  bond(k, n) {
    const S = this.S, h = S.hosts[k]; if (!h) return; const lv = p => HEARTS.filter(x => p >= x).length, a = lv(h.pts); h.pts = Math.min(HEARTS[2], h.pts + n);
    for (let i = a; i < lv(h.pts); i++) { if (i === 0) this.earn(60 + Math.round(S.renown * .4), 'divers'); if (i === 1) this.gainSavoir(1); S.queue.push({ type: 'host', k, i, coins: i ? 0 : 60 + Math.round(S.renown * .4) }); this.emit('bond', { k }); }
  },
  treat(k) {
    const S = this.S, h = S.hosts[k]; if (!this.present(k)) return 'Cette personne n’est pas là en ce moment'; if (h.treat === S.day) return 'Une tournée par visite suffit'; const st = this.aleStock(), b = HOSTS[k].likes.find(x => st[x] && S.tap[x]) || Object.keys(st).find(x => S.tap[x]); if (!b) return 'Aucune bière de la carte en cave';
    const o = this.bulkPick(b); if (--o.pints <= 0) S.barrels.splice(S.barrels.indexOf(o), 1); h.treat = S.day; const p = this.present(k); p.sat = clamp(p.sat + 12, 0, 100); p.mood = 'heart'; p.moodT = 14; this.bond(k, HOSTS[k].likes.includes(b) ? 2 : 1); return '';
  },

  /* expéditions */
  rollBand() {
    const S = this.S, up = Math.min(2, S.renown / 170); S.band = []; for (let i = 0; i < 4; i++) { const f = 1 + Math.min(3, Math.floor(Math.random() * (1.9 + up))), seed = Math.random() * 1e6 | 0; S.band.push({ id: S.id++, seed, force: f, fee: 12 + f * 16 + (Math.random() * 8 | 0), name: this.mkName('aventurier', seed) }); }
  },
  questOdds(q, ids, food, keg) { const f = this.S.band.filter(a => ids.includes(a.id)).reduce((a, p) => a + p.force, 0); if (!f) return 0; return clamp(.5 + .11 * (f + (food ? 1.5 : 0) + (keg ? 1.5 : 0) - QUESTS[q].danger) + (this.friend('gobie') ? .15 : 0) + Math.min(.12, .04 * this.lv('ecurie')), .05, .95); },
  kegPick() { return this.S.barrels.filter(b => this.S.tap[b.style]).sort((a, b) => a.q - b.q || a.pints - b.pints)[0]; },
  questCost(ids, food) { return this.S.band.filter(a => ids.includes(a.id)).reduce((a, p) => a + p.fee, 0) + (food ? 20 : 0); },
  sendQuest(q, ids, food, keg) {
    const S = this.S, d = QUESTS[q]; if (S.exp) return 'Une expédition est déjà en route'; if (!this.feature('expeditions')) return 'Les expéditions s’ouvrent au chapitre 3'; if (S.renown < d.renown) return 'Renommée insuffisante'; if (!ids.length) return 'Choisissez au moins un aventurier'; const c = this.questCost(ids, food); if (S.coins < c) return 'Pas assez de deniers'; let b; if (keg) { b = this.kegPick(); if (!b) return 'Aucune bière de la carte en cave'; }
    S.exp = { q, back: S.day + d.days, odds: this.questOdds(q, ids, food, keg), team: S.band.filter(a => ids.includes(a.id)) }; this.pay(c, 'expéditions'); if (b) S.barrels.splice(S.barrels.indexOf(b), 1); S.band = S.band.filter(a => !ids.includes(a.id)); this.emit('quest'); return '';
  },
  questHome() {
    const S = this.S, e = S.exp; if (!e || S.day < e.back) return; S.exp = null; const d = QUESTS[e.q], ok = Math.random() < e.odds, r = { type: 'quest', q: e.q, ok, coins: Math.round(d.coins * (ok ? .85 + Math.random() * .4 : .25)), team: e.team };
    this.earn(r.coins, 'expéditions'); if (ok) { S.stats.quests++; const k = d.relics.find(x => !this.relic(x)); if (k) { S.relics.push(k); r.relic = k; this.gainSavoir(1); r.savoir = 1; } r.renown = 2 + (d.danger >> 1); this.addRenown(r.renown); } S.queue.push(r);
  },

  /* salles nouvelles, fêtes de saison, concours */
  lv(t) { let n = 0; for (const r of this.S.rooms) if (r.type === t) n += r.level; return n; },
  feastDay(d) { return (d - 1) % SEASON_DAYS === 3; },
  seasonFeast() { const S = this.S; if (S.fete || !this.feastDay(S.day) || S.renown < 15) return; S.fete = Object.keys(FETES).find(k => FETES[k].season === S.season); S.stats.feasts++; if (S.fete === 'noel') for (const p of this.crew()) p.moral = clamp(p.moral + 12, 0, 100); S.queue.push({ type: 'feast', k: S.fete }); },
  enterContest(k) { const S = this.S; if (S.entry) return 'Un tonneau est déjà inscrit'; const b = this.S.barrels.filter(b => b.style === k && b.pints >= PINTS && !b.flop).sort((a, b) => b.q - a.q)[0]; if (!b) return 'Il faut un tonneau plein de cette bière'; S.barrels.splice(S.barrels.indexOf(b), 1); S.entry = { style: k, q: b.q }; return ''; },
  contestScore(k, q) { return q * .55 + Math.min(24, STYLES[k].price * 1.4) + this.profile(STYLES[k].ref)[this.S.contest.axis] * 1.8; },
  contestEnd() {
    const S = this.S, c = S.contest; if (S.day < c.day) return; const e = S.entry; if (e) {
      const l = [{ n: (S.blason && S.blason.nom) || S.name, me: 1, p: this.contestScore(e.style, e.q) + Math.random() * 5 }, { n: 'Le Cygne d’Argent', p: 60 + Math.min(26, c.n * 3) + Math.random() * 9 }, { n: 'L’Âne qui Trinque', p: 46 + Math.min(14, c.n * 2) + Math.random() * 14 }, { n: 'Le Tonneau Percé', p: 38 + Math.random() * 22 }].sort((a, b) => b.p - a.p), rk = l.findIndex(x => x.me), r = { type: 'contest', style: e.style, l: l.map(x => [x.n, Math.round(x.p), x.me ? 1 : 0]), rk };
      if (rk < 2) { r.coins = Math.round((rk ? 90 : 260) + S.renown * (rk ? .15 : .5)); r.renown = rk ? 6 : 22; this.earn(r.coins, 'concours'); this.addRenown(r.renown); if (!rk) { S.stats.cups++; this.gainSavoir(1); } } S.queue.push(r); S.entry = null; c.n++;
    } while (c.day <= S.day) c.day += 7; c.axis = (c.axis + 1 + (Math.random() * 4 | 0)) % 5;
  },

  /* matin et compléments */
  morningPlus() {
    const S = this.S; this.questHome(); this.rollBand(); this.planHosts(); S.diced = 0; this.seasonFeast(); const rl = this.voie('auberge') ? this.lv('relais') : 0; if (rl) this.earn(Math.round(rl * (20 + S.renown * .04)), 'chambres'); const fl = this.lv('four'); if (fl) { this.earn(this.price('autre', 'pain', Math.round(fl * (12 + Math.min(18, S.renown * .03)))), 'pain'); S.items.ble += Math.min(2 * fl, Math.max(0, this.itemCap() - this.itemCount())); } const ch = this.lv('chapelle'); if (ch) S.fav.eglise = clamp(S.fav.eglise + Math.min(1.5, ch * .5), 0, 100); if (this.relic('oeuf')) this.earn(15, 'divers'); if (this.friend('sylve')) for (const k of ['viande', 'baies']) if (this.itemCount() < this.itemCap()) S.items[k] += Math.min(3, this.itemCap() - this.itemCount());
  },
  plusBase(S) { Object.assign(S, { savoir: 0, savoirs: [], hosts: {}, hostAt: [], relics: [], band: [], exp: null, diced: 0 }); S.stats.quests = S.stats.dice = S.stats.cups = S.stats.feasts = 0; S.legend = false; S.entry = null; S.contest = { axis: Math.random() * 5 | 0, day: 6, n: 0 }; },
  // Parties d'avant : on accorde les points de savoir déjà mérités
  plusLoad(o) { const S = this.S; if (o.savoirs === undefined) { S.savoir = Math.max(0, S.known.length - 2) + 2 * S.chapter + (S.deeds.length >> 1); S.hostAt = []; this.planHosts(); this.rollBand(); } if (!o.contest) while (S.contest.day < S.day) S.contest.day += 7; if (S.won && S.chapter === KING_CH) { S.chapter++; S.queue.push({ type: 'chapter', n: S.chapter }); } }
});

/* ================= dés (jeu à pousser sa chance) ================= */
const Dice = {
  GOAL: 1500, g: null,
  // Vaut-il des points ? Rend {pts, used} pour une sélection
  score(v) {
    const n = [0, 0, 0, 0, 0, 0, 0]; v.forEach(x => n[x]++); let pts = 0, used = 0; if (v.length === 6 && n.slice(1).every(x => x === 1)) return { pts: 1200, used: 6 };
    for (let i = 1; i < 7; i++) { if (n[i] >= 3) { pts += (i === 1 ? 1000 : i * 100) * 2 ** (n[i] - 3); used += n[i]; } else if (i === 1) { pts += 100 * n[i]; used += n[i]; } else if (i === 5) { pts += 50 * n[i]; used += n[i]; } } return { pts, used };
  },
  best(v) { const s = Dice.score(v); if (s.used === v.length && v.length === 6) return v.map((_, i) => i); return v.map((x, i) => i).filter(i => v[i] === 1 || v[i] === 5 || v.filter(x => x === v[i]).length >= 3); },
  roll(n) { return Array.from({ length: n }, () => 1 + (Math.random() * 6 | 0)); },
  foe() { const l = Object.keys(HOSTS).filter(k => Sim.S.hosts[k]); return l.length ? l[Sim.S.day % l.length] : null; },
  start(bet) {
    const S = Sim.S; if (S.diced >= 3) return UI.res('Trois parties par jour suffisent'); if (S.coins < bet) return UI.res('Pas assez de deniers'); S.diced++; Sim.pay(bet, 'jeux'); this.g = { bet, me: 0, him: 0, pot: 0, turn: 'me', v: [], sel: [], left: 6, foe: this.foe(), msg: 'À vous de lancer.', over: false }; UI.cur = null; Sound.setMood('des'); this.show();
  },
  selPts() { const g = this.g, v = g.sel.map(i => g.v[i]), s = this.score(v); return v.length && s.used === v.length ? s.pts : 0; },
  throwDice() {
    const g = this.g; if (!g || g.over || g.turn !== 'me' || g.busy) return; if (g.v.length) { const p = this.selPts(); if (!p) return; g.pot += p; g.left -= g.sel.length; if (!g.left) g.left = 6; } g.v = this.roll(g.left); g.sel = [];
    this.anime(() => {
      if (!this.best(g.v).length) { g.msg = g.pot ? `Aucun dé ne compte : ${g.pot} points envolés !` : 'Aucun dé ne compte.'; g.pot = 0; g.busy = true; this.show(); this.later(() => { g.busy = false; this.pass(); }, 1700); return; } g.msg = 'Choisissez les dés à garder.'; this.show();
    });
  },
  src(n) { const m = this.faces || (this.faces = {}); return m[n] || (m[n] = UI.ico(n ? 'des' + n : 'dice', 64).match(/src="([^"]*)"/)[1]); },
  // Les dés roulent sur place puis s'arrêtent l'un après l'autre ; seule leur image change
  anime(fin) {
    const g = this.g; g.busy = g.roule = true; g.msg = 'Les dés roulent…'; this.show(); Sound.play('diceroll');
    const t0 = performance.now(), els = [...document.querySelectorAll('#modal .de')];
    const pas = () => {
      if (this.g !== g) return; const t = performance.now() - t0; let encore = false;
      g.v.forEach((v, i) => { const b = els[i]; if (!b) return; const img = b.firstElementChild; if (t < 450 + i * 90) { encore = true; img.src = this.src(1 + (Math.random() * 6 | 0)); } else if (b.classList.contains('roule')) { img.src = this.src(v); b.classList.replace('roule', 'pose'); } });
      if (encore) setTimeout(pas, 75); else { g.busy = g.roule = false; fin(); }
    };
    pas();
  },
  pick(i) { const g = this.g; if (g.turn !== 'me' || g.busy || g.over) return; const k = g.v[i], same = g.v.map((x, j) => j).filter(j => g.v[j] === k); if (g.sel.includes(i)) g.sel = g.sel.filter(j => j !== i && !(same.length >= 3 && k !== 1 && k !== 5 && g.v[j] === k)); else g.sel.push(...(same.length >= 3 && k !== 1 && k !== 5 ? same : [i]).filter(j => !g.sel.includes(j))); Sound.play('dicehold'); this.show(); },
  all() { const g = this.g; if (g.turn !== 'me' || g.busy) return; g.sel = this.best(g.v); Sound.play('dicehold'); this.show(); },
  bank() { const g = this.g, p = this.selPts(); if (!p || g.turn !== 'me' || g.busy || g.over) return; g.me += g.pot + p; Sound.play('coin'); if (g.me >= this.GOAL) return this.end(true); this.pass(); },
  pass() { const g = this.g; g.v = []; g.sel = []; g.pot = 0; g.left = 6; g.turn = g.turn === 'me' ? 'him' : 'me'; g.msg = g.turn === 'me' ? 'À vous de lancer.' : 'L’adversaire souffle sur ses dés.'; this.show(); if (g.turn === 'him') this.later(() => this.ai(), 900); },
  ai() {
    const g = this.g; if (g.over) return; if (!g.left) g.left = 6; g.v = this.roll(g.left); g.sel = [];
    this.anime(() => {
      g.sel = this.best(g.v); if (!g.sel.length) { g.msg = 'Aucun dé ne compte. Vous respirez.'; g.pot = 0; this.show(); this.later(() => this.pass(), 1500); return; }
      g.pot += this.selPts(); g.left -= g.sel.length; const stop = g.him + g.pot >= this.GOAL || (g.left && (g.pot >= 350 || g.left <= 2 && g.pot >= 150)); g.msg = stop ? `Il garde ${g.pot} points.` : `${g.pot} points, et il relance !`; this.show();
      this.later(() => { if (!stop) return this.ai(); g.him += g.pot; if (g.him >= this.GOAL) return this.end(false); this.pass(); }, 1500);
    });
  },
  later(fn, ms) { const g = this.g; setTimeout(() => { if (this.g === g) fn(); }, ms); },
  end(win) { const g = this.g; g.over = true; g.win = win; g.v = []; g.sel = []; g.pot = 0; if (win) { Sim.earn(g.bet * 2, 'jeux'); Sim.S.stats.dice++; if (g.foe) Sim.bond(g.foe, 1); } g.msg = win ? `Gagné ! Vous ramassez ${g.bet * 2} deniers.` : 'Perdu. Il empoche la mise avec un sourire navré.'; Sound.play(win ? 'win' : 'error'); this.show(); },
  quit() { this.g = null; Game.mood = ''; UI.closeModal(); },
  // La fenêtre garde toujours la même structure : UI.patch ne retouche que ce qui change
  show() {
    const g = this.g, h = HOSTS[g.foe], side = (name, face, pts, on) => `<div class="${on ? 'turn' : ''}"><div class="pt">${face}</div><span>${name}<br><span style="font-size:1.4rem">${nb(pts)}</span> <small>/ ${this.GOAL}</small></span>${UI.bar(pts / this.GOAL, 'g')}</div>`, mine = g.turn === 'me' && !g.over && !g.busy, sp = g.turn === 'me' && g.v.length && !g.roule ? this.selPts() : 0;
    const dice = Array.from({ length: 6 }, (_, i) => { const x = g.v[i], roule = g.roule && x !== undefined, cl = x !== undefined ? (roule ? 'roule' : g.sel.includes(i) ? 'on' : '') : !g.over && !g.v.length && i < g.left ? 'attente' : 'ecarte'; return `<button class="de ${cl}" data-a="dpick:${i}" aria-label="${x !== undefined && !roule ? 'Dé ' + x : 'Dé'}" ${mine && x !== undefined ? '' : 'disabled'}><img src="${this.src(x || 0)}" width="64" height="64" alt=""></button>`; }).join('');
    UI.patch('des', `<div class="sheet table-des" data-w="des" role="dialog" aria-label="Partie de dés"><div class="hd"><h2 style="flex:1">Partie de dés</h2><span class="cost">${UI.ico('coins', 26)}Mise ${g.bet}</span></div>
<div class="sc">${side('Vous', UI.face('tavernier', 2, 46), g.me, g.turn === 'me' && !g.over)}${side(h ? h.name : 'Un voyageur', h ? UI.face(h.look, 11, 46) : UI.face('marchand', 4, 46), g.him, g.turn === 'him' && !g.over)}</div>
<div class="felt"><p>${g.msg}<br>${g.pot || sp ? `En jeu : ${g.pot + sp} points` : '&nbsp;'}</p><div class="des-l">${dice}</div></div>
<div class="row">${g.over ? `<button class="btn alt" data-a="dice:${g.bet}" ${Sim.S.diced < 3 && Sim.S.coins >= g.bet ? '' : 'disabled'}>Rejouer (mise ${g.bet})</button><button class="btn" data-a="dquit">Quitter la table</button>` : `<button class="btn alt" data-a="dall" ${mine && g.v.length ? '' : 'disabled'}>Tout ce qui compte</button><button class="btn alt" data-a="droll" ${mine && (!g.v.length || sp) ? '' : 'disabled'}>${g.v.length && g.turn === 'me' ? 'Garder et relancer' : 'Lancer les dés'}</button><button class="btn" data-a="dbank" ${mine && sp ? '' : 'disabled'}>Encaisser${sp ? ' ' + (g.pot + sp) : ''}</button>`}</div>
<div class="note" style="font-size:1rem">Un 1 vaut 100, un 5 vaut 50. Trois dés pareils valent cent fois leur chiffre (trois 1 : 1 000), et chaque dé de plus double. Suite complète : 1 200. Si rien ne compte, le tour est perdu. Premier à ${this.GOAL}. ${g.over ? '' : '<button class="lnk" data-a="dquit">Abandonner la mise</button>'}</div></div>`);
  }
};

/* ================= panneaux ================= */
Object.assign(UI, {
  // Ouvre la fenêtre « cle », ou la met à jour sans la recréer si elle est déjà à l'écran
  patch(cle, html) {
    const m = $('modal'), old = !m.hidden && m.firstElementChild;
    if (!old || old.dataset.w !== cle) return this.modal(html);
    const t = document.createElement('template'); t.innerHTML = html; this.diff(old, t.content.firstElementChild);
  },
  diff(a, b) {
    if (a.nodeName !== b.nodeName) return a.replaceWith(b);
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    const A = [...a.childNodes], B = [...b.childNodes];
    B.forEach((n, i) => A[i] ? this.diff(A[i], n) : a.appendChild(n));
    A.slice(B.length).forEach(n => n.remove());
  },
  sub: {}, quest: '', team: [], food: false, keg: false,
  // Choix secondaire à l’intérieur d’un onglet
  tabs(id, l, cur) { return `<div class="seg">${l.map(([k, t, n]) => `<button aria-pressed="${cur === k}" class="${cur === k ? 'on' : ''}" data-a="sub:${id}:${k}">${t}${n ? `<span class="nb">${n}</span>` : ''}</button>`).join('')}</div>`; },
  hearts(p) { return `<span class="hearts" title="${p} points d’amitié sur ${HEARTS[2]}">${HEARTS.map(h => this.ico('heart', 20).replace('<img', p >= h ? '<img' : '<img class="o"')).join('')}</span>`; },
  p_guests(t) {
    const S = Sim.S; if (t === 'hosts') return Object.entries(HOSTS).map(([k, d]) => {
      const h = S.hosts[k]; if (!h) return `<div class="card off">${this.ico('lock', 40)}<span><span class="t">Un visage inconnu</span><br><span class="d">${S.renown < d.renown ? `Viendra peut-être à ${d.renown} de renommée` : 'Passera un de ces soirs'}</span></span></div>`;
      const here = Sim.present(k), max = h.pts >= HEARTS[2], nx = HEARTS.find(x => x > h.pts); return `<div class="card ${here ? 'new' : ''}"><div class="pt">${this.face(d.look, 11, 60)}</div><span><span class="t">${d.name}</span> ${this.hearts(h.pts)}<br><span class="d">${d.job}. ${d.intro}<br>Aime : ${d.likes.map(x => STYLES[x].name).join(', ')}</span></span><span></span><div class="w">${max ? `<b class="good">${d.perk}</b>` : `${this.bar(h.pts / HEARTS[2], 'g')}<span class="d">Prochain cœur à ${nx} points (${h.pts} acquis). Au dernier : ${d.perk[0].toLowerCase() + d.perk.slice(1)}.</span>`}</div>${here && !max ? `<div class="w row"><button class="btn" data-a="treat:${k}" ${h.treat === S.day ? 'disabled' : ''}>${h.treat === S.day ? 'Tournée offerte' : 'Offrir une chope'}</button></div>` : here ? '' : `<span class="w d">Dernière visite : jour ${h.day}</span>`}</div>`; }).join('');
    if (t === 'dice') { const f = HOSTS[Dice.foe()], left = 3 - S.diced; return `<div class="card">${f ? `<div class="pt">${this.face(f.look, 11, 60)}</div>` : this.ico('dice', 60)}<span><span class="t">${f ? f.name : 'Un voyageur'} vous attend à la table</span><br><span class="d">Le premier à ${Dice.GOAL} points ramasse les deux mises. Le jeu s’arrête pendant la partie.</span></span></div><p class="note">${left ? `Encore ${left} partie(s) aujourd’hui.` : 'La table est fermée jusqu’à demain.'}</p><div class="row">${[10, 30, 80].map(b => `<button class="btn ${b === 10 ? '' : 'alt'}" data-a="dice:${b}" ${left && S.coins >= b ? '' : 'disabled'}>Miser ${this.ico('coin', 20)}${b}</button>`).join('')}</div>`; }
    if (t === 'quest' && !S.exp && !Sim.feature('expeditions')) return '<p class="say">Les aventuriers ne s’arrêtent pas encore chez vous. Les expéditions s’ouvrent au chapitre 3.</p>';
    if (S.exp) { const d = QUESTS[S.exp.q], n = S.exp.back - S.day; return `<div class="card">${this.ico('q_' + S.exp.q, 64)}<span><span class="t">${d.name}</span><br><span class="d">En route : ${S.exp.team.map(a => esc(a.name)).join(', ')}.<br>Retour ${n > 1 ? `dans ${n} jours` : 'demain matin'}, ${Math.round(S.exp.odds * 100)} % de chances.</span></span></div>` + this.shelf(); }
    if (this.quest) { const q = this.quest, d = QUESTS[q], ids = this.team = this.team.filter(i => S.band.some(a => a.id === i)), od = Sim.questOdds(q, ids, this.food, this.keg); return `<div class="card">${this.ico('q_' + q, 64)}<span><span class="t">${d.name}</span><br><span class="d">${d.desc}<br>Danger ${d.danger}, ${d.days} jour(s) de route, environ ${d.coins} deniers.</span></span><button class="x" data-a="quest:" aria-label="Autre destination">${this.ico('cross', 22)}</button></div><h3>Qui part ? (trois au plus)</h3>${S.band.map(a => `<button class="card ${ids.includes(a.id) ? 'new' : ''}" data-a="team:${a.id}" aria-pressed="${ids.includes(a.id)}"><div class="pt">${this.face('aventurier', a.seed, 48)}</div><span><span class="t">${esc(a.name)}</span><br><span class="d">Force ${a.force}${ids.includes(a.id) ? ', <b class="good">du voyage</b>' : ''}</span></span>${this.cost(a.fee)}</button>`).join('') || '<p class="say">Plus personne aujourd’hui. De nouveaux aventuriers passent chaque matin.</p>'}<h3>Le sac</h3>${this.sw('qfood', this.food, `Vivres pour la route ${this.ico('coin', 18)}20`)}${this.sw('qkeg', this.keg, 'Le tonneau le moins bon de la cave')}<div class="row stick"><span style="flex:1"><b class="t">Réussite ${Math.round(od * 100)} %</b>${this.bar(od, od < .4 ? 'r' : 'g')}</span><button class="btn" data-a="send" ${ids.length ? '' : 'disabled'}>Envoyer ${this.ico('coin', 18)}${Sim.questCost(ids, this.food)}</button></div>`; }
    return `<p class="note">Payez-les, remplissez leur sac et attendez. Les reliques rapportées aident la taverne pour toujours.</p>` + Object.entries(QUESTS).map(([k, d]) => { const lock = S.renown < d.renown, r = d.relics.filter(x => !Sim.relic(x)).length; return `<button class="card ${lock ? 'off' : ''}" data-a="quest:${k}">${this.ico('q_' + k, 52)}<span><span class="t">${d.name}</span><br><span class="d">${lock ? `Débloqué à ${d.renown} de renommée` : `${d.desc}<br>Danger ${d.danger}, ${d.days} jour(s)${r ? `, <b class="good">${r} relique(s) à trouver</b>` : ''}`}</span></span>${lock ? this.ico('lock', 26) : `<span class="cost">${this.ico('coin', 20)}~${d.coins}</span>`}</button>`; }).join('') + this.shelf();
  },
  shelf() { return `<h3>Étagère aux reliques (${Sim.S.relics.length} sur 8)</h3><div class="shelf">${Object.entries(RELICS).map(([k, r]) => Sim.relic(k) ? `<div>${this.ico('r_' + k, 48)}${r[0]}<small>${r[1]}</small></div>` : `<div class="o">${this.ico('r_' + k, 48)}À trouver</div>`).join('')}</div>`; },
  p_savoirs() { const S = Sim.S; return `<div class="card">${this.ico('grimoire', 52)}<span><span class="t">${S.savoir} point(s) de savoir</span><br><span class="d">Une bière découverte, un chapitre, un haut fait sur deux, une relique ou une amitié en rapportent.</span></span></div><div class="tree">${Object.values(SAVOIRS).map(b => `<div><h4>${b.name}</h4>${b.nodes.map((n, i) => { const own = Sim.knows(n[0]), open = !i || Sim.knows(b.nodes[i - 1][0]), can = open && !own && S.savoir >= n[3]; return `<button class="nd ${own ? 'own' : can ? 'can' : open ? '' : 'no'}" data-a="learn:${n[0]}" ${can ? '' : 'disabled'}>${this.ico(n[4], 32)}${n[1]}<small>${n[2]}</small><span class="c">${own ? '' : `${n[3]} point${n[3] > 1 ? 's' : ''}`}</span></button>`; }).join('')}</div>`).join('')}</div>`; },
  p_contest() {
    const S = Sim.S, c = S.contest, n = c.day - S.day, st = Object.keys(STYLES).filter(k => S.barrels.some(b => b.style === k && b.pints >= PINTS && !b.flop)); return `<div class="card">${this.ico('coupe', 56)}<span><span class="t">Concours du comté</span><br><span class="d">${n ? `Dans ${n} jour(s)` : 'Ce soir'}. Cette semaine, le jury cherche surtout : <b class="good">${AXES[c.axis].toLowerCase()}</b>.<br>Une belle qualité et une bière de prix comptent aussi.</span></span><b>${S.stats.cups} coupe(s)</b></div>` + (S.entry ? `<p class="say">Inscrite : ${STYLES[S.entry.style].name}, qualité ${S.entry.q}. Résultat le soir du jour ${c.day}.</p>` : `<h3>Inscrire un tonneau plein</h3>${st.map(k => { const q = Math.max(...S.barrels.filter(b => b.style === k && b.pints >= PINTS && !b.flop).map(b => b.q)), sc = Sim.contestScore(k, q); return `<button class="card" data-a="enter:${k}">${this.tun(k, 38)}<span><span class="t">${STYLES[k].name}</span><br><span class="d">Qualité ${q}, ${AXES[c.axis].toLowerCase()} ${Math.round(Sim.profile(STYLES[k].ref)[c.axis])} sur 10</span></span><b class="${sc > 78 ? 'good' : sc < 58 ? 'poor' : ''}">${sc > 78 ? 'Redoutable' : sc > 66 ? 'Sérieuse' : sc > 58 ? 'Honnête' : 'Fragile'}</b></button>`; }).join('') || '<p class="say">Aucun tonneau plein en cave.</p>'}`) + '<p class="note">Première place : une coupe, des deniers et beaucoup de renommée. Le Cygne d’Argent progresse à chaque concours.</p>';
  },
  calendar() { const S = Sim.S, d0 = S.day - (S.day - 1) % 7; return `<h3>La semaine</h3><div class="cal">${Array.from({ length: 7 }, (_, i) => { const d = d0 + i, f = Sim.feastDay(d) ? Object.values(FETES).find(x => x.season === ((d - 1) / 7 | 0) % 4) : null, c = (d - S.contest.day) % 7 === 0; return `<div class="${d === S.day ? 'on' : d < S.day ? 'past' : ''}"><b>${d}</b>${f ? this.ico(f.icon, 28) + 'Fête' : c ? this.ico('coupe', 28) + 'Concours' : i === 6 ? this.ico('coin', 28) + 'Taxe' : ''}</div>`; }).join('')}</div>`; },
  hostSheet(q) { const d = HOSTS[q.k], gift = [q.coins ? `<span>${this.ico('coin')}+${q.coins}</span>` : '', q.i === 1 ? `<span>${this.ico('grimoire')}+1 savoir</span>` : '', q.i === 2 ? `<span>${this.ico('heart')}${d.perk}</span>` : ''].join(''); return this.sheet(d.name, `<p>${d.s[q.i]}</p><div class="got">${gift}</div><button class="btn" data-a="ok">Santé !</button>`, { kind: d.look, seed: 11 }); },
  questSheet(q) { const d = QUESTS[q.q]; return this.sheet(q.ok ? 'Retour triomphal' : 'Retour penaud', `<p><b>${d.name}.</b> ${q.ok ? d.ok : d.ko}</p><div class="got"><span>${this.ico('coin')}+${q.coins}</span>${q.renown ? `<span>${this.ico('renown')}+${q.renown}</span>` : ''}${q.savoir ? `<span>${this.ico('grimoire')}+1 savoir</span>` : ''}</div>${q.relic ? `<div class="card new">${this.ico('r_' + q.relic, 72)}<span><span class="t">Relique : ${RELICS[q.relic][0]}</span><br><span class="d">${RELICS[q.relic][1]}. Elle trône désormais sur l’étagère de la grande salle.</span></span></div>` : ''}<button class="btn" data-a="ok">${q.ok ? 'Une tournée pour eux' : 'La prochaine fois'}</button>`, null, 'q_' + q.q); }
});
