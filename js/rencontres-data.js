// Fabriqué par dev/importer-v3.py : ne pas modifier à la main.
const FICHES = [
 {
  "id": "pnj_01",
  "nom": "Gérard de Grive",
  "quete": "Le fût qui grogne",
  "rare": false,
  "cuisine": false,
  "apparition": "Un tonneau éternue dans la cave. Un groin humide pointe sous le robinet.",
  "dialogue": "Je prends une bière. Pour la bête. Moi, je travaille.",
  "choix": [
   {
    "id": "pnj_01_A",
    "r": "La première est offerte si tu le dresses.",
    "t": "Le marcassin apprend à flairer le bon malt. Le brasseur le nomme contremaître avant midi.",
    "fx": {
     "deniers": -8,
     "mod": {
      "stat": "vitesse_brassage",
      "pct": 25,
      "jours": 2
     }
    }
   },
   {
    "id": "pnj_01_B",
    "r": "Combien pour que ça ressemble à une chasse au dragon ?",
    "t": "Gérard rugit dans le tonneau. Tu vends des places jusqu’à ce que le dragon réclame sa maman.",
    "fx": {
     "deniers": 36,
     "renommee": -2
    }
   },
   {
    "id": "pnj_01_C",
    "r": "Laissez-le dormir. J’ai eu une longue journée, moi aussi.",
    "t": "Gérard accroche une pancarte « Chut ». Au matin, trois enfants amènent leurs parents voir la bête.",
    "fx": {
     "arrivees_demain": 3
    }
   },
   {
    "id": "pnj_01_D",
    "r": "C’est mon associé. Il a sa part des bénéfices.",
    "t": "Gérard prend la plaisanterie au sérieux. Le marcassin repart avec quinze deniers dans le groin.",
    "fx": {
     "deniers": -15
    }
   }
  ]
 },
 {
  "id": "pnj_02",
  "nom": "Jasquille la Rime",
  "quete": "La tournée des rimes",
  "rare": false,
  "cuisine": false,
  "apparition": "Deux tables attendent leur commande. Une dame au premier rang accorde déjà son tambourin.",
  "dialogue": "Donne-moi un mot qui rime avec « chope ». Et évite « vieille taupe », ma mère est là.",
  "choix": [
   {
    "id": "pnj_02_A",
    "r": "Échoppe. Et tu glisses mon adresse au refrain.",
    "t": "Le refrain est si bon que les voisins le chantent encore en faisant la queue le lendemain.",
    "fx": {
     "arrivees_demain": 3
    }
   },
   {
    "id": "pnj_02_B",
    "r": "Galope ! Le dernier à finir paie la tournée.",
    "t": "Un marchand gagne en versant sa bière dans ses bottes. Le perdant règle la note en jurant de ne jamais revenir.",
    "fx": {
     "deniers": 27,
     "arrivees_demain": -1
    }
   },
   {
    "id": "pnj_02_C",
    "r": "Vieille taupe. Je prends le risque.",
    "t": "Sa mère bondit sur scène. « Enfin quelqu’un qui connaît mon nom de scène ! » Elle propose ses services.",
    "fx": {
     "candidat": "La Vieille Taupe",
     "renommee": 1
    }
   },
   {
    "id": "pnj_02_D",
    "r": "Une chope, ça ne rime à rien quand elle est vide.",
    "t": "Jasquille comprend que la tournée est offerte. L’orchestre aussi. Tu ignorais qu’il y avait un orchestre.",
    "fx": {
     "deniers": -21,
     "arrivees_demain": 1
    }
   }
  ]
 },
 {
  "id": "pnj_03",
  "nom": "Yseult d’Enfer",
  "quete": "Un froid entre nous",
  "rare": false,
  "cuisine": false,
  "apparition": "Une cliente entre, suivie de son reflet avec trois secondes de retard. Dans la glace, une main désigne la théière.",
  "dialogue": "Deux bières bien fraîches. Si elle dit qu’elle n’a pas soif, elle ment.",
  "choix": [
   {
    "id": "pnj_03_A",
    "r": "Je vais lui demander moi-même.",
    "t": "Le reflet choisit une tisane et t’apprend à servir deux tables à la fois. Il exige une pause au bout de deux jours.",
    "fx": {
     "mod": {
      "stat": "vitesse_service",
      "pct": 20,
      "jours": 2
     }
    }
   },
   {
    "id": "pnj_03_B",
    "r": "Deux bières, deux additions.",
    "t": "Le reflet paie en pièces inversées. Le numismate du village les achète à prix d’or.",
    "fx": {
     "deniers": 24
    }
   },
   {
    "id": "pnj_03_C",
    "r": "Chez moi, les reflets boivent à moitié prix.",
    "t": "Le lendemain, quatre miroitiers arrivent avec des échantillons. Il faut relancer la brasserie à tes frais.",
    "fx": {
     "deniers": -12,
     "arrivees_demain": 4
    }
   },
   {
    "id": "pnj_03_D",
    "r": "Les gens en retard attendent dehors.",
    "t": "Le reflet sort. Toutes les bouteilles perdent leur éclat et les clients jurent qu’on leur sert de l’eau sale.",
    "fx": {
     "renommee": -1,
     "arrivees_demain": -1
    }
   }
  ]
 },
 {
  "id": "pnj_04",
  "nom": "Clarisse Mélisse",
  "quete": "Ça mousse ou ça pousse ?",
  "rare": false,
  "cuisine": false,
  "apparition": "Une tige se faufile le long du comptoir et s’enroule autour du robinet. Clarisse tire doucement sur son pot.",
  "dialogue": "Une bière pour ma mélisse. Elle traverse une rupture avec le basilic.",
  "choix": [
   {
    "id": "pnj_04_A",
    "r": "Je connais un thym célibataire.",
    "t": "Les pots passent la soirée rebord contre rebord. Clarisse baptise la bière de leurs noces.",
    "fx": {
     "recette": "La Double Racine"
    }
   },
   {
    "id": "pnj_04_B",
    "r": "Une pinte et une paille bien longue.",
    "t": "La mélisse aspire le verre puis le tonnelet. Clarisse paie chaque goutte, mais il faudra refuser deux habitués demain.",
    "fx": {
     "deniers": 39,
     "arrivees_demain": -2
    }
   },
   {
    "id": "pnj_04_C",
    "r": "La tisane maison devrait lui faire du bien.",
    "t": "La plante reconnaît sa tante dans la théière. Clarisse te demande de respecter le deuil de la famille.",
    "fx": {
     "renommee": -2
    }
   },
   {
    "id": "pnj_04_D",
    "r": "On ferme tôt. Je vous laisse la salle pour en parler.",
    "t": "Le lendemain, une haie en fleurs dessine un cœur autour de l’enseigne. La soirée écourtée t’a coûté quelques ventes.",
    "fx": {
     "deniers": -15,
     "renommee": 3
    }
   }
  ]
 },
 {
  "id": "pnj_05",
  "nom": "Armand des Ronces",
  "quete": "La table de l’ombre",
  "rare": false,
  "cuisine": false,
  "apparition": "Soir de pluie. Une silhouette hésite devant la table du fond. Son manteau goutte et une brindille dépasse de sa capuche.",
  "dialogue": "Une pinte, dos au mur, vue sur la porte. Et si quelqu’un demande, je suis une plante.",
  "choix": [
   {
    "id": "pnj_05_A",
    "r": "Très bien. Fougère ou ficus ?",
    "t": "« Fougère. » Un messager demande à arroser la fougère et glisse une pièce sous chaque feuille.",
    "fx": {
     "deniers": 21
    }
   },
   {
    "id": "pnj_05_B",
    "r": "La table est à vous. Pas besoin de me dire pourquoi.",
    "t": "Armand retrouve sa sœur après dix ans. Avant de partir, il promet de revenir avec une affaire délicate.",
    "fx": {
     "renommee": 2,
     "retour": "suite_05"
    }
   },
   {
    "id": "pnj_05_C",
    "r": "Pour trente deniers, je peux aussi oublier votre visage.",
    "t": "Il paie. Le lendemain, les rôdeurs ont rebaptisé l’auberge « Au Chantage Fleuri ».",
    "fx": {
     "deniers": 30,
     "renommee": -2
    }
   },
   {
    "id": "pnj_05_D",
    "r": "Patron, il y a une plante qui parle !",
    "t": "Trois curieux réservent pour demain. Armand disparaît par une fenêtre pourtant fermée. Le vitrier envoie sa facture.",
    "fx": {
     "deniers": -18,
     "arrivees_demain": 3
    }
   }
  ],
  "suite": {
   "id": "suite_05",
   "delai": 3,
   "quete": "La forêt a réservé",
   "apparition": "Sept capuches ruisselantes se serrent sous le porche. Chaque rôdeur tient un pot de terre.",
   "dialogue": "Tu as gardé mon secret. Tu pourrais cacher six autres fougères ?",
   "choix": [
    {
     "id": "suite_05_A",
     "r": "La serre est ouverte. Pas de noms.",
     "t": "Au matin, il ne reste que six pots et une bourse enterrée dans le septième.",
     "fx": {
      "deniers_demain": 36
     }
    },
    {
     "id": "suite_05_B",
     "r": "Si vous prenez le service en salle.",
     "t": "Les plats surgissent des ombres. Personne ne voit les serveurs, mais tout arrive chaud.",
     "fx": {
      "mod": {
       "stat": "vitesse_service",
       "pct": 25,
       "jours": 2
      }
     }
    },
    {
     "id": "suite_05_C",
     "r": "Je ne cache que les plantes à fleurs.",
     "t": "Six rôdeurs se coiffent de marguerites. Des peintres réservent pour demain.",
     "fx": {
      "arrivees_demain": 4
     }
    },
    {
     "id": "suite_05_D",
     "r": "Je ferme. Trop de racines sur le parquet.",
     "t": "Armand hoche la tête et recommande la concurrence aux marcheurs.",
     "fx": {
      "renommee": -1,
      "arrivees_demain": -2
     }
    }
   ]
  }
 },
 {
  "id": "pnj_06",
  "nom": "Gontrand le Grisbi",
  "quete": "L’appoint du mage",
  "rare": false,
  "cuisine": false,
  "apparition": "Le mage dépose une pièce de verre sur le comptoir. Une lueur s’attarde entre deux lattes du plancher.",
  "dialogue": "Cette pièce vaut cent sous. Demain. Aujourd’hui, je peux faire une lumière.",
  "choix": [
   {
    "id": "pnj_06_A",
    "r": "Éclaire mon enseigne jusqu’au marché de demain.",
    "t": "Une petite lune se pose sur le toit. Deux charrettes quittent la grand-route pour l’admirer.",
    "fx": {
     "decor": "Lune de comptoir",
     "arrivees_demain": 2
    }
   },
   {
    "id": "pnj_06_B",
    "r": "Je veux bien attendre demain pour les cent sous.",
    "t": "À minuit, la pièce se change en cent sous de verre. Les enfants adorent. Le fournisseur beaucoup moins.",
    "fx": {
     "deniers": -9,
     "renommee": 1
    }
   },
   {
    "id": "pnj_06_C",
    "r": "Trouve-moi plutôt les pièces tombées entre les lattes.",
    "t": "Une étincelle revient avec dix-huit deniers et la dent en or du précédent propriétaire.",
    "fx": {
     "deniers": 18
    }
   },
   {
    "id": "pnj_06_D",
    "r": "Pas de monnaie, pas de magie, pas de bière.",
    "t": "« Voilà un homme qui sait compter jusqu’à un. » Il offre son spectacle à la taverne d’en face.",
    "fx": {
     "arrivees_demain": -2
    }
   }
  ]
 },
 {
  "id": "pnj_07",
  "nom": "Tyrhum le Fin",
  "quete": "Le prix du silence",
  "rare": false,
  "cuisine": false,
  "apparition": "Le diplomate pose un coussin brodé sur le comptoir. Trois clients se penchent pour mieux voir.",
  "dialogue": "On parie que je peux vendre ta bière deux fois son prix sans dire un mot ?",
  "choix": [
   {
    "id": "pnj_07_A",
    "r": "Marché conclu. Interdit d’écrire, aussi.",
    "t": "Il pose la pinte sur un coussin et s’incline. Un seigneur l’achète en croyant saluer une relique.",
    "fx": {
     "deniers": 24
    }
   },
   {
    "id": "pnj_07_B",
    "r": "Vends-la trois fois le prix. Je te laisse le tiers.",
    "t": "Tyrhum sort un écriteau « Dernière du royaume ». Une serveuse passe avec six autres. Le client exige des excuses.",
    "fx": {
     "deniers": 30,
     "renommee": -2
    }
   },
   {
    "id": "pnj_07_C",
    "r": "Tu saurais négocier avec le bailli sans parler ?",
    "t": "Après trois heures de silence, le bailli signe une remise pour avoir enfin le dernier mot.",
    "fx": {
     "remise_prochaine_taxe_pct": 25
    }
   },
   {
    "id": "pnj_07_D",
    "r": "Garde ton pari. Ici, tout le monde paie le même prix.",
    "t": "Il trinque avec les journaliers. « J’ai perdu mon pari, mais je crois que j’ai trouvé mon quartier général. »",
    "fx": {
     "renommee": 2
    }
   }
  ]
 },
 {
  "id": "pnj_08",
  "nom": "Jean Givré",
  "quete": "La garde de mousse",
  "rare": false,
  "cuisine": false,
  "apparition": "À la fermeture, on frappe trois fois. Une quatrième fois, beaucoup plus bas. Une plume blanche dépasse du bas de la porte.",
  "dialogue": "Une bière pour la sentinelle. Et de l’eau pour le chef.",
  "choix": [
   {
    "id": "pnj_08_A",
    "r": "L’eau dans une écuelle, je suppose ?",
    "t": "L’oie inspecte les chopes et tamponne le registre. Demain, la garnison fournira des bras pour le service.",
    "fx": {
     "mod": {
      "stat": "vitesse_service",
      "pct": 30,
      "jours": 1
     }
    }
   },
   {
    "id": "pnj_08_B",
    "r": "Le chef a droit à ma meilleure carafe.",
    "t": "L’oie y coince son bec. Jean paie la casse et les gardes veulent tous assister à la prochaine inspection.",
    "fx": {
     "deniers": 6,
     "arrivees_demain": 2
    }
   },
   {
    "id": "pnj_08_C",
    "r": "Désolé, le chef doit retirer son casque.",
    "t": "L’oie refuse. Jean annonce que tout le poste prendra désormais ses repas ailleurs.",
    "fx": {
     "arrivees_demain": -2
    }
   },
   {
    "id": "pnj_08_D",
    "r": "Je vous offre la bière si le chef surveille ma caisse.",
    "t": "À l’aube, l’oie a pincé deux voleurs et le percepteur. Tu retrouves une bourse, accompagnée d’une plainte.",
    "fx": {
     "deniers": 27,
     "renommee": -1
    }
   }
  ]
 },
 {
  "id": "pnj_09",
  "nom": "Sam Suffit",
  "quete": "Un tout petit en-cas",
  "rare": false,
  "cuisine": true,
  "apparition": "Sam dépose une pomme de terre sur le comptoir. Deux paires de sabots dépassent du rideau.",
  "dialogue": "Je vais prendre une pomme de terre. Vous la faites de combien de façons ?",
  "choix": [
   {
    "id": "pnj_09_A",
    "r": "Bouillie, rôtie ou écrasée. On partage les trois ?",
    "t": "Sam sort trois fourchettes et deux cousins de derrière le rideau. Demain, ils amènent leur club de jardinage.",
    "fx": {
     "deniers": -9,
     "arrivees_demain": 4
    }
   },
   {
    "id": "pnj_09_B",
    "r": "Une seule. Comme la faisait ma grand-mère.",
    "t": "Sam goûte en silence. « La mienne aussi ratait la cuisson. » Il finit le plat, les yeux humides.",
    "fx": {
     "renommee": 2
    }
   },
   {
    "id": "pnj_09_C",
    "r": "En sept services. La peau est en supplément.",
    "t": "Il règle le menu dégustation, puis publie une critique intitulée « Sept fois la même patate ».",
    "fx": {
     "deniers": 36,
     "renommee": -2
    }
   },
   {
    "id": "pnj_09_D",
    "r": "Ça dépend. Vous avez le temps de m’apprendre ?",
    "t": "Sam te montre comment transformer les restes en galettes. Sa grand-mère en mangeait trois avant le petit déjeuner.",
    "fx": {
     "recette": "Galette du lendemain"
    }
   }
  ]
 },
 {
  "id": "pnj_10",
  "nom": "Guili le Graveur",
  "quete": "La croûte de trop",
  "rare": false,
  "cuisine": true,
  "apparition": "Un pain oublié durcit dans la réserve. Le maçon tapote la croûte et note ses dimensions.",
  "dialogue": "Par les molaires de ma tante, vous appelez ça du pain ? J’en veux douze pour mon chantier.",
  "choix": [
   {
    "id": "pnj_10_A",
    "r": "Prenez la miche. Si le mur tient, parlez de moi.",
    "t": "Le mur tient. Guili laisse une plaque de pain gravée et trois ouvriers réservent pour demain.",
    "fx": {
     "decor": "Blason de mie",
     "arrivees_demain": 3
    }
   },
   {
    "id": "pnj_10_B",
    "r": "Avec ou sans garantie contre la pluie ?",
    "t": "Il achète la garantie. La première averse transforme le pigeonnier en soupe et tu rembourses les travaux.",
    "fx": {
     "deniers": -24
    }
   },
   {
    "id": "pnj_10_C",
    "r": "Douze demain, payables d’avance.",
    "t": "Guili pose une bourse. Deux habitués repartent dépités en voyant l’écriteau « Pain réservé au bâtiment ».",
    "fx": {
     "deniers": 42,
     "arrivees_demain": -2
    }
   },
   {
    "id": "pnj_10_D",
    "r": "Je vous le trempe dans la soupe, juste pour voir.",
    "t": "La cuillère plie. Guili te félicite pour la franchise et achète la miche comme pierre à aiguiser.",
    "fx": {
     "deniers": 12,
     "renommee": 1
    }
   }
  ]
 },
 {
  "id": "pnj_11",
  "nom": "Léon la Gaule",
  "quete": "La truite à vingt pas",
  "rare": false,
  "cuisine": true,
  "apparition": "Une mouche se pose sur la truite du jour. L’archer a déjà sorti une flèche.",
  "dialogue": "Je peux l’avoir d’ici. Ne bougez surtout pas le beurre.",
  "choix": [
   {
    "id": "pnj_11_A",
    "r": "D’accord. Mais si vous ratez, vous mangez le mur.",
    "t": "La flèche cloue la mouche sur l’addition. Un tonnerre d’applaudissements couvre le bruit du cadre qui tombe.",
    "fx": {
     "deniers": -9,
     "renommee": 2,
     "arrivees_demain": 1
    }
   },
   {
    "id": "pnj_11_B",
    "r": "Attendez. Je vends des billets.",
    "t": "La mouche s’envole avant le tir. Léon vise une olive pour sauver le spectacle, mais le public crie à la fraude.",
    "fx": {
     "deniers": 33,
     "renommee": -2
    }
   },
   {
    "id": "pnj_11_C",
    "r": "Une serviette suffira, champion.",
    "t": "Il attrape la mouche sans froisser le tissu. Les serveurs veulent apprendre ce geste. Il leur reste beaucoup de vaisselle.",
    "fx": {
     "mod": {
      "stat": "vitesse_service",
      "pct": 15,
      "jours": 2
     },
     "deniers": -6
    }
   },
   {
    "id": "pnj_11_D",
    "r": "Laissez. Elle avait réservé avant vous.",
    "t": "Léon salue la mouche et paie son couvert. Les voisins de table inspectent leur soupe avec inquiétude.",
    "fx": {
     "deniers": 9,
     "arrivees_demain": -1
    }
   }
  ]
 },
 {
  "id": "pnj_12",
  "nom": "Odile aux Cent Noms",
  "quete": "L’addition de personne",
  "rare": false,
  "cuisine": true,
  "apparition": "Trois commandes de tourte identiques arrivent sous trois noms différents. Sous son nez, un coin de moustache se soulève.",
  "dialogue": "Si Odile vient chercher sa tourte, dites-lui que je suis déjà passée.",
  "choix": [
   {
    "id": "pnj_12_A",
    "r": "Odile, votre moustache se décolle.",
    "t": "« Et moi qui avais mis ma plus belle ! » Elle te propose une serveuse capable de tenir trois rôles en même temps.",
    "fx": {
     "candidat": "Odile aux Cent Noms"
    }
   },
   {
    "id": "pnj_12_B",
    "r": "Trois noms, trois additions. Même pour vous.",
    "t": "Elle paie avec trois bourses différentes. Tu reconnais la tienne quand elle a déjà franchi la porte.",
    "fx": {
     "deniers": -15
    }
   },
   {
    "id": "pnj_12_C",
    "r": "Une seule tourte, trois parts et ça reste entre nous.",
    "t": "Trois sœurs identiques sortent de la cuisine. Elles apprécient ta discrétion et te laissent un pourboire.",
    "fx": {
     "deniers": 12,
     "renommee": 1
    }
   },
   {
    "id": "pnj_12_D",
    "r": "Je vous fais un tarif de groupe dès la quatrième identité.",
    "t": "Elle revient en évêque et commande le banquet de sa propre ordination. Le curé goûte peu la plaisanterie.",
    "fx": {
     "deniers": 36,
     "renommee": -1
    }
   }
  ]
 },
 {
  "id": "pnj_13",
  "nom": "Cerseuil de Porte",
  "quete": "Le banquet des absents",
  "rare": false,
  "cuisine": true,
  "apparition": "Une notable réserve toute la salle pour deux personnes. Une queue rousse dépasse de son panier.",
  "dialogue": "J’attends mes alliés les plus fidèles. Une chaise devrait suffire.",
  "choix": [
   {
    "id": "pnj_13_A",
    "r": "La salle est à vous jusqu’à minuit.",
    "t": "Un chat roux prend la seconde place. Cerseuil paie six couverts pendant que les habitués cherchent un autre toit.",
    "fx": {
     "deniers": 54,
     "arrivees_demain": -3
    }
   },
   {
    "id": "pnj_13_B",
    "r": "Je vous garde un coin tranquille derrière le paravent.",
    "t": "Le chat traverse le rideau et s’endort sur un vieux soldat. Pour une fois, les deux camps ronronnent.",
    "fx": {
     "deniers": 12,
     "renommee": 1
    }
   },
   {
    "id": "pnj_13_C",
    "r": "Pour Monsieur, le poisson sera-t-il cru ou cuit ?",
    "t": "Le chat te nomme fournisseur officiel de sa gamelle. La maison de Cerseuil paiera une partie de ta prochaine taxe.",
    "fx": {
     "remise_prochaine_taxe_pct": 15,
     "renommee": 1
    }
   },
   {
    "id": "pnj_13_D",
    "r": "Les alliés qui perdent leurs poils mangent dehors.",
    "t": "Le chat s’installe en terrasse. La moitié de la salle le suit, y compris le cuisinier.",
    "fx": {
     "deniers": -12,
     "renommee": -1
    }
   }
  ]
 },
 {
  "id": "pnj_14",
  "nom": "Reine Héra des Fourneaux",
  "quete": "La guerre des garnitures",
  "rare": false,
  "cuisine": true,
  "apparition": "Deux familles rivales réclament la dernière tourte. Son frère sort une balance de poche.",
  "dialogue": "Mon frère veut la moitié du royaume. On va déjà voir comment il coupe une tourte.",
  "choix": [
   {
    "id": "pnj_14_A",
    "r": "Votre frère coupe. Vous choisissez la première.",
    "t": "Le frère passe une heure à peser les miettes. Pour la première fois, les deux familles signent la même addition.",
    "fx": {
     "deniers": 9,
     "renommee": 2
    }
   },
   {
    "id": "pnj_14_B",
    "r": "La tourte ira au plus offrant.",
    "t": "Les enchères s’arrêtent quand le frère hypothèque son moulin. Les paysans retiennent le nom du vendeur.",
    "fx": {
     "deniers": 48,
     "renommee": -3
    }
   },
   {
    "id": "pnj_14_C",
    "r": "On pourrait demander à la cuisinière ce qu’elle veut.",
    "t": "« Ma pause. » Les deux héritiers enfilent un tablier. Leur rivalité fait sortir les plats à toute allure.",
    "fx": {
     "mod": {
      "stat": "vitesse_cuisine",
      "pct": 35,
      "jours": 1
     },
     "deniers": -12
    }
   },
   {
    "id": "pnj_14_D",
    "r": "Chacun sa moitié. Le milieu est pour moi.",
    "t": "Les deux camps s’unissent pour réclamer le remboursement. Tu viens de mettre fin à la querelle à tes frais.",
    "fx": {
     "deniers": -21,
     "renommee": 1
    }
   }
  ]
 },
 {
  "id": "pnj_15",
  "nom": "Dame Alix au Vert",
  "quete": "Le dîner sans couleur",
  "rare": false,
  "cuisine": true,
  "apparition": "Une délégation commande un repas entièrement vert. Le contrôleur approche déjà sa bougie du plateau.",
  "dialogue": "Sa Grâce a décrété le vert obligatoire. Par pitié, sauvez au moins le fromage.",
  "choix": [
   {
    "id": "pnj_15_A",
    "r": "De la ciboulette sur la croûte et personne n’en saura rien.",
    "t": "Alix sauve le fromage et te glisse sa prime de discrétion sous le plateau.",
    "fx": {
     "deniers": 21
    }
   },
   {
    "id": "pnj_15_B",
    "r": "Et si je changeais la couleur de la lumière ?",
    "t": "Une bouteille devant la bougie suffit. Les verriers t’offrent une lampe pour immortaliser cette fraude chromatique.",
    "fx": {
     "decor": "Lanterne émeraude",
     "renommee": 1
    }
   },
   {
    "id": "pnj_15_C",
    "r": "Le fromage est vert à l’intérieur. Enfin, j’espère.",
    "t": "L’inspecteur réquisitionne le plateau et une bonne partie de ta clientèle perd l’appétit.",
    "fx": {
     "renommee": -1,
     "arrivees_demain": -2
    }
   },
   {
    "id": "pnj_15_D",
    "r": "Je veux bien plaider la cause du fromage devant Sa Grâce.",
    "t": "Ton discours sur la liberté du lait coûte une tournée, mais on le recopie jusque sur les portes de la ville.",
    "fx": {
     "deniers": -18,
     "renommee": 3
    }
   }
  ]
 },
 {
  "id": "pnj_16",
  "nom": "Aimé du Four",
  "quete": "L’œuf de la discorde",
  "rare": false,
  "cuisine": true,
  "apparition": "Un œuf énorme roule hors du garde-manger. La coquille frémit et un petit « Atchoum ! » retentit.",
  "dialogue": "J’ai perdu un œuf de compétition. Dites-moi que l’omelette du jour est petite.",
  "choix": [
   {
    "id": "pnj_16_A",
    "r": "Il a éternué. Vous êtes sûr que c’est un œuf ?",
    "t": "Une tête sort de la coquille. Aimé fond en larmes et règle la première nuit de pension de son champion.",
    "fx": {
     "deniers": 27
    }
   },
   {
    "id": "pnj_16_B",
    "r": "Je vous le rends contre deux places au premier rang.",
    "t": "Le petit remporte la course en roulant. Les autres éleveurs veulent tous connaître l’adresse de sa première auberge.",
    "fx": {
     "arrivees_demain": 3
    }
   },
   {
    "id": "pnj_16_C",
    "r": "L’omelette est petite. C’est la coquille qui était grande.",
    "t": "Aimé s’évanouit avant la fin de ta plaisanterie. Les témoins jurent avoir vu le crime.",
    "fx": {
     "renommee": -2
    }
   },
   {
    "id": "pnj_16_D",
    "r": "On lui donne mon lit. Il fait plus chaud près du four.",
    "t": "Le nouveau-né te prend pour sa mère et souffle sur les braises. La couverture, en revanche, est perdue.",
    "fx": {
     "mod": {
      "stat": "vitesse_cuisine",
      "pct": 25,
      "jours": 3
     },
     "deniers": -15
    }
   }
  ]
 },
 {
  "id": "pnj_17",
  "nom": "Dany Braise-Barrique",
  "quete": "Atterrissage à point",
  "rare": true,
  "cuisine": true,
  "apparition": "Au crépuscule. Une ombre recouvre la cour et toutes les poules s’aplatissent. Une cavalière descend en rappel du dos de son dragon.",
  "dialogue": "Deux rôtis, un tonnelet d’eau et un seau pour le pourboire. Il paie en pièces chaudes.",
  "choix": [
   {
    "id": "pnj_17_A",
    "r": "Le vôtre saignant. Et pour la monture ?",
    "t": "« C’est lui qui aime le saignant. » Le dragon dépose une poignée de pièces et lèche le jus dans la marmite.",
    "fx": {
     "deniers": 42
    }
   },
   {
    "id": "pnj_17_B",
    "r": "S’il nous prête son souffle, j’offre le banquet à la rue.",
    "t": "Une inspiration, trente broches dorées. Dany laisse son compagnon aider les cuisiniers pendant deux jours.",
    "fx": {
     "mod": {
      "stat": "vitesse_cuisine",
      "pct": 50,
      "jours": 2
     },
     "deniers": -30
    }
   },
   {
    "id": "pnj_17_C",
    "r": "Un supplément terrasse pour chaque aile, ça vous va ?",
    "t": "Dany paie. Au décollage, son compagnon emporte la terrasse, comme convenu selon lui. Les serveurs font un détour.",
    "fx": {
     "deniers": 60,
     "renommee": -2,
     "mod": {
      "stat": "vitesse_service",
      "pct": -25,
      "jours": 2
     }
    }
   },
   {
    "id": "pnj_17_D",
    "r": "On essaie de brasser une bière au feu de dragon ?",
    "t": "Une goutte traverse le fond de la chope. Dany note la recette et promet de revenir pour la dégustation.",
    "fx": {
     "recette": "La Gueule de Braise",
     "deniers": -20,
     "retour": "suite_17"
    }
   }
  ],
  "suite": {
   "id": "suite_17",
   "delai": 3,
   "quete": "Le jury a des ailes",
   "apparition": "Le dragon dépose une chope de pierre sur le toit. Un pigeon en ressort, parfaitement coiffé.",
   "dialogue": "Il voudrait donner son avis. Tu préfères la version courte ou la version qui nécessite un couvreur ?",
   "choix": [
    {
     "id": "suite_17_A",
     "r": "Une note sur dix, avec les griffes.",
     "t": "Il grave un onze dans l’enseigne. Les villageois font la queue pour vérifier.",
     "fx": {
      "renommee": 2,
      "arrivees_demain": 3
     }
    },
    {
     "id": "suite_17_B",
     "r": "La longue. On a besoin de lumière.",
     "t": "La nuit devient midi. Il faut remplacer la toiture, mais les témoins parlent encore de ce soleil de poche.",
     "fx": {
      "deniers": -48,
      "renommee": 4
     }
    },
    {
     "id": "suite_17_C",
     "r": "Qu’il montre au brasseur ce qui manque.",
     "t": "Il souffle délicatement sur la cuve et éternue dans la suivante. Le brasseur prend des notes.",
     "fx": {
      "mod": {
       "stat": "vitesse_brassage",
       "pct": 40,
       "jours": 2
      }
     }
    },
    {
     "id": "suite_17_D",
     "r": "On vend la chope aux enchères ?",
     "t": "Dany la rachète pour préserver la dignité du jury. Le dragon repart vexé.",
     "fx": {
      "deniers": 55,
      "renommee": -2
     }
    }
   ]
  }
 },
 {
  "id": "pnj_18",
  "nom": "Professeur Hieronymus Tard",
  "quete": "La pinte de demain",
  "rare": true,
  "cuisine": false,
  "apparition": "À la fermeture. Un tramway à trois roues jaillit d’une horloge et freine dans le crottin. Un inventeur en descend avec un reçu portant ta signature.",
  "dialogue": "J’ai payé demain. Si vous pouviez me rendre la monnaie hier, ça m’arrangerait.",
  "choix": [
   {
    "id": "pnj_18_A",
    "r": "Entendu. Signez ici, avec la date de demain.",
    "t": "À l’ouverture suivante, un professeur plus jeune règle l’addition et les intérêts de quarante ans de retard.",
    "fx": {
     "deniers_demain": 48
    }
   },
   {
    "id": "pnj_18_B",
    "r": "Je vous ai déjà rendu la monnaie. Vous avez oublié ?",
    "t": "Il consulte son carnet. « C’est bien ce que vous deviez dire. » Sur la page suivante, tu lis ta propre plainte pour vol.",
    "fx": {
     "deniers": 24,
     "renommee": -2
    }
   },
   {
    "id": "pnj_18_C",
    "r": "Emmenez plutôt ces prospectus au marché d’hier.",
    "t": "Le lendemain, cinq clients entrent avec des prospectus jaunis. Ils attendent cette ouverture depuis leur enfance.",
    "fx": {
     "deniers": -9,
     "arrivees_demain": 5
    }
   },
   {
    "id": "pnj_18_D",
    "r": "Partez avant de rencontrer votre double !",
    "t": "Trop tard. Les inventeurs arrachent la même roue à deux époques différentes. Le brasseur doit réparer sa cuve deux fois.",
    "fx": {
     "mod": {
      "stat": "vitesse_brassage",
      "pct": -20,
      "jours": 1
     },
     "deniers": -12
    }
   }
  ]
 },
 {
  "id": "pnj_19",
  "nom": "Sidonie la Siphonnée",
  "quete": "Le dessous de mon verre",
  "rare": true,
  "cuisine": false,
  "apparition": "Quand un client oublie sa chope. Une main sort entre deux lattes du plancher. Une vieille dame soulève la trappe et montre la trace avec émotion.",
  "dialogue": "La chope, vous pouvez la garder. C’est le petit rond mouillé dessous qui est à moi.",
  "choix": [
   {
    "id": "pnj_19_A",
    "r": "Je vous en garde un sous chaque chope.",
    "t": "Sidonie organise une exposition de ronds historiques. Trois collectionneurs font déjà le voyage.",
    "fx": {
     "arrivees_demain": 3
    }
   },
   {
    "id": "pnj_19_B",
    "r": "Un rond contre un objet trouvé sous mes planches.",
    "t": "Elle remonte une bourse et une note de frais pour fouilles archéologiques. Il reste vingt et un deniers.",
    "fx": {
     "deniers": 21
    }
   },
   {
    "id": "pnj_19_C",
    "r": "Je l’ai essuyé. Vous en voulez un tout neuf ?",
    "t": "« C’était le dernier rond de mon défunt mari. » La salle se tait. Même le parquet cesse de grincer.",
    "fx": {
     "renommee": -2
    }
   },
   {
    "id": "pnj_19_D",
    "r": "On découpe la planche ? Je paie le menuisier.",
    "t": "Sidonie te confie sa plus belle auréole sous verre. Les habitués ôtent leur chapeau devant le cadre.",
    "fx": {
     "decor": "Auréole du fondateur",
     "deniers": -18,
     "renommee": 2
    }
   }
  ]
 },
 {
  "id": "pnj_20",
  "nom": "Hector Hors-Série",
  "quete": "Le cheval en kit",
  "rare": true,
  "cuisine": false,
  "apparition": "Après trois commandes sans erreur. On entend un galop, mais personne n’arrive. Un chevalier à pied tire sur des rênes invisibles.",
  "dialogue": "Mon écuyer est en grève. Vous sauriez faire le bruit d’un cheval qui se gare ?",
  "choix": [
   {
    "id": "pnj_20_A",
    "r": "Clop, clop… clop. Frein à main. Voilà.",
    "t": "Hector descend dans un silence religieux. Deux chevaliers te confient leurs montures imaginaires pour la nuit.",
    "fx": {
     "deniers": 24
    }
   },
   {
    "id": "pnj_20_B",
    "r": "D’abord, combien payez-vous votre écuyer ?",
    "t": "« On peut payer un écuyer ? » L’écuyer te glisse sa candidature pendant qu’Hector apprend à compter.",
    "fx": {
     "candidat": "Colin Deux-Sabots",
     "renommee": 1
    }
   },
   {
    "id": "pnj_20_C",
    "r": "Hiii-han ! Pardon, je conduis surtout des ânes.",
    "t": "Hector commande une revanche publique pour demain. Toute sa compagnie vient vérifier le pedigree du cavalier.",
    "fx": {
     "renommee": -1,
     "arrivees_demain": 5
    }
   },
   {
    "id": "pnj_20_D",
    "r": "Votre cheval est mal garé. La fourrière est passée.",
    "t": "Il court après une charrette vide. Son écuyer te laisse la note des six derniers mois de pension.",
    "fx": {
     "deniers": -18
    }
   }
  ]
 }
];
