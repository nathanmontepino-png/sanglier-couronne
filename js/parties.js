// Trois emplacements de partie, et un code pour en emporter une sur un autre appareil.
// Le premier emplacement garde l'ancienne clé : les parties commencées avant s'y retrouvent.
const Parties = {
  N: 3, n: 1, next: 1, del: 0,
  key(n = this.n) { return Game.KEY + (n > 1 ? '-e' + n : ''); },
  valid(o) { return !!(o && Array.isArray(o.rooms) && Array.isArray(o.staff) && o.stats); },
  read(n = this.n) { try { const o = JSON.parse(localStorage.getItem(this.key(n))); return this.valid(o) ? o : null; } catch (e) { return null; } },
  write(n, o) { try { localStorage.setItem(this.key(n), JSON.stringify(o)); return true; } catch (e) { return false; } },
  all() { return Array.from({ length: this.N }, (x, i) => i + 1); },
  free() { return this.all().find(n => !this.read(n)) || 0; },
  use(n) { this.n = n; try { localStorage.setItem(Game.KEY + '-actif', n); } catch (e) {} },
  // La partie proposée par « Continuer » : la dernière jouée, sinon la première qui existe
  init() {
    let n = 1; try { n = +localStorage.getItem(Game.KEY + '-actif') || 1; } catch (e) {}
    this.n = this.all().includes(n) && this.read(n) ? n : this.all().find(i => this.read(i)) || 1;
  },

  /* ---------- le code ---------- */
  async pack(t) {
    if (typeof CompressionStream === 'undefined') return t;
    const u = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return 'SC1:' + btoa(s);
  },
  // Accepte aussi les anciennes copies (le texte de la partie tel quel)
  async unpack(t) {
    t = t.trim(); if (t[0] === '{') return JSON.parse(t);
    const i = t.indexOf('SC1:'); if (i < 0) throw new Error('pas un code');
    const u = Uint8Array.from(atob(t.slice(i + 4).replace(/\s+/g, '')), c => c.charCodeAt(0));
    return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  },

  /* ---------- fenêtres ---------- */
  card(n) {
    const o = this.read(n), ici = UI.playing && n === this.n;
    if (!o) return `<div class="card partie off"><b class="num">${n}</b><div><span class="t">Emplacement libre</span></div><div class="w row"><button class="btn" data-a="pnew:${n}">Nouvelle partie</button><button class="btn alt" data-a="pload:${n}">Charger un code</button></div></div>`;
    const niveau = LEVELS[o.diff] ? ', difficulté ' + LEVELS[o.diff].name : '';
    return `<div class="card partie${ici ? ' new' : ''}"><b class="num">${n}</b><div><span class="t">Jour ${Number(o.day) || 1}${ici ? ' · en cours' : ''}</span><span class="d">Chapitre ${(Number(o.chapter) || 0) + 1}${niveau} · ${nb(Math.round(Number(o.coins) || 0))} deniers · ${nb(Math.floor(Number(o.renown) || 0))} de renommée</span></div><div class="w row"><button class="btn" data-a="pplay:${n}">${ici ? 'Reprendre' : 'Jouer'}</button><button class="btn alt" data-a="pcode:${n}">Voir le code</button>${ici ? '' : `<button class="btn ${this.del === n ? 'red' : 'alt'}" data-a="pdel:${n}">${this.del === n ? 'Confirmer : effacer' : 'Effacer'}</button>`}</div></div>`;
  },
  show(msg) {
    Game.save(); UI.cur = null;
    UI.modal(UI.sheet('Mes parties', `${msg ? `<p><b>${msg}</b></p>` : ''}${this.all().map(n => this.card(n)).join('')}<p class="note">Chaque partie s’enregistre seule dans ce navigateur. Son code permet de la garder à l’abri ou de la reprendre sur un autre appareil.</p><button class="btn alt" data-a="pback">Retour</button>`, null, 'book'));
  },
  back() { this.del = 0; if (UI.playing) return UI.gameMenu(); const s = this.read(); UI.title(s && s.day); },
  play(n) {
    const o = this.read(n); if (!o) return this.show();
    if (UI.playing && n === this.n) { UI.closeModal(); return UI.next(); }
    Game.save(); this.use(n); Game.start(o);
  },
  async code(n) {
    const o = UI.playing && n === this.n ? Sim.S : this.read(n); if (!o) return this.show();
    const t = await this.pack(JSON.stringify(o));
    UI.modal(UI.sheet(`Code de la partie ${n}`, `<p>Gardez ce texte : dans « Mes parties », « Charger un code » redonne cette taverne.</p><textarea id="sv" readonly>${esc(t)}</textarea><p class="note" id="pmsg" role="status"></p><div class="row"><button class="btn" data-a="pcopy">Copier le code</button><button class="btn alt" data-a="parties">Retour</button></div>`, null, 'scroll'));
  },
  copy() {
    const a = $('sv'), dit = t => { const m = $('pmsg'); if (m) m.textContent = t; }, oui = () => dit('Code copié.');
    const sinon = () => { a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ok ? oui() : dit('Copie refusée par le navigateur : le texte est sélectionné, copiez-le à la main.'); };
    a.select(); if (navigator.clipboard) navigator.clipboard.writeText(a.value).then(oui, sinon); else sinon();
  },
  ask(n) { UI.modal(UI.sheet('Charger un code', `<p>Collez ici le code : il remplira l’emplacement ${n}.</p><textarea id="sv" aria-label="Code de sauvegarde"></textarea><p class="note" id="pmsg" role="status"></p><div class="row"><button class="btn" data-a="pimport:${n}">Charger</button><button class="btn alt" data-a="parties">Retour</button></div>`, null, 'scroll')); },
  async load(n) {
    const dit = t => { const m = $('pmsg'); if (m) m.textContent = t; };
    let o; try { o = await this.unpack($('sv').value); if (!this.valid(o)) throw 0; } catch (e) { Sound.play('error'); return dit('Ce texte n’est pas un code de partie complet.'); }
    if (this.read(n)) return this.show('Cet emplacement est déjà pris.');
    if (!this.write(n, o)) return dit('Ce navigateur refuse d’enregistrer la partie.');
    this.play(n); UI.toast('Partie chargée');
  },
  erase(n) {
    if (this.del !== n) { this.del = n; return this.show(); }
    this.del = 0; try { localStorage.removeItem(this.key(n)); } catch (e) {}
    if (!UI.playing) this.init(); this.show();
  },
  // Nouvelle partie dans un emplacement donné, sans toucher aux autres
  fresh(n) { this.next = n; UI.sure = 0; UI.cur = null; UI.newGame(); }
};

Object.assign(ACT, {
  parties: () => { Parties.del = 0; Parties.show(); }, pback: () => Parties.back(),
  pplay: n => Parties.play(+n), pcode: n => { Parties.code(+n); }, pcopy: () => Parties.copy(),
  pload: n => Parties.ask(+n), pimport: n => { Parties.load(+n); }, pdel: n => Parties.erase(+n), pnew: n => Parties.fresh(+n),
  // Après une saisie, la nouvelle partie reprend l'emplacement perdu ; sinon elle prend le premier libre
  new: () => {
    const n = UI.playing && Sim.S.over ? Parties.n : Parties.free();
    if (n) return Parties.fresh(n);
    Parties.show('Les trois emplacements sont pris. Effacez-en un pour commencer une autre partie.');
  },
  begin: () => { Game.save(); Parties.use(Parties.next); Game.start(null, { level: UI.level, tuto: !!UI.lecon }); }
});
