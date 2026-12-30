// La spécialité de la maison, choisie au chapitre 3 et pour toute la partie : chacune a son bâtiment, son client attitré et ses histoires.
const VOIE_CH = 2;
const VOIES = {
  auberge: {
    name: 'Auberge des voyageurs', ico: 'relais', salle: 'relais', client: 'roulier', devise: 'On entre pour la bière, on reste pour le lit.',
    foule: { pelerin: 2, marchand: 2, ambassadeur: 1.6 },
    gains: ['Les lits se louent 40 % plus cher', 'Deux fois plus de pèlerins et de marchands', 'Bâtiment : le Relais de poste, qui ajoute une place par chambre et par niveau, et rapporte des courriers chaque matin', 'Client attitré : le Roulier, gros appétit, qui dort presque toujours sur place'],
    pour: 'Pour qui aime bâtir en hauteur : il faut des chambres.'
  },
  brasserie: {
    name: 'Grande brasserie', ico: 'chai', salle: 'chai', client: 'gourmet', devise: 'Peu importe la taille de la salle, pourvu que la chope soit grande.',
    foule: { moine: 2, nain: 2 },
    gains: ['Un tonneau de plus à chaque brassin', 'Une bière plus fine (+4 de qualité)', 'Tonneaux vendus en gros 30 % plus cher', 'Bâtiment : le Chai de chêne, +6 tonneaux par niveau, où la bière vieillit mieux', 'Client attitré : le Goûteur juré, qui paie double une bière de qualité 75 ou plus'],
    pour: 'Pour qui aime les recettes, les contrats et les concours.'
  },
  jeux: {
    name: 'Repaire de joueurs', ico: 'tripot', salle: 'tripot', client: 'flambeur', devise: 'La maison gagne toujours. La maison, c’est vous.',
    foule: { soldat: 2, bucheron: 1.6, aventurier: 2 },
    gains: ['La salle de jeux rapporte le double', 'Deux fois plus de soldats et d’aventuriers', 'Bâtiment : le Tripot, où les clients misent avant de partir', 'Client attitré : le Flambeur, qui mise gros et boit beaucoup'],
    pour: 'Pour qui aime le risque : plus de bagarres, prévoyez un garde.'
  }
};

Object.assign(ROOMS, {
  relais: { name: 'Relais de poste', w: 2, cost: 600, max: 3, zone: 'haut', renown: 0, ch: VOIE_CH, voie: 'auberge', desc: 'Une place de plus par chambre et par niveau. Les courriers paient chaque matin.' },
  chai:   { name: 'Chai de chêne', w: 2, cost: 560, max: 3, zone: 'bas', renown: 0, ch: VOIE_CH, voie: 'brasserie', desc: '+6 tonneaux par niveau. La bière y vieillit mieux.' },
  tripot: { name: 'Tripot', w: 2, cost: 560, max: 3, zone: 'bas', renown: 0, ch: VOIE_CH, voie: 'jeux', desc: 'Les clients misent avant de partir.' }
});

Object.assign(PATRONS, {
  roulier:  { name: 'Roulier', renown: 0, weight: 8, purse: 1.35, likes: ['brune', 'blonde', 'cervoise'], food: .8, bed: .9, fame: 1.6, voie: 'auberge' },
  gourmet:  { name: 'Goûteur juré', renown: 0, weight: 5, purse: 1.6, likes: ['triple', 'blanche', 'ambree', 'hydromel'], food: .3, bed: 0, fame: 2.2, voie: 'brasserie' },
  flambeur: { name: 'Flambeur', renown: 0, weight: 7, purse: 1.6, likes: ['rouge', 'amere', 'brune'], food: .4, bed: .1, fame: 1.4, voie: 'jeux' }
});

(() => {
  const ev = (voie, id, title, icon, look, text, choices, si) => GAME_EVENTS.push({ id: 'voie_' + id, title, icon, look, w: 7, once: false, cond: S => S.voie === voie && (!si || si(S)), text, choices });
  ev('auberge', 'caravane', 'Une caravane dans la cour', 'cart', { kind: 'marchand', seed: 37 }, 'Douze voyageurs, sept mulets et un coffre qui grogne. Tous veulent un lit avant la nuit, et vous n’en avez pas douze.', [
    { label: 'Les loger tous, quitte à dormir à la cuisine', out: [{ p: .75, text: 'On a ronflé jusque sous la table. La caravane paie sans compter.', fx: { coins: 130, renown: 6, moral: -6 } }, { p: .25, text: 'Un mulet a trouvé l’escalier. L’équipe n’a pas fermé l’œil.', fx: { coins: 40, moral: -12 } }] },
    { label: 'N’en prendre que la moitié', out: [{ p: 1, text: 'Sage décision. Le coffre qui grogne est resté dehors.', fx: { coins: 60 } }] }]);
  ev('auberge', 'ronfleur', 'Le ronfleur de la chambre deux', 'bed', { kind: 'roulier', seed: 4 }, 'Il ronfle si fort que les voisins demandent à dormir dans l’écurie.', [
    { label: 'Offrir des bouchons de cire à tout l’étage', needCoins: 10, out: [{ p: 1, text: 'La paix revient. On vante votre sens de l’accueil.', fx: { coins: -10, renown: 5 } }] },
    { label: 'En faire le spectacle de la soirée', out: [{ p: .6, text: 'La salle entière imite le ronflement. Franc succès.', fx: { crowd: 1.3, moral: 5 } }, { p: .4, text: 'Le ronfleur se vexe et part sans payer.', fx: { coins: -20, renown: -3 } }] }], S => countRooms(S, 'chambre') > 0);
  ev('brasserie', 'jury', 'Le jury des moustaches', 'coupe', { kind: 'gourmet', seed: 8 }, 'Trois goûteurs à moustaches réglementaires exigent de juger votre cuve, ici et maintenant.', [
    { label: 'Servir votre meilleure cuvée', out: [{ p: .65, text: 'Les moustaches frémissent d’émotion. On en parlera à la guilde.', fx: { renown: 10, fav: { guilde: 6 } } }, { p: .35, text: 'Une moustache reste de marbre. Elle écrit un billet sec.', fx: { renown: -4 } }] },
    { label: 'Offrir des compliments et un petit verre', needCoins: 20, out: [{ p: 1, text: 'Ils repartent flattés, sans avoir rien jugé du tout.', fx: { coins: -20, renown: 3 } }] }]);
  ev('brasserie', 'levure', 'Une levure voyageuse', 'grimoire', { kind: 'moine', seed: 23 }, 'Un frère vous propose sa levure, transportée dans une chaussette. « Elle a fait le tour de trois abbayes. »', [
    { label: 'L’essayer dans un coin du chai', needCoins: 40, out: [{ p: .65, text: 'La mousse dessine presque une recette. Le frère vous la souffle.', fx: { coins: -40, hint: true } }, { p: .35, text: 'Elle a surtout le goût de la chaussette. Un tonneau part à l’égout.', fx: { coins: -40, loseBarrels: 1 } }] },
    { label: 'Refuser poliment', out: [{ p: 1, text: 'Il remet sa chaussette et s’en va, digne.', fx: {} }] }]);
  ev('jeux', 'bailli', 'Le bailli compte les dés', 'seal', { kind: 'noble', seed: 41 }, 'Le bailli a entendu parler de vos tables. Il vient « vérifier que le hasard est en règle ».', [
    { label: 'Payer la « taxe sur le hasard »', needCoins: 60, out: [{ p: 1, text: 'Il repart satisfait. Le hasard est déclaré conforme.', fx: { coins: -60, fav: { couronne: 6 } } }] },
    { label: 'Cacher les dés dans le ragoût', out: [{ p: .55, text: 'Il ne trouve rien et reprend deux fois du ragoût. La salle vous acclame.', fx: { crowd: 1.3, moral: 6 } }, { p: .45, text: 'Il croque un dé. L’amende est salée.', fx: { coins: -150, fav: { couronne: -10 } } }] }]);
  ev('jeux', 'tricheur', 'Des dés un peu lourds', 'dice', { kind: 'flambeur', seed: 12 }, 'Un joueur fait six à tous les coups. Ses dés sonnent comme du plomb.', [
    { label: 'Le jeter dehors devant tout le monde', out: [{ p: .65, text: 'La salle applaudit : ici, on joue honnête.', fx: { renown: 6 } }, { p: .35, text: 'Il résiste. Les tabourets volent.', fx: { renown: 2, brawl: true } }] },
    { label: 'Le prendre à part et partager ses gains', out: [{ p: 1, text: 'La bourse est lourde. La rumeur aussi.', fx: { coins: 90, renown: -5 } }] }]);
})();

const Voies = {
  nom(S = Sim.S) { const v = VOIES[S.voie]; return v ? v.name : ''; },
  // à proposer : chapitre 3 atteint et rien de choisi
  attend(S = Sim.S) { return !VOIES[S.voie] && S.chapter >= VOIE_CH && !(S.tuto >= 0); },
  show() {
    UI.modal(UI.sheet('Quelle maison tiendrez-vous ?', `<p>« Une taverne qui veut tout faire ne fait rien de bien. Choisis ta spécialité. On n’en change pas, alors lis tout. »</p>${Object.entries(VOIES).map(([k, v]) => `<div class="card voie">${UI.ico(v.ico, 52)}<div><span class="t">${v.name}</span><span class="d">${v.devise}</span></div><ul class="w">${v.gains.map(g => `<li>${g}</li>`).join('')}</ul><p class="note w">${v.pour}</p><button class="btn w" data-a="voie:${k}">Choisir : ${v.name}</button></div>`).join('')}<button class="btn alt" data-a="ok">J’y réfléchis encore</button>`, { kind: 'tante', seed: 3 }));
  },
  confirm(k) {
    const v = VOIES[k]; UI.modal(UI.sheet(v.name + ' ?', `<p>Ce choix vaut pour toute la partie. Les deux autres spécialités ne seront plus proposées.</p><div class="row"><button class="btn" data-a="voieok:${k}">Oui, c’est ma maison</button><button class="btn alt" data-a="voieback">Revoir les trois</button></div>`, null, v.ico));
  },
  choose(k) {
    const S = Sim.S; if (!VOIES[k] || VOIES[S.voie]) return;
    S.voie = k; S.queue = S.queue.filter(q => q.type !== 'voie'); UI.closeModal(); UI.html.panel = '';
    Sound.play('chapter'); Fx.confetti(0, -160, 600); UI.toast(`${VOIES[k].name} : ${ROOMS[VOIES[k].salle].name} à bâtir`, false, 'star'); Game.save(); UI.next();
  }
};

Object.assign(ACT, {
  voies: () => { if (!Voies.attend()) return; UI.cur = null; Voies.show(); }, voie: k => Voies.confirm(k), voieback: () => Voies.show(), voieok: k => Voies.choose(k)
});
