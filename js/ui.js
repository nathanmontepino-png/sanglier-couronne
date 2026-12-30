// Interface : barre du haut, panneaux, fenêtres. Lit Sim.S, agit par les méthodes de Sim.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nb = n => Math.floor(n).toLocaleString('fr-FR');
// Les menus : quatre boutons en bas, chacun avec ses onglets. Un onglet = une page, avec sa phrase d’explication.
const NAV = [
  { k: 'build', n: 'Bâtir', i: 'hammer', pages: ['rooms', 'decor', 'facade', 'works'] },
  { k: 'cave', n: 'Cave et cuisine', i: 'barrel', pages: ['brew', 'carte', 'prix', 'market', 'res'] },
  { k: 'people', n: 'Gens', i: 'people', pages: ['staff', 'hosts', 'quest', 'dice', 'rumeurs'] },
  { k: 'trade', n: 'Affaires', i: 'scroll', pages: ['deals', 'contest', 'money', 'savoirs', 'deeds'] }
];
// c : catégorie ; u : ce qui doit être débloqué (voir DOCK) ; tab/sub : la vue affichée
const PAGES = {
  rooms: { c: 'build', u: 'build', n: 'Salles', i: 'salle', tab: 'build', sub: 'rooms', key: 'b', h: 'Choisissez une salle, puis un emplacement doré. Pour la déplacer ou la transformer ensuite, touchez-la dans la maison.' },
  decor: { c: 'build', u: 'build', n: 'Décor', i: 'tapisserie', tab: 'build', sub: 'decor', h: 'Des ornements pour l’intérieur. Chacun se voit dans la taverne et agit pour toujours.' },
  facade: { c: 'build', u: 'ext', n: 'Façade', i: 'exterieur', tab: 'ext', key: 'v', h: 'Embellissez le dehors : une belle façade attire du renom chaque matin.' },
  works: { c: 'build', u: 'build', n: 'Chantiers', i: 'village', tab: 'build', sub: 'works', h: 'De grands travaux pour le bourg, visibles à gauche de la taverne. Leurs effets durent toujours.' },
  brew: { c: 'cave', u: 'brew', n: 'Brasser', i: 'brasserie', tab: 'brew', key: 'r', h: 'Composez une bière et mettez-la en cuve.' },
  carte: { c: 'cave', u: 'menu', n: 'Carte', i: 'mug', tab: 'menu', key: 'c', h: 'Choisissez ce que vous servez, et préparez des soirées.' },
  prix: { c: 'cave', u: 'prix', n: 'Prix', i: 'prix', tab: 'prix', key: 'p', h: 'Fixez vos prix. Trop cher, on boude ; plus vous êtes renommé, plus on paie.' },
  market: { c: 'cave', u: 'market', n: 'Marché', i: 'cart', tab: 'market', key: 'm', h: 'Achetez les ingrédients. Le stock minimum est racheté tout seul, chaque heure.' },
  res: { c: 'cave', u: 'res', n: 'Réserves', i: 'ressources', tab: 'res', key: 'i', h: 'Tout ce que vous possédez, et ce qui risque de manquer.' },
  staff: { c: 'people', u: 'staff', n: 'Équipe', i: 'people', tab: 'staff', key: 'e', h: 'Embauchez, formez et ménagez vos employés.' },
  hosts: { c: 'people', u: 'guests', n: 'Habitués', i: 'host', tab: 'guests', sub: 'hosts', key: 'h', h: 'Les visages qui reviennent. Soignez-les : leur amitié rapporte.' },
  quest: { c: 'people', u: 'quest', n: 'Expéditions', i: 'map', tab: 'guests', sub: 'quest', h: 'Envoyez des aventuriers chercher des deniers et des reliques.', show: () => Sim.feature('expeditions') || !!Sim.S.exp },
  dice: { c: 'people', u: 'guests', n: 'Dés', i: 'dice', tab: 'guests', sub: 'dice', h: 'Misez aux dés contre un habitué, trois parties par jour.', show: () => Sim.feature('des') },
  rumeurs: { c: 'people', u: 'rumeurs', n: 'Rumeurs', i: 'rumeurs', tab: 'rumeurs', key: 'u', h: 'Vos clients bavardent. Dépensez leurs rumeurs avant qu’elles ne s’éventent.' },
  deals: { c: 'trade', u: 'deals', n: 'Contrats', i: 'scroll', tab: 'deals', sub: 'now', key: 'o', h: 'De grosses commandes de tonneaux, à livrer à temps.' },
  contest: { c: 'trade', u: 'deals', n: 'Concours', i: 'coupe', tab: 'deals', sub: 'contest', h: 'Chaque semaine, inscrivez votre meilleur tonneau au concours du comté.' },
  money: { c: 'trade', u: 'books', n: 'Comptes', i: 'coins', tab: 'books', sub: 'money', key: 'g', h: 'D’où vient l’argent, où il part, et l’usurier en cas de besoin.' },
  savoirs: { c: 'trade', u: 'books', n: 'Savoirs', i: 'grimoire', tab: 'books', sub: 'savoirs', h: 'Dépensez vos points de savoir : chaque avantage est définitif.' },
  deeds: { c: 'trade', u: 'books', n: 'Hauts faits', i: 'star', tab: 'books', sub: 'deeds', h: 'Les exploits de la maison, et ceux qui restent à accomplir.' }
};
// Ce qui se dévoile au fil de la partie (S.dock = clés découvertes, null = tout). « page » : où la grand-tante montre du doigt.
const DOCK = [
  { k: 'build', page: 'rooms', ok: () => true, x: 'C’est ici que la maison grandit : salles, décor et grands travaux du bourg. Choisis une salle, puis touche un emplacement doré.' },
  { k: 'brew', page: 'brew', ok: () => true, x: 'Ici tu composes la bière qui fermentera dans ta cuve. Change le mélange et goûte des essais pour découvrir de nouvelles recettes.' },
  { k: 'staff', page: 'staff', ok: () => true, x: 'Tes gens sont là : embauche, forme et récompense. Chacun coûte un salaire chaque soir, et un moral trop bas les fait partir.' },
  { k: 'market', page: 'market', ok: S => S.stats.served >= 8 || S.day > 1, x: 'Le marché vend grains, arômes et victuailles, à des prix qui changent chaque jour. Règle un stock minimum : on le rachètera pour toi.' },
  { k: 'menu', page: 'carte', ok: S => S.day >= 2, x: 'La carte dit ce que tu sers. Retire une bière pour garder ses tonneaux, pour une commande ou un concours.' },
  { k: 'res', page: 'res', mod: () => typeof Comptoir !== 'undefined', ok: S => S.day >= 2 && S.stats.brews >= 3, x: 'D’un coup d’œil : bourse, tonneaux, denrées et ce qui menace de manquer. Jette-y un regard avant la nuit.' },
  { k: 'prix', page: 'prix', mod: () => typeof Comptoir !== 'undefined', ok: S => S.day >= 2,x: 'Tu fixes ici le prix de tout ce que tu vends. Plus ta renommée monte, plus on accepte de payer ; trop cher, la salle boude.' },
  { k: 'ext', page: 'facade', mod: () => typeof Exterieur !== 'undefined' && !!Exterieur.cartes, ok: S => Sim.ch() >= 1, x: 'Ta façade est la première chose qu’on voit. Ce que tu y ajoutes attire le renom, pour toujours.' },
  { k: 'books', page: 'money', ok: S => Sim.ch() >= 1 || S.day >= 5, x: 'Tes comptes, tes savoirs et tes hauts faits. Dépense tes points de savoir pour brasser et servir mieux, et regarde où part l’argent.' },
  { k: 'guests', page: 'hosts', ok: S => Sim.ch() >= 1 && (S.day >= 6 || Object.keys(S.hosts).length > 0), x: 'Certains visages reviennent : sers-les bien et leur amitié rapporte. Tu peux aussi les défier aux dés.' },
  { k: 'quest', page: 'quest', ok: S => S.dock.includes('guests') && Sim.feature('expeditions'), x: 'Des aventuriers cherchent du travail. Paie-les, remplis leur sac, et ils rapporteront deniers et reliques.' },
  { k: 'rumeurs', page: 'rumeurs', mod: () => typeof Comptoir !== 'undefined', ok: S => Sim.ch() >= 1 && S.day >= 9, x: 'Les voyageurs bavardent, et ce qu’ils lâchent se monnaie. Recoupe leurs rumeurs pour obtenir des indices et des aubaines.' },
  { k: 'deals', page: 'deals', ok: S => Sim.feature('contrats'), x: 'La guilde signe enfin avec toi : grosses commandes à livrer à temps, et concours du comté. Un contrat manqué coûte un dédit.' }
];
const UI = {
  lecon: 1, lastPage: {}, tab: '', sel: 0, morph: false, unlockAt: 0, neuf: {}, build: null, speed: 1, playing: false, mix: { orge: 3 }, mixStyle: 'petite', brewery: 0, repeat: true, said: '', goalsOpen: innerWidth > 760 && innerHeight > 500, cache: {}, html: {}, qty: 10, sfx: true, music: true, big: false, vs: .8, vm: .7, moving: 0,

  /* ---------- images ---------- */
  img(key, size, fn) {
    if (!this.cache[key]) { const c = document.createElement('canvas'), d = 2; c.width = c.height = size * d; const x = c.getContext('2d'); x.scale(d, d); try { fn(x); } catch (e) { console.warn(key, e); } this.cache[key] = c.toDataURL(); }
    return `<img src="${this.cache[key]}" width="${size}" height="${size}" alt="">`;
  },
  ico(n, s = 22) { return this.img('i' + n + s, s, x => ArtPeople.icon(x, n, s)); },
  face(kind, seed, s = 52) { return this.img('p' + kind + seed + s, s, x => ArtPeople.portrait(x, { kind, seed }, s)); },
  mug(st, s = 26) { return this.img('m' + st + s, s, x => ArtPeople.mugIcon(x, STYLES[st].color, s)); },
  tun(st, s = 26) { return this.img('t' + st + s, s, x => ArtPeople.barrelIcon(x, STYLES[st].color, s)); },
  cost(n) { return `<span class="cost ${Sim.S.coins < n ? 'no' : ''}">${this.ico('coin', 20)}${nb(n)}</span>`; },
  bar(v, c = '') { return `<div class="bar ${c}"><i style="width:${clamp(v * 100, 0, 100)}%"></i></div>`; },
  sw(act, on, label) { return `<button class="sw ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-a="${act}"><i></i>${label}</button>`; },
  set(id, h) { if (this.html[id] !== h) { this.html[id] = h; $(id).innerHTML = h; return true; } },
  toast(t, bad, icon) {
    const d = document.createElement('div'); if (bad) d.className = 'bad'; d.innerHTML = (icon ? this.ico(icon, 22) : '') + '<span></span>'; d.lastChild.textContent = t; const b = $('toasts'); b.append(d); while (b.children.length > 4) b.firstChild.remove(); setTimeout(() => d.remove(), 4200);
  },
  res(err, ok, snd) { if (err) { this.toast(err, true); Sound.play('error'); return false; } if (ok) this.toast(ok); if (snd) Sound.play(snd); return true; },

  /* ---------- barre du haut, dock, objectifs ---------- */
  top() {
    const S = Sim.S, sit = S.patrons.filter(p => p.seat).length, h = S.min / 60 | 0, m = (S.min % 60 / 10 | 0) * 10, wi = { clair: S.min > 1200 ? 'star' : 'sun', pluie: 'rain', orage: 'storm', neige: 'snow', brume: 'fog' }[S.weather], sp = this.build ? 0 : this.speed;
    const st = (t, ic, v, lab, x) => `<${x ? 'button data-a="gold"' : 'div'} class="st ${t === 'Deniers' && S.coins < 0 ? 'neg' : ''}" title="${t}">${this.ico(ic, 28)}<span><b>${v}</b><small>${lab}</small></span></${x ? 'button' : 'div'}>`;
    this.set('top', st('Deniers', 'coin', nb(S.coins), 'deniers', 1) + st('Renommée', 'renown', nb(S.renown), 'renommée') + st('Clients assis sur places', 'people', `${sit}/${Sim.seatCount()}`, 'clients') + st('Tonneaux sur places en cave', 'barrel', `${S.barrels.length}/${Sim.barrelCap()}`, 'tonneaux') +
`<div class="st day">${this.ico(wi, 28)}<span><b>Jour ${S.day}, ${h} h ${m || '00'}</b><small>${SEASONS[S.season]}, ${{ clair: 'ciel clair', pluie: 'pluie', orage: 'orage', neige: 'neige', brume: 'brume' }[S.weather]}</small><i class="sun"><i></i></i></span></div>
<div class="spd">${[['pause', 0, 'Pause (espace)'], ['play', 1, 'Vitesse normale (1)'], ['fast', 2, 'Rapide (2)'], ['fastest', 4, 'Très rapide (3)']].map(([i, v, t]) => `<button data-a="speed:${v}" class="${sp === v ? 'on' : ''}" title="${t}" aria-label="${t}">${this.ico(i, 22)}</button>`).join('')}<button data-a="menu" title="Menu" aria-label="Menu">${this.ico('gear', 24)}</button></div>`);
    const idle = Sim.ofType('brasserie').filter(r => !r.brew).length, due = S.contracts.filter(c => Sim.matching(c).length >= c.n).length;
    this.seals = { brew: idle, deals: due, hosts: Object.keys(S.hosts).filter(k => S.hosts[k].treat !== S.day && S.hosts[k].pts < HEARTS[2] && Sim.present(k)).length, savoirs: Sim.canLearn() ? '!' : 0 };
    this.unlock();
    const cur = this.curPage(), ext = typeof Exterieur !== 'undefined' && Exterieur.actif;
    this.set('dock', NAV.map(c => { const l = this.pagesOf(c.k); if (!l.length) return ''; const on = !!cur && PAGES[cur].c === c.k || c.k === 'build' && ext && !this.tab, n = l.reduce((a, id) => a + (+this.seals[id] || 0), 0) || (l.some(id => this.seals[id]) ? '!' : 0), neuf = l.some(id => this.neuf[PAGES[id].u]); return `<button data-a="cat:${c.k}" class="${on ? 'on' : ''} ${neuf ? 'neuf' : ''}" aria-pressed="${on}">${this.ico(c.i, 34)}<span class="lb">${c.n}</span>${n ? `<span class="seal">${n}</span>` : ''}</button>`; }).join(''));
    $('dock').hidden = !this.playing || !$('dock').firstChild; const dh = $('dock').offsetHeight; if (dh && dh !== this.dh) { this.dh = dh; document.documentElement.style.setProperty('--dh', dh + 'px'); }
    const ch = CHAPTERS[S.chapter]; let g;
    if (!ch) g = `<h3>La légende</h3><p class="note">On chante votre taverne d’un bout à l’autre du royaume. La partie continue tant qu’il reste à boire.</p>`;
    else if (S.king === 1 || S.king === 3) g = `<h3>Le roi arrive</h3><p class="note">Gardez de la Réserve du Roi en cave et une place libre à 19 h.</p>`;
    else g = `<button data-a="goals" style="width:100%;padding:0"><h3>${ch.title}<span>${this.goalsOpen ? '–' : '+'}</span></h3></button>` + (this.goalsOpen ? '<ul>' + ch.goals.map(o => { const v = Sim.goalValue(o); return `<li class="${v >= o[2] ? 'ok' : ''}"><span>${o[0]}</span><b>${nb(v)}/${nb(o[2])}</b>${this.bar(v / o[2], v >= o[2] ? 'g' : '')}</li>`; }).join('') + `</ul>` : '');
    if (Voies.attend(S)) g += `<button class="btn" data-a="voies">Choisir ma spécialité</button>`; else if (this.goalsOpen && Voies.nom(S)) g += `<p class="note">Spécialité : <b>${Voies.nom(S)}</b></p>`;
    if (this.goalsOpen && !S.ancien) {
      const cap = Sim.renownCap(), got = Math.round(S.today.renown || 0); g += `<p class="note cap">Renommée d’aujourd’hui : <b>${Math.min(got, cap)}/${cap}</b>${got >= cap ? ' — le bourg a assez parlé pour ce soir' : ''}</p>`;
      if (typeof Rencontres !== 'undefined') g += Rencontres.bilan(); const nx = S.chapter < 4 ? unlocksAt(S.chapter + 1) : []; if (nx.length && S.tuto < 0) g += `<details class="next" ${this.nextOpen ? 'open' : ''}><summary data-a="next">Prochain palier : chapitre ${S.chapter + 2}</summary><ul>${nx.map(t => `<li>${t}</li>`).join('')}</ul></details>`;
    }
    const tip = this.advice(); if (tip && this.goalsOpen) g +=`<p class="tip">${tip}</p>`; else if (S.news && this.goalsOpen) g += `<p class="tip note">${esc(S.news)}</p>`;
    this.set('goals', g);
  },
  has(k) { const S = Sim.S, d = DOCK.find(d => d.k === k); return !!d && (!d.mod || !!d.mod()) && (!S.dock || S.dock.includes(k)); },
  hasPage(id) { const p = PAGES[id]; return !!p && this.has(p.u) && (!p.show || !!p.show()); },
  pagesOf(c) { return NAV.find(n => n.k === c).pages.filter(id => this.hasPage(id)); },
  subOf(t) { return this.sub[t] || { build: 'rooms', brew: 'vat', staff: 'crew', market: 'grain', menu: 'ale', ext: 'deco', deals: Sim.S.contracts.length ? 'now' : 'board', guests: 'hosts', books: 'money' }[t] || ''; },
  curPage() { const t = this.tab; if (!t || t === 'room') return ''; const s = this.subOf(t); return Object.keys(PAGES).find(id => { const p = PAGES[id]; return p.tab === t && (!p.sub || (t === 'deals' ? (id === 'contest') === (s === 'contest') : p.sub === s)); }) || ''; },
  openPage(id) {
    const p = PAGES[id]; if (!p) return;
    if (id === 'contest') this.sub.deals = 'contest'; else if (id === 'deals') { if (this.sub.deals === 'contest') delete this.sub.deals; } else if (p.sub) this.sub[p.tab] = p.sub;
    if (id === 'rumeurs' && typeof Comptoir !== 'undefined') Comptoir.dit = '';
    this.neuf[p.u] = 0; this.lastPage[p.c] = id; this.tab = ''; this.open(p.tab);
  },
  // Bouton du bas : rouvre le dernier onglet de la catégorie (ou celui qui est nouveau) ; un second appui referme
  openCat(c) {
    const cur = this.curPage(); if (cur && PAGES[cur].c === c) { this.close(); return; }
    const l = this.pagesOf(c), id = l.find(i => this.neuf[PAGES[i].u]) || (l.includes(this.lastPage[c]) ? this.lastPage[c] : l[0]); if (id) this.openPage(id);
  },
  unlock() { // un nouveau bouton à la fois, avec son annonce
    const S = Sim.S; if (!S.dock || S.tuto >= 0 || !this.playing || Game.founding || (S.explain || []).length || Date.now() - this.unlockAt < 4500 || !$('modal').hidden) return;
    const d = DOCK.find(d => !S.dock.includes(d.k) && (!d.mod || d.mod()) && d.ok(S)); if (!d) return;
    this.reveal(d.k);
  },
  // Chaque bouton qui apparaît est montré et expliqué par la grand-tante (voir Tuto.tick), une fois.
  reveal(k) {
    const S = Sim.S, d = DOCK.find(d => d.k === k); if (!d || !S.dock || S.dock.includes(k)) return;
    S.dock.push(k); this.unlockAt = this.neuf[k] = Date.now(); if (!(S.vus || []).includes(k)) (S.explain = S.explain || []).push(k); Sound.play('unlock');
  },
  advice() {
    if (Sim.S.tuto >= 0) return '';
    const S = Sim.S, st = Sim.aleStock(), n = Object.keys(st).filter(k => S.tap[k]).reduce((a, k) => a + st[k].pints, 0), has = r => S.staff.some(p => p.role === r), br = Sim.ofType('brasserie'), miss = ['comptoir', 'salle', 'brasserie', 'cave'].filter(t => !countRooms(S, t));
    if (miss.length) return `Pour commencer, ouvrez « Bâtir » et construisez : ${miss.map(t => ROOMS[t].name.toLowerCase()).join(', ')}.`;
    if (!has('serveur') && S.stats.served < 10) return 'Il vous faut quelqu’un pour servir : « Gens », onglet Équipe, puis Embaucher.';
    if (S.coins < 0) return 'Vous êtes endetté. Quatre soirs dans le rouge et l’on saisit la taverne : « Affaires », onglet Comptes, pour un prêt.';
    if (br.some(r => r.wait === 'cave')) return 'Une cuve est pleine mais la cave aussi. Agrandissez la cave, ou touchez-la pour céder un tonneau en gros.';
    if (br.some(r => r.wait === 'denrées')) return 'Une cuve attend des ingrédients : la bourse ou le garde-manger ne suit plus.';
    if (!has('brasseur')) return 'Sans brasseur, rien ne fermente. « Gens », onglet Équipe, puis Embaucher.';
    if (br.some(r => !r.brew)) return 'Une cuve est vide. « Cave et cuisine », onglet Brasser : choisissez une recette et lancez-la.';
    if (n < 12) return 'La bière va manquer ! Brassez davantage ou ajoutez une seconde brasserie.';
    if (Sim.ofType('cuisine').length && !has('cuisinier')) return 'Votre cuisine attend un cuisinier.';
    if (has('cuisinier') && S.items.legumes + S.items.viande < 3) return 'Le garde-manger est vide : achetez légumes, viande et fromage au Marché.';
    if (Sim.ofType('scene').length && !has('barde')) return 'La scène est muette. Embauchez un barde.';
    if (Sim.crew().some(p => p.moral < 30)) return 'Le moral est bas. Un dortoir, un banquet ou une augmentation aideraient.';
    if ((S.today.full || 0) > 4) return 'Des clients repartent faute de place. Agrandissez les salles.';
    if ((S.today.slow || 0) > 3) return 'Le service est trop lent. Il faut un serveur ou un meilleur comptoir.';
    if (S.dirt.length > 6) return 'La salle est sale. Touchez les taches ou prenez un valet.';
    if (this.has('menu') && !S.fete && S.day >= S.feteNext && !Sim.lock(FETES.bal) && S.min < 1000 && S.coins > 200 && !(S.stats.fetes > 2)) return 'Et si vous donniez une soirée à thème ? Onglet Carte, puis Soirées.';
    if (this.has('books') && Sim.canLearn()) return 'Vous avez des points de savoir à dépenser : « Affaires », onglet Savoirs.';
    if (this.has('deals') && !S.entry && S.contest.day - S.day < 2 && S.barrels.some(b => b.pints >= PINTS && b.q > 60)) return 'Le concours du comté approche. « Affaires », onglet Concours.';
    if (this.has('quest') && Sim.feature('expeditions') && !S.exp && !S.stats.quests && S.coins > 180) return 'Des aventuriers cherchent du travail : « Gens », onglet Expéditions.';
    if (S.known.length < 4 && S.day > 2) return 'Dans l’onglet Brasser, goûtez des essais pour découvrir une nouvelle bière.';
    return '';
  },

  /* ---------- panneaux ---------- */
  open(t) {
    const old = this.tab; this.tab = this.tab === t ? '' : t; if (t !== 'room') this.sel = 0; this.morph = false; this.build = null; this.moving = 0; this.said = ''; this.html.panel = ''; $('panel').hidden = !this.tab;
    if (this.tab) Sound.play('page');
    if (this.tab === 'ext') { if (typeof Exterieur !== 'undefined') { this.draw(true); Exterieur.voir(); } return; }
    if (this.tab || old === 'ext') this.indoors(); this.draw(true);
  },
  close() { const ext = this.tab === 'ext'; this.tab = ''; this.sel = 0; this.morph = false; $('panel').hidden = true; this.html.panel = ''; if (ext) Game.fit(); },
  indoors() { if (typeof Exterieur !== 'undefined' && Exterieur.actif && Exterieur.basculer) { Exterieur.basculer(); Game.fit(); } },
  draw(force) {
    if (!Sim.S) return; this.top(); const h = $('hint'), u = !this.build && this.playing && Sim.S.tuto < 0 && !this.tab && Sim.undoable(); h.hidden = !this.build && !u;
    if (this.build) this.set('hint', `${this.ico(this.build, 28)}<span>${this.moving ? 'Déplacer : ' : ''}${ROOMS[this.build].name} : ${this.moving && Sim.room(this.moving) && Sim.swaps(Sim.room(this.moving)).length ? 'un emplacement doré, ou une salle bleue pour échanger' : 'choisissez un emplacement doré'}</span><button class="btn alt" data-a="cancel">Annuler</button>`);
    else if (u) this.set('hint', `${this.ico('hammer', 24)}<span>${u.label[0].toUpperCase() + u.label.slice(1)}</span><button class="btn alt" data-a="undo">Annuler</button>`);
    if (!this.tab || this.down && !force) return;
    let title, tabs = '', lead = '', seg = '', body, sub = '';
    if (this.tab === 'room') { const r = Sim.room(this.sel); if (!r) return this.close(); title = ROOMS[r.type].name; body = this.p_room(); }
    else {
      const id = this.curPage(), p = PAGES[id]; if (!p) return this.close();
      title = NAV.find(n => n.k === p.c).n; const l = this.pagesOf(p.c); if (!l.includes(id)) l.push(id);
      tabs = `<nav class="tabs" role="tablist">${l.map(k => { const q = PAGES[k], n = this.seals && this.seals[k]; return `<button role="tab" aria-selected="${k === id}" class="${k === id ? 'on' : ''} ${this.neuf[q.u] && k !== id ? 'neuf' : ''}" data-a="page:${k}">${this.ico(q.i, 28)}<span>${q.n}</span>${n ? `<span class="seal">${n}</span>` : ''}</button>`; }).join('')}</nav>`;
      lead = `<p class="lead">${p.h}</p>`;
      const SEG = { ext: [['deco', 'Embellir'], ['style', 'Couleurs et matériaux']], brew: [['vat', 'La cuve'], ['find', 'À découvrir']], staff: [['crew', 'Mon équipe'], ['hire', 'Embaucher', Sim.S.candidates.length]], market: [['grain', 'Grains'], ['arome', 'Arômes'], ['cuisine', 'Cuisine']], menu: [['ale', 'Bières'], ['food', 'Plats'], ['fete', 'Soirées']], deals: id === 'deals' ? [['now', 'En cours', Sim.S.contracts.length], ['board', 'Au tableau', Sim.S.offers.length], ['ties', 'Relations']] : null }[this.tab];
      sub = this.subOf(this.tab); if (SEG) seg = this.tabs(this.tab, SEG, sub);
      body = this['p_' + this.tab](sub);
    }
    const html = `<div class="ph"><header><h2>${title}</h2><button class="x" data-a="close" aria-label="Fermer">${this.ico('cross', 22)}</button></header>${tabs}</div><div id="pb">${lead}${seg}${body}</div>`;
    if (this.html.panel === html) return; const key = this.tab + sub, old = $('pb'), sc = old && this.last === key ? old.scrollTop : 0, f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.a;
    this.html.panel = html; this.last = key; $('panel').dataset.t = this.tab; $('panel').innerHTML = html; $('pb').scrollTop = sc; if (f) { const e = $('panel').querySelector(`[data-a="${CSS.escape(f)}"]`); if (e) e.focus({ preventScroll: true }); }
  },
  p_ext(t) { return t === 'style' ? Exterieur.styles() : Exterieur.cartes(); },
  p_build(t) {
    if (t === 'works') return Works.cards();
    const S = Sim.S, want = S.tuto >= 0 && Tuto.step.build; return t === 'rooms' ? (Voies.attend(S) ? `<button class="card new" data-a="voies">${this.ico('star', 44)}<span><span class="t">Choisir ma spécialité</span><br><span class="d">Auberge, brasserie ou repaire de joueurs.</span></span></button>` : '') + Object.entries(ROOMS).filter(([, r]) => !r.voie || r.voie === S.voie).sort((a, b) => (b[0] === want) - (a[0] === want) || a[1].ch - b[1].ch || a[1].renown - b[1].renown).map(([k, r]) => { const lock = Sim.lock(r), later = want && k !== want, c = Sim.buildCost(k), n = countRooms(S, k); return `<button class="card ${lock || later || S.coins < c ? 'off' : ''}" data-a="place:${k}">${this.ico(k, 44)}<span><span class="t">${r.name}${n ? ` (${n})` : ''}</span><br><span class="d">${lock ? lock :r.desc}</span></span>${lock ? this.ico('lock', 26) : this.cost(c)}</button>`; }).join('') :
      Object.entries(DECOR).map(([k, d]) => { const own = S.decor.includes(k), lock = Sim.lock(d);return `<button class="card ${own || lock || S.coins < d.cost ? 'off' : ''}" data-a="decor:${k}" ${own ? 'disabled' : ''}>${this.ico(k, 40)}<span><span class="t">${d.name}</span><br><span class="d">${lock && !own ? lock : d.desc}</span></span>${own ?this.ico('check', 26) : lock ? this.ico('lock', 26) : this.cost(d.cost)}</button>`; }).join('');
  },
  p_room() {
    const S = Sim.S, r = Sim.room(this.sel), d = ROOMS[r.type], c = Sim.upCost(r), dem = Sim.canDemolish(r), mv = Sim.canMove(r); let x = '';
    if (this.morph) return this.p_morph(r);
    const act = (a, ico, label, sub, off) => `<button data-a="${a}" ${off ? 'disabled' : ''}>${this.ico(ico, 28)}<b>${label}</b><small>${sub}</small></button>`, coin = n => `${this.ico('coin', 16)}${nb(n)}`;
    const acts = `<div class="acts">${act('move:' + r.id, 'map', 'Déplacer', mv ? 'impossible' : coin(Sim.moveCost(r)), mv)}${act('morphing', 'hammer', 'Transformer', 'en une autre salle')}${act('up:' + r.id, 'star', 'Améliorer', !c ? 'au maximum' : r.level >= Sim.maxLevel(r.type) ? `au chapitre ${r.level === 1 ? 2 : 4}` : coin(c), !c || r.level >= Sim.maxLevel(r.type) || S.coins < c)}${act('demolish:' + r.id, 'cross', this.sure === r.id ? 'Confirmer ?' : 'Démolir', dem ? 'impossible' : '+' + coin(Sim.demolishGain(r)), dem)}</div>${dem ? `<p class="note">Démolir : ${dem.toLowerCase()}.</p>` : ''}`;
    if (r.type === 'cave' || r.type === 'chai') x = this.cellar();
    if (r.type === 'brasserie') x = this.brewState(r) + `<button class="btn" data-a="gobrew:${r.id}">Choisir la recette</button>`;
    if (r.type === 'chambre') x = `<p>${S.patrons.filter(p => p.bed === r.id).length} lit(s) occupé(s) sur ${r.level}.</p>`;
    if (r.type === 'salle') x = `<p>${S.patrons.filter(p => p.seat && p.seat.room === r.id).length} place(s) occupée(s) sur ${2 + 2 * r.level}.</p>`;
    if (r.type === 'dortoir') x = `<p>${Sim.crew().length} employé(s) pour ${Sim.staffCap()} places dans la taverne.</p>`;
    if (r.type === 'cuisine') x = `<p>${S.kitchenQ.length} commande(s) en attente, ${S.ready.length} plat(s) à servir.</p>`;
    if (r.type === 'reserve') x = `<p>${Sim.itemCount()} denrées sur ${Sim.itemCap()}.</p>`;
    if (d.staff) { const p = S.staff.find(p => p.station === r.id); x += p ? this.staffCard(p, true) : `<p class="say">Personne à ce poste. Embauchez un ${ROLES[d.staff].name.toLowerCase()}.</p><button class="btn" data-a="tohire">Embaucher</button>`; }
    return `<div class="card">${this.ico(r.type, 56)}<span><span class="t">Niveau ${r.level} sur ${d.max}</span><br><span class="d">${d.desc}</span></span></div>${acts}${S.tuto < 0 && Sim.undoable() ? `<button class="btn alt" data-a="undo">Annuler : ${Sim.undoable().label}</button>` : ''}${x}`;
  },
  p_morph(r) { // transformer : la salle garde sa place et son niveau, on paie la différence
    const S = Sim.S; return `<button class="btn alt" data-a="morphing">Retour</button><p class="note">${ROOMS[r.type].name}, niveau ${r.level}. La salle garde son niveau ; vous payez la différence, ou l’on vous la rend.</p>` +
      Object.entries(ROOMS).filter(([k, d]) => k !== r.type && (!d.voie || d.voie === Sim.S.voie)).map(([k, d]) => { const n = Sim.morphCost(r, k), e = Sim.canMorph(r, k); return `<button class="card ${e || S.coins < n ? 'off' : ''}" data-a="morph:${r.id}:${k}" ${e ? 'disabled' : ''}>${this.ico(k, 40)}<span><span class="t">${d.name}</span><br><span class="d">${e || d.desc}</span></span>${e ? this.ico('lock', 24) : n > 0 ? this.cost(n) : `<span class="cost good">+${this.ico('coin', 20)}${nb(-n)}</span>`}</button>`; }).join('');
  },
  cellar() {
    const S = Sim.S, st = Sim.aleStock(), l = Object.keys(st); return `<p class="note">${S.barrels.length} tonneaux sur ${Sim.barrelCap()}. La bière gagne ${Sim.knows('chene') ? '3 points de qualité par nuit, sept' : '2 points de qualité par nuit, cinq'} nuits durant. En gros, le prix baisse à chaque tonneau cédé dans la journée.</p>` + (l.length ? l.map(k => `<div class="card">${this.tun(k, 38)}<span><span class="t">${STYLES[k].name}</span><br><span class="d">${st[k].n} tonneau(x), ${st[k].pints} chopes</span></span><b>Qualité ${st[k].q}</b><div class="w row"><button class="btn alt" data-a="bulk:${k}">Céder un tonneau en gros ${this.ico('coin', 18)}${Sim.bulkPrice(Sim.bulkPick(k))}</button></div></div>`).join('') : '<p class="say">La cave est vide.</p>');
  },
  brewState(r) {
    const b = r.brew, man = Sim.S.staff.some(p => p.station === r.id);
    if (!b) return `<p class="say">${r.wait === 'cave' ? 'En attente : la cave est pleine.' : r.wait ? 'En attente : ingrédients insuffisants.' : 'Cuve vide.'}</p>`;
    const n = Sim.nearest(b.rec), nm = n.d > 1.05 ? 'Mélange inconnu' : Sim.S.known.includes(n.style) ? STYLES[n.style].name : 'Mélange prometteur';
    return `<div class="card"><span>${this.ico('brasserie', 36)}</span><span><span class="t">${nm}</span><br><span class="d">${b.left <= 0 ? 'Prêt, mais la cave est pleine' : !man ? 'Il manque un brasseur' : `${b.n} tonneaux, encore ${Math.ceil(b.left / 60)} h de travail`}</span></span><b>${Math.round(100 - b.left / b.total * 100)} %</b><div class="w">${this.bar(1 - b.left / b.total)}</div></div>`;
  },
  p_brew(t) {
    const S = Sim.S, brs = Sim.ofType('brasserie'); let r = brs.find(o => o.id === this.brewery); if (!r) { r = brs[0]; if (!r) return '<p class="say">Il faut d’abord bâtir une brasserie.</p>'; this.brewery = r.id; }
    const rec = this.mix, n = Sim.batch(r), need = Sim.need(rec, r.level + 1), prof = Sim.profile(rec), near = Sim.nearest(rec), known = near.d <= 1.05 && S.known.includes(near.style), ms = STYLES[this.mixStyle] && S.known.includes(this.mixStyle) ? this.mixStyle : '', tgt = ms ? Sim.profile(STYLES[ms].ref) : null;
    const miss = Sim.missing(need), err = Sim.recipeError(rec), st = Sim.aleStock();
    const unk = Object.keys(STYLES).filter(k => !STYLES[k].cadeau && !S.known.includes(k));
    if (t === 'find') return unk.length ? `<p class="note">Dans « La cuve », mélangez, goûtez, corrigez : l’essai dit si vous chauffez et quel trait ajuster.</p>${unk.map(k => `<div class="card ${S.hints.includes(k) ? '' : 'off'}">${this.ico('book', 36)}<span><span class="t">${S.hints.includes(k) ? STYLES[k].name : 'Bière inconnue'}</span><br><span class="d">${!Sim.styleOpen(k) ? `Trop savante pour l’instant : chapitre ${STYLES[k].ch + 1}` : S.hints.includes(k) ? STYLES[k].hint : `Vaut environ ${STYLES[k].price} deniers la chope`}</span></span></div>`).join('')}${unk.some(k => !S.hints.includes(k) && Sim.styleOpen(k)) ? `<button class="btn" data-a="rumor">Payer une rumeur de brasseur ${this.ico('coin', 18)}${this.rumorCost()}</button>` : ''}` : '<p class="say">Vous connaissez toutes les bières du royaume.</p>';
    return (brs.length > 1 ? `<div class="chips">${brs.map((o, i) => `<button class="chip ${o === r ? 'on' : ''}" data-a="brewery:${o.id}">${this.ico('brasserie', 26)}Cuve ${i + 1}${o.brew ? '' : ', vide'}</button>`).join('')}</div>` : '') + this.brewState(r) +
      `<h3>Recettes connues</h3><div class="chips">${S.known.map(k => `<button class="chip ${this.mixStyle === k ? 'on' : ''}" data-a="recipe:${k}">${this.mug(k)}${STYLES[k].name}<small>${st[k] ? st[k].n : 0}</small></button>`).join('')}</div>
<h3>Le mélange</h3><div class="mix">${Object.entries(INGREDIENTS).filter(([, d]) => d.v).map(([k, d]) => `<div>${this.ico(k, 30)}${d.name}<span class="stp"><button data-a="mix:${k}:-1" aria-label="Moins de ${d.name}">−</button><span>${rec[k] || 0}</span><button data-a="mix:${k}:1" aria-label="Plus de ${d.name}">+</button></span><small class="${(need[k] || 0) > S.items[k] ? 'no' : ''}">stock ${S.items[k]}${need[k] ? ` / ${need[k]}` : ''}</small></div>`).join('')}</div>
<div class="ax">${AXES.map((a, i) => `<span>${a}</span><div><i style="width:${prof[i] * 10}%"></i>${tgt ? `<u style="left:${tgt[i] * 10}%"></u>` : ''}</div>`).join('')}</div>
<p class="say">${this.said || (err || (known ? `${STYLES[near.style].name}, qualité prévue autour de ${Math.round(Sim.brewQ(r, rec).q)}.` : 'Personne ne sait ce que cela donnera. Goûtez un essai avant de remplir la cuve.'))}</p>
<div class="row">${miss ? `<button class="btn alt" data-a="buymiss">Acheter le manquant ${this.ico('coin', 18)}${miss}</button>` : ''}<button class="btn alt" data-a="taste" title="Consomme une mesure de chaque ingrédient du mélange">Goûter un essai</button></div>
<div class="row stick">${this.sw('repeat', this.repeat, 'Recommencer sans fin')}<button class="btn" data-a="brew" ${err ? 'disabled' : ''}>${r.brew ? 'Prévoir ensuite' : `Brasser ${n} tonneaux`}</button></div>`;
  },
  rumorCost() { return 20 + 15 * (Sim.S.known.length - 2 + Sim.S.hints.length); },
  staffCard(p, mini) {
    const boss = p.role === 'tavernier', fiche = typeof Comptoir !== 'undefined' && Comptoir.fiche ? Comptoir.fiche(p) : ''; return`<div class="card">${this.face(p.role, p.seed)}<span><span class="t">${esc(p.name)}</span><br><span class="d">${ROLES[p.role].name}, talent ${p.skill}/5${boss ? '' : `, ${p.wage} deniers/jour`}<br>${TRAITS[p.trait].name} : ${TRAITS[p.trait].desc}</span></span><span></span>${boss ? '' : `<div class="w" title="Moral">${this.bar(p.moral / 100, p.moral < 30 ? 'r' : 'g')}</div>`}${fiche ? `<div class="w">${fiche}</div>` : ''}${mini || boss ? '' : `<div class="w row"><button class="btn alt" data-a="raise:${p.id}">Augmenter</button>${p.skill < 5 ? `<button class="btn alt" data-a="train:${p.id}" ${p.trained === Sim.S.day ? 'disabled' : ''}>Former ${this.ico('coin', 18)}${Sim.trainCost(p)}</button>` : ''}<button class="btn alt" data-a="fire:${p.id}">${this.sure === p.id ? 'Confirmer' : 'Renvoyer'}</button></div>`}</div>`;
  },
  p_staff(t) {
    const S = Sim.S; const card = p => `<div class="card">${this.face(p.role, p.seed)}<span><span class="t">${esc(p.name)}</span><br><span class="d"><b>${ROLES[p.role].name}</b>, talent ${p.skill}/5, ${p.wage} deniers/jour<br>${ROLES[p.role].desc} ${TRAITS[p.trait].name} : ${TRAITS[p.trait].desc}</span></span><button class="btn" data-a="hire:${p.id}">${this.ico('coin', 18)}${p.wage * 2}</button>${typeof Comptoir !== 'undefined' && Comptoir.fiche ? `<div class="w">${Comptoir.fiche(p)}</div>` : ''}</div>`; const hd =`<p class="note">${Sim.crew().length} employé(s) sur ${Sim.staffCap()} places. Salaires du soir : ${nb(Sim.wages())} deniers.</p>`; return t === 'crew' ? hd + S.staff.map(p => this.staffCard(p)).join('') +
      (Sim.crew().length ? `<button class="btn alt" data-a="feast">Banquet pour l’équipe ${this.ico('coin', 18)}${Sim.feastCost()}</button>` : '') : hd +
      (S.candidates.map(card).join('') || '<p class="note">Plus personne. Revenez demain.</p>');
  },
  p_market(t) {
    const S = Sim.S; return `<p class="note">${Sim.itemCount()} denrées sur ${Sim.itemCap()}. Le stock minimum est racheté chaque heure, au prix du jour.</p><div class="chips">${[5, 10, 25].map(q => `<button class="chip ${this.qty === q ? 'on' : ''}" style="padding-left:12px" data-a="qty:${q}">Par ${q}</button>`).join('')}</div>` +
      Object.entries(INGREDIENTS).filter(([, d]) => d.kind === t).map(([k, d]) => { const p = Sim.priceOf(k), t = p / d.price; return `<div class="card">${this.ico(k, 38)}<span><span class="t">${d.name} : ${S.items[k]}</span><br><span class="d">${p.toLocaleString('fr-FR')} pièce${t < .9 ? ', <b class="good">bon marché</b>' : t > 1.15 ? ', <b class="poor">cher</b>' : ''}</span></span><button class="btn" data-a="buy:${k}" aria-label="Acheter ${this.qty} ${d.name}">${this.ico('coin', 18)}${Math.ceil(p * this.qty)}</button><div class="w row" style="justify-content:space-between"><span class="d">Stock minimum</span><span class="stp"><button data-a="auto:${k}:-5" aria-label="Moins">−</button><span>${S.auto[k]}</span><button data-a="auto:${k}:5" aria-label="Plus">+</button></span></div></div>`; }).join('');
  },
  p_menu(t) {
    const S = Sim.S, st = Sim.aleStock(), line = (k, d, icon, sub, act, on) => `<div class="card ${on ? '' : 'off'}">${icon}<span><span class="t">${d.name}</span><br><span class="d">${sub}</span></span>${this.sw(act, on, '')}<div class="w row" style="justify-content:space-between"><span class="d">${S.price[k] <= d.price * .85 ? 'Prix d’ami' : S.price[k] >= d.price * 1.5 ? 'Seuls les riches paieront' : S.price[k] > d.price * 1.15 ? 'Un peu cher' : 'Prix juste'}</span><span class="stp"><button data-a="price:${k}:-1" aria-label="Baisser">−</button><span>${S.price[k]}</span><button data-a="price:${k}:1" aria-label="Monter">+</button></span></div></div>`;
    const fe = S.fete ? `<p class="say">Ce soir : ${FETES[S.fete].name}. Début à 18 h.</p>` : (S.day < S.feteNext ? `<p class="note">Prochaine soirée possible le jour ${S.feteNext}.</p>` : '') + Object.entries(FETES).filter(([, d]) => d.season === undefined).map(([k, d]) => { const lock = Sim.lock(d); return `<button class="card ${lock || S.coins < d.cost || S.day < S.feteNext || S.min >= 1200 ? 'off' : ''}" data-a="fete:${k}">${this.ico(d.icon, 40)}<span><span class="t">${d.name}</span><br><span class="d">${lock ? lock : d.desc}</span></span>${lock ? this.ico('lock', 26) : this.cost(d.cost)}</button>`; }).join('');
    if (t === 'fete') return `<p class="note">Une soirée à thème tous les trois jours, à partir de 18 h. Les fêtes de saison viennent toutes seules.</p>${this.calendar()}<h3>Donner une soirée</h3>${fe}`; return t === 'ale' ? `<p class="note">Retirez une bière de la carte pour garder ses tonneaux (contrats, visite royale).</p>` + S.known.map(k => line(k, STYLES[k], this.mug(k, 38), (st[k] ? `${st[k].pints} chopes, qualité ${st[k].q}` : 'Épuisée') + '<br>Aimée : ' + (Object.values(PATRONS).filter(p => p.likes.includes(k)).map(p => p.legende ? p.name : p.name.toLowerCase()).join(', ') || 'du roi'), 'tap:' + k, S.tap[k])).join('') :
      Object.entries(DISHES).filter(([, d]) => !d.cadeau || Sim.offert(d.cadeau)).map(([k, d]) => Sim.lock(d) ? `<div class="card off">${this.ico(k, 38)}<span class="t">${d.name}</span><span class="d">${Sim.lock(d)}</span></div>` : line(k, d, this.ico(k, 38), Object.entries(d.need).map(([i, n]) => `${n} ${INGREDIENTS[i].name.toLowerCase()}`).join(', '), 'dish:' + k, S.menu[k])).join('');
  },
  p_deals(t) {
    if (t === 'contest') return this.p_contest(); const S = Sim.S, c = (o, btn, when) => `<div class="card">${this.ico(o.fac, 40)}<span><span class="t">${o.client}</span><br><span class="d">${o.n} tonneau(x) plein(s) de ${STYLES[o.style].name}, qualité ${o.q}+<br>${when}${o.dedit ? `<br><b class="poor">Manqué : −${nb(o.dedit)} deniers et −${Sim.penalty(o).renown} de renommée</b>` : ''}</span></span><span class="cost">${this.ico('coin', 20)}${nb(o.reward * Sim.dealMult())}</span><div class="w row">${btn}</div></div>`;
    return t === 'now' ? (S.contracts.map(o => { const m = Sim.matching(o).length; return c(o, `<span class="d" style="flex:1">${Math.min(m, o.n)} prêt(s) sur ${o.n}</span><button class="btn" data-a="deliver:${o.id}" ${m < o.n ? 'disabled' : ''}>Livrer</button>`, `À livrer avant le soir du jour ${o.due}`); }).join('') || '<p class="say">Aucun contrat signé. Les demandes du jour sont « Au tableau ».</p>') : t === 'board' ? (S.offers.map(o => c(o, `${S.known.includes(o.style) ? '' : '<span class="d" style="flex:1">Bière encore inconnue de vous</span>'}<button class="btn alt" data-a="accept:${o.id}">Signer</button>`, `${o.days} jours pour livrer`)).join('') || '<p class="note">Le tableau est vide. Les grosses commandes sont rares : une tous les deux ou trois jours.</p>') : `<p class="note">À 60 d’estime, chaque relation accorde son avantage.</p>` + Object.entries(FACTIONS).map(([k, f]) => `<div class="card">${this.ico(k, 36)}<span><span class="t">${f.name}</span><br><span class="d">${f.perk}${Sim.perk(k) ? '' : ' (à partir de 60)'}</span></span><b>${Math.round(S.fav[k])}</b><div class="w">${this.bar(S.fav[k] / 100, Sim.perk(k) ? 'g' : '')}</div></div>`).join('');
  },
  ledger(l) { const e = Object.entries(l).filter(x => Math.abs(x[1]) >= 1).sort((a, b) => b[1] - a[1]), m = Math.max(1, ...e.map(x => Math.abs(x[1]))); return `<div class="led">${e.map(([k, v]) => `<div class="${v < 0 ? 'm' : ''}"><span>${k === 'pret' ? 'Prêt' : k[0].toUpperCase() + k.slice(1)}</span><span><i style="width:${Math.max(2, Math.abs(v) / m * 100)}%"></i></span><b>${v > 0 ? '+' : '−'}${nb(Math.abs(v))}</b></div>`).join('') || '<p class="note">Rien encore aujourd’hui.</p>'}</div>`; },
  p_books(t) {
    if (t === 'savoirs') return this.p_savoirs(); const S = Sim.S, h = S.history.slice(-20), mx = Math.max(1, ...h.map(d => Math.max(d.inc, d.exp))), dd = SEASON_DAYS - (S.day - 1) % SEASON_DAYS - 1;
    if (t === 'deeds') return `<p class="note">${S.deeds.length} sur ${DEEDS.length}. Un haut fait sur deux rapporte un point de savoir.</p>${DEEDS.map(d => { const ok = S.deeds.includes(d[0]), v = Math.min(d[4], Math.max(0, d[3](S))); return `<div class="card ${ok ? '' : 'off'}">${this.ico(d[5], 38)}<span><span class="t">${d[1]}</span><br><span class="d">${d[2]}</span></span>${ok ? this.ico('check', 26) : `<b>${nb(v)}/${nb(d[4])}</b>`}</div>`; }).join('')}`;
    return `<h3>Aujourd’hui</h3>${this.ledger(S.ledger)}<p class="note">Ce soir : ${nb(Sim.wages())} de salaires et ${Sim.upkeep()} d’entretien. Taxe ${dd ? `dans ${dd} jour(s)` : 'ce soir'}, environ ${nb(Sim.taxDue())}.</p>` +
      (h.length ? `<h3>Recettes et dépenses</h3><svg class="ch" viewBox="0 0 400 120" preserveAspectRatio="none">${h.map((d, i) => { const w = 400 / Math.max(8, h.length); return `<rect x="${i * w + 2}" y="${116 - d.inc / mx * 108}" width="${w / 2 - 3}" height="${d.inc / mx * 108}" fill="#5b9138"/><rect x="${i * w + w / 2}" y="${116 - d.exp / mx * 108}" width="${w / 2 - 3}" height="${d.exp / mx * 108}" fill="#b32d18"/>`; }).join('')}</svg><p class="note">Recettes en vert, dépenses en rouge, ${h.length} dernier(s) jour(s). Sommet : ${nb(mx)}.</p>` : '') +
      `<h3>L’usurier</h3>${S.loan ? `<p>Vous devez ${S.loan} deniers, à rendre le jour ${S.loanDue}.</p><button class="btn" data-a="repay">Rembourser</button>` : `<p class="note">300 deniers tout de suite, 390 à rendre sous sept jours.</p><button class="btn alt" data-a="borrow">Emprunter 300</button>`}
<h3>Depuis l’ouverture</h3><p class="note">${nb(S.stats.served)} clients servis, ${nb(S.stats.pints)} chopes tirées, ${nb(S.stats.dishes)} plats, ${S.stats.lodged} voyageurs logés, ${S.stats.contracts} contrats honorés, ${S.stats.brawls} bagarres.</p>`;
  },

  /* ---------- fenêtres ---------- */
  // Le fondu d'ouverture ne joue que si rien n'était affiché : sinon la fenêtre semblait se fermer et se rouvrir.
  // La même fenêtre redessinée (on a coché une option) garde en plus sa position et ne réanime rien.
  modal(h, cls) {
    const m = $('modal'), was = !m.hidden, old = was && m.querySelector('.sheet'), name = old && old.getAttribute('aria-label'), sc = old ? old.scrollTop : 0, p0 = old && old.querySelector(':scope>p'), texte = p0 && p0.textContent, f = old && document.activeElement && document.activeElement.dataset.a;
    m.className = cls || ''; m.innerHTML = h; m.hidden = false;
    const s = m.querySelector('.sheet'), meme = !!name && !!s && s.getAttribute('aria-label') === name;
    if (s && was) s.classList.add('stay');
    if (meme) { const p = s.querySelector(':scope>p'); if ((p && p.textContent) === texte) s.classList.add('calme'); s.scrollTop = sc; }
    const b = (meme && f && m.querySelector(`[data-a="${CSS.escape(f)}"]:not([disabled])`)) || m.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true });
  },
  closeModal() { $('modal').hidden = true; $('modal').innerHTML = ''; this.cur = null; },
  sheet(title, body, look, icon) { return `<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="hd">${look ? `<div class="pt who" data-f="${ArtPeople.isFemale(look) ? 1 : 0}">${this.face(look.kind, look.seed, 88)}</div>` : icon ? `<div class="pt">${this.ico(icon, 72)}</div>` : ''}<h2>${title}</h2></div>${body}</div>`; },
  next() {
    const S = Sim.S; if (!this.playing || Game.founding || !$('modal').hidden || !S.queue.length) return; const q = this.cur = S.queue[0], ok = t => `<button class="btn" data-a="ok">${t}</button>`;
    if (q.type === 'chapter') { const c = CHAPTERS[q.n]; this.modal(this.sheet(c.title, `<p>${c.text}</p>${q.coins ? `<div class="got"><span>${this.ico('coin')}+${q.coins}</span><span>${this.ico('renown')}+8</span><span>${this.ico(q.fav)}+10</span></div>` : ''}<ul>${c.goals.map(g => `<li>${g[0]}</li>`).join('')}</ul>${q.n && !S.ancien && unlocksAt(q.n).length ? `<h3>Désormais permis</h3><ul class="neufs">${unlocksAt(q.n).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${q.n ? '' : S.tuto < 0 ? '<h3>Pour ouvrir la taverne</h3><ul><li><b>Bâtir</b> : comptoir, grande salle, brasserie et cave.</li><li><b>Gens</b> : embaucher un brasseur et un serveur.</li><li><b>Cave et cuisine</b> : lancer un brassin.</li></ul><p class="note">Glissez pour vous déplacer, molette ou pincement pour zoomer.</p>' : '<p>Glissez pour vous déplacer, molette ou pincement pour zoomer.</p>'}${ok(q.n ? 'Au travail' : Sim.S.rooms.length ? 'Ouvrir la taverne' : 'Voir le terrain')}`, null, ['mug', 'cuisine', 'chambre', 'star', 'crown', 'cygne', 'calendrier', 'coupe'][q.n])); if (q.n) Sound.play('chapter'); }
    else if (q.type === 'event') { const e = GAME_EVENTS.find(o => o.id === q.id); if (!e) { S.queue.shift(); return; } Sound.play('event'); this.modal(this.sheet(e.title, `<p>${e.text}</p><div class="opts">${e.choices.map((c, i) => `<button data-a="choice:${i}" ${Sim.choiceOk(c) ? '' : 'disabled'}><span>${c.label}</span>${this.needs(c)}</button>`).join('')}</div>`, e.look, e.icon)); }
    else if (q.type === 'rencontre') { if (typeof Rencontres !== 'undefined') Rencontres.ouvrir(q); else S.queue.shift(); }
    else if (q.type === 'day') {
      Sound.play('dayend'); const net = q.inc - q.exp;
      this.modal(this.sheet(`Soir du jour ${q.day}`, `<div class="kp"><div><b class="${net < 0 ? 'n' : ''}">${net >= 0 ? '+' : '−'}${nb(Math.abs(net))}</b>deniers</div><div><b>${q.served}</b>servis</div><div><b class="${q.lost > 5 ? 'n' : ''}">${q.lost}</b>perdus</div><div><b>${q.sat} %</b>de contentement</div></div>${this.bilanClients(q)}${this.ledger(q.ledger)}${q.notes.length ? `<ul>${q.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}${ok('Jour suivant')}`, null, 'moral'));
    }
    else if (q.type === 'voie') { if (Voies.attend(S)) { Sound.play('chapter'); Voies.show(); } else S.queue.shift(); }
    else if (q.type === 'kingcoming') this.modal(this.sheet('Le héraut du roi', `<p>« Oyez ! Sa Majesté soupera chez vous à dix-neuf heures. Elle a grand-soif et peu de patience. » Gardez votre Réserve du Roi au frais.</p>${ok('Sortir les belles chopes')}`, { kind: 'chevalier', seed: 7 }));
    else if (q.type === 'win') { Sound.play('win'); this.modal(this.sheet('Le roi a fini sa chope', `<p>Un silence. Puis il en redemande. Avant l’aube, un parchemin scellé fait de vous le fournisseur officiel de la Couronne. En ${S.day} jours, la bicoque de votre grand-tante est devenue la première taverne du royaume.</p><div class="got"><span>${this.ico('coin')}+3 000</span><span>${this.ico('renown')}+100</span></div><div class="kp"><div><b>${nb(S.stats.served)}</b>clients</div><div><b>${nb(S.stats.pints)}</b>chopes</div><div><b>${S.known.length}/${Object.keys(STYLES).length}</b>bières</div><div><b>${S.rooms.length}</b>salles</div></div>${ok('Continuer la partie')}`, { kind: 'roi', seed: 1 })); }
    else if (q.type === 'lose') { this.modal(this.sheet('La taverne est saisie', `<p>Quatre soirs de dettes, et le bailli a cloué la porte. Vous aurez tenu ${S.day} jours et servi ${nb(S.stats.served)} clients.</p><button class="btn" data-a="new">Recommencer</button>`, null, 'skull')); }
    else if (q.type === 'feast') { Sound.play('horn'); const f = FETES[q.k]; this.modal(this.sheet(f.name, `<p>${f.desc}</p><p>La fête bat son plein à partir de 18 h. Prévoyez des tonneaux.</p>${ok('Que la fête commence')}`, null, f.icon)); }
    else if (q.type === 'contest') { Sound.play(q.rk ? 'event' : 'win'); if (!q.rk) Fx.confetti(0, -160, 700); this.modal(this.sheet(['La coupe est à vous !', 'Deuxième place', 'Troisième place', 'Dernière place'][q.rk], `<p>Votre tonneau (${STYLES[q.style].name}) a été goûté, regoûté, puis longuement discuté.</p><div class="led">${q.l.map((x, i) => `<div class="big3"><span>${x[2] ? `<b>${x[0]}</b>` : x[0]}</span><span><i style="width:${Math.min(100, x[1])}%${x[2] ? ';background:var(--red)' : ''}"></i></span><b>${x[1]}</b></div>`).join('')}</div>${q.coins ? `<div class="got">${q.rk ? '' : `<span>${this.ico('coupe')}Une coupe</span><span>${this.ico('grimoire')}+1 savoir</span>`}<span>${this.ico('coin')}+${q.coins}</span><span>${this.ico('renown')}+${q.renown}</span></div>` : '<p>Le Cygne d’Argent vous envoie une carte de condoléances. Elle est très bien écrite.</p>'}${ok(q.rk ? 'On fera mieux' : 'Lever sa chope')}`, null, 'coupe')); }
    else if (q.type === 'legend') { Sound.play('win'); this.modal(this.sheet('La légende du Sanglier', `<p>Le Cygne d’Argent a fermé. Son patron est venu demander du travail, et vous lui avez tendu un tablier. Ce soir, dans tout le royaume, on commande « comme au Sanglier ». Votre grand-tante prétend qu’elle l’avait toujours su.</p><div class="got"><span>${this.ico('coin')}+10 000</span></div><div class="kp"><div><b>${S.day}</b>jours</div><div><b>${nb(S.stats.served)}</b>clients</div><div><b>${S.stats.cups}</b>coupes</div><div><b>${S.relics.length}/8</b>reliques</div></div>${ok('Continuer pour le plaisir')}`, { kind: 'tante', seed: 3 })); }
    else if (q.type === 'host') this.modal(this.hostSheet(q));
    else if (q.type === 'quest') { Sound.play(q.relic ? 'relic' : 'page'); this.modal(this.questSheet(q)); }
    else S.queue.shift();
  },
  // Le soir : pourquoi des clients sont partis (le total égale « perdus ») et ce qui a manqué au contentement des autres
  bilanClients(q) {
    const P = { dry: 'faute de bière à leur goût', cher: 'rebutés par vos prix', full: 'faute de place', slow: 'lassés d’attendre', fight: 'chassés par une bagarre', close: 'surpris par la fermeture' };
    const l = Object.entries(q.perdus || {}).filter(x => x[1]).map(([k, v]) => `${v} ${P[k] || P.close}`), reste = q.lost - Object.values(q.perdus || {}).reduce((a, v) => a + v, 0); if (reste > 0) l.push(`${reste} pour d’autres raisons`);
    const W = { qualite: 'bière ou plats ordinaires (brasseur et cuisinier plus habiles)', gout: 'pas leur bière favorite (variez la carte)', attente: 'service trop lent', prix: 'prix jugés élevés', sale: 'salle sale (valet, ou touchez les taches)', confort: 'salle sans confort (salle agrandie, musique, tapisseries)' };
    const g = Object.entries(q.why || {}).filter(x => x[1] >= 1.5).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return (l.length ? `<p><b>Partis sans consommer :</b> ${l.join(', ')}.</p>` : '') + (q.served && g.length ? `<p><b>Ce qui a freiné le contentement :</b></p><ul>${g.map(([k, v]) => `<li>${W[k]} : −${Math.round(v)} %</li>`).join('')}</ul>` : '');
  },
  needs(c) { let h = '';if (c.needCoins) h += this.cost(c.needCoins); for (const k in c.needItem || {}) h += `<span class="cost ${Sim.S.items[k] < c.needItem[k] ? 'no' : ''}">${this.ico(k, 22)}${c.needItem[k]}</span>`; if (c.needRole) h += `<span class="cost">${ROLES[c.needRole].name}</span>`; return h; },
  gameMenu() { this.cur = null; if (Sim.S.lecon) return this.modal(this.sheet('Pause', `<div class="opts"><button data-a="ok">Reprendre</button>${this.sw('big', this.big, 'Grand texte')}<button data-a="coursmenu">Choisir une autre leçon</button><button data-a="coursquit">Quitter la leçon</button></div><p class="note">Taverne d’essai : rien n’est enregistré.</p>`, null, 'gear')); this.modal(this.sheet('Pause', `<div class="opts"><button data-a="ok">Reprendre</button>${Sim.S.tuto >= 0 ? '<button data-a="passer">Passer le tuto</button>' : ''}<label class="vol">Musique<input type="range" id="vm" min="0" max="100" value="${this.music ? Math.round(this.vm * 100) : 0}"></label><label class="vol">Bruitages<input type="range" id="vs" min="0" max="100" value="${this.sfx ? Math.round(this.vs * 100) : 0}"></label>${this.sw('big', this.big, 'Grand texte')}<button data-a="help">Comment jouer</button>${Appli.boutonPlein()}${Appli.bouton()}<button data-a="parties">Mes parties et codes de sauvegarde</button><button data-a="new">Nouvelle partie</button>${Sim.S.tuto >= 0 ? '' : '<button data-a="restart">Recommencer de zéro, sans tuto</button>'}</div><p class="note">La partie s’enregistre seule dans ce navigateur, dans l’emplacement ${Parties.n}.</p>`, null, 'gear')); },
  help() { this.modal(this.sheet('Tenir taverne', `<button class="btn" data-a="coursmenu">Apprendre en jouant, pas à pas</button><button class="btn alt" data-a="guide:0">Aide-mémoire à lire</button><h3>Les quatre menus</h3><ul><li><b>Bâtir</b> : salles, décor, façade et chantiers du bourg. Touchez une salle de la maison pour la déplacer, la transformer, l’améliorer ou la démolir.</li><li><b>Cave et cuisine</b> : brasser, choisir la carte et les prix, acheter au marché, surveiller les réserves.</li><li><b>Gens</b> : l’équipe, les habitués, les expéditions, les dés et les rumeurs.</li><li><b>Affaires</b> : contrats, concours, comptes, savoirs et hauts faits.</li></ul><p class="note">Chaque menu et chaque onglet apparaît quand vous en avez besoin.</p><h3>Dans la taverne</h3><ul><li>Une tache se nettoie d’un toucher, une bagarre se calme en trois, un voleur s’attrape.</li><li>Un client qui attend trop s’en va fâché : il faut assez de serveurs.</li><li>Salaires chaque soir, taxe tous les sept jours.</li></ul><h3>Clavier</h3><p>Espace pour la pause, 1 à 3 pour la vitesse, Échap pour fermer, F pour la vue du dehors. B salles, R brasser, C carte, P prix, M marché, I réserves, E équipe, H habitués, U rumeurs, O contrats, G comptes, V façade.</p><button class="btn" data-a="ok">Compris</button>`, null, 'book')); },
  newGame() { this.modal(this.sheet('Nouvelle partie', `<h3>Difficulté</h3><div class="opts">${Object.entries(LEVELS).map(([k, l]) => `<button data-a="level:${k}" class="${this.level === k ? 'sel' : ''}" aria-pressed="${this.level === k}"><span>${l.name}<br><small>${l.desc}</small></span>${this.level === k ? this.ico('check', 24) : ''}</button>`).join('')}</div><h3>La leçon de grand-tante Aliénor</h3><div class="seg">${[[1, 'Avec le tuto'], [0, 'Sans le tuto']].map(([v, t]) => `<button data-a="lecon:${v}" class="${this.lecon === v ? 'on' : ''}" aria-pressed="${this.lecon === v}">${t}</button>`).join('')}</div><p class="note">${this.lecon ? 'Vous partez d’un terrain nu ; elle vous guide jusqu’au premier client. Vous pourrez passer le tuto à tout moment.' : 'Vous partez d’un terrain nu, avec de quoi bâtir et embaucher, et deux tonneaux offerts par les voisins.'}</p><div class="row"><button class="btn" data-a="begin">Commencer</button>${this.playing && Sim.S.over ? '' : '<button class="btn alt" data-a="pback">Retour</button>'}</div>`, null, 'mug')); }, level: 'normal',
  title(has) { this.modal(`<div class="ttl"><h1>Au Sanglier Couronné</h1><p>Brassez, bâtissez, servez. Un jour, le roi poussera votre porte.</p><div class="row">${has ? `<button class="btn" data-a="continue">Continuer, jour ${has}</button>` : ''}<button class="btn ${has ? 'alt' : ''}" data-a="new">Nouvelle partie</button><button class="btn alt" data-a="parties">Mes parties</button>${Appli.bouton('btn alt')}</div></div>`, 'title'); }
};

/* ---------- actions ---------- */
const ACT = {
  speed: v => { UI.speed = +v; UI.build = null; UI.moving = 0; }, menu: () => UI.gameMenu(), installer: () => Appli.installer(), plein: () => Appli.basculer(), goals: () => { UI.goalsOpen = !UI.goalsOpen; }, tab: t => UI.open(t), cat: c => UI.openCat(c), page: id => { const S = Sim.S, d = DOCK.find(d => d.k === (S.explain || [])[0]); UI.openPage(id); if (d && d.page === id && S.tuto < 0) ACT.vu(); }, close: () => UI.close(), cancel: () => { UI.build = null; UI.moving = 0; },
  res: () => UI.openPage('res'), prix: () => UI.openPage('prix'), rumeurs: () => UI.openPage('rumeurs'), ext: () => UI.openPage('facade'),
  fbuy: k => Exterieur.acheter(k),
  fstyle: (cat, v) => UI.res(Exterieur.choisir(cat, v)),
  facade: () => { UI.close(); UI.build = null; UI.moving = 0; Exterieur.basculer(); Game.fit(); },
  // passer le tuto, avec confirmation
  passer: ok => {
    if (ok) { UI.cur = null; UI.closeModal(); return Tuto.skip(); }
    UI.cur = null; UI.modal(UI.sheet('Passer le tuto ?', `<p>Vous jouerez tout de suite, avec la bourse et les droits que la leçon vous aurait donnés. Ce qui n’est pas encore bâti restera à bâtir.</p><div class="row"><button class="btn" data-a="passer:oui">Oui, passer le tuto</button><button class="btn alt" data-a="ok">Continuer la leçon</button></div>`, { kind: 'tante', seed: 3 }));
  },
  lecon: v => { UI.lecon = +v; UI.newGame(); },
  voir: () => { const S = Sim.S, d = DOCK.find(d => d.k === (S.explain || [])[0]); if (!d) return; ACT.vu(); UI.openPage(d.page); },
  next: () => { UI.nextOpen = !UI.nextOpen; },
  vu: () => { const S = Sim.S, k = (S.explain || []).shift(); if (k) (S.vus = S.vus || []).push(k); UI.unlockAt = Date.now(); Sound.play('page'); },
  restart: ok => {
    if (ok) { UI.cur = null; return Game.restart(); }
    UI.cur = null; UI.modal(UI.sheet('Recommencer de zéro ?', `<p>La taverne actuelle sera effacée. Vous repartez d’un terrain nu, avec le même nom et le même blason, sans la leçon de votre grand-tante.</p><div class="row"><button class="btn" data-a="restart:oui">Oui, tout recommencer</button><button class="btn alt" data-a="ok">Non, je la garde</button></div>`, null, 'hammer'));
  },
  undo: () => UI.res(Sim.undo(), 'Chantier annulé', 'sweep'), morphing: () => { UI.morph = !UI.morph; const p = $('pb'); if (p) p.scrollTop = 0; },
  morph: (id, k) => { const r = Sim.room(+id); if (UI.res(Sim.morph(r, k), 'Salle transformée en ' + ROOMS[k].name)) { UI.morph = false; UI.html.panel = ''; } },
  place: k => { const S = Sim.S; if (Sim.lock(ROOMS[k])) return UI.res(Sim.lock(ROOMS[k])); if (S.coins < Sim.buildCost(k)) return UI.res('Pas assez de deniers'); if (!Sim.spots(k).length) return UI.res('Aucun emplacement possible pour cette salle'); UI.close(); UI.indoors(); UI.moving = 0; UI.build = k; Game.fit(); },
  work: k => { if (UI.res(Works.buy(k), WORKS[k].name + ' : le chantier commence', 'build')) UI.close(); }, decor: k => UI.res(Sim.buyDecor(k), DECOR[k].name + ' : installé', 'build'),
  up: id => { const r = Sim.room(+id); UI.res(Sim.upgrade(r), `${ROOMS[r.type].name} : niveau supérieur`); },
  demolish: id => { if (UI.sure !== +id) { UI.sure = +id; return; } UI.sure = 0; if (UI.res(Sim.demolish(Sim.room(+id)), 'Salle démolie')) UI.close(); },
  bulk: k => UI.res(Sim.sellBulk(k), '', 'coin'), gobrew: id => { UI.brewery = +id; UI.sub.brew = 'vat'; UI.tab = ''; UI.open('brew'); }, brewery: id => { UI.brewery = +id; const r = Sim.room(+id); if (r.plan) { UI.mix = { ...r.plan.rec }; UI.repeat = r.plan.repeat; UI.mixStyle = Sim.nearest(UI.mix).style; } },
  recipe: k => { UI.mix = { ...Sim.S.recipes[k] }; UI.mixStyle = k; UI.said = ''; },
  mix: (k, d) => { UI.mix[k] = clamp((UI.mix[k] || 0) + +d, 0, 9); if (!UI.mix[k]) delete UI.mix[k]; UI.said = ''; },
  repeat: () => { UI.repeat = !UI.repeat; const r = Sim.room(UI.brewery); if (r && r.plan) r.plan.repeat = UI.repeat; },
  buymiss: () => { const r = Sim.room(UI.brewery), need = Sim.need(UI.mix, r.level + 1); UI.res(Sim.buyMissing(need), '', 'coin'); },
  brew: () => { const r = Sim.room(UI.brewery); if (r.brew) { r.plan = { rec: { ...UI.mix }, repeat: true }; UI.repeat = true; UI.toast('Cette recette suivra le brassin en cours'); return; } UI.res(Sim.startBrew(r, UI.mix, UI.repeat), 'Le brassin est lancé'); },
  taste: () => {
    const t = Sim.taste(UI.mix); if (t.err) return UI.res(t.err); Sound.play('pour');
    const vers = (axe, plus) => `${plus ? 'plus' : 'moins'} ${['de force', 'd’amertume', 'de douceur', 'd’arôme', 'de corps'][axe]}`;
    if (t.style) { UI.mixStyle = t.style; UI.said = t.fresh ? `Une nouvelle bière : ${STYLES[t.style].name} !` : `C’est de la ${STYLES[t.style].name}, déjà dans vos recettes${t.d < .15 ? ', parfaite.' : ' (pour la parfaire, visez les repères bleu foncé).'}${t.neuf ? ` Pour du neuf, continuez avec ${vers(t.neuf.axis, t.neuf.more)}.` : ''}`; return; }
    if (t.later !== undefined) { UI.said = `Il y a là quelque chose de grand, mais votre maison n’a pas encore le métier pour le réussir (chapitre ${t.later + 1}).`; UI.mixStyle = ''; return; }
    if (t.none) { UI.said = 'Rien de neuf à trouver pour l’instant.'; return; }
    UI.said = `${t.d < 1.9 ? 'Brûlant, vous y êtes presque.' : t.d < 3 ? 'Vous chauffez.' : t.d < 4.5 ? 'Tiède. On sent une idée.' : 'Glacial. Le chien n’en veut pas.'} Il faudrait ${vers(t.axis, t.more)}.`; UI.mixStyle = '';
  },
  rumor: () => { const c = UI.rumorCost(), S = Sim.S; if (S.coins < c) return UI.res('Pas assez de deniers'); Sim.pay(c, 'divers'); Sim.apply({ hint: true }); const k = S.hints[S.hints.length - 1]; UI.said = `${STYLES[k].name} : ${STYLES[k].hint}`; Sound.play('page'); },
  hire: id => UI.res(Sim.hire(+id), 'Bienvenue dans l’équipe'), raise: id => { Sim.raise(+id); Sound.play('coin'); }, fire: id => { if (UI.sure !== +id) { UI.sure = +id; return; } UI.sure = 0; Sim.fire(+id); }, feast: () => UI.res(Sim.feast(), 'L’équipe trinque à votre santé', 'levelup'),
  qty: q => { UI.qty = +q; }, buy: k => UI.res(Sim.buy(k, UI.qty), '', 'coin'), auto: (k, d) => { Sim.S.auto[k] = clamp(Sim.S.auto[k] + +d, 0, 100); }, price: (k, d) => { const b = (STYLES[k] || DISHES[k]).price; Sim.S.price[k] = clamp(Sim.S.price[k] + +d, 1, b * 3); },
  tap: k => { Sim.S.tap[k] = !Sim.S.tap[k]; }, dish: k => { Sim.S.menu[k] = !Sim.S.menu[k]; },
  accept: id => UI.res(Sim.accept(+id), 'Contrat signé', 'page'), deliver: id => UI.res(Sim.deliver(+id), ''), borrow: () => UI.res(Sim.borrow(), '300 deniers en poche', 'coin'), repay: () => UI.res(Sim.repay(), 'Dette effacée', 'coin'),
  tohire: () => { UI.sub.staff = 'hire'; UI.open('staff'); }, gold: () => { UI.sub.books = 'money'; UI.open('books'); }, sub: (t, k) => { UI.sub[t] = k; UI.html.panel = ''; Sound.play('page'); }, big: () => { UI.big = !UI.big; Game.bigText(); Game.prefs(); UI.gameMenu(); },
  learn: k => UI.res(Sim.learn(k)), treat: k => UI.res(Sim.treat(k), 'Santé !', 'pour'), quest: k => { if (k && Sim.S.renown < QUESTS[k].renown) return UI.res('Renommée insuffisante'); UI.quest = k; UI.team = []; const p = $('pb'); if (p) p.scrollTop = 0; },
  team: id => { id = +id; if (UI.team.includes(id)) UI.team = UI.team.filter(i => i !== id); else if (UI.team.length < 3) UI.team.push(id); else UI.res('Trois aventuriers au plus'); }, qfood: () => { UI.food = !UI.food; }, qkeg: () => { UI.keg = !UI.keg; }, send: () => { if (UI.res(Sim.sendQuest(UI.quest, UI.team, UI.food, UI.keg))) { UI.quest = ''; UI.team = []; } },
  enter: k => UI.res(Sim.enterContest(k), 'Tonneau inscrit au concours', 'seal'), dice: b => Dice.start(+b), droll: () => Dice.throwDice(), dpick: i => Dice.pick(+i), dall: () => Dice.all(), dbank: () => Dice.bank(), dquit: () => Dice.quit(),
  ok: () => { if (Dice.g) return Dice.quit(); const q = UI.cur; if (q) Sim.S.queue.shift(); UI.sure = 0; UI.closeModal(); if (q && q.type === 'day') Game.save(); UI.next(); },
  choice: i => { const e = GAME_EVENTS.find(o => o.id === UI.cur.id), c = e.choices[+i]; if (!Sim.choiceOk(c)) return; if (UI.cur.done) return; UI.cur.done = true; const r = Sim.choose(c); UI.modal(UI.sheet(e.title, `<p>${r.text}</p>${r.got.length ? `<div class="got">${r.got.map(([k, t]) => `<span>${UI.ico(k)}${esc(t)}</span>`).join('')}</div>` : ''}<button class="btn" data-a="ok">Continuer</button>`, e.look, e.icon)); },
  help: () => UI.help(),
  continue: () => Game.start(Game.stored()),
  level: k => { UI.level = k; UI.newGame(); }, tuto: () => Tuto.next(),
  fete: k => { if (UI.res(Sim.throwParty(k), FETES[k].name + ' : c’est annoncé au village', 'horn')) UI.draw(true); }, train: id => UI.res(Sim.train(+id), '', 'page'),
  move: id => { const r = Sim.room(+id), e = Sim.canMove(r); if (e) return UI.res(e); UI.close(); UI.indoors(); UI.moving = r.id; UI.build = r.type; Game.fit(); },
  zoom: d => { Game.zoom(Game.W / 2, Game.H / 2, d === '+' ? 1.3 : 1 / 1.3); }, recenter: () => Game.fit()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, ...p] = b.dataset.a.split(':'); if (!ACT[a]) return; if (!Tuto.allows(a, p)) { Sound.play('error'); UI.toast('Une chose à la fois : suivons d’abord la leçon.', true); return; } if (!['demolish', 'fire'].includes(a)) UI.sure = 0; Sound.unlock(); Sound.play('click'); ACT[a](...p); UI.draw(true); });
document.addEventListener('input', e => { const v = e.target.value / 100; if (e.target.id === 'vm') { UI.vm = v; UI.music = v > 0; } else if (e.target.id === 'vs') { UI.vs = v; UI.sfx = v > 0; } else return; Game.volumes(); Game.prefs(); });
document.addEventListener('change', e => { if (e.target.id === 'vs') Sound.play('coin'); });
document.addEventListener('pointerdown', () => { UI.down = true; }, true); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { UI.down = false; }, 30), true);
