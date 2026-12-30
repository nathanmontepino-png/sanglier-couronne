// Les rencontres (cahier V3) : vingt visiteurs, quatre réponses chacun, deux suites à J+3 et leurs récompenses.
// Textes dans rencontres-data.js (FICHES), dessins dans art-rencontres.js. État : Sim.S.rencontres (JSON pur).
const Rencontres = (() => {
  const SERVICE = 'vitesse_service', BRASSE = 'vitesse_brassage', CUISSON = 'vitesse_cuisine';
  const NOM_STAT = { [SERVICE]: 'Service', [BRASSE]: 'Brassage', [CUISSON]: 'Cuisine' };
  const RECETTES = { 'La Double Racine': ['biere', 'racine'], 'Galette du lendemain': ['plat', 'galette'], 'La Gueule de Braise': ['biere', 'braise'] };
  const DONS = {
    'La Vieille Taupe': { id: 'taupe', role: 'serveur', femme: true, don: 'Le premier service du jour rapporte 3 deniers de pourboire.' },
    'Odile aux Cent Noms': { id: 'odile', role: 'serveur', femme: true, don: 'Vitesse +10 % quand au moins trois clients sont assis.' },
    'Colin Deux-Sabots': { id: 'colin', role: 'brasseur', femme: false, don: 'Vitesse +10 % sur le premier brassin de chaque journée.' }
  };

  const neuf = () => ({ vues: {}, jour: 0, a: 0, rare: false, retours: [], demain: { deniers: 0, arrivees: 0 }, plus: [], moins: [], mods: [], remise: 0, recettes: [], candidats: [], decors: [], perdus: 0, base: 0, cuisine: 0, colin: 0 });
  const R = () => Sim.S.rencontres || (Sim.S.rencontres = neuf());
  const instant = S => S.day * 1440 + S.min;
  const tirage = (S, E) => { const debut = Math.max(540, S.min + 20); E.a = debut + Math.random() * Math.max(0, 1420 - debut) | 0; E.rare = Math.random() < .1; };

  /* ---------- conditions ---------- */
  const cuisine = S => Sim.ofType('cuisine').length > 0 && S.staff.some(p => p.role === 'cuisinier' && p.station);
  const assis = S => S.patrons.filter(p => p.seat && p.st !== 'in' && p.st !== 'leave').length;
  const soir = S => S.min >= 1080;
  const SI = {
    pnj_01: S => S.stats.pints >= 5,
    pnj_02: S => S.patrons.filter(p => p.st === 'wait').length >= 2,
    pnj_03: S => S.stats.brews >= 2 && soir(S),
    pnj_04: S => S.season < 2 && S.stats.brews >= 1,
    pnj_05: S => (S.weather === 'pluie' || S.weather === 'orage') && soir(S),
    pnj_06: S => S.coins < 50,
    pnj_07: S => assis(S) >= 3,
    pnj_08: S => S.season === 3 && soir(S),
    pnj_09: S => S.min < 720,
    pnj_10: (S, E) => !!E.cuisine && S.day >= E.cuisine + 2,
    pnj_11: S => S.min >= 690 && S.min < 870,
    pnj_12: S => assis(S) >= 3,
    pnj_13: S => Sim.seatCount() - assis(S) >= 2,
    pnj_14: S => S.renown >= 20,
    pnj_15: S => S.season < 2,
    pnj_16: S => S.stats.brews >= 5,
    pnj_17: S => S.season === 1 && S.min >= 1140 && S.min < 1320,
    pnj_18: S => S.day >= 3 && S.min >= 1385,
    pnj_19: S => S.stats.served >= 10,
    pnj_20: (S, E) => S.stats.served - E.base >= 3
  };
  const possible = f => { const S = Sim.S, E = R(); return !E.vues[f.id] && (!f.cuisine || cuisine(S)) && SI[f.id](S, E); };

  const scene = id => { for (const f of FICHES) { if (f.id === id) return { f, qui: f }; if (f.suite && f.suite.id === id) return { f: f.suite, qui: f }; } return null; };
  const poser = id => { Sim.S.queue.push({ type: 'rencontre', id }); R().jour = Sim.S.day; };

  /* ---------- effets ---------- */
  const signe = n => (n > 0 ? '+' : '−') + Math.abs(n);
  function recruter(nom) {
    const S = Sim.S, d = DONS[nom]; if (S.staff.concat(S.candidates).some(p => p.special === d.id)) return;
    const p = Sim.mkStaff(d.role, 1, nom); p.special = d.id;
    for (let i = 0; i < 60 && ArtPeople.isFemale({ kind: p.role, seed: p.seed }) !== d.femme; i++) p.seed++;
    S.candidates.unshift(p);
  }
  function apprendre(nom) {
    const S = Sim.S, E = R(), [cat, k] = RECETTES[nom];
    if (!E.recettes.includes(k)) E.recettes.push(k);
    if (cat === 'biere') { if (!S.known.includes(k)) S.known.push(k); S.recipes[k] = { ...STYLES[k].ref }; S.tap[k] = true; } else S.menu[k] = true;
  }
  function appliquer(fx) {
    // renvoie la liste lisible de ce qui a réellement changé, et les remarques à afficher
    const S = Sim.S, E = R(), got = [], notes = [];
    if (fx.deniers > 0) { Sim.earn(fx.deniers, 'divers'); got.push(['coin', signe(fx.deniers)]); }
    if (fx.deniers < 0) { const n = Math.min(-fx.deniers, Math.max(0, Math.floor(S.coins))); Sim.pay(n, 'divers'); got.push(['coin', '−' + n]); if (n < -fx.deniers) notes.push('Votre bourse était trop plate : on s’est contenté de ce qu’elle contenait.'); }
    if (fx.renommee) { const avant = S.renown; Sim.addRenown(fx.renommee); got.push(['renown', signe(fx.renommee)]); if (fx.renommee > 0 && S.renown - avant < fx.renommee * .7) notes.push('La renommée du jour est à son plafond : seule une partie compte.'); }
    if (fx.arrivees_demain) { E.demain.arrivees += fx.arrivees_demain; got.push(['people', signe(fx.arrivees_demain) + ' clients demain']); }
    if (fx.deniers_demain) { E.demain.deniers += fx.deniers_demain; got.push(['coin', signe(fx.deniers_demain) + ' demain']); }
    if (fx.mod) { const m = fx.mod; E.mods.push({ stat: m.stat, pct: m.pct, fin: instant(S) + m.jours * 1440 }); got.push([m.pct > 0 ? 'fast' : 'warning', `${NOM_STAT[m.stat]} ${signe(m.pct)} % pendant ${m.jours} j`]); }
    if (fx.remise_prochaine_taxe_pct) { E.remise = Math.max(E.remise, fx.remise_prochaine_taxe_pct); got.push(['seal', `Prochaine taxe −${fx.remise_prochaine_taxe_pct} %`]); }
    if (fx.recette) { apprendre(fx.recette); const [cat, k] = RECETTES[fx.recette]; got.push([cat === 'biere' ? 'book' : k, 'Recette : ' + fx.recette]); notes.push(cat === 'biere' ? 'La recette est dans « Cave et cuisine », onglet Brasser.' : 'La galette est à la carte : il faut une cuisine et un cuisinier.'); }
    if (fx.candidat) { E.candidats.push(fx.candidat); recruter(fx.candidat); got.push(['people', fx.candidat + ' veut travailler ici']); notes.push(DONS[fx.candidat].don + ' À embaucher dans « Gens ».'); }
    if (fx.decor) { if (!E.decors.includes(fx.decor)) E.decors.push(fx.decor); got.push(['star', 'Décor : ' + fx.decor]); }
    if (fx.retour) { const f = FICHES.find(f => f.suite && f.suite.id === fx.retour); E.retours.push({ id: fx.retour, jour: S.day + f.suite.delai }); got.push(['scroll', 'On reviendra dans 3 jours']); }
    return { got, notes };
  }

  /* ---------- fenêtre ---------- */
  function fenetre(x, fait) {
    const { f, qui } = x, id = f.id, c = fait && f.choix.find(c => c.id === fait.c);
    const corps = c ? `<p class="note">Vous : « ${c.r} »</p><p>${c.t}</p>${fait.got.length ? `<div class="got">${fait.got.map(([k, t]) => `<span>${UI.ico(k)}${esc(t)}</span>`).join('')}</div>` : ''}${fait.notes.map(n => `<p class="note">${n}</p>`).join('')}<button class="btn" data-a="ok">Continuer</button>`
      : `<p class="note">${f.apparition}</p><p class="say">« ${f.dialogue} »</p><div class="opts">${f.choix.map((c, i) => `<button data-a="rchoix:${i}"><span>${c.r}</span></button>`).join('')}</div>`;
    UI.modal(`<div class="sheet renc" role="dialog" aria-label="${esc(f.quete)}"><canvas class="rv" width="1200" height="500" aria-hidden="true"></canvas><div class="rt"><h2>${f.quete}</h2><small>${qui.nom}${qui.rare ? ' · visite rare' : ''}${f === qui ? '' : ' · le retour'}</small></div>${corps}</div>`, 'renc');
    const cv = document.querySelector('#modal canvas.rv'); if (cv && typeof ArtRencontres !== 'undefined') ArtRencontres.scene(cv, id);
  }

  return {
    DONS, FICHES, SI, possible, scene, appliquer, poser,
    base(S) { S.rencontres = neuf(); S.rencontres.a = 600 + Math.random() * 700 | 0; },
    load(S) { const o = S.rencontres; S.rencontres = Object.assign(neuf(), o || {}); if (!o) { S.rencontres.base = S.stats.served; S.rencontres.perdus = S.stats.lost; tirage(S, S.rencontres); } },
    nouveauJour() {
      const S = Sim.S, E = R();
      if (E.demain.deniers) { Sim.earn(E.demain.deniers, 'divers'); if (typeof UI !== 'undefined') UI.toast(`Comme promis hier : +${E.demain.deniers} deniers.`, false, 'coin'); }
      const n = E.demain.arrivees; E.plus = []; E.moins = [];
      // les visiteurs promis (ou perdus) se répartissent sur la journée
      for (let i = 0; i < Math.abs(n); i++) (n > 0 ? E.plus : E.moins).push(600 + (i + .5) * 720 / Math.abs(n) | 0);
      E.demain = { deniers: 0, arrivees: 0 };
      E.mods = E.mods.filter(m => m.fin > instant(S));
      if ((S.day - 1) % SEASON_DAYS === 0) E.remise = 0; // la taxe vient de passer
      E.candidats = E.candidats.filter(nom => !S.staff.some(p => p.special === DONS[nom].id)); E.candidats.forEach(recruter);
      tirage(S, E);
    },
    tick() {
      const S = Sim.S, E = R(); if (S.lecon || S.tuto >= 0 || S.over || (typeof Game !== 'undefined' && Game.demo)) return;
      if (S.stats.lost !== E.perdus) { E.perdus = S.stats.lost; E.base = S.stats.served; }
      if (!cuisine(S)) E.cuisine = 0; else if (!E.cuisine) E.cuisine = S.day;
      while (E.plus.length && S.min >= E.plus[0]) { if (Sim.freeSeat()) { Sim.spawn(); E.plus.shift(); } else { E.plus[0] += 30; if (E.plus[0] > 1380) E.plus.shift(); } }
      while (E.moins.length && S.min >= E.moins[0]) { S.spawnAcc -= 1; E.moins.shift(); }
      if (E.jour === S.day || S.queue.length || S.king === 1 || S.king === 3 || !Sim.open()) return;
      const r = E.retours.find(r => r.jour <= S.day);
      if (r) { if (S.min >= 545) { E.retours.splice(E.retours.indexOf(r), 1); poser(r.id); } return; }
      if (S.min < E.a) return;
      const l = FICHES.filter(possible), rares = l.filter(f => f.rare), autres = l.filter(f => !f.rare);
      // une visite rare a droit à un jour sur dix ; ces jours-là, on l'attend jusqu'à la fermeture
      const choisis = E.rare && rares.length ? rares : !E.rare || S.min >= 1400 ? autres : [];
      if (choisis.length) poser(choisis[Math.random() * choisis.length | 0].id);
    },
    ouvrir(q) {
      const x = scene(q.id); if (!x) { Sim.S.queue.shift(); return; }
      if (typeof Sound !== 'undefined') Sound.play('event');
      fenetre(x, R().vues[q.id]);
    },
    choisir(i) {
      const q = UI.cur; if (!q || q.type !== 'rencontre') return;
      const x = scene(q.id), c = x && x.f.choix[i], E = R(); if (!c || E.vues[q.id]) return;
      const { got, notes } = appliquer(c.fx);
      E.vues[q.id] = { c: c.id, got, notes, jour: Sim.S.day }; // choix et effets enregistrés ensemble : jamais payés deux fois
      if (typeof Game !== 'undefined' && Game.save) Game.save();
      fenetre(x, E.vues[q.id]);
    },

    /* ---------- effets qui durent ---------- */
    vitesse(stat) {
      const S = Sim.S, E = S.rencontres; if (!E || !E.mods.length) return 1;
      let bon = 0, mal = 0; const t = instant(S); for (const m of E.mods) if (m.stat === stat && m.fin > t) { bon = Math.max(bon, m.pct); mal = Math.min(mal, m.pct); }
      return 1 + (bon + mal) / 100;
    },
    ardeur(p) { return p.special === 'odile' && assis(Sim.S) >= 3 ? 1.1 : 1; },
    brassin(p, r) {
      if (p.special !== 'colin' || !r.brew) return 1; const S = Sim.S, E = R();
      if (E.colin !== S.day) { E.colin = S.day; r.brew.colin = S.day; }
      return r.brew.colin === S.day ? 1.1 : 1;
    },
    servi(by) { const S = Sim.S; if (by && by.special === 'taupe' && by.tipJour !== S.day) { by.tipJour = S.day; Sim.earn(3, 'pourboires'); } },
    remise() { return (Sim.S.rencontres && Sim.S.rencontres.remise) || 0; },
    a(k) { return !!(Sim.S && Sim.S.rencontres && Sim.S.rencontres.recettes.includes(k)); },
    don(p) { const d = p.special && Object.values(DONS).find(d => d.id === p.special); return d ? d.don : ''; },
    bilan() {
      const S = Sim.S, E = S.rencontres; if (!E || S.tuto >= 0) return ''; const t = instant(S), l = [];
      for (const k in NOM_STAT) { const v = Math.round((this.vitesse(k) - 1) * 100); if (v) { const fin = Math.max(...E.mods.filter(m => m.stat === k && m.fin > t).map(m => m.fin)); l.push(`${NOM_STAT[k]} ${signe(v)} % (encore ${Math.ceil((fin - t) / 1440)} j)`); } }
      if (E.demain.arrivees) l.push(`Demain : ${signe(E.demain.arrivees)} clients`);
      if (E.demain.deniers) l.push(`Demain : +${E.demain.deniers} deniers`);
      if (E.remise) l.push(`Prochaine taxe −${E.remise} %`);
      return l.length ? `<div class="note effets">${l.map(x => `<div>${x}</div>`).join('')}</div>` : '';
    }
  };
})();
if (typeof ACT !== 'undefined') ACT.rchoix = i => Rencontres.choisir(+i);
