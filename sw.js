// Fichier généré par dev/construire-appli.py : ne pas modifier sw.js à la main.
// Le jeu : réseau d'abord (les mises à jour arrivent seules), copie gardée pour jouer hors ligne.
// Les sons et les polices : copie d'abord, ils ne changent pas.
const VERSION = 'f85a98aa93', JEU = 'sanglier-jeu-' + VERSION, SONS = 'sanglier-sons-1', POLICES = 'sanglier-polices-1';
const COEUR = ["css/appli.css", "css/comptoir.css", "css/exterieur.css", "css/jeu.css", "css/style.css", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png", "index.html", "js/animals.js", "js/appli.js", "js/art-people.js", "js/art-rencontres.js", "js/art-world.js", "js/audio.js", "js/chantier.js", "js/comptoir.js", "js/data.js", "js/events.js", "js/exterieur.js", "js/fx.js", "js/gens.js", "js/guide.js", "js/lecon.js", "js/main.js", "js/musique.js", "js/parties.js", "js/plus.js", "js/rencontres-data.js", "js/rencontres.js", "js/sim.js", "js/skin.js", "js/sons.js", "js/tuto.js", "js/ui.js", "js/vie.js", "js/visiteurs.js", "js/voies.js", "js/works.js", "manifest.webmanifest"];
const LISTE_SONS = ["audio/musique/basse.mp3", "audio/musique/cassilles.mp3", "audio/musique/ecossais.mp3", "audio/musique/etoile.mp3", "audio/musique/fantaisie.mp3", "audio/musique/faucons.mp3", "audio/musique/faucons2.mp3", "audio/musique/fleurs.mp3", "audio/musique/flutes1.mp3", "audio/musique/flutes2.mp3", "audio/musique/gigue.mp3", "audio/musique/glorieuse.mp3", "audio/musique/pavane.mp3", "audio/musique/prelude.mp3", "audio/musique/rameau.mp3", "audio/musique/ripaille.mp3", "audio/musique/riviere.mp3", "audio/musique/toccata.mp3", "audio/musique/troubadour.mp3", "audio/musique/volte.mp3", "audio/sons/beffroi.mp3", "audio/sons/bell.mp3", "audio/sons/bouillon.mp3", "audio/sons/braise.mp3", "audio/sons/brawl.mp3", "audio/sons/brew.mp3", "audio/sons/build.mp3", "audio/sons/cat.mp3", "audio/sons/chain.mp3", "audio/sons/chapter.mp3", "audio/sons/charrette.mp3", "audio/sons/cheval.mp3", "audio/sons/chien.mp3", "audio/sons/chouette.mp3", "audio/sons/clochette.mp3", "audio/sons/coin.mp3", "audio/sons/coinbag.mp3", "audio/sons/cook.mp3", "audio/sons/coq.mp3", "audio/sons/corbeau.mp3", "audio/sons/coucou.mp3", "audio/sons/crieur.mp3", "audio/sons/crowdcheer.mp3", "audio/sons/dayend.mp3", "audio/sons/deplace.mp3", "audio/sons/dice.mp3", "audio/sons/dicehold.mp3", "audio/sons/diceroll.mp3", "audio/sons/discover.mp3", "audio/sons/door.mp3", "audio/sons/eau.mp3", "audio/sons/footstep.mp3", "audio/sons/forge.mp3", "audio/sons/friend.mp3", "audio/sons/goutte.mp3", "audio/sons/grenouille.mp3", "audio/sons/grill.mp3", "audio/sons/hammer.mp3", "audio/sons/heure.mp3", "audio/sons/horn.mp3", "audio/sons/levelup.mp3", "audio/sons/moulin.mp3", "audio/sons/mouton.mp3", "audio/sons/nappe-campagne.mp3", "audio/sons/nappe-feu.mp3", "audio/sons/nappe-feuilles.mp3", "audio/sons/nappe-foule1.mp3", "audio/sons/nappe-foule2.mp3", "audio/sons/nappe-grillons.mp3", "audio/sons/nappe-marche.mp3", "audio/sons/nappe-pluie.mp3", "audio/sons/nappe-riviere.mp3", "audio/sons/nappe-vent.mp3", "audio/sons/oiseau.mp3", "audio/sons/page.mp3", "audio/sons/parchment.mp3", "audio/sons/pose.mp3", "audio/sons/poule.mp3", "audio/sons/pour.mp3", "audio/sons/quill.mp3", "audio/sons/relic.mp3", "audio/sons/rire.mp3", "audio/sons/ronfle.mp3", "audio/sons/sabots.mp3", "audio/sons/sante.mp3", "audio/sons/seal.mp3", "audio/sons/serve.mp3", "audio/sons/sweep.mp3", "audio/sons/tchin.mp3", "audio/sons/tonnerre.mp3", "audio/sons/transforme.mp3", "audio/sons/unlock.mp3", "audio/sons/upgrade.mp3", "audio/sons/vache.mp3", "audio/sons/volee.mp3", "audio/sons/win.mp3"];

self.addEventListener('install', e => e.waitUntil(
  caches.open(JEU).then(c => c.addAll(COEUR.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('sanglier-jeu-') && k !== JEU).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const garde = async (nom, req, rep) => { if (rep.ok || rep.type === 'opaque') await (await caches.open(nom)).put(req, rep.clone()); return rep; };
const copieDabord = async (nom, req) => (await caches.match(req)) || garde(nom, req, await fetch(req));
const reseauDabord = async req => {
  try { return await garde(JEU, req, await fetch(req, { cache: 'no-cache' })); }
  catch (err) { const r = (await caches.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' && await caches.match('index.html')); if (r) return r; throw err; }
};

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(copieDabord(POLICES, req));
  if (u.origin !== location.origin || req.headers.has('range')) return;
  e.respondWith(/\.mp3$/.test(u.pathname) ? copieDabord(SONS, req) : reseauDabord(req));
});

// Application installée : on met tous les sons de côté, un par un, pour jouer sans réseau.
self.addEventListener('message', e => {
  if (e.data !== 'sons') return;
  e.waitUntil((async () => {
    const c = await caches.open(SONS);
    for (const f of LISTE_SONS) if (!await c.match(f)) try { await c.add(f); } catch (err) { return; }
  })());
});
