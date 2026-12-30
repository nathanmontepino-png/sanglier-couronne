// Sons du jeu : uniquement des enregistrements réels (js/sons.js, js/musique.js, audio/). Rien n'est fabriqué par le navigateur :
// un fichier absent ou pas encore chargé donne du silence, jamais un bip de remplacement. Aucune exception si l'audio manque.
// 1. bruitages  2. musique  3. ambiances  4. le monde
const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const safe = fn => (...a) => { try { return fn(...a); } catch (e) { /* le jeu continue sans son */ } };
  const quiet = p => { if (p && p.catch) p.catch(() => {}); };
  const clamp01 = v => Math.max(0, Math.min(1, +v || 0));
  const SMP = typeof SONS !== 'undefined' && OAC && window.fetch ? SONS : null;
  const MUS = typeof MUSIQUE !== 'undefined' && window.Audio && window.URL && URL.createObjectURL && window.fetch ? MUSIQUE : null;

  // ---------- 1. Bruitages ----------
  // nom : [niveau, écart minimal en secondes, extraits joués [clé de SONS, retard, vitesse, volume] (à défaut, le nom lui-même)]
  const SFX = {
    click: [.03, .04, [['dicehold']]], page: [.045, .1], parchment: [.05, .2], quill: [.032, .12], seal: [.075, .3],
    coin: [.034, .11], coinbag: [.055, .15], pour: [.06, .25], serve: [.085, .1], hammer: [.105, .09], build: [.1, .2],
    error: [.06, .12, [['_pose', 0, .85], ['_pose', .14, .75]]], door: [.1, .3], footstep: [.036, .07], sweep: [.042, .15],
    dice: [.06, .15], diceroll: [.07, .25], dicehold: [.05, .06], chain: [.075, .4], unlock: [.075, .4],
    quest: [.07, .5, [['parchment'], ['seal', .5]]], relic: [.085, .6], friend: [.07, .5], upgrade: [.08, .3], levelup: [.085, .4],
    discover: [.085, .5], brew: [.07, .3], cook: [.05, .3], cat: [.055, .4], bell: [.085, .4], dayend: [.09, 1],
    event: [.06, .4, [['_clochette']]], horn: [.08, .6], win: [.1, .8], chapter: [.09, 1], brawl: [.11, .25], crowdcheer: [.1, .4],
    sante: [.06, 4],
    _banc: [.02, .5, [['_deplace']]], _pose: [.035, .2], _tchin: [.028, .1], _rire: [.05, .5],
    _oiseau: [.03, .8], _coucou: [.028, 25], _poule: [.032, 3], _grenouille: [.03, 2], _chouette: [.035, 5], _tonnerre: [.11, 6],
    _bouillon: [.045, .7], _grill: [.032, .7], _braise: [.045, .8], _goutte: [.04, .9], _cheval: [.06, 2], _eau: [.045, .8],
    _clochette: [.03, 3], _ronfle: [.04, 3], _coq: [.05, 8], _chien: [.045, 6], _corbeau: [.033, 6], _mouton: [.037, 8], _vache: [.045, 12],
    _moulin: [.03, 7], _beffroi: [.06, 20], _charrette: [.05, 12], _forge: [.04, 20],
    _deplace: [.06, .6], _transforme: [.06, .8], _crieur: [.07, 25], _heure: [.045, 1], _volee: [.035, 25], _sabots: [.045, 9]
  };
  const DEHORS = new Set(['_oiseau', '_coucou', '_poule', '_grenouille', '_chouette', '_tonnerre', '_coq', '_chien', '_corbeau', '_mouton', '_vache', '_moulin', '_beffroi', '_charrette', '_forge', '_crieur', '_heure', '_volee', '_sabots']);
  // la musique s'efface un instant derrière eux
  const FANFARE = new Set(['chapter', 'win', 'dayend', 'levelup', 'discover', 'relic', 'quest', 'horn', 'upgrade', 'unlock', 'friend']);
  // enregistrements les plus brillants : on adoucit les aigus [fréquence, part conservée]
  const DOUX = { coin: [4200, .5], coinbag: [4500, .42], page: [4000, .5], parchment: [4000, .55], quill: [4500, .65], _forge: [3500, .45], _grill: [4000, .55], _eau: [4500, .65], _braise: [4500, .65], _oiseau: [6000, .65] };

  let G = null, sfxOn = true, musicOn = true, mood = 'jour', timer = null, voices = 0, dec = null;
  const vol = { music: 1, sfx: 1 }, fichiers = {}, clips = {}, last = {}, turn = {};

  function decode(file) {
    if (!fichiers[file]) {
      if (!dec) dec = new OAC(1, 1, 32000);
      fichiers[file] = fetch('audio/sons/' + file + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((ok, ko) => quiet(dec.decodeAudioData(a, ok, ko))));
    }
    return fichiers[file];
  }
  // niveau d'une variante : sa fenêtre de 80 ms la plus forte et sa crête
  function mesure(d, sr, at, dur) {
    const a = Math.floor(at * sr), b = Math.min(d.length, Math.ceil((at + dur) * sr)), w = Math.max(1, Math.floor(.08 * sr)); let best = 0, peak = 0;
    for (let i = a; i < b; i += w) { let e = 0; const m = Math.min(b, i + w); for (let j = i; j < m; j++) { const v = Math.abs(d[j]); e += v * v; if (v > peak) peak = v; } best = Math.max(best, e / w); }
    return { rms: Math.sqrt(best) || 1, peak: peak || 1 };
  }
  function load(k) {
    const m = SMP.sfx[k];
    return decode(m.f).then(b => { const d = b.getChannelData(0); clips[k] = m.v.map(([at, dur]) => Object.assign({ b, at, dur }, mesure(d, b.sampleRate, at, dur))); });
  }
  let charge = false;
  function loadAll() { // trois à la fois, les gestes du joueur d'abord
    if (charge || !SMP) return; charge = true;
    const q = Object.keys(SMP.sfx).sort((a, b) => (a[0] === '_') - (b[0] === '_'));
    const suite = () => { const k = q.shift(); if (k) load(k).then(suite, suite); };
    for (let i = 0; i < 3; i++) suite();
  }

  function shot(name, key, niveau, at, delay, speed, part) {
    const L = clips[key]; if (!L || !L.length) return false;
    const c = G.c, old = turn[key] || (turn[key] = []); let i = Math.floor(Math.random() * L.length); while (old.includes(i)) i = (i + 1) % L.length;
    old.push(i); while (old.length > Math.min(3, L.length - 1)) old.shift();
    const v = L[i], tuned = L.length === 1, b = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .002 + delay;
    b.buffer = v.b; b.playbackRate.value = (tuned ? 1 : .96 + Math.random() * .08) * speed * (at && at.rate || 1);
    g.gain.value = Math.min(niveau * 1.6 / v.rms, .6 / v.peak) * part * (tuned ? 1 : .85 + Math.random() * .25) * (at && at.gain !== undefined ? clamp01(at.gain) : 1);
    const chain = [b, g], d = DOUX[key];
    if (d) { const f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = d[0]; f.gain.value = 20 * Math.log10(d[1]); chain.push(f); }
    const pan = at && isFinite(at.pan) ? Math.max(-.85, Math.min(.85, at.pan)) : null;
    if ((!tuned || pan !== null) && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan !== null ? pan : (Math.random() - .5) * .5; chain.push(p); }
    for (let k = 1; k < chain.length; k++) chain[k - 1].connect(chain[k]);
    const end = chain[chain.length - 1];
    // sans position : les bruits du dehors passent derrière les volets, ceux de la salle dans le brouhaha
    const bus = name[0] === '_' && !at ? (DEHORS.has(name) ? outBus : crowdBus) : null;
    end.connect(bus ? bus.gain : G.sfx);
    voices++; b.onended = () => { voices--; end.disconnect(); }; b.start(t, v.at, v.dur + .03);
    return true;
  }
  function play(name, at) {
    if (!G || !sfxOn || document.hidden || G.c.state === 'closed') return;
    const s = SFX[name]; if (!s) return;
    const t = G.c.currentTime, dt = t - (last[name] === undefined ? -9 : last[name]); if (dt < s[1] || voices > 16) return;
    let joue = false;
    for (const [key, delay = 0, speed = 1, part = 1] of s[2] || [[name]]) joue = shot(name, key, s[0], at, delay, speed, part * (dt < .6 ? .62 : 1)) || joue;
    if (!joue) return; last[name] = t;
    if (FANFARE.has(name)) { const d = G.duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(.35, t, .08); d.setTargetAtTime(1, t + (name === 'win' || name === 'dayend' ? 6 : 2.5), .6); }
  }

  // ---------- 2. Musique : enregistrements lus en flux par <audio> depuis un blob, deux lecteurs au plus pour les fondus ----------
  const GAPS = { titre: [2, 3.5], jour: [3, 6], soir: [3, 5], fete: [1.2, 2.2], nuit: [4, 7], banquet: [1.5, 2.5], des: [.8, 1.6] };
  const urgentes = ['titre', 'fete', 'banquet', 'des'];
  const lost = {}, decks = [], turns = {};
  let deck = null, ready = null, loading = '', idle = 0, lastId = '';
  function records(m = mood) { if (!MUS) return []; const sea = sceneNow().season; return Object.keys(MUS).filter(id => !lost[id] && MUS[id].moods.includes(m) && (!MUS[id].seasons || MUS[id].seasons.includes(sea))); }
  function lose(id) { lost[id] = 1; if (location.protocol === 'file:') for (const k in MUS) lost[k] = 1; }
  function drop() { if (ready) { URL.revokeObjectURL(ready.url); ready = null; } }
  function prepareRec() {
    if (ready || loading) return; const L = records(); if (!L.length) return;
    if (turns[mood] === undefined) turns[mood] = mood === 'titre' ? 0 : Math.floor(Math.random() * L.length);
    let id = L[turns[mood]++ % L.length]; if ((id === lastId || (deck && id === deck.id)) && L.length > 1) id = L[turns[mood]++ % L.length];
    loading = id; fetch(MUS[id].src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => { loading = ''; ready = { id, url: URL.createObjectURL(b) }; }).catch(() => { loading = ''; lose(id); });
  }
  function startRec(now) {
    let d = decks.find(x => !x.id);
    if (!d) { if (decks.length > 1) return; const el = new Audio(), g = G.c.createGain(); G.c.createMediaElementSource(el).connect(g); g.connect(G.music); decks.push(d = { el, g, seq: 0 }); }
    const { id, url } = ready, v = MUS[id].gain === undefined ? 1 : MUS[id].gain, p = d.g.gain; ready = null; lastId = id;
    Object.assign(d, { id, url, t0: now, stopAt: 0, leaving: false }); d.seq++; deck = d;
    p.cancelScheduledValues(now); p.setValueAtTime(0, now); p.linearRampToValueAtTime(v, now + 1.2);
    d.el.onended = () => endRec(d, true); d.el.onerror = () => { lose(id); endRec(d); }; d.el.src = url;
    const playing = d.el.play(), seq = d.seq; if (playing && playing.catch) playing.catch(() => { if (d.seq === seq) { endRec(d); idle = G.c.currentTime + 2; } }); // lecture refusée : on réessaie plus tard
  }
  function endRec(d, natural) {
    if (!d.id) return; d.id = ''; d.el.onended = d.el.onerror = null; d.el.pause(); d.el.removeAttribute('src'); d.el.load(); URL.revokeObjectURL(d.url);
    if (deck === d) { deck = null; const [a, b] = GAPS[mood]; idle = G.c.currentTime + (natural ? a + Math.random() * (b - a) : .3); }
  }
  function leaveRec(d, sec) { // fondu de sortie ; l'autre lecteur peut déjà entrer
    if (d.leaving || !d.id) return; d.leaving = true; const t = G.c.currentTime, p = d.g.gain, seq = d.seq; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + sec);
    if (deck === d) { deck = null; idle = t + sec * .6; } setTimeout(safe(() => { if (d.seq === seq) endRec(d); }), sec * 1000 + 80);
  }
  function tick() {
    if (!G || !musicOn || document.hidden || G.c.state !== 'running') return; const now = G.c.currentTime;
    if (!deck) { if (ready && !records().includes(ready.id)) drop(); prepareRec(); if (ready && now >= idle) startRec(now); return; }
    if (deck.stopAt && now >= deck.stopAt) { leaveRec(deck, 4); return; }
    const len = deck.el.duration > 0 && isFinite(deck.el.duration) ? deck.el.duration : MUS[deck.id].dur; if (len - deck.el.currentTime < 25) prepareRec();
  }
  function setMood(m) {
    if (!GAPS[m] || m === mood) return; const old = mood; mood = m;
    const rec = records();
    if (ready && !rec.includes(ready.id)) drop();
    if (deck) { // le morceau convient encore : il continue ; sinon il sort, vite pour les grands changements
      if (rec.includes(deck.id)) deck.stopAt = 0; else if (urgentes.includes(old) || urgentes.includes(m)) leaveRec(deck, 2); else deck.stopAt = Math.max(G.c.currentTime + 6, deck.t0 + 30);
    }
  }
  function startMusic() { if (!G || !musicOn || timer) return; timer = setInterval(safe(tick), 150); safe(tick)(); }
  function setMusic(on) {
    musicOn = !!on; volumes(.12); if (musicOn) { startMusic(); return; }
    clearInterval(timer); timer = null; for (const d of decks) leaveRec(d, .7);
  }

  // ---------- 3. Ambiances : nappes enregistrées, bouclées ----------
  function graph(c) { // musique et bruitages → limiteur → sortie
    const G = { c }, gain = v => { const g = c.createGain(); g.gain.value = v; return g; };
    G.music = gain(0); G.duck = gain(1); G.sfx = gain(0);
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = .003; lim.release.value = .22;
    G.music.connect(G.duck); G.duck.connect(lim); G.sfx.connect(lim); lim.connect(c.destination); return G;
  }
  function volumes(tc = .06) {
    if (!G) return; const t = G.c.currentTime;
    G.music.gain.setTargetAtTime(musicOn ? .8 * vol.music * vol.music : 0, t, tc); G.sfx.gain.setTargetAtTime(sfxOn ? .6 * vol.sfx * vol.sfx : 0, t, tc);
  }
  function bus(level, cut) { // sous-groupe d'ambiance, voilé
    const c = G.c, b = { gain: c.createGain() }, f = c.createBiquadFilter(); b.gain.gain.value = level; f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = cut; b.gain.connect(f); f.connect(G.sfx); return b;
  }
  function loopIn(dest, name, pan, width, done) {
    const m = SMP && SMP.loops[name]; if (!m) return;
    decode(m.f).then(buf => {
      const c = G.c, g = c.createGain(); g.gain.value = 0; g.connect(dest.gain);
      const add = (p, off) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = m.a; s.loopEnd = m.a + m.d; if (c.createStereoPanner) { const o = c.createStereoPanner(); o.pan.value = Math.max(-1, Math.min(1, p)); s.connect(o); o.connect(g); } else s.connect(g); s.start(0, m.a + off * m.d); };
      add(pan - width, 0); if (width) add(pan + width, .47); done(g.gain); // deux lectures décalées : une nappe large sans mémoire de plus
    }).catch(() => {});
  }
  let crowdLevel = 0, crowdBus = null, crowdTimer = null;
  function crowd(v) {
    v = clamp01(v); if (v === crowdLevel || (Math.abs(v - crowdLevel) < .03 && v > 0)) return; crowdLevel = v; applyCrowd();
  }
  function applyCrowd() {
    if (!G) return; const c = G.c;
    if (!crowdBus) {
      if (!crowdLevel) return; crowdBus = bus(0, 5200);
      const at = v => p => p.setTargetAtTime(v, c.currentTime, .8);
      loopIn(crowdBus, 'foule1', -.55, 0, at(.6)); loopIn(crowdBus, 'foule2', .55, 0, at(.6)); loopIn(crowdBus, 'feu', .15, 0, at(.38));
    }
    crowdBus.gain.gain.setTargetAtTime(crowdLevel ? (.07 + .36 * crowdLevel) * (facade() ? .16 : 1) : 0, c.currentTime, facade() ? .25 : .7); // dehors, la salle s'entend à travers les murs
    if (crowdLevel && !crowdTimer) crowdTimer = setInterval(safe(() => { const r = Math.random(), k = crowdLevel; if (r < .04 * (.4 + k)) play('_rire'); else if (r < .1 * (.4 + k)) play('_banc'); else if (r > 1 - .16 * k) play('_tchin'); else if (r > 1 - .34 * k) play('_pose'); }), 700);
    else if (!crowdLevel && crowdTimer) { clearInterval(crowdTimer); crowdTimer = null; }
  }

  // Dehors, à travers les volets : oiseaux, grillons, chouette, pluie, vent, orage
  let scene = null, outBus = null; const beds = {};
  function setScene(s) { if (s) scene = { hour: +s.hour || 0, season: s.season | 0, weather: s.weather || 'clair' }; }
  function sceneNow() { // sans setScene, on lit l'état du jeu s'il existe, sinon l'ambiance musicale
    if (scene) return scene; const S = typeof Sim !== 'undefined' && Sim && Sim.S; if (S && S.min !== undefined) return { hour: S.min / 60, season: S.season | 0, weather: S.weather || 'clair' };
    return { hour: mood === 'nuit' ? 23 : mood === 'jour' ? 11 : 19, season: 0, weather: 'clair' };
  }
  function outdoors() {
    if (!G || !sfxOn || document.hidden || G.c.state !== 'running') return; const { hour, season, weather: w } = sceneNow(), h = (hour % 24 + 24) % 24, night = h >= 21 || h < 5, calm = w === 'clair' || w === 'brume', t = G.c.currentTime;
    if (!outBus) outBus = bus(0, 6500);
    const ext = facade();
    outBus.gain.gain.setTargetAtTime(ext ? .8 : mood === 'titre' ? .3 : .42 - .24 * crowdLevel, t, ext ? .5 : 1.5);
    const clear = calm && !night, want = { feuilles: clear ? [.34, .28, .44, .1][season] : night && calm ? .12 : w === 'pluie' ? .14 : 0, riviere: w === 'orage' ? .1 : [.3, .26, .3, .12][season], pluie: w === 'pluie' ? .5 : w === 'orage' ? .8 : 0, vent: w === 'orage' ? .6 : w === 'neige' ? .45 : season === 3 ? .25 : 0, grillons: night && calm && season < 3 ? [.1, .2, .12][season] : 0, campagne: clear && h >= 6 && h < 20 ? [.34, .3, .18, 0][season] : 0, marche: calm && h >= 7 && h < 20 && mood !== 'titre' ? (ext ? .75 : h >= 8 && h < 13 ? .12 : 0) : 0 };
    for (const k in want) { const b = beds[k]; if (b) { if (b.p && b.v !== want[k]) { b.v = want[k]; b.p.setTargetAtTime(b.v, t, 1.8); } } else if (want[k]) { const n = beds[k] = { p: null, v: 0 }; loopIn(outBus, k, k === 'vent' ? -.3 : k === 'riviere' ? -.6 : k === 'marche' ? 0 : .35, k === 'feuilles' || k === 'pluie' || k === 'campagne' || k === 'marche' ? .75 : 0, p => { n.p = p; n.v = want[k]; p.setTargetAtTime(n.v, G.c.currentTime, 1.8); }); } }
    const q = Math.random(), day = h >= 8 && h < 19 && calm;
    if (day) { const z = Math.random(); if (z < (ext ? .09 : .012)) play('_sabots'); else if (ext && z < .13) play('_forge'); }
    const works_ = (typeof Sim !== 'undefined' && Sim.S && Sim.S.works) || [];
    if (works_.includes('beffroi') && day && h % 3 < .2 && q < .4) play('_beffroi'); else if (works_.includes('moulin') && q > .97) play('_moulin'); else if (day && h < 9.2 && q < .12) play('_coq'); else if (day && q < .008) play('_charrette'); else if (day && q < .016) play('_chien'); else if (day && h >= 8 && q > .2 && q < .212) play('_forge'); else if (day && season < 2 && q > .024 && q < .036) play('_vache'); else if (day && season < 2 && q < .024) play('_mouton'); else if (day && season >= 2 && q < .036) play('_corbeau'); else if (day && q > .06 && q < .11) play('_poule'); else if (day && season === 0 && q > .11 && q < .125) play('_coucou'); else if (night && calm && season < 2 && q > .5 && q < .57) play('_grenouille');
    const r = Math.random(); if (w === 'orage') { if (r < .05) play('_tonnerre'); } else if (night) { if (calm && r < .035) play('_chouette'); } else if (h >= 5.5 && h < 20 && calm && r < [.3, .22, .12, .04][season] * (h < 9 ? 1.5 : 1)) play('_oiseau');
  }

  // Les salles que l'on regarde de près se font entendre, à gauche ou à droite selon leur place à l'écran
  const ROOM_SND = { brasserie: ['_bouillon', .55], cuisine: ['_grill', .45], four: ['_braise', .45], cave: ['_goutte', .45], ecurie: ['_cheval', .22], bains: ['_eau', .45], chapelle: ['_clochette', .16], chambre: ['_ronfle', .3], bureau: ['quill', .2], comptoir: ['_tchin', .3], salle: ['_pose', .22] };
  function listen(list) {
    if (!G || !sfxOn || facade()) return; const h = sceneNow().hour;
    for (const r of list) { const s = ROOM_SND[r.t]; if (!s || (r.t === 'chambre' && h < 21 && h >= 9)) continue; if (Math.random() < s[1] * r.k) { play(s[0], { pan: r.pan, gain: .35 + .65 * r.k }); return; } }
  }

  // ---------- 4. Le monde : on observe l'état du jeu et les fenêtres, sans rien y écrire ----------
  const facade = () => typeof Exterieur !== 'undefined' && !!(Exterieur && Exterieur.actif);
  const HEURES = { 360: 3, 540: 2, 720: 'volee', 900: 2, 1080: 'volee', 1260: 3 }; // angélus, offices, couvre-feu
  let seen = null, dehors = false, fenetre = false, criJour = -1;
  const piece = r => r.type + '|' + r.f + '|' + r.c;
  function sonne(n) { if (n === 'volee') play('_volee'); else for (let i = 0; i < n; i++) setTimeout(safe(() => play('_heure', { gain: 1, rate: 1 })), i * 1700); }
  function works(S) { // pièce déplacée ou changée en autre chose (même identifiant, ou démolie et rebâtie d'un seul geste)
    const now = new Map(S.rooms.map(r => [r.id, piece(r)])), was = seen.rooms; seen.rooms = now; let move = false, change = false;
    const partis = [...was].filter(([id]) => !now.has(id)).map(e => e[1].split('|')), neufs = [];
    for (const [id, v] of now) { const o = was.get(id); if (o === undefined) neufs.push(v.split('|')); else if (o !== v) { if (o.split('|')[0] !== v.split('|')[0]) change = true; else move = true; } }
    for (const a of neufs) for (const b of partis) { if (a[1] === b[1] && a[2] === b[2] && a[0] !== b[0]) change = true; else if (a[0] === b[0] && (a[1] !== b[1] || a[2] !== b[2])) move = true; }
    if (change) play('_transforme', { gain: 1 }); else if (move) play('_deplace', { gain: 1 });
  }
  function world() {
    if (!G || !sfxOn || document.hidden || G.c.state !== 'running') return;
    const ext = facade(); if (ext !== dehors) { dehors = ext; play('door', { gain: .8 }); applyCrowd(); outdoors(); if (ext) setTimeout(safe(() => play('_sabots')), 2500); }
    const S = typeof Sim !== 'undefined' && Sim && Sim.S; if (!S || !S.rooms || mood === 'titre') { seen = null; return; }
    if (!seen || seen.S !== S) { seen = { S, rooms: new Map(S.rooms.map(r => [r.id, piece(r)])), min: S.min, day: S.day }; return; }
    works(S);
    const a = seen.min, b = S.min, day = seen.day; seen.min = b; seen.day = S.day; if (day !== S.day || b <= a || b - a > 45) return;
    for (const h in HEURES) if (a < +h && b >= +h) sonne(HEURES[h]);
    if (a < 500 && b >= 500 && criJour !== S.day && (S.fete || Math.random() < .5)) { criJour = S.day; play('_crieur', { gain: ext ? 1 : .6, pan: -.6 }); }
  }
  function parchment() { // toute fenêtre qui s'ouvre se déroule comme un parchemin (la table de dés a ses propres bruits)
    const m = document.getElementById('modal'); if (!m || !window.MutationObserver) return;
    new MutationObserver(safe(() => { const open = !m.hidden; if (open && !fenetre && !(typeof Dice !== 'undefined' && Dice.g)) play('parchment'); fenetre = open; })).observe(m, { attributes: true, attributeFilter: ['hidden'] }); fenetre = !m.hidden;
  }

  function unlock() {
    if (!AC) return; safe(loadAll)();
    if (!G) {
      G = graph(new AC()); volumes(.02); document.addEventListener('visibilitychange', safe(onVisibility)); applyCrowd(); setInterval(safe(outdoors), 1500); setInterval(safe(world), 350); parchment(); startMusic();
    }
    onVisibility();
  }
  function onVisibility() { if (!G) return; const c = G.c; for (const d of decks) if (d.id) { if (document.hidden) d.el.pause(); else quiet(d.el.play()); } if (document.hidden) { if (c.state === 'running') quiet(c.suspend()); } else if (c.state !== 'running' && c.state !== 'closed') quiet(c.resume()); }
  if (AC) { // préparation dès le chargement : bruitages décodés et premier morceau, sans attendre un geste
    const go = () => setTimeout(safe(() => { loadAll(); if (musicOn) prepareRec(); }), 700); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }

  return { // API
    unlock: safe(unlock), play: safe((n, at) => { if (String(n)[0] !== '_') play(n, at); }), listen: safe(listen), setMood: safe(setMood), setMusic: safe(setMusic), crowd: safe(crowd), setScene: safe(setScene),
    setSfx: safe(on => { sfxOn = !!on; volumes(); }),
    setVolume: safe((k, v) => { if (k in vol) { vol[k] = clamp01(v); volumes(); } }),
    etat: safe(() => ({ ctx: G && G.c.state, mood, piste: deck && deck.id, temps: deck && +deck.el.currentTime.toFixed(2), pret: ready && ready.id, perdus: Object.keys(lost), sons: Object.keys(clips).length })) // pour les essais
  };
})();
