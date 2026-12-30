// Voyageurs de légende : treize figures originales (plusieurs en clin d’œil parodique à des héros connus), annoncées sur la route, avec une réplique, un effet ou une petite quête.
// État persistant : Sim.S.visiteurs (JSON pur). Branchements : Visiteurs.base / load / nouveauJour / tick (voir CONTRAT-v9).
const Visiteurs = (() => {
  const GRAINE = 5; // même visage à chaque passage
  const bien = p => p && p.drinks > 0 && p.sat >= 55;
  const dire = (t, ton) => { if (typeof UI !== 'undefined' && UI.toast && typeof document !== 'undefined') UI.toast(t, !!ton, 'voyageur'); };
  const don = fx => Sim.apply(fx);
  const SOMBRES = ['brune', 'noire', 'fumee', 'rouge', 'ambree'];

  /* nom, titre, ce qu'on voit venir, récit à l'arrivée, répliques à table, deux choix, effet sur place (ici) et au départ (depart) */
  const GENS = {
    v_petit: {
      nom: 'Prunelle Secondéjeuner', titre: 'des Collines-Creuses', purse: 1.1, likes: ['cervoise', 'blonde', 'petite'], food: 1, bed: 0, fame: 2,
      si: () => Sim.ofType('cuisine').length > 0, // inutile de l’affamer sans cuisine
      signe: 'Une toute petite voyageuse, pieds nus, renifle déjà l’odeur de votre cuisine.',
      texte: '« Onze lieues sans une miette ! Je prendrai un repas, puis un second. Le premier pour la route passée, le second pour la route à venir. » <i>Servez-lui deux plats avant son départ.</i>',
      repliques: ['Et le second service ?', 'Chez nous, on goûte deux fois.', 'Des bottes ? Pour quoi faire ?', 'Ça manque de beurre, à peine.'],
      choix: [['Lui promettre deux belles assiettes', 'Ses yeux brillent. Elle noue déjà sa serviette.', {}], ['Lui glisser un quignon en attendant', '« Ceci ne compte pas comme un repas », précise-t-elle, la bouche pleine.', { renown: 1 }]],
      ici(S, p, V) { const mange = p.held === 'eat' && p.st === 'consume'; if (mange && !V.table) { V.repas++; if (V.repas === 1) p.food = true; } V.table = mange; },
      depart(S, p, V) { if (V.repas >= 2) { don({ renown: 6, items: { epices: 3, miel: 3 } }); dire('Prunelle, repue, laisse un panier de miel et d’épices : « La meilleure table à dix lieues ! »'); } else dire('Prunelle repart le ventre à moitié vide. Il lui fallait deux plats.', 1); }
    },
    v_mage: {
      nom: 'L’Itinérant Gris', titre: '', purse: 1.3, likes: ['brune', 'hydromel', 'gruit', 'triple'], food: .6, bed: 0, fame: 3,
      signe: 'Une lanterne allumée en plein jour avance sur le chemin…',
      texte: 'Un vieil homme couvert de mousse s’arrête sur le seuil. « J’ai oublié ce que je cherchais. Une chope m’aidera sûrement à ne plus y penser… à moins que ce ne soit vous ? »',
      repliques: ['Ma lanterne a soif, elle aussi.', 'J’ai connu ce chêne tout petit.', 'Où ai-je mis ce siècle ?', 'La mousse, voilà une amie fidèle.', 'Je suis un peu magicien. Surtout un peu.', 'J’itinère, donc je suis.'],
      choix: [['Lui offrir la première tournée (8 d.)', 'Il trace trois signes dans la mousse de sa chope. Vous comprenez soudain quelque chose au brassage.', { coins: -8 }, S => Sim.gainSavoir(1)], ['L’écouter radoter', 'Ses histoires n’ont ni queue ni tête, mais la salle en redemande.', { renown: 3 }]],
      depart(S, p) { if (bien(p)) { Sim.gainSavoir(1); dire('L’Itinérant Gris a oublié son carnet sur la table : +1 savoir.'); } }
    },
    v_forge: {
      nom: 'Gudule', titre: 'Tapefort', purse: 1.35, likes: SOMBRES, food: .7, bed: .3, fame: 2.5,
      signe: 'On entend tinter des outils : une forgeronne naine descend de la montagne.',
      texte: '« Vos cercles de tonneaux font pitié. Servez-moi une bière sombre qui tienne au ventre, et je vous les remets d’aplomb. » <i>Il lui faut une brune, une noire, une rouge, une ambrée ou une fumée.</i>',
      repliques: ['Une bière claire ? Jamais.', 'Ce gond grince, je le note.', 'Chez moi on trinque au marteau.', 'Sombre et épaisse, merci.'],
      choix: [['« Marché conclu ! »', 'Elle crache dans sa paume et vous serre la main à la broyer.', {}], ['Lui montrer d’abord la charnière de la porte', 'Trois coups de marteau : la porte se tait pour la première fois depuis des années.', { renown: 2 }]],
      depart(S, p) { if (bien(p) && SOMBRES.includes(p.style)) { don({ coins: 70, renown: 4 }); dire('Gudule a recerclé la cave et payé la différence : « Voilà de la bière ! »'); } else dire('Gudule grommelle : pas de bière assez sombre à son goût.', 1); }
    },
    v_errant: {
      nom: 'Sire Gaspard Moulinavent', titre: 'de la Marmite', purse: .8, likes: ['petite', 'cervoise', 'cidree'], food: .8, bed: .4, fame: 2,
      signe: 'Un chevalier errant approche, une marmite en guise de heaume.',
      texte: '« Oyez ! J’ai défié trois moulins, une oie et un percepteur. Tant que je suis sous votre toit, nulle bagarre n’y vivra ! »',
      repliques: ['En garde, saucisson !', 'Mon heaume a mijoté de grandes soupes.', 'L’oie avait triché.', 'Pour l’honneur et le potage !'],
      choix: [['L’adouber « champion de la maison »', 'Il en pleure sous sa marmite. Toute l’équipe applaudit.', { moral: 6 }], ['Lui demander le récit de l’oie', 'La salle rit jusqu’aux larmes. On en parlera au marché.', { renown: 4 }]],
      ici(S) { const b = S.brawls[0]; if (b) { Sim.endBrawl(b, true); dire('Sire Gaspard Moulinavent brandit sa louche : la bagarre s’arrête net !'); } },
      depart(S, p) { if (bien(p)) { don({ renown: 3 }); dire('Sire Gaspard Moulinavent repart chanter vos louanges aux moulins.'); } }
    },
    v_rodeur: {
      nom: 'Rémi Capuche', titre: 'des Friches', purse: 1.1, likes: ['amere', 'brune', 'noire'], food: .5, bed: .6, fame: 2,
      signe: 'Un homme encapuchonné, crotté jusqu’aux genoux, surveille la lisière avant d’entrer.',
      texte: '« Une table au fond, dos au mur. Les coupe-bourses de la forêt ont appris à me contourner : tant que je bois ici, aucun ne sortira avec votre or. »',
      repliques: ['Deux loups à la lisière, ce matin.', 'Je dors d’un œil.', 'La pluie sera là avant la nuit.', 'Ne prononcez pas mon nom trop haut.'],
      choix: [['Payer une ronde sur la route (20 d.)', 'Il repart faire le tour des fossés. Les marchands arrivent plus sereins.', { coins: -20, fav: { guilde: 6, couronne: 4 } }], ['Le laisser en paix dans son coin', 'Il vous adresse un bref signe de tête : chez lui, c’est une embrassade.', { renown: 1 }]],
      ici(S) { for (const v of S.patrons) if (v.kind === 'voleur' && !v.gone && v.x > -60) { Sim.catchThief(v); dire('Rémi Capuche attrape un voleur par le col !'); break; } },
      depart(S, p) { if (bien(p)) { don({ items: { viande: 6 }, renown: 2 }); dire('Rémi Capuche vous laisse le gibier de sa chasse.'); } }
    },
    v_moine: {
      nom: 'Frère Loupiot', titre: 'Œil-de-Lynx', purse: 1, likes: ['triple', 'blanche', 'petite'], food: .4, bed: .5, fame: 2,
      signe: 'Un moine enquêteur arrive, loupe au poing, le nez sur les ornières.',
      texte: '« Une empreinte, une miette, une tache de cire… tout parle à qui regarde. Tiens ! Votre fournisseur vous a compté deux fois le même sac. »',
      repliques: ['Élémentaire, dirait mon prieur.', 'Cette tache date de mardi.', 'Vous avez un chat, et il vole.', 'Qui a fini le fromage ?'],
      choix: [['Le laisser éplucher vos comptes', 'Il retrouve quelques deniers égarés entre deux lignes.', { coins: 45 }], ['Lui confier le mystère des chopes disparues', '« Le coupable est… derrière le tonneau. » On y retrouve douze chopes et votre réputation d’honnêteté.', { renown: 4, moral: 3 }]],
      depart(S, p) { if (bien(p)) { Sim.gainSavoir(1); dire('Frère Loupiot laisse ses notes sur le houblon : +1 savoir.'); } }
    },
    v_elfe: {
      nom: 'Elfie', titre: 'Delarc', purse: 1.6, likes: ['hydromel', 'blanche', 'blonde', 'mai'], food: .35, bed: .4, fame: 3,
      signe: 'Les oiseaux se taisent : une archère aux oreilles pointues sort des bois.',
      texte: '« Votre fumée monte droit, c’est bon signe. J’ai cent quarante ans et je n’ai pas encore goûté un hydromel qui me fasse oublier l’hiver. »',
      repliques: ['Vos poutres se souviennent de la forêt.', 'Doucement, rien ne presse.', 'Ce luth est un peu faux.', 'Le miel dit d’où il vient.'],
      choix: [['Lui demander une démonstration d’arc', 'La flèche traverse le trou d’un beignet à trente pas. La salle retient son souffle, puis hurle.', { renown: 5 }], ['Lui promettre une table au calme', 'Elle s’assied sans un bruit.', {}]],
      depart(S, p) { if (bien(p)) { don({ items: { miel: 6 }, renown: p.style === 'hydromel' ? 8 : 2 }); dire(p.style === 'hydromel' ? 'Elfie a oublié l’hiver : « Je le dirai à mon peuple. » Du miel vous attend.' : 'Elfie laisse un rayon de miel sauvage sur la table.'); } }
    },
    v_traque: {
      nom: 'Gertrude', titre: 'Tranchegoule', purse: 1.25, likes: ['noire', 'rouge', 'dragon', 'amere'], food: .8, bed: .5, fame: 2.5,
      signe: 'Une chasseuse de monstres traîne son épieu jusqu’à votre porte.',
      texte: '« Gobelins de cave, vouivres de puits, belle-mère de meunier : je les fais tous déguerpir. Vous n’entendez pas gratter, sous vos pieds ? »',
      repliques: ['Jamais dos à la porte.', 'La dernière vouivre mordait moins.', 'Du sel sur le seuil, croyez-moi.', 'Ça, ce n’était pas un rat.'],
      choix: [['La faire descendre à la cave (20 d.)', 'Vacarme, jurons, silence. Elle remonte : « Propre. » La salle aussi, par la même occasion.', { coins: -20, items: { viande: 8 }, renown: 3 }, S => { S.dirt.length = 0; }], ['« Ce ne sont que des souris. »', '« Ils disent tous ça. » Elle hausse les épaules.', {}]],
      depart(S, p) { if (bien(p)) { don({ renown: 4 }); dire('Gertrude cloue une griffe au linteau : la maison est réputée sûre.'); } }
    },
    v_veilleur: {
      nom: 'Gaston Glagla', titre: 'veilleur du Mur-de-Givre', purse: .95, likes: ['fumee', 'brune', 'imperiale', 'noire'], food: .9, bed: .7, fame: 2,
      signe: 'Un homme couvert de givre arrive du Nord, bien que l’air soit doux.',
      texte: '« Là-haut, le Mur de glace fume dès l’aube, et personne ne sait ce qui souffle derrière. » À son récit, toute la salle se sent la gorge sèche.',
      repliques: ['Ici, au moins, mes doigts plient.', 'La nuit là-haut n’a pas de fond.', 'Encore une, contre le froid.', 'Gardez toujours du bois sec.'],
      choix: [['L’installer près du feu', 'Le givre de sa barbe goutte dans sa chope. Les clients se serrent pour l’écouter.', { renown: 3 }], ['Envoyer des vivres au Mur (30 d.)', 'La Couronne apprend que vous n’oubliez pas ses veilleurs.', { coins: -30, fav: { couronne: 12 } }]],
      ici(S, p) { for (const o of S.patrons) if (o !== p && !o.givre && o.seat) { o.givre = 1; o.want++; o.sat = Math.min(100, o.sat + 3); } },
      depart(S, p) { if (bien(p)) { don({ fav: { couronne: 4 } }); dire('Gaston Glagla remonte au Nord, réchauffé.'); } }
    },
    v_exil: {
      nom: 'Aubéric Sanfief', titre: 'l’Héritier sans Terre', purse: 1.5, likes: ['royale', 'triple', 'ambree', 'rouge'], food: .7, bed: .8, fame: 4,
      signe: 'Un homme trop bien élevé pour ses bottes trouées demande son chemin.',
      texte: '« Un trône m’attend, quelque part, sous quelqu’un d’autre. Faites-moi crédit ce soir, et la couronne vous le rendra au centuple… dans quelques jours. »',
      repliques: ['Un jour, je boirai dans l’or.', 'Mon oncle tient mal son sceptre.', 'Appelez-moi… Aubin. Pour l’instant.', 'Trois cents lances, et j’y serais.'],
      choix: [['Lui faire crédit (30 d.)', 'Il grave son sceau sur votre comptoir : « Je n’oublie jamais une dette. »', { coins: -30 }, S => { S.visiteurs.dette = S.day + 4; }], ['« Ici, on paie comptant. »', 'Il sourit et pose une vieille pièce à son effigie.', { coins: 10 }]],
      depart(S, p) { if (bien(p)) dire('Aubéric Sanfief part au matin, l’épée au côté et le regard vers la capitale.'); }
    },
    v_beau: {
      nom: 'Beau Romir', titre: 'capitaine du Cor Fêlé', purse: 1.5, likes: ['amere', 'brune', 'blonde'], food: .7, bed: .4, fame: 2.5,
      signe: 'Un cor sonne très faux sur la route : un capitaine très, très bien coiffé approche.',
      texte: '« Aubergiste, quelle chope ! Je ne fais que la regarder. La tenir un instant. La garder pour la nuit. Elle m’appelle… » <i>Surveillez votre vaisselle.</i>',
      repliques: ['Mon profil gauche est le meilleur.', 'Je souffle dans mon cor, et il fait « pouet ».', 'Cette chope me parle. Elle dit « garde-moi ».', 'Mon père préfère mon frère. Moi, je préfère la brune.', 'On ne boit pas simplement une bière : on la mérite, puis on en reprend.'],
      choix: [['Lui laisser la chope en souvenir (12 d.)', 'Il pleure de joie sans décoiffer une mèche, et vante votre maison à toute la caserne.', { coins: -12, renown: 6 }], ['Lui reprendre la chope des mains', 'Il tire, vous tirez. « Merci… Je n’étais plus moi-même. J’étais encore plus beau. »', { moral: 5 }]],
      depart(S, p) { if (bien(p)) { don({ coins: 45 }); dire('Beau Romir paie double : il s’est trompé en comptant, trop occupé à se recoiffer.'); } }
    },
    v_apprenti: {
      nom: 'Harry Cover', titre: 'apprenti sorcier', purse: .9, likes: ['petite', 'cidree', 'blanche', 'blonde'], food: .9, bed: .3, fame: 2,
      signe: 'Une chouette se cogne au volet. Derrière elle arrive un apprenti armé d’une baguette… de pain ?',
      texte: '« On m’a renvoyé de l’école de sorcellerie : j’avais changé le directeur en haricot. Vert. Il boude encore. Vous n’auriez pas une bière douce et un coin discret ? »',
      repliques: ['Abracadabière !', 'Ma baguette est un peu rassise.', 'Ma chouette a voté contre ce tabouret.', 'La magie, c’est un doigt de talent et trois bras d’excuses.', 'Je retiens toutes les formules. Sauf celle qui annule.'],
      choix: [['Lui demander un tour', '« Abracadabière ! » Toutes les chopes se remplissent… de bouillon. La salle crie quand même au miracle.', { renown: 5 }], ['Lui confisquer la baguette', 'C’était bien du pain. Il était délicieux.', { moral: 6 }]],
      depart(S, p) { if (bien(p)) { don({ items: { epices: 4 } }); dire('Harry Cover change un torchon en sac d’épices. Par accident, évidemment.'); } }
    },
    v_perce: {
      nom: 'Sire Perce-Oreille', titre: 'de la Table Bancale', purse: 1.2, likes: ['petite', 'cervoise', 'blonde', 'mai'], food: .8, bed: .4, fame: 2.2,
      signe: 'Un chevalier demande si c’est bien ici, le bout du monde. Il a dû rater un carrefour.',
      texte: '« Le Graal, on m’a dit : c’est une coupe. J’ai dit d’accord. Depuis, je goûte dans toutes les coupes, pour être sûr. Une seule fois ne suffit jamais à être sûr. »',
      repliques: ['C’est pas le Graal. J’en reprends une pour vérifier.', 'J’ai compris. Non. Si. Non.', 'On m’a dit « à droite ». La mienne ou la vôtre ?', 'Notre table ronde avait trois pieds. D’où les disputes.', 'Je suis pas idiot, je suis parti avant la fin de l’explication.'],
      choix: [['Jurer que sa chope est le Graal', 'Il l’embrasse, la range dans son sac et la paie au prix d’une relique.', { coins: 60, renown: -2 }], ['Lui expliquer les règles des dés', 'Trois heures plus tard, il a inventé les siennes. La salle y joue encore.', { renown: 5, moral: 3 }]],
      depart(S, p) { if (bien(p)) { don({ renown: 5 }); dire('Perce-Oreille repart chercher ailleurs : « Le vôtre était le meilleur des faux. »'); } }
    },
    v_dragees: {
      nom: 'Dame Nérisse', titre: 'mère des Dragées', purse: 1.6, likes: ['hydromel', 'rouge', 'cidree', 'mai'], food: .6, bed: .6, fame: 3,
      signe: 'Une confiseuse approche, sa charrette de sucreries devant elle et un lézard sur l’épaule.',
      texte: '« Je suis Nérisse, née sous une averse, première de ce nom, confiseuse des sept marchés, briseuse de pots de miel, gardienne du lézard Grillon… et j’ai très soif. »',
      repliques: ['Grillon ! On ne crache pas sur les nappes.', 'J’ai affranchi trois sacs de sucre.', 'Mon titre est long. Ma patience, moins.', 'Une dragée ? C’est offert. Deux deniers.', 'Il grandira. En attendant, il allume les chandelles.'],
      choix: [['Laisser le lézard ranimer le feu', 'La flambée repart, les sourcils du cuisinier aussi. La salle applaudit le « dragon ».', { renown: 6 }], ['Offrir des dragées à l’équipe (15 d.)', 'Tout le monde colle un peu, mais tout le monde sourit.', { coins: -15, moral: 10 }]],
      depart(S, p) { if (bien(p)) { don({ items: { miel: 8 } }); dire('Dame Nérisse laisse un pot de miel, brisé avec beaucoup de soin.'); } }
    },
    v_tyrelire: {
      nom: 'Messire Tyrelire', titre: 'conseiller à la grande soif', purse: 1.8, likes: ['rouge', 'ambree', 'triple', 'royale'], food: .7, bed: .7, fame: 3,
      signe: 'Un petit seigneur descend de litière, un gros livre sous un bras, une outre vide sous l’autre.',
      texte: '« J’ai conseillé trois rois. Deux m’ont écouté. Le troisième a préféré son bouffon, qui règne désormais fort bien. Un conseil ? Il coûte une chope. »',
      repliques: ['Une dette payée vaut deux châteaux.', 'Ma sœur m’écrit chaque semaine. Des factures.', 'Je lis à table : la bière ne se vexe jamais.', 'Vous bâillez ? C’était mon meilleur argument.', 'Ma famille est compliquée. Mon ardoise, très simple.'],
      choix: [['Payer son conseil (10 d.)', '« Achetez bas, vendez haut, et n’épousez jamais un percepteur. » Étonnamment instructif.', { coins: -10 }, S => Sim.gainSavoir(1)], ['Le défier aux devinettes', 'Vous perdez les trois. La salle adore vous voir perdre.', { renown: 5 }]],
      depart(S, p) { if (bien(p)) { don({ coins: 70 }); dire('Messire Tyrelire règle son ardoise et y ajoute « les intérêts de la bonne conversation ».'); } }
    },
    v_gerard: {
      nom: 'Gérard de Rive', titre: 'chasseur de bestioles', purse: 1.3, likes: ['amere', 'noire', 'fumee', 'brune'], food: .8, bed: .5, fame: 2.5,
      signe: 'Un chasseur de monstres descend de cheval à reculons, un filet à l’épaule.',
      texte: '« Goule, stryge ou belette, c’est le même tarif. J’ai déjà repéré un monstre : petit, velu, installé près de votre garde-manger. » <i>Il parle du chat.</i>',
      repliques: ['Une belette, c’est un dragon qui fait des économies.', 'Mon cheval s’appelle Cheval. Il n’a pas d’avis.', 'Je ne souris pas, je digère.', 'Loup-garou : double tarif les soirs de lune.', 'Hier j’ai terrassé une oie. Elle reste très contestée.'],
      choix: [['Signer le contrat (15 d.)', 'Il revient couvert de farine : « Elle s’est défendue. » Le garde-manger n’a jamais été si propre.', { coins: -15, items: { viande: 6 } }, S => { S.dirt.length = 0; }], ['Lui présenter le chat', 'Longue négociation. Le chat conserve son territoire et gagne un coussin.', { renown: 3 }]],
      depart(S, p) { if (bien(p)) { don({ renown: 4 }); dire('Gérard de Rive inscrit votre maison sur sa liste des lieux « sans monstre notable ».'); } }
    }
  };
  // Gérard de Rive, Dame Nérisse et Messire Tyrelire ne passent plus : les rencontres (cahier V3) ont leurs propres versions.
  // Leur fiche reste pour les parties où l'un d'eux est attablé.
  const ORDRE = ['v_petit', 'v_mage', 'v_beau', 'v_forge', 'v_apprenti', 'v_errant', 'v_perce', 'v_rodeur', 'v_moine', 'v_elfe', 'v_traque', 'v_veilleur', 'v_exil'];

  // types de clients (jamais tirés au hasard) et fenêtres d'arrivée
  for (const k of Object.keys(GENS)) {
    const g = GENS[k];
    PATRONS[k] = { name: /^(Tapefort|Delarc|Tranchegoule|Œil)/.test(g.titre) ? g.nom + ' ' + g.titre : g.nom, renown: 1e9, weight: 0, purse: g.purse, likes: g.likes, food: g.food, bed: g.bed, fame: g.fame, legende: true };
    if (typeof GAME_EVENTS !== 'undefined') GAME_EVENTS.push({
      id: 'leg_' + k, title: g.titre ? g.nom + (/^(le |l’|veilleur|Œil|capitaine|mère|apprenti|conseiller|chasseur)/.test(g.titre) ? ', ' : ' ') + g.titre : g.nom, icon: 'voyageur', look: { kind: k, seed: GRAINE }, cond: () => false, text: g.texte,
      choices: g.choix.map(([label, text, fx, visite]) => ({ label, needCoins: fx.coins < 0 ? -fx.coins : 0, out: [{ p: 1, text, fx }], visite }))
    });
  }
  const choisir = Sim.choose.bind(Sim);
  Sim.choose = c => { if (c.visite) c.visite(Sim.S); return choisir(c); };

  const neuf = S => ({ prochain: Math.max(2, S.day + 1), rang: 0, attendu: '', a: 0, k: '', pid: 0, salue: false, repas: 0, table: false, dette: 0, vus: {} });

  function finir(S, p) {
    const V = S.visiteurs, g = GENS[V.k];
    if (g && g.depart && p && (p.drinks || p.spent)) g.depart(S, p, V); else if (g && p) dire(g.nom + ' repart sans avoir été servi.', 1);
    V.k = ''; V.pid = 0;
  }

  return {
    GENS,
    base(S) { S.visiteurs = neuf(S); },
    load(S) { S.visiteurs = Object.assign(neuf(S), S.visiteurs || {}); },
    nouveauJour() {
      const S = Sim.S, V = S.visiteurs || (S.visiteurs = neuf(S));
      if (V.k) finir(S, S.patrons.find(p => p.id === V.pid));
      if (V.dette && S.day >= V.dette) { V.dette = 0; don({ coins: 240, renown: 10, fav: { couronne: 10 } }); dire('Un héraut apporte une bourse scellée : Aubéric Sanfief a repris son fief, et il paie sa dette au centuple (ou presque) !'); }
      if (S.day >= V.prochain && !V.attendu) { while (GENS[ORDRE[V.rang % ORDRE.length]].si && !GENS[ORDRE[V.rang % ORDRE.length]].si()) V.rang++; V.attendu = ORDRE[V.rang % ORDRE.length]; V.a = 600 + (Math.random() * 420 | 0); }
    },
    tick() {
      const S = Sim.S, V = S.visiteurs; if (!V) return;
      if (V.attendu && !V.k && S.day >= V.prochain && S.min >= V.a && S.min < 1320 && !(S.tuto >= 0) && Sim.open()) {
        const k = V.attendu, p = Sim.spawn(k); p.seed = GRAINE; p.want = Math.max(2, p.want); p.sp = 30; p.sat = 62;
        if (!p.seat) { const c = S.patrons.find(o => o !== p && o.seat && o.drinks && o.kind !== 'roi' && (o.st === 'consume' || o.st === 'think')); if (c) { p.seat = c.seat; Sim.leave(c); } } // on se serre pour les hôtes de marque
        Object.assign(V, { k, pid: p.id, attendu: '', salue: false, repas: 0, table: false, rang: V.rang + 1, prochain: S.day + (Math.random() < .35 ? 1 : 2) }); V.vus[k] = (V.vus[k] || 0) + 1;
        dire(GENS[k].signe); if (typeof Sound !== 'undefined' && Sound.play) Sound.play('event');
        return;
      }
      if (!V.k) return;
      const p = S.patrons.find(o => o.id === V.pid), g = GENS[V.k];
      if (!p || p.st === 'leave' || p.st === 'bed') return finir(S, p);
      if (!V.salue && p.x > -150) { V.salue = true; S.queue.push({ type: 'event', id: 'leg_' + V.k }); }
      if (g.ici) g.ici(S, p, V);
    },
    // réplique du voyageur quand il parle à table (utilisé par vie.js)
    ligne(p) { const g = GENS[p.kind]; return g && p.st !== 'wait' ? g.repliques[Math.random() * g.repliques.length | 0] : ''; }
  };
})();
