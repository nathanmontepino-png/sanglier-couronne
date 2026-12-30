// Vue de dehors : la façade suit exactement les pièces bâties ; on l'embellit pour gagner de la renommée.
// État persistant : Sim.S.exterieur = { buy: [identifiants] }. Global : Exterieur.
const Exterieur = (() => {
  const INK = '#2a1a16', GOLD = '#e8b23a', TAU = Math.PI * 2, CW = 160, CH = 140, TW = 100;
  const { sin, cos, min, max, round, floor, PI } = Math;
  // [clé, nom, prix, renommée requise, renommée gagnée, description]
  const LIST = [
    ['colombages', 'Colombages peints', 80, 0, 4, 'Poutres au rouge sang-de-bœuf, clouées de laiton.'],
    ['fleurs', 'Jardinières fleuries', 90, 0, 4, 'Géraniums et soucis à chaque fenêtre.'],
    ['lanternes', 'Lanternes de façade', 130, 0, 5, 'Elles guident les voyageurs à la nuit tombée.'],
    ['pavage', 'Pavage de l’entrée', 180, 20, 6, 'Fini la boue devant la porte.'],
    ['enduit', 'Chaux et ocre', 220, 30, 6, 'Des murs clairs, lissés de frais.'],
    ['terrasse', 'Tables de plein air', 240, 40, 6, 'On boit au soleil, dans la cour.'],
    ['porche', 'Porche sculpté', 280, 50, 8, 'Un auvent de tuiles sur deux piliers de chêne.'],
    ['lierre', 'Glycine grimpante', 200, 60, 6, 'Elle habille la tour de grappes mauves.'],
    ['puits', 'Puits couvert', 300, 70, 7, 'Margelle de pierre, seau et petit toit.'],
    ['bannieres', 'Bannières au blason', 320, 80, 8, 'Vos armes claquent au vent.'],
    ['jardin', 'Jardin clos', 380, 100, 10, 'Carrés de simples, choux et rosiers.'],
    ['girouette', 'Girouettes et épis', 420, 120, 8, 'Coqs de cuivre et épis dorés sur les faîtes.'],
    ['vitraux', 'Vitraux de façade', 700, 180, 14, 'La maison brille comme une enluminure.'],
    ['fontaine', 'Fontaine au sanglier', 850, 220, 16, 'Une eau claire au milieu de la cour.'],
    ['horloge', 'Horloge de la tour', 900, 260, 16, 'Tout le bourg lit l’heure chez vous.']
  ];
  // Embellir se mérite : prix doublés et renommée plus haute qu'au début
  for (const d of LIST) { d[2] = round(d[2] * 2.4 / 10) * 10; d[3] = round(d[3] * 2.6 / 10) * 10; d[4] = max(2, round(d[4] / 2)); }
  const state = () => { const S = Sim.S; return S.exterieur || (S.exterieur = { buy: [] }); };
  let vue = null; // pendant un chantier, on peint aussi l'apparence d'avant
  const ex = () => vue || (Sim.S && Sim.S.exterieur);
  const has = k => !!ex() && ex().buy.includes(k);
  const travaux = (c, dessin) => { const a = typeof Chantier !== 'undefined' && Chantier.avant(); if (!a) return dessin(); vue = a.apparence; try { dessin(); } finally { vue = null; } c.save(); c.beginPath(); a.neuf(c); c.clip(); dessin(); c.restore(); };
  // ───────────── couleurs et matériaux ─────────────
  // [clé, nom, couleur de l'échantillon, prix, renommée requise] ; le premier de chaque liste est celui d'origine
  const CHOIX = {
    mur: ['Murs du rez-de-chaussée', [['pierre', 'Pierre grise', '#9b8f86', 0, 0], ['gres', 'Grès rose', '#c58e78', 220, 0], ['rondins', 'Rondins', '#8a5a34', 260, 30], ['brique', 'Brique', '#a8503a', 320, 60], ['blanche', 'Pierre de taille', '#ddd3c2', 600, 220]]],
    enduit: ['Enduit des étages', [['naturel', 'Naturel', '#bba98c', 0, 0], ['ocre', 'Ocre', '#e7b866', 90, 0], ['rose', 'Vieux rose', '#e7a99a', 90, 0], ['sauge', 'Sauge', '#b9c59a', 90, 0], ['azur', 'Azur pâle', '#a9c3d6', 140, 40], ['sang', 'Sang-de-bœuf', '#b5554a', 140, 80]]],
    bois: ['Poutres', [['chene', 'Chêne', '#634a37', 0, 0], ['noir', 'Noir de suie', '#2c2322', 0, 0], ['vert', 'Vert forêt', '#3f6b45', 60, 0], ['bleu', 'Bleu roi', '#2f4a78', 120, 50], ['rouge', 'Rouge vif', '#9c2f22', 120, 50]]],
    toit: ['Toiture', [['tuile', 'Tuiles rouges', '#a6452f', 0, 0], ['chaume', 'Chaume', '#c9a455', 200, 0], ['bardeau', 'Bardeaux de bois', '#7a5434', 240, 20], ['ardoise', 'Ardoise', '#55657a', 420, 80], ['verni', 'Tuiles vernissées', '#3f7a5a', 900, 250]]],
    tour: ['Flèche de la tour', [['bleu', 'Ardoise bleue', '#3a5686', 0, 0], ['rouge', 'Tuile rouge', '#9c3b2c', 150, 0], ['vert', 'Cuivre vert', '#3d8270', 260, 60], ['violet', 'Violette', '#5e3f7a', 260, 60], ['or', 'Dorée', '#c9962e', 1200, 300]]],
    porte: ['Porte', [['chene', 'Chêne', '#7a4526', 0, 0], ['vert', 'Verte', '#3c6b40', 60, 0], ['bleu', 'Bleue', '#2f4f80', 60, 0], ['rouge', 'Rouge', '#9c2f22', 60, 0], ['noire', 'Noire cloutée d’or', '#2a2226', 300, 100]]],
    volets: ['Volets', [['assortis', 'D’origine', '#6d5138', 0, 0], ['vert', 'Verts', '#3f6b45', 70, 0], ['bleu', 'Bleus', '#2f4a78', 70, 0], ['rouge', 'Rouges', '#a8352a', 70, 0], ['jaune', 'Jaunes', '#d9a02e', 70, 0], ['blanc', 'Blancs', '#e9dfc8', 70, 0]]],
    lanterne: ['Lanternes', [['fer', 'Fer forgé', '#4a4552', 0, 0], ['torche', 'Torches', '#c2562a', 80, 0], ['navet', 'Navets sculptés', '#e8dcc0', 120, 0], ['lampion', 'Lampions', '#d8432b', 180, 40], ['cuivre', 'Cuivre ouvragé', '#c98a3e', 350, 120]]],
    fanions: ['Guirlandes', [['aucune', 'Aucune', '#f3e6c4', 0, 0], ['rouge', 'Fanions rouges', '#b32d18', 80, 0], ['ail', 'Tresses d’ail', '#efe6d2', 90, 0], ['bigarre', 'Fanions bigarrés', '#e8b23a', 140, 20], ['fleurs', 'Guirlandes de fleurs', '#e58aa6', 220, 60]]]
  };
  const style = k => (ex() && ex().style && ex().style[k]) || CHOIX[k][1][0][0];
  const teinte = k => CHOIX[k][1].find(o => o[0] === style(k))[2];

  const beauty = () => LIST.reduce((n, d) => n + (has(d[0]) ? d[4] : 0), 0);
  const daily = () => Math.round(beauty() / 30 * 10) / 10;

  // ───────────── cour et abords (visibles dans les deux vues) ─────────────
  const COUR = [['terrasse', 130], ['puits', 70], ['jardin', 170], ['fontaine', 120]];
  const courW = () => COUR.reduce((n, [k, w]) => n + (has(k) ? w : 0), 0);
  const rightEdge = () => { let r = 0; for (const o of Sim.S.rooms) if (o.f === 0) r = max(r, (o.c + ROOMS[o.type].w) * CW); return r; };

  const table = (c, K, x) => {
    K.ell(c, x, 0, 30, 3, 'rgba(24,8,24,.28)', null);
    for (const d of [-22, 22]) { K.vol(c, x + d - 7, -15, 14, 4, '#96602f', 1); K.line(c, [x + d - 4, -11, x + d - 5, 0], INK, 3); K.line(c, [x + d + 4, -11, x + d + 5, 0], INK, 3); }
    K.line(c, [x - 9, -22, x + 9, 0], INK, 4.4); K.line(c, [x + 9, -22, x - 9, 0], INK, 4.4); K.line(c, [x - 9, -22, x + 9, 0], '#8a5a34', 2.4); K.line(c, [x + 9, -22, x - 9, 0], '#8a5a34', 2.4); K.vol(c, x - 17, -26, 34, 5, '#a8743f', 1.5);
    for (const d of [-9, 7]) { K.rrp(c, x + d - 3, -34, 6, 8, 1); K.fs(c, '#b9c2ca', INK, 1); K.ell(c, x + d, -34.5, 3.6, 1.6, '#fff6dc', INK, .7); }
  };
  const PAINT = {
    pavage(c, K, R, x0, x1) {
      for (let j = 0; j < 3; j++) for (let x = x0 - (j % 2) * 7; x < x1;) { const w = 11 + R() * 9, y = -6 + j * 4.6; K.rrp(c, x, y, w - 1.6, 4.4, 2); K.fs(c, K.mix(['#a2958a', '#8d8480', '#b4a492'][floor(R() * 3)], '#4a3a3a', j * .12), 'rgba(40,24,26,.7)', .8); K.line(c, [x + 2, y + 1.1, x + w - 5, y + 1.1], 'rgba(255,244,216,.45)', .8); x += w; }
    },
    terrasse(c, K, R) { table(c, K, 34); table(c, K, 96); K.line(c, [65, 0, 65, -58], INK, 4); K.line(c, [65, 0, 65, -58], '#8a5a34', 2.2); for (let i = -3; i < 3; i++) { c.beginPath(); c.moveTo(65, -74); c.lineTo(65 + i * 13, -54); c.lineTo(65 + (i + 1) * 13, -54); c.closePath(); K.fs(c, i % 2 ? '#f1e2bd' : '#b32d18', INK, 1); } K.circ(c, 65, -75, 2.6, GOLD, INK, .9); },
    puits(c, K, R) {
      const x = 34; K.ell(c, x, 0, 30, 3.4, 'rgba(24,8,24,.3)', null);
      for (const d of [-21, 21]) K.vol(c, x + d - 2.6, -68, 5.2, 48, '#7a4a26', 1);
      K.stones(c, x - 24, -28, 48, 28, '#a89d93', R, 8); c.fillStyle = K.cylG(c, x - 24, 48, 1); c.fillRect(x - 24, -28, 48, 28); c.strokeStyle = INK; c.lineWidth = 1.3; c.strokeRect(x - 24, -28, 48, 28); K.vol(c, x - 27, -32, 54, 6, '#cfc4b4', 1.5);
      K.line(c, [x - 20, -55, x + 20, -55], INK, 4); K.line(c, [x - 20, -55, x + 20, -55], '#a8743f', 2.4); K.line(c, [x + 3, -55, x + 3, -42], '#d9c08a', 1.2); K.poly(c, [x - 3, -42, x + 9, -42, x + 7, -32, x - 1, -32], '#8a5a34', INK, 1.1);
      K.poly(c, [x - 33, -64, x, -88, x + 33, -64], '#a6452f', INK, 1.4); for (let i = -2; i < 3; i++) K.line(c, [x + i * 8, -64, x + i * 2, -84], 'rgba(42,14,20,.55)', .9); K.vol(c, x - 34, -66, 68, 4.4, '#6b3d20', 1);
    },
    jardin(c, K, R) {
      for (let b = 0; b < 3; b++) { const x = 14 + b * 50; K.poly(c, [x, 0, x + 4, -8, x + 40, -8, x + 44, 0], '#6b4630', INK, 1.1); for (let i = 0; i < 5; i++) { const X = x + 7 + i * 7.6; if (b === 0) { K.circ(c, X, -11, 4.4, '#7fa05a', INK, .9); K.circ(c, X, -11.6, 2.2, '#a8c47a', null); } else if (b === 1) { K.line(c, [X, -8, X + (R() - .5) * 4, -18 - R() * 6], '#4f7a35', 1.6); for (let q = 0; q < 3; q++) K.ell(c, X + (R() - .5) * 6, -16 - q * 3, 1.8, 3, '#6f9440', null); } else { K.line(c, [X, -8, X, -17 - (i % 2) * 4], '#4f7a35', 1.4); K.circ(c, X, -18 - (i % 2) * 4, 3, ['#d8432b', '#f4c24a', '#e58aa6'][i % 3], INK, .7); K.circ(c, X, -18 - (i % 2) * 4, 1, '#7a3a1c', null); } } }
      K.vol(c, 159, -40, 5, 40, '#7a4a26', 1); K.circ(c, 161.5, -52, 14, '#4f7a35', INK, 1.1); K.dabs(c, 161.5, -53, 14, 13, 70, 2.6, '#6f9a4a', R, .34); for (let i = 0; i < 6; i++) K.circ(c, 150 + R() * 23, -62 + R() * 20, 2, '#c0402c', 'rgba(42,20,20,.7)', .6);
      for (let x = 4; x < 172; x += 12) K.poly(c, [x, 0, x, -14, x + 2.4, -17.4, x + 4.8, -14, x + 4.8, 0], '#b98a52', INK, .9); K.line(c, [2, -10, 172, -10], INK, 2.6); K.line(c, [2, -10, 172, -10], '#a3743f', 1.2);
    },
    fontaine(c, K, R) {
      const x = 60; K.ell(c, x, 1, 48, 5, 'rgba(24,8,24,.3)', null); K.ell(c, x, -19, 42, 7.6, '#8d8480', INK, 1.3); K.ell(c, x, -18.6, 37, 5.6, '#4f9ab4', INK, .9);
      K.poly(c, [x - 8, -18, x - 5, -52, x + 5, -52, x + 8, -18], '#b9ad9f', INK, 1.2); K.ell(c, x, -52, 20, 4, '#cfc4b4', INK, 1.1); K.ell(c, x, -52.4, 16, 2.4, '#6fb8cc', null); K.vol(c, x - 3, -66, 6, 14, '#b9ad9f', 1); K.bete(c, 'sanglier', x, -73, .66, '#9a8f86');
      const p = () => { c.beginPath(); c.moveTo(x - 42, -19); c.quadraticCurveTo(x, -6, x + 42, -19); c.lineTo(x + 40, -3); c.quadraticCurveTo(x, 8, x - 40, -3); c.closePath(); }; p(); c.save(); c.clip(); K.stones(c, x - 44, -20, 88, 30, '#aaa094', R, 8); c.fillStyle = K.cylG(c, x - 42, 84, 1.2); c.fillRect(x - 44, -20, 88, 30); c.restore(); p(); K.fs(c, null, INK, 1.3); K.curve(c, [x - 42, -19, x, -6, x + 42, -19], INK, 5); K.curve(c, [x - 42, -19, x, -6, x + 42, -19], '#cfc4b4', 3);
    }
  };
  const SIZE = { terrasse: [140, 86], puits: [76, 96], jardin: [190, 76], fontaine: [124, 90] };

  const peindreCour = (c, S, env) => {
    if (!S || !S.rooms.length) return; const K = ArtWorld.kit, t = env.t || 0, sky = K.sky(env), dark = sky.dark, veil = .46 * sky.night;
    const item = (key, x, w, h, paint, mx = 6) => { const e = K.bake(key, w, h, mx, h - 12, q => { paint(q); K.grain(q, -mx, 12 - h, w, h, .45); }); K.put(c, e, x, 0); K.nightVeil(c, e, x, 0, veil); };
    c.save(); c.lineJoin = c.lineCap = 'round';
    for (const v of ArtWorld.flues()) if (v.top < 0) { // feu en sous-sol sans étage au-dessus : la souche sort de terre
      item('XVENT', v.x, 40, 70, q => { const R = K.rng(5); K.stones(q, -9, -34, 18, 34, '#a05c4c', R, 6); q.strokeStyle = INK; q.lineWidth = 1.2; q.strokeRect(-9, -34, 18, 34); K.vol(q, -12, -39, 24, 6, '#b9aa9a'); K.vol(q, -4, -46, 8, 8, '#b0603f', 1); }, 20); K.smoke(c, v.x, -48, t + v.x * .1, .55, sky);
    }
    if (has('pavage')) item('XPAV', -330, 236, 26, q => PAINT.pavage(q, K, K.rng(12), 0, 228), 2);
    let x = rightEdge() + 40;
    for (const [k, w] of COUR) { if (!has(k)) continue; const [bw, bh] = SIZE[k];
      if (!K.off(c, x - 10, -bh, bw + 20, bh + 10)) {
        item('X' + k, x, bw, bh, q => PAINT[k](q, K, K.rng(k.length * 7)));
        if (k === 'fontaine') { const X = x + 60; c.lineWidth = 1.3; c.strokeStyle = 'rgba(214,242,250,.85)'; c.beginPath(); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const a = sin(t * 9 + i * 2 + d) * .7; c.moveTo(X + d * 3, -66); c.quadraticCurveTo(X + d * (8 + i * 3), -74 + i * 2, X + d * (12 + i * 4) + a, -53); c.moveTo(X + d * (16 + i * 3), -52); c.quadraticCurveTo(X + d * (22 + i * 5), -50, X + d * (24 + i * 6) + a, -19); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 10; i++) { const u = (t * 1.1 + i * .1) % 1, d = i % 2 ? 1 : -1; c.fillRect(X + d * (18 + u * 9), -51 + u * u * 32, 1.5, 2); } }
      }
      x += w;
    }
    if (has('lanternes') && dark > .05) for (const X of [-300, rightEdge() + 34]) K.glow(c, X, -6, 60, .3 * dark);
    c.restore();
  };

  const cour = (c, S, env) => travaux(c, () => peindreCour(c, S, env));

  // ───────────── façade ─────────────
  let spent = 0; const seen = new Set();
  const baked = (c, key, w, h, mx, my, paint, x, y) => { // mise en cache étalée : jamais de gel
    const K = ArtWorld.kit; if (!seen.has(key) && spent > 45) { c.fillStyle = '#9d8d7c'; c.fillRect(x - mx + 4, y - my + 6, w - 8, h - 12); return null; }
    const t0 = performance.now(), e = K.bake(key, w, h, mx, my, paint); spent += performance.now() - t0; seen.add(key); return e;
  };
  const glassDay = (c, K, p, x, y, w, h, stain) => {
    p(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#9fbfd2'); g.addColorStop(.4, '#4d6a86'); g.addColorStop(1, '#26324a'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    if (stain) { const C = ['#d8432b', '#e8b23a', '#2f6ac0', '#3f9a5a', '#8a4a9a']; c.globalAlpha = .78; const n = 4, m = max(4, round(h / (w / n))); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) K.flat(c, x + i * w / n, y + j * h / m, w / n + .2, h / m + .2, C[(i * 2 + j * 3 + (i * j) % 2) % 5]); c.globalAlpha = 1; K.circ(c, x + w / 2, y + h * .34, w * .26, '#f3d27a', INK, .9); K.circ(c, x + w / 2, y + h * .34, w * .1, '#d8432b', INK, .6); }
    K.poly(c, [x, y + h * .7, x + w * .5, y, x + w * .75, y, x, y + h], 'rgba(255,255,255,.2)', null); c.restore();
  };
  const bars = (c, K, x, y, w, h) => { c.beginPath(); for (let i = -h; i < w + h; i += 7) { c.moveTo(x + i, y); c.lineTo(x + i + h, y + h); c.moveTo(x + i, y); c.lineTo(x + i - h, y + h); } c.strokeStyle = 'rgba(30,18,22,.55)'; c.lineWidth = .7; c.stroke(); K.line(c, [x + w / 2, y, x + w / 2, y + h], INK, 2.4); };
  // fenêtre : peinte de jour, sa position est retenue pour l'allumer le soir
  const win = (c, K, A, x, y, w, h, o) => {
    const arch = o.arch, shape = (d = 0) => { if (arch) K.archP(c, x - d, y - d, w + d * 2, h + d * 1.6); else { c.beginPath(); c.rect(x - d, y - d, w + d * 2, h + d * 2); } };
    shape(4); K.fs(c, o.frame, INK, 1.3); shape(); K.fs(c, '#26324a', null);
    glassDay(c, K, shape, x, y, w, h, o.stain); c.save(); shape(); c.clip(); if (!o.stain) bars(c, K, x, y, w, h); else K.line(c, [x + w / 2, y, x + w / 2, y + h], INK, 1.6); c.restore(); shape(); K.fs(c, null, INK, 1.2);
    if (o.shut) for (const d of [-1, 1]) { const X = d < 0 ? x - 15 : x + w + 5; K.planks(c, X, y - 1, 10, h + 2, o.shut, 2, true, K.rng(x)); c.strokeStyle = INK; c.lineWidth = 1.1; c.strokeRect(X, y - 1, 10, h + 2); for (const q of [.2, .76]) K.line(c, [X, y + h * q, X + 10, y + h * q], INK, 1.8); }
    K.vol(c, x - 7, y + h + 2, w + 14, 5, o.sill || o.frame, 1);
    if (o.flowers) { K.box(c, x - 3, y + h + 6, w + 6, 8, '#8a4a2b', 1.4, INK, 1.1); for (let i = 0; i < w / 4.4; i++) { const X = x + i * 4.4, Y = y + h + 3 - (i % 3) * 2.6; K.line(c, [X, y + h + 8, X, Y], '#4f7a35', 1.5); K.circ(c, X, Y, 2.6, ['#d8432b', '#f4c24a', '#f7e6ee'][i % 3], INK, .6); K.circ(c, X, Y, .8, '#7a3a1c', null); } for (let i = 0; i < 3; i++) K.ell(c, x + 2 + i * w * .45, y + h + 14 + i % 2 * 2, 2.4, 4, '#5b8a3c', 'rgba(42,26,22,.6)', .6); }
    A.push({ x, y, w, h, arch: !!arch, stain: !!o.stain });
  };
  const signboard = (c, K, x, y, kind) => { // petite enseigne de métier sur potence
    K.line(c, [x - 16, y, x + 16, y], INK, 3.4); K.line(c, [x - 16, y, x + 16, y], '#77747e', 1.4); K.curve(c, [x - 16, y + 12, x - 4, y + 10, x + 4, y], INK, 2);
    for (const d of [-9, 9]) K.line(c, [x + d, y, x + d, y + 7], INK, 1.2); K.box(c, x - 14, y + 7, 28, 25, '#8a5a34', 5, INK, 1.5); c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(x - 11, y + 10, 22, 19);
    const X = x, Y = y + 20;
    if (kind === 'chope') { K.rrp(c, X - 6, Y - 6, 10, 13, 1.5); K.fs(c, '#e8b23a', INK, 1); c.beginPath(); c.arc(X + 4, Y, 4, -1.5, 1.5); K.fs(c, null, INK, 2); K.ell(c, X - 1, Y - 6.5, 6, 2.6, '#fff6dc', INK, .8); }
    else if (kind === 'pain') { K.ell(c, X, Y + 1, 10, 6, '#e0a04a', INK, 1); for (const d of [-4, 1, 5]) K.line(c, [X + d - 1, Y + 2, X + d + 2, Y - 3], '#fbe2ac', 1.4); }
    else if (kind === 'tonneau') { K.ell(c, X, Y, 8.4, 9, '#b07a3a', INK, 1.1); for (const d of [-5, 5]) K.line(c, [X - 7, Y + d, X + 7, Y + d], '#8b8794', 1.8); K.circ(c, X, Y, 1.8, INK, null); }
    else if (kind === 'des') { K.box(c, X - 9, Y - 3, 10, 10, '#fff6dc', 1.6, INK, 1); K.box(c, X, Y - 8, 9, 9, '#fff6dc', 1.6, INK, 1); for (const [a, b] of [[-4, 2], [4.5, -3.5], [2, -6], [7, -1]]) K.circ(c, X + a, Y + b, 1, '#b32d18', null); }
    else if (kind === 'luth') { K.ell(c, X - 2, Y + 3, 6, 7, '#c98a45', INK, 1); K.circ(c, X - 2, Y + 3, 1.8, INK, null); K.line(c, [X, Y - 1, X + 7, Y - 9], INK, 3); K.line(c, [X, Y - 1, X + 7, Y - 9], '#e6d2a4', 1); }
    else if (kind === 'louche') { K.line(c, [X + 5, Y - 9, X - 2, Y + 2], INK, 3.4); K.line(c, [X + 5, Y - 9, X - 2, Y + 2], '#cfd4d8', 1.6); c.beginPath(); c.arc(X - 4, Y + 3, 5.4, -.4, PI + .4); c.closePath(); K.fs(c, '#cfd4d8', INK, 1.1); }
    else { for (let i = -2; i < 3; i++) K.ell(c, X + i * 3.4, Y + Math.abs(i) * 1.6 - 1, 2, 6.4, '#8fae4c', INK, .8); K.line(c, [X, Y + 4, X, Y + 9], '#7a5a2c', 1.6); }
  };
  // travées : W fenêtre, B colombage, S enseigne de métier, P vitrail, o oculus, H volet de réserve
  const BAYS = { comptoir: 'WS', salle: 'BWWB', cuisine: 'WSBW', brasserie: 'WBSW', reserve: 'HB', dortoir: 'WW', chambre: 'WB', scene: 'SW', jardin: 'WS', jeux: 'SW', bureau: 'WW', four: 'WS', bains: 'oB', chapelle: 'P ', cave: 'BB', ecurie: 'WDDW' };
  const SIGN = { comptoir: 'chope', four: 'pain', brasserie: 'tonneau', jeux: 'des', scene: 'luth', cuisine: 'louche', jardin: 'herbe' };
  // maçonneries au choix : briques en quinconce, rondins empilés
  const briques = (c, K, x, y, w, h, R) => { K.flat(c, x, y, w, h, '#d9c2a4'); for (let j = 0, Y = y; Y < y + h; Y += 9, j++) for (let X = x - (j % 2) * 10; X < x + w; X += 20) { const a = max(x, X + 1), b = min(x + w, X + 19); if (b - a > 2) K.flat(c, a, Y + 1, b - a, min(7.4, y + h - Y - 1), ['#a8503a', '#99432f', '#b35c42', '#8d3d2e'][floor(R() * 4)]); } };
  const rondins = (c, K, x, y, w, h, R) => { K.flat(c, x, y, w, h, '#3d2616'); for (let Y = y; Y < y + h - 6; Y += 16) { K.vol(c, x - 2, Y + 1, w + 4, 15, ['#8a5a34', '#7d5030', '#96653a'][floor(R() * 3)], 7); for (let i = 0; i < w / 40; i++) { const X = x + 8 + R() * (w - 16); K.line(c, [X, Y + 5 + R() * 6, X + 10 + R() * 14, Y + 5 + R() * 6], 'rgba(40,20,10,.45)', .9); } } };
  const maconnerie = (c, K, x, y, w, h, R, look, bh, repli) => {
    if (look.mur === 'brique') briques(c, K, x, y, w, h, R);
    else if (look.mur === 'rondins' && !repli) rondins(c, K, x, y, w, h, R);
    else K.stones(c, x, y, w, h, look.mur === 'gres' ? '#c58e78' : look.mur === 'blanche' ? '#ddd3c2' : repli || (look.lime ? '#c3b4a0' : '#9b8f86'), R, bh);
  };
  const paintPanel = (c, A, K, type, w, f, sd, look) => {
    const R = K.rng(sd * 17 + type.length * 5 + f), wood = look.bois !== 'chene' ? look.boisC : look.paint ? '#8c2a1e' : '#634a37', plaster = look.enduit !== 'naturel' ? look.enduitC : look.lime ? ['#f6e6c0', '#efd9a6', '#f3e0c8'][sd % 3] : ['#bba98c', '#ad9d88', '#b8a284'][sd % 3], ground = f === 0;
    const bays = BAYS[type] || 'WB', n = w / 80, flowers = look.flowers;
    if (ground) {
      maconnerie(c, K, 0, 0, w, CH, R, look, 15); const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, 'rgba(30,12,30,.3)'); g.addColorStop(.25, 'rgba(255,240,205,.06)'); g.addColorStop(1, 'rgba(30,12,30,.28)'); c.fillStyle = g; c.fillRect(0, 0, w, CH);
      K.stones(c, 0, CH - 17, w, 17, '#7d716e', R, 9); K.line(c, [0, CH - 17, w, CH - 17], INK, 1.2); K.vol(c, -1, 0, w + 2, 11, wood, 0);
      for (let x = 22; x < w; x += 34) K.circ(c, x, 5.5, 1.5, look.paint ? GOLD : '#2c1c18', null);
      if (look.mur !== 'rondins') for (let y = 14; y < CH - 26; y += 14) { K.box(c, 0, y, y % 28 ? 9 : 14, 12, '#c9bcaa', 1, INK, .9); K.box(c, w - (y % 28 ? 14 : 9), y, y % 28 ? 14 : 9, 12, '#c9bcaa', 1, INK, .9); }
      for (let i = 0; i < w / 40; i++) K.dabs(c, R() * w, CH - 4 - R() * 6, 9, 4, 14, 1.6, '#5f7a44', R, .25);
    } else {
      K.flat(c, 0, 0, w, CH, plaster); K.relief(c, 'plaster', 0, 0, w, CH, .7, .45, sd * 57); for (let i = 0; i < w / 18; i++) { c.globalAlpha = .1; K.ell(c, R() * w, R() * CH, 8 + R() * 16, 5 + R() * 9, R() < .5 ? '#5a3a30' : '#fff6dc', null); c.globalAlpha = 1; }
      const beam = (a, b, q, d, th = 8) => { K.line(c, [a + 2, b + 2, q + 2, d + 2], 'rgba(30,10,24,.25)', th + 1); K.line(c, [a, b, q, d], INK, th + 2); K.line(c, [a, b, q, d], wood, th - .4); K.line(c, [a - 1, b - 1.4, q - 1, d - 1.4], 'rgba(255,232,190,.25)', 1.2); };
      for (let i = 0; i < n; i++) { const x = i * 80, m = bays[i] || 'B', v = (sd + i + f) % 3;
        if (m === 'B' || m === ' ' && type !== 'chapelle') { if (v === 0) { beam(x + 6, 14, x + 74, CH - 18, 6); beam(x + 74, 14, x + 6, CH - 18, 6); } else if (v === 1) { beam(x + 40, 12, x + 40, CH - 14, 6); beam(x + 8, CH - 18, x + 40, 76, 6); beam(x + 72, CH - 18, x + 40, 76, 6); } else { beam(x + 8, CH - 16, x + 40, 12, 6); beam(x + 72, CH - 16, x + 40, 12, 6); beam(x + 4, 70, x + 76, 70, 6); } }
        else { beam(x + 4, CH - 38, x + 76, CH - 38, 5); beam(x + 18, CH - 34, x + 34, CH - 14, 4.6); beam(x + 62, CH - 34, x + 46, CH - 14, 4.6); }
      }
      beam(0, 7, w, 7, 11); beam(0, CH - 7, w, CH - 7, 12); for (let x = 0; x <= w; x += 80) beam(Math.min(w - 4, Math.max(4, x)), 8, Math.min(w - 4, Math.max(4, x)), CH - 8, 8);
      if (look.paint) for (let x = 4; x <= w; x += 80) for (const y of [7, CH - 7]) K.circ(c, Math.min(w - 4, x), y, 2, GOLD, INK, .7);
    }
    const frame = ground ? '#cfc4b4' : wood;
    for (let i = 0; i < n; i++) { const cx = i * 80 + 40, m = bays[i] || 'B';
      if (m === 'W') { const small = type === 'chambre' || type === 'dortoir', big = type === 'salle', ww = big ? 40 : small ? 24 : 32, hh = big ? 56 : small ? 34 : 46, y = small ? 42 : 36; win(c, K, A, cx - ww / 2, y, ww, hh, { arch: ground, frame, flowers, stain: look.stain, shut: look.volets !== 'assortis' ? look.voletsC : small ? (look.paint ? ['#2f4a78', '#3f6b45'][sd % 2] : '#6d5138') : null }); }
      else if (m === 'P') { const px = w / 2; win(c, K, A, px - 24, 24, 48, 84, { arch: true, frame: '#d8cdbc', stain: true, flowers: false }); K.line(c, [px, 14, px, 0], INK, 4); K.line(c, [px - 6, 6, px + 6, 6], INK, 4); K.line(c, [px, 14, px, 1], GOLD, 1.8); K.line(c, [px - 6, 6, px + 6, 6], GOLD, 1.8); break; }
      else if (m === 'o') { for (const d of [-18, 18]) { K.circ(c, cx + d, 52, 14, frame, INK, 1.3); const p = () => { c.beginPath(); c.arc(cx + d, 52, 10, 0, TAU); }; glassDay(c, K, p, cx + d - 10, 42, 20, 20, look.stain); K.line(c, [cx + d - 10, 52, cx + d + 10, 52], INK, 1.6); K.line(c, [cx + d, 42, cx + d, 62], INK, 1.6); p(); K.fs(c, null, INK, 1.2); A.push({ x: cx + d - 10, y: 42, w: 20, h: 20, round: 1 }); } }
      else if (m === 'S') { signboard(c, K, cx, 34, SIGN[type] || 'herbe'); if (ground) win(c, K, A, cx - 13, 82, 26, 28, { arch: true, frame, flowers, stain: look.stain, shut: look.volets !== 'assortis' ? look.voletsC : null }); }
      else if (m === 'H') { K.planks(c, cx - 22, 46, 44, 46, '#8a5a34', 4, true, R); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(cx - 22, 46, 44, 46); for (const y of [54, 82]) K.line(c, [cx - 22, y, cx + 22, y], INK, 3.4); K.line(c, [cx, 46, cx, 30], INK, 3); K.line(c, [cx - 10, 30, cx + 12, 30], INK, 4); K.sack(c, cx + 18, ground ? CH - 2 : CH - 14, .9, '#c9a870'); }
      else if (m === 'D' && i === 1) { const x = w / 2 - 52, y = 40, h = CH - y; K.archP(c, x - 7, y - 9, 118, h + 9, .5); K.fs(c, '#cfc4b4', INK, 1.4); K.archP(c, x, y, 104, h, .5); K.fs(c, '#4a2c1a'); c.save(); c.clip(); K.planks(c, x, y, 104, h, '#8a5a30', 10, true, R); K.line(c, [w / 2, y, w / 2, CH], INK, 2.4); for (const d of [0, 54]) { K.line(c, [x + d, CH - 40, x + d + 50, CH - 6], INK, 6); K.line(c, [x + d, CH - 40, x + d + 50, CH - 6], '#a8743f', 3.6); } c.restore(); K.archP(c, x, y, 104, h, .5); K.fs(c, null, INK, 1.4); K.circ(c, w / 2, 22, 9, null, INK, 5); K.circ(c, w / 2, 22, 9, null, '#b9c2ca', 2.4); }
    }
    if (ground && type !== 'ecurie' && sd === 1) K.barrelS(c, w - 26, CH - 1, 22, 28, '#8a5a34');
    if (ground && type !== 'ecurie' && sd === 2) { K.vol(c, w - 46, CH - 17, 36, 5, '#96602f', 1); for (const x of [w - 42, w - 16]) K.line(c, [x, CH - 12, x, CH - 1], INK, 3.4); }
  };
  const paintTower = (c, A, K, f, look) => {
    const R = K.rng(f + 40); maconnerie(c, K, 0, 0, TW, CH, R, look, 13, look.mur === 'gres' || look.mur === 'blanche' ? null : '#a3968c'); c.fillStyle = K.cylG(c, -6, TW + 12, 1.1); c.fillRect(0, 0, TW, CH); K.vol(c, -5, -2, TW + 10, 8, '#cfc4b4', 1);
    if (f === 0) {
      const x = 22, y = 56, h = CH - y; K.archP(c, x - 8, y - 10, 72, h + 10, .5); K.fs(c, '#d8cdbc', INK, 1.5); for (let i = 0; i < 7; i++) K.line(c, [x + 28 + cos(PI + i * PI / 6) * 29, y + 20 + sin(PI + i * PI / 6) * 21, x + 28 + cos(PI + i * PI / 6) * 36, y + 20 + sin(PI + i * PI / 6) * 29], 'rgba(42,20,18,.6)', 1);
      K.archP(c, x, y, 56, h, .5); K.fs(c, '#5a3219'); c.save(); c.clip(); K.planks(c, x, y, 56, h, look.porteC, 7, true, R); K.line(c, [50, y, 50, CH], INK, 2); for (const Y of [CH - 58, CH - 20]) { K.line(c, [x, Y, x + 56, Y], INK, 5); K.line(c, [x, Y, x + 56, Y], '#77747e', 2.6); for (let q = x + 5; q < x + 56; q += 9) K.circ(c, q, Y, 1, '#e6e8ec', null); } if (look.porte === 'noire') for (let X = x + 9; X < x + 52; X += 9) for (let Y = y + 14; Y < CH - 8; Y += 16) K.circ(c, X, Y, 1.5, GOLD, INK, .5); c.restore(); K.archP(c, x, y, 56, h, .5); K.fs(c, null, INK, 1.5); for (const d of [-5, 5]) { K.circ(c, 50 + d, CH - 36, 3.4, null, INK, 2.6); K.circ(c, 50 + d, CH - 36, 3.4, null, GOLD, 1.2); }
      K.vol(c, x - 10, CH - 6, 76, 7, '#cfc4b4', 1); K.arms(c, 50, 24, 1.35, K.blasonOf());
    } else {
      win(c, K, A, 37, 40, 26, 52, { arch: true, frame: '#d8cdbc', flowers: look.flowers, stain: look.stain, shut: look.volets !== 'assortis' ? look.voletsC : null });
      for (const [x, y] of [[12, 110], [84, 24]]) { K.box(c, x, y, 5, 16, '#1c1016', 2, INK, 1); }
    }
  };
  const lueur = (c, K, x, y, r, dark) => { if (dark > .08) K.glow(c, x, y, r, .62 * min(1, dark * 1.4)); };
  const lantern = (c, K, x, y, t, dark) => {
    const s = style('lanterne');
    if (s === 'torche') { K.line(c, [x - 9, y + 16, x, y + 8], INK, 3.4); K.line(c, [x, y + 16, x, y - 2], INK, 5.4); K.line(c, [x, y + 16, x, y - 2], '#8a5a34', 3.2); K.box(c, x - 4, y - 5, 8, 6, '#4a4552', 1, INK, 1); lueur(c, K, x, y - 10, 56, dark); K.flame(c, x, y - 4, .95, t, x * .3); return; }
    if (s === 'navet') { K.line(c, [x, y - 6, x, y + 1], INK, 1.4); K.ell(c, x, y + 9, 8.4, 8, '#e8dcc0', INK, 1.2); K.ell(c, x, y + 3.5, 7, 3, '#9a6a9a', null); K.poly(c, [x - 2, y + 1, x - 6, y - 4, x, y - 1, x + 5, y - 5, x + 2, y + 1], '#5b8a3c', INK, .8); const f = dark > .08 ? '#ffc45a' : '#4a2c1a'; for (const d of [-3.4, 3.4]) K.poly(c, [x + d - 2, y + 9, x + d, y + 6, x + d + 2, y + 9], f, null); K.poly(c, [x - 4.6, y + 12, x - 2, y + 14, x, y + 12, x + 2, y + 14, x + 4.6, y + 12, x + 2.6, y + 16, x - 2.6, y + 16], f, null); lueur(c, K, x, y + 9, 40, dark); return; }
    if (s === 'lampion') { const col = ['#d8432b', '#e8b23a', '#3a7ac0', '#3f9a5a'][Math.abs(round(x / 80)) % 4], X = x + sin(t * 1.6 + x) * 1.6; K.line(c, [x, y - 6, X, y + 1], INK, 1.2); K.ell(c, X, y + 10, 8, 9.6, col, INK, 1.2); for (const d of [-3.6, 3.6]) K.curve(c, [X, y + .6, X + d * 2, y + 10, X, y + 19.4], 'rgba(42,20,18,.45)', .9); K.box(c, X - 4, y - 1, 8, 3, '#4a2c1a', 1, INK, .8); K.box(c, X - 4, y + 18.4, 8, 3, '#4a2c1a', 1, INK, .8); K.line(c, [X, y + 21, X, y + 27], '#e8b23a', 1.6); lueur(c, K, X, y + 10, 46, dark); return; }
    if (s === 'cuivre') { K.line(c, [x, y - 7, x, y - 2], INK, 1.6); K.poly(c, [x - 9, y + 3, x - 4, y - 3, x + 4, y - 3, x + 9, y + 3], '#c98a3e', INK, 1.1); K.poly(c, [x - 7, y + 3, x + 7, y + 3, x + 5, y + 17, x - 5, y + 17], dark > .08 ? '#ffd27a' : '#8fb0c9', INK, 1.3); for (const d of [-3, 0, 3]) K.line(c, [x + d, y + 3, x + d * .7, y + 17], '#8a5a20', 1.1); K.box(c, x - 7, y + 17, 14, 3.4, '#c98a3e', 1, INK, 1); K.circ(c, x, y + 23, 2.4, GOLD, INK, .8); K.circ(c, x, y - 8, 2, GOLD, INK, .8); lueur(c, K, x, y + 10, 58, dark); return; }
    const A = []; K.lantern(c, A, x, y, 1); for (const a of A) { if (dark > .08) { K.glow(c, a.x, a.y - 4, 52, .62 * min(1, dark * 1.4)); K.flame(c, a.x, a.y, a.s, t, x * .3); } } };
  const banner = (c, K, x, y, w, h, t, sky) => {
    const B = K.blasonOf() || { champ: '#a3281f', meuble: GOLD, bete: 'sanglier' }, wv = u => sin(t * 2.4 - u * 4 + x * .1) * 3.2 * u;
    K.line(c, [x - w / 2 - 5, y, x + w / 2 + 5, y], INK, 4); K.line(c, [x - w / 2 - 5, y, x + w / 2 + 5, y], '#b9842c', 2); for (const d of [-1, 1]) K.circ(c, x + d * (w / 2 + 6), y, 2.4, GOLD, INK, .8);
    const p = () => { c.beginPath(); c.moveTo(x - w / 2, y); for (let i = 1; i <= 6; i++) c.lineTo(x - w / 2 + wv(i / 6), y + h * i / 6); c.lineTo(x + wv(1), y + h - 9); c.lineTo(x + w / 2 + wv(1), y + h); for (let i = 5; i >= 0; i--) c.lineTo(x + w / 2 + wv(i / 6), y + h * i / 6); c.closePath(); };
    p(); c.fillStyle = K.mix(B.champ, '#161242', .4 * sky.night); c.fill(); c.save(); c.clip(); for (let i = 0; i < 3; i++) K.flat(c, x - w / 2 + i * w / 3 + sin(t * 2.4 + i * 2) * 2, y, w / 6, h + 4, 'rgba(20,4,24,.2)'); K.line(c, [x - w / 2 + 3, y + 4, x - w / 2 + 3 + wv(.8), y + h], GOLD, 1.2); K.line(c, [x + w / 2 - 3, y + 4, x + w / 2 - 3 + wv(.8), y + h], GOLD, 1.2); K.bete(c, B.bete, x + wv(.45), y + h * .45, w / 30, B.meuble); c.restore(); p(); K.fs(c, null, INK, 1.2);
  };
  const guirlande = (c, K, x0, x1, y, t) => {
    const s = style('fanions'); if (s === 'aucune' || x1 - x0 < 40) return;
    const n = max(1, round((x1 - x0) / 110)), L = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * L, pt = u => [a + u * L, y + 4 * u * (1 - u) * 17];
      K.curve(c, [a, y, a + L / 2, y + 34, a + L, y], s === 'fleurs' ? '#4f7a35' : '#6b4a2a', s === 'fleurs' ? 4 : 1.6);
      if (s === 'ail') { for (const u of [.2, .5, .8]) { const [x, Y] = pt(u); for (let k = 0; k < 4; k++) K.ell(c, x + (k % 2 ? 2.4 : -2.4), Y + 3 + k * 4.4, 3, 3.6, '#f3ecd8', INK, .8); K.line(c, [x, Y + 19, x - 2, Y + 24], '#a89060', 1.2); } continue; }
      for (let k = 1; k < 8; k++) { const [x, Y] = pt(k / 8), v = sin(t * 3 + x * .07) * 2;
        if (s === 'fleurs') { K.circ(c, x, Y + 1, 4, ['#d8432b', '#f4c24a', '#f7e6ee', '#e58aa6'][(k + i) % 4], INK, .7); K.circ(c, x, Y + 1, 1.3, '#7a3a1c', null); K.ell(c, x + 5, Y + 4, 2, 3.4, '#5b8a3c', null); }
        else K.poly(c, [x - 5, Y, x + 5, Y, x + v, Y + 13], s === 'rouge' ? '#b32d18' : ['#b32d18', '#e8b23a', '#2f6ac0', '#3f9a5a', '#f3e6c4'][(k + i) % 5], INK, 1);
      }
      K.circ(c, a, y, 2.2, GOLD, INK, .7); K.circ(c, a + L, y, 2.2, GOLD, INK, .7);
    }
  };
  const porch = (c, K) => { const e = K.bake('XPORCH', 150, 100, 0, 0, q => { const R = K.rng(8); for (const x of [28, 112]) { K.vol(q, x, 40, 9, 60, '#7a4a26', 1); K.vol(q, x - 3, 92, 15, 8, '#b9ad9f', 1); K.vol(q, x - 2, 38, 13, 6, '#a8743f', 1); K.circ(q, x + 4.5, 56, 3, GOLD, INK, .8); } K.curve(q, [37, 62, 48, 46, 64, 42], INK, 5); K.curve(q, [37, 62, 48, 46, 64, 42], '#8a5a34', 3); K.curve(q, [112, 62, 101, 46, 85, 42], INK, 5); K.curve(q, [112, 62, 101, 46, 85, 42], '#8a5a34', 3);
      const p = [8, 40, 34, 8, 116, 8, 142, 40]; K.poly(q, p, '#a6452f', INK, 1.4); q.save(); q.clip(); K.tiles(q, 0, 8, 150, 34, '#a6452f', R, 10, 7.4); q.restore(); K.poly(q, p, null, INK, 1.4); K.vol(q, 6, 38, 138, 6, '#6b3d20', 1); K.vol(q, 30, 4, 90, 7, '#8d3526', 3); K.circ(q, 75, 4, 4, GOLD, INK, 1); K.grain(q, 0, 0, 150, 100, .45); });
    return e; };
  const ivy = (c, K, top) => { const e = K.bake('XIVY' + top, 70, (top + 1) * CH + 20, 26, 10, q => { const R = K.rng(77), H = (top + 1) * CH; for (let y = H - 4; y > 18; y -= 11) { const x = 2 + sin(y * .05) * 8 + (y / H) * 2; K.line(q, [x, y + 11, x + sin((y - 11) * .05) * 3, y], '#6b4a34', 2.6); K.dabs(q, x - 4 + R() * 10, y, 11 + R() * 7, 9, 26, 2.8, '#5b7f3c', R, .3); if (R() < .5) { const X = x + (R() - .5) * 22; for (let k = 0; k < 6; k++) K.circ(q, X + (k % 2) * 3 - 1.5, y + k * 3, 2.7 - k * .3, ['#9a78c8', '#b89ae0', '#7c5cae'][k % 3], null); } } }); return e; };
  const clockFace = (c, K, x, y, hour) => { K.circ(c, x, y, 22, '#d8cdbc', INK, 2); K.circ(c, x, y, 17, '#f3e6c4', INK, 1.2); for (let i = 0; i < 12; i++) { const a = i * PI / 6; K.line(c, [x + cos(a) * 13, y + sin(a) * 13, x + cos(a) * 15.6, y + sin(a) * 15.6], INK, i % 3 ? .9 : 1.8); } const h = hour / 12 * TAU - PI / 2, m = hour * TAU - PI / 2; K.line(c, [x, y, x + cos(h) * 9, y + sin(h) * 9], INK, 2.6); K.line(c, [x, y, x + cos(m) * 13.4, y + sin(m) * 13.4], INK, 1.4); K.circ(c, x, y, 2, GOLD, INK, .8); };
  const vane = (c, K, x, y, t, env, i) => { K.line(c, [x, y, x, y - 30], INK, 3); K.line(c, [x, y, x, y - 30], '#8b949c', 1.2); K.circ(c, x, y - 6, 3.4, GOLD, INK, .9); K.circ(c, x, y - 12, 2.2, GOLD, INK, .9); const w = env.weather === 'orage' ? 2.2 : 1, q = cos(sin(t * .31 * w + i) * .9 + sin(t * .83 * w + i * 2) * .45 * w); c.save(); c.translate(x, y - 28); c.scale(q < 0 ? min(q, -.14) : max(q, .14), 1); K.line(c, [-14, 0, 14, 0], INK, 3.4); K.line(c, [-14, 0, 14, 0], GOLD, 1.6); K.bete(c, 'coq', 0, -12, .72, '#d9963a'); c.restore(); };

  const lightWindows = (c, K, e, x, y, seed, env, sky, ground) => {
    const lit = K.smooth(.12, .6, sky.dark); if (lit <= .01) return; const h = env.hour || 0;
    for (let i = 0; i < e.A.length; i++) { const a = e.A[i], r = K.hash(seed * 7 + i * 3.1), v = lit * (r > .72 ? 1 - K.smooth(21.5 + r, 22.4 + r, h) : 1); if (v <= .01) continue;
      const X = x + a.x, Y = y + a.y; c.globalAlpha = v * (.93 + .07 * sin((env.t || 0) * 5 + i + seed));
      if (a.round) { c.beginPath(); c.arc(X + a.w / 2, Y + a.h / 2, a.w / 2, 0, TAU); } else if (a.arch) K.archP(c, X, Y, a.w, a.h); else { c.beginPath(); c.rect(X, Y, a.w, a.h); }
      c.fillStyle = a.stain ? '#e89a3a' : '#ffc45a'; c.fill(); if (a.stain) { c.save(); c.clip(); const C = ['#d8432b', '#2f6ac0', '#3f9a5a', '#e8b23a']; c.globalAlpha = v * .62; for (let k = 0; k < 12; k++) K.flat(c, X + (k % 3) * a.w / 3, Y + floor(k / 3) * a.h / 4, a.w / 3 + .2, a.h / 4 + .2, C[(k * 3 + seed) & 3]); c.restore(); c.globalAlpha = v; }
      c.strokeStyle = 'rgba(80,36,12,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + a.w / 2, Y); c.lineTo(X + a.w / 2, Y + a.h); c.moveTo(X, Y + a.h * .55); c.lineTo(X + a.w, Y + a.h * .55); c.stroke(); c.globalAlpha = 1;
      K.glow(c, X + a.w / 2, Y + a.h / 2, a.w * 1.3, .42 * v); if (ground) { c.globalCompositeOperation = 'lighter'; K.spr(c, 'warm', X + a.w / 2, 2, a.w * 1.2, 9, .42 * v); c.globalCompositeOperation = 'source-over'; }
    }
  };

  const peindreFacade = (c, S, env) => {
    if (!S) return; if (typeof UI !== 'undefined' && (UI.tab && UI.tab !== 'ext' || UI.build)) return void close(false);
    if (!S.rooms.length) return; // terrain nu : le chantier est déjà peint avec le paysage
    const K = ArtWorld.kit, t = env.t || 0, sky = K.sky(env), veil = .5 * sky.night, dark = sky.dark; spent = 0;
    const look = { paint: has('colombages'), lime: has('enduit'), flowers: has('fleurs'), stain: has('vitraux') }; for (const k of ['mur', 'enduit', 'bois', 'porte', 'volets']) { look[k] = style(k); look[k + 'C'] = teinte(k); }
    const lk = (+look.paint) + '' + (+look.lime) + (+look.flowers) + (+look.stain) + [look.mur, look.enduit, look.bois, look.porte, look.volets].join('.');
    let hi = 0; for (const r of S.rooms) hi = max(hi, r.f);
    const B = K.blasonOf(), bk = B ? B.champ + B.meuble + B.bete : '';
    c.save(); c.lineJoin = c.lineCap = 'round';
    // ombres portées
    K.sunShadow(c, -TW, 4, min(240, (hi + 1) * CH), sky, env.weather); K.sunShadow(c, rightEdge() - 4, 4, min(200, (hi + 1) * CH * .7), sky, env.weather);
    const draw = (e, x, y) => { if (!e) return; K.put(c, e, x, y); K.nightVeil(c, e, x, y, veil); };
    for (let f = 0; f <= hi; f++) { const y = -(f + 1) * CH; // tour
      if (K.off(c, -TW - 30, y, TW + 60, CH)) continue;
      const e = baked(c, 'XT' + f + lk + bk, TW + 16, CH + 12, 8, 4, (q, A) => { paintTower(q, A, K, f, look); K.grain(q, -8, -4, TW + 16, CH + 12, .5); }, -TW, y);
      draw(e, -TW, y); if (e) lightWindows(c, K, e, -TW, y, f + 90, env, sky, f === 0); }
    const rooms = S.rooms.filter(r => r.f >= 0).sort((a, b) => a.f - b.f);
    for (const r of rooms) { const w = ROOMS[r.type].w * CW, x = r.c * CW, y = -(r.f + 1) * CH; if (K.off(c, x - 10, y - 4, w + 20, CH + 16)) continue;
      const sd = r.id % 3, e = baked(c, 'XF' + r.type + (r.f ? 1 : 0) + sd + lk, w + 12, CH + 16, 6, 4, (q, A) => { paintPanel(q, A, K, r.type, w, r.f ? 1 : 0, sd, look); K.grain(q, -6, -4, w + 12, CH + 16, .5); }, x, y);
      draw(e, x, y); if (e) lightWindows(c, K, e, x, y, r.id, env, sky, r.f === 0);
      if (r.f > 0) { for (let X = x + 4; X <= x + w - 4; X += (w - 8) / (w / 80)) { K.poly(c, [X - 5, y + CH, X + 5, y + CH, X + 3, y + CH + 6, X - 3, y + CH + 10], K.mix(look.bois !== 'chene' ? look.boisC : look.paint ? '#8c2a1e' : '#634a37', '#161242', veil), INK, 1.1); } K.flat(c, x, y + CH, w, 6, 'rgba(24,8,30,.28)'); }
      c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + CH); c.moveTo(x + w, y); c.lineTo(x + w, y + CH); c.stroke();
    }
    // soupiraux : il y a une cave sous nos pieds
    for (const r of S.rooms) if (r.f === -1) for (let i = 0; i < ROOMS[r.type].w; i++) { const x = (r.c + i) * CW + 80;
      if (Sim.cell(0, r.c + i)) { K.archP(c, x - 14, -15, 28, 14); K.fs(c, '#1c1016', INK, 1.4); for (const d of [-7, 0, 7]) K.line(c, [x + d, -14, x + d, -2], '#77747e', 1.6); if (dark > .1) K.glow(c, x, -6, 26, .5 * dark); }
      else { K.poly(c, [x - 24, 2, x - 16, -8, x + 16, -8, x + 24, 2], '#8a5a34', INK, 1.3); K.line(c, [x, -8, x, 2], INK, 1.4); K.circ(c, x - 6, -3, 2, null, INK, 1.6); }
    }
    // toits : mêmes pans et mêmes cheminées que la coupe
    const runs = []; for (let f = 0; f <= hi; f++) { let s = -1; for (let i = 0; i <= COLS; i++) { const o = i < COLS && Sim.cell(f, i) && !(f < FLOOR_MAX && Sim.cell(f + 1, i)); if (o && s < 0) s = i; if (!o && s >= 0) { runs.push([s * CW, -(f + 1) * CH, (i - s) * CW]); s = -1; } } }
    for (const [x, y, w] of runs) ArtWorld.roof(c, x, y, w, env);
    if (has('girouette')) for (let i = 0; i < runs.length; i++) { const [x, y, w] = runs[i], ins = min(34, w * .2); vane(c, K, x + w - ins - 14, y - 66, t, env, i); for (const X of [x + ins, x + w - ins]) { K.line(c, [X, y - 70, X, y - 88], GOLD, 2.2); K.circ(c, X, y - 82, 3, GOLD, INK, .9); K.circ(c, X, y - 90, 1.8, GOLD, INK, .8); } }
    ArtWorld.towerRoof(c, -TW, -(hi + 1) * CH, env); ArtWorld.sign(c, -135, -150, env);
    // ornements
    if (has('lierre')) { const e = ivy(c, K, hi); draw(e, -TW, -(hi + 1) * CH); }
    if (has('horloge')) { const y = hi > 0 ? -CH - 18 : -CH + 2, X = hi > 0 ? -TW / 2 : -TW / 2; clockFace(c, K, X, y, env.hour || 0); if (dark > .2) K.glow(c, X, y, 40, .4 * dark); }
    if (has('bannieres')) { if (hi > 0) for (const r of rooms) if (r.f === 1) banner(c, K, r.c * CW + 6 > 20 ? r.c * CW : 14, -2 * CH + 12, 22, 88, t + r.c, sky); if (!has('porche')) { banner(c, K, -90, -112, 16, 62, t, sky); banner(c, K, -10, -112, 16, 62, t + 2, sky); } else banner(c, K, -50, -2 * CH + 24, 22, 70, t, sky); }
    if (has('porche')) { const e = porch(c, K); draw(e, -125, -100); }
    if (has('lanternes')) { for (const r of rooms) if (r.f === 0) lantern(c, K, r.c * CW + 10, -92, t, dark); lantern(c, K, -86, -76, t, dark); lantern(c, K, rightEdge() - 10, -92, t, dark); }
    guirlande(c, K, 4, rightEdge() - 4, -CH + 14, t);
    // à la porte : torches la nuit, tonneaux le jour
    for (const x of [-92, -8]) { K.line(c, [x, -52, x, -38], INK, 4); K.line(c, [x, -52, x, -38], '#7a4a26', 2.2); if (dark > .1) { K.glow(c, x, -60, 46, .55 * dark); K.flame(c, x, -51, .9, t, x); } }
    if (dark > .05) { c.globalCompositeOperation = 'lighter'; K.spr(c, 'warm', -TW / 2, 3, 92, 16, .42 * dark); c.globalCompositeOperation = 'source-over'; }
    c.restore();
  };

  const facade = (c, S, env) => travaux(c, () => peindreFacade(c, S, env));

  // où se fait le travail : dans la cour, devant la porte, ou sur toute la façade
  const emprise = k => {
    const i = COUR.findIndex(o => o[0] === k);
    if (i >= 0) { let x = rightEdge() + 40; for (let j = 0; j < i; j++) if (has(COUR[j][0])) x += COUR[j][1]; const [w, h] = SIZE[k]; return [{ x, y: -h, w, h }, 'pose']; }
    if (k === 'pavage') return [{ x: -330, y: -30, w: 232, h: 30 }, 'pose'];
    if (k === 'porche') return [{ x: -125, y: -102, w: 150, h: 102 }, 'pose'];
    let hi = 0; for (const r of Sim.S.rooms) hi = max(hi, r.f);
    return [{ x: -TW - 10, y: -(hi + 1) * CH - 40, w: rightEdge() + TW + 20, h: (hi + 1) * CH + 40 }, 'peint'];
  };
  const chantier = (avant, k, nom) => { if (typeof Chantier === 'undefined' || !Sim.S.rooms.length) return; const [b, mode] = emprise(k); Chantier.facade(avant, b, mode, nom); if (mode === 'pose') Chantier.montrer(b); };

  // ───────────── vue et panneau ─────────────
  let back = null, timer = 0;
  const frameCam = () => {
    if (typeof Game === 'undefined') return; let hi = 0; for (const r of Sim.S.rooms) hi = max(hi, r.f);
    const el = document.getElementById('panel'), dock = Appli.couche ? -14 : document.getElementById('dock').offsetHeight || 86, phone = Game.W <= 760 && !Appli.couche, pan = !!el && !el.hidden && UI.tab === 'ext', pw = phone || !pan ? 0 : el.offsetWidth + 12, top = phone ? 130 : 84, bot = phone && pan ? Game.H - el.getBoundingClientRect().top + 6 : dock + 24; // sur téléphone, le panneau occupe le bas
    const L = -190, R = max(480, rightEdge() + min(courW(), 210) + 30), // le reste de la cour se découvre en faisant glisser
      T = -(hi + 1) * CH - 190, B = 30, w = Game.W - pw - 20, h = Game.H - top - bot, z = max(.35, min(1.6, min(w / (R - L), h / (B - T))));
    const g = { z, x: (L + R) / 2 + pw / 2 / z, y: B - (Game.H / 2 - bot - max(0, h - (B - T) * z) * (phone ? .4 : 0)) / z }; // écran étroit : la maison remonte vers le milieu
    if (typeof Fx !== 'undefined' && Fx.calm) { Game.cam = g; Game.goal = null; } else Game.goal = g;
  };
  const icon = (() => { const memo = {}; return k => {
    if (memo[k]) return memo[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'), K = ArtWorld.kit; c.scale(2, 2); c.lineJoin = c.lineCap = 'round';
    const R = K.rng(3), look = { paint: true, lime: true, flowers: false, stain: false };
    if (PAINT[k] && SIZE[k]) { const [w, h] = SIZE[k], s = min(46 / w, 46 / (h - 6)); c.translate(24 - w * s / 2, 46); c.scale(s, s); PAINT[k](c, K, R); }
    else if (k === 'pavage') { c.translate(2, 32); c.scale(1.2, 2.2); PAINT.pavage(c, K, R, 0, 36); }
    else if (k === 'colombages' || k === 'enduit') { c.translate(2, 2); K.flat(c, 0, 0, 44, 44, k === 'enduit' ? '#f6e6c0' : '#bba98c'); const w = k === 'enduit' ? '#8a5a34' : '#8c2a1e'; for (const p of [[0, 3, 44, 3], [0, 41, 44, 41], [3, 0, 3, 44], [41, 0, 41, 44], [3, 3, 41, 41], [41, 3, 3, 41]]) { if (k === 'enduit' && p[0] === p[1] && p[0] === 3) continue; K.line(c, p, INK, 6); K.line(c, p, w, 4); } if (k === 'enduit') { K.box(c, 24, 26, 16, 9, '#8a5a34', 2, INK, 1); K.poly(c, [20, 26, 40, 26, 36, 14], '#cfd4d8', INK, 1); } }
    else if (k === 'fleurs' || k === 'vitraux') { const A = []; win(c, K, A, 12, 8, 24, 26, { arch: true, frame: '#cfc4b4', flowers: k === 'fleurs', stain: k === 'vitraux' }); }
    else if (k === 'lanternes') { K.lantern(c, [], 24, 12, 2); K.flame(c, 24, 34, 1.4, 0, 0); }
    else if (k === 'porche') { c.scale(.32, .32); const e = porch(c, K); c.drawImage(e.k, 0, 24, 150, 100); }
    else if (k === 'lierre') { K.dabs(c, 22, 14, 18, 11, 60, 4, '#5b7f3c', R, .3); for (const x of [13, 25, 35]) for (let i = 0; i < 6; i++) K.circ(c, x + (i % 2) * 3, 20 + i * 3.6 + (x % 5), 3 - i * .35, ['#9a78c8', '#b89ae0', '#7c5cae'][i % 3], null); }
    else if (k === 'bannieres') { banner(c, K, 24, 4, 24, 40, 0, { night: 0 }); }
    else if (k === 'girouette') { c.translate(24, 46); c.scale(1.1, 1.1); vane(c, K, 0, 0, 0, {}, 0); }
    else if (k === 'horloge') clockFace(c, K, 24, 24, 10.15);
    return memo[k] = cv.toDataURL();
  }; })();
  const stars = () => { const n = min(5, floor(beauty() / 25)); return '<span class="xs">' + '★'.repeat(n) + '</span><span class="xs off">' + '★'.repeat(5 - n) + '</span>'; };
  // Contenu de l’onglet « Façade » du grand panneau
  const cartes = () => {
    const S = Sim.S, coin = typeof nb === 'function' ? nb : x => x;
    const cards = LIST.map(([k, name, cost, req, gain, desc]) => { const own = has(k), lock = S.renown < req, poor = S.coins < cost;
      return `<button class="card xc ${own ? 'own' : lock || poor ? 'off' : ''}" data-a="fbuy:${k}" ${own ? 'disabled' : ''}><img src="${icon(k)}" alt="" width="48" height="48"><span><span class="t">${name}</span><br><span class="d">${lock && !own ? `Débloqué à ${req} de renommée` : desc}</span></span><span class="xp">${own ? UI.ico('check', 26) : `${UI.cost(cost)}<small>+${gain} renommée</small>`}</span></button>`; }).join('');
    return `<p class="xb">Beauté ${stars()}<span>${beauty()} points · +${String(daily()).replace('.', ',')} renommée chaque matin</span></p>${S.rooms.length ? cards : '<p class="say">Bâtissez d’abord une première pièce : il n’y a encore rien à décorer.</p>'}<button class="btn alt" data-a="facade">Retourner à l’intérieur</button>`;
  };
  const styles = () => {
    const S = Sim.S, own = (S.exterieur && S.exterieur.own) || [];
    const rangs = Object.entries(CHOIX).map(([cat, [titre, opts]]) => `<h3 class="xt">${titre}</h3>${cat === 'lanterne' && !has('lanternes') ? '<p class="note">Ils se verront quand vous aurez les « Lanternes de façade », onglet Embellir.</p>' : ''}<div class="xg">${opts.map(([v, n, col, prix, req]) => { const on = style(cat) === v, paye = !prix || own.includes(cat + ':' + v), lock = !paye && S.renown < req; return `<button class="xo ${on ? 'on' : ''} ${!paye && (lock || S.coins < prix) ? 'off' : ''}" data-a="fstyle:${cat}:${v}" aria-pressed="${on}"><i class="xi x-${cat}-${v}" style="background-color:${col}"></i><span>${n}</span>${on ? '<small class="oui">✔ choisi</small>' : paye ? '' : lock ? `<small>${req} de renom</small>` : UI.cost(prix)}</button>`; }).join('')}</div>`).join('');
    return `<p class="xb">Votre maison, vos couleurs<span>Ce qui est payé reste acquis : on peut en changer à volonté.</span></p>${S.rooms.length ? rangs : '<p class="say">Bâtissez d’abord une première pièce : il n’y a encore rien à peindre.</p>'}<button class="btn alt" data-a="facade">Retourner à l’intérieur</button>`;
  };
  const choisir = (cat, v) => {
    const o = CHOIX[cat] && CHOIX[cat][1].find(o => o[0] === v), S = Sim.S; if (!o || style(cat) === v) return '';
    const st = state(), id = cat + ':' + v, paye = !o[3] || (st.own || []).includes(id), avant = JSON.parse(JSON.stringify(st));
    if (!paye) { if (S.renown < o[4]) return 'Renommée insuffisante'; if (S.coins < o[3]) return 'Pas assez de deniers'; Sim.pay(o[3], 'travaux'); (st.own = st.own || []).push(id); }
    (st.style = st.style || {})[cat] = v; frameCam();
    if (typeof Sound !== 'undefined') Sound.play(paye ? 'pose' : 'build');
    if (!paye) { UI.toast(`${CHOIX[cat][0]} : ${o[1].toLowerCase()}`, false, 'star'); chantier(avant, cat, o[1]); }
    return '';
  };
  const buy = k => {
    const d = LIST.find(o => o[0] === k), S = Sim.S; if (!d) return '';
    if (has(k)) return ''; if (S.renown < d[3]) return 'Renommée insuffisante'; if (S.coins < d[2]) return 'Pas assez de deniers';
    Sim.pay(d[2], 'travaux'); state().buy.push(k); Sim.addRenown(d[4], true); return '';
  };
  const acheter = k => {
    if (has(k)) return;
    const avant = JSON.parse(JSON.stringify(state()));
    const err = buy(k); if (err) { UI.toast(err, true); if (typeof Sound !== 'undefined') Sound.play('error'); return; }
    const nom = LIST.find(o => o[0] === k)[1];
    if (typeof Sound !== 'undefined') Sound.play('build'); UI.toast(nom + ' : la façade embellit', false, 'star'); frameCam(); chantier(avant, k, nom);
  };
  // La vue du dehors (façade fermée, rien ne la masque) ; les embellissements sont dans le grand panneau
  const open = () => {
    if (typeof UI !== 'undefined') { UI.build = null; UI.moving = 0; }
    if (!Ext.actif) { Ext.actif = true; if (typeof Game !== 'undefined') back = { ...(Game.goal || Game.cam) }; }
    document.body.classList.add('ext-on'); setTimeout(() => { if (Ext.actif) frameCam(); }, 0); clearInterval(timer); timer = setInterval(() => { if (typeof UI !== 'undefined' && !UI.playing) close(false); }, 500);
  };
  const close = cam => {
    if (!Ext.actif) return; Ext.actif = false; clearInterval(timer); document.body.classList.remove('ext-on');
    if (cam && back && typeof Game !== 'undefined') { if (typeof Fx !== 'undefined' && Fx.calm) Game.cam = back; else Game.goal = back; } back = null;
    if (typeof UI !== 'undefined') { if (UI.tab === 'ext') UI.close(); if (UI.playing) UI.draw(true); }
  };
  addEventListener('keydown', e => { if (Ext.actif && e.key === 'Escape' && document.getElementById('modal').hidden) { e.stopImmediatePropagation(); if (UI.tab === 'ext') UI.close(); else close(true); } }, true);

  addEventListener('resize', () => setTimeout(() => { if (Ext.actif) frameCam(); }, 60));

  const Ext = {
    actif: false, LIST, CHOIX, style, styles, choisir, has, beauty, buy, courW, cour, facade, cartes, acheter,
    basculer() { if (this.actif) close(true); else if (Sim.S) { if (UI.tab) UI.close(); open(); } },
    voir() { if (Sim.S) open(); }, panneau() { UI.openPage('facade'); }, cadrer: frameCam,
    base(S) { S.exterieur = { buy: [] }; close(false); },
    load(S) { if (!S.exterieur || !Array.isArray(S.exterieur.buy)) S.exterieur = { buy: [] }; close(false); },
    nouveauJour() { const n = daily(); if (n) Sim.addRenown(n); },
    tick() { }
  };
  return Ext;
})();
