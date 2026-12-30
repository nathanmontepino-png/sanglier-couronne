// Comptoir : ressources, prix de vente, talents de l'équipe, fondation (nom et blason) et carnet des rumeurs.
const Comptoir = (() => {
  const NOM = 'Au Sanglier Couronné';
  const BLASON = () => ({ nom: NOM, champ: '#8d2313', meuble: '#e8b23a', bete: 'sanglier' });
  const CHAMPS = [['#8d2313', 'gueules'], ['#22406e', 'azur'], ['#2f5a3a', 'sinople'], ['#241a1c', 'sable'], ['#5b2a5e', 'pourpre'], ['#a8631c', 'tanné']];
  const MEUBLES = [['#e8b23a', 'or'], ['#eee8da', 'argent'], ['#c4492f', 'vermillon'], ['#7fb0d8', 'ciel'], ['#3a2a22', 'ombre']];
  const BETES = { sanglier: 'Sanglier', cerf: 'Cerf', coq: 'Coq', loup: 'Loup', ours: 'Ours' };
  const NOMS = [NOM, 'La Corne d’Étain', 'Le Cerf qui Chante', 'À la Chope Penchée', 'Le Coq Matinal', 'La Patte d’Ours', 'Le Loup Repu', 'Au Tonneau Bavard', 'La Lanterne du Gué', 'Aux Trois Soifs'];

  /* ---------- blason ---------- */
  // Têtes vues de face, dessinées par moitié puis mises en miroir (repère 100 × 116, axe x = 50)
  const P = d => new Path2D(d);
  function bete(x, k, col) {
    const INK = '#1c1210', moitie = fn => { fn(); x.save(); x.translate(100, 0); x.scale(-1, 1); fn(); x.restore(); };
    const forme = (d, c = col) => { x.fillStyle = c; x.fill(P(d)); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(P(d)); };
    const oeil = (cx, cy) => { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, cy, 3, 2.2, .4, 0, 7); x.fill(); };
    x.lineJoin = x.lineCap = 'round';
    if (k === 'sanglier') {
      moitie(() => forme('M36,42 L18,24 Q16,44 28,54 Z'));
      forme('M50,34 Q72,34 76,56 Q78,72 66,82 Q62,94 50,94 Q38,94 34,82 Q22,72 24,56 Q28,34 50,34 Z');
      forme('M42,36 L46,24 L50,34 L54,24 L58,36 Z');
      moitie(() => { forme('M36,76 Q24,76 22,58 Q30,68 40,68 Z', '#fbf3dc'); oeil(37, 55); });
      forme('M50,66 Q66,66 66,79 Q66,90 50,90 Q34,90 34,79 Q34,66 50,66 Z');
      x.fillStyle = INK; for (const cx of [43, 57]) { x.beginPath(); x.ellipse(cx, 79, 3.4, 5, 0, 0, 7); x.fill(); }
    } else if (k === 'cerf') {
      moitie(() => {
        const bois = 'M42,46 Q34,36 24,34 Q14,30 16,14 M24,34 Q24,24 30,16 M17,24 L8,18 M33,38 Q38,30 40,20';
        x.strokeStyle = INK; x.lineWidth = 8; x.stroke(P(bois)); x.strokeStyle = col; x.lineWidth = 4.5; x.stroke(P(bois));
        forme('M38,52 Q24,44 18,52 Q26,62 40,60 Z');
      });
      forme('M50,42 Q66,42 66,58 Q64,72 58,88 Q56,98 50,98 Q44,98 42,88 Q36,72 34,58 Q34,42 50,42 Z');
      moitie(() => oeil(41, 62));
      x.fillStyle = INK; x.beginPath(); x.ellipse(50, 91, 7, 4.5, 0, 0, 7); x.fill();
    } else if (k === 'coq') {
      forme('M62,66 Q92,58 84,24 Q78,44 68,46 Q88,30 70,20 Q72,36 58,52 Z');
      forme('M34,30 Q30,16 38,20 Q40,10 46,18 Q54,12 52,28 Z', '#d8432b');
      forme('M30,42 Q30,26 42,26 Q56,28 52,46 Q52,54 60,58 Q76,62 72,74 Q66,90 48,88 Q28,86 28,64 Q28,56 34,50 Z');
      forme('M31,36 L16,42 L31,47 Z', '#e8a53c'); forme('M32,47 Q24,60 34,58 Q38,54 36,47 Z', '#d8432b'); oeil(40, 37);
      x.strokeStyle = INK; x.lineWidth = 2; x.stroke(P('M42,66 Q52,80 66,68 M48,66 Q56,74 66,66'));
      x.lineWidth = 5; x.stroke(P('M45,87 L42,100 L34,102 M42,100 L46,103 M58,86 L60,99 L52,102 M60,99 L66,102'));
    } else if (k === 'loup') {
      moitie(() => { forme('M32,48 L24,14 L46,34 Z'); });
      forme('M50,32 Q68,32 74,50 L84,62 L72,64 L76,74 L62,74 Q58,96 50,96 Q42,96 38,74 L24,74 L28,64 L16,62 L26,50 Q32,32 50,32 Z');
      moitie(() => { x.fillStyle = INK; x.fill(P('M34,52 L46,58 L38,60 Z')); x.fill(P('M31,30 L29,22 L38,33 Z')); });
      x.strokeStyle = INK; x.lineWidth = 2; x.stroke(P('M46,58 L43,82 M54,58 L57,82 M50,88 L50,93'));
      x.fillStyle = INK; x.beginPath(); x.ellipse(50, 85, 7, 4.5, 0, 0, 7); x.fill();
    } else {
      moitie(() => { forme('M32,44 Q16,40 18,28 Q24,18 36,26 Q42,32 40,40 Z'); x.fillStyle = INK; x.beginPath(); x.arc(27, 31, 4.5, 0, 7); x.fill(); });
      forme('M50,28 Q76,28 80,56 Q82,92 50,94 Q18,92 20,56 Q24,28 50,28 Z');
      moitie(() => oeil(36, 54));
      forme('M50,60 Q68,62 66,76 Q62,88 50,88 Q38,88 34,76 Q32,62 50,60 Z', '#f3e6c4');
      x.fillStyle = INK; x.beginPath(); x.ellipse(50, 68, 8, 5.5, 0, 0, 7); x.fill();
      x.strokeStyle = INK; x.lineWidth = 2; x.stroke(P('M50,72 L50,79 Q44,84 40,79 M50,79 Q56,84 60,79'));
    }
  }
  const ECU = 'M5,5 H95 V52 Q95,92 50,113 Q5,92 5,52 Z';

  /* ---------- équipe : un talent par niveau ---------- */
  const TALENTS = {
    serveur: ['Apprenti de salle', 'Deux chopes par main', 'Pas feutré', 'Plateau des grands soirs', 'Maître de salle'],
    tavernier: ['Héritier', 'Poignet solide', 'Œil partout', 'Grand plateau', 'Âme de la maison'],
    brasseur: ['Touilleur', 'Nez fin', 'Maître du feu', 'Palais sûr', 'Maître-brasseur'],
    cuisinier: ['Marmiton', 'Main au sel', 'Feux croisés', 'Saucier', 'Queux du roi'],
    valet: ['Balai neuf', 'Coin des coins', 'Chiffon vif', 'Œil de lynx', 'Majordome'],
    barde: ['Trois accords', 'Voix posée', 'Refrain tenace', 'Salle suspendue', 'Légende du luth'],
    garde: ['Gros bras', 'Voix qui porte', 'Poigne calme', 'Regard de pierre', 'Capitaine']
  };
  const pc = v => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))} %`;
  function effet(role, n) { // ce que vaut le niveau n, d'après les règles du jeu
    const ardeur = .8 + .14 * n;
    if (role === 'serveur' || role === 'tavernier') return `${3 + (n >> 1)} commandes par tournée`;
    if (role === 'brasseur') return `qualité de bière +${n * 7}`;
    if (role === 'cuisinier') return `qualité des plats ${42 + n * 8}, cuisson ${pc(ardeur / .94 - 1)}`;
    if (role === 'valet') return `nettoie une tache en ${Math.round(60 / ardeur) / 10} s`;
    if (role === 'barde') return `jusqu’à +${Math.round(n * 2.4)} % de clients par son seul talent`;
    return `calme une bagarre en ${Math.round(40 / ardeur) / 10} s`;
  }

  /* ---------- rumeurs ---------- */
  const SORTES = {
    route: { nom: 'Route', icon: 'cart', col: '#8a5c10', qui: 'marchands et voyageurs', l: ['Un convoi d’orge s’est renversé au gué. Le charretier brade tout avant que ça germe.', 'Le péage du pont ferme les yeux le mardi, et parfois les deux.', 'Un marchand de sel jure avoir vu une charrette tirée par des oies.', 'La foire d’Aiguebelle a trop de miel et pas assez de pots.', 'Un colporteur vend la même mule pour la troisième fois.', 'Sur la route du sel, on échange les épices contre des chansons.', 'Le maire de Pontaubert taxe désormais les ornières.', 'Un chariot de pommes attend au carrefour que son maître dessoûle.'] },
    chateau: { nom: 'Château', icon: 'crown', col: '#8d2313', qui: 'soldats, chevaliers et nobles', l: ['La baronne fait goûter sa bière à son chien. Le chien a démissionné.', 'Le sénéchal cherche une table discrète pour ses jours de régime.', 'On dit que le duc dort avec son heaume, à cause d’un pigeon.', 'La garde parie sur la moustache du capitaine : gauche ou droite ?', 'Le prince a perdu un tournoi contre une oie et exige la revanche.', 'La comtesse renvoie son échanson : il goûtait trop.', 'Le héraut est enroué, les annonces se font en mimant.', 'On a vu le trésorier compter deux fois la même bourse, avec le sourire.'] },
    foret: { nom: 'Forêt', icon: 'jardin', col: '#3f6b26', qui: 'bûcherons, chasseurs et gens des bois', l: ['Sous le chêne fendu, la terre sonne creux.', 'Les champignons du val font chanter. Faux. Enfin, un peu.', 'Un sanglier porte une couronne de ronces et salue les passants.', 'La meunière des bois échange ses secrets contre des croûtes.', 'Un bûcheron jure qu’un hibou lui a dicté une recette.', 'Les loups du val évitent désormais la chanson du père Grognard.', 'On a trouvé des bottes en haut d’un sapin. Personne ne réclame.', 'La source aux fées donne de l’eau tiède le jeudi.'] },
    cloitre: { nom: 'Cloître', icon: 'book', col: '#22406e', qui: 'moines et pèlerins', l: ['Frère Bénitier a caché un grimoire de brassage derrière les vêpres.', 'La cloche de l’abbaye sonne faux depuis qu’on y a rangé un fromage.', 'Un pèlerin assure que la source de la côte rend la mousse éternelle.', 'Les moines ont fait vœu de silence, sauf à propos de la cave du prieur.', 'Une enluminure montre un moine tenant trois chopes. On l’a canonisé de justesse.', 'Le sacristain sonne matines à midi : longue nuit.', 'Une relique de houblon fait des miracles, surtout sur la soif.', 'La sœur herboriste cherche un goûteur courageux.'] }
  };
  const ORIGINE = { marchand: 'route', ambassadeur: 'route', noble: 'chateau', chevalier: 'chateau', soldat: 'chateau', roi: 'chateau', moine: 'cloitre', pelerin: 'cloitre', paysan: 'foret', bucheron: 'foret', nain: 'foret', sorciere: 'foret', aventurier: 'foret' };
  const CHRONIQUE = [
    ['La grand-tante et le marcassin', 'Trois murmures se recoupent : votre grand-tante a jadis recueilli un marcassin égaré et l’a nourri à la petite bière. Depuis, la maison porte chance. Ou des puces.', 'coins', 80],
    ['La couronne de la mare', 'La couronne du sanglier serait un cercle de tonneau repêché dans la mare. Personne n’a osé le dire au sanglier. Les curieux accourent.', 'renown', 20],
    ['Le registre des ardoises', 'Derrière une poutre, un vieux registre : la moitié du bourg doit encore à boire à la maison. Certains paient, par honneur ou par peur.', 'coins', 220],
    ['Le serment des quatre chemins', 'Marchands, soldats, moines et bûcherons avaient juré de ne jamais se battre sous ce toit. Vous faites graver le serment. On en parle loin.', 'renown', 45],
    ['Le retour du Couronné', 'Un soir de brume, un énorme sanglier gratte à la porte, renifle la cuve, hoche le groin et repart. Sous sa trace : une bourse, et une histoire que l’on chantera longtemps.', 'coins', 600]
  ];
  // coût : n rumeurs d'une sorte, ou 'divers' = n sortes différentes, ou 'libre' = n rumeurs quelconques
  const USAGES = [
    { k: 'crieur', nom: 'Payer le crieur avec des potins', d: 'Il les clame sur la place : un quart de clients en plus jusqu’à demain matin.', sorte: 'libre', n: 2 },
    { k: 'aubaine', nom: 'Courir à l’aubaine', d: 'Trois denrées à moitié prix jusqu’à ce soir.', sorte: 'route', n: 2 },
    { k: 'cour', nom: 'Souffler un mot à la cour', d: 'La bonne histoire au bon seigneur : de la renommée.', sorte: 'chateau', n: 2 },
    { k: 'fouille', nom: 'Aller creuser sous le chêne', d: 'Une bourse, un vieux fût plein… ou une botte.', sorte: 'foret', n: 2 },
    { k: 'grimoire', nom: 'Fouiller derrière les vêpres', d: 'L’indice d’une bière inconnue, ou un point de savoir.', sorte: 'cloitre', n: 2 },
    { k: 'chronique', nom: 'Recouper pour la Chronique', d: 'Trois rumeurs de trois sortes : un chapitre de la légende de la maison.', sorte: 'divers', n: 3 }
  ];
  const hasard = l => l[Math.random() * l.length | 0];

  return {
    onglet: 'ressources', res: 'bourse', dit: '', f: null, choix: null, acc: 0,

    /* ---------- état ---------- */
    etat(S = Sim.S) {
      const c = S.cpt || (S.cpt = {});
      if (!c.tarifs) c.tarifs = {}; if (!c.rumeurs) c.rumeurs = []; if (!c.autres) c.autres = [];
      for (const k of ['chronique', 'jour', 'recu']) if (!c[k]) c[k] = 0;
      return c;
    },
    base(S = Sim.S) {
      S.blason = this.choix ? { ...this.choix } : S.blason || BLASON(); if (this.choix) { S.name = this.choix.nom; this.choix = null; } this.etat(S);
    },
    load(S = Sim.S) { if (!S.blason) S.blason = { ...BLASON(), nom: S.name || NOM }; this.etat(S); },
    nouveauJour() { this.purge(); this.acc = 0; },
    tick(dt) { // de temps en temps, la salle commente les prix
      this.acc += dt; if (this.acc < 110) return; this.acc = 0; const S = Sim.S; if (typeof UI === 'undefined' || !UI.playing) return;
      const l = this.carte().map(([cat, id]) => ({ cat, id, r: this.ratio(cat, id, this.liste(id)) })), cher = l.filter(o => o.r > 1.2), ami = l.filter(o => o.r < .8);
      if (cher.length && Math.random() < .7) { const o = hasard(cher); UI.toast(`« ${S.price[o.id]} deniers, la ${this.nom(o.id).toLowerCase()} ? À ce prix, je bois l’eau de la mare. »`, true, 'coin'); }
      else if (ami.length && Math.random() < .25) UI.toast(`« Pour ${S.price[hasard(ami).id]} deniers ? Je ramène mes cousins ! »`, false, 'heart');
    },

    /* ---------- prix ---------- */
    facteur() { return 1 + .25 * Math.min(1, Math.max(0, Sim.S.renown) / 1500); },
    liste(id) { const d = STYLES[id] || DISHES[id]; return d ? d.price : 0; },
    nom(id) { return (STYLES[id] || DISHES[id] || { name: id }).name; },
    carte() { const S = Sim.S; return S.known.filter(k => S.tap[k]).map(k => ['biere', k]).concat(Object.keys(DISHES).filter(k => S.menu[k] && !Sim.lock(DISHES[k]) && Sim.ofType('cuisine').length).map(k => ['plat', k])); },
    cle(cat, id) { return cat === 'autre' ? 'autre:' + id : cat; },
    conseille(cat, id, base) { return Math.max(1, Math.round((base || this.liste(id)) * this.facteur())); },
    prix(cat, id, base) {
      const S = Sim.S;
      if (cat === 'biere' || cat === 'plat') { const l = this.liste(id); if (!l || S.price[id] === undefined) return base; return Math.max(1, Math.round(S.price[id] * (base || l) / l)); }
      // Contrats, quêtes et concours gardent leur prix : c'est le commanditaire qui le fixe
      if (/gros|contrat|quete|concours/.test(cat + id)) return base;
      const c = this.etat(); if (cat === 'autre' && !c.autres.includes(String(id))) c.autres.push(String(id));
      const m = c.tarifs[this.cle(cat, id)] || 1, p = base > 0 ? Math.max(1, Math.round(base * m)) : base;
      // Pain et tonneaux se vendent sans client assis : trop cher, l'acheteur en prend moins ou marchande
      if (cat !== 'autre' || !['pain', 'tonneau'].includes(id)) return p;
      const d = this.demande(m / this.facteur()); return Math.max(1, Math.round(p * (id === 'tonneau' ? Math.min(1, d) : d)));
    },
    ratio(cat, id, base) {
      if (cat === 'biere' || cat === 'plat') return this.prix(cat, id, base || this.liste(id)) / this.conseille(cat, id, base);
      return (this.etat().tarifs[this.cle(cat, id)] || 1) / this.facteur();
    },
    demande(r) { return r <= 1 ? Math.min(1.5, 1 + (1 - r)) : Math.max(0, 1 - (r - 1) * 1.6); },
    accueil(cat, id, base) {
      if (/gros|contrat|quete|concours/.test(cat + id)) return { envie: 1, humeur: 0 };
      const r = this.ratio(cat, id, base);
      return { envie: this.demande(r), humeur: clamp(r < 1 ? (1 - r) * 12 : -(r - 1) * 30, -30, 8) };
    },
    effetPrix(r) {
      const d = Math.round((this.demande(r) - 1) * 100), h = r < .9 ? 'clients ravis' : r <= 1.05 ? 'clients satisfaits' : r <= 1.25 ? 'on tique' : r < 1.6 ? 'on grogne' : 'personne n’en veut';
      return `<span class="eff ${r > 1.05 ? 'cher' : r < .95 ? 'ami' : ''}"><i style="width:${Math.round(this.demande(r) / 1.5 * 100)}%"></i><b>${d ? `commandes ${d > 0 ? '+' : '−'}${Math.abs(d)} %` : 'commandes normales'}, ${h}</b></span>`;
    },
    changer(cat, id, d) {
      const S = Sim.S, c = this.etat();
      if (cat === 'biere' || cat === 'plat') S.price[id] = clamp(S.price[id] + d, 1, this.liste(id) * 3);
      else { const k = this.cle(cat, id); c.tarifs[k] = clamp(Math.round(((c.tarifs[k] || 1) + d * .1) * 100) / 100, .5, 2.5); }
    },
    conseiller(cat, id) {
      if (cat === 'biere' || cat === 'plat') Sim.S.price[id] = this.conseille(cat, id);
      else this.etat().tarifs[this.cle(cat, id)] = Math.round(this.facteur() * 100) / 100;
    },
    services() {
      const S = Sim.S, c = this.etat(), lv = t => Sim.lv(t);
      const l = [['lit', 'chambre', 'Une nuit à la chambre', 'bed', Math.round(12 * (.7 + .4 * Math.max(1, ...Sim.ofType('chambre').map(r => r.level)))), 'Chambre d’hôtes'],
        ['bain', 'bains', 'Un bain aux étuves', 'bains', 4 + 2 * Math.min(3, Math.max(1, lv('bains'))), 'Étuves'],
        ['jeu', 'jeux', 'Une partie à la salle de jeux', 'jeux', 2 + 2 * Math.max(1, lv('jeux')), 'Salle de jeux'],
        ['autre', 'four', 'Le pain du fournil', 'ble', 14, 'Fournil'],
        ['autre', 'tonneau', 'Un tonneau vendu au marchand', 'barrel', 25, '']].map(([cat, t, nom, icon, base, salle]) => ({ cat, id: t === 'four' ? 'pain' : t, nom, icon, base, salle, a: t === 'tonneau' || lv(t) > 0 }));
      for (const id of c.autres) if (id !== 'pain' && id !== 'tonneau') l.push({ cat: 'autre', id, nom: id[0].toUpperCase() + id.slice(1), icon: 'coin', base: 10, a: true });
      return l;
    },

    /* ---------- fenêtres ---------- */
    // Ressources, prix et rumeurs sont des onglets du grand panneau (voir PAGES dans ui.js)
    ouvrir(k = 'ressources') { UI.openPage(k === 'ressources' ? 'res' : k); },

    alertes() {
      const S = Sim.S, a = [], pintes = S.barrels.reduce((n, b) => n + b.pints, 0), soir = Sim.wages() + Sim.upkeep();
      if (!pintes) a.push(['Plus une goutte de bière : brassez sans attendre.', 1]); else if (pintes < 16) a.push([`Il ne reste que ${pintes} chopes en cave.`, 1]);
      if (S.barrels.length >= Sim.barrelCap()) a.push(['La cave est pleine : vendez des tonneaux ou bâtissez une cave.']);
      if (Sim.ofType('brasserie').some(r => !r.brew)) a.push(['Une cuve dort : rien n’y brasse.']);
      const bloques = this.carte().filter(([cat, k]) => cat === 'plat' && !Sim.has(DISHES[k].need)).map(([, k]) => k);
      if (bloques.length) a.push([`Plats impossibles à cuisiner (${bloques.length}) : il manque ${[...new Set(bloques.flatMap(k => Object.keys(DISHES[k].need).filter(i => S.items[i] < DISHES[k].need[i])))].map(i => INGREDIENTS[i].name.toLowerCase()).join(', ')}.`]);
      if (Sim.itemCount() >= Sim.itemCap()) a.push(['Le garde-manger déborde.']);
      if (S.coins < soir) a.push([`La bourse ne couvrira pas les ${nb(soir)} deniers du soir.`, 1]);
      for (const p of Sim.crew()) if (p.moral < 30) a.push([`${esc(p.name)} a le moral en berne.`, 1]);
      return a;
    },
    v_ressources() {
      const S = Sim.S, a = this.alertes(), sous = [['bourse', 'Deniers'], ['cave', 'Cave'], ['denrees', 'Denrées'], ['renom', 'Renom']];
      const tete = [['coins', nb(Math.floor(S.coins)), 'deniers'], ['barrel', `${S.barrels.length}/${Sim.barrelCap()}`, 'tonneaux'], ['cart', `${Sim.itemCount()}/${Sim.itemCap()}`, 'denrées'], ['renown', nb(Math.floor(S.renown)), 'renommée'], ['grimoire', S.savoir || 0, 'savoir']];
      return `<div class="kpis">${tete.map(([i, v, l]) => `<div>${UI.ico(i, 30)}<b>${v}</b><small>${l}</small></div>`).join('')}</div>
<div class="alertes">${a.slice(0, 5).map(([t, g]) => `<div class="${g ? 'g' : ''}">${t}</div>`).join('') || '<div class="ok">Tout est en ordre, patron.</div>'}</div>
<div class="seg">${sous.map(([k, t]) => `<button class="${this.res === k ? 'on' : ''}" data-a="cpt:res:${k}">${t}</button>`).join('')}</div><div>${this['r_' + this.res]()}</div>`;
    },
    ligne(icon, titre, texte, val, cls = '') { return `<div class="lg ${cls}">${icon}<span><b>${titre}</b><small>${texte}</small></span><em>${val}</em></div>`; },
    r_bourse() {
      const S = Sim.S, noms = { denrées: 'Denrées achetées', bière: 'Chopes vendues', cuisine: 'Plats servis', chambres: 'Lits loués', jeux: 'Jeux', gros: 'Vente en gros', pret: 'Usurier', vols: 'Vols', casse: 'Casse', taxe: 'Taxe', divers: 'Divers', pain: 'Pain du fournil' };
      const l = Object.entries(S.ledger).filter(([, v]) => Math.abs(v) >= 1).sort((a, b) => b[1] - a[1]), taxe = (SEASON_DAYS - S.day % SEASON_DAYS) % SEASON_DAYS;
      return `<h3>Aujourd’hui : d’où ça vient, où ça part</h3>${l.map(([k, v]) => `<div class="lg court"><span><b>${noms[k] || k[0].toUpperCase() + k.slice(1)}</b></span><em class="${v < 0 ? 'poor' : 'good'}">${v > 0 ? '+' : '−'}${nb(Math.abs(Math.round(v)))}</em></div>`).join('') || '<p class="note">Aucun mouvement pour l’instant.</p>'}
<h3>À payer</h3>${this.ligne(UI.ico('people', 30), 'Salaires', 'Ce soir', nb(Sim.wages()))}${this.ligne(UI.ico('hammer', 30), 'Entretien des salles', 'Ce soir', nb(Sim.upkeep()))}${this.ligne(UI.ico('crown', 30), 'Taxe du bailli', taxe ? `Dans ${taxe} jour(s), selon les recettes de la semaine` : 'Ce soir', '~' + nb(Sim.taxDue()))}${S.loan ? this.ligne(UI.ico('coin', 30), 'Usurier', `Jour ${S.loanDue}`, nb(S.loan)) : ''}
<p class="note">Les deniers paient salles, denrées, équipe et fêtes. Ils viennent des chopes, plats, lits, services, contrats et concours. <button class="lnk" data-a="cpt:onglet:prix">Régler mes prix</button></p>`;
    },
    r_cave() {
      const st = Sim.aleStock(), l = Object.keys(st);
      return `<h3>Les tonneaux</h3>${l.map(k => this.ligne(UI.tun(k, 34), STYLES[k].name, `${st[k].n} tonneau(x), qualité ${st[k].q}`, `${st[k].pints} chopes`, st[k].pints < 8 ? 'bas' : '')).join('') || '<p class="note">La cave est vide.</p>'}
<p class="note">D’où : de la brasserie (grain et arômes). Pour : les chopes, les contrats, le concours, les expéditions. La bière se bonifie quelques nuits. Une cave agrandit la place.</p>`;
    },
    r_denrees() {
      const S = Sim.S, src = k => ['Marché'].concat(['gruit', 'houblon', 'legumes'].includes(k) && Sim.ofType('jardin').length ? ['herboristerie'] : [], k === 'ble' && Sim.ofType('four').length ? ['fournil'] : [], ['viande', 'baies'].includes(k) && Sim.friend('sylve') ? ['panier de Diane Gibier'] : []).join(', ');
      const usage = k => S.known.filter(s => (S.recipes[s] || {})[k]).map(s => STYLES[s].name).concat(Object.values(DISHES).filter(d => d.need[k] && !Sim.lock(d)).map(d => d.name));
      const vide = k => this.carte().some(([cat, id]) => cat === 'biere' ? (S.recipes[id] || {})[k] > S.items[k] : (DISHES[id].need[k] || 0) > S.items[k]);
      return `<h3>Le garde-manger</h3>${Object.entries(INGREDIENTS).filter(([k]) => S.items[k] || usage(k).length).map(([k, d]) => { const u = usage(k); return this.ligne(UI.ico(k, 34), d.name, `${u.length ? 'Sert à : ' + u.slice(0, 3).join(', ') + (u.length > 3 ? '…' : '') : 'Pour vos essais de brassage'}<br>Vient de : ${src(k)} (${Sim.priceOf(k).toLocaleString('fr-FR')} d.)${S.auto[k] ? `, racheté sous ${S.auto[k]}` : ''}`, S.items[k], vide(k) ? 'bas' : ''); }).join('')}`;
    },
    r_renom() {
      const S = Sim.S, m = this.etat().rumeurs.length;
      return this.ligne(UI.ico('renown', 34), 'Renommée', 'Vient des clients contents, contrats, fêtes, concours et d’une belle façade. Débloque salles, plats, clients riches et de meilleurs prix conseillés.', nb(Math.floor(S.renown)))
        + this.ligne(UI.ico('grimoire', 34), 'Savoir', 'Vient des découvertes, chapitres, hauts faits et amitiés. Se dépense dans « Affaires », onglet Savoirs.', S.savoir || 0)
        + this.ligne(UI.ico('scroll', 34), 'Rumeurs', 'Les clients bien servis en murmurent. Elles se dépensent avant de s’éventer.', m)
        + Object.entries(FACTIONS).map(([k, f]) => this.ligne(UI.ico(k, 34), f.name, f.perk + (Sim.perk(k) ? ' : acquis' : ' à partir de 60 d’estime. Contrats et actes l’élèvent.'), Math.round(S.fav[k]))).join('');
    },

    v_prix() {
      const S = Sim.S, stp = (cat, id, val, conseil, juste) => `<div class="regle"><span class="stp"><button data-a="cpt:plus:${cat}:${id}:-1" aria-label="Baisser">−</button><span>${val}</span><button data-a="cpt:plus:${cat}:${id}:1" aria-label="Monter">+</button></span><button class="conseil ${juste ? 'ok' : ''}" data-a="cpt:conseil:${cat}:${id}">Conseillé ${conseil}</button></div>`;
      const ligne = (cat, id, icon, nom) => { const r = this.ratio(cat, id, this.liste(id)), c = this.conseille(cat, id); return `<div class="px">${icon}<span><b>${nom}</b>${this.effetPrix(r)}</span>${stp(cat, id, S.price[id], c, S.price[id] === c)}</div>`; };
      const plats = Object.keys(DISHES).filter(k => !Sim.lock(DISHES[k]));
      return `<button class="btn alt" data-a="cpt:tout">Tout mettre au prix conseillé</button>
<h3>Les bières</h3><div>${S.known.map(k => ligne('biere', k, UI.mug(k, 38), STYLES[k].name)).join('')}</div>
<h3>Les plats</h3><div>${plats.map(k => ligne('plat', k, UI.ico(k, 38), DISHES[k].name)).join('')}</div>
<h3>Lits et services</h3><div>${this.services().map(s => { if (!s.a) return `<div class="px off">${UI.ico('lock', 30)}<span><b>${s.nom}</b><small>Bâtissez : ${s.salle}</small></span></div>`; const m = this.etat().tarifs[this.cle(s.cat, s.id)] || 1, f = this.facteur(); return `<div class="px">${UI.ico(s.icon, 38)}<span><b>${s.nom}</b>${this.effetPrix(m / f)}</span>${stp(s.cat, s.id, `~${Math.round(s.base * m)}`, `~${Math.round(s.base * f)}`, Math.abs(m - f) < .006)}</div>`; }).join('')}</div>`;
    },

    /* ---------- rumeurs ---------- */
    // une rumeur s'évente en quatre jours ; les doublons d'anciennes parties disparaissent
    purge() { const c = this.etat(), vus = new Set(); c.rumeurs = c.rumeurs.filter(r => Sim.S.day - r.j < 4 && !vus.has(r.s + r.t) && vus.add(r.s + r.t)); },
    servi(client) {
      if (!client || !Sim.S) return; const S = Sim.S, c = this.etat(); if (S.dock && !S.dock.includes('rumeurs')) return; if (c.jour !== S.day) { c.jour = S.day; c.recu = 0; this.purge(); }
      if (c.recu >= 5 || c.rumeurs.length >= 9) return;
      if (Math.random() > (client.sat > 70 ? .12 : client.sat > 45 ? .07 : .02)) return;
      this.murmurer(client.kind);
    },
    murmurer(kind) {
      // trois par sorte au plus : le client apporte surtout celle de son métier, parfois un on-dit d'ailleurs
      const S = Sim.S, c = this.etat(), nbDe = k => c.rumeurs.filter(r => r.s === k).length, pleines = Object.keys(SORTES).filter(k => nbDe(k) < 3);
      let s = ORIGINE[kind]; if (!s || nbDe(s) >= 3 || Math.random() < .35) s = hasard(pleines.filter(k => k !== s)) || s; if (!s || nbDe(s) >= 3) return;
      const libres = SORTES[s].l.map((_, i) => i).filter(i => !c.rumeurs.some(r => r.s === s && r.t === i)), passees = c.passees || (c.passees = []), neuves = libres.filter(i => !passees.includes(s + i));
      if (!libres.length) return; const t = hasard(neuves.length ? neuves : libres); passees.push(s + t); if (passees.length > 20) passees.shift();
      c.rumeurs.push({ s, t, j: S.day }); c.recu++;
      if (typeof UI !== 'undefined' && UI.playing) UI.toast(`Une rumeur ${s === 'foret' ? 'de la forêt' : s === 'route' ? 'de la route' : s === 'chateau' ? 'du château' : 'du cloître'} est tombée au comptoir`, false, 'scroll');
    },
    // Indices des rumeurs que consommerait un usage (les plus anciennes d'abord), ou null
    paiement(u) {
      const l = this.etat().rumeurs, i = l.map((_, k) => k).sort((a, b) => l[a].j - l[b].j);
      let p;
      if (u.sorte === 'divers') { const vus = new Set(); p = i.filter(k => !vus.has(l[k].s) && vus.add(l[k].s)); }
      else if (u.sorte === 'libre') { const nbS = {}; l.forEach(r => nbS[r.s] = (nbS[r.s] || 0) + 1); p = i.sort((a, b) => l[a].j - l[b].j || nbS[l[b].s] - nbS[l[a].s]); }
      else p = i.filter(k => l[k].s === u.sorte);
      return p.length >= u.n ? p.slice(0, u.n) : null;
    },
    depenser(k) {
      const u = USAGES.find(o => o.k === k), p = u && this.paiement(u), S = Sim.S, c = this.etat(); if (!p) return;
      if (k === 'chronique' && c.chronique >= CHRONIQUE.length) return;
      c.rumeurs = c.rumeurs.filter((_, i) => !p.includes(i));
      let d = '';
      if (k === 'crieur') { S.crowd *= 1.25; d = '« Oyez ! » Le crieur en rajoute la moitié. On se presse déjà sur le chemin.'; }
      else if (k === 'aubaine') { const l = shuffle(Object.keys(INGREDIENTS)).slice(0, 3); for (const i of l) S.prices[i] = (S.prices[i] || INGREDIENTS[i].price) * .5; d = `Vous arrivez avant tout le monde. À moitié prix jusqu’à ce soir : ${l.map(i => INGREDIENTS[i].name.toLowerCase()).join(', ')}.`; }
      else if (k === 'cour') { const n = 10 + (Math.random() * 8 | 0); Sim.addRenown(n); S.fav.couronne = clamp(S.fav.couronne + 3, 0, 100); d = `L’histoire a fait rire jusqu’au donjon, et l’on cite votre enseigne. Renommée +${n}.`; }
      else if (k === 'fouille') {
        const x = Math.random();
        if (x < .15) d = 'Vous creusez deux heures et remontez une botte. Une seule. Elle ne va à personne.';
        else if (x < .35 && S.barrels.length < Sim.barrelCap()) { const s = hasard(S.known); Sim.addBarrels(s, 85, 1); d = `Un vieux fût oublié, et bien vieilli : ${STYLES[s].name}, qualité 85. Il roule jusqu’à la cave.`; }
        else { const n = 20 + (Math.random() * 21 | 0); Sim.earn(n, 'divers'); d = `La pelle sonne : un pot de vieux deniers. +${n}.`; }
      } else if (k === 'grimoire') {
        const l = Object.keys(STYLES).filter(s => !STYLES[s].cadeau && !S.known.includes(s) && !S.hints.includes(s));
        if (l.length) { const s = l[0]; S.hints.push(s); d = `Une page tachée de cire : ${STYLES[s].name}. ${STYLES[s].hint}`; } else { Sim.gainSavoir(1); d = 'Aucune recette inconnue, mais une belle marge annotée. Savoir +1.'; }
      } else {
        const [titre, texte, type, n] = CHRONIQUE[c.chronique++];
        if (type === 'coins') Sim.earn(n, 'divers'); else Sim.addRenown(n);
        d = `<strong>${titre}.</strong> ${texte} ${type === 'coins' ? `+${n} deniers.` : `Renommée +${n}.`}`;
      }
      this.dit = d; this.ditDe = k; // le résultat s'affiche sous le bouton utilisé, amené à l'écran
      setTimeout(() => { const e = document.querySelector('#pb .resultat'); if (e) e.scrollIntoView({ block: 'nearest' }); }, 80); if (typeof Sound !== 'undefined') Sound.play(k === 'chronique' ? 'chapter' : 'page');
    },
    v_rumeurs() {
      this.purge(); const S = Sim.S, c = this.etat(), fr = r => 4 - (S.day - r.j);
      return `<p class="note">Une rumeur s’évente en quatre jours.</p>
<div class="murmures">${c.rumeurs.map(r => `<div class="mur" style="--c:${SORTES[r.s].col}">${UI.ico(SORTES[r.s].icon, 24)}<b>${SORTES[r.s].nom}</b><p>${SORTES[r.s].l[r.t]}</p><small>${fr(r) > 1 ? `encore ${fr(r)} jours` : 's’évente ce soir'}</small></div>`).join('') || '<p class="note">Le carnet est vide. Servez bien, les langues se délient.</p>'}</div>
<h3>Qu’en faire ?</h3><div>${USAGES.map(u => { const fini = u.k === 'chronique' && c.chronique >= CHRONIQUE.length, ok = !fini && this.paiement(u); const cout = u.sorte === 'libre' ? `${u.n} rumeurs` : u.sorte === 'divers' ? `${u.n} sortes` : `${u.n} × ${SORTES[u.sorte].nom}`; return `<button class="usage" data-a="cpt:dep:${u.k}" ${ok ? '' : 'disabled'}><span><b>${u.nom}</b><small>${fini ? 'La Chronique est complète. On la chante au bourg.' : u.d}${u.sorte !== 'libre' && u.sorte !== 'divers' ? ` (${SORTES[u.sorte].qui})` : ''}</small></span><em>${cout}</em></button>${this.dit && this.ditDe === u.k ? `<p class="say resultat">${this.dit}</p>` : ''}`; }).join('')}</div>
<h3>La Chronique de la maison (${c.chronique} sur ${CHRONIQUE.length})</h3><div class="chron">${CHRONIQUE.map((x, i) => i < c.chronique ? `<p><b>${x[0]}.</b> ${x[1]}</p>` : `<p class="o">Chapitre ${i + 1} : encore des zones d’ombre…</p>`).join('')}</div>`;
    },

    /* ---------- talents de l'équipe ---------- */
    fiche(p) {
      if (!p || !TALENTS[p.role]) return '';
      const n = p.skill, boss = p.role === 'tavernier';
      const ardeur = Sim.eff(p), vit = (.9 + .06 * n) * (p.trait === 'rapide' ? 1.25 : 1) * (Sim.knows('cadence') ? 1.12 : 1);
      const xp = n >= 5 ? 1 : Math.floor((p.xp || 0) / (n * 60) * 20) / 20;
      const apt = [['Ardeur', Math.round(ardeur * 100) + ' %'], ['Allure', Math.round(vit * 100) + ' %']]; if (p.special && typeof Rencontres !== 'undefined') apt.push(['Don', Rencontres.don(p)]);
      if (!boss && p.moral < 30) apt.push(['Moral en berne', 'ardeur réduite de 30 %']);
      return `<div class="fiche w"><div class="niv"><span class="et" aria-label="Niveau ${n} sur 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span><b>${TALENTS[p.role][n - 1]}</b><small>${n >= 5 ? 'au sommet de son art' : `${Math.round(xp * 100)} % vers le niveau ${n + 1}`}</small></div>${UI.bar(xp, 'g')}
<div class="apt">${apt.map(([k, v]) => `<span><b>${k}</b> ${v}</span>`).join('')}</div>
<ol class="tal">${TALENTS[p.role].map((nom, i) => `<li class="${i < n ? 'eu' : i === n ? 'suite' : ''}"><b>${nom}</b><span>${effet(p.role, i + 1)}</span></li>`).join('')}</ol></div>`;
    },

    /* ---------- fondation ---------- */
    // Peint l'écu dans le rectangle de largeur w au coin (x, y) ; hauteur = w × 1,16
    blason(ctx, x, y, w, b = Sim.S && Sim.S.blason) {
      b = b || BLASON(); ctx.save(); ctx.translate(x, y); ctx.scale(w / 100, w / 100); const e = P(ECU);
      ctx.fillStyle = b.champ; ctx.fill(e); ctx.save(); ctx.clip(e); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, 50, 116); bete(ctx, b.bete, b.meuble); ctx.restore();
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#1c1210'; ctx.lineWidth = 8; ctx.stroke(e); ctx.strokeStyle = '#e8b23a'; ctx.lineWidth = 3.5; ctx.stroke(e); ctx.restore();
    },
    image(b, w) {
      const k = b.champ + b.meuble + b.bete + w, m = this.images || (this.images = {});
      if (!m[k]) { const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = Math.ceil(w * 2.36); const x = cv.getContext('2d'); this.blason(x, 4, 4, w * 2 - 8, b); m[k] = cv.toDataURL(); }
      return `<img src="${m[k]}" width="${w}" height="${Math.round(w * 1.18)}" alt="${BETES[b.bete]}">`;
    },
    fonder(fini) {
      this.f = { ...BLASON(), ...(Sim.S && Sim.S.blason), fini }; UI.cur = { type: 'fonder' }; this.peindreFondation();
    },
    peindreFondation() {
      const f = this.f, pastilles = (l, key) => `<div class="pastilles">${l.map(([c, nom]) => `<button class="${f[key] === c ? 'on' : ''}" style="background:${c}" data-a="cpt:f:${key}:${c}" aria-label="${nom}" title="${nom}" aria-pressed="${f[key] === c}"></button>`).join('')}</div>`;
      UI.patch('fonder', `<div class="sheet cpt fonder" data-w="fonder" role="dialog" aria-label="Fonder votre taverne"><div class="hd"><h2>Fondez votre maison</h2></div><div class="fd"><div class="ecu">${this.image(f, 150)}<div class="banniere" id="fnom">${esc(f.nom || '…')}</div></div>
<div class="choix"><label>Nom de l’enseigne<span class="row"><input id="nom" maxlength="30" autocomplete="off" value="${esc(f.nom)}"><button class="btn alt" data-a="cpt:hasard">Au hasard</button></span></label>
<div><b>Couleur du champ</b>${pastilles(CHAMPS, 'champ')}</div><div><b>Couleur de la bête</b>${pastilles(MEUBLES, 'meuble')}</div>
<div><b>Bête tutélaire</b><div class="betes">${Object.entries(BETES).map(([k, t]) => `<button class="${f.bete === k ? 'on' : ''}" data-a="cpt:f:bete:${k}" aria-pressed="${f.bete === k}">${this.image({ ...f, bete: k }, 44)}<span>${t}</span></button>`).join('')}</div></div></div></div>
<button class="btn" data-a="cpt:fonder">Suspendre l’enseigne</button></div>`);
      const i = $('nom'); if (i && i.value !== f.nom) i.value = f.nom;
    },
    action(a, b, c, d) {
      if (a === 'f') { this.f[b] = c; return this.peindreFondation(); }
      if (a === 'hasard') { this.f.nom = hasard(NOMS.filter(n => n !== this.f.nom)); return this.peindreFondation(); }
      if (a === 'fonder') {
        const { fini, ...bl } = this.f; bl.nom = (bl.nom || '').trim() || NOM; this.choix = bl; this.f = null;
        if (Sim.S) { Sim.S.blason = { ...bl }; Sim.S.name = bl.nom; }
        UI.closeModal(); if (typeof Sound !== 'undefined') Sound.play('seal'); if (fini) fini(); return;
      }
      if (a === 'onglet') return this.ouvrir(b);
      if (a === 'res') this.res = b;
      else if (a === 'plus') this.changer(b, c, +d);
      else if (a === 'conseil') this.conseiller(b, c);
      else if (a === 'tout') { for (const k of Sim.S.known) this.conseiller('biere', k); for (const k in DISHES) this.conseiller('plat', k); for (const s of this.services()) this.conseiller(s.cat, s.id); }
      else if (a === 'dep') this.depenser(b);
    }
  };
})();
if (typeof ACT !== 'undefined') ACT.cpt = (...a) => Comptoir.action(...a);
if (typeof UI !== 'undefined') Object.assign(UI, { p_res: () => Comptoir.v_ressources(), p_prix: () => Comptoir.v_prix(), p_rumeurs: () => Comptoir.v_rumeurs() });
document.addEventListener('input', e => { if (e.target.id !== 'nom' || !Comptoir.f) return; Comptoir.f.nom = e.target.value; const n = $('fnom'); if (n) n.textContent = e.target.value || '…'; });
