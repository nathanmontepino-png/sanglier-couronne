// Les gens : chaque client a son nom (à calembour), ses phrases, des causeries entre voisins de table,
// et une fiche quand on le touche, pour trinquer ou plaisanter. Rien de tout cela ne change la sauvegarde
// en dehors de la satisfaction du client. Global : Gens.
const Gens = (() => {
  const HOMMES = ['Eudes Vie', 'Eudes Cologne', 'Tancrède Mutuel', 'Raoul Tabosse', 'Jacques Ouzi', 'Gérard Menvussa', 'Isidore Toujours', 'Clovis Rouillé', 'Charles Atan', 'Jean Bon', 'Paul Itesse', 'Guy Tare', 'Paul Tron', 'Sylvain Chaud', 'Yann Aplus', 'Barnabé Tise', 'Aubry Oche', 'Archibald Masqué', 'Auguste Atif', 'Aldebert Gamote', 'Arnaud Nyme', 'Gaston Neau', 'Firmin Peu', 'Hubert Ceuse', 'Landry Bambelle', 'Amaury Nocéros', 'Perceval Rogne', 'Bertrand Tanplan', 'Enguerrand Delessive', 'Godefroy Aupied', 'Childéric Ochet', 'Foulques Lore', 'Thibaut Dégât', 'Renaud Vateur', 'Geoffroy Ydure', 'Ancelin Terminable', 'Médard Dard', 'Odilon Gueur', 'Josselin Ge', 'Baudouin Bécile'];
  const FEMMES = ['Hildegarde Manger', 'Isabeau Parleur', 'Mahaut Deforme', 'Guenièvre Decheval', 'Cunégonde Olle', 'Agnès Cargot', 'Adèle Icieux', 'Amélie Mélo', 'Flore Entine', 'Odile Igence', 'Édith Moi', 'Berthe Zingue', 'Maud Erne', 'Perrette Aulait', 'Jeanne Sépaquoi', 'Garance Assurance', 'Ombeline Ouïe', 'Brunehaut Parleur', 'Sibylle Ine', 'Clotilde Entière', 'Aude Heurdesaintété', 'Mathilde Ansrien', 'Yolande Main', 'Aliette Chaise', 'Ermeline Otte', 'Héloïse Delabonne', 'Mélisende Pouce', 'Rosemonde Entier', 'Blandine Dondaine', 'Colombe Héton', 'Gisèle Ebon', 'Ursule Etan', 'Pétra Vers', 'Fanchon Delaveille', 'Iseult Aumonde', 'Margaux Stime', 'Énide Poule', 'Alix Tence', 'Sidonie Nonne', 'Noémie Jotée'];

  // ce que chaque métier a à dire
  const PAR_METIER = {
    paysan: ['Mes navets ont fait la grève.', 'J’ai un cochon très diplomate.', 'Ici, au moins, rien ne beugle.', 'La pluie ? Je l’attendais lundi.', 'Ma vache boude. Moi aussi.', 'J’ai vendu une poule qui pondait des cailloux.', 'Chez moi, on appelle ça un festin.', 'Le bailli a marché dans mon fumier. Joli jour.'],
    bucheron: ['J’ai abattu un chêne. Il m’en veut.', 'Ma hache s’appelle Josiane.', 'Une bûche, et au lit.', 'La gueule de bois ? Déformation du métier.', 'Cette table, je l’ai connue debout.', 'Je fends mieux que je ne chante.', 'Un écureuil m’a insulté ce matin.', 'Timbre ! … Pardon, réflexe.'],
    pelerin: ['Trois cents lieues, deux ampoules géantes.', 'Je marche pour mes péchés. J’en ai beaucoup.', 'La coquille, c’est aussi un bol.', 'Saint-Truc n’est plus très loin. Je crois.', 'J’ai béni un âne par erreur.', 'Mes sandales ont rendu l’âme avant moi.', 'On m’a indiqué un raccourci. Depuis mars.'],
    soldat: ['Repos ! Enfin.', 'J’ai gardé une porte. Elle va bien.', 'Mon capitaine ronfle en cadence.', 'La guerre, c’est surtout attendre.', 'J’ai peur des oies. Tactiquement.', 'Mon casque sert de marmite le dimanche.', 'Halte ! Ah non, c’est le serveur.'],
    marchand: ['Tout a un prix. Surtout le reste.', 'J’ai vendu du vent. En tonneaux.', 'Trois deniers ? Disons deux.', 'Ma mère ? Une affaire en or.', 'Je ne compte pas. Enfin, si.', 'Ce tabouret, vous le cédez combien ?', 'Les affaires reprennent. Elles m’avaient tout pris.'],
    moine: ['J’ai fait vœu de silence. Sauf à table.', 'Ceci est de la soupe liquide de céréales.', 'Le carême commence demain. Toujours demain.', 'Mon prieur croit que je prie.', 'Frère Hugues a encore fini les vêpres sans moi.', 'La modération : une vertu à consommer avec modération.', 'Je recopie des livres. J’ajoute des moustaches.'],
    chevalier: ['Mon armure grince quand je ris.', 'J’ai sauvé une princesse. Elle n’a rien demandé.', 'Qui veut me délacer le dos ?', 'Mon cheval est garé devant. Il mord.', 'L’honneur d’abord, la soupe ensuite.', 'J’ai une quête. J’ai perdu la notice.', 'Un dragon ? Jamais sans témoin.'],
    noble: ['Comme c’est… pittoresque.', 'Ce banc n’a pas de coussin, quelle aventure.', 'Mon cousin a un château. Sans toit.', 'Je m’encanaille. Ne le dites pas.', 'Une chope ? Quelle vaisselle audacieuse.', 'Chez moi, on rote en latin.', 'J’ai trois noms et aucune monnaie.'],
    nain: ['Ici, les plafonds sont parfaits. Pour une fois.', 'J’ai creusé jusqu’à midi, puis j’ai eu soif.', 'Ma barbe a sa propre chope.', 'De l’or ? Où ça ?', 'Qui dit « petit » paie la tournée.', 'Ta cave, je peux l’agrandir. Vers le bas.', 'Un bon caillou ne ment jamais.'],
    aventurier: ['J’ai un coffre. Il a des dents.', 'La carte disait « trésor ». C’était le nom du chien.', 'Plus jamais les souterrains. Jusqu’à jeudi.', 'J’ai pris une flèche dans le chapeau.', 'On m’a confié un anneau. Je l’ai mis au clou.', 'Je cherche trois compagnons et un briquet.', 'Ce n’était pas un piège, c’était une trappe convaincue.'],
    sorciere: ['J’ai changé mon mari en crapaud. Il n’a rien remarqué.', 'Mon balai est chez le charron.', 'Une pincée de ça, et le bailli pond.', 'Mon chat juge vos serveurs.', 'La pleine lune, j’ai des courses à faire.', 'Ce ragoût manque d’œil. Je plaisante. À peine.', 'Ne touchez pas à mon bouquet. Il mord.'],
    ambassadeur: ['Je viens en paix, et en appétit.', 'Mon roi vous salue. Il n’en sait rien.', 'Chez nous, on trinque trois jours.', 'Traiter d’âne est-il permis ici ?', 'La diplomatie, c’est dire « délicieux ».', 'J’ai déclaré la guerre à un fromage.'],
    roulier: ['Mes mulets ont voté contre la côte.', 'J’ai livré des clous. La charrette s’en souvient.', 'Nuit sur la route, matin dans le fossé.', 'Hue ! … Pardon, je demandais du pain.', 'Ma roue gauche a des opinions.'],
    gourmet: ['Je perçois une note de tonneau. Et de tonnelier.', 'Robe dorée, col mousseux, caractère pénible.', 'Ce houblon a voyagé. Mal.', 'Je ne bois pas, j’évalue. Très souvent.', 'Un arrière-goût de revenez-y.'],
    flambeur: ['Double ou rien. Plutôt rien, en général.', 'J’ai misé mes bottes. Jolies chaussettes, non ?', 'La chance me doit de l’argent.', 'Un dé honnête, ça n’existe que chez les autres.', 'Ce soir je me refais. Depuis l’an dernier.']
  };
  const CONTENT = ['Fameuse, celle-là !', 'Je la demanderais en mariage.', 'On est mieux ici que chez moi. Chut.', 'Santé au tavernier et à ses oreilles !', 'Cette mousse me comprend.', 'Je reviendrai, avec des cousins.', 'La meilleure table à dix lieues, et j’ai vérifié.'];
  const GROGNON = ['J’ai connu mieux. Dans un fossé.', 'À ce prix, je veux un baiser du brasseur.', 'La chaise et moi, on ne s’entend pas.', 'Qui a peigné ma soupe ?', 'Je ne me plains pas. Je commente très fort.'];
  const ATTEND = ['Patron ! Ma gorge porte plainte.', 'J’ai pris racine. Arrosez-moi.', 'On brasse la bière maintenant, ou quoi ?', 'Je compte jusqu’à dix. En latin.', 'Ma barbe a poussé d’un pouce.', 'Ohé ! Je suis visible pourtant.'];
  const URGENT = ['Je vais mordre le banc.', 'Dites à ma femme que j’ai attendu.', 'Une chope ! Ou un prêtre.', 'On m’a oublié ? J’ai un nom, pourtant.'];
  // causeries entre voisins : les répliques alternent ; {a} et {b} sont les prénoms
  const CAUSERIES = [
    ['Tu connais la blague du tonneau vide ?', 'Non.', 'Moi non plus, elle s’est écoulée.'],
    ['Mon cheval a de la fièvre.', 'Une fièvre de cheval ?', 'Non, une fièvre de poney. Il est modeste.'],
    ['Ta femme sait que tu es ici ?', 'Elle est à la table du fond.'],
    ['J’ai vu un dragon.', 'Grand comment ?', 'Comme ça. Enfin, un lézard très sûr de lui.'],
    ['{b}, tu me dois trois deniers.', 'Je te les dois avec beaucoup de constance.'],
    ['Le bailli a un nouveau chapeau.', 'Il lui va ?', 'Il va surtout à la poule qui couve dedans.'],
    ['Tu bois quoi ?', 'La même chose que toi.', 'Alors rends-moi ma chope.'],
    ['J’ai demandé la main de la meunière.', 'Et alors ?', 'Elle me l’a mise dans la figure.'],
    ['On dit que le roi voyage.', 'Pourvu qu’il ne voyage pas jusqu’à mes impôts.'],
    ['Mon âne est têtu.', 'Plus que toi ?', 'On hésite. Il a porté plainte.'],
    ['Que fais-tu dans la vie, {b} ?', 'Je cherche du travail.', 'Ici ?', 'Surtout pas.'],
    ['Je me suis mis au régime.', 'Depuis quand ?', 'Depuis la dernière bouchée.'],
    ['Un canif, sais-tu ce que c’est ?', 'Un petit couteau.', 'Non : un petit fien.'],
    ['J’ai rencontré un troll sous le pont.', 'Il t’a fait payer ?', 'Il m’a emprunté de l’argent.'],
    ['{b}, tu as de la mousse sur le nez.', 'C’est pour plus tard.'],
    ['Deux œufs dans la marmite. L’un dit : « Il fait chaud ! »', 'Et l’autre ?', '« Au secours, un œuf qui parle ! »'],
    ['Mon grand-père a bu jusqu’à cent ans.', 'La santé !', 'Non, la persévérance.'],
    ['J’écris une ballade sur mes dettes.', 'Elle est longue ?', 'Elle a une suite chaque mois.'],
    ['Le guet cherche un voleur de saucisses.', 'Ah oui ?', 'Ne regarde pas dans ma manche.'],
    ['Il paraît que la cave est hantée.', 'Par qui ?', 'Par un type qui refuse de payer.'],
    ['Je pars à la croisade.', 'Quand ?', 'Dès qu’on aura fini la soupe. Et la suivante.'],
    ['Comment va ton frère le bourreau ?', 'Il perd un peu la tête. Celle des autres.'],
    ['{a}, sais-tu garder un secret ?', 'Comme une passoire garde la soupe.', 'Parfait, c’est ce que je voulais.'],
    ['Cette bière a du corps.', 'Et des jambes : elle m’a déjà quitté.'],
    ['J’ai appris à lire.', 'Qu’est-ce qu’il y a d’écrit là ?', '« Ne pas cracher ». Oh.'],
    ['Tu ronfles, {b}.', 'Je ne ronfle pas, je monte la garde à voix haute.'],
    ['Ma belle-mère vient demain.', 'Reprends une chope.', 'Deux. Elle reste la semaine.'],
    ['Le seigneur veut taxer les rires.', 'Ha ha !', 'Ça fera deux deniers.']
  ];
  const METIERS = {
    serveur: ['Chaud devant !', 'Qui a commandé la chèvre ? Ah, elle est entrée seule.', 'J’ai quatre chopes et deux bras. Calculez.', 'Le pourboire ne mord pas, essayez.'],
    brasseur: ['Chut, la levure travaille.', 'Je goûte. Par conscience.', 'Cette cuve me parle. Elle dit « encore ».', 'Le houblon, c’est une ortie qui a réussi.'],
    cuisinier: ['Qui a touché à ma louche ?', 'C’est pas brûlé, c’est fumé avec passion.', 'Le secret ? Ne pas regarder dans la marmite.', 'Encore un chat dans le garde-manger.'],
    valet: ['Je balaie, donc je suis.', 'Qui a renversé ? Personne. Très fort.', 'J’ai trouvé une dent. Pas à moi.'],
    barde: ['Une chanson ? Non ? Trop tard.', 'Je rime avec tout, sauf avec « triomphe ».', 'Mon luth est accordé. À peu près à quelque chose.'],
    garde: ['Pas de bagarre. Ou alors petite.', 'Je surveille. Les saucisses surtout.', 'Vos papiers ! Non, je sais pas lire.']
  };
  const BLAGUES = [
    'Pourquoi le brasseur a-t-il quitté sa femme ? Elle lui mettait la pression.',
    'Qu’est-ce qu’un canif ? Un petit fien !',
    'Le comble pour un bûcheron ? Avoir la gueule de bois.',
    'Le comble pour un forgeron ? Perdre le fil de l’épée.',
    'Le comble pour un moine ? N’avoir pas voix au chapitre.',
    'Le comble pour un boulanger ? Se faire rouler dans la farine.',
    'Pourquoi le squelette ne va-t-il pas au bal ? Il n’a personne. Ni le corps.',
    'Que dit un percepteur à la taverne ? « Ma tournée ! » … de recouvrement.',
    'Trois moines entrent. Ils sortent à quatre pattes. Ça fait douze pattes.',
    'Deux œufs dans la marmite : « Il fait chaud ! » « Au secours, un œuf qui parle ! »',
    'Le comble pour un meunier ? Épouser un moulin à paroles.',
    'Comment appelle-t-on un troubadour sans fiancée ? Un sans-logis.',
    'Pourquoi le chevalier timide rouille-t-il ? Il transpire sous le heaume.',
    'Que fait un geôlier qui s’ennuie ? Il se met en quatre barreaux.'
  ];
  const RIT = ['« HA ! Je la replacerai à mon enterrement. »', 'Toute la tablée s’étouffe de rire.', '« Arrêtez, j’ai de la mousse dans le nez ! »', 'Un rire énorme. Le chat s’en va, vexé.'];
  const FLOP = ['Un grillon tousse.', '« Je la connais. Elle était déjà mauvaise. »', '« … et après ? »', 'Seul le tonneau a résonné.'];
  const FLATTE = [['« Moi ? Continuez, surtout. »', 4], ['Les joues rosissent jusqu’aux oreilles.', 5], ['« Qu’est-ce que vous voulez me vendre ? »', -1], ['« Ma mère le dit aussi. Elle est la seule. »', 3]];
  const TAQUINE = [['« Et vous, avec votre tête d’enseigne ! » On rit.', 5], ['Une gorgée part de travers et arrose la table.', 3, 'splash'], ['« Retirez ça. » La mine se ferme.', -5], ['« Bien envoyé. Je vous la vole. »', 4]];

  const hasard = l => l[Math.random() * l.length | 0];
  const rang = (seed, n) => (Math.imul((seed | 0) + 977, 2654435761) >>> 3) % n;
  const staff = p => !!p.role;
  const look = p => ({ kind: p.look || p.kind || p.role, seed: p.seed });
  const nom = p => {
    if (p.name) return p.name;
    if (p.host) return HOSTS[p.host].name;
    if (p.kind === 'roi') return 'Sa Majesté';
    if (PATRONS[p.kind] && PATRONS[p.kind].legende) return PATRONS[p.kind].name;
    const l = ArtPeople.isFemale(look(p)) ? FEMMES : HOMMES;
    return l[rang(p.seed, l.length)];
  };
  const prenom = p => nom(p).split(' ')[0];
  const humeur = p => p.st === 'wait' ? (p.pat < .35 ? URGENT : ATTEND) : p.sat > 72 ? CONTENT : p.sat < 40 ? GROGNON : null;

  // une phrase seule (le reste — ménestrels, fêtes, météo — est choisi par Vie.line)
  const phrase = p => {
    if (staff(p)) return hasard(METIERS[p.role] || ['Ça roule !']);
    const h = humeur(p); if (h && (p.st === 'wait' || Math.random() < .35)) return hasard(h);
    return PAR_METIER[p.kind] && Math.random() < .85 ? hasard(PAR_METIER[p.kind]) : hasard(h || CONTENT);
  };

  // deux voisins attablés se répondent ; renvoie les répliques avec leur retard en secondes, ou null
  let dernieres = [];
  const causerie = assis => {
    const libres = assis.filter(p => p.st === 'consume' && !p.host && p.kind !== 'roi' && p.kind !== 'voleur');
    for (const a of libres.sort(() => Math.random() - .5)) {
      const b = libres.find(o => o !== a && o.f === a.f && Math.abs(o.x - a.x) > 18 && Math.abs(o.x - a.x) < 120);
      if (!b) continue;
      let i = Math.random() * CAUSERIES.length | 0; if (dernieres.includes(i)) i = (i + 1) % CAUSERIES.length;
      dernieres = [i, ...dernieres].slice(0, 8);
      return CAUSERIES[i].map((t, n) => ({ p: n % 2 ? b : a, text: t.replace('{a}', prenom(a)).replace('{b}', prenom(b)), retard: n * 3.4 }));
    }
    return null;
  };

  /* ---------- la fiche : toucher quelqu’un ---------- */
  let qui = null, el = null, message = '';
  const boite = () => el || (el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fiche', hidden: true })));
  const fermer = () => { qui = null; message = ''; if (el) el.hidden = true; };
  const peindre = () => {
    const p = qui, S = Sim.S, b = boite();
    let sous, actions;
    if (staff(p)) {
      sous = `${ROLES[p.role].name}, talent ${p.skill}/5${p.wage ? ` · moral ${Math.round(p.moral)}` : ''}`;
      actions = p.wage ? [['felicite', 'Féliciter', p.felicite === S.day], ['ragot', 'Demander un ragot']] : [['ragot', 'Demander un ragot']];
    } else {
      sous = `${Sim.kind(p).legende ? 'Voyageur de légende' : Sim.kind(p).name} · contentement ${Math.round(p.sat)} %`;
      actions = [['trinque', 'Trinquer', p.cause], ['blague', 'Une blague', p.cause], ['flatte', 'Complimenter', p.cause], ['taquine', 'Taquiner', p.cause]];
    }
    b.innerHTML = `<div class="qui">${UI.face(look(p).kind, p.seed, 56)}<div><h3>${esc(nom(p))}</h3><small>${sous}</small></div><button class="x" data-a="fiche:non" aria-label="Fermer">✕</button></div><p>${message}</p><div class="row">${actions.map(([k, t, fait]) => `<button class="btn alt" data-a="fiche:${k}" ${fait ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
    b.hidden = false;
  };
  const ouvrir = p => { UI.close(); qui = p; message = `« ${phrase(p)} »`; ArtPeople.talk(look(p).kind, p.seed, 2.4); Sound.play('parle', { rate: ArtPeople.isFemale(look(p)) ? 1.4 : .9 }); peindre(); };

  const rire = p => { ArtPeople.laugh(look(p).kind, p.seed, 2.2); for (const o of Sim.S.patrons) if (o !== p && o.seat && o.f === p.f && Math.abs(o.x - p.x) < 100) ArtPeople.laugh(look(o).kind, o.seed, 1.8); Sound.play('rire'); };
  const sentir = (p, n) => { p.sat = clamp(p.sat + n, 0, 100); if (n > 0) Fx.hearts(p.x, -p.f * CELL_H - SLAB - 66); };
  // la renommée gagnée en plaisantant reste modeste : trois points par jour au plus
  const bavardage = () => { const S = Sim.S; if (S.causeJour !== S.day) { S.causeJour = S.day; S.causeGain = 0; } if (S.causeGain < 3) { S.causeGain++; Sim.addRenown(1, true); return ' (+1 de renommée)'; } return ''; };

  const agir = k => {
    const p = qui, S = Sim.S; if (k === 'non' || !p) return fermer();
    if (k === 'felicite') { if (p.felicite === S.day) return; p.felicite = S.day; p.moral = clamp(p.moral + 4, 0, 100); Fx.hearts(p.x, -p.f * CELL_H - SLAB - 66); message = `« Oh ! Je vais le noter sur mon tablier. » (moral +4)`; }
    else if (k === 'ragot') message = `« ${hasard(CAUSERIES)[0].replace('{a}', 'patron').replace('{b}', 'patron')} » … puis plus rien. Secret professionnel.`;
    else {
      if (p.cause) return; p.cause = 1;
      if (k === 'trinque') { sentir(p, 5); Vie.cheer[p.id] = 2; Sound.play('sante'); message = `« À la vôtre, et à vos oreilles ! » ${prenom(p)} choque sa chope si fort qu’il en reste pour le voisin.`; }
      if (k === 'blague') { const b = hasard(BLAGUES), bon = Math.random() < .65; if (bon) { sentir(p, 7); rire(p); } else sentir(p, -1); message = `<i>Vous : ${b}</i><br>${bon ? hasard(RIT) + bavardage() : hasard(FLOP)}`; }
      if (k === 'flatte') { const [t, n] = hasard(FLATTE); sentir(p, n); message = t; }
      if (k === 'taquine') { const [t, n, effet] = hasard(TAQUINE); sentir(p, n); if (n > 0) rire(p); if (effet === 'splash') Fx.splash(p.x, -p.f * CELL_H - SLAB - 44, '#e0a83a'); message = t; }
    }
    ArtPeople.talk(look(p).kind, p.seed, 2); peindre();
  };
  const tick = () => {
    if (!qui) return;
    const S = Sim.S, parti = staff(qui) ? !S.staff.includes(qui) : !S.patrons.includes(qui) || qui.st === 'leave' || qui.st === 'bed';
    if (parti || UI.tab || UI.build || !UI.playing || !document.getElementById('modal').hidden) fermer();
  };
  ACT.fiche = k => agir(k);
  addEventListener('keydown', e => { if (qui && e.key === 'Escape') fermer(); });

  return { nom, prenom, phrase, causerie, ouvrir, fermer, tick, HOMMES, FEMMES, CAUSERIES, PAR_METIER, get ouverte() { return !!qui; } };
})();

/* ---------- petites scènes comiques ---------- */
GAME_EVENTS.push(
  { id: 'gag_chevre', title: 'Une cliente à cornes', icon: 'people', look: { kind: 'paysan', seed: 3 }, w: 6, cond: S => S.day > 2, text: 'Une chèvre est entrée, s’est assise et a mangé la carte des prix. Son maître, Gaston Neau, jure qu’elle a très bon goût.', choices: [
    { label: 'La servir comme tout le monde', out: [{ p: .7, text: 'Elle lape une petite bière et repart très digne. La salle applaudit.', fx: { renown: 4, moral: 3 } }, { p: .3, text: 'Elle a le vin mauvais. Enfin, la bière.', fx: { dirt: 4, renown: 1 } }] },
    { label: 'La reconduire à la porte', out: [{ p: 1, text: 'Elle part avec le torchon. On ne négocie pas avec une chèvre.', fx: {} }] }] },
  { id: 'gag_moustaches', title: 'Concours de moustaches', icon: 'coupe', look: { kind: 'soldat', seed: 8 }, w: 5, cond: S => S.renown >= 30, text: 'Paul Itesse et Clovis Rouillé exigent que vous désigniez la plus belle moustache. La salle retient son souffle. Les moustaches aussi.', choices: [
    { label: 'Choisir celle en guidon', out: [{ p: .6, text: 'Le vainqueur paie sa tournée. Le vaincu se rase de dépit.', fx: { coins: 30, renown: 3 } }, { p: .4, text: 'Le perdant crie à la corruption de moustache.', fx: { coins: 10, brawl: true } }] },
    { label: 'Déclarer la vôtre gagnante', out: [{ p: 1, text: 'Vous n’avez pas de moustache. Le scandale est tel qu’on en parle au marché.', fx: { renown: 5, moral: 2 } }] }] },
  { id: 'gag_armure', title: 'Coincé dans le métal', icon: 'sword', look: { kind: 'chevalier', seed: 14 }, w: 5, cond: S => S.renown >= 60, text: '« Je ne peux plus ni m’asseoir, ni me lever, ni me gratter », sanglote sire Godefroy Aupied, debout au milieu de la salle depuis mardi.', choices: [
    { label: 'Huiler les jointures (10 d.)', needCoins: 10, out: [{ p: 1, text: 'Un grincement atroce, puis il se gratte pendant une heure. Sa reconnaissance est sans bornes.', fx: { coins: -10, renown: 6 } }] },
    { label: 'Le laisser en décoration', out: [{ p: 1, text: 'On pose les manteaux sur lui. Il le prend avec philosophie.', fx: { moral: 3 } }] }] },
  { id: 'gag_poete', title: 'Payer en vers', icon: 'quill', look: { kind: 'barde', seed: 23 }, w: 5, cond: S => S.day > 3, text: '« Je n’ai point d’or, mais j’ai des rimes. “Ô chope, ô ma chope, tu es ma… pioche.” Cela vaut bien trois repas ? »', choices: [
    { label: 'Accepter le poème', out: [{ p: .35, text: 'La chanson fait le tour du comté. Tout le monde veut voir la chope-pioche.', fx: { renown: 12 } }, { p: .65, text: 'C’est le pire poème jamais écrit. Il le relit deux fois pour être sûr.', fx: { moral: -2 } }] },
    { label: 'Faire la plonge, plutôt', out: [{ p: 1, text: 'Il casse un bol sur deux, en alexandrins.', fx: { coins: 12 } }] }] },
  { id: 'gag_percepteur', title: 'Le percepteur sous la table', icon: 'coin', look: { kind: 'marchand', seed: 6 }, w: 4, cond: S => S.day > 6, text: 'Le percepteur est venu compter vos tonneaux. Pour bien faire, il les a goûtés. Il ronfle maintenant sous le banc, son registre sur le ventre.', choices: [
    { label: 'Lui mettre un coussin', out: [{ p: 1, text: 'Au réveil, ému, il oublie une ligne ou deux de ses comptes.', fx: { coins: 45 } }] },
    { label: 'Lui dessiner des moustaches', out: [{ p: .5, text: 'Il ne s’en aperçoit que trois villages plus loin. La salle vous acclame.', fx: { renown: 7, moral: 8 } }, { p: .5, text: 'Il se réveille au second coup de plume. Amende pour atteinte à la Couronne.', fx: { coins: -35, moral: 4 } }] }] },
  { id: 'gag_demande', title: 'Un genou à terre', icon: 'moral', look: { kind: 'paysan', seed: 17 }, w: 4, cond: S => S.renown >= 50, text: 'Jean Bon s’agenouille au milieu du service : « Perrette Aulait, veux-tu être ma femme ? » Perrette porte un pot sur la tête et réfléchit très prudemment.', choices: [
    { label: 'Offrir la tournée des fiancés (20 d.)', needCoins: 20, out: [{ p: .8, text: '« Oui ! » Le pot tombe, on trinque au lait et à la bière. Quel soir !', fx: { coins: -20, renown: 8, moral: 8 } }, { p: .2, text: '« Non. » La tournée sert finalement à consoler Jean.', fx: { coins: -20, renown: 3 } }] },
    { label: 'Continuer le service', out: [{ p: 1, text: 'Elle répond « peut-être » entre deux plats. Il est toujours à genoux.', fx: {} }] }] },
  { id: 'gag_soupe', title: 'La soupe mystère', icon: 'ragout', look: { kind: 'cuisinier', seed: 4 }, w: 5, cond: S => S.rooms.some(r => r.type === 'cuisine'), text: 'Votre marmite contient quelque chose que personne ne reconnaît. Ça sent divinement bon. Ça bouge un peu.', choices: [
    { label: 'La servir sous le nom de « Spécialité »', out: [{ p: .65, text: 'Triomphe ! On vous réclame la recette. Vous ne la connaissez pas.', fx: { coins: 40, renown: 6 } }, { p: .35, text: 'Un client assure que sa cuillère lui a été reprise de l’intérieur.', fx: { renown: -3, moral: 3 } }] },
    { label: 'Tout jeter', out: [{ p: 1, text: 'Le cochon du voisin refuse aussi.', fx: {} }] }] },
  { id: 'gag_fantome', title: 'Le client transparent', icon: 'cave', look: { kind: 'pelerin', seed: 29 }, w: 4, cond: S => S.renown >= 90, text: 'Un vieux monsieur légèrement transparent réclame la chope qu’il n’a pas finie il y a quatre-vingts ans. La bière passe au travers.', choices: [
    { label: 'Le resservir', out: [{ p: 1, text: '« Enfin ! » Il s’évapore, ravi, en laissant une vieille bourse… et une flaque.', fx: { coins: 55, dirt: 3 } }] },
    { label: 'Lui présenter l’ardoise de l’époque', out: [{ p: 1, text: 'Il disparaît aussitôt. Même mort, on n’aime pas payer.', fx: { moral: 5 } }] }] }
);
