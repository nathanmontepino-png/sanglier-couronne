// Événements narratifs et cris du crieur. Le coût d'un choix est toujours dans fx ; needCoins/needItem ne sont que des conditions.
const GAME_EVENTS = [
  // ---------- Animaux ----------
  { id: 'cygne_espion', title: 'Un client trop curieux', icon: 'cygne', look: { kind: 'marchand', seed: 91 }, w: 9, once: true, cond: S => S.chapter >= 5,
    text: 'Il commande de l’eau, compte les tabourets et note tout. Une plume blanche dépasse de sa manche. Le Cygne d’Argent vous observe.',
    choices: [
      { label: 'Lui dicter de fausses recettes', out: [{ p: .7, text: 'Le Cygne sert désormais une bière au navet. Le bourg en rit encore.', fx: { renown: 14 } }, { p: .3, text: 'Le navet plaît. Personne ne comprend, vous le premier.', fx: { renown: -5 } }] },
      { label: 'Lui offrir une vraie chope', out: [{ p: 1, text: 'Il pleure un peu, range sa plume et demande s’il peut revenir pour lui-même.', fx: { renown: 7, fav: { guilde: 4 } } }] },
      { label: 'Le faire raccompagner', needRole: 'garde', out: [{ p: 1, text: 'Votre garde le porte jusqu’au Cygne, comme un paquet. Avec un reçu.', fx: { renown: 10, moral: 4 } }] }] },
  { id: 'cygne_debauche', title: 'Une offre sur papier parfumé', icon: 'cygne', look: null, w: 8, once: true, cond: S => S.chapter >= 5 && S.staff.length > 4,
    text: 'Le Cygne d’Argent écrit à toute votre équipe : double salaire, tablier de soie, et interdiction de rire. On vous regarde.',
    choices: [
      { label: 'Offrir une prime à chacun', needCoins: 200, out: [{ p: 1, text: 'La lettre finit sous un pied de table bancal. Enfin utile.', fx: { coins: -200, moral: 18 } }] },
      { label: 'Lire la lettre à voix haute, avec l’accent', out: [{ p: .75, text: 'Fou rire général. Personne ne part.', fx: { moral: 8 } }, { p: .25, text: 'Certains ont surtout retenu « double salaire ».', fx: { moral: -10 } }] }] },
  { id: 'cygne_ivre', title: 'Le patron d’en face', icon: 'cygne', look: { kind: 'noble', seed: 77 }, w: 6, once: true, cond: S => S.chapter >= 6,
    text: 'Le patron du Cygne d’Argent entre incognito, sous un chapeau à cygne. Il goûte, repose la chope, et soupire comme un soufflet.',
    choices: [
      { label: 'S’asseoir et trinquer avec lui', out: [{ p: 1, text: 'Il avoue détester les nappes blanches. Vous échangez vos secrets, en gardant les meilleurs.', fx: { hint: true, renown: 8 } }] },
      { label: 'Lui compter triple', out: [{ p: 1, text: 'Il paie sans regarder. Son chapeau, lui, semble vexé.', fx: { coins: 90 } }] }] },
  { id: 'cheval_boit', title: 'Le cheval a soif', icon: 'ecurie', look: null, w: 7, once: false, cond: S => S.rooms.some(r => r.type === 'ecurie'),
    text: 'Un destrier a passé la tête par la porte de la cave et vidé un seau de bière. Il en redemande, et son chevalier trouve cela très drôle.',
    choices: [
      { label: 'Lui servir un second seau', out: [{ p: .6, text: 'Le cheval chante. On vient de trois villages pour l’entendre.', fx: { renown: 12, crowd: 1.3 } }, { p: .4, text: 'Le cheval s’endort en travers de la porte. Trois heures.', fx: { crowd: .7, dirt: 3 } }] },
      { label: 'Présenter la note au chevalier', out: [{ p: 1, text: 'Il paie pour deux et laisse un pourboire au nom du cheval.', fx: { coins: 60 } }] }] },
  { id: 'pain_brule', title: 'Fournée de l’aube', icon: 'four', look: null, w: 7, once: false, cond: S => S.rooms.some(r => r.type === 'four'),
    text: 'Le fournil a cuit soixante miches en forme de sanglier. Une seule ressemble à un sanglier. Les autres ressemblent au bailli.',
    choices: [
      { label: 'Les vendre comme portraits officiels', out: [{ p: .6, text: 'Succès immense. Le bailli en achète deux, flatté.', fx: { coins: 85, fav: { couronne: 3 } } }, { p: .4, text: 'Le bailli n’est pas flatté.', fx: { coins: 40, fav: { couronne: -6 } } }] },
      { label: 'Les donner aux enfants du bourg', out: [{ p: 1, text: 'On croque des baillis dans toutes les rues. Le village vous adore.', fx: { fav: { village: 9 }, renown: 4 } }] }] },
  { id: 'savon', title: 'Mousse contre mousse', icon: 'bains', look: null, w: 7, once: false, cond: S => S.rooms.some(r => r.type === 'bains'),
    text: 'Quelqu’un a versé une chope dans un cuveau des étuves. Le baigneur jure n’avoir jamais eu la peau si douce. D’autres font déjà la queue.',
    choices: [
      { label: 'Inventer le bain de bière', needCoins: 80, out: [{ p: .7, text: 'La noblesse accourt, en ressort collante et ravie.', fx: { coins: 170, renown: 10 } }, { p: .3, text: 'Tout le monde sent la levure jusqu’à dimanche.', fx: { coins: -80, dirt: 4 } }] },
      { label: 'Vider le cuveau, avec regret', out: [{ p: 1, text: 'Vous n’avez pas dit où vous le vidiez. Personne n’a demandé.', fx: { moral: 3 } }] }] },
  { id: 'miracle', title: 'Un cierge qui refuse de s’éteindre', icon: 'chapelle', look: { kind: 'moine', seed: 31 }, w: 6, once: true, cond: S => S.rooms.some(r => r.type === 'chapelle'),
    text: 'Dans votre oratoire, un cierge brûle depuis neuf jours. Frère Bénitier crie au miracle. Votre valet sait qu’il le remplace chaque nuit.',
    choices: [
      { label: 'Laisser croire au miracle', out: [{ p: .65, text: 'Les pèlerins affluent, assoiffés de foi et du reste.', fx: { crowd: 1.5, fav: { eglise: 8 } } }, { p: .35, text: 'L’évêque enquête, trouve le valet, puis la boîte de cierges.', fx: { fav: { eglise: -12 }, renown: -6 } }] },
      { label: 'Dire la vérité', out: [{ p: 1, text: '« Neuf nuits de dévouement, dit le frère, c’en est presque un. »', fx: { fav: { eglise: 5 }, moral: 6 } }] }] },
  { id: 'nains_pari', title: 'Le pari des mineurs', icon: 'barrel', look: { kind: 'nain', seed: 21 }, w: 7, once: false, cond: S => S.renown >= 120,
    text: 'Trois nains parient qu’ils peuvent boire un tonneau sans se lever. Ils ont apporté un coussin, preuve d’un certain professionnalisme.',
    choices: [
      { label: 'Tenir le pari', needCoins: 60, out: [{ p: .45, text: 'Le troisième se lève pour danser. Vous empochez la mise.', fx: { coins: 130, renown: 5 } }, { p: .55, text: 'Ils finissent le tonneau, puis demandent la carte.', fx: { coins: -60, loseBarrels: 1, renown: 6 } }] },
      { label: 'Leur vendre le tonneau', out: [{ p: 1, text: 'Ils paient d’avance, en pépites, en comptant deux fois.', fx: { coins: 75, loseBarrels: 1 } }] }] },
  { id: 'corbeau_poste', title: 'Le corbeau de Mère Lafiole', icon: 'note', look: { kind: 'sorciere', seed: 11 }, w: 6, once: false, cond: S => S.renown >= 190,
    text: 'Le corbeau dépose sur le comptoir un sachet d’herbes, une dent et une note : « Au choix. »',
    choices: [
      { label: 'Prendre les herbes', out: [{ p: 1, text: 'Excellentes herbes. Le corbeau reprend la dent, l’air déçu.', fx: { items: { gruit: 6, epices: 3 } } }] },
      { label: 'Prendre la dent', out: [{ p: .5, text: 'Elle porte chance. Ou alors c’est la vôtre.', fx: { renown: 12, coins: 40 } }, { p: .5, text: 'Elle mord.', fx: { moral: -5 } }] }] },
  { id: 'ambassade', title: 'Affaire d’État', icon: 'crown', look: { kind: 'ambassadeur', seed: 5 }, w: 8, once: true, cond: S => S.renown >= 550,
    text: 'Deux ambassadeurs ennemis ont réservé la même table. Leurs royaumes sont en froid depuis une histoire de fromage.',
    choices: [
      { label: 'Servir un plateau de fromages', needItem: { fromage: 6 }, out: [{ p: .7, text: 'Silence. Puis un rire. La paix est signée sur une nappe.', fx: { renown: 35, coins: 250, items: { fromage: -6 } } }, { p: .3, text: 'Mauvaise idée. Très mauvais fromage.', fx: { brawl: true, items: { fromage: -6 } } }] },
      { label: 'Scier la table en deux', out: [{ p: 1, text: 'Chacun a sa moitié. L’honneur est sauf, la table non.', fx: { coins: -60, renown: 12 } }] }] },
  { id: 'peintre', title: 'Portrait de taverne', icon: 'star', look: { kind: 'noble', seed: 18 }, w: 6, once: true, cond: S => S.renown >= 380,
    text: 'Un peintre célèbre veut immortaliser votre salle. Il lui faut une semaine, de la lumière, et que personne ne bouge.',
    choices: [
      { label: 'Commander le tableau', needCoins: 300, out: [{ p: 1, text: 'Tout le monde a bougé. On dit que c’est ce qui fait le charme de l’œuvre.', fx: { coins: -300, renown: 32 } }] },
      { label: 'Le payer en bière', out: [{ p: .5, text: 'Le tableau est flou, mais sincère.', fx: { loseBarrels: 1, renown: 18 } }, { p: .5, text: 'Il a peint la bière. Seulement la bière.', fx: { loseBarrels: 1, renown: 6 } }] }] },
  { id: 'verger', title: 'Trop de pommes', icon: 'pommes', look: { kind: 'paysan', seed: 64 }, w: 7, once: false, cond: S => S.season === 2,
    text: 'Le verger du père Clovis a débordé. Il pousse une charrette de pommes et une autre de reproches envers son pommier.',
    choices: [
      { label: 'Acheter la charrette', needCoins: 25, out: [{ p: 1, text: 'Les pommes sont belles. Les reproches étaient offerts.', fx: { coins: -25, items: { pommes: 14 } } }] },
      { label: 'Organiser un lancer de pommes', out: [{ p: .6, text: 'Le bourg entier s’y met. Le pommier assiste, impassible.', fx: { crowd: 1.3, dirt: 3, renown: 4 } }, { p: .4, text: 'Le bailli passait par là.', fx: { fav: { couronne: -5 }, renown: 2 } }] }] },
  { id: 'glace', title: 'La rivière a gelé', icon: 'snow', look: { kind: 'bucheron', seed: 44 }, w: 7, once: false, cond: S => S.season === 3,
    text: 'On patine jusqu’au pont. Les pêcheurs creusent des trous, les enfants tombent dedans, et tout le monde a très froid.',
    choices: [
      { label: 'Installer un comptoir sur la glace', out: [{ p: .65, text: 'Bière fraîche garantie. On fait la queue en patins.', fx: { coins: 80, renown: 7 } }, { p: .35, text: 'La glace cède. Le comptoir flotte, c’est déjà cela.', fx: { coins: -50, loseBarrels: 1 } }] },
      { label: 'Offrir de la soupe à tous', needItem: { legumes: 5 }, out: [{ p: 1, text: 'Les pêcheurs vous remercient en poisson.', fx: { items: { legumes: -5, poisson: 8 }, fav: { village: 7 } } }] }] },
  { id: 'meunier', title: 'Le meunier s’ennuie', icon: 'ble', look: { kind: 'paysan', seed: 33 }, w: 7, once: false, cond: S => (S.works || []).includes('moulin'),
    text: 'Votre meunier a moulu tout le grain, puis des noix, puis un sabot oublié. Il demande ce qu’il y a d’autre à moudre.',
    choices: [
      { label: 'Lui confier les épices', out: [{ p: 1, text: 'Toute la vallée éternue. Vos épices n’ont jamais été aussi fines.', fx: { items: { epices: 6 } } }] },
      { label: 'Lui offrir une journée de repos', out: [{ p: 1, text: 'Il la passe à regarder tourner les ailes. Le bourg vous trouve bien bon.', fx: { fav: { village: 6 }, moral: 4 } }] }] },
  { id: 'halle_dispute', title: 'Querelle sous la halle', icon: 'anger', look: { kind: 'marchand', seed: 52 }, w: 7, once: false, cond: S => (S.works || []).includes('halle'),
    text: 'Deux fromagères se disputent le meilleur étal de la halle. On vous désigne juge, sans vous demander votre avis.',
    choices: [
      { label: 'Goûter les deux fromages, longuement', out: [{ p: .7, text: 'Vous déclarez l’égalité, la bouche pleine. Les deux vous offrent une meule.', fx: { items: { fromage: 8 }, renown: 4 } }, { p: .3, text: 'Elles se réconcilient contre vous.', fx: { fav: { village: -6 } } }] },
      { label: 'Tirer au sort avec vos dés', out: [{ p: 1, text: 'Le sort a parlé. Personne n’ose contester un dé de taverne.', fx: { renown: 6 } }] }] },
  { id: 'statue_pigeons', title: 'Offense à la statue', icon: 'coupe', look: { kind: 'paysan', seed: 71 }, w: 6, once: false, cond: S => (S.works || []).includes('statue'),
    text: 'Les pigeons ont choisi la couronne du Sanglier comme domicile. Ils ne paient ni loyer ni consommation.',
    choices: [
      { label: 'Faire polir la statue', needCoins: 120, out: [{ p: 1, text: 'Elle brille si fort qu’un voyageur la prend pour le soleil et s’arrête boire.', fx: { coins: -120, renown: 14 } }] },
      { label: 'Déclarer les pigeons porte-bonheur', out: [{ p: .5, text: 'On vient leur jeter du grain, puis boire à leur santé.', fx: { crowd: 1.3 } }, { p: .5, text: 'Ils invitent de la famille.', fx: { dirt: 3 } }] }] },
  { id: 'sonneur', title: 'Le sonneur a soif', icon: 'crown', look: { kind: 'moine', seed: 14 }, w: 7, once: false, cond: S => (S.works || []).includes('beffroi'),
    text: 'Depuis qu’il a une pinte d’avance, le sonneur du beffroi sonne midi à onze heures, puis une seconde fois par politesse.',
    choices: [
      { label: 'Lui couper la bière', out: [{ p: 1, text: 'Le bourg retrouve l’heure. Le sonneur, lui, retrouve sa tristesse.', fx: { fav: { couronne: 4 }, moral: -3 } }] },
      { label: 'Le laisser sonner l’heure de boire', out: [{ p: .75, text: 'Onze heures devient l’heure la plus fréquentée du royaume.', fx: { crowd: 1.5, coins: 40 } }, { p: .25, text: 'Le bailli, réveillé, n’a pas apprécié.', fx: { fav: { couronne: -8 } } }] }] },
  { id: 'architecte', title: 'Un architecte très inspiré', icon: 'renown', look: { kind: 'noble', seed: 58 }, w: 5, once: true, cond: S => S.coins > 8000,
    text: 'Il a vu votre bourse et veut bâtir une pyramide en fromage, « pour la postérité ».',
    choices: [
      { label: 'Financer la maquette', needCoins: 600, out: [{ p: .6, text: 'La maquette attire les curieux, puis les souris, puis les curieux de souris.', fx: { coins: -600, renown: 45 } }, { p: .4, text: 'Il part avec la bourse et le fromage.', fx: { coins: -600, renown: -5 } }] },
      { label: 'Lui proposer un tabouret', out: [{ p: 1, text: 'Il le redessine trois fois, puis s’assied enfin et commande.', fx: { coins: 35 } }] }] },
  { id: 'aumone', title: 'L’hiver des pauvres', icon: 'snow', look: { kind: 'paysan', seed: 90 }, w: 6, once: false, cond: S => S.coins > 3000 && S.season === 3,
    text: 'Le froid est rude et les réserves du bourg sont vides. On regarde du côté de votre cheminée.',
    choices: [
      { label: 'Ouvrir une table gratuite', needCoins: 500, out: [{ p: 1, text: 'On chantera longtemps cet hiver-là. Surtout faux, mais longtemps.', fx: { coins: -500, fav: { village: 14, eglise: 8 }, renown: 25 } }] },
      { label: 'Offrir le coin du feu', out: [{ p: 1, text: 'La salle est pleine de gens qui ne commandent rien, mais vous remercient beaucoup.', fx: { fav: { village: 5 }, dirt: 2 } }] }] },
  { id: 'rat_cave', title: 'Sa Majesté des caves', icon: 'barrel', look: null, w: 9, once: false,
    text: 'Un rat gros comme un jambon trône sur vos tonneaux. Il ne fuit pas à votre approche. Il semble même attendre que vous vous présentiez.',
    choices: [
      { label: 'Louer le chat du meunier (18 deniers)', needCoins: 18, out: [
        { p: .7, text: 'Le chat règle l’affaire en une nuit, puis exige du fromage. On le raccompagne avec les honneurs.', fx: { coins: -18, renown: 2 } },
        { p: .3, text: 'Le chat et le rat sont devenus amis. Le meunier ne rembourse pas les amitiés.', fx: { coins: -18, items: { fromage: -2 }, moral: 3 } } ] },
      { label: 'Descendre avec une pelle', out: [
        { p: .55, text: 'Victoire. Vous n’en parlerez jamais, surtout pas de la façon dont vous avez crié.', fx: { moral: 2, dirt: 1 } },
        { p: .45, text: 'Le rat esquive, le tonneau non.', fx: { loseBarrels: 1, dirt: 3 } } ] },
      { label: 'Négocier : une part de grain contre la paix', needItem: { orge: 5 }, out: [
        { p: 1, text: 'Accord conclu. C’est, à ce jour, votre créancier le plus honnête.', fx: { items: { orge: -5 } } } ] } ] },
  { id: 'cochon_fugue', title: 'Le cochon du bailli', icon: 'anger', look: { kind: 'paysan', seed: 12 }, w: 8, once: false,
    text: 'Un cochon traverse la salle au galop, renverse deux tables et se réfugie derrière le comptoir. À son collier : « Propriété du bailli ». Il sent déjà la bière.',
    choices: [
      { label: 'Le rendre, propre et peigné', out: [
        { p: .7, text: 'Le bailli verse une larme. C’est pour le cochon, mais vous étiez dans le champ.', fx: { fav: { couronne: 5 }, dirt: 2 } },
        { p: .3, text: 'Le bailli compte les soies du cochon et vous en réclame trois.', fx: { fav: { couronne: 2 }, coins: -6, dirt: 2 } } ] },
      { label: 'Le garder pour le dîner', out: [
        { p: .55, text: 'Le ragoût est unanimement salué. Le bailli en reprend deux fois sans poser de question.', fx: { items: { viande: 6 }, dirt: 1 } },
        { p: .45, text: 'Le bailli reconnaît l’oreille. L’amende est à la hauteur du deuil.', fx: { items: { viande: 5 }, coins: -30, fav: { couronne: -6 } } } ] },
      { label: 'Organiser des paris sur sa capture', out: [
        { p: .6, text: 'Le cochon gagne. La maison aussi.', fx: { coins: 22, dirt: 5, renown: 2 } },
        { p: .4, text: 'La course dégénère. Le cochon est le seul à garder sa dignité.', fx: { coins: 14, dirt: 3, brawl: true } } ] } ] },
  { id: 'montreur_ours', title: 'Un client velu', icon: 'people', look: { kind: 'paysan', seed: 47 }, w: 6, once: false, cond: S => S.renown >= 40,
    text: 'Un montreur d’ours demande l’hospitalité pour lui et pour Bernadette. Bernadette pèse six cents livres et regarde votre garde-manger avec tendresse.',
    choices: [
      { label: 'Les accueillir dans la grande salle', out: [
        { p: .65, text: 'Bernadette danse, le village entier accourt. Elle a de meilleures manières que les soldats.', fx: { crowd: 1.35, dirt: 4, items: { viande: -3 } } },
        { p: .35, text: 'Quelqu’un a voulu lui reprendre sa chope. La salle s’est vidée avec beaucoup d’élan.', fx: { crowd: .75, dirt: 5, renown: 4 } } ] },
      { label: 'Offrir un repas dehors (12 deniers)', needCoins: 12, out: [
        { p: 1, text: 'L’ours mange, salue et s’en va. Les enfants en parleront jusqu’à leur propre vieillesse.', fx: { coins: -12, fav: { village: 4 }, renown: 2 } } ] },
      { label: 'Afficher complet', out: [
        { p: 1, text: 'Bernadette soupire. Vous ne saviez pas qu’un ours pouvait être déçu par vous.', fx: { moral: -2 } } ] } ] },
  { id: 'coq_proces', title: 'Le procès du coq', icon: 'book', look: { kind: 'moine', seed: 8 }, w: 5, once: true, cond: S => S.day >= 5,
    text: 'Un coq est accusé d’avoir pondu un œuf, ce qui relève de la sorcellerie. Le tribunal cherche une salle assez grande, et quelqu’un pour nourrir le jury.',
    choices: [
      { label: 'Accueillir le procès', out: [
        { p: .6, text: 'Salle comble. Le coq est acquitté faute de preuves : le jury avait mangé l’œuf.', fx: { crowd: 1.3, dirt: 3, fav: { eglise: -2 } } },
        { p: .4, text: 'Le verdict divise. Les partisans du coq se défendent avec vos tabourets.', fx: { crowd: 1.3, brawl: true, dirt: 3 } } ] },
      { label: 'Témoigner en faveur du coq', out: [
        { p: .5, text: 'Votre plaidoirie émeut le village. L’abbaye note votre nom, sans dire dans quel livre.', fx: { fav: { village: 7, eglise: -4 } } },
        { p: .5, text: 'Sous serment, vous confondez le coq et la poule. On rit encore de vous à trois lieues.', fx: { renown: 3, moral: -3 } } ] },
      { label: 'Laisser la justice suivre son cours', out: [
        { p: 1, text: 'L’abbaye apprécie votre réserve. Le coq, moins.', fx: { fav: { eglise: 4, village: -2 } } } ] } ] },
  { id: 'chevre_perdue', title: 'La chèvre sans maître', icon: 'heart', look: null, w: 6, once: true,
    text: 'Une chèvre s’est installée devant la porte. Elle donne du lait, mange les registres et fixe les clients d’un œil horizontal. Personne ne la réclame.',
    choices: [
      { label: 'L’adopter officiellement', out: [
        { p: .6, text: 'L’équipe l’a nommée Comptable. Elle a déjà avalé deux factures : c’est une vocation.', fx: { moral: 6, items: { fromage: 4, legumes: -4 } } },
        { p: .4, text: 'Elle a mangé le registre des dettes. Vos débiteurs lui apportent des fleurs.', fx: { moral: 5, coins: -20, fav: { village: 4 } } } ] },
      { label: 'La vendre au marché', out: [
        { p: 1, text: 'Vingt-quatre deniers. Elle vous a regardé partir. Horizontalement.', fx: { coins: 24, moral: -3 } } ] },
      { label: 'La confier à l’abbaye', out: [
        { p: 1, text: 'Les moines la baptisent, puis la traient. L’ordre des choses est respecté.', fx: { fav: { eglise: 6 } } } ] } ] },

  // ---------- Saisons et ciel ----------
  { id: 'essaim', title: 'L’essaim du printemps', icon: 'miel', look: null, w: 9, once: false, cond: S => S.season === 0,
    text: 'Un essaim s’est pendu à votre enseigne comme une barbe bourdonnante. Le sanglier peint n’a jamais eu l’air aussi inquiet.',
    choices: [
      { label: 'Récolter le miel soi-même', out: [
        { p: .5, text: 'Du miel plein les bras. Et des piqûres, mais on ne les compte plus : on n’y voit plus.', fx: { items: { miel: 6 }, moral: -1 } },
        { p: .5, text: 'Les abeilles ont visité la salle. Les clients ont visité la forêt.', fx: { items: { miel: 2 }, crowd: .75, moral: -3 } } ] },
      { label: 'Payer l’apiculteur (15 deniers)', needCoins: 15, out: [
        { p: 1, text: 'Il parle aux abeilles, qui le suivent. Il vous laisse trois pots et un conseil : « Ne chantez pas. »', fx: { coins: -15, items: { miel: 3 }, fav: { village: 2 } } } ] },
      { label: 'Faire passer les clients par la fenêtre', out: [
        { p: 1, text: 'L’essaim s’en va au soir. Certains clients trouvent la fenêtre plus pratique.', fx: { crowd: .9, renown: 2 } } ] } ] },
  { id: 'canicule', title: 'Chaleur de four', icon: 'sun', look: { kind: 'paysan', seed: 31 }, w: 9, once: false, cond: S => S.season === 1,
    text: 'Il fait si chaud que les poules pondent des œufs durs. Tout le village a soif, et votre équipe fond à vue d’œil derrière le comptoir.',
    choices: [
      { label: 'Ouvrir grand et servir sans relâche', out: [
        { p: .7, text: 'Journée historique. Deux employés ont demandé à être enterrés dans la cave, au frais.', fx: { crowd: 1.45, moral: -8 } },
        { p: .3, text: 'Un tonneau a tourné au soleil. Il s’est ouvert tout seul, avec enthousiasme.', fx: { crowd: 1.35, moral: -6, loseBarrels: 1 } } ] },
      { label: 'Instaurer la sieste', out: [
        { p: 1, text: 'L’équipe dort, puis sourit. Les clients se plaignent, puis dorment aussi.', fx: { crowd: .85, moral: 9 } } ] } ] },
  { id: 'moissons', title: 'La dernière gerbe', icon: 'ble', look: { kind: 'paysan', seed: 5 }, w: 9, once: false, cond: S => S.season === 2,
    text: 'Les moissonneurs cherchent où fêter la dernière gerbe. Ils sont quarante, ils ont des faux, et ils proposent de payer en grain.',
    choices: [
      { label: 'Accepter le grain', out: [
        { p: 1, text: 'Treize sacs au garde-manger, quarante ronflements dans la salle.', fx: { items: { orge: 8, ble: 5 }, dirt: 5, fav: { village: 3 } } } ] },
      { label: 'Exiger des deniers sonnants', out: [
        { p: .6, text: 'Ils grognent, puis paient. Les pièces sentent le foin et le reproche.', fx: { coins: 45, fav: { village: -4 }, dirt: 3 } },
        { p: .4, text: 'Ils vont fêter ça dans un champ. Vous entendez la fête depuis votre salle vide.', fx: { crowd: .7, fav: { village: -3 } } } ] },
      { label: 'Offrir le tonneau de l’amitié', out: [
        { p: 1, text: 'On porte la gerbe et le tavernier en triomphe. La gerbe a été moins secouée.', fx: { loseBarrels: 1, fav: { village: 9 }, renown: 5 } } ] } ] },
  { id: 'grand_gel', title: 'La bière au ciseau', icon: 'snow', look: null, w: 9, once: false, cond: S => S.season === 3,
    text: 'Il a gelé jusque dans la cave. Un tonneau sonne comme une cloche et le valet propose de vendre la bière au poids.',
    choices: [
      { label: 'Brûler du bois toute la nuit (25 deniers)', needCoins: 25, out: [
        { p: 1, text: 'Il fait bon. Des inconnus viennent s’asseoir sans rien dire, puis finissent par commander.', fx: { coins: -25, crowd: 1.15, moral: 4 } } ] },
      { label: 'Vendre la bière en copeaux', out: [
        { p: .5, text: 'Les nobles appellent cela un raffinement. Vous n’avez pas démenti.', fx: { loseBarrels: 1, coins: 60, renown: 5 } },
        { p: .5, text: 'Une dent cassée, puis deux. Le barbier vous remercie, lui.', fx: { loseBarrels: 1, coins: 15, renown: -2 } } ] },
      { label: 'Attendre que ça passe', out: [
        { p: .5, text: 'Ça passe. Les engelures aussi, un peu plus tard.', fx: { moral: -4 } },
        { p: .5, text: 'Le tonneau a passé avant.', fx: { moral: -4, loseBarrels: 1 } } ] } ] },
  { id: 'foudre', title: 'La foudre a bon goût', icon: 'storm', look: null, w: 6, once: false, cond: S => S.day >= 4,
    text: 'La foudre a percé le toit et frappé un tonneau vide. Depuis, il ronronne. L’eau, elle, tombe très normalement sur la table du fond.',
    choices: [
      { label: 'Réparer dans les règles (28 deniers)', needCoins: 28, out: [
        { p: 1, text: 'Le couvreur siffle, tape et repart. Il pleut désormais uniquement dehors.', fx: { coins: -28, moral: 4, renown: 2 } } ] },
      { label: 'Glisser un seau dessous', out: [
        { p: .5, text: 'Le seau tient bon. Un client l’a commandé, bu et noté « léger, mais franc ».', fx: { dirt: 4, coins: 4 } },
        { p: .5, text: 'Le seau déborde, le plancher aussi.', fx: { dirt: 8, crowd: .85 } } ] },
      { label: 'Montrer le tonneau foudroyé pour un denier', out: [
        { p: .6, text: 'On vient le caresser de loin. L’abbaye préférerait qu’on s’abstienne.', fx: { crowd: 1.2, dirt: 5, fav: { eglise: -5 } } },
        { p: .4, text: 'Il cesse de ronronner dès qu’on paie pour l’entendre.', fx: { dirt: 5, renown: -2, coins: 6 } } ] } ] },
  { id: 'brouillard', title: 'Le brouillard des égarés', icon: 'fog', look: { kind: 'pelerin', seed: 22 }, w: 6, once: false, cond: S => S.season !== 1,
    text: 'Le brouillard est si épais que des voyageurs entrent chez vous en croyant entrer chez eux. L’un d’eux a déjà retiré ses bottes et gronde un client.',
    choices: [
      { label: 'Allumer des lanternes sur la route (14 deniers)', needCoins: 14, out: [
        { p: 1, text: 'On vous bénit jusqu’à l’abbaye. Plusieurs bénédictions ont pris une chope.', fx: { coins: -14, crowd: 1.1, fav: { eglise: 3 } } } ] },
      { label: 'Leur servir à boire sans les détromper', out: [
        { p: .6, text: 'L’homme aux bottes a trouvé « sa femme » bien aimable et a laissé un pourboire.', fx: { coins: 20, renown: -1 } },
        { p: .4, text: 'La vraie épouse est arrivée. Avec un rouleau. Et sans brouillard.', fx: { coins: 12, brawl: true } } ] },
      { label: 'Rendre ses bottes à chacun', out: [
        { p: 1, text: 'Geste simple, longue file. Le village salue votre honnêteté.', fx: { fav: { village: 3 }, moral: -1 } } ] } ] },

  // ---------- Village ----------
  { id: 'noces', title: 'Noces à crédit', icon: 'heart', look: { kind: 'paysan', seed: 19 }, w: 7, once: false, cond: S => S.day >= 3,
    text: 'La fille du meunier épouse le fils du boulanger. Les deux familles se détestent, veulent votre salle, et suggèrent de payer « après la récolte ».',
    choices: [
      { label: 'Faire crédit', out: [
        { p: .6, text: 'La récolte est bonne et le meunier est droit. Seule sa pâtisserie penchait.', fx: { coins: 35, fav: { village: 5 }, dirt: 4 } },
        { p: .4, text: 'La récolte, vous répond-on, est une notion philosophique.', fx: { fav: { village: 6 }, dirt: 4, coins: -15 } } ] },
      { label: 'Paiement d’avance, sourire en option', out: [
        { p: 1, text: 'Ils paient. Au moment des vœux, on vous souhaite surtout de la pluie.', fx: { coins: 38, fav: { village: -4 }, dirt: 4 } } ] },
      { label: 'Asseoir les deux familles à la même table', out: [
        { p: .5, text: 'Contre toute attente, elles s’unissent : elles vous détestent ensemble, et boivent en conséquence.', fx: { crowd: 1.4, renown: 3, dirt: 3 } },
        { p: .5, text: 'La pièce montée est montée très haut, puis retombée sur tout le monde.', fx: { crowd: 1.2, brawl: true, dirt: 6 } } ] } ] },
  { id: 'enfants_baies', title: 'Le syndicat des cueilleurs', icon: 'baies', look: { kind: 'paysan', seed: 3 }, w: 8, once: false, cond: S => S.season < 3,
    text: 'Six enfants aux mains violettes proposent leurs baies. Leur porte-parole, sept ans, précise que le prix monte à chaque question.',
    choices: [
      { label: 'Payer sans poser de question (16 deniers)', needCoins: 16, out: [
        { p: .8, text: 'Six paniers de baies et une poignée de main ferme, un peu collante.', fx: { coins: -16, items: { baies: 6 } } },
        { p: .2, text: 'Au fond du panier : des cailloux, soigneusement peints. Vous admirez le travail.', fx: { coins: -16, items: { baies: 3 }, moral: 2 } } ] },
      { label: 'Proposer du pain et du fromage', needItem: { ble: 2, fromage: 1 }, out: [
        { p: 1, text: 'Le conseil délibère, puis accepte. Les mères du village l’apprennent et approuvent.', fx: { items: { ble: -2, fromage: -1, baies: 3 }, fav: { village: 3 } } } ] },
      { label: 'Poser une question', out: [
        { p: .5, text: 'Le prix double, vous riez, ils vous offrent une baie. Par pitié.', fx: { items: { baies: 1 }, moral: 1 } },
        { p: .5, text: 'Ils vont vendre chez le concurrent et racontent que vous sentez le navet.', fx: { fav: { village: -2 } } } ] } ] },
  { id: 'concours_buveurs', title: 'Le concours des grands gosiers', icon: 'mug', look: { kind: 'bucheron', seed: 27 }, w: 8, once: false, cond: S => S.renown >= 15,
    text: 'Gontran Chopine le bûcheron parie qu’il videra un tonneau entier avant la nuit. La moitié du village a misé sur lui, l’autre sur le tonneau.',
    choices: [
      { label: 'Fournir le tonneau et tenir les paris', out: [
        { p: .6, text: 'Le tonneau gagne d’une chope. Gontran Chopine réclame une revanche, puis un lit, puis sa mère.', fx: { loseBarrels: 1, coins: 65, crowd: 1.15 } },
        { p: .4, text: 'Gontran Chopine gagne et demande ce qu’il y a après. Vous payez les paris en silence.', fx: { loseBarrels: 1, coins: 10, renown: 7 } } ] },
      { label: 'Proposer plutôt un concours de soupe', needItem: { legumes: 4 }, out: [
        { p: 1, text: 'Neuf bols. Gontran Chopine découvre les légumes et s’en trouve bouleversé.', fx: { items: { legumes: -4 }, coins: 18, renown: 2 } } ] },
      { label: 'Refuser, par égard pour son foie', out: [
        { p: 1, text: 'L’abbaye loue votre sagesse. Gontran Chopine va s’entraîner ailleurs.', fx: { fav: { eglise: 3, village: -2 } } } ] } ] },
  { id: 'charbonnier', title: 'Ce que sait le charbonnier', icon: 'gruit', look: { kind: 'bucheron', seed: 40 }, w: 7, once: false, cond: S => S.known.length < 9,
    text: 'Un vieux charbonnier s’assoit, hume votre bière et rit doucement. « Il lui manque quelque chose. Je sais quoi. J’ai soif. » Il ne dit rien de plus.',
    choices: [
      { label: 'L’abreuver jusqu’aux confidences (20 deniers)', needCoins: 20, out: [
        { p: .7, text: 'À la sixième chope, il murmure une recette. À la septième, il l’oublie. Vous aviez noté.', fx: { coins: -20, hint: true } },
        { p: .3, text: 'Il manquait… du sel, dans la soupe d’hier. Il s’endort, soulagé d’avoir parlé.', fx: { coins: -20, items: { gruit: 3 } } } ] },
      { label: 'Échanger contre une chope et une poignée d’herbes', out: [
        { p: 1, text: 'Il vous laisse son gruit, pas son secret. « Chacun sa part », dit-il.', fx: { coins: -4, items: { gruit: 3 } } } ] },
      { label: 'Défendre votre bière', out: [
        { p: .5, text: 'Votre brasseur entend tout et se redresse de deux pouces.', fx: { moral: 4 } },
        { p: .5, text: 'Il hausse les épaules. Toute la salle regarde sa chope avec un doute nouveau.', fx: { renown: -2, moral: 2 } } ] } ] },

  // ---------- Voleurs ----------
  { id: 'bourse_perdue', title: 'La bourse sous le banc', icon: 'coin', look: { kind: 'marchand', seed: 16 }, w: 7, once: false,
    text: 'Vous trouvez sous un banc une bourse bien ronde, brodée d’initiales. Un marchand retourne la salle en jurant qu’il n’a rien perdu d’important.',
    choices: [
      { label: 'La lui rendre', out: [
        { p: .7, text: 'Il recompte devant vous, deux fois, puis vous serre la main. Pour un marchand, c’est une effusion.', fx: { fav: { guilde: 6 }, coins: 5 } },
        { p: .3, text: 'Il affirme qu’il y avait le double. Ses confrères, qui le connaissent, vous offrent à boire.', fx: { fav: { guilde: 4 }, moral: -2 } } ] },
      { label: 'La garder', out: [
        { p: .6, text: 'Quarante deniers et une conscience qui grince, mais seulement par temps humide.', fx: { coins: 40, moral: -2 } },
        { p: .4, text: 'C’est écrit « Au voleur » en lettres d’or sur votre visage. Il lit très bien.', fx: { fav: { guilde: -8 }, renown: -3 } } ] },
      { label: 'Tout verser au tronc des pauvres', out: [
        { p: 1, text: 'L’abbé vous bénit. Le marchand, apprenant sa générosité, s’assoit un moment.', fx: { fav: { eglise: 7, guilde: -3 } } } ] } ] },
  { id: 'voleur_repenti', title: 'Le voleur scrupuleux', icon: 'lock', look: { kind: 'voleur', seed: 9 }, w: 6, once: true, cond: S => S.renown >= 60,
    text: 'Un homme masqué pose vos propres chopes sur le comptoir. « Je vous ai volé mardi. Votre serrure m’a fait pitié. Je peux arranger ça, ou vous arranger, vous. »',
    choices: [
      { label: 'L’engager pour revoir les serrures (35 deniers)', needCoins: 35, out: [
        { p: .7, text: 'La taverne est imprenable. Vous avez attendu une heure dehors pour vous en assurer.', fx: { coins: -35, renown: 6, moral: 5 } },
        { p: .3, text: 'Travail remarquable. Il a gardé un double, « par tendresse ».', fx: { coins: -50, moral: 4 } } ] },
      { label: 'Le livrer au guet', out: [
        { p: .6, text: 'Le guet est ravi. Il signale qu’il manque désormais la clef de la prison.', fx: { fav: { couronne: 7 }, coins: 10 } },
        { p: .4, text: 'Il s’évade avant le dessert et emporte votre louche préférée.', fx: { fav: { couronne: 3 }, coins: -18, moral: -2 } } ] },
      { label: 'Lui servir une chope et changer de sujet', out: [
        { p: 1, text: 'Le lendemain, un sac d’épices repose sur le comptoir. Vous décidez de ne pas savoir.', fx: { items: { epices: 2 }, fav: { couronne: -3 } } } ] } ] },
  { id: 'caisse_legere', title: 'La caisse a maigri', icon: 'lock', look: { kind: 'voleur', seed: 33 }, w: 6, once: false, cond: S => S.day >= 6 && S.coins > 120,
    text: 'Il manque des pièces dans la caisse. À la place : un petit mot poli, sans faute, qui remercie la maison pour son accueil.',
    choices: [
      { label: 'Lancer le garde sur la piste', needRole: 'garde', out: [
        { p: .65, text: 'Le garde revient avec les pièces, le voleur et des explications confuses. Le voleur écrit mieux.', fx: { fav: { couronne: 3 }, xp: 10 } },
        { p: .35, text: 'Le garde a suivi la mauvaise piste, qui menait à une autre taverne.', fx: { coins: -30, moral: 2 } } ] },
      { label: 'Fouiller toute la clientèle', out: [
        { p: .5, text: 'On retrouve les pièces, un râteau et trois maris disparus.', fx: { crowd: .9, renown: -2, coins: 25 } },
        { p: .5, text: 'On ne trouve rien, sinon des gens vexés aux poches intéressantes.', fx: { crowd: .9, coins: -30, renown: -2 } } ] },
      { label: 'Encadrer le mot et l’afficher', out: [
        { p: 1, text: 'Les clients viennent le lire. On corrige une virgule. Les pièces, elles, ne reviennent pas.', fx: { coins: -30, renown: 5 } } ] } ] },

  // ---------- Personnel ----------
  { id: 'augmentation', title: 'Doléances en trois points', icon: 'scroll', look: { kind: 'serveur', seed: 14 }, w: 8, once: false, cond: S => S.staff.length >= 2,
    text: 'Votre équipe vous remet un parchemin : moins d’heures, plus de deniers, et « que le tavernier cesse de fredonner ». Le troisième point est souligné deux fois.',
    choices: [
      { label: 'Verser une prime (30 deniers)', needCoins: 30, out: [
        { p: 1, text: 'Vous achetez la paix, et vous gardez le droit de fredonner. Personne n’y perd, sauf l’oreille.', fx: { coins: -30, moral: 9 } } ] },
      { label: 'Cesser de fredonner', out: [
        { p: .6, text: 'Le silence est accueilli comme une augmentation.', fx: { moral: 5, renown: -1 } },
        { p: .4, text: 'Vous tenez une heure. La rechute est publique.', fx: { moral: -3, renown: 2 } } ] },
      { label: 'Promettre d’y réfléchir', out: [
        { p: .5, text: 'Ils vous croient. C’est presque pire.', fx: { moral: -2 } },
        { p: .5, text: 'Ils ont réfléchi plus vite que vous, et travaillent plus lentement.', fx: { moral: -7 } } ] } ] },
  { id: 'querelle_cuisine', title: 'La guerre de la louche', icon: 'anger', look: { kind: 'cuisinier', seed: 21 }, w: 8, once: false,
    cond: S => S.staff.some(p => p.role === 'cuisinier') && S.staff.some(p => p.role === 'brasseur'),
    text: 'Le brasseur a remué son moût avec la louche du cuisinier. Le cuisinier a remué sa soupe avec la rame du brasseur. Chacun exige des excuses et la tête de l’autre.',
    choices: [
      { label: 'Donner raison au cuisinier', out: [
        { p: 1, text: 'Le cuisinier triomphe en ragoût. Le brasseur brasse en soupirant très fort.', fx: { moral: -3, items: { legumes: 4, viande: 2 } } } ] },
      { label: 'Donner raison au brasseur', out: [
        { p: 1, text: 'Le brasseur offre un tonneau de gratitude. La soupe, ce soir, a un goût de rancune.', fx: { moral: -5, barrels: [{ style: 'cervoise', q: 55, n: 1 }], renown: -2 } } ] },
      { label: 'Les enfermer ensemble dans la cave', out: [
        { p: .55, text: 'Ils ressortent amis et légèrement ivres. On ne sait toujours pas où est la louche.', fx: { moral: 8, xp: 12 } },
        { p: .45, text: 'On les libère au matin. La cave, elle, demande réparation.', fx: { moral: -3, loseBarrels: 1, dirt: 2 } } ] } ] },
  { id: 'poeme', title: 'Un poème sous la chope', icon: 'heart', look: { kind: 'valet', seed: 6 }, w: 6, once: true, cond: S => S.staff.length >= 3,
    text: 'Un membre de l’équipe écrit des vers à un client de passage. Il y compare ses yeux à deux tonneaux pleins. On vous demande un avis sincère.',
    choices: [
      { label: 'L’encourager, et accorder la soirée', out: [
        { p: .6, text: 'Le client a pleuré. De joie, assure-t-on. L’équipe entière sourit bêtement.', fx: { moral: 8, crowd: .9 } },
        { p: .4, text: 'Refus courtois. L’équipe console le poète avec votre réserve.', fx: { moral: 5, loseBarrels: 1 } } ] },
      { label: 'Corriger les rimes', out: [
        { p: .5, text: 'Le poème circule. On vient de loin entendre l’histoire des deux tonneaux.', fx: { renown: 6 } },
        { p: .5, text: 'Le poète refuse toute correction, surtout les bonnes.', fx: { moral: -4, xp: 5 } } ] },
      { label: 'Rappeler que les tables ne se nettoient pas en alexandrins', out: [
        { p: 1, text: 'Les tables brillent. L’ambiance, non.', fx: { moral: -4, dirt: -4, xp: 10 } } ] } ] },
  { id: 'compagnon', title: 'Le compagnon de passage', icon: 'hammer', look: { kind: 'brasseur', seed: 38 }, w: 7, once: false, cond: S => S.staff.length >= 1 && S.renown >= 30 && S.rooms.some(r => r.type === 'brasserie'),
    text: 'Un compagnon brasseur fait son tour du royaume. Il offre une journée de leçons à votre équipe. Il a des méthodes, dit-il, et un petit bâton.',
    choices: [
      { label: 'Payer la leçon (28 deniers)', needCoins: 28, out: [
        { p: .7, text: 'L’équipe en sait plus long que vous. Elle a la délicatesse de ne le dire qu’entre elle.', fx: { coins: -28, xp: 35 } },
        { p: .3, text: 'La leçon portait surtout sur le compagnon et ses mérites.', fx: { coins: -28, xp: 16, moral: -2 } } ] },
      { label: 'Fermer une demi-journée et lui prêter la cuve', out: [
        { p: 1, text: 'Moins de clients, mais un tonneau de sa main et une équipe qui a pris des notes.', fx: { crowd: .7, xp: 8, barrels: [{ style: 'cervoise', q: 72, n: 1 }] } } ] },
      { label: 'Le remercier : l’équipe apprend sur le tas', out: [
        { p: 1, text: 'L’équipe est flattée. Le tas, lui, reste ce qu’il est.', fx: { moral: 2 } } ] } ] },
  { id: 'rhume', title: 'La grande morve', icon: 'fog', look: { kind: 'valet', seed: 29 }, w: 7, once: false, cond: S => S.staff.length >= 2 && S.season >= 2,
    text: 'Toute l’équipe éternue. Un barbier propose des sangsues, une voisine une tisane, et le cuisinier jure que « ça donne du goût ».',
    choices: [
      { label: 'Tisane générale (gruit et miel)', needItem: { gruit: 2, miel: 1 }, out: [
        { p: 1, text: 'Tout le monde va mieux. On soupçonne le miel. On respecte la voisine.', fx: { items: { gruit: -2, miel: -1 }, moral: 5 } } ] },
      { label: 'Faire venir le barbier (22 deniers)', needCoins: 22, out: [
        { p: .65, text: 'Guérison générale, par crainte d’une deuxième visite.', fx: { coins: -22, moral: 6, xp: 5 } },
        { p: .35, text: 'Les sangsues sont en pleine forme.', fx: { coins: -22, moral: -4 } } ] },
      { label: 'Continuer le service en se mouchant', out: [
        { p: .5, text: 'Les clients gardent leurs distances, ce qui fluidifie la file.', fx: { crowd: .85, moral: -2 } },
        { p: .5, text: 'Le village éternue à son tour et sait très bien d’où cela vient.', fx: { crowd: .8, fav: { village: -4 }, moral: -2 } } ] } ] },

  // ---------- Abbaye ----------
  { id: 'preche', title: 'Sermon contre la mousse', icon: 'cross', look: { kind: 'moine', seed: 2 }, w: 8, once: false, cond: S => S.fav.eglise < 70,
    text: 'Frère Bénitier prêche devant votre porte contre les ravages de la bière. Il prêche bien. Il prêche surtout depuis quatre heures, et il a la gorge sèche.',
    choices: [
      { label: 'Lui offrir une chope, en silence', out: [
        { p: .6, text: 'Le sermon s’achève sur une nuance inattendue concernant l’orge.', fx: { fav: { eglise: 6 }, renown: 2, crowd: .95 } },
        { p: .4, text: 'Il la bénit, la boit et reprend, bien plus fort.', fx: { fav: { eglise: 4 }, crowd: .8 } } ] },
      { label: 'Vendre à boire à son auditoire', out: [
        { p: 1, text: 'Jamais la vertu n’avait donné aussi soif. Frère Bénitier vous cite désormais nommément.', fx: { crowd: 1.25, fav: { eglise: -7 } } } ] },
      { label: 'Ouvrir un débat théologique', out: [
        { p: .5, text: 'Vous citez les noces de Cana. Un murmure parcourt la foule. Vous en restez là, sagement.', fx: { renown: 6, fav: { eglise: 1 } } },
        { p: .5, text: 'Il a lu les livres. Vous aviez surtout lu les étiquettes.', fx: { renown: -3, fav: { eglise: 2 } } } ] } ] },
  { id: 'relique', title: 'L’orteil de saint Gobrien', icon: 'cross', look: { kind: 'pelerin', seed: 17 }, w: 6, once: true, cond: S => S.renown >= 40,
    text: 'Un pèlerin ruiné vous propose l’orteil de saint Gobrien, patron des assoiffés. C’est, reconnaît-il, le quatrième qu’il vend cette année.',
    choices: [
      { label: 'Acheter l’orteil et l’exposer (40 deniers)', needCoins: 40, out: [
        { p: .55, text: 'On accourt de trois paroisses. L’orteil attire mieux que votre soupe.', fx: { coins: -40, crowd: 1.4, renown: 7 } },
        { p: .45, text: 'L’abbé l’examine : c’est une carotte. Une très vieille carotte.', fx: { coins: -40, fav: { eglise: -5 }, renown: 3 } } ] },
      { label: 'Lui offrir le gîte et la soupe', out: [
        { p: 1, text: 'Il repart ému et vous laisse l’orteil d’un saint mineur, à titre gracieux.', fx: { coins: -8, fav: { eglise: 5 } } } ] },
      { label: 'Signaler le trafic à l’abbaye', out: [
        { p: 1, text: 'L’abbaye confisque l’orteil et le range avec les onze autres.', fx: { fav: { eglise: 6, village: -3 } } } ] } ] },
  { id: 'dime', title: 'La dîme liquide', icon: 'barrel', look: { kind: 'moine', seed: 36 }, w: 7, once: false, cond: S => S.barrels.length >= 3,
    text: 'Le frère cellérier rappelle qu’un dixième de toute chose revient à l’abbaye. Il a apporté une charrette, au cas où vous sauriez compter.',
    choices: [
      { label: 'Donner un tonneau', out: [
        { p: 1, text: 'Les vêpres seront chantées avec une ferveur nouvelle, et un léger tangage.', fx: { loseBarrels: 1, fav: { eglise: 9 } } } ] },
      { label: 'Payer en deniers (30 deniers)', needCoins: 30, out: [
        { p: 1, text: 'Il accepte, un peu déçu. La charrette repart à vide, avec un bruit de reproche.', fx: { coins: -30, fav: { eglise: 5 } } } ] },
      { label: 'Contester la définition du dixième', out: [
        { p: .5, text: 'Trois heures de latin. Il finit par vous accorder que zéro est un nombre.', fx: { moral: 3 } },
        { p: .5, text: 'Votre nom sera prononcé dimanche, sur un certain ton.', fx: { fav: { eglise: -9 } } } ] } ] },
  { id: 'novice', title: 'Le novice bavard', icon: 'scroll', look: { kind: 'moine', seed: 51 }, w: 5, once: true, cond: S => S.renown >= 140 && !S.known.includes('triple'),
    text: 'Un novice en rupture de silence tient un feuillet du livre de brassage de l’abbaye. Il l’a « emprunté ». Il voudrait surtout parler à quelqu’un.',
    choices: [
      { label: 'Acheter le feuillet (130 deniers)', needCoins: 130, out: [
        { p: .8, text: 'La triple de l’abbaye n’a plus de secret. Vous, en revanche, en avez un nouveau.', fx: { coins: -130, discover: 'triple' } },
        { p: .2, text: 'La recette est exacte. L’abbé l’est aussi : il vous attendait au retour du marché.', fx: { coins: -130, discover: 'triple', fav: { eglise: -12 } } } ] },
      { label: 'L’écouter toute la soirée', out: [
        { p: 1, text: 'Il parle six heures. Entre deux souvenirs de choux, un détail de brassage vous frappe.', fx: { hint: true, moral: -3 } } ] },
      { label: 'Le raccompagner avec son feuillet', out: [
        { p: 1, text: 'L’abbé vous remercie et envoie un tonneau. Le novice vous fait un signe, longuement.', fx: { fav: { eglise: 11 }, barrels: [{ style: 'blanche', q: 74, n: 1 }] } } ] } ] },

  // ---------- Guilde, commerce ----------
  { id: 'epices_louches', title: 'Safran, dit-il', icon: 'epices', look: { kind: 'marchand', seed: 44 }, w: 7, once: false, cond: S => S.day >= 4,
    text: 'Un colporteur ouvre son manteau : vingt poches, vingt sachets. « Épices d’Orient, tombées d’un chameau. » L’Orient sent un peu la grange.',
    choices: [
      { label: 'Acheter le lot (32 deniers)', needCoins: 32, out: [
        { p: .6, text: 'Authentiques ! Le chameau a dû beaucoup trébucher.', fx: { coins: -32, items: { epices: 6 } } },
        { p: .4, text: 'De la sciure, artistement teintée. Le rayon des regrets est complet.', fx: { coins: -32, items: { epices: 1 }, moral: -1 } } ] },
      { label: 'Goûter avant d’acheter', out: [
        { p: .5, text: 'Vous toussez une heure. Impressionné, il vous laisse un sachet.', fx: { items: { epices: 1 }, moral: 2 } },
        { p: .5, text: 'Il devient soudain très pressé, et vous très rouge.', fx: { moral: -1 } } ] },
      { label: 'Prévenir la guilde', out: [
        { p: 1, text: 'La guilde confisque les sachets, au nom de l’honnêteté et de ses propres marges.', fx: { fav: { guilde: 5, village: -2 } } } ] } ] },
  { id: 'prix_guilde', title: 'Une entente entre amis', icon: 'note', look: { kind: 'marchand', seed: 23 }, w: 6, once: false, cond: S => S.renown >= 90,
    text: 'La guilde invite les taverniers à « harmoniser » leurs prix. Vers le haut, l’harmonie étant une discipline exigeante. Le vin est offert, ce qui est mauvais signe.',
    choices: [
      { label: 'Signer', out: [
        { p: .7, text: 'Les marges s’arrondissent. Le village, lui, compte sur ses doigts.', fx: { coins: 80, fav: { guilde: 6, village: -9 } } },
        { p: .3, text: 'La Couronne a eu copie du parchemin. L’harmonie s’achève sur une amende.', fx: { coins: -40, fav: { guilde: 6, couronne: -6 } } } ] },
      { label: 'Refuser et le crier sur la place', out: [
        { p: 1, text: 'Le peuple vous acclame. La guilde vous envoie ses vœux, sur papier très fin.', fx: { fav: { village: 9, guilde: -8 }, renown: 3 } } ] },
      { label: 'Boire le vin et perdre la plume', out: [
        { p: 1, text: 'Vous égarez trois plumes de suite. On admire votre constance.', fx: { fav: { guilde: -2 }, moral: 3 } } ] } ] },
  { id: 'mauvaise_recolte', title: 'L’orge fait grise mine', icon: 'orge', look: { kind: 'paysan', seed: 58 }, w: 7, once: false, cond: S => S.day >= 5 && S.season !== 3,
    text: 'La grêle a couché les champs. Les prix du grain vont s’envoler, et les paysans vous regardent comme si vous aviez commandé la grêle.',
    choices: [
      { label: 'Constituer un stock tout de suite (40 deniers)', needCoins: 40, out: [
        { p: 1, text: 'Vos greniers sont pleins. Les paysans ont remarqué que les leurs ne le sont pas.', fx: { coins: -40, items: { orge: 18, ble: 8 }, price: { orge: 1.7, ble: 1.5 }, fav: { village: -3 } } } ] },
      { label: 'Aider à relever les gerbes', out: [
        { p: 1, text: 'L’équipe rentre fourbue, avec de la paille jusque dans les idées. Le grain augmente moins.', fx: { moral: -4, crowd: .85, fav: { village: 7 }, price: { orge: 1.25 } } } ] },
      { label: 'Annoncer une bière « plus légère »', out: [
        { p: .5, text: 'On vous trouve moderne. C’est de l’eau, mais avec un nom.', fx: { price: { orge: 1.6, ble: 1.4 }, coins: 20 } },
        { p: .5, text: 'Un client a lavé sa chemise dedans, en guise de critique.', fx: { price: { orge: 1.6, ble: 1.4 }, renown: -4 } } ] } ] },
  { id: 'foire_houblon', title: 'La foire au houblon', icon: 'houblon', look: { kind: 'marchand', seed: 61 }, w: 7, once: false, cond: S => S.day >= 3,
    text: 'Le marché déborde de houblon : une caravane s’est trompée de comté. Le caravanier brade tout et pleure un peu dans ses sacs, ce qui les parfume.',
    choices: [
      { label: 'Le conseiller, et profiter des soldes', out: [
        { p: 1, text: 'Vous lui montrez la bonne route. Il vous montre les bons prix.', fx: { price: { houblon: .5, gruit: .7 }, fav: { guilde: 2 } } } ] },
      { label: 'Lui racheter un ballot (20 deniers)', needCoins: 20, out: [
        { p: .75, text: 'Dix livres de houblon. Toute la taverne somnole agréablement.', fx: { coins: -20, items: { houblon: 9 } } },
        { p: .25, text: 'Le ballot était humide. La caravane aussi, d’ailleurs. Et l’avenir.', fx: { coins: -20, items: { houblon: 4 }, dirt: 2 } } ] },
      { label: 'L’inviter à noyer son chagrin', out: [
        { p: 1, text: 'Les chagrins de caravanier savent nager. Il paie chaque leçon.', fx: { coins: 18, dirt: 1 } } ] } ] },
  { id: 'taverne_rivale', title: 'Le Goret Content', icon: 'mug', look: { kind: 'marchand', seed: 70 }, w: 6, once: true, cond: S => S.renown >= 70,
    text: 'Une taverne rivale ouvre de l’autre côté du pont : « Au Goret Content ». Première chope gratuite, et une enseigne qui ressemble beaucoup à la vôtre, en plus souriant.',
    choices: [
      { label: 'Riposter par une tournée générale (50 deniers)', needCoins: 50, out: [
        { p: 1, text: 'Les clients boivent là-bas, puis reboivent ici. Le pont n’a jamais autant servi.', fx: { coins: -50, crowd: 1.3, renown: 7 } } ] },
      { label: 'Y envoyer un espion assoiffé', out: [
        { p: .5, text: 'Il revient avec un secret de brassage, trois chopes et un goret.', fx: { hint: true, items: { viande: 3 } } },
        { p: .5, text: 'Il y travaille désormais. Il dit que l’ambiance est bonne.', fx: { moral: -5, renown: -1 } } ] },
      { label: 'Souhaiter la bienvenue au patron', out: [
        { p: 1, text: 'Il est charmant. C’est très contrariant.', fx: { crowd: .85, fav: { guilde: 5, village: 3 } } } ] } ] },

  // ---------- Couronne, nobles ----------
  { id: 'jaugeur', title: 'Le jaugeur royal', icon: 'mug', look: { kind: 'soldat', seed: 13 }, w: 8, once: false, cond: S => S.day >= 3,
    text: 'Un officier mesure vos chopes avec une règle d’argent. « Il manque un doigt », dit-il. Il ne précise pas si c’est une unité ou une menace.',
    choices: [
      { label: 'Glisser quelques deniers sous la règle (25 deniers)', needCoins: 25, out: [
        { p: .7, text: 'Après vérification, un doigt est une notion très personnelle.', fx: { coins: -25, fav: { couronne: 4 } } },
        { p: .3, text: 'Il les mesure aussi. Ils sont trop courts, comme votre avenir de corrupteur.', fx: { coins: -40, fav: { couronne: -4 } } } ] },
      { label: 'Remplir désormais à ras bord', out: [
        { p: 1, text: 'Le village exulte. Votre brasseur pleure dans la cuve, à ras bord lui aussi.', fx: { loseBarrels: 1, fav: { village: 5, couronne: 3 } } } ] },
      { label: 'Mesurer les siens', out: [
        { p: .5, text: 'La salle rit, l’officier aussi, une demi-seconde après la salle.', fx: { renown: 4, moral: 3 } },
        { p: .5, text: 'Il compte neuf doigts et beaucoup d’amendes.', fx: { coins: -30, fav: { couronne: -4 }, moral: 2 } } ] } ] },
  { id: 'recruteurs', title: 'La Couronne recrute', icon: 'sword', look: { kind: 'soldat', seed: 42 }, w: 6, once: false, cond: S => S.renown >= 50,
    text: 'Deux sergents veulent installer leur table de recrutement chez vous. Leur méthode : une chope, une plume, et un réveil difficile en uniforme.',
    choices: [
      { label: 'Louer la table', out: [
        { p: .6, text: 'La Couronne paie rubis sur l’ongle. Le village compte ses fils.', fx: { coins: 42, fav: { couronne: 5, village: -7 } } },
        { p: .4, text: 'Un père de famille vient discuter, avec ses six frères.', fx: { coins: 35, fav: { couronne: 4, village: -4 }, brawl: true } } ] },
      { label: 'Prévenir discrètement les jeunes gens', out: [
        { p: .65, text: 'Les sergents n’ont enrôlé qu’un épouvantail. Il est déjà caporal.', fx: { fav: { village: 8, couronne: -3 } } },
        { p: .35, text: 'Les sergents ont l’oreille fine et le rapport facile.', fx: { fav: { village: 7, couronne: -9 } } } ] },
      { label: 'Enivrer les sergents', out: [
        { p: .5, text: 'Ils se sont recrutés mutuellement. Tout est en règle.', fx: { loseBarrels: 1, coins: 35, renown: 5 } },
        { p: .5, text: 'Ils boivent très bien et ne signent rien.', fx: { loseBarrels: 1, coins: 20 } } ] } ] },
  { id: 'duel', title: 'Duel au troisième tabouret', icon: 'sword', look: { kind: 'chevalier', seed: 11 }, w: 6, once: false, cond: S => S.renown >= 220,
    text: 'Deux chevaliers se disputent le même tabouret, donc l’honneur. Ils exigent un duel, un arbitre et, si possible, des témoins d’un bon milieu.',
    choices: [
      { label: 'Vendre des places assises', out: [
        { p: .5, text: 'Duel splendide. Le tabouret l’emporte aux points.', fx: { coins: 90, renown: 6, dirt: 5 } },
        { p: .5, text: 'Le public a pris parti, puis les tabourets restants.', fx: { coins: 50, brawl: true, dirt: 7, moral: -3 } } ] },
      { label: 'Offrir un second tabouret, doré (90 deniers)', needCoins: 90, out: [
        { p: 1, text: 'L’honneur est sauf et bien assis. On cite votre sagesse jusqu’au château.', fx: { coins: -90, renown: 18, moral: 3, crowd: 1.15, fav: { couronne: 6 } } } ] },
      { label: 'Retirer le tabouret', out: [
        { p: .5, text: 'Privés de motif, ils commandent debout, vaguement tristes.', fx: { moral: 3 } },
        { p: .5, text: 'Ils s’unissent aussitôt contre vous. La chevalerie n’est pas morte.', fx: { renown: -5, fav: { couronne: -3 } } } ] } ] },
  { id: 'incognito', title: 'Un inconnu très connu', icon: 'crown', look: { kind: 'noble', seed: 18 }, w: 5, once: true, cond: S => S.renown >= 180,
    text: 'Un « simple berger » en bottes de soie goûte votre bière en levant le petit doigt. Son mouton porte un collier de perles. Toute la salle fait semblant.',
    choices: [
      { label: 'Jouer le jeu et lui parler moutons', out: [
        { p: .6, text: 'Il repart enchanté du peuple et en parlera à sa cousine, la comtesse.', fx: { renown: 9, fav: { couronne: 6 } } },
        { p: .4, text: 'Il a pris goût au rôle et demandé à dormir dans l’étable. Vous avez dû y nettoyer.', fx: { renown: 6, moral: -4 } } ] },
      { label: 'Lui servir ce qu’il y a de mieux (80 deniers)', needCoins: 80, out: [
        { p: .65, text: 'Il laisse une bague en pourboire. « C’est courant, chez les bergers. »', fx: { coins: 90, renown: 5 } },
        { p: .35, text: 'Il trouve cela « délicieusement rustique ». C’était votre maximum.', fx: { coins: -80, renown: 6 } } ] },
      { label: 'Lui faire payer le tarif « berger »', out: [
        { p: 1, text: 'Quatre-vingts deniers la chope. Il ignorait le cours de la chope. Son intendant, non.', fx: { coins: 80, fav: { couronne: -11 } } } ] } ] },
  { id: 'chasse_comtesse', title: 'La chasse de la comtesse', icon: 'viande', look: { kind: 'noble', seed: 53 }, w: 6, once: false, cond: S => S.renown >= 300,
    text: 'La comtesse, quarante cavaliers et soixante chiens bottés de boue veulent déjeuner. Maintenant. Les chiens ont déjà choisi leurs places.',
    choices: [
      { label: 'Dresser un banquet (140 deniers)', needCoins: 140, out: [
        { p: .65, text: 'La comtesse déclare la maison « tolérable ». Ses gens n’avaient jamais entendu pareil éloge.', fx: { coins: -140, renown: 26, fav: { couronne: 10 }, dirt: 6 } },
        { p: .35, text: 'Un chien a mangé le rôti, la comtesse l’a trouvé réussi. Le chien.', fx: { coins: -140, renown: 12, fav: { couronne: 4 }, dirt: 9 } } ] },
      { label: 'Servir le tout-venant et la vraie facture', out: [
        { p: 1, text: 'L’intendant paie en pinçant les lèvres. La salle entière sent le chien mouillé.', fx: { coins: 110, moral: -4, fav: { couronne: -7 }, dirt: 9 } } ] },
      { label: 'Échanger le repas contre du gibier', out: [
        { p: 1, text: 'Un sanglier entier. Votre enseigne détourne le regard.', fx: { items: { viande: 16 }, fav: { couronne: 1 }, dirt: 7 } } ] } ] },
  { id: 'percepteur', title: 'L’impôt sur les fenêtres', icon: 'scroll', look: { kind: 'noble', seed: 65 }, w: 6, once: false, cond: S => S.renown >= 200 && S.coins > 250,
    text: 'Le percepteur annonce une taxe sur les fenêtres. Il en compte neuf, plus un trou dans le mur qu’il qualifie de « fenêtre d’intention ».',
    choices: [
      { label: 'Payer (110 deniers)', needCoins: 110, out: [
        { p: 1, text: 'Vous recevez un reçu, un sourire et un courant d’air désormais officiel.', fx: { coins: -110, fav: { couronne: 8 } } } ] },
      { label: 'Boucher les fenêtres pour la journée', out: [
        { p: .6, text: 'On dîne à tâtons. Deux fiançailles, aucune taxe.', fx: { crowd: .7, moral: -3 } },
        { p: .4, text: 'Il taxe les planches.', fx: { crowd: .7, coins: -70, fav: { couronne: -3 } } } ] },
      { label: 'Lui montrer les fenêtres du Goret Content', out: [
        { p: .5, text: 'Il court les compter. La concurrence a tellement de lumière.', fx: { fav: { guilde: -7 } } },
        { p: .5, text: 'Il en revient, avec un appétit fiscal renouvelé.', fx: { coins: -140, fav: { guilde: -4 } } } ] } ] },
  { id: 'heraut', title: 'Répétition générale', icon: 'crown', look: { kind: 'roi', seed: 1 }, w: 7, once: true, cond: S => S.renown >= 380,
    text: 'Un sosie du roi se présente : il éprouve les auberges avant le vrai. Il exige une révérence, un fauteuil et votre meilleur tonneau. Il fait cela tous les mardis.',
    choices: [
      { label: 'Le recevoir comme le vrai (180 deniers)', needCoins: 180, out: [
        { p: .7, text: 'Rapport élogieux. Il note aussi que votre révérence craque au niveau du genou.', fx: { coins: -180, renown: 32, fav: { couronne: 12 }, loseBarrels: 1 } },
        { p: .3, text: 'Un second sosie arrive. Ils se saluent longuement, à vos frais.', fx: { coins: -210, renown: 20, fav: { couronne: 8 }, loseBarrels: 1 } } ] },
      { label: 'Lui confier un spectacle payant', out: [
        { p: .6, text: 'Il salue la foule jusqu’à minuit. Le meilleur règne que le comté ait connu.', fx: { crowd: 1.6, fav: { couronne: -8 }, dirt: 6 } },
        { p: .4, text: 'Il promulgue trois lois. Deux sont restées en vigueur, dont une contre vous.', fx: { crowd: 1.5, coins: -90, fav: { couronne: -8 } } } ] },
      { label: 'Le traiter en client ordinaire', out: [
        { p: .5, text: '« Enfin », souffle-t-il. Il recommande chaudement votre franchise.', fx: { renown: 8, coins: 30 } },
        { p: .5, text: 'Il quitte son rôle un instant, juste le temps de l’affront.', fx: { fav: { couronne: -6 }, coins: 30 } } ] } ] },

  // ---------- Brassage, savants, rumeurs ----------
  { id: 'alchimiste', title: 'La cuvée de l’alchimiste', icon: 'star', look: { kind: 'noble', seed: 26 }, w: 6, once: false, cond: S => S.renown >= 35 && S.known.length < 12 && S.rooms.some(r => r.type === 'brasserie'),
    text: 'Un alchimiste sans sourcils veut utiliser votre brasserie. Il promet de l’or, ou à défaut quelque chose de buvable, ou à défaut quelque chose.',
    choices: [
      { label: 'Lui prêter la cuve et du grain', needItem: { orge: 6 }, out: [
        { p: .45, text: 'Pas d’or, mais une formule de brassage. Il est effondré, vous beaucoup moins.', fx: { items: { orge: -6 }, hint: true, dirt: 3 } },
        { p: .3, text: 'Deux tonneaux d’une cervoise lumineuse. On retrouve les ivrognes plus facilement.', fx: { items: { orge: -6 }, barrels: [{ style: 'cervoise', q: 66, n: 2 }], dirt: 2 } },
        { p: .25, text: 'La cuve est intacte. Le plafond a pris la recette de plein fouet.', fx: { items: { orge: -6 }, dirt: 8, moral: -5 } } ] },
      { label: 'Lui vendre vos cendres, « très anciennes »', out: [
        { p: .7, text: 'Vingt-cinq deniers le seau. L’alchimie fonctionne, dans ce sens-là.', fx: { coins: 25 } },
        { p: .3, text: 'Il les analyse. Elles datent d’hier et il le dit partout.', fx: { coins: 10, renown: -4 } } ] },
      { label: 'Protéger vos sourcils et refuser', out: [
        { p: 1, text: 'Au soir, un éclair vert au loin. L’équipe vous regarde avec un respect neuf.', fx: { moral: 3 } } ] } ] },
  { id: 'critique', title: 'La plume et la fourchette', icon: 'book', look: { kind: 'noble', seed: 34 }, w: 6, once: false, cond: S => S.renown >= 110,
    text: 'Maître Jean Chipote rédige un guide des tables du royaume. Il note tout : le pain, la mousse, l’inclinaison du plancher. Il a refermé trois auberges d’un adjectif.',
    choices: [
      { label: 'Soigner chaque détail (60 deniers)', needCoins: 60, out: [
        { p: .7, text: '« Honnête », écrit-il. On vous assure que c’est son mot le plus tendre.', fx: { coins: -60, renown: 18 } },
        { p: .3, text: '« Appliqué », écrit-il. L’équipe le prend très mal, sans savoir pourquoi.', fx: { coins: -60, renown: 8, moral: -4 } } ] },
      { label: 'Ne rien changer', out: [
        { p: .5, text: '« Une sincérité presque agressive. » Les curieux affluent.', fx: { renown: 8, crowd: 1.1 } },
        { p: .5, text: '« Le plancher penche, la conversation aussi. »', fx: { renown: -6 } } ] },
      { label: 'Lui dicter la critique', needRole: 'garde', out: [
        { p: .5, text: 'Avec le garde derrière lui, son style gagne en chaleur.', fx: { renown: 9, fav: { guilde: -6 } } },
        { p: .5, text: 'Il publie aussi les circonstances de la rédaction.', fx: { renown: -5, fav: { guilde: -4 }, moral: 2 } } ] } ] },
  { id: 'fantome', title: 'Le fantôme de la cave', icon: 'skull', look: null, w: 6, once: true, cond: S => S.day >= 6,
    text: 'On entend gémir sous le plancher, la nuit. Le personnel parle d’un ancien propriétaire mort de soif, ce qui serait tout de même un comble.',
    choices: [
      { label: 'Vendre des nuits d’épouvante', out: [
        { p: .65, text: 'Grand succès. Le fantôme n’a pas réclamé sa part, contrairement au barde.', fx: { crowd: 1.35, moral: -6 } },
        { p: .35, text: 'Le fantôme était un blaireau. Les clients exigent un remboursement, ou le blaireau.', fx: { crowd: 1.1, coins: -15, renown: -2 } } ] },
      { label: 'Faire exorciser la cave (26 deniers)', needCoins: 26, out: [
        { p: 1, text: 'L’esprit est parti. Le moine aussi, avec la même tête que s’il l’avait connu.', fx: { coins: -26, moral: 5, fav: { eglise: 4 } } } ] },
      { label: 'Descendre lui parler', out: [
        { p: .4, text: 'Il ne veut qu’une chose : qu’on brasse mieux. Il précise comment.', fx: { hint: true } },
        { p: .6, text: 'C’était le vent. Vous lui avez quand même tout raconté, et vous allez mieux.', fx: { moral: 2 } } ] } ] },
  { id: 'dragon', title: 'On aurait vu un dragon', icon: 'anger', look: { kind: 'paysan', seed: 77 }, w: 5, once: false, cond: S => S.day >= 8,
    text: 'Un berger jure avoir vu un dragon sur la colline. Il en est à son quatrième récit et le dragon a déjà deux têtes, un titre et des dettes.',
    choices: [
      { label: 'Offrir à boire tant que le dragon grandit (16 deniers)', needCoins: 16, out: [
        { p: .7, text: 'À la nuit, il a sept têtes. La salle est pleine et personne n’ose rentrer.', fx: { coins: -16, crowd: 1.35, dirt: 3 } },
        { p: .3, text: 'À la nuit, il y croit lui-même et fait évacuer la salle.', fx: { coins: -16, crowd: .85, renown: 3 } } ] },
      { label: 'Monter une expédition', out: [
        { p: .4, text: 'C’était une grange en feu. Les propriétaires vous remercient, trempés.', fx: { fav: { village: 9 }, moral: -2 } },
        { p: .6, text: 'C’était une vache, à contre-jour. L’expédition jure de garder le secret, mal.', fx: { renown: 2, moral: 2, crowd: .85 } } ] },
      { label: 'Rétablir la vérité', out: [
        { p: 1, text: 'La Couronne vous félicite d’avoir calmé les esprits. Les esprits s’ennuient.', fx: { fav: { couronne: 5 }, crowd: .9 } } ] } ] },
  { id: 'livre_grandtante', title: 'Le carnet de grand-tante', icon: 'book', look: null, w: 7, once: true, cond: S => S.day >= 2 && !S.known.includes('blonde'),
    text: 'Derrière une pierre de l’âtre, le carnet de votre grand-tante. La moitié parle de brassage. L’autre énumère ses ennemis, par ordre alphabétique.',
    choices: [
      { label: 'Étudier la moitié brassage', out: [
        { p: 1, text: 'Entre deux taches, une recette oubliée se laisse deviner. L’équipe attend vos ordres, assise.', fx: { hint: true, crowd: .9 } } ] },
      { label: 'Lire les ennemis à voix haute au comptoir', out: [
        { p: .6, text: 'Succès considérable. Onze descendants sont dans la salle, et fiers.', fx: { crowd: 1.25, renown: 3 } },
        { p: .4, text: 'Onze descendants sont dans la salle, et moins fiers que prévu.', fx: { crowd: 1.1, brawl: true, renown: 3 } } ] },
      { label: 'Vendre le carnet à la guilde', out: [
        { p: 1, text: 'La guilde paie bien. Elle a cherché son nom à la lettre G, et l’a trouvé.', fx: { coins: 30, fav: { guilde: 3 } } } ] } ] },
  { id: 'cuve_folle', title: 'La cuve déborde d’idées', icon: 'brasserie', look: { kind: 'brasseur', seed: 4 }, w: 7, once: false,
    cond: S => S.staff.some(p => p.role === 'brasseur') && S.rooms.some(r => r.type === 'brasserie'),
    text: 'Votre brasseur a laissé fermenter un fond de cuve « pour voir ». Il voit. La mousse atteint la porte et avance à la vitesse d’un moine pressé.',
    choices: [
      { label: 'Mettre la mousse en tonneau', out: [
        { p: .6, text: 'Surprise : c’est bon. Le brasseur feint de ne pas être surpris du tout.', fx: { barrels: [{ style: 'cervoise', q: 68, n: 1 }], dirt: 5 } },
        { p: .4, text: 'C’est buvable, dans le sens où cela coule.', fx: { barrels: [{ style: 'petite', q: 28, n: 1 }], dirt: 6 } } ] },
      { label: 'Laisser le brasseur poursuivre ses essais', needItem: { orge: 4 }, out: [
        { p: .5, text: 'Il ne dort plus, mais il tient une piste sérieuse.', fx: { items: { orge: -4 }, hint: true, dirt: 5 } },
        { p: .5, text: 'Il tient une piste. Elle mène au plafond.', fx: { items: { orge: -4 }, xp: 12, dirt: 7 } } ] },
      { label: 'Tout jeter et tout récurer', out: [
        { p: 1, text: 'La taverne n’a jamais été si propre, ni le brasseur si silencieux.', fx: { dirt: -4, moral: -3 } } ] } ] },
  { id: 'barde_faux', title: 'Un barde à prix cassé', icon: 'note', look: { kind: 'barde', seed: 24 }, w: 7, once: false, cond: S => S.day >= 2,
    text: 'Un barde errant propose de jouer contre le couvert. Il connaît une ballade de soixante couplets. Son luth a trois cordes et beaucoup de volonté.',
    choices: [
      { label: 'Le laisser jouer', out: [
        { p: .55, text: 'Au trentième couplet, la salle chante. Au soixantième, elle le porte en triomphe.', fx: { crowd: 1.25, items: { legumes: -1 }, moral: -2 } },
        { p: .45, text: 'Au quatrième couplet, une chope a pris son envol.', fx: { crowd: .9, brawl: true } } ] },
      { label: 'Le payer pour qu’il joue ailleurs (10 deniers)', needCoins: 10, out: [
        { p: .7, text: 'Il joue devant le Goret Content. Vous n’avez jamais aussi bien placé dix deniers.', fx: { coins: -10, crowd: 1.1 } },
        { p: .3, text: 'Il revient le lendemain avec deux confrères et le même tarif.', fx: { coins: -20, moral: 2 } } ] },
      { label: 'Lui offrir une corde et un conseil', out: [
        { p: 1, text: 'Quatre cordes, c’est un début. Il chantera votre bonté, dans une autre région.', fx: { coins: -5, renown: 3 } } ] } ] },
  { id: 'cartographe', title: 'Perdue par la carte', icon: 'scroll', look: { kind: 'marchand', seed: 82 }, w: 5, once: true, cond: S => S.renown >= 130,
    text: 'Une cartographe dessine la route royale et peut y faire figurer votre taverne. En or, en noir, ou, dit-elle en regardant sa chope, sous la forme d’un marécage.',
    choices: [
      { label: 'En lettres d’or (100 deniers)', needCoins: 100, out: [
        { p: 1, text: 'Vous êtes plus grand que le château. Les voyageurs arrivent déjà, surpris par l’échelle.', fx: { coins: -100, renown: 20, crowd: 1.2 } } ] },
      { label: 'En noir, avec un repas', out: [
        { p: .7, text: 'Un petit point honnête, au bon endroit. C’est déjà rare, sur une carte.', fx: { coins: -15, renown: 5 } },
        { p: .3, text: 'Le point est tombé dans le lac. Des pêcheurs vous cherchent.', fx: { coins: -15, renown: 1, moral: 2 } } ] },
      { label: 'Lui faire dessiner un raccourci pour les marchands', out: [
        { p: 1, text: 'La guilde gagne une heure, l’abbaye perd ses passants et son sourire.', fx: { fav: { guilde: 8, eglise: -6 } } } ] } ] }
];

const NEWS = [
  { t: 'Oyez ! Le puits du village est de nouveau à l’eau. Merci de votre patience.' },
  { t: 'Le meunier dément formellement dormir au moulin. Il s’y repose les yeux.' },
  { t: 'Perdu : une échelle. La personne restée sur le toit remercie d’avance.' },
  { t: 'Le barbier offre une dent arrachée pour deux dents arrachées.' },
  { t: 'La sorcière du bois ferme pour congés. Les malédictions en cours restent valables.' },
  { t: 'Un trésor aurait été enterré dans la région. Les taupes sont interrogées.' },
  { t: 'Le concours du plus gros navet est annulé. Le navet refuse de sortir de terre.' },
  { t: 'Le crieur du village voisin a perdu la voix. On ne l’a appris que par hasard.' },
  { t: 'Le pont est réparé. L’ancien reste ouvert aux amateurs de baignade.' },
  { t: 'Un chevalier cherche une quête, de préférence à moins d’une journée de cheval.' },
  { t: 'Le guet a arrêté une ombre suspecte. Son propriétaire est libre.' },
  { t: 'Le savant du château affirme que la Terre est ronde. Les charretiers demandent où est la pente.' },
  { t: 'Grande vente de cottes de mailles. Quelques trous d’origine.' },
  { t: 'L’astrologue annonce un imprévu. Il ne l’avait pas vu venir.' },
  { t: 'Le forgeron rappelle que tout ce qui rougeoie ne se touche pas.' },
  { t: 'Un âne a été élu doyen du hameau. Son discours fut bref et apprécié.' },
  { t: 'Le fossoyeur prend sa retraite. Il laisse un grand vide, bien d’équerre.' },
  { t: 'Printemps : les fossés refleurissent, les ivrognes y dorment mieux.', cond: S => S.season === 0 },
  { t: 'Les agneaux sont nés. Le loup a fait parvenir ses félicitations.', cond: S => S.season === 0 },
  { t: 'Giboulées ce matin : le bain annuel de plusieurs habitants est validé.', cond: S => S.season === 0 },
  { t: 'Été : le curé autorise l’ombre du clocher, à tour de rôle.', cond: S => S.season === 1 },
  { t: 'La rivière est si basse que les poissons saluent en passant.', cond: S => S.season === 1 },
  { t: 'Un chevalier est resté en armure à midi. Il est servi avec des légumes.', cond: S => S.season === 1 },
  { t: 'Automne : les feuilles tombent, les prix hésitent.', cond: S => S.season === 2 },
  { t: 'Cueillette de champignons : le voisin a trouvé les bons. On attend confirmation demain.', cond: S => S.season === 2 },
  { t: 'Les vendanges sont finies. Les vendangeurs aussi.', cond: S => S.season === 2 },
  { t: 'Hiver : le loup est au village. Il demande s’il reste une place près du feu.', cond: S => S.season === 3 },
  { t: 'Le lac a gelé. Le passeur loue désormais ses bras et sa mauvaise humeur.', cond: S => S.season === 3 },
  { t: 'Il neige sur le château. Le roi a exigé des explications.', cond: S => S.season === 3 },
  { t: 'On parle d’une nouvelle taverne au bord du chemin. Le toit tiendrait presque.', cond: S => S.day <= 6 },
  { t: 'La taverne du Sanglier n’a encore empoisonné personne. Prometteur.', cond: S => S.day <= 10 },
  { t: 'Le Sanglier Couronné aurait de la bière. De la vraie, avec du goût dedans.', cond: S => S.renown >= 60 },
  { t: 'Des pèlerins font un détour par le Sanglier. L’abbaye parle de « ferveur latérale ».', cond: S => S.renown >= 120 },
  { t: 'Des chevaliers au Sanglier Couronné : prière de garer les destriers en épi.', cond: S => S.renown >= 220 },
  { t: 'Un noble aurait souri au Sanglier Couronné. Les médecins restent prudents.', cond: S => S.renown >= 340 },
  { t: 'Le roi aurait demandé la route du Sanglier. On repeint la route.', cond: S => S.renown >= 450 },
  { t: 'Le village lève sa chope au tavernier. Plusieurs fois. Par précaution.', cond: S => S.fav.village >= 70 },
  { t: 'L’abbaye prie pour le tavernier. Elle ne dit pas dans quel sens.', cond: S => S.fav.eglise < 30 },
  { t: 'La guilde salue un tavernier de parole, et recompte tout de même.', cond: S => S.fav.guilde >= 70 },
  { t: 'Les gens du roi posent des questions sur la taverne. Surtout : « Est-ce ouvert ? »', cond: S => S.fav.couronne >= 60 },
  { t: 'Au Sanglier, la carte des bières est plus longue que celle du royaume.', cond: S => S.known.length >= 8 },
  { t: 'On embauche tant au Sanglier que le guet craint de manquer de fainéants.', cond: S => S.staff.length >= 7 }
];
