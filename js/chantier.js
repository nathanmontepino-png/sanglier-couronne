// Le chantier : chaque lieu a sa façon de bâtir. En sous-sol on creuse, on étaie puis on maçonne ; au
// rez-de-chaussée on trace au cordeau, on pose les fondations et on dresse la charpente ; à l'étage on hisse
// tout à la corde. Les travaux du bourg et de la façade ont aussi leur chantier. Décoratif : rien n'est sauvegardé.
// Toucher un chantier le fait aller plus vite.
const Chantier = (() => {
  const INK = '#2a1a16', BOIS = '#a9743c', GOLD = '#ffd65c';
  // durées en secondes ; « pose » : part du temps pendant laquelle on travaille, le reste fête le résultat
  const TYPES = { build: { dur: 8.4, pose: .84 }, up: { dur: 4.8, pose: .76 }, down: { dur: 3, pose: 1 }, works: { dur: 10, pose: .86 }, ext: { dur: 5.6, pose: .82 } };
  const borne = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const doux = k => k * k * (3 - 2 * k);
  const entre = (p, a, b) => borne((p - a) / (b - a));
  const rebond = k => k < .7 ? (k / .7) * (k / .7) : 1 - Math.sin((k - .7) / .3 * Math.PI) * .12;
  const hasard = n => { let s = (n * 9301 + 49297) % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const boite = r => ({ x: r.c * CELL_W, y: -(r.f + 1) * CELL_H, w: ROOMS[r.type].w * CELL_W, h: CELL_H });
  const theme = r => r.f < 0 ? 'cave' : r.f === 0 ? 'sol' : 'haut';

  /* ---------- les étapes annoncées au-dessus du chantier ---------- */
  const ETAPES = {
    cave: [[0, 'On creuse la roche…'], [.46, 'On étaie la galerie…'], [.68, 'On maçonne les murs…']],
    sol: [[0, 'On trace au cordeau…'], [.16, 'On pose les fondations…'], [.38, 'On dresse la charpente…'], [.64, 'On monte les murs…']],
    haut: [[0, 'On hisse le plancher…'], [.3, 'On dresse la charpente…'], [.6, 'On monte les murs…']],
    works: [[0, 'On prépare le terrain…'], [.14, 'Les maçons du bourg bâtissent…'], [.8, 'Les derniers clous…']],
    peint: [[0, 'Les compagnons sont à l’œuvre…']], pose: [[0, 'On installe…']],
    up: [[0, 'On rénove…']], down: [[0, 'On démolit…']]
  };
  const etape = (a, p) => { const l = ETAPES[a.kind === 'build' ? a.theme : a.kind === 'ext' ? a.mode : a.kind]; let i = l.length - 1; while (i > 0 && p < l[i][0]) i--; return [i, l[i][1]]; };

  /* ---------- petit outillage de dessin ---------- */
  const trait = (c, x1, y1, x2, y2, l, col) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = l + 2.2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col || BOIS; c.lineWidth = l; c.stroke(); };
  const forme = (c, pts, col, ep = 1.6) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } if (ep) { c.strokeStyle = INK; c.lineWidth = ep; c.lineJoin = 'round'; c.stroke(); } };
  const pierre = (c, x, y, w, h, i) => { c.fillStyle = ['#c9b597', '#b49c7c', '#a89d93'][i % 3]; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 2, y + 1.5, Math.max(0, w - 4), 2); };

  function echafaudage(c, b, haut, bas = b.y + b.h - 6) { // poteaux, planches et croisillons jusqu'à la hauteur « haut »
    const n = Math.max(2, Math.round(b.w / 130) + 1), xs = Array.from({ length: n }, (_, i) => b.x + 7 + i * (b.w - 14) / (n - 1));
    const planches = []; for (let y = bas - 44; y > haut + 8; y -= 44) planches.push(y);
    const tous = planches.concat(Math.min(bas, haut)); let dessous = bas;
    for (const y of tous) { for (let i = 0; i < n - 1; i++) if (dessous - y > 14) trait(c, xs[i], dessous, xs[i + 1], y, 1.4); dessous = y; }
    for (const x of xs) trait(c, x, bas + 4, x, haut - 16, 4.4);
    for (const y of tous) trait(c, b.x + 2, y, b.x + b.w - 2, y, 4);
  }
  const assise = (c, x, w, y) => { for (let i = 0, X = x; X < x + w - 3; X += 26, i++) pierre(c, X + 1, y - 6 + (i * 7 % 5) - 2, Math.min(24, x + w - X - 1), 10, i); };

  // l'outil balancé par l'ouvrier, à hauteur de ses mains
  function outil(c, x, y, dir, quoi, t) {
    const a = -1.5 + 1.7 * Math.abs(Math.sin(t * 5.2)), hx = x + dir * 13, hy = y - 34;
    c.save(); c.translate(hx, hy); c.scale(dir, 1); c.rotate(quoi === 'pinceau' ? -.5 + Math.sin(t * 7) * .45 : a);
    trait(c, 0, 0, 22, 0, 2.6);
    if (quoi === 'pioche') { c.beginPath(); c.moveTo(17, -11); c.quadraticCurveTo(29, -3, 25, 12); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#aab2b9'; c.lineWidth = 3.4; c.stroke(); }
    else if (quoi === 'pelle') forme(c, [[20, -5], [32, -4], [34, 0], [32, 5], [20, 5]], '#8b949c');
    else if (quoi === 'pinceau') { forme(c, [[21, -5], [27, -5], [27, 5], [21, 5]], '#d9b978'); forme(c, [[27, -5], [36, -4], [36, 4], [27, 5]], '#c2452f'); }
    else forme(c, [[18, -7], [27, -7], [27, 7], [18, 7]], '#8b949c');
    c.restore();
  }
  function ouvrier(c, kind, seed, x, y, dir, pose, t, quoi) {
    if (typeof ArtPeople === 'undefined') return;
    ArtPeople.draw(c, x, y, { kind, seed }, pose, t, dir, {});
    if (quoi) outil(c, x, y, dir, quoi, t);
  }
  function seau(c, x, y) { forme(c, [[x - 7, y - 12], [x + 7, y - 12], [x + 5, y], [x - 5, y]], '#8a5a34'); trait(c, x - 6, y - 8, x + 6, y - 8, 1.4, '#8b949c'); forme(c, [[x - 6, y - 12], [x - 2, y - 16], [x + 4, y - 15], [x + 6, y - 12]], '#6b4630', 1.2); }
  function tas(c, x, y, w, h) { // tas de déblais
    if (w < 4) return; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * .2, y - h * 1.5, x, y - h); c.quadraticCurveTo(x + w * .25, y - h * 1.2, x + w / 2, y); c.closePath(); c.fillStyle = '#7a5232'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    const R = hasard(7); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#94683f' : '#5c3b26'; c.beginPath(); c.arc(x + (R() - .5) * w * .6, y - R() * h * .6 - 2, 1.5 + R() * 2.5, 0, 7); c.fill(); }
  }
  function charrette(c, x, y) {
    forme(c, [[x - 26, y - 26], [x + 24, y - 26], [x + 19, y - 11], [x - 21, y - 11]], '#8a5a34'); for (let i = 0; i < 5; i++) pierre(c, x - 22 + i * 9, y - 33 - (i % 2) * 4, 9, 8, i);
    trait(c, x + 22, y - 20, x + 46, y - 6, 3); c.beginPath(); c.arc(x - 4, y - 9, 9, 0, 7); c.fillStyle = '#6b3d20'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; trait(c, x - 4 - Math.cos(a) * 7, y - 9 - Math.sin(a) * 7, x - 4 + Math.cos(a) * 7, y - 9 + Math.sin(a) * 7, 1); }
  }
  function lanterne(c, x, y, t) {
    trait(c, x, y - 9, x, y, 1, '#8b949c'); forme(c, [[x - 5, y], [x + 5, y], [x + 6, y + 11], [x - 6, y + 11]], '#ffc45a', 1.3);
    const R = 34 + Math.sin(t * 9) * 2, g = c.createRadialGradient(x, y + 6, 2, x, y + 6, R); g.addColorStop(0, 'rgba(255,200,100,.55)'); g.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = g; c.fillRect(x - R, y + 6 - R, R * 2, R * 2);
  }
  // chèvre de levage : un mât, une flèche, et la charge qui monte du sol au bout de sa corde
  function grue(c, mx, piedY, hautY, chargeX, chargeY, quoi, t) {
    trait(c, mx, piedY, mx, hautY, 6); trait(c, mx - 12, piedY, mx, piedY - 34, 3); trait(c, mx + 12, piedY, mx, piedY - 34, 3); trait(c, mx + 6, hautY + 4, chargeX - 4, hautY + 4, 5); trait(c, mx, hautY + 34, mx - 34, hautY + 6, 3);
    c.beginPath(); c.arc(chargeX, hautY + 8, 4.5, 0, 7); c.fillStyle = '#8b949c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    const sw = Math.sin(t * 3.1) * 5, X = chargeX + sw;
    c.strokeStyle = '#d9c08a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(chargeX, hautY + 8); c.lineTo(X, chargeY - 16); c.moveTo(X, chargeY - 16); c.lineTo(X - 16, chargeY - 3); c.moveTo(X, chargeY - 16); c.lineTo(X + 16, chargeY - 3); c.stroke();
    if (quoi === 'poutre') trait(c, X - 30, chargeY, X + 30, chargeY, 8);
    else { trait(c, X - 20, chargeY + 9, X + 20, chargeY + 9, 4); for (let i = 0; i < 4; i++) pierre(c, X - 18 + i * 9, chargeY - 2 - (i % 2) * 6, 9, 9 + (i % 2) * 6, i); }
  }
  function etiquette(c, x, y, texte, p) { // ce qu'on est en train de faire, et l'avancement
    c.save(); c.font = '800 15px "Alegreya Sans",sans-serif'; const w = Math.max(120, c.measureText(texte).width + 22);
    c.beginPath(); const l = x - w / 2, t = y - 17, r = 8; c.moveTo(l + r, t); c.arcTo(l + w, t, l + w, t + 34, r); c.arcTo(l + w, t + 34, l, t + 34, r); c.arcTo(l, t + 34, l, t, r); c.arcTo(l, t, l + w, t, r); c.closePath(); c.fillStyle = '#fbf3dc'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte, x, t + 12);
    c.fillStyle = '#d9c7a4'; c.fillRect(l + 9, t + 23, w - 18, 6); c.fillStyle = '#c98f2e'; c.fillRect(l + 9, t + 23, (w - 18) * borne(p), 6); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(l + 9, t + 23, w - 18, 6); c.restore();
  }
  function banniere(c, b, texte, k) { // k : de 0 à 1 pendant la fête
    const s = k < .25 ? doux(k / .25) * 1.15 : 1 + .15 * Math.max(0, 1 - (k - .25) / .2), a = k > .82 ? (1 - k) / .18 : 1;
    c.save(); c.globalAlpha = borne(a); c.translate(b.x + b.w / 2, b.y + 34 - 22 * k); c.scale(s, s);
    c.font = '800 24px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(texte, 0, 0); c.fillStyle = GOLD; c.fillText(texte, 0, 0); c.restore();
  }

  /* ---------- la galerie creusée dans la roche ---------- */
  function galerie(c, a, b, avance) {
    const R = hasard(a.seed), x1 = b.x + b.w * avance; if (avance <= .01) return;
    c.beginPath(); c.moveTo(b.x, b.y + b.h - 4); c.lineTo(b.x, b.y + 8);
    for (let x = b.x + 18; x < x1 - 8; x += 18) c.lineTo(x, b.y + 4 + R() * 12);
    c.lineTo(x1 - 8, b.y + 16); c.quadraticCurveTo(x1 + 14, b.y + b.h * .45, x1, b.y + b.h - 4); c.closePath();
    const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#1c100c'); g.addColorStop(1, '#4a3022'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a6444'; c.lineWidth = 6; c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
    const Q = hasard(a.seed + 3); for (let i = 0; i < 16; i++) { const x = b.x + 8 + Q() * (b.w - 16), y = b.y + 22 + Q() * (b.h - 38); if (x > x1 - 12) continue; c.fillStyle = 'rgba(150,110,80,.45)'; c.beginPath(); c.ellipse(x, y, 4 + Q() * 7, 2 + Q() * 4, Q(), 0, 7); c.fill(); }
  }
  function etais(c, b, combien) { // boisage de mine : deux montants et un chapeau, travée par travée
    const n = Math.max(1, Math.round(b.w / 110));
    for (let i = 0; i < n; i++) {
      const k = borne(combien * n - i); if (k <= 0) break; const x0 = b.x + i * b.w / n + 10, x1 = b.x + (i + 1) * b.w / n - 10, chute = (1 - rebond(k)) * -60, bas = b.y + b.h - 8, haut = b.y + 24 + chute;
      trait(c, x0, bas, x0, haut, 7); trait(c, x1, bas, x1, haut, 7); trait(c, x0 - 6, haut, x1 + 6, haut, 8); trait(c, x0, haut + 22, x0 + 20, haut, 3.4); trait(c, x1, haut + 22, x1 - 20, haut, 3.4);
    }
  }
  function charpente(c, b, k) { // les poteaux se dressent un à un, puis les sablières et les écharpes
    const n = Math.max(1, Math.round(b.w / 80)), bas = b.y + b.h - 10, haut = b.y + 12;
    for (let i = 0; i <= n; i++) {
      const q = borne(k * 1.7 * (n + 1) - i); if (q <= 0) continue; const x = b.x + 6 + i * (b.w - 12) / n, ang = (1 - doux(q)) * -1.45 * (i === n ? -1 : 1);
      trait(c, x, bas, x + Math.sin(ang) * (bas - haut), bas - Math.cos(ang) * (bas - haut), 7);
    }
    const t = entre(k, .55, .8); if (t > 0) { const y = haut - (1 - rebond(t)) * 46; trait(c, b.x + 2, y, b.x + b.w - 2, y, 9); trait(c, b.x + 2, bas, b.x + b.w - 2, bas, 6); }
    const e = entre(k, .75, 1); for (let i = 0; i < n; i++) if (e * n > i) { const x0 = b.x + 6 + i * (b.w - 12) / n, x1 = b.x + 6 + (i + 1) * (b.w - 12) / n; trait(c, i % 2 ? x1 : x0, bas, i % 2 ? x0 : x1, haut + 6, 4); }
  }

  /* ---------- part déjà maçonnée (0 à 1), en marches successives ---------- */
  const MURS = { cave: .68, sol: .64, haut: .6 };
  const murs = a => { const p = borne(a.t / (a.dur * a.pose)), k = entre(p, MURS[a.theme], 1) * 6, i = Math.floor(k); return Math.min(1, (i + doux(borne((k - i) * 1.7))) / 6); };

  /* ---------- les trois chantiers d'une salle ---------- */
  const SCENES = {
    cave(c, a, b, p, t) {
      const h = murs(a), ligne = b.y + b.h * (1 - h), sol = b.y + b.h - 6, avance = doux(entre(p, 0, .46));
      c.save(); c.beginPath(); c.rect(b.x - 8, b.y - 8, b.w + 16, ligne - b.y + 8); c.clip();
      galerie(c, a, b, avance); etais(c, b, entre(p, .46, .68));
      c.restore();
      if (p < .46) { // le mineur attaque le front de taille, son compagnon sort les seaux
        const front = b.x + Math.max(26, b.w * avance - 22);
        lanterne(c, Math.max(b.x + 16, front - 44), b.y + 30, t);
        tas(c, b.x + 30, sol, 66 * avance, 30 * avance);
        const va = (t * .55) % 1, loin = va < .5 ? va * 2 : 2 - va * 2, X = b.x + 34 + loin * Math.max(0, front - b.x - 70);
        if (front - b.x > 76) { ouvrier(c, 'paysan', a.seed + 2, X, sol, va < .5 ? 1 : -1, 'walk', t); if (va >= .5) seau(c, X - 16, sol - 18); }
        ouvrier(c, 'nain', a.seed, front, sol, 1, 'work', t, 'pioche');
      } else if (p < .68) {
        tas(c, b.x + 30, sol, 66 * (1 - entre(p, .5, .68)), 30 * (1 - entre(p, .5, .68)));
        lanterne(c, b.x + b.w / 2, b.y + 40, t);
        ouvrier(c, 'bucheron', a.seed, b.x + b.w * .28, sol, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, 'nain', a.seed + 1, b.x + b.w * .76, sol, -1, 'work', t + .4, 'marteau');
      } else { assise(c, b.x, b.w, ligne); const y = Math.min(ligne - 2, sol); ouvrier(c, 'nain', a.seed, b.x + b.w * .22, y, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, 'paysan', a.seed + 2, b.x + b.w * .78, y, -1, 'work', t + .4, 'marteau'); }
    },
    sol(c, a, b, p, t) {
      const sol = b.y + b.h - 6, h = murs(a), ligne = b.y + b.h * (1 - h);
      if (p < .64) {
        const trace = entre(p, 0, .15);
        c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 2; c.strokeRect(b.x + 3, b.y + 8, (b.w - 6) * trace, b.h - 14); c.restore();
        for (let i = 0; i <= 2; i++) if (trace >= i / 2.2) trait(c, b.x + 4 + i * (b.w - 8) / 2, sol + 4, b.x + 4 + i * (b.w - 8) / 2, sol - 20, 4);
        trait(c, b.x + 4, sol - 16, b.x + 4 + (b.w - 8) * trace, sol - 16, 1, '#e6d2a4');
        const n = Math.round(b.w / 26), poses = entre(p, .16, .38) * n;
        for (let i = 0; i < n; i++) { const k = borne(poses - i); if (k > 0) pierre(c, b.x + 2 + i * (b.w - 4) / n, sol - 6 - (1 - rebond(k)) * 90, (b.w - 4) / n - 1.5, 11, i); }
        if (p > .38) charpente(c, b, entre(p, .38, .64));
      } else {
        c.save(); c.beginPath(); c.rect(b.x - 8, b.y - 60, b.w + 16, ligne - b.y + 60); c.clip(); charpente(c, b, 1); c.restore();
        echafaudage(c, b, ligne); assise(c, b.x, b.w, ligne);
      }
      if (p < .16) { const k = entre(p, 0, .16), X = b.x + 14 + k * (b.w - 28); ouvrier(c, 'paysan', a.seed + 2, X, sol, 1, 'walk', t); ouvrier(c, 'valet', a.seed, b.x + 18, sol, 1, 'work', t, 'marteau'); }
      else if (p < .38) { charrette(c, b.x + b.w - 30, sol + 4); const X = b.x + 2 + entre(p, .16, .38) * (b.w - 40); ouvrier(c, 'bucheron', a.seed, X + 16, sol - 8, -1, 'work', t, 'pelle'); }
      else if (p < .64) { ouvrier(c, 'bucheron', a.seed, b.x + b.w * .3, sol - 4, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, 'paysan', a.seed + 2, b.x + b.w * .72, sol - 4, -1, 'work', t + .4, 'marteau'); }
      else { const y = Math.min(ligne - 2, sol); ouvrier(c, 'bucheron', a.seed, b.x + b.w * .22, y, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, 'paysan', a.seed + 2, b.x + b.w * .76, y, -1, 'work', t + .4, 'marteau'); }
    },
    haut(c, a, b, p, t) {
      const plancher = b.y + b.h - 6, h = murs(a), ligne = b.y + b.h * (1 - h), terre = -4, mx = b.x + b.w - 14, cx = b.x + b.w * .42;
      trait(c, b.x + 5, terre, b.x + 5, plancher, 4); trait(c, b.x + b.w - 5, terre, b.x + b.w - 5, plancher, 4); for (let y = terre - 56; y > plancher; y -= 56) { trait(c, b.x + 5, y + 56, b.x + 26, y, 2); trait(c, b.x + b.w - 5, y + 56, b.x + b.w - 26, y, 2); }
      const n = 4, posees = entre(p, 0, .3) * n; // le plancher se pose par tronçons
      for (let i = 0; i < n; i++) if (posees >= i + 1 || p >= .3) trait(c, b.x + 3 + i * (b.w - 6) / n, plancher + 3, b.x + 3 + (i + 1) * (b.w - 6) / n - 3, plancher + 3, 8);
      if (p >= .3 && p < .6) charpente(c, b, entre(p, .3, .6));
      if (p >= .6) { c.save(); c.beginPath(); c.rect(b.x - 8, b.y - 60, b.w + 16, ligne - b.y + 60); c.clip(); charpente(c, b, 1); c.restore(); echafaudage(c, b, ligne); assise(c, b.x, b.w, ligne); }
      // la charge monte du sol, se balance, redescend à vide
      const tour = p < .3 ? posees % 1 : (t * .42) % 1, haut = p < .6 ? plancher - 18 : Math.min(ligne - 16, plancher - 18), y = terre - 20 + (haut - terre + 20) * doux(borne(tour * 1.25));
      grue(c, mx, plancher, b.y - 26, cx, y, p < .6 ? 'poutre' : 'pierres', t);
      ouvrier(c, 'paysan', a.seed + 2, b.x + 40, terre + 2, 1, 'work', t + .2);
      const pied = p >= .6 ? Math.min(ligne - 2, plancher) : plancher;
      ouvrier(c, 'bucheron', a.seed, b.x + b.w * .2, pied, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, 'nain', a.seed + 1, mx - 26, pied, -1, 'work', t + .4);
    }
  };

  function renovation(c, a, b, p, t) { // amélioration : peintre à l'échelle, menuisier, et un ruban doré
    const sol = b.y + b.h - 8, x = b.x + b.w * .24;
    for (const d of [-9, 9]) trait(c, x + d, sol + 4, x + d * .7, b.y + 34, 3.4); for (let y = sol - 12; y > b.y + 36; y -= 14) trait(c, x - 8, y, x + 8, y, 2);
    if (a.theme === 'cave') { lanterne(c, b.x + b.w / 2, b.y + 26, t); ouvrier(c, 'nain', a.seed, x + 4, sol - 30, -1, 'work', t, 'pioche'); ouvrier(c, 'paysan', a.seed + 2, b.x + b.w * .7, sol, 1, 'work', t + .3, 'pelle'); tas(c, b.x + b.w * .82, sol + 4, 40, 16 * p); }
    else { ouvrier(c, 'valet', a.seed, x + 2, sol - 34, -1, 'work', t, 'pinceau'); if (b.w > 100) { const X = b.x + b.w * .7; trait(c, X - 22, sol, X - 14, sol - 18, 3); trait(c, X + 22, sol, X + 14, sol - 18, 3); trait(c, X - 24, sol - 18, X + 24, sol - 18, 5); ouvrier(c, 'bucheron', a.seed + 1, X - 30, sol, 1, 'work', t + .3, 'marteau'); } }
    const y = b.y + b.h * (1 - ((p * 2) % 1)), g = c.createLinearGradient(0, y - 24, 0, y + 24); g.addColorStop(0, 'rgba(255,214,92,0)'); g.addColorStop(.5, 'rgba(255,230,140,.5)'); g.addColorStop(1, 'rgba(255,214,92,0)');
    c.fillStyle = g; c.fillRect(b.x, Math.max(b.y, y - 24), b.w, 48);
  }

  /* ---------- travaux du bourg et de la façade ---------- */
  function monument(c, a, b, p, t) {
    const sol = -4, h = a.part(p), ligne = -b.h * h;
    if (p < .14) { const k = entre(p, 0, .14); c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.strokeRect(b.x, -14, b.w * k, 10); c.restore(); charrette(c, b.x - 36, 0); ouvrier(c, 'paysan', 41, b.x + b.w * k, sol, 1, 'walk', t); ouvrier(c, 'bucheron', 42, b.x + 20, sol, 1, 'work', t, 'pelle'); return; }
    echafaudage(c, { x: b.x - 8, w: b.w + 16, y: b.y, h: b.h }, ligne, -2);
    assise(c, b.x, b.w, ligne);
    grue(c, b.x + b.w + 26, 0, Math.min(-90, ligne - 90), b.x + b.w - 6, -24 + (ligne + 14) * doux(borne(((t * .4) % 1) * 1.25)), h < .55 ? 'pierres' : 'poutre', t);
    charrette(c, b.x - 42, 0);
    const y = Math.min(sol, ligne - 2);
    ouvrier(c, 'bucheron', 42, b.x + b.w * .2, y, 1, 'work', t, 'marteau'); ouvrier(c, 'nain', 43, b.x + b.w * .72, y, -1, 'work', t + .4, 'marteau'); ouvrier(c, 'paysan', 41, b.x + b.w + 50, sol, -1, 'work', t + .2);
  }
  function embellissement(c, a, b, p, t) {
    if (a.mode === 'peint') { // une nacelle balaie la façade : derrière elle, c'est neuf
      const x = b.x + b.w * doux(p), y = b.y + b.h * (.45 + .28 * Math.sin(p * 17));
      trait(c, x, b.y - 30, x - 14, y - 46, 1, '#d9c08a'); trait(c, x, b.y - 30, x + 14, y - 46, 1, '#d9c08a'); trait(c, x - 24, b.y - 30, x + 24, b.y - 30, 4);
      ouvrier(c, 'valet', 44, x - 4, y, 1, 'work', t, 'pinceau'); trait(c, x - 22, y + 2, x + 22, y + 2, 5); trait(c, x - 20, y - 46, x - 20, y + 2, 2); trait(c, x + 20, y - 46, x + 20, y + 2, 2);
      c.strokeStyle = 'rgba(255,230,140,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, b.y); c.lineTo(x, b.y + b.h); c.stroke();
    } else {
      const ligne = -b.h * doux(entre(p, .12, 1));
      charrette(c, b.x - 36, 0); assise(c, b.x, b.w, Math.min(-6, ligne));
      ouvrier(c, 'bucheron', 45, b.x + b.w * .2, -4, 1, 'work', t, 'marteau'); ouvrier(c, 'paysan', 46, b.x + b.w * .8 + 6, -4, -1, 'work', t + .4, 'pelle');
    }
  }

  const api = {
    l: [], tremble: 0, n: 0,
    reset() { this.l = []; this.tremble = 0; },
    active() { return this.l.length > 0; },
    busy(r) { return this.l.some(a => a.r === r && a.kind === 'build' && a.t < a.dur * a.pose); },
    ajouter(a) {
      const T = TYPES[a.kind], calme = Fx.calm;
      this.l.push(Object.assign(a, { t: 0, dur: calme ? .5 : T.dur, pose: T.pose, coup: 0, fini: false, vu: false, vite: 1, etape: 0, seed: 11 + (this.n++ % 30) }));
    },
    start(r, kind) {
      if (!r || Game.demo || !ROOMS[r.type]) return;
      this.l = this.l.filter(a => a.r !== r);
      this.ajouter({ r, kind, theme: theme(r), b: boite(r) });
    },
    monument(cle, b, nom) { // un grand ouvrage du bourg : il sort de terre pendant qu'on le regarde
      if (Game.demo) return;
      this.ajouter({ kind: 'works', cle, b, nom, part: p => doux(entre(p, .14, 1)) });
    },
    partie(cle) { const a = this.l.find(o => o.cle === cle && o.kind === 'works'); return a && a.t < a.dur * a.pose ? a.part(a.t / (a.dur * a.pose)) : 1; },
    // embellissement de façade : « avant » est l'ancienne apparence, révélée peu à peu par la nouvelle
    facade(avant, b, mode, nom) { if (Game.demo) return; this.l = this.l.filter(a => a.kind !== 'ext'); this.ajouter({ kind: 'ext', avant, b, mode, nom }); },
    avant() {
      const a = this.l.find(o => o.kind === 'ext'); if (!a || a.t >= a.dur * a.pose) return null;
      const p = a.t / (a.dur * a.pose), b = a.b;
      return { apparence: a.avant, neuf(c) { if (a.mode === 'peint') c.rect(b.x - 400, b.y - 400, b.w * doux(p) + 400, b.h + 460); else { const h = b.h * doux(entre(p, .12, 1)); c.rect(b.x - 12, -h, b.w + 24, h + 40); } } };
    },
    hater(w) { // toucher un chantier l'accélère
      const a = this.l.find(o => w.x >= o.b.x && w.x <= o.b.x + o.b.w && w.y >= o.b.y && w.y <= o.b.y + o.b.h);
      if (!a || a.t >= a.dur * a.pose) return false; a.vite = 4; return true;
    },
    // la caméra glisse vers le chantier s'il est hors de l'écran (surtout sur téléphone)
    montrer(b) {
      const k = Game.goal || Game.cam, sx = (b.x + b.w / 2 - k.x) * k.z + Game.W / 2, sy = (b.y + b.h / 2 - k.y) * k.z + Game.H / 2;
      if (sx > Game.W * .2 && sx < Game.W * .8 && sy > 110 && sy < Game.H - 130) return;
      Game.goal = { z: k.z, x: b.x + b.w / 2, y: b.y + b.h / 2 };
    },
    step(dt) {
      this.tremble = Math.max(0, this.tremble - dt);
      const S = Sim.S;
      for (const a of this.l) {
        if (!a.vu) { a.vu = true; if (a.kind === 'build' || a.kind === 'up' || a.kind === 'works') this.montrer(a.b); }
        a.t += dt * a.vite; const b = a.b, p = borne(a.t / (a.dur * a.pose)), travaille = p < 1;
        const [i] = etape(a, p); if (i > a.etape) { a.etape = i; if (travaille) Sound.play('build'); }
        // coups d'outil réguliers, avec la poussière et les éclats là où l'on travaille
        const coups = Math.floor(a.t * a.vite / .48);
        if (travaille && coups > a.coup && !Fx.calm) {
          a.coup = coups; const creuse = a.kind === 'build' && a.theme === 'cave' && p < .46;
          Sound.play(a.kind === 'ext' && a.mode === 'peint' ? 'sweep' : 'hammer', creuse ? { rate: .7 } : undefined);
          let x = b.x + Math.random() * b.w, y = b.y + b.h - 8;
          if (creuse) { x = b.x + Math.max(26, b.w * doux(entre(p, 0, .46))) - 4; y = b.y + 40 + Math.random() * (b.h - 60); }
          else if (a.kind === 'build') y = b.y + b.h - b.h * murs(a);
          else if (a.kind === 'works') y = -b.h * a.part(p);
          else if (a.kind === 'ext') { if (a.mode === 'peint') x = b.x + b.w * doux(p); y = b.y + Math.random() * b.h; }
          else if (a.kind === 'down') y = b.y + b.h * p;
          const col = creuse || a.theme === 'cave' ? ['#8a6444', '#5c3b26'] : a.kind === 'ext' && a.mode === 'peint' ? ['#c2452f', '#f6e6c0'] : ['#c9a06a', '#b8ab98'];
          Fx.add(creuse ? 12 : 7, () => ({ x: x + Math.random() * 16 - 8, y, vx: (Math.random() - .5) * 130 - (creuse ? 60 : 0), vy: -40 - Math.random() * 90, g: 420, r: 1.8 + Math.random() * 2.6, life: .7, k: 'chip', vr: 6, c: col[Math.random() * 2 | 0] }));
          Fx.add(3, () => ({ x: x + Math.random() * 30 - 15, y: y + 4, vx: (Math.random() - .5) * 40, vy: -6 - Math.random() * 18, g: -6, drag: 1.4, r: 7 + Math.random() * 8, life: .8, k: 'puff', c: a.theme === 'cave' ? '#8d7258' : '#d9c7a4' }));
        }
        if (!a.fini && p >= 1 && a.kind !== 'down') { // c'est fini : l'échafaudage tombe
          a.fini = true; this.tremble = Fx.calm ? 0 : .3;
          Fx.dust(b.x, b.y + b.h - SLAB, b.w); Fx.sparkle(b.x, b.y, b.w, b.h); if (a.kind !== 'up') Fx.confetti(b.x, b.y + 30, b.w);
          Sound.play(a.kind === 'up' ? 'levelup' : 'seal'); if (a.kind === 'works') Sound.play('horn');
        }
      }
      this.l = this.l.filter(a => a.t < a.dur && (!a.r || a.kind === 'down' || S.rooms.includes(a.r)));
    },
    secousse() { return this.tremble ? Math.sin(this.tremble * 90) * this.tremble * 14 : 0; },
    // dessine une salle en la coupant à la hauteur déjà maçonnée
    salle(c, r, dessin) {
      const a = this.l.find(o => o.r === r && o.kind === 'build');
      if (!a || a.t >= a.dur * a.pose) return dessin();
      const h = murs(a); if (h <= 0) return;
      const b = boite(r); c.save(); c.beginPath(); c.rect(b.x - 3, b.y + b.h * (1 - h), b.w + 6, b.h * h + 16); c.clip(); dessin(); c.restore();
    },
    draw(c, env, t, etat, dehors) {
      for (const a of this.l) {
        if (a.r && dehors || a.kind === 'ext' && !dehors) continue;
        const b = a.b, p = borne(a.t / (a.dur * a.pose)), fin = borne((a.t - a.dur * a.pose) / (a.dur * (1 - a.pose) || 1)), sol = b.y + b.h - 8;
        if (a.kind === 'down') { // la salle s'affaisse ; en sous-sol, la terre reprend ses droits
          const k = borne(a.t / a.dur); c.save(); c.globalAlpha = 1 - k * k; c.beginPath(); c.rect(b.x, b.y + b.h * k, b.w, b.h * (1 - k)); c.clip();
          c.translate(Math.sin(a.t * 60) * 3, b.h * k * .35); ArtWorld.room(c, a.r.type, a.r.level, b.x, b.y, env, etat(a.r)); c.restore();
          if (a.theme === 'cave') { const h = b.h * doux(k); c.fillStyle = '#5c3b26'; c.fillRect(b.x, b.y + b.h - h, b.w, h); for (let x = b.x + 16; x < b.x + b.w; x += 34) tas(c, x, b.y + b.h - h + 4, 44, 14); }
          if (k < .75) { ouvrier(c, 'bucheron', a.seed, b.x + b.w * .25, sol, 1, 'work', t, 'marteau'); if (b.w > 100) ouvrier(c, a.theme === 'cave' ? 'nain' : 'paysan', a.seed + 2, b.x + b.w * .75, sol, -1, 'work', t + .4, a.theme === 'cave' ? 'pelle' : 'pioche'); }
          continue;
        }
        if (p < 1) {
          if (a.kind === 'build') SCENES[a.theme](c, a, b, p, t);
          else if (a.kind === 'up') renovation(c, a, b, p, t);
          else if (a.kind === 'works') monument(c, a, b, p, t);
          else embellissement(c, a, b, p, t);
          etiquette(c, b.x + b.w / 2, b.y - (a.theme === 'haut' ? 52 : a.kind === 'ext' ? 46 : a.kind === 'works' ? 40 : 6), etape(a, p)[1], p);
          continue;
        }
        if (fin < .4) { // l'échafaudage s'effondre et un éclat de lumière passe
          const k = fin / .4; if (a.kind === 'build') { c.save(); c.beginPath(); c.rect(b.x - 10, b.y - 30, b.w + 20, b.h + 34); c.clip(); c.globalAlpha = 1 - k; c.translate(0, k * k * b.h); echafaudage(c, b, b.y + 8); c.restore(); }
          if (a.kind !== 'ext') { c.fillStyle = `rgba(255,240,190,${.5 * (1 - k)})`; c.fillRect(b.x, b.y, b.w, b.h); }
          c.strokeStyle = `rgba(255,214,92,${1 - k})`; c.lineWidth = 4 + 6 * k; c.strokeRect(b.x - k * 14, b.y - k * 14, b.w + k * 28, b.h + k * 28);
        }
        if (fin < .6) { c.save(); c.globalAlpha = borne((.6 - fin) / .2); const y = a.kind === 'works' || a.kind === 'ext' ? -4 : sol; ouvrier(c, 'bucheron', a.seed, b.x + b.w * (a.kind === 'ext' ? .3 : .22), y, 1, 'cheer', t); if (b.w > 100) ouvrier(c, 'paysan', a.seed + 2, b.x + b.w * .76, y, -1, 'cheer', t + .37); c.restore(); }
        banniere(c, b, a.nom ? `${a.nom} !` : a.kind === 'up' ? `${ROOMS[a.r.type].name} : niveau ${a.r.level} !` : `${ROOMS[a.r.type].name} !`, fin);
      }
    }
  };
  return api;
})();
