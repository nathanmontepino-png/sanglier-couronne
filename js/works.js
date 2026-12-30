// Travaux du bourg : de grands chantiers qui absorbent la fortune et transforment le paysage.
const WORKS = {
  moulin: { name: 'Moulin du Sanglier', cost: 6000, renown: 350, x: -600, desc: 'Vos propres meules : blé, orge, seigle et avoine 30 % moins chers.' },
  halle: { name: 'Halle du marché', cost: 14000, renown: 580, x: -400, desc: 'Le bourg grossit autour de vous : +12 % de clients.' },
  statue: { name: 'Statue du Sanglier', cost: 26000, renown: 850, x: -235, desc: 'On vient la voir de loin : +3 de renommée chaque matin.' },
  beffroi: { name: 'Beffroi du bourg', cost: 48000, renown: 1200, x: -790, desc: 'Sa cloche met tout le monde de bonne humeur : +6 satisfaction.' }
};
// Peintures des chantiers et chaumières : mises en cache (boîte à outils ArtWorld.kit), sol en y = 0.
const TownArt = (() => {
  const INK = '#2a1a16', GOLD = '#e8b23a', RED = '#b32d18';
  // [x, largeur, hauteur des murs, habillage]
  const HOUSES = [[1010, 80, 58, 0], [1170, 96, 76, 1], [1330, 72, 52, 2], [1530, 104, 90, 3], [1700, 86, 64, 1], [-960, 90, 68, 2], [-1090, 78, 56, 0]];
  const LOOK = [{ wall: '#e3cfa6', roof: '#a3452c', thatch: 0 }, { wall: '#d9bd92', roof: '#c9a150', thatch: 1 }, { wall: '#cdb9a0', roof: '#47597c', thatch: 0 }, { wall: '#e8d8b4', roof: '#8c4230', thatch: 0 }];
  const light = (k, K, x, y, w, h) => { const g = k.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,240,205,.2)'); g.addColorStop(.45, 'rgba(255,240,205,0)'); g.addColorStop(1, 'rgba(30,8,30,.34)'); k.fillStyle = g; k.fillRect(x, y, w, h); };
  const thatch = (k, K, pts, x0, x1, y0, y1, R, col) => {
    K.poly(k, pts, col, null); k.save(); k.clip();
    for (let y = y0 + 6; y < y1 + 8; y += 9) { for (const [c2, n] of [[K.dk(col, .3), 1], [K.lt(col, .3), 1], [K.dk(col, .12), 1]]) { k.beginPath(); for (let x = x0; x < x1; x += 4.2) { const X = x + R() * 4, Y = y - R() * 7; k.moveTo(X, Y); k.lineTo(X + (R() - .5) * 3.4, Y + 6 + R() * 5); } k.strokeStyle = c2; k.lineWidth = 1; k.stroke(); } K.curve(k, [x0, y + 3, (x0 + x1) / 2, y + 5, x1, y + 3], 'rgba(60,34,14,.42)', 1.6); }
    light(k, K, x0, y0, x1 - x0, y1 - y0); k.restore(); K.poly(k, pts, null, INK, 1.4);
  };
  const paintHouse = (k, K, i, bw, bh, v, sn) => {
    const R = K.rng(i * 17 + 3), L = LOOK[v], rh = 44 + (bw > 90 ? 6 : 0), cx = bw * .68;
    // cheminée de pierre
    K.stones(k, cx, -bh - rh + 2, 13, rh, '#9a7a6c', R, 6); K.flat(k, cx + 8, -bh - rh + 2, 5, rh, 'rgba(30,8,24,.3)'); k.strokeStyle = INK; k.lineWidth = 1.2; k.strokeRect(cx, -bh - rh + 2, 13, rh); K.vol(k, cx - 2, -bh - rh - 2, 17, 5, '#b9aa9a', 1);
    // murs : torchis usé, soubassement de pierre, pans de bois
    K.flat(k, 0, -bh, bw, bh, L.wall); for (let n = 0; n < bw * bh / 90; n++) K.flat(k, R() * bw, -bh + R() * bh, 1 + R() * 3, .8 + R() * 2, R() < .5 ? 'rgba(255,246,220,.35)' : 'rgba(110,70,40,.18)');
    for (let n = 0; n < 3; n++) { let x = 6 + R() * (bw - 12), y = -bh + 6 + R() * bh * .4; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo(x += (R() - .5) * 6, y += 3 + R() * 4); k.strokeStyle = 'rgba(80,44,28,.45)'; k.lineWidth = .7; k.stroke(); }
    K.stones(k, 0, -15, bw, 15, '#9d938b', R, 7.5); K.line(k, [0, -15, bw, -15], INK, 1);
    const wood = '#6b3d20'; for (const x of [0, bw * .37, bw * .64, bw - 5]) K.vol(k, x, -bh, 5, bh - 15, wood, 0); K.vol(k, 0, -bh * .56, bw, 4.4, wood, 0); K.vol(k, 0, -bh, bw, 5, wood, 0); K.vol(k, 0, -18, bw, 4, wood, 0);
    for (const [a, b] of [[4, bw * .37], [bw - 4, bw * .64 + 4]]) { K.line(k, [a, -bh * .56, b, -18], INK, 4.6); K.line(k, [a, -bh * .56, b, -18], '#7a4a28', 2.8); }
    // fenêtres à meneaux et volets
    const win = (x, y, w, h) => { K.box(k, x - 2.5, y - 2.5, w + 5, h + 5, '#8a5a34', 1); K.flat(k, x, y, w, h, '#2e3448'); const g = k.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(190,220,240,.55)'); g.addColorStop(.5, 'rgba(120,150,190,.12)'); g.addColorStop(1, 'rgba(10,10,30,.2)'); k.fillStyle = g; k.fillRect(x, y, w, h); k.beginPath(); for (let q = 1; q < 3; q++) { k.moveTo(x + w * q / 3, y); k.lineTo(x + w * q / 3, y + h); } k.moveTo(x, y + h / 2); k.lineTo(x + w, y + h / 2); k.strokeStyle = '#2a1a16'; k.lineWidth = 1; k.stroke(); for (const [sx, d] of [[x - 9, 0], [x + w + 3, 1]]) { K.planks(k, sx, y - 1, 6, h + 2, ['#5f7a4a', '#8c3a2c', '#4a5f7d', '#8a5a34'][v], 2, true, R); k.strokeStyle = INK; k.lineWidth = .9; k.strokeRect(sx, y - 1, 6, h + 2); } K.vol(k, x - 4, y + h + 2, w + 8, 3.6, '#a89c90', 1); };
    const wy = -bh * .56 - 24 > -bh + 6 ? -bh * .56 - 21 : -bh + 9, ww = bw * .17;
    win(bw * .12, wy, ww, 15); win(bw * .72, wy, ww, 15);
    // porte en plein cintre
    const dx = bw * .42, dw = bw * .19; K.archP(k, dx - 3, -37, dw + 6, 37, .6); K.fs(k, '#a89c90', INK, 1.2); K.archP(k, dx, -34, dw, 34, .6); K.fs(k, '#6a3c22', INK, 1.1); k.save(); k.clip(); K.planks(k, dx, -34, dw, 34, '#7a4a28', 4, true, R); k.restore(); for (const y of [-26, -8]) K.line(k, [dx, y, dx + dw * .75, y], '#3a3440', 1.8); K.circ(k, dx + dw * .8, -16, 1.6, GOLD, INK, .7);
    if (!sn) { for (let n = 0; n < 9; n++) { const X = bw * .1 + n * ww / 7, Y = wy + 15; if (n < 8) { K.circ(k, X, Y - (n % 2), 2, '#5b8a3c', null); K.circ(k, X, Y - 2 - (n % 2), 1.3, ['#e2543c', '#f4c24a', '#f7e6ee'][(n + i) % 3], null); } } K.dabs(k, bw - 3, -bh * .5, 7, bh * .3, 46, 2.4, '#4f7a35', R, .3); }
    // toit
    const pts = [-10, -bh + 4, bw * .17, -bh - rh, bw * .83, -bh - rh, bw + 10, -bh + 4];
    if (sn) { K.poly(k, pts, '#eef2f8', INK, 1.4); K.snowEdge(k, -10, bw + 10, -bh + 3, 7, R); K.line(k, [bw * .17, -bh - rh + 6, bw * .83, -bh - rh + 6], '#c9d4e6', 2); }
    else if (L.thatch) thatch(k, K, pts, -12, bw + 12, -bh - rh, -bh + 4, R, L.roof);
    else { K.poly(k, pts, L.roof, null); k.save(); k.clip(); K.tiles(k, -12, -bh - rh, bw + 24, rh + 4, L.roof, R, 9, 7); light(k, K, -12, -bh - rh, bw + 24, rh + 4); k.restore(); K.poly(k, pts, null, INK, 1.4); }
    K.vol(k, bw * .17 - 4, -bh - rh - 3, bw * .66 + 8, 5.4, sn ? '#f6f8fc' : L.thatch ? '#a87c2c' : K.dk(L.roof, .2), 2);
    K.flat(k, -2, -bh + 4, bw + 4, 6, 'rgba(26,8,26,.3)');
    // abords : tonneau ou bûches
    if (i % 2) K.barrelS(k, bw + 9, 1, 15, 20, '#8a5a34'); else for (let j = 0; j < 3; j++) for (let q = 0; q < 4 - j; q++) { const X = bw + 5 + q * 6.4 + j * 3.2, Y = -3.4 - j * 5.6; K.circ(k, X, Y, 3.3, '#8a5a34', INK, .8); K.circ(k, X, Y, 1.8, '#d9ae72', null); }
    if (sn) K.snowEdge(k, -4, bw * .3, -1, -3, R);
  };
  const paintMill = (k, K, sn) => {
    const R = K.rng(21), body = () => { k.beginPath(); k.moveTo(-46, 0); k.quadraticCurveTo(-34, -70, -29, -150); k.lineTo(29, -150); k.quadraticCurveTo(34, -70, 46, 0); k.closePath(); };
    body(); k.save(); k.clip(); K.stones(k, -48, -152, 96, 154, '#bfae94', R, 11); k.fillStyle = K.cylG(k, -44, 88, 1); k.fillRect(-48, -152, 96, 154); K.dabs(k, -34, -8, 14, 8, 60, 2, '#6d7d4a', R, .2); k.restore(); body(); K.fs(k, null, INK, 1.6);
    for (const y of [-112, -74]) { K.archP(k, -11, y - 3, 22, 27); K.fs(k, '#9d8c78', INK, 1.1); K.archP(k, -8, y, 16, 21); K.fs(k, '#2e3448', INK, 1); K.line(k, [0, y, 0, y + 21], '#6b4a34', 1.4); K.line(k, [-8, y + 11, 8, y + 11], '#6b4a34', 1.4); K.vol(k, -13, y + 23, 26, 4, '#c9bba6', 1); }
    K.archP(k, -16, -42, 32, 42, .6); K.fs(k, '#9d8c78', INK, 1.3); K.archP(k, -12, -38, 24, 38, .6); K.fs(k, '#5a3a24', INK, 1.1); k.save(); k.clip(); K.planks(k, -12, -38, 24, 38, '#7a4a28', 5, true, R); k.restore(); K.circ(k, 7, -17, 1.8, GOLD, INK, .7);
    K.sack(k, 34, 1, .85); K.sack(k, 48, 1, .7, '#d9c08a');
    // galerie de bois et calotte de bardeaux
    K.vol(k, -36, -153, 72, 8, '#7a4a26', 1); for (let x = -30; x <= 30; x += 12) K.vol(k, x - 2, -146, 4, 9, '#6b3d20', 0);
    const cap = () => { k.beginPath(); k.moveTo(-36, -152); k.quadraticCurveTo(-30, -188, 0, -203); k.quadraticCurveTo(30, -188, 36, -152); k.closePath(); };
    cap(); k.fillStyle = '#8a3b28'; k.fill(); k.save(); k.clip(); K.tiles(k, -38, -204, 76, 54, sn ? '#e8edf4' : '#8c4230', R, 8, 6.6); k.fillStyle = K.cylG(k, -34, 68, 1); k.fillRect(-38, -206, 76, 56); k.restore(); cap(); K.fs(k, null, INK, 1.4); if (sn) K.snowEdge(k, -36, 36, -153, 5, R);
  };
  const paintSails = (k, K) => {
    const R = K.rng(5);
    for (let i = 0; i < 4; i++) { k.save(); k.rotate(i * Math.PI / 2);
      k.beginPath(); k.moveTo(3, 24); k.quadraticCurveTo(17, 48, 22, 30 + 60); k.lineTo(3, 92); k.closePath(); K.shade(k, '#efe3c4', 3, 20, INK, 1, .6);
      for (let y = 30; y < 90; y += 10) K.line(k, [3, y, 23, y - 1], '#8a6038', 1.4); for (const x of [13, 23]) K.line(k, [x, 24, x, 90], '#8a6038', 1.4);
      K.curve(k, [7, 34, 11, 60, 8, 84], 'rgba(120,90,50,.4)', 1.2); K.vol(k, -3, 0, 6, 96, '#6d4526', 1); k.restore(); }
    K.circ(k, 0, 0, 10, '#5a3a24', INK, 1.4); K.circ(k, 0, 0, 4, '#8b909c', INK, 1);
  };
  const paintHall = (k, K, sn) => {
    const R = K.rng(33);
    // mur du fond ajouré et ombre sous la halle
    const g = k.createLinearGradient(0, -68, 0, 0); g.addColorStop(0, 'rgba(34,18,30,.5)'); g.addColorStop(1, 'rgba(34,18,30,.12)'); k.fillStyle = g; k.fillRect(-68, -66, 136, 66);
    for (const x of [-72, -26, 20, 66]) { K.stones(k, x - 3, -10, 14, 10, '#a89e94', R, 5); k.strokeStyle = INK; k.lineWidth = 1; k.strokeRect(x - 3, -10, 14, 10); K.vol(k, x, -66, 8, 56, '#6d4526', 0); for (const d of [-1, 1]) if (x + d * 18 > -72 && x + d * 18 < 80) { K.line(k, [x + 4, -46, x + 4 + d * 16, -63], INK, 5); K.line(k, [x + 4, -46, x + 4 + d * 16, -63], '#7a4a28', 3); } }
    K.vol(k, -76, -70, 152, 7, '#7a4a26', 1);
    // étal : draps, paniers, fromages, pains, saucisses
    K.planks(k, -62, -24, 124, 7, '#8a6038', 1, false, R); K.box(k, -62, -24, 124, 7, null);
    k.beginPath(); k.moveTo(-60, -17); for (let i = 0; i <= 8; i++) k.quadraticCurveTo(-60 + i * 15 - 7, -3, -60 + i * 15, -9); k.lineTo(60, -17); k.closePath(); K.shade(k, '#2f4a78', -60, 120, INK, 1, .5);
    for (const [x, col] of [[-48, '#c8552f'], [-18, '#e2b24a'], [12, '#6f9a3c']]) { k.beginPath(); k.moveTo(x - 12, -35); k.lineTo(x + 12, -35); k.lineTo(x + 8, -24); k.lineTo(x - 8, -24); k.closePath(); K.shade(k, '#b98a4a', x - 12, 24, INK, 1); for (let i = 0; i < 9; i++) K.circ(k, x - 9 + (i % 5) * 4.6 + (i > 4 ? 2.3 : 0), -36 - (i > 4 ? 4 : 0), 3.2, col, INK, .7); K.line(k, [x - 10, -30, x + 10, -30], 'rgba(60,30,10,.5)', .8); }
    for (const x of [38, 52]) { K.box(k, x - 6, -33, 12, 9, '#eebf45', 3, INK, 1); K.ell(k, x, -33, 6, 1.8, '#f8dc83', INK, .9); }
    for (let i = 0; i < 6; i++) { const x = -58 + i * 9; K.line(k, [x, -63, x, -56], INK, .8); K.ell(k, x, -50, 2.4, 6.4, i % 2 ? '#8c3a2c' : '#a85a3c', INK, .9); }
    K.sack(k, -86, 1, .95, '#c9a870', '#d9a441'); K.crate(k, 76, 1, 24, 17, '#8a5a34', R, (x, y) => K.circ(k, x, y, 3.4, '#c0402c', INK, .7)); K.barrelS(k, 40, 1, 17, 17, '#84492a');
    // grand toit de tuiles à croupes
    const pts = [-84, -66, -54, -116, 54, -116, 84, -66];
    K.poly(k, pts, '#a3452c', null); k.save(); k.clip(); K.tiles(k, -86, -117, 172, 52, sn ? '#e8edf4' : '#a6452f', R, 10, 7.6); const l = k.createLinearGradient(-80, -116, 80, -60); l.addColorStop(0, 'rgba(255,224,170,.25)'); l.addColorStop(1, 'rgba(34,8,34,.42)'); k.fillStyle = l; k.fillRect(-86, -118, 172, 54); k.restore(); K.poly(k, pts, null, INK, 1.5);
    K.vol(k, -58, -120, 116, 6, sn ? '#f6f8fc' : '#8d3526', 3); if (sn) K.snowEdge(k, -84, 84, -67, 6, R);
    // festons de toile
    for (let i = 0; i < 11; i++) { const x = -80 + i * 14.6; k.beginPath(); k.moveTo(x, -66); k.lineTo(x + 14.6, -66); k.quadraticCurveTo(x + 7.3, -50, x, -66); K.shade(k, i % 2 ? '#f3e6c4' : RED, x, 14.6, INK, 1, .5); }
    for (const x of [-57, 57]) { K.line(k, [x, -116, x, -128], INK, 2); K.circ(k, x, -130, 2.8, GOLD, INK, .9); }
  };
  const paintStatue = (k, K, sn) => {
    const R = K.rng(8), block = (x, y, w, h, col) => { K.stones(k, x, y, w, h, col, R, h); k.fillStyle = K.cylG(k, x, w, .8); k.fillRect(x, y, w, h); k.strokeStyle = INK; k.lineWidth = 1.3; k.strokeRect(x, y, w, h); };
    block(-42, -8, 84, 8, '#9d948a'); block(-34, -16, 68, 8, '#a8a096'); block(-28, -46, 56, 30, '#b6aea2'); block(-34, -54, 68, 8, '#c4bcb0');
    K.box(k, -19, -40, 38, 19, '#8f877c', 2, INK, 1); for (let i = 0; i < 3; i++) K.line(k, [-13, -36 + i * 5, 13 - i * 3, -36 + i * 5], '#4a4038', 1.3); K.dabs(k, -24, -10, 9, 5, 30, 1.6, '#6d7d4a', R, .2);
    // sanglier de bronze doré, cabré sur son socle
    const gold = () => { const g = k.createLinearGradient(-30, -104, 26, -54); g.addColorStop(0, '#fff0b4'); g.addColorStop(.35, '#e8b64a'); g.addColorStop(.75, '#a8761f'); g.addColorStop(1, '#6d4a14'); return g; };
    const part = f => { k.beginPath(); f(); k.closePath(); k.fillStyle = gold(); k.fill(); k.strokeStyle = INK; k.lineWidth = 1.3; k.stroke(); };
    for (const [x, lean] of [[14, 3], [23, -1]]) part(() => { k.moveTo(x - 4, -70); k.lineTo(x + 4, -68); k.lineTo(x + 3 + lean, -54); k.lineTo(x - 4 + lean, -54); });
    part(() => { k.moveTo(30, -82); k.bezierCurveTo(30, -62, 12, -62, -2, -66); k.bezierCurveTo(-14, -68, -22, -66, -26, -74); k.bezierCurveTo(-30, -96, -6, -100, 8, -94); k.bezierCurveTo(20, -92, 30, -92, 30, -82); });
    for (const [x, lean] of [[-18, -8], [-6, -3]]) part(() => { k.moveTo(x - 4, -72); k.lineTo(x + 5, -70); k.lineTo(x + 3 + lean, -54); k.lineTo(x - 4 + lean, -54); });
    part(() => { k.moveTo(-14, -94); k.bezierCurveTo(-28, -100, -38, -88, -48, -80); k.quadraticCurveTo(-51, -72, -42, -71); k.bezierCurveTo(-32, -68, -22, -72, -14, -76); });
    part(() => { k.moveTo(-23, -92); k.lineTo(-18, -106); k.lineTo(-12, -92); });
    k.beginPath(); for (let i = 0; i < 16; i++) { const x = -12 + i * 2.4, y = -96 + Math.pow((i - 6) / 9, 2) * 6; k.moveTo(x, y + 2); k.lineTo(x + 3, y - 4 - (i % 3)); } k.strokeStyle = '#6d4a14'; k.lineWidth = 1.4; k.stroke();
    K.curve(k, [30, -84, 40, -90, 35, -96], INK, 4); K.curve(k, [30, -84, 40, -90, 35, -96], '#c2922c', 2);
    K.curve(k, [-43, -74, -37, -70, -38, -81], INK, 4); K.curve(k, [-43, -74, -37, -70, -38, -81], '#fff6df', 2.2); K.circ(k, -28, -86, 1.8, INK, null); K.ell(k, -48, -76, 2.6, 4, '#8a5c1a', INK, .9);
    K.curve(k, [-18, -86, -2, -94, 14, -88], 'rgba(255,248,210,.75)', 2); K.curve(k, [-4, -72, 12, -70, 24, -76], 'rgba(80,48,8,.6)', 1.4);
    K.poly(k, [-33, -101, -35, -113, -29, -107, -25, -116, -21, -107, -15, -113, -17, -101], '#f7d774', INK, 1.2); K.circ(k, -25, -105, 1.6, RED, INK, .6);
    if (sn) { K.snowEdge(k, -34, 34, -54, 4, R); K.snowEdge(k, -42, 42, -8, 3, R); }
  };
  const paintBelfry = (k, K, sn) => {
    const R = K.rng(12), wall = (x, y, w, h, col) => { K.stones(k, x, y, w, h, col, R, 10); k.fillStyle = K.cylG(k, x, w, .7); k.fillRect(x, y, w, h); k.strokeStyle = INK; k.lineWidth = 1.4; k.strokeRect(x, y, w, h); };
    wall(-34, -236, 68, 236, '#bcab90');
    for (const x of [-37, 27]) for (let y = -12, i = 0; y > -232; y -= 14, i++) K.vol(k, x + (i % 2 && x < 0 ? 3 : 0), y, i % 2 ? 7 : 10, 11, '#cdbfa6', 1);
    for (const y of [-52, -140, -212]) K.vol(k, -40, y, 80, 7, '#c9bba2', 1);
    K.archP(k, -19, -48, 38, 48, .6); K.fs(k, '#9d8c74', INK, 1.4); K.archP(k, -14, -42, 28, 42, .6); K.fs(k, '#5a3a24', INK, 1.2); k.save(); k.clip(); K.planks(k, -14, -42, 28, 42, '#74461f', 6, true, R); k.restore(); K.line(k, [0, -41, 0, 0], INK, 1.2); for (const d of [-4, 4]) K.circ(k, d, -18, 1.6, GOLD, INK, .7);
    for (const y of [-122, -98]) for (const x of [-18, 6]) { K.archP(k, x - 2, y - 2, 16, 22); K.fs(k, '#9d8c74', INK, 1); K.archP(k, x, y, 12, 18); K.fs(k, '#2e3448', INK, 1); K.line(k, [x + 6, y, x + 6, y + 18], '#8a7a66', 1.2); }
    K.circ(k, 0, -175, 25, '#a8977c', INK, 1.6); K.circ(k, 0, -175, 20, '#f3e6c4', INK, 1.2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? 2.4 : 4.4; K.line(k, [Math.cos(a) * 17.6, -175 + Math.sin(a) * 17.6, Math.cos(a) * (17.6 - l), -175 + Math.sin(a) * (17.6 - l)], INK, i % 3 ? 1 : 1.6); }
    // beffroi ajouré : la cloche est dessinée en direct
    wall(-42, -296, 84, 60, '#ad9c82'); K.archP(k, -25, -288, 50, 50, .75); K.fs(k, '#231a1c', INK, 1.6); K.vol(k, -27, -282, 54, 5, '#6b3d20', 1); K.vol(k, -46, -242, 92, 8, '#c9bba2', 1); K.vol(k, -46, -300, 92, 7, '#c9bba2', 1);
    for (const x of [-36, 32]) { K.archP(k, x, -276, 5, 24); K.fs(k, '#231a1c', INK, .8); }
    const spire = [-48, -297, -20, -326, 0, -392, 20, -326, 48, -297]; K.poly(k, spire, '#39496b', null); k.save(); k.clip(); K.tiles(k, -50, -394, 100, 98, sn ? '#dfe6f2' : '#425780', R, 8, 7); k.fillStyle = K.cylG(k, -40, 80, 1.1); k.fillRect(-50, -394, 100, 98); k.restore(); K.poly(k, spire, null, INK, 1.5);
    for (const x of [-42, 42]) { K.poly(k, [x - 7, -299, x, -322, x + 7, -299], sn ? '#e8edf4' : '#4a5f8a', INK, 1.1); K.circ(k, x, -324, 2.4, GOLD, INK, .8); }
    K.line(k, [0, -390, 0, -416], INK, 2.6); K.circ(k, 0, -392, 4, GOLD, INK, 1); if (sn) K.snowEdge(k, -46, 46, -298, 5, R);
  };
  return { HOUSES, paintHouse, paintMill, paintSails, paintHall, paintStatue, paintBelfry };
})();

// emprise de chaque ouvrage (largeur, hauteur), pour le voir sortir de terre
const EMPRISE = { moulin: [150, 264], halle: [204, 136], statue: [100, 126], beffroi: [116, 422] };

const Works = {
  has(k) { const w = Sim.S && Sim.S.works; return !!w && w.includes(k); },
  buy(k) { const S = Sim.S, d = WORKS[k]; if (this.has(k)) return ''; if (S.renown < d.renown) return 'Renommée insuffisante'; if (S.coins < d.cost) return 'Pas assez de deniers'; Sim.pay(d.cost, 'travaux'); (S.works = S.works || []).push(k); S.fav.village = Math.min(100, S.fav.village + 8); if (typeof Chantier !== 'undefined') { const [bw, bh] = EMPRISE[k]; Chantier.monument(k, { x: d.x - bw / 2, y: -bh, w: bw, h: bh }, d.name); } return ''; },
  cards() {
    return Object.entries(WORKS).map(([k, d]) => { const own = this.has(k), lock = Sim.S.renown < d.renown; return `<button class="card ${own || lock || Sim.S.coins < d.cost ? 'off' : ''}" data-a="work:${k}" ${own ? 'disabled' : ''}>${UI.ico({ moulin: 'ble', halle: 'coin', statue: 'coupe', beffroi: 'crown' }[k], 40)}<span><span class="t">${d.name}</span><br><span class="d">${lock ? `Débloqué à ${d.renown} de renommée` : d.desc}</span></span>${own ? UI.ico('check', 26) : lock ? UI.ico('lock', 26) : UI.cost(d.cost)}</button>`; }).join('');
  },
  // dessin dans le monde : sol en y = 0
  draw(c, env) {
    const S = Sim.S; if (!S) return; const K = ArtWorld.kit, A = TownArt, w = S.works || [], t = env.t || 0, sky = K.sky(env), night = env.hour >= 20 || env.hour < 6, sn = env.season === 3 ? 1 : 0, veil = .5 * sky.night;
    const INK = '#2a1a16', houses = A.HOUSES.map((h, i) => [h, i]).filter(([, i]) => S.renown >= 40 + i * i * 30);
    c.save(); c.lineJoin = c.lineCap = 'round';
    // ombres portées selon l'heure : la taverne, puis le bourg
    { let lo = 0, hi = 0, right = 0; for (const r of S.rooms) { hi = Math.max(hi, r.f); if (r.f === 0) right = Math.max(right, (r.c + ROOMS[r.type].w) * CELL_W); } const u = (sky.hour - 5.5) / 14.6, H = Math.min(240, (hi + 1) * CELL_H);
      if (!S.rooms.length) { } else if (u > .5) K.sunShadow(c, -TOWER_W, 4, H, sky, env.weather); else K.sunShadow(c, right - 4, 4, H * .7, sky, env.weather); }
    for (const [[x, bw, bh]] of houses) K.sunShadow(c, x, bw, bh + 40, sky, env.weather);
    for (const k of w) K.sunShadow(c, WORKS[k].x - 40, 80, { moulin: 190, halle: 90, statue: 80, beffroi: 260 }[k] || 80, sky, env.weather);
    // le bourg grandit avec la renommée : une chaumière de plus à chaque palier
    for (const [[x, bw, bh, v], i] of houses) {
      if (!K.off(c, x - 30, -bh - 120, bw + 90, bh + 125)) {
        const e = K.bake('TH' + i + sn, bw + 56, bh + 74, 22, bh + 68, k => { A.paintHouse(k, K, i, bw, bh, v, sn); K.relief(k, 'plaster', -22, -bh - 68, bw + 56, bh + 74, .5, .4, i * 67); K.grain(k, -22, -bh - 68, bw + 56, bh + 74, .45); }, 2, 'TH' + i + (1 - sn));
        const sm = sn || Math.max(1 - K.smooth(8.6, 9.6, env.hour), K.smooth(16.4, 17.6, env.hour)); if (sm > .05) K.smoke(c, x + bw * .68 + 7, -bh - 50, t + i * 3, .55 * sm, sky);
        K.put(c, e, x, 0); K.nightVeil(c, e, x, 0, veil);
        const glowA = K.smooth(.14, .62, sky.dark); if (glowA > .01) { const wy = -bh * .56 - 24 > -bh + 6 ? -bh * .56 - 21 : -bh + 9; for (const dx of [.12, .72]) { const X = x + bw * dx, ww = bw * .17; c.globalAlpha = glowA; c.fillStyle = '#ffc45a'; c.fillRect(X, wy, ww, 15); c.fillStyle = 'rgba(90,40,10,.6)'; c.fillRect(X + ww / 2 - .6, wy, 1.2, 15); c.fillRect(X, wy + 7, ww, 1.2); c.globalAlpha = 1; K.glow(c, X + ww / 2, wy + 8, 30, .5 * sky.dark * glowA); } }
      }
    }
    // fanions tendus entre les chaumières les soirs de fête
    if (S.fete && S.renown >= 70) { c.lineWidth = 1.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(1080, -98); c.quadraticCurveTo(1150, -74, 1200, -112); c.stroke(); for (let j = 1; j < 8; j++) { const u = j / 8, px = (1 - u) * (1 - u) * 1080 + 2 * u * (1 - u) * 1150 + u * u * 1200, py = (1 - u) * (1 - u) * -98 + 2 * u * (1 - u) * -74 + u * u * -112; c.fillStyle = ['#b32d18', '#e8b23a', '#3f6b26'][j % 3]; c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px + 6, py); c.lineTo(px + Math.sin(t * 3 + j) * 2, py + 13); c.closePath(); c.fill(); c.stroke(); } }
    for (const k of ['beffroi', 'moulin', 'halle', 'statue']) {
      if (!w.includes(k)) continue; const x = WORKS[k].x;
      if (K.off(c, x - 110, -430, 220, 432)) continue;
      const part = typeof Chantier !== 'undefined' ? Chantier.partie(k) : 1; if (part <= 0) continue;
      if (part < 1) { c.save(); c.beginPath(); c.rect(x - 130, -EMPRISE[k][1] * part, 260, EMPRISE[k][1] * part + 14); c.clip(); }
      const sprite = (key, bw, bh, mx, my, paint) => { const e = K.bake(key + sn, bw, bh, mx, my, q => { paint(q, K, sn); K.relief(q, key === 'TT' ? 'rock' : 'plaster', -mx, -my, bw, bh, key === 'TT' ? .22 : .5, .4); K.grain(q, -mx, -my, bw, bh, .45); }, 2, key + (1 - sn)); K.put(c, e, x, 0); K.nightVeil(c, e, x, 0, veil); return e; };
      if (k === 'moulin') {
        sprite('TM', 130, 214, 58, 208, A.paintMill);
        if (sky.dark > .3) for (const y of [-112, -74]) { K.glow(c, x, y + 10, 34, .55 * sky.dark); c.fillStyle = '#ffc45a'; c.globalAlpha = sky.dark; c.fillRect(x - 5, y + 5, 10, 13); c.globalAlpha = 1; }
        const e = K.bake('TS', 200, 200, 100, 100, q => { A.paintSails(q, K); K.grain(q, -100, -100, 200, 200, .4); });
        c.save(); c.translate(x, -160); c.rotate(part < 1 ? .4 : t * (env.weather === 'orage' ? 1.8 : .55)); K.put(c, e, 0, 0); c.restore();
      } else if (k === 'halle') {
        sprite('TL', 210, 138, 105, 134, A.paintHall);
        if (sky.dark > .25) for (const dx of [-36, 36]) { K.glow(c, x + dx, -52, 46, .6 * sky.dark); K.flame(c, x + dx, -54, .7, t, dx); }
      } else if (k === 'statue') {
        sprite('TT', 110, 130, 56, 124, A.paintStatue);
        const g = (t * .5) % 1; if (g < .25 && !night) { c.fillStyle = `rgba(255,255,230,${Math.sin(g * 4 * Math.PI)})`; c.beginPath(); const X = x - 4, Y = -90, q = 7; c.moveTo(X, Y - q); c.quadraticCurveTo(X, Y, X + q, Y); c.quadraticCurveTo(X, Y, X, Y + q); c.quadraticCurveTo(X, Y, X - q, Y); c.quadraticCurveTo(X, Y, X, Y - q); c.fill(); }
      } else {
        sprite('TB', 116, 426, 58, 422, A.paintBelfry);
        c.strokeStyle = INK; c.lineWidth = 1.3;
        c.save(); c.translate(x, -277); c.rotate(Math.sin(t * 2.2) * (Math.floor(env.hour) % 6 === 0 ? .45 : .04)); const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#8a6218'); g.addColorStop(.35, '#f7d774'); g.addColorStop(1, '#7a5212'); c.fillStyle = g; c.beginPath(); c.moveTo(-16, 30); c.quadraticCurveTo(-9, 24, -9, 10); c.quadraticCurveTo(-8, 0, 0, 0); c.quadraticCurveTo(8, 0, 9, 10); c.quadraticCurveTo(9, 24, 16, 30); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#3a2a22'; c.beginPath(); c.arc(0, 33, 3.4, 0, 7); c.fill(); c.restore();
        const h = env.hour / 12 * Math.PI * 2 - Math.PI / 2, m = env.hour * Math.PI * 2 - Math.PI / 2;
        if (sky.dark > .3) { K.glow(c, x, -175, 46, .5 * sky.dark); }
        c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, -175); c.lineTo(x + Math.cos(h) * 10, -175 + Math.sin(h) * 10); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, -175); c.lineTo(x + Math.cos(m) * 15, -175 + Math.sin(m) * 15); c.stroke();
        const f = u => Math.sin(t * 3 + u * 3) * 4 * u; c.fillStyle = '#b32d18'; c.beginPath(); c.moveTo(x, -416); c.quadraticCurveTo(x + 18, -415 + f(.5), x + 36, -408 + f(1)); c.lineTo(x, -400); c.closePath(); c.fill(); c.lineWidth = 1.1; c.stroke();
      }
      if (part < 1) c.restore();
    }
    // calvaire au bord du chemin, borne de pierre et billot du fendeur
    if (!K.off(c, -905, -120, 250, 124)) {
      const e = K.bake('TCROIX' + sn, 250, 124, 30, 116, q => { const R = K.rng(21);
        K.stones(q, -16, -16, 32, 16, '#9d938b', R, 8); q.strokeStyle = INK; q.lineWidth = 1.2; q.strokeRect(-16, -16, 32, 16); K.stones(q, -11, -26, 22, 10, '#a89d93', R, 10); q.strokeRect(-11, -26, 22, 10);
        K.vol(q, -3.4, -96, 6.8, 70, '#b9ad9f', 1); K.vol(q, -17, -84, 34, 6.8, '#b9ad9f', 1); K.circ(q, 0, -80.6, 9, null, INK, 4.6); K.circ(q, 0, -80.6, 9, null, '#b9ad9f', 2.6); K.dabs(q, -8, -20, 9, 5, 18, 2, sn ? '#e9eef6' : '#5f8a3a', R, .3);
        for (let i = 0; i < 7; i++) { const X = -20 + i * 6.6, Y = -3 - (i % 3) * 2; K.line(q, [X, 0, X, Y - 3], '#4f7a35', 1.3); if (!sn) K.circ(q, X, Y - 4, 2.2, ['#f7e6ee', '#f4c24a', '#d8432b'][i % 3], INK, .6); }
        K.rrp(q, 196, -30, 18, 30, 8); K.fs(q, '#a89d93', INK, 1.3); K.line(q, [200, -20, 210, -20], 'rgba(42,20,18,.6)', 1.2); K.line(q, [200, -14, 208, -14], 'rgba(42,20,18,.6)', 1.2);
        K.vol(q, 84, -15, 26, 15, '#8a5a34', 3); K.ell(q, 97, -15, 13, 3.4, '#d9ae72', INK, 1); K.line(q, [99, -16, 116, -40], INK, 4.6); K.line(q, [99, -16, 116, -40], '#b98350', 2.6); K.poly(q, [92, -22, 101, -24, 105, -14, 97, -11], '#c3cad0', INK, 1.1);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { K.circ(q, 126 + i * 11 + j * 5.5, -6 - j * 9, 5.6, '#8a5a34', INK, 1); K.circ(q, 126 + i * 11 + j * 5.5, -6 - j * 9, 3.2, '#d9ae72', null); }
        K.grain(q, -30, -116, 250, 124, .45); });
      K.put(c, e, -875, 0); K.nightVeil(c, e, -875, 0, veil);
      if (sky.dark > .2) { K.glow(c, -875, -34, 30, .5 * sky.dark); K.flame(c, -875, -27, .55, t, 3); }
    }
    c.restore();
    if (typeof Exterieur !== 'undefined' && Exterieur.cour) Exterieur.cour(c, S, env);
  }
};
