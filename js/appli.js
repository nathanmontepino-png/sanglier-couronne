// Jeu installé sur le téléphone (sans la barre du navigateur) et plein écran.
// Dans une page qui affiche le jeu à l'intérieur d'un cadre, l'installation est impossible : on ne propose alors rien.
const Appli = {
  cadre: window.top !== window,
  invite: null,
  // téléphone tenu couché (même condition que css/appli.css), et petit écran en général
  get couche() { return innerHeight <= 500 && innerWidth > innerHeight; },
  get petit() { return innerWidth <= 760 || innerHeight <= 500; },
  get installee() { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement); },
  get iphone() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
  get installable() { return !this.cadre && !this.installee && (!!this.invite || matchMedia('(pointer: coarse)').matches); },
  get plein() { return !this.installee && !!document.fullscreenEnabled; },

  bouton(classe = '') { return this.installable ? `<button class="${classe}" data-a="installer">Installer sur ce téléphone</button>` : ''; },
  boutonPlein() { return this.plein ? `<button data-a="plein">${document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'}</button>` : ''; },

  async installer() {
    if (this.invite) { const i = this.invite; this.invite = null; i.prompt(); await i.userChoice; return; }
    const etapes = this.iphone
      ? ['Ouvre cette page dans <b>Safari</b>.', 'Touche le bouton <b>Partager</b> (le carré avec une flèche).', 'Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.', 'Lance le jeu avec sa nouvelle icône.']
      : ['Ouvre le menu <b>⋮</b> du navigateur.', 'Choisis <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.', 'Lance le jeu avec sa nouvelle icône.'];
    UI.cur = null;
    UI.modal(UI.sheet('Installer le jeu', `<ol>${etapes.map(e => `<li>${e}</li>`).join('')}</ol><p class="note">L’application garde sa propre sauvegarde. Pour emporter ta partie : « Mes parties », puis « Voir le code », et charge ce code dans l’application.</p><button class="btn" data-a="ok">Compris</button>`, null, 'book'));
  },

  basculer() {
    const fini = () => { if (typeof UI !== 'undefined') UI.close(); };
    if (document.fullscreenElement) document.exitFullscreen().then(fini, () => {});
    else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(fini, () => {});
  },

  demarrer() {
    if (this.cadre) return;
    const lien = document.createElement('link');
    lien.rel = 'manifest'; lien.href = 'manifest.webmanifest';
    document.head.appendChild(lien);
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.invite = e; });
    if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === '127.0.0.1')) return;
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
      if (this.installee) navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('sons'));
    });
  },
};
Appli.demarrer();
