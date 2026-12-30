// Le guide complet, ouvert depuis « Comment jouer » : plus poussé que la leçon de grand-tante Aliénor.
const Guide = (() => {
  const ul = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const ol = l => `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const h = t => `<h3>${t}</h3>`;
  const S = () => (typeof UI !== 'undefined' && UI.playing ? Sim.S : null);

  // les objectifs viennent du jeu lui-même : ils restent justes si l'équilibrage change
  const chapitre = (n, conseils) => {
    const c = CHAPTERS[n], s = S(), ici = s && s.chapter === n;
    return `<div class="etape${ici ? ' ici' : ''}">${h(`${n + 1}. ${c.title}${ici ? ' <em>(vous êtes ici)</em>' : ''}`)}<p class="buts">À faire : ${c.goals.map(g => g[0].charAt(0).toLowerCase() + g[0].slice(1)).join(' ; ')}.</p>${ul(conseils)}</div>`;
  };

  const PAGES_GUIDE = [
    ['Les bases', () => `<p>Vous tenez une taverne. Les clients paient, vous agrandissez, votre renommée monte, et un jour le roi vient boire chez vous.</p>
${h('Une journée')}${ul(['La taverne vit de 8 h à minuit. Les heures les plus chargées sont le midi et surtout le soir.', 'Chaque soir : salaires et entretien de la maison. Tous les sept jours : la taxe du bailli.', 'Le bilan du soir dit combien de clients sont partis, pourquoi, et ce qui a gâché leur plaisir. C’est la page la plus utile du jeu : lisez-la.'])}
${h('La boucle à retenir')}${ol(['Acheter des ingrédients (ou fixer un stock minimum).', 'Brasser, pour que la cave ne soit jamais vide.', 'Servir : assez de places et assez de serveurs.', 'Réinvestir : d’abord ce qui bloque, ensuite ce qui embellit.'])}
<p class="note">La pause (bouton en haut, ou Espace) ne coûte rien. Le temps s’arrête aussi quand une fenêtre est ouverte ou pendant que vous placez une salle.</p>`],

    ['La première semaine', () => `${ol(['<b>Bâtir</b> le comptoir, une grande salle, une brasserie et une cave.', '<b>Embaucher</b> un brasseur et un serveur. Sans brasseur, pas de bière ; sans serveur, vous portez tout seul.', '<b>Lancer un brassin</b> et cocher « Recommencer sans fin » : la cuve se relance et rachète ce qui manque.', 'Surveiller les tonneaux en haut de l’écran. À zéro, les clients repartent déçus.', 'Ajouter un second serveur ou une deuxième salle dès que des clients attendent.'])}
${h('Les erreurs classiques')}${ul(['Bâtir trop vite et ne plus pouvoir payer les salaires : gardez de quoi tenir trois soirs.', 'Embaucher avant d’en avoir besoin : chaque employé coûte tous les soirs.', 'Oublier la cave : une cuve pleine ne peut pas se vider dans une cave pleine.'])}`],

    ['Brasser', () => `<p>Une recette, ce sont des mesures d’ingrédients : au moins 2 de grain, 14 au plus. Chaque bière a sa recette ; vous en connaissez deux au départ.</p>
${h('Découvrir une bière')}${ol(['Composez un mélange et choisissez « Goûter un essai » : il ne coûte qu’une mesure de chaque ingrédient.', 'Lisez la réponse : « Glacial », « Tiède », « Brûlant » disent la distance ; la suite dit quoi changer (plus d’amertume, moins de douceur…).', 'Ajoutez l’ingrédient qui va dans ce sens, une mesure à la fois, et regoûtez.', 'Bloqué ? Les rumeurs de vos clients permettent d’obtenir un indice.'])}
<p class="note">Certaines bières n’arrivent qu’à des chapitres avancés : inutile de s’acharner, l’essai vous le dit.</p>
${h('La qualité')}${ul(['Elle vient du talent du brasseur, du niveau de la brasserie et de la justesse de la recette.', 'Un mélange trop loin de toute recette donne de la bibine.', 'En cave, la bière se bonifie quelques nuits : un tonneau gardé vaut mieux qu’un tonneau du jour.', 'Une brasserie de niveau supérieur donne plus de tonneaux par brassin, mais demande plus d’ingrédients.'])}
${h('Trop de tonneaux ?')}<p>Touchez une cave pour vendre en gros. Chaque vente de la journée paie moins que la précédente : c’est un dépannage, pas un métier.</p>`],

    ['Carte et prix', () => `${h('La carte')}${ul(['Proposez plusieurs bières : chaque sorte de client a ses préférées (à la souris, survolez un client pour les voir).', 'Retirez une bière de la carte pour garder ses tonneaux, pour un contrat ou un concours.', 'Une cuisine et un cuisinier ajoutent les plats : ils rapportent bien et mettent les clients de bonne humeur.'])}
${h('Les prix')}${ul(['Le prix conseillé monte avec votre renommée. Revenez le relever de temps en temps.', 'Au-dessus, les commandes chutent vite : 25 % trop cher, c’est environ 40 % de commandes en moins.', 'En dessous, on commande plus et l’on repart plus content : utile pour se faire connaître.'])}
${h('Le marché')}${ul(['Fixez un stock minimum : on rachète tout seul tant qu’il reste un peu d’argent.', 'Les cours changent chaque matin : achetez en quantité quand c’est bas.', 'Le garde-manger augmente la place pour les denrées.'])}`],

    ['La maison', () => `${h('Placer les salles')}${ul(['Une salle doit toucher l’escalier ou une voisine. À l’étage, il faut des salles dessous. La cave va au sous-sol.', 'Touchez une salle pour l’améliorer, la déplacer, la transformer ou la démolir. Le dernier chantier peut être annulé.', 'Les niveaux 2 s’ouvrent au chapitre 2 (la cave dès le début), les niveaux 3 au chapitre 4.'])}
${h('Que bâtir, et pourquoi')}${ul(['Plus de clients assis : grande salle. Service plus rapide : comptoir.', 'Plus de tonneaux : cave. Plus d’employés : dortoir.', 'Lits payants : chambre d’hôtes. Ambiance : scène et barde.', 'Moins cher au quotidien : herboristerie, fournil, cabinet du tavernier (taxe).'])}
${h('Le dehors')}${ul(['Le décor donne des bonus durables. La façade attire de la renommée chaque jour.', 'Les grands chantiers du bourg coûtent très cher : ce sont les achats de fin de partie.', 'Le bouton maison (ou F) montre la taverne de dehors.'])}
<p class="note">Une grande maison coûte cher à entretenir chaque soir : ne bâtissez pas ce qui ne sert à rien.</p>`],

    ['L’équipe', () => `${ul(['Le serveur sert, le brasseur brasse, le cuisinier cuisine, le valet nettoie, le barde joue, le garde calme les bagarres.', 'Brasseur, cuisinier et barde ont besoin de leur salle. Un dortoir permet d’embaucher davantage.', 'Le talent (1 à 5) compte beaucoup, surtout pour le brasseur : formez-le, une leçon par jour.', 'Le moral baisse chaque soir. Un dortoir aide ; un banquet le remonte. Sous 30 on travaille mal, très bas on démissionne.', 'Ne manquez jamais un salaire : le moral s’effondre.'])}`],

    ['Clients et renommée', () => `${h('Pourquoi ils partent')}${ul(['Faute de bière : la cave est vide ou la carte ne leur plaît pas.', 'Faute de place : une salle de plus, ou améliorez-la.', 'Trop d’attente : un serveur, un meilleur comptoir.', 'Saleté : touchez les taches, ou embauchez un valet.'])}
${h('En direct')}${ul(['Une bagarre se calme en la touchant trois fois.', 'Un voleur s’attrape d’un toucher ; le coffre et l’épée limitent les dégâts.'])}
${h('La renommée')}${ul(['Un client content en donne, un client mécontent en retire.', 'Il y a un plafond par jour, affiché sous les objectifs : au-delà, presque rien. Inutile de tout forcer en un soir.', 'La façade et les récompenses de chapitre ne comptent pas dans ce plafond.', 'La renommée fait venir des clients plus riches et débloque des choses.'])}`],

    ['Les spécialités', () => `<p>Au chapitre 3, vous choisissez une spécialité pour toute la partie. ${S() && Voies.nom() ? `La vôtre : <b>${Voies.nom()}</b>.` : ''}</p>${Object.values(VOIES).map(v => `${h(v.name)}${ul(v.gains)}<p class="note">${v.pour}</p>`).join('')}
${h('Comment choisir')}${ul(['Vous aimez agrandir et loger : l’auberge.', 'Vous aimez chercher des recettes : la brasserie, qui aide aussi les contrats et les concours.', 'Vous aimez les dés et le risque : le repaire. Prévoyez un garde.'])}`],

    ['Contrats, concours et fêtes', () => `${h('Contrats (chapitre 4)')}${ul(['On vous commande des tonneaux pleins, d’une qualité minimale, avant une date.', 'Manqué : un dédit à payer, de la renommée perdue, et le client boude dix jours. Ne signez que si la bière est à portée.', 'Retirez la bière commandée de la carte pour que la salle ne la boive pas.'])}
${h('Concours du comté, chaque semaine')}${ul(['Inscrivez un tonneau plein. La qualité compte le plus, puis la valeur de la bière, puis le goût recherché cette semaine.', 'La première place rapporte une coupe, de l’argent, de la renommée et un point de savoir.'])}
${h('Soirées à thème et fêtes')}${ul(['Une soirée à thème, de temps en temps, remplit la salle : gardez des tonneaux pour elle.', 'Les fêtes de saison viennent toutes seules.'])}`],

    ['Gens et secrets', () => `${h('Les habitués')}<p>Servez-leur une bière qu’ils aiment et offrez-leur une tournée. Au troisième cœur, ils accordent un avantage pour toujours.</p>
${h('Les expéditions (chapitre 3)')}<p>Jusqu’à trois aventuriers. Vivres et tonneau augmentent les chances. Ils rapportent de l’argent et des reliques aux effets permanents.</p>
${h('Les dés')}<p>Trois parties par jour, premier à 1 500. Sachez vous arrêter : un lancer sans point perd tout le tour.</p>
${h('Les rumeurs')}<p>Vos clients bavardent. Dépensez leurs potins : plus de monde, des denrées à moitié prix, de la renommée, une fouille ou un indice de recette.</p>
${h('Les savoirs')}<p>Points gagnés avec les découvertes, les chapitres, les coupes et les reliques. Ils sont définitifs : « Cuve bien pleine » et « Bancs rembourrés » sont de bons premiers choix.</p>`],

    ['Le chemin, chapitre par chapitre', () => [
      chapitre(0, ['Suivez « La première semaine » et ne visez rien d’autre.']),
      chapitre(1, ['Bâtissez la cuisine et embauchez un cuisinier dès que possible.', 'Goûtez des essais pour trouver les nouvelles bières.']),
      chapitre(2, ['Choisissez votre spécialité, puis montez des chambres d’hôtes.', 'Améliorez la cave avant de manquer de place.']),
      chapitre(3, ['Formez le brasseur : contrats et découvertes en dépendent.', 'Ne signez qu’un contrat que vous pouvez déjà tenir.']),
      chapitre(4, ['La Réserve du Roi doit être brassée avec soin : meilleur brasseur, brasserie au niveau 3, et retirez-la de la carte.', 'Économisez : suspendez les achats d’embellissement.', 'Le soir venu, le roi arrive à 19 h : gardez une place libre.']),
      `<div class="etape">${h('Ensuite : le second acte')}<p>Une taverne rivale ouvre. Coupes du concours, nouvelles salles, fêtes de saison et une dernière légende à écrire.</p></div>`
    ].join('')],

    ['Quand ça va mal', () => `${ul(['<b>Plus d’argent</b> : vendez un tonneau en gros, ou démolissez une salle inutile (vous récupérez une partie de son prix).', '<b>L’usurier</b> (Affaires, Comptes) prête 300 deniers, à rendre 390 sous sept jours.', '<b>Quatre soirs de dettes</b> d’affilée : la taverne est saisie. Les premiers jours, votre grand-tante vous dépanne.', '<b>Des pertes chaque soir</b> : trop d’employés ou de salles pour vos clients. Allégez.', '<b>La renommée stagne</b> : lisez « ce qui a freiné le contentement » dans le bilan et réglez la première ligne.', '<b>Gardez une copie</b> : « Mes parties », puis « Voir le code ».'])}`]
  ];

  return {
    n: 0, total: PAGES_GUIDE.length,
    show(i = this.n) {
      this.n = clamp(i | 0, 0, PAGES_GUIDE.length - 1); UI.cur = null;
      const [titre, corps] = PAGES_GUIDE[this.n], nav = PAGES_GUIDE.map(([t], k) => `<button class="${k === this.n ? 'on' : ''}" data-a="guide:${k}" aria-pressed="${k === this.n}">${t}</button>`).join('');
      UI.modal(`<div class="sheet guide" role="dialog" aria-label="Aide-mémoire"><div class="hd"><div class="pt">${UI.ico('book', 56)}</div><h2>Aide-mémoire</h2></div><nav class="sommaire">${nav}</nav><section><h3 class="titre">${titre}</h3>${corps()}</section><div class="row pied"><button class="btn alt" data-a="guide:${this.n - 1}" ${this.n ? '' : 'disabled'}>Précédent</button><button class="btn alt" data-a="ok">Fermer</button><button class="btn" data-a="guide:${this.n + 1}" ${this.n < PAGES_GUIDE.length - 1 ? '' : 'disabled'}>Suivant</button></div></div>`);
      const b = document.querySelector('#modal .sommaire .on'); if (b) b.focus({ preventScroll: true });
    }
  };
})();

ACT.guide = i => Guide.show(+i);
