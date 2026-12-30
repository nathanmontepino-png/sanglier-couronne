// Données et équilibrage du jeu. Tout est global (scripts simples, pas de modules).
const CELL_W = 160, CELL_H = 140, SLAB = 12, COLS = 9, FLOOR_MIN = -2, FLOOR_MAX = 3, TOWER_W = 100;
const OPEN_H = 8, CLOSE_H = 24, SEASON_DAYS = 7;
const SEASONS = ['Printemps', 'Été', 'Automne', 'Hiver'];
const AXES = ['Force', 'Amertume', 'Douceur', 'Arôme', 'Corps'];

// v = [force, amertume, douceur, arome, corps] par mesure
const INGREDIENTS = {
  orge:     { name: 'Orge', price: 2, kind: 'grain', v: [.9, .1, .4, .1, .6] },
  ble:      { name: 'Blé', price: 2, kind: 'grain', v: [.6, 0, .5, .3, .3] },
  seigle:   { name: 'Seigle', price: 3, kind: 'grain', v: [.8, .4, .1, .3, .7] },
  avoine:   { name: 'Avoine', price: 2, kind: 'grain', v: [.4, 0, .4, 0, 1.1] },
  houblon:  { name: 'Houblon', price: 4, kind: 'arome', v: [0, 1.6, -.2, .5, 0] },
  gruit:    { name: 'Gruit', price: 3, kind: 'arome', v: [0, .7, 0, 1.3, .1] },
  miel:     { name: 'Miel', price: 6, kind: 'arome', v: [.9, -.2, 1.6, .4, .1] },
  baies:    { name: 'Baies', price: 4, kind: 'arome', v: [.2, .1, .9, 1.2, 0] },
  epices:   { name: 'Épices', price: 9, kind: 'arome', v: [.2, .4, 0, 1.8, 0] },
  pommes:   { name: 'Pommes', price: 3, kind: 'arome', v: [.4, .1, 1.2, .8, .2] },
  tourbe:   { name: 'Tourbe', price: 4, kind: 'arome', v: [.1, .7, -.2, .9, 1] },
  viande:   { name: 'Viande', price: 5, kind: 'cuisine' },
  legumes:  { name: 'Légumes', price: 2, kind: 'cuisine' },
  fromage:  { name: 'Fromage', price: 4, kind: 'cuisine' },
  poisson:  { name: 'Poisson', price: 4, kind: 'cuisine' }
};

// ref = recette de référence, son profil est la cible du style
const STYLES = {
  petite:   { name: 'Petite bière', price: 4, color: '#e9c55a', ref: { orge: 3 }, hint: 'Un peu d’orge, beaucoup d’eau. Personne n’en est mort.' },
  cervoise: { name: 'Cervoise du village', price: 5, color: '#c98a2e', ref: { orge: 4, gruit: 1 }, hint: 'L’orge des ancêtres et une poignée de gruit.' },
  blonde:   { name: 'Blonde des moissons', price: 6, color: '#f0c03c', ref: { orge: 4, ble: 1, houblon: 1 }, hint: 'Orge surtout, un soupçon de blé, une touche de houblon.' },
  blanche:  { name: 'Blanche du moulin', price: 7, color: '#f3e3a0', ref: { ble: 5, epices: 1 }, hint: 'Le meunier jure par son blé, relevé d’une seule pincée d’Orient.' },
  brune:    { name: 'Brune du charbonnier', price: 7, color: '#6b3a1c', ref: { seigle: 3, orge: 3, houblon: 1 }, hint: 'Autant de seigle que d’orge, un brin de houblon.' },
  amere:    { name: 'Amère du guet', price: 8, color: '#b8651f', ref: { orge: 4, houblon: 4 }, hint: 'Pour rester éveillé la nuit : autant de houblon que d’orge.' },
  rouge:    { name: 'Rouge des bois', price: 9, color: '#a92b38', ref: { ble: 4, baies: 3 }, hint: 'Du blé, et tout ce que les enfants ont cueilli dans la forêt.' },
  noire:    { name: 'Noire d’avoine', price: 9, color: '#2f1a14', ref: { avoine: 4, seigle: 3, houblon: 1 }, hint: 'Épaisse comme une soupe : avoine et seigle, à peine houblonnée.' },
  hydromel: { name: 'Hydromel doré', price: 12, color: '#e9a61f', ref: { ble: 2, miel: 4 }, hint: 'Les abeilles font deux fois plus de travail que le meunier.' },
  ambree:   { name: 'Ambrée des fêtes', price: 13, color: '#c4551d', ref: { orge: 5, epices: 2, miel: 1 }, hint: 'Beaucoup d’orge, deux pincées d’Orient et une larme de miel.' },
  triple:   { name: 'Triple de l’abbaye', price: 15, color: '#dd9a35', ref: { orge: 7, miel: 2, houblon: 2, gruit: 1 }, hint: 'Sept d’orge pour les sept vertus, deux de miel, deux de houblon, un gruit pour la pénitence.' },
  royale:   { name: 'Réserve du Roi', price: 20, color: '#8c1f3f', ref: { orge: 5, seigle: 3, miel: 3, epices: 2, houblon: 1 }, hint: 'Orge et seigle, miel généreux, double épice, un seul houblon.' },
  cidree:   { name: 'Cidrée du verger', price: 8, color: '#e2b23a', ref: { ble: 2, pommes: 4 }, hint: 'Deux mesures de blé pour tenir debout, le double de pommes pour danser.' },
  mai:      { name: 'Fleur de mai', price: 10, color: '#f0c9a0', ref: { ble: 3, gruit: 3, miel: 1 }, hint: 'Du blé, autant de gruit, et une seule abeille de bonne volonté.' },
  fumee:    { name: 'Fumée du forgeron', price: 11, color: '#4a2a1a', ref: { seigle: 3, orge: 2, tourbe: 3 }, hint: 'Seigle et tourbe à parts égales, un peu moins d’orge. Tousser est normal.' },
  dragon:   { name: 'Sang de dragon', price: 17, color: '#c01f1f', ref: { orge: 4, epices: 3, baies: 2, tourbe: 1 }, hint: 'De l’orge, presque autant d’épices, des baies pour la couleur et un soupçon de tourbe pour la fumée.' },
  racine:   { name: 'La Double Racine', price: 5, color: '#b9a23c', cadeau: 'racine', ref: { orge: 4, gruit: 2 }, hint: 'La cervoise du village, avec deux fois plus de gruit. Plus chère au printemps.' },
  braise:   { name: 'La Gueule de Braise', price: 7, color: '#8a3212', cadeau: 'braise', ref: { orge: 4, gruit: 1, tourbe: 2 }, hint: 'La cervoise, fumée à la tourbe. Longue à brasser.' },
  imperiale:{ name: 'Noire impériale', price: 22, color: '#1c0e14', ref: { orge: 4, avoine: 3, houblon: 3, miel: 2 }, hint: 'Quatre d’orge, avoine et houblon à égalité, puis deux de miel pour adoucir l’ambassadeur.' }
};
const START_STYLES = ['petite', 'cervoise'];

const DISHES = {
  galette: { name: 'Galette du lendemain', price: 5, cadeau: 'galette', need: { legumes: 1 }, time: 10, renown: 0 },
  soupe:   { name: 'Soupe aux légumes', price: 5, need: { legumes: 1 }, time: 10, renown: 0 },
  tartine: { name: 'Pain et fromage', price: 7, need: { ble: 1, fromage: 1 }, time: 8, renown: 0 },
  ragout:  { name: 'Ragoût de mouton', price: 12, need: { viande: 1, legumes: 1 }, time: 16, renown: 60 },
  tourte:  { name: 'Tourte au gibier', price: 17, need: { viande: 1, ble: 1, fromage: 1 }, time: 20, renown: 160 },
  roti:    { name: 'Rôti au miel', price: 25, need: { viande: 2, miel: 1 }, time: 24, renown: 320 },
  friture:  { name: 'Friture de rivière', price: 11, need: { poisson: 1 }, time: 11, renown: 40 },
  tarte:    { name: 'Tarte aux pommes', price: 14, need: { pommes: 1, ble: 1 }, time: 15, renown: 110 },
  chapon:   { name: 'Chapon des ambassadeurs', price: 38, need: { viande: 2, pommes: 1, epices: 1 }, time: 28, renown: 480 }
};

// tables : centre x des tables par niveau ; assises à ±seatDx
const ROOMS = {
  comptoir: { name: 'Comptoir', w: 1, cost: 120, max: 3, zone: 'haut', renown: 0, desc: 'On y tire la bière. Chaque niveau accélère le service.' },
  salle:    { name: 'Grande salle', w: 2, cost: 160, max: 3, zone: 'haut', renown: 0, desc: 'Tables et tabourets : 4, 6 puis 8 places.', tables: [[90, 210], [70, 160, 250], [48, 122, 196, 270]], seatDx: [34, 28, 23] },
  cuisine:  { name: 'Cuisine', w: 2, cost: 220, max: 3, zone: 'haut', renown: 0, staff: 'cuisinier', desc: 'Un cuisinier y prépare les plats du menu.' },
  brasserie:{ name: 'Brasserie', w: 2, cost: 280, max: 3, zone: 'tous', renown: 0, staff: 'brasseur', desc: 'Un brasseur y produit 2, 3 puis 4 tonneaux par brassin.' },
  cave:     { name: 'Cave à tonneaux', w: 1, cost: 110, max: 3, zone: 'bas', renown: 0, desc: '+4 tonneaux par niveau. La bière s’y bonifie chaque nuit.' },
  reserve:  { name: 'Garde-manger', w: 1, cost: 90, max: 3, zone: 'tous', renown: 0, desc: '+40 denrées par niveau.' },
  dortoir:  { name: 'Dortoir', w: 1, cost: 130, max: 3, zone: 'tous', renown: 0, desc: '+3 employés par niveau, et meilleur moral.' },
  chambre:  { name: 'Chambre d’hôtes', w: 1, cost: 170, max: 3, zone: 'etage', renown: 40, desc: 'Les voyageurs y louent un lit pour la nuit.' },
  scene:    { name: 'Scène', w: 1, cost: 200, max: 3, zone: 'haut', renown: 80, staff: 'barde', desc: 'Un barde y joue : clients plus nombreux et plus joyeux.' },
  jardin:   { name: 'Herboristerie', w: 1, cost: 180, max: 3, zone: 'haut', renown: 120, desc: 'Donne chaque matin du gruit, du houblon et des légumes.' },
  jeux:     { name: 'Salle de jeux', w: 1, cost: 260, max: 3, zone: 'haut', renown: 180, desc: 'Dés et fléchettes : revenus à chaque client, mais plus de bagarres.' },
  bureau:   { name: 'Cabinet du tavernier', w: 1, cost: 300, max: 3, zone: 'haut', renown: 240, desc: 'Réduit la taxe et ajoute un contrat au tableau.' },
  four:     { name: 'Fournil', w: 1, cost: 240, max: 3, zone: 'haut', renown: 90, desc: 'Vend du pain au bourg chaque matin et garde un peu de blé pour vous.' },
  chapelle: { name: 'Oratoire', w: 1, cost: 260, max: 3, zone: 'tous', renown: 160, desc: 'Apaise l’équipe et les bagarreurs, plaît à l’abbaye.' },
  bains:    { name: 'Étuves', w: 1, cost: 380, max: 3, zone: 'tous', renown: 230, desc: 'Bain chaud pour les clients : revenus et contentement.' },
  ecurie:   { name: 'Écurie', w: 2, cost: 420, max: 3, zone: 'sol', renown: 300, desc: 'Attire marchands, chevaliers et nobles. Aide aussi les expéditions.' }
};

const ROLES = {
  tavernier: { name: 'Tavernier', wage: 0 },
  serveur:   { name: 'Serveur', wage: 8, desc: 'Prend les commandes et porte chopes et plats.' },
  brasseur:  { name: 'Brasseur', wage: 11, desc: 'Brasse. Son talent améliore la qualité.' },
  cuisinier: { name: 'Cuisinier', wage: 11, desc: 'Prépare les plats en cuisine.' },
  valet:     { name: 'Valet', wage: 6, desc: 'Nettoie les saletés.' },
  barde:     { name: 'Barde', wage: 12, desc: 'Joue sur la scène.' },
  garde:     { name: 'Garde', wage: 10, desc: 'Calme les bagarres et arrête les voleurs.' }
};

const PATRONS = {
  paysan:   { name: 'Paysan', renown: 0, weight: 10, purse: 1, likes: ['petite', 'cervoise', 'blonde'], food: .3, bed: 0, fame: 1 },
  bucheron: { name: 'Bûcheron', renown: 0, weight: 6, purse: 1.05, likes: ['cervoise', 'brune', 'noire'], food: .55, bed: 0, fame: 1 },
  pelerin:  { name: 'Pèlerin', renown: 20, weight: 5, purse: 1.1, likes: ['blanche', 'triple', 'petite'], food: .5, bed: .5, fame: 1.2 },
  soldat:   { name: 'Soldat', renown: 50, weight: 6, purse: 1.15, likes: ['amere', 'brune', 'blonde'], food: .5, bed: .1, fame: 1.2 },
  marchand: { name: 'Marchand', renown: 100, weight: 6, purse: 1.4, likes: ['blanche', 'hydromel', 'ambree'], food: .6, bed: .6, fame: 1.6 },
  moine:    { name: 'Moine', renown: 140, weight: 4, purse: 1.25, likes: ['triple', 'noire', 'blanche'], food: .4, bed: .3, fame: 1.6 },
  chevalier:{ name: 'Chevalier', renown: 220, weight: 4, purse: 1.7, likes: ['amere', 'ambree', 'rouge'], food: .8, bed: .5, fame: 2.2 },
  noble:    { name: 'Noble', renown: 340, weight: 4, purse: 2.2, likes: ['hydromel', 'royale', 'rouge'], food: .8, bed: .4, fame: 3 },
  nain:     { name: 'Mineur nain', renown: 90, weight: 4, purse: 1.25, likes: ['fumee', 'noire', 'brune'], food: .6, bed: .3, fame: 1.5 },
  aventurier:{ name: 'Aventurier', renown: 120, weight: 3, purse: 1.35, likes: ['amere', 'dragon', 'rouge'], food: .6, bed: .5, fame: 1.6 },
  sorciere: { name: 'Sorcière', renown: 170, weight: 3, purse: 1.35, likes: ['mai', 'cidree', 'hydromel'], food: .4, bed: .2, fame: 1.8 },
  ambassadeur:{ name: 'Ambassadeur', renown: 480, weight: 3, purse: 2.7, likes: ['imperiale', 'dragon', 'royale'], food: .9, bed: .6, fame: 3.4 },
  voleur:   { name: 'Voleur', renown: 60, weight: .45, purse: 1, likes: ['brune'], food: 0, bed: 0, fame: 0 }
};

const FACTIONS = {
  village:  { name: 'Village', perk: 'Denrées −12 % au marché' },
  guilde:   { name: 'Guilde des marchands', perk: 'Contrats payés 20 % de plus' },
  eglise:   { name: 'Abbaye', perk: 'Moral du personnel renforcé' },
  couronne: { name: 'Couronne', perk: 'Taxe réduite d’un quart' }
};

const DECOR = {
  enseigne:   { name: 'Enseigne en fer forgé', cost: 150, renown: 0, desc: '+12 % de clients.' },
  chopes:     { name: 'Chopes en étain', cost: 220, renown: 30, desc: 'La bière paraît meilleure : +4 satisfaction.' },
  torches:    { name: 'Lustres et bougies', cost: 260, renown: 60, desc: '+15 % de clients après 19 h.' },
  paille:     { name: 'Paille fraîche', cost: 180, renown: 60, desc: 'Un tiers de saletés en moins.' },
  tapisserie: { name: 'Tapisseries', cost: 420, renown: 140, desc: '+6 satisfaction.' },
  cheminee:   { name: 'Grand âtre', cost: 480, renown: 180, desc: 'L’hiver ne vide plus la taverne.' },
  verrou:     { name: 'Coffre à trois serrures', cost: 350, renown: 120, desc: 'Les voleurs n’emportent presque rien.' },
  blason:     { name: 'Blason officiel', cost: 900, renown: 350, desc: '+25 % de renommée gagnée.' },
  girouette:  { name: 'Girouette dorée', cost: 700, renown: 260, desc: 'On vous voit de loin : +10 % de clients.' },
  fontaine:   { name: 'Fontaine de la cour', cost: 850, renown: 320, desc: 'Ceux qui attendent une place patientent deux fois plus.' },
  vitrail:    { name: 'Vitraux colorés', cost: 1300, renown: 450, desc: '+5 satisfaction.' },
  trone:      { name: 'Fauteuil du roi', cost: 2200, renown: 650, desc: 'Nobles et ambassadeurs bien plus nombreux.' }
};

/* ---------- paliers de progression ----------
   ch = chapitre (S.chapter, 0 = premier) à partir duquel la chose est permise ; renown = renommée exigée en plus. */
const palier = (list, rows) => { for (const [k, ch, renown, cost] of rows) { const d = list[k]; d.ch = ch; if (renown !== undefined) d.renown = renown; if (cost !== undefined) d.cost = cost; } };
palier(ROOMS, [['comptoir', 0], ['salle', 0], ['brasserie', 0], ['cave', 0], ['cuisine', 1], ['dortoir', 1], ['reserve', 1], ['chambre', 2, 110], ['scene', 2, 160], ['jardin', 2, 190], ['four', 2, 140], ['jeux', 3, 320], ['bureau', 3, 380], ['chapelle', 3, 340], ['bains', 4, 620], ['ecurie', 4, 700]]);
palier(STYLES, [['petite', 0], ['cervoise', 0], ['blonde', 0], ['blanche', 0], ['brune', 0], ['amere', 1], ['rouge', 1], ['noire', 1], ['cidree', 1], ['hydromel', 2], ['mai', 2], ['fumee', 2], ['ambree', 3], ['triple', 3], ['royale', 4], ['dragon', 4], ['imperiale', 4]]);
palier(DISHES, [['soupe', 1, 0], ['tartine', 1, 0], ['friture', 1, 80], ['ragout', 2, 150], ['tarte', 2, 220], ['tourte', 3, 340], ['roti', 3, 480], ['chapon', 4, 700]]);
palier(DECOR, [['enseigne', 0, 15, 320], ['chopes', 1, 70, 450], ['paille', 0, 25, 380], ['torches', 2, 140, 600], ['verrou', 2, 190, 750], ['tapisserie', 2, 240, 950], ['cheminee', 3, 340, 1400], ['girouette', 3, 420, 1800], ['fontaine', 3, 500, 2200], ['blason', 4, 620, 2800], ['vitrail', 4, 720, 3600], ['trone', 4, 850, 6000]]);
palier(ROLES, [['serveur', 0], ['brasseur', 0], ['cuisinier', 1], ['valet', 1], ['barde', 2], ['garde', 2]]);
for (const [k, w] of [['serveur', 10], ['brasseur', 14], ['cuisinier', 14], ['valet', 9], ['barde', 16], ['garde', 14]]) ROLES[k].wage = w;
for (const [k, renown] of [['marchand', 150], ['moine', 220], ['chevalier', 420], ['noble', 620], ['nain', 140], ['aventurier', 200], ['sorciere', 280], ['ambassadeur', 850]]) PATRONS[k].renown = renown;
// Fonctions qui s'ouvrent avec les chapitres, et ce que la maison peut gagner de renommée par jour
const FEATURES = { des: 1, expeditions: 2, fetes: 2, contrats: 3 };
const RENOWN_CAP = [10, 14, 14, 15, 17, 24, 30, 40];
// Ce qu'apporte un chapitre : pour le panneau des objectifs et la fenêtre de chapitre
function unlocksAt(n) {
  const names = o => Object.values(o).filter(d => d.ch === n && !d.voie).map(d => d.name), count = o => Object.values(o).filter(d => d.ch === n && !d.voie).length, l = [];
  const rooms = names(ROOMS); if (rooms.length) l.push('Salles : ' + rooms.join(', '));
  const roles = names(ROLES); if (roles.length) l.push('Personnel : ' + roles.join(', '));
  const x = [[count(STYLES), 'bière'], [count(DISHES), 'plat'], [count(DECOR), 'embellissement']].filter(a => a[0]).map(a => `${a[0]} ${a[1]}${a[0] > 1 ? 's' : ''}`); if (x.length) l.push(x.join(', ') + ' de plus');
  const extra = [null, ['salles de niveau 2', 'partie de dés', 'habitués'], ['une spécialité à choisir, avec son bâtiment', 'soirées à thème', 'expéditions', 'ménestrels'], ['salles de niveau 3', 'contrats et concours'], ['la visite du roi']][n]; if (extra) l.push(extra.join(', '));
  return l;
}

// Bières découvertes depuis le début du chapitre 2 (S.bieres0 : ce qu'on connaissait en y entrant). S'il n'en reste aucune à trouver, c'est acquis.
const nouvellesBieres = S => Object.keys(STYLES).some(k => !STYLES[k].cadeau && !S.known.includes(k) && (STYLES[k].ch || 0) <= S.chapter) ? S.known.length - (S.bieres0 ?? 2) : 2;
// Objectifs : [texte, valeur courante, cible]
const CHAPTERS = [
  { title: 'Une enseigne au bord du chemin', text: 'Votre grand-tante vous lègue un lopin de terre au bord du chemin, et de quoi acheter les premières poutres. Bâtissez votre taverne, faites couler la bière et remplissez les tabourets.',
    goals: [['Servir 60 clients', S => S.stats.served, 60], ['Brasser 5 brassins', S => S.stats.brews, 5], ['Atteindre 40 de renommée', S => Math.floor(S.renown), 40]], coins: 100, fav: 'village' },
  { title: 'L’odeur du ragoût', text: 'Les gens boivent mieux le ventre plein. Il vous faut une cuisine et un maître-brasseur curieux.',
    goals: [['Servir 80 plats', S => S.stats.dishes, 80], ['Découvrir 2 nouvelles bières', S => nouvellesBieres(S), 2], ['Atteindre 130 de renommée', S => Math.floor(S.renown), 130]], coins: 150, fav: 'guilde' },
  { title: 'La halte des voyageurs', text: 'La route de l’abbaye passe devant chez vous. Offrez des lits aux voyageurs et agrandissez la maison.',
    goals: [['Atteindre 300 de renommée', S => Math.floor(S.renown), 300], ['Loger 30 voyageurs', S => S.stats.lodged, 30], ['Découvrir 7 bières', S => S.known.length, 7], ['Posséder 10 salles', S => S.rooms.length, 10]], coins: 300, fav: 'eglise' },
  { title: 'La meilleure table du comté', text: 'On parle de vous jusqu’au château. La guilde accepte enfin de signer avec vous : tenez parole, un contrat manqué coûte cher.',
    goals: [['Atteindre 580 de renommée', S => Math.floor(S.renown), 580], ['Honorer 4 contrats', S => S.stats.contracts, 4], ['Découvrir 10 bières', S => S.known.length, 10], ['Avoir 6 salles de niveau 2 ou 3', S => S.rooms.filter(r => r.level >= 2).length, 6]], coins: 600, fav: 'couronne' },
  { title: 'Le banquet du roi', text: 'Un héraut l’annonce : le roi passera par ici. Préparez une cuvée digne de lui.',
    goals: [['Atteindre 1 000 de renommée', S => Math.floor(S.renown), 1000], ['4 tonneaux de Réserve du Roi (qualité 75+)', S => S.barrels.filter(b => b.style === 'royale' && b.q >= 75 && b.pints >= PINTS).length, 4], ['Économiser 8 000 deniers', S => Math.floor(S.coins), 8000]], coins: 0, fav: 'couronne' },
  { title: 'Le Cygne d’Argent', text: 'Le succès attire. Une taverne rivale vient d’ouvrir : nappes blanches, serveurs muets, et un cygne en vitrine. Le concours du comté vous départagera chaque semaine.',
    goals: [['Gagner 3 coupes au concours', S => S.stats.cups, 3], ['Bâtir deux de ces salles : fournil, oratoire, étuves, écurie', S => ['four', 'chapelle', 'bains', 'ecurie'].filter(t => countRooms(S, t)).length, 2], ['Découvrir 15 bières', S => S.known.length, 15]], coins: 1500, fav: 'guilde' },
  { title: 'Les quatre saisons', text: 'On vient désormais de l’autre côté des montagnes. Que chaque saison ait sa fête, et que le bourg entier danse chez vous.',
    goals: [['Célébrer 6 fêtes de saison', S => S.stats.feasts, 6], ['Atteindre 1 500 de renommée', S => Math.floor(S.renown), 1500], ['Avoir 8 salles au niveau 3', S => S.rooms.filter(r => r.level === 3).length, 8]], coins: 3000, fav: 'village' },
  { title: 'La légende du Sanglier', text: 'Le Cygne chancelle, les conteurs taillent leur plume. Il ne reste qu’à leur donner une bonne fin.',
    goals: [['Gagner 6 coupes au concours', S => S.stats.cups, 6], ['Économiser 30 000 deniers', S => Math.floor(S.coins), 30000], ['Atteindre 2 200 de renommée', S => Math.floor(S.renown), 2200]], coins: 10000, fav: 'couronne' }
];
// Escalier en zigzag de la tour (x de -100 à 0). Pour une hauteur f (étage fractionnaire), x des pieds ; y = -f * CELL_H - SLAB.
// Demi-volée basse : de xb (palier d'étage) vers xa (palier de repos) ; demi-volée haute : retour vers xb, un étage plus haut.
const STAIR = { xb: -18, xa: -82, x(f) { const h = f - Math.floor(f); return h <= .5 ? this.xb + (this.xa - this.xb) * h * 2 : this.xa + (this.xb - this.xa) * (h - .5) * 2; } };
const PINTS = 16, KING_CH = 4;
const countRooms = (S, t) => S.rooms.filter(r => r.type === t).length;

// Noms entiers à jeux de mots
const NOMS_H = ['Jehan Bonneau', 'Marc Assin', 'Aubin Marie', 'Guy Gnol', 'Yves Rogne', 'Paul Ochon', 'Colin Maillard', 'Gontran Chopine Quille', 'Alain Proviste', 'Jean Tanrien', 'Foulques Lorique', 'Côme Ilfaut', 'Aubert Gine', 'Rémi Fassol', 'Gauvain Rouge', 'Yvain Debière', 'Justin Petitverre', 'Odon Dodu', 'Aymeric Ochet', 'Thierry Gole', 'Sacha Rue', 'Barthélemy Louche'];
const NOMS_F = ['Ella Soif', 'Odette Rit', 'Margot Goulue', 'Alix Ir', 'Rose Houblon', 'Aude Vaisselle', 'Blanche Mousse', 'Anne Chois', 'Marie Golade', 'Claire Voyante', 'Sophie Stiquée', 'Lara Masse', 'Gertrude Tambouille', 'Ysolde Monnaie', 'Armelle Odie', 'Pétronille Croûton', 'Clémentine Pressée', 'Jehanne Neton', 'Perrine Avoine', 'Aline Ettoile', 'Élise Jambonne', 'Agathe Lechat'];
const TRAITS = {
  rapide:   { name: 'Pied léger', desc: 'Se déplace 25 % plus vite.' },
  doue:     { name: 'Doué', desc: 'Apprend deux fois plus vite.' },
  jovial:   { name: 'Jovial', desc: 'Remonte le moral de l’équipe.' },
  frugal:   { name: 'Frugal', desc: 'Salaire réduit d’un quart.' },
  robuste:  { name: 'Robuste', desc: 'Son moral baisse deux fois moins.' },
  grognon:  { name: 'Grognon', desc: 'Moral fragile, mais 15 % plus efficace.' }
};

// Soirées à thème, à partir de 18 h le jour choisi, une fois tous les trois jours
const FETES = {
  bal:     { name: 'Soirée dansante', cost: 50, renown: 15, icon: 'note', desc: 'On pousse les tables et deux voisins sortent leurs instruments. Plus de monde et de bonne humeur, encore mieux avec une scène.', crowd: 1.2, sat: 7, boost: { paysan: 2, bucheron: 2 }, brawl: 1.2 },
  contes: { name: 'Nuit des contes', cost: 60, renown: 20, icon: 'book', desc: 'Clients plus indulgents et plus heureux. Moines et pèlerins accourent.', crowd: 1.1, sat: 9, boost: { moine: 3, pelerin: 3 } },
  des:     { name: 'Tournoi de dés', cost: 90, renown: 60, icon: 'jeux', desc: 'Foule de soldats et de bûcherons, mises sur la table, bagarres probables.', crowd: 1.55, sat: 2, boost: { soldat: 3, bucheron: 2 }, bet: 4, brawl: 2.5 },
  foire:   { name: 'Foire aux bières', cost: 150, renown: 150, icon: 'barrel', desc: 'Chacun boit une chope de plus et la renommée gagnée augmente de moitié.', crowd: 1.3, sat: 4, boost: { marchand: 2 }, drink: 1, fame: 1.5 },
  banquet: { name: 'Banquet des seigneurs', cost: 320, renown: 260, icon: 'crown', desc: 'Nobles et chevaliers à toutes les tables, bourses pleines, exigences élevées.', crowd: 1, sat: -3, boost: { noble: 6, chevalier: 6 } },
  mai:      { name: 'Fête de mai', season: 0, icon: 'mai', desc: 'On danse autour de l’arbre enrubanné. Clients joyeux, sorcières de sortie.', crowd: 1.3, sat: 7, boost: { sorciere: 3, paysan: 2 } },
  jean:     { name: 'Feux de la Saint-Jean', season: 1, icon: 'jean', desc: 'Grand feu dans la cour : foule énorme, gosiers secs, esprits échauffés.', crowd: 1.55, sat: 4, boost: { soldat: 2, aventurier: 2 }, drink: 1, brawl: 1.6 },
  vendange: { name: 'Fête des récoltes', season: 2, icon: 'vendange', desc: 'Les marchands affluent et l’on parlera de vous : renommée augmentée de moitié.', crowd: 1.3, sat: 5, boost: { marchand: 3, nain: 2 }, fame: 1.5 },
  noel:     { name: 'Veillée de Noël', season: 3, icon: 'noel', desc: 'Houx, bûche et chansons. Tout le monde est de bonne humeur, même le bailli.', crowd: 1.35, sat: 14, boost: { pelerin: 2, noble: 2 } }
};
palier(FETES, [['contes', 2, 160], ['des', 2, 220], ['foire', 3, 360], ['banquet', 4, 620]]);
const LEVELS = {
  doux:   { name: 'Paisible', desc: '500 deniers, clients patients, taxe légère.', coins: 500, pat: 1.35, tax: .7 },
  normal: { name: 'Tavernier', desc: '300 deniers, l’équilibre prévu.', coins: 300, pat: 1, tax: 1 },
  rude:   { name: 'Rude hiver', desc: '180 deniers, clients pressés, bailli gourmand.', coins: 180, pat: .75, tax: 1.35 }
};
const DEEDS = [
  ['chope', 'Première tournée', 'Tirer 50 chopes', S => S.stats.pints, 50, 'mug'], ['mille', 'Mille et une chopes', 'Tirer 1 001 chopes', S => S.stats.pints, 1001, 'barrel'],
  ['table', 'Table ouverte', 'Servir 200 plats', S => S.stats.dishes, 200, 'ragout'], ['lits', 'Draps propres', 'Loger 50 voyageurs', S => S.stats.lodged, 50, 'bed'],
  ['six', 'Nez de brasseur', 'Découvrir 6 bières', S => S.known.length, 6, 'book'], ['douze', 'Maître-brasseur', 'Découvrir 12 bières', S => S.known.length, 12, 'star'],
  ['contrat', 'Parole tenue', 'Honorer 10 contrats', S => S.stats.contracts, 10, 'scroll'], ['riche', 'Bourse pansue', 'Posséder 5 000 deniers', S => S.coins, 5000, 'coin'],
  ['salles', 'Bâtisseur', 'Posséder 18 salles', S => S.rooms.length, 18, 'hammer'], ['joie', 'Maison du bonheur', 'Finir un soir à 85 % de clients contents (30 servis)', S => S.bestSat || 0, 85, 'heart'],
  ['fetes', 'Roi de la fête', 'Donner 5 soirées à thème', S => S.stats.fetes || 0, 5, 'note'], ['voleurs', 'Main au collet', 'Attraper 5 voleurs', S => S.stats.caught || 0, 5, 'sword'],
  ['equipe', 'Grande famille', 'Avoir 10 employés', S => S.staff.length - 1, 10, 'people'], ['expert', 'Fine fleur', 'Un employé au talent 5', S => Math.max(0, ...S.staff.filter(p => p.wage).map(p => p.skill)), 5, 'renown'],
  ['tout', 'Encyclopédie de la mousse', 'Découvrir les 17 bières', S => S.known.length, 17, 'grimoire'], ['coupes', 'Vitrine pleine', 'Gagner 3 coupes au concours', S => S.stats.cups || 0, 3, 'coupe'], ['saisons', 'Almanach vivant', 'Célébrer 8 fêtes de saison', S => S.stats.feasts || 0, 8, 'calendrier'], ['legende', 'La légende', 'Achever le second acte', S => S.legend ? 1 : 0, 1, 'crown'],
  ['bourg', 'Bienfaiteur du bourg', 'Achever les quatre travaux du bourg', S => (S.works || []).length, 4, 'crown'],
  ['chat', 'Ami des chats', 'Caresser le chat 10 fois', S => S.stats.cat || 0, 10, 'moral'], ['amis', 'Table d’amis', 'Gagner le dernier cœur de 3 habitués', S => Object.values(S.hosts || {}).filter(h => h.pts >= 12).length, 3, 'host'], ['reliques', 'Cabinet de curiosités', 'Rapporter les 8 reliques', S => (S.relics || []).length, 8, 'relic'],
  ['des', 'Main chaude', 'Gagner 5 parties de dés', S => S.stats.dice || 0, 5, 'dice'], ['savant', 'Grand clerc', 'Apprendre 10 savoirs', S => (S.savoirs || []).length, 10, 'grimoire'], ['roi', 'Fournisseur du roi', 'Servir Sa Majesté', S => S.won ? 1 : 0, 1, 'crown']
];
