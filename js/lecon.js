// La leçon guidée : on joue dans une taverne d'essai, et la grand-tante fait faire chaque geste.
// Rien n'est enregistré : en quittant, on retrouve sa partie telle qu'on l'a laissée.
const Lecon = (() => {
  const INTERDIT = ['demolish', 'move', 'morphing', 'morph', 'undo', 'fire', 'new', 'restart', 'parties', 'begin', 'level', 'continue', 'pplay', 'pcode', 'pload', 'pimport', 'pdel', 'pnew', 'dice', 'quest', 'send', 'passer', 'lecon'];
  const S = () => Sim.S;
  const salle = () => Sim.ofType('salle')[0];
  const boite = r => r && { x: r.c * CELL_W, y: -(r.f + 1) * CELL_H, w: ROOMS[r.type].w * CELL_W, h: CELL_H };
  const brasseur = () => S().staff.find(p => p.role === 'brasseur');
  const cuve = () => Sim.ofType('brasserie')[0];
  const bati = type => { if (countRooms(S(), type)) return; const s = Sim.spots(type).sort((a, b) => Math.abs(a.f) - Math.abs(b.f) || a.c - b.c)[0]; if (s) { S().rooms.push({ id: S().id++, type, level: 1, f: s.f, c: s.c }); Sim.stations(); } };
  const emploie = role => { if (!S().staff.some(p => p.role === role)) { S().staff.push(Sim.mkStaff(role, 1)); Sim.stations(); } };
  const tonneaux = (min, style = 'petite', q = 60) => { const n = S().barrels.filter(b => b.style === style).length; if (n < min) Sim.addBarrels(style, q, min - n); S().tap[style] = true; };
  // montre du doigt le bon bouton, où que l'on soit dans les menus
  const vers = (page, cible, seg) => () => {
    const p = PAGES[page], cur = UI.curPage();
    if (cur !== page) return cur && PAGES[cur].c === p.c ? `[data-a="page:${page}"]` : `[data-a="cat:${p.c}"]`;
    if (seg && UI.subOf(p.tab) !== seg) return `[data-a="sub:${p.tab}:${seg}"]`;
    return typeof cible === 'function' ? cible() : cible;
  };
  // vers une salle de la maison puis l'un de ses boutons
  const dansSalle = (quoi, bouton) => ({
    at: () => { const r = quoi(); return r && UI.tab === 'room' && UI.sel === r.id ? bouton(r) : ''; },
    world: () => { const r = quoi(); return r && UI.tab !== 'room' && boite(r); }
  });

  const LECONS = [
    { t: 'La cuisine et le marché', d: 'Lire les chiffres, bâtir, embaucher, ravitailler.', prep() { S().items.viande = 0; S().auto.legumes = 0; }, steps: [
      { t: 'La taverne d’essai', x: 'Ici tu peux tout essayer : <b>rien n’est enregistré</b>, et ta vraie partie t’attend. Voici une petite maison qui tourne déjà. Je vais te faire faire chaque geste.', pause: 1 },
      { t: 'Les chiffres du haut', x: 'Deniers, renommée, clients assis, tonneaux et heure. Les deux à surveiller sont les <b>deniers</b> (salaires chaque soir) et les <b>tonneaux</b> (à zéro, tout le monde s’en va).', at: '#top', pause: 1 },
      { t: 'Ce que tu dois faire', x: 'Cette liste, ce sont les objectifs du chapitre. Quand tu ne sais plus quoi faire, fais avancer la première ligne qui n’est pas remplie.', at: '#goals', enter: () => { UI.goalsOpen = true; }, pause: 1 },
      { ...bstep('cuisine', 'Bâtis une cuisine', 'Les plats rapportent bien et rendent les clients contents. Ouvre « Bâtir » et choisis la « Cuisine ».'), enter: () => { if (Appli.petit) UI.goalsOpen = false; }, force: () => bati('cuisine') },
      { ...bstep('dortoir', 'Des lits pour l’équipe', 'Sans lit, plus personne ne se fait embaucher : la maison n’en loge que deux. Ouvre « Bâtir » et choisis le « Dortoir ».'), force: () => bati('dortoir') },
      { ...hstep('cuisinier', 'Embauche un cuisinier', 'Une cuisine vide ne nourrit personne. Ouvre « Gens », puis « Équipe ».', 'Sous « Embaucher », prends le cuisinier.'), enter: () => { bati('cuisine'); bati('dortoir'); if (!S().candidates.some(p => p.role === 'cuisinier')) S().candidates.unshift(Sim.mkStaff('cuisinier', 1)); }, force: () => emploie('cuisinier') },
      { t: 'Le stock minimum', x: 'Plutôt que d’acheter à la main, fixe un <b>stock minimum</b> : il est racheté tout seul. Ouvre le « Marché », rayon « Cuisine », et appuie sur « + » à la ligne des légumes.', at: vers('market', '[data-a="auto:legumes:5"]', 'cuisine'), ok: () => S().auto.legumes >= 5, pause: 1, force: () => { S().auto.legumes = 10; } },
      { t: 'Acheter à la main', x: 'Les cours changent chaque matin. Quand c’est marqué « bon marché », fais des réserves. Achète de la <b>viande</b> avec le bouton au prix.', at: vers('market', '[data-a="buy:viande"]', 'cuisine'), ok: () => S().items.viande > 0, pause: 1, force: () => { S().items.viande = 10; } },
      { t: 'Le premier plat', x: 'Accélère avec les flèches, en haut, et regarde : les clients commandent, le cuisinier prépare, le serveur apporte. J’attends le premier plat servi.', at: '.spd', live: 1, enter: () => { UI.close(); emploie('cuisinier'); bati('cuisine'); S().min = Math.max(S().min, 700); S().items.legumes = Math.max(S().items.legumes, 20); S().items.viande = Math.max(S().items.viande, 12); tonneaux(4); Lecon.memo = S().stats.dishes; }, ok: () => S().stats.dishes > Lecon.memo, force: () => {} }
    ] },
    { t: 'Découvrir une bière', d: 'Goûter des essais, lire la réponse, brasser la trouvaille.', prep() { Object.assign(S().items, { orge: Math.max(60, S().items.orge), ble: Math.max(20, S().items.ble), houblon: Math.max(20, S().items.houblon) }); }, steps: [
      { t: 'L’atelier du brasseur', x: 'Chaque nouvelle bière se vend plus cher et attire d’autres clients. Ouvre « Cave et cuisine », onglet « Brasser ».', at: vers('brew', '', 'vat'), ok: () => UI.curPage() === 'brew' && UI.subOf('brew') === 'vat', pause: 1, enter: () => UI.close(), force: () => {} },
      { t: 'Premier essai', x: 'J’ai mis <b>quatre mesures d’orge et une de blé</b> dans le mélange. Appuie sur « Goûter un essai » : cela ne coûte qu’une mesure de chaque.', at: vers('brew', '[data-a="taste"]', 'vat'), pause: 1, enter: () => { UI.mix = { orge: 4, ble: 1 }; UI.mixStyle = ''; UI.said = ''; }, ok: () => !!UI.said, force: () => {} },
      { t: 'Lire la réponse', x: () => `Le goûteur a dit : « <b>${UI.said || '…'}</b> » « Glacial », « Tiède » ou « Brûlant » disent si tu es loin ; la suite dit quoi changer. Ici, ajoute <b>une mesure de houblon</b>.`, at: vers('brew', '[data-a="mix:houblon:1"]', 'vat'), pause: 1, ok: () => (UI.mix.houblon || 0) >= 1, force: () => { UI.mix.houblon = 1; } },
      { t: 'Regoûte', x: 'On change un seul ingrédient à la fois, puis on goûte : c’est comme cela qu’on trouve. Vas-y.', at: vers('brew', '[data-a="taste"]', 'vat'), pause: 1, enter: () => { if (!UI.mix.houblon) UI.mix = { orge: 4, ble: 1, houblon: 1 }; }, ok: () => S().known.includes('blonde'), force: () => { Sim.discover('blonde', { ...STYLES.blonde.ref }); } },
      { t: 'Mets-la en cuve', x: 'La <b>Blonde des moissons</b> est à toi ! Laisse « Recommencer sans fin » coché et appuie sur « Brasser » : ton brasseur la refera tout seul.', at: vers('brew', '[data-a="brew"]', 'vat'), pause: 1, enter: () => { Sim.discover('blonde', { ...STYLES.blonde.ref }); const r = cuve(); r.brew = null; r.plan = null; r.wait = ''; UI.brewery = r.id; UI.mix = { ...STYLES.blonde.ref }; UI.mixStyle = 'blonde'; UI.said = ''; }, ok: () => !!(cuve().plan && cuve().plan.rec.houblon), force: () => { Sim.startBrew(cuve(), { ...STYLES.blonde.ref }, true); } },
      { t: 'La cave', x: 'Touche la <b>cave</b>. On y voit les tonneaux : ils se bonifient quelques nuits, et l’on peut en vendre en gros quand la place manque.', ...dansSalle(() => Sim.ofType('cave')[0], () => '#pb'), pause: 1, enter: () => UI.close(), ok: () => UI.tab === 'room' && (Sim.room(UI.sel) || {}).type === 'cave', force: () => {} }
    ] },
    { t: 'Les prix et la carte', d: 'Ce que tu sers, à quel prix, et ce que les clients en pensent.', prep() { S().price.petite = STYLES.petite.price; S().tap.petite = true; tonneaux(3); }, steps: [
      { t: 'Le prix', x: 'Ouvre « Cave et cuisine », onglet « Prix ». Monte la petite bière <b>de deux deniers</b>, pour voir.', at: vers('prix', '[data-a="cpt:plus:biere:petite:1"]'), pause: 1, enter: () => UI.close(), ok: () => S().price.petite >= STYLES.petite.price + 2, force: () => { S().price.petite = STYLES.petite.price + 2; } },
      { t: 'La salle réagit', x: 'Regarde sous le nom : moins de commandes, et des clients qui grognent. Appuie maintenant sur <b>« Conseillé »</b> pour revenir au juste prix. Il monte avec ta renommée : reviens-y souvent.', at: vers('prix', '[data-a="cpt:conseil:biere:petite"]'), pause: 1, ok: () => S().price.petite === Comptoir.conseille('biere', 'petite'), force: () => { S().price.petite = Comptoir.conseille('biere', 'petite'); } },
      { t: 'La carte', x: 'Parfois on veut <b>garder</b> des tonneaux pour une commande ou un concours. Onglet « Carte » : coupe l’interrupteur de la petite bière.', at: vers('carte', '[data-a="tap:petite"]', 'ale'), pause: 1, ok: () => !S().tap.petite, force: () => { S().tap.petite = false; } },
      { t: 'Remets-la', x: 'Personne n’y touche tant qu’elle est retirée. Remets-la à la carte avant que la salle ne proteste.', at: vers('carte', '[data-a="tap:petite"]', 'ale'), pause: 1, ok: () => !!S().tap.petite, force: () => { S().tap.petite = true; } }
    ] },
    { t: 'Agrandir et embellir', d: 'Améliorer une salle, former l’équipe, décorer la maison.', prep() { S().coins = Math.max(S().coins, 2500); const r = salle(); if (r) r.level = 1; const b = brasseur(); if (b) { b.skill = 1; b.trained = 0; } }, steps: [
      { t: 'Touche une salle', x: 'Chaque salle de la maison se touche. Touche la <b>grande salle</b>.', world: () => boite(salle()), pause: 1, enter: () => UI.close(), ok: () => UI.tab === 'room' && (Sim.room(UI.sel) || {}).type === 'salle', force: () => { UI.sel = salle().id; UI.open('room'); } },
      { t: 'Améliore-la', x: 'D’ici on peut déplacer, transformer, démolir… et surtout <b>améliorer</b> : plus de places assises. Appuie sur « Améliorer » et regarde les ouvriers.', ...dansSalle(salle, r => `[data-a="up:${r.id}"]`), pause: 1, ok: () => salle().level >= 2, force: () => { salle().level = 2; } },
      { t: 'Forme ton brasseur', x: 'Le talent du brasseur fait la qualité de la bière, et la qualité fait le contentement, les contrats et les coupes. Dans « Gens », « Équipe », donne-lui <b>une leçon</b>. Après quelques-unes, il gagne un talent.', at: vers('staff', () => `[data-a="train:${brasseur().id}"]`, 'crew'), pause: 1, enter: () => { UI.close(); emploie('brasseur'); }, ok: () => brasseur().trained === S().day, force: () => { brasseur().trained = S().day; } },
      { t: 'Le décor', x: 'Dans « Bâtir », onglet « Décor », chaque ornement donne un avantage <b>pour toujours</b>. Choisis celui qui te plaît.', at: vers('decor', '#pb'), pause: 1, enter: () => { UI.close(); Lecon.memo = S().decor.length; }, ok: () => S().decor.length > Lecon.memo, force: () => {} },
      { t: 'La façade', x: 'Le dehors compte aussi : il attire de la <b>renommée chaque matin</b>. Onglet « Façade » : offre-toi les jardinières fleuries.', at: vers('facade', '[data-a="fbuy:fleurs"]'), pause: 1, enter: () => UI.close(), ok: () => !!(S().exterieur && S().exterieur.buy.includes('fleurs')), force: () => {} },
      { t: 'Vue du chemin', x: 'Voilà ta maison comme les passants la voient. Chaque embellissement s’y ajoute. Le bouton en forme de maison, à droite, te montre le dehors quand tu veux.', dehors: 1, pause: 1, enter: () => UI.close() }
    ] },
    { t: 'Une soirée et son bilan', d: 'Tenir le coup de feu du soir, puis comprendre ses comptes.', prep() { emploie('serveur'); tonneaux(6); }, steps: [
      { t: 'Le coup de feu', x: 'Il est 21 h, l’heure la plus chargée. Accélère et regarde jusqu’à la fermeture. Une bagarre se calme en la touchant trois fois, une tache se nettoie d’un toucher.', at: '.spd', live: 1, enter: () => { UI.close(); const s = S(); s.min = Math.max(s.min, 1260); tonneaux(8); for (let i = 0; i < 5; i++) Sim.spawn(); Lecon.memo = s.day; }, ok: () => S().day > Lecon.memo, force: () => Sim.endDay() },
      { t: 'Lis toujours le bilan', x: 'Ce bilan dit combien sont partis, <b>pourquoi</b>, et ce qui a gâché leur plaisir. Règle la première cause citée : c’est la meilleure façon de progresser.', pause: 1, enter: () => UI.close() },
      { t: 'Tes comptes', x: 'Dans « Affaires », « Comptes » : ce qui rentre, ce qui sort, la taxe qui approche. Si tu perds de l’argent chaque soir, tu as trop de monde à payer. L’usurier dépanne, mais il reprend plus qu’il ne prête.', at: vers('money', '#pb'), pause: 1, enter: () => UI.close() }
    ] },
    { t: 'Contrats, concours et la suite', d: 'Les grosses commandes, les coupes, la spécialité et la sauvegarde.', prep() {
      const s = S(); s.chapter = Math.max(s.chapter, 3); tonneaux(6); s.contracts = []; s.stats.contracts = 0; s.entry = null; s.contest.day = s.day + 3;
      s.offers = [{ id: s.id++, fac: 'village', client: 'La noce Tanneur-Boucher', style: 'petite', n: 2, q: 40, reward: 180, dedit: 110, days: 4, exp: s.day + 9 }];
    }, steps: [
      { t: 'Signer un contrat', x: 'Quelques semaines ont passé. On te commande des tonneaux : va dans « Affaires », « Contrats », « Au tableau », et <b>signe</b>.', at: vers('deals', () => { const o = S().offers[0]; return o ? `[data-a="accept:${o.id}"]` : '#pb'; }, 'board'), pause: 1, enter: () => UI.close(), ok: () => S().contracts.length > 0 || S().stats.contracts > 0, force: () => { const o = S().offers[0]; if (o) Sim.accept(o.id); } },
      { t: 'Livrer', x: 'Les tonneaux sont en cave : appuie sur <b>« Livrer »</b>. Un contrat manqué coûte un dédit et de la renommée, alors ne signe que ce que tu peux tenir.', at: vers('deals', () => { const o = S().contracts[0]; return o ? `[data-a="deliver:${o.id}"]` : '#pb'; }, 'now'), pause: 1, enter: () => tonneaux(3), ok: () => S().stats.contracts > 0, force: () => { const o = S().contracts[0]; if (o) Sim.deliver(o.id); } },
      { t: 'Le concours', x: 'Chaque semaine, le comté juge les bières. Onglet « Concours » : <b>inscris un tonneau</b>. La qualité compte le plus ; la première place rapporte une coupe et un point de savoir.', at: vers('contest', '#pb'), pause: 1, enter: () => { UI.close(); tonneaux(3); }, ok: () => !!S().entry, force: () => {} },
      { t: 'La spécialité', x: 'Au <b>chapitre 3</b> tu choisiras ta maison, une fois pour toutes : <b>auberge</b> (lits et voyageurs), <b>brasserie</b> (plus de bière, et meilleure) ou <b>repaire de joueurs</b> (dés, gros gains, bagarres). Chacune a son bâtiment.', pause: 1, enter: () => UI.close() },
      { t: 'Garde ta partie', x: 'Le jeu s’enregistre tout seul. Pour changer d’appareil, ouvre ce menu, « Mes parties », puis « Voir le code » : garde-le en lieu sûr.', at: '[data-a="menu"]', pause: 1, enter: () => UI.close() },
      { t: 'La marche à suivre', x: '1. Ne jamais manquer de bière.<br>2. Assez de places et de serveurs.<br>3. La cuisine, puis de nouvelles bières.<br>4. Améliorer la cave, la salle et le brasseur.<br>5. Contrats et concours quand la qualité suit.<br>Et garde toujours de quoi payer trois soirs.', pause: 1 }
    ] }
  ];

  return {
    on: false, i: 0, k: 0, tout: false, memo: 0, cur: '', LECONS,
    get step() { return (LECONS[this.i] || {}).steps ? LECONS[this.i].steps[this.k] || {} : {}; },
    menu() {
      UI.cur = null;
      UI.modal(UI.sheet('Apprendre en jouant', `<p>« Viens, on va le faire ensemble. » Tu joues dans une <b>taverne d’essai</b> : ta partie n’est pas touchée.</p><button class="btn" data-a="cours:tout">Tout suivre, pas à pas</button><h3>Ou une seule leçon</h3><div class="opts lecons">${LECONS.map((l, i) => `<button data-a="cours:${i}"><b>${i + 1}. ${l.t}</b><small>${l.d}</small></button>`).join('')}</div><div class="row"><button class="btn alt" data-a="ok">Fermer</button><button class="lnk" data-a="guide:0">Aide-mémoire à lire</button></div>`, { kind: 'tante', seed: 3 }));
    },
    // Ouvre la taverne d'essai. « on » empêche toute écriture tant qu'elle est ouverte.
    installe() {
      if (!this.on) Game.save();
      this.on = true; Game.start(null, { libre: true, lecon: true, level: 'normal' });
      const s = Sim.S; s.lecon = 1; s.tuto = 0; s.tutoPaid = true; s.queue = []; s.eventAt = []; s.offers = []; s.chapter = 1; s.coins = 2500; s.renown = 90; s.min = 600;
      s.items.houblon = 10; s.items.fromage = 4; emploie('serveur'); UI.cur = null; UI.closeModal(); UI.goalsOpen = false; UI.html = {};
      Chantier.reset(); Game.fit(true);
    },
    commence(quoi) {
      this.installe(); this.tout = quoi === 'tout'; this.va(this.tout ? 0 : +quoi);
    },
    va(i) { this.i = i; this.k = 0; this.cur = ''; UI.cur = null; UI.closeModal(); LECONS[i].prep(); UI.draw(true); },
    suite() {
      const l = LECONS[this.i]; Sound.play('page'); this.cur = '';
      if (++this.k < l.steps.length) return;
      if (this.tout && this.i + 1 < LECONS.length) { UI.toast(`Leçon ${this.i + 1} terminée`, false, 'star'); return this.va(this.i + 1); }
      this.fin();
    },
    // « Passer l'étape » : on fait le geste à la place du joueur, puis on continue
    saute() { const s = this.step; if (s.force) s.force(); UI.build = null; UI.moving = 0; this.suite(); UI.draw(true); },
    fin() {
      const derniere = this.i + 1 >= LECONS.length; this.k = LECONS[this.i].steps.length - 1;
      $('coach').hidden = $('spot').hidden = true; Sound.play('win'); UI.close(); UI.cur = null;
      UI.modal(UI.sheet(derniere ? 'Te voilà prêt' : 'Leçon terminée', `<p>« ${derniere ? 'Tu sais tout ce que je sais, ou presque. Retourne à ta maison, et fais-la briller.' : 'Bien travaillé. On continue, ou tu retournes à ta vraie taverne ?'} »</p><div class="row">${derniere ? '' : `<button class="btn" data-a="cours:suivante">Leçon suivante</button>`}<button class="btn ${derniere ? '' : 'alt'}" data-a="coursquit">Revenir à ma partie</button><button class="btn alt" data-a="coursmenu">Choisir une leçon</button></div>`, { kind: 'tante', seed: 3 }));
    },
    quitte() {
      this.on = false; $('coach').hidden = $('spot').hidden = true; Tuto.cur = -1; UI.html = {}; Chantier.reset(); UI.cur = null; UI.closeModal();
      const s = Game.stored(); if (s) Game.start(s); else location.reload();
    },
    allows(a) { return !INTERDIT.includes(a); },
    // la leçon ne peut pas rester coincée : bourse et clients sont garantis
    veille(s) {
      const st = S(); if (st.coins < 600) st.coins = 1500;
      if (s.live) {
        if (!Object.keys(Sim.aleStock()).length) tonneaux(2);
        if (st.min < 1380 && Date.now() - Tuto.guest > 2500 && st.patrons.filter(p => p.st !== 'leave').length < 4) { Tuto.guest = Date.now(); Sim.spawn(); }
      }
    },
    tick() {
      const c = $('coach'), sp = $('spot');
      if (!this.on || !UI.playing || !$('modal').hidden || Chantier.active()) { c.hidden = sp.hidden = true; return; }
      const l = LECONS[this.i], s = l.steps[this.k]; if (!s) return;
      const cle = this.i + '.' + this.k;
      if (this.cur !== cle) { this.cur = cle; Tuto.el = ''; if (!s.dehors) UI.indoors(); if (s.enter) s.enter(); UI.draw(true); }
      this.veille(s);
      if (s.ok && s.ok()) { this.suite(); return; }
      Tuto.bubble(`<div class="pt">${UI.face('tante', 3, 64)}</div><div><small class="ou-l">Leçon ${this.i + 1} : ${l.t} · ${this.k + 1}/${l.steps.length}</small><h3>${s.t}</h3><p>${typeof s.x === 'function' ? s.x() : s.x}</p><div class="row">${s.ok ? '<button class="btn alt" data-a="coursskip">Passer l’étape</button>' : '<button class="btn" data-a="coursnext">Suivant</button>'}<button class="lnk" data-a="coursquit">Quitter la leçon</button></div></div>`, typeof s.at === 'function' ? s.at() : s.at, s.world);
    }
  };
})();

Object.assign(ACT, {
  coursmenu: () => Lecon.menu(),
  cours: q => { if (q === 'suivante') return Lecon.va(Lecon.i + 1); Lecon.commence(q); },
  coursnext: () => Lecon.suite(), coursskip: () => Lecon.saute(), coursquit: () => Lecon.quitte()
});
