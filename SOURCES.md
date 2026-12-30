
## Musique (audio/musique/*.mp3, js/musique.js)

Version 11 : uniquement de vrais enregistrements joués ou chantés par des personnes, sous CC0 ou domaine public (licence de
l'enregistrement relevée sur la page citée le 30/12/2026). Aucune attribution obligatoire. Traitements : découpe, fondus, coupe-bas, -18 LUFS, limiteur.

| Fichier | Titre | Interprète | Source | Licence |
|---|---|---|---|---|
| cassilles | Lady Cassilles’ Lilt (Skene Mandora Book) | David-Sky Marchant (cordes pincées) | https://archive.org/details/LadyCassillesLilt | CC0 1.0 |
| ecossais | A Scots Tune (Rowallan Lute Book) | David-Sky Marchant (cordes pincées) | https://archive.org/details/AScotsTune-RowallenLuteBook1620_128 | CC0 1.0 |
| riviere | Black Waterside | David-Sky Marchant (cordes pincées) | https://archive.org/details/BlackWaterside | CC0 1.0 |
| fleurs | The Flowers of the Forest | David-Sky Marchant (cordes pincées) | https://archive.org/details/TheFlowersOfTheForrest-TheSkeneMandoraBook1615 | CC0 1.0 |
| pavane | Morley’s Pavan (extraits) | David-Sky Marchant (cordes pincées) | https://archive.org/details/MorleysPavanExcerpts | CC0 1.0 |
| basse | Baxa de contrapunto | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| faucons | Sobre Si tantos halcones | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| faucons2 | Si tantos halcones | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| glorieuse | Sobre O gloriosa domina | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| prelude | Preludio | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| fantaisie | Fantasie | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| gigue | Gigue (écourtée) | Steve Gibbs (guitare), « 22 Diferencias », alina records AL070 | https://archive.org/details/SteveGibbs-22Diferencias-AL070 | CC0 1.0 |
| volte | Volte (Praetorius) | Stellar Brass, US Air Force Band of the Rockies | https://commons.wikimedia.org/wiki/File:Volte_-_Stellar_Brass_-_United_States_Air_Force_Band_of_the_Rockies.mp3 | domaine public (œuvre du gouvernement des États-Unis) |
| flutes1 | Boismortier, concerto pour 5 flûtes, adagio | US Army Old Guard Fife and Drum Corps | https://commons.wikimedia.org/wiki/File:The_United_States_Army_Old_Guard_Fife_and_Drum_Corps_-_17_-_Boismortiers_Concerto_for_Five_Flutes_No_4_Mvt_I_Adagio.ogg | CC0 1.0 |
| flutes2 | Boismortier, concerto pour 5 flûtes, allegro | US Army Old Guard Fife and Drum Corps | https://commons.wikimedia.org/wiki/File:The_United_States_Army_Old_Guard_Fife_and_Drum_Corps_-_18_-_Boismortiers_Concerto_for_Five_Flutes_No_4_Mvt_II_Allegro.ogg | CC0 1.0 |
| toccata | Monteverdi, toccata de l’Orfeo | US Army Old Guard Fife and Drum Corps | https://commons.wikimedia.org/wiki/File:The_United_States_Army_Old_Guard_Fife_and_Drum_Corps_-_20_-_Monteverdis_Toccata_from_LOrfeo.ogg | CC0 1.0 |
| ripaille | sredniowieczna_biesiada (flûte, tambour, cordes) | certoipus et ses amis | https://freesound.org/s/652036/ | CC0 1.0 |
| troubadour | A chantar (comtesse de Die), voix | Makemi | https://commons.wikimedia.org/wiki/File:A_Chantar2.ogg | domaine public (don de l’interprète) |
| rameau | O frondens virga (Hildegarde), voix | Makemi | https://commons.wikimedia.org/wiki/File:O_frondens_2.ogg | domaine public (don de l’interprète) |
| etoile | Santa Maria, strela do dia (Cantigas, n° 100) | Makemi | https://commons.wikimedia.org/wiki/File:Santa_Maria.ogg | domaine public (don de l’interprète) |

Écartés après vérification (ils semblaient convenir mais étaient synthétiques) : Freesound 769807/769808 (MIDI + instruments virtuels),
584976 (synthétiseur modulaire), 104920 (coup de poing fabriqué).

Refaire : `python -I dev/telecharger-v11.py <dossier>` puis `python -I dev/preparer-v11.py <dossier> <dossier de pyloudnorm>`, et supprimer le dossier.
Les scripts `rendu_*.py`, `partitions.json`, `telecharge_instruments.py`, `controle_musique.py` et `audio-lab.html` datent des versions précédentes : ne plus les lancer.

## Bruitages et ambiances (audio/sons/*.mp3, js/sons.js)

Vrais enregistrements, tous sous licence **CC0 1.0**. Les extraits de Freesound viennent du jeu de données FSD50K
(https://zenodo.org/records/4060432), qui donne la licence de chaque clip ; seuls les clips marqués CC0 ont été retenus
(copie des fichiers : https://huggingface.co/datasets/Fhrozen/FSD50k). Enclume : VCSL (CC0), https://github.com/sgossner/VCSL.
Traitements : découpe, filtrage, réduction de souffle, mélanges, boucles.

Refaire : `python -I dev/telecharger-sons.py` (métadonnées FSD50K attendues dans `dev/sources-sons/bruitages/meta/`), `python -I dev/preparer-sons.py`,
`python -I dev/verifier-sons.py <dossier d’images>`.

| Clip | Usage | Titre | Auteur | Licence |
|---|---|---|---|---|
| [110011](https://freesound.org/s/110011/) | chat | cat meow | tuberatanka | CC0 1.0 |
| [118961](https://freesound.org/s/118961/) | chien | Dog Bark 1.wav | esperri | CC0 1.0 |
| [118964](https://freesound.org/s/118964/) | chien | Dog Bark 4.wav | esperri | CC0 1.0 |
| [119914](https://freesound.org/s/119914/) | pas_bois | Footsteps on Wooden Floor.aif | ftpalad | CC0 1.0 |
| [122618](https://freesound.org/s/122618/) | oiseaux | Chaffinch (ziablik) | urupin | CC0 1.0 |
| [123003](https://freesound.org/s/123003/) | verser | beerpour.wav | j1987 | CC0 1.0 |
| [126150](https://freesound.org/s/126150/) | ronron | Purr1.wav | Buskieboy | CC0 1.0 |
| [13840](https://freesound.org/s/13840/) | grincement | 7.wav | adcbicycle | CC0 1.0 |
| [139972](https://freesound.org/s/139972/) | acclamation | Crowd.Yay.Applause.25ppl.Short.wav | jessepash | CC0 1.0 |
| [144943](https://freesound.org/s/144943/) | chope | Knock_1.wav | Adam_N | CC0 1.0 |
| [144946](https://freesound.org/s/144946/) | chope | Knock_3b.wav | Adam_N | CC0 1.0 |
| [144947](https://freesound.org/s/144947/) | marteau | Knock_3.wav | Adam_N | CC0 1.0 |
| [144949](https://freesound.org/s/144949/) | marteau | Knock_2.wav | Adam_N | CC0 1.0 |
| [149024](https://freesound.org/s/149024/) | cheval | Horse_Whinny.wav | foxen10 | CC0 1.0 |
| [157870](https://freesound.org/s/157870/) | chouette | Owl in Arkansas Backyard 01 | gfrog | CC0 1.0 |
| [163727](https://freesound.org/s/163727/) | vache | Cow mooing in south of France (Limousin) | felix.blume | CC0 1.0 |
| [166141](https://freesound.org/s/166141/) | rire | Laugh_male_quiet.wav | Adam_N | CC0 1.0 |
| [168258](https://freesound.org/s/168258/) | pas_bois | Footsteps on Wood | gmarchisio | CC0 1.0 |
| [17057](https://freesound.org/s/17057/) | tonnerre | single_thunder_clap.wav | SpeedY | CC0 1.0 |
| [181758](https://freesound.org/s/181758/) | pieces | quarter falling.wav | keweldog | CC0 1.0 |
| [181759](https://freesound.org/s/181759/) | pieces | penny falling.wav | keweldog | CC0 1.0 |
| [187144](https://freesound.org/s/187144/) | pieces | coins from hand to table.wav | jankisjes | CC0 1.0 |
| [188234](https://freesound.org/s/188234/) | cuisine | bacon-frying.flac | wjoojoo | CC0 1.0 |
| [190627](https://freesound.org/s/190627/) | rire | Hahaha | danielsilveira321 | CC0 1.0 |
| [194849](https://freesound.org/s/194849/) | tonnerre | NM-Mejor-Lado-Thunder-01.wav | aaronstar | CC0 1.0 |
| [198496](https://freesound.org/s/198496/) | tonnerre | thunder.flac | Prankoys | CC0 1.0 |
| [200335](https://freesound.org/s/200335/) | poule | Rooster clucking | jsbarrett | CC0 1.0 |
| [214759](https://freesound.org/s/214759/) | chat | Cat meowing x5 | peridactyloptrix | CC0 1.0 |
| [215634](https://freesound.org/s/215634/) | verser | Pouring beer into a glass | edhutschek | CC0 1.0 |
| [216879](https://freesound.org/s/216879/) | porte | squeaky wooden door solid close.wav | CastIronCarousel | CC0 1.0 |
| [216881](https://freesound.org/s/216881/) | porte | opening squeaky wooden door.wav | CastIronCarousel | CC0 1.0 |
| [219047](https://freesound.org/s/219047/) | cloche | Church Clock Strikes 1.wav | JarredGibb | CC0 1.0 |
| [219048](https://freesound.org/s/219048/) | cloche | Church Clock Strikes 5.wav | JarredGibb | CC0 1.0 |
| [220019](https://freesound.org/s/220019/) | chat | Fiji-meow-01.wav | Chocktaw | CC0 1.0 |
| [220281](https://freesound.org/s/220281/) | grillons | Crickets.wav | michaeljblake | CC0 1.0 |
| [233092](https://freesound.org/s/233092/) | poule | Chicken - Buck 1 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233093](https://freesound.org/s/233093/) | poule | Chicken - Buck - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233095](https://freesound.org/s/233095/) | poule | Chicken - Buck 4 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233097](https://freesound.org/s/233097/) | poule | Chicken - Buck 2 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233134](https://freesound.org/s/233134/) | vache | Cow - Moo 5 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233160](https://freesound.org/s/233160/) | coq | Rooster - Crow 2 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233161](https://freesound.org/s/233161/) | coq | Rooster - Crow 1 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [233167](https://freesound.org/s/233167/) | coq | Rooster - Crow 3 - 96kHz.wav | JarredGibb | CC0 1.0 |
| [23500](https://freesound.org/s/23500/) | cheval | Paardengetrappel.001(13).wav | kupper | CC0 1.0 |
| [235480](https://freesound.org/s/235480/) | pieces | coin drop_wood floor_multiple coins.wav | ekfink | CC0 1.0 |
| [236967](https://freesound.org/s/236967/) | chien | Dog bark.wav | sadc0415 | CC0 1.0 |
| [242231](https://freesound.org/s/242231/) | rire | LongSoftChuckle1.wav | ehohnke | CC0 1.0 |
| [250095](https://freesound.org/s/250095/) | corbeau | Corbeau 1.wav | trouxel | CC0 1.0 |
| [251495](https://freesound.org/s/251495/) | grenouille | kc_animal_frog-lakeside-penticton-2013.wav | kayceemixer | CC0 1.0 |
| [251938](https://freesound.org/s/251938/) | grenouille | frog.mp3 | BinaryMonkFlint | CC0 1.0 |
| [260122](https://freesound.org/s/260122/) | foule | Indoor adult murmur, medium group.wav | SpliceSound | CC0 1.0 |
| [260123](https://freesound.org/s/260123/) | foule | Indoor adult murmur, large group.wav | SpliceSound | CC0 1.0 |
| [261286](https://freesound.org/s/261286/) | chien | dog-bark.WAV | mcginnster | CC0 1.0 |
| [262312](https://freesound.org/s/262312/) | chat | Cat Meow1.wav | steffcaffrey | CC0 1.0 |
| [262313](https://freesound.org/s/262313/) | chat | Cat Meow2.wav | steffcaffrey | CC0 1.0 |
| [262314](https://freesound.org/s/262314/) | chat | Cat Meow3.wav | steffcaffrey | CC0 1.0 |
| [262978](https://freesound.org/s/262978/) | rire | Audience_Laughing48.wav | Alcappuccino | CC0 1.0 |
| [262981](https://freesound.org/s/262981/) | rire | Audience_Laughing22.wav | Alcappuccino | CC0 1.0 |
| [265011](https://freesound.org/s/265011/) | pieces | coin falling on floor.wav | sethlind | CC0 1.0 |
| [268018](https://freesound.org/s/268018/) | coq | Rooster - single cry.wav | luckylittleraven | CC0 1.0 |
| [277058](https://freesound.org/s/277058/) | chien | Single Dog Bark | kwahmah_02 | CC0 1.0 |
| [319636](https://freesound.org/s/319636/) | marteau | drawer-close-01.wav | Vehicle | CC0 1.0 |
| [319640](https://freesound.org/s/319640/) | scie | handsaw-sawing-wood-01.wav | Vehicle | CC0 1.0 |
| [325253](https://freesound.org/s/325253/) | chope | Ding 3 | Adam_N | CC0 1.0 |
| [325254](https://freesound.org/s/325254/) | chope | Ding 2 | Adam_N | CC0 1.0 |
| [332112](https://freesound.org/s/332112/) | papier | newspaper_open_point.wav | rambler52 | CC0 1.0 |
| [333404](https://freesound.org/s/333404/) | acclamation | Cheer 2.wav | jayfrosting | CC0 1.0 |
| [333405](https://freesound.org/s/333405/) | acclamation | Cheer 1 short.wav | jayfrosting | CC0 1.0 |
| [337084](https://freesound.org/s/337084/) | plume | writing - pencil - wide 02.wav | Anthousai | CC0 1.0 |
| [341938](https://freesound.org/s/341938/) | cuisine | Sizzling meat 1.wav | Qwirkie | CC0 1.0 |
| [347006](https://freesound.org/s/347006/) | verser | Pour Beer Into Glass #1 | Kinoton | CC0 1.0 |
| [347229](https://freesound.org/s/347229/) | pieces | coins.wav | BraveFrog | CC0 1.0 |
| [360788](https://freesound.org/s/360788/) | cuisine | hakken_champignons.wav | dutchlady | CC0 1.0 |
| [360794](https://freesound.org/s/360794/) | cuisine | snijden_winterpeen.wav | dutchlady | CC0 1.0 |
| [362283](https://freesound.org/s/362283/) | mouton | Sheep bleating | zaem | CC0 1.0 |
| [371719](https://freesound.org/s/371719/) | vent | F8_wind leaves.mp3 | Iamgiorgio | CC0 1.0 |
| [379340](https://freesound.org/s/379340/) | pluie | Rain In An English Garden | Leafs67 | CC0 1.0 |
| [380042](https://freesound.org/s/380042/) | mouton | Sheeplings.wav | edsward | CC0 1.0 |
| [382649](https://freesound.org/s/382649/) | eau | Splashes In A Bathtub.wav | bbrocer | CC0 1.0 |
| [385947](https://freesound.org/s/385947/) | cheval | Horse neigh | felix.blume | CC0 1.0 |
| [386222](https://freesound.org/s/386222/) | marteau | Wood - Chopping 4 | ldezem | CC0 1.0 |
| [386223](https://freesound.org/s/386223/) | marteau | Wood - Chopping 1 | ldezem | CC0 1.0 |
| [386224](https://freesound.org/s/386224/) | marteau | Wood - Chopping 1 snappy | ldezem | CC0 1.0 |
| [386226](https://freesound.org/s/386226/) | marteau | Wood - Steel on Wood 1 | ldezem | CC0 1.0 |
| [388391](https://freesound.org/s/388391/) | cheval | Horse and Carriage.mp3 | maadmacs | CC0 1.0 |
| [390157](https://freesound.org/s/390157/) | verser | Beer Pouring Into Glass 170427_1448.wav | megashroom | CC0 1.0 |
| [390460](https://freesound.org/s/390460/) | chaudron | AKRICH_Antoine_2016_2017_EauQuiBout.mp3 | iut_Paris8 | CC0 1.0 |
| [391951](https://freesound.org/s/391951/) | pieces | coins dropped on wood | ssierra1202 | CC0 1.0 |
| [392635](https://freesound.org/s/392635/) | oiseaux | birds.wav | romabelenya | CC0 1.0 |
| [394657](https://freesound.org/s/394657/) | cloche | mourezebellsHPF1.wav | AGC66 | CC0 1.0 |
| [394780](https://freesound.org/s/394780/) | oiseaux | cant ocells merla.mp3 | mariona sagarra | CC0 1.0 |
| [398734](https://freesound.org/s/398734/) | chouette | owl.wav | Anthousai | CC0 1.0 |
| [400328](https://freesound.org/s/400328/) | porte | Squeaky_Door_Close.wav | Tabook | CC0 1.0 |
| [401636](https://freesound.org/s/401636/) | vache | cows_mooing_mono_4824.wav | Mystikuum | CC0 1.0 |
| [412748](https://freesound.org/s/412748/) | ruisseau | creek.MP3 | imagiatv | CC0 1.0 |
| [415153](https://freesound.org/s/415153/) | chouette | Owl Hooting.mp3 | howebzar | CC0 1.0 |
| [415892](https://freesound.org/s/415892/) | chaudron | pilaf is boiling in cauldron 2 | Selector | CC0 1.0 |
| [418274](https://freesound.org/s/418274/) | feu | Fire_Wood_Crackle_Dry.WAV | 29chaza | CC0 1.0 |
| [424136](https://freesound.org/s/424136/) | tonnerre | BIG THUNDER recorded in stereo with rain fall and lightning | rcroller | CC0 1.0 |
| [426815](https://freesound.org/s/426815/) | papier | paper_rustle_2.wav | StarTowerStudio | CC0 1.0 |
| [426816](https://freesound.org/s/426816/) | papier | paper_rustle_1.wav | StarTowerStudio | CC0 1.0 |
| [428103](https://freesound.org/s/428103/) | mouton | sheep bleat sound | Garuda1982 | CC0 1.0 |
| [429156](https://freesound.org/s/429156/) | oiseaux | great_tit.wav | isbeorn | CC0 1.0 |
| [432996](https://freesound.org/s/432996/) | ronfle | Male Snore 2.wav | mattyharm | CC0 1.0 |
| [434024](https://freesound.org/s/434024/) | oiseaux | Bird, Robin Isolated | JohnsonBrandEditing | CC0 1.0 |
| [45642](https://freesound.org/s/45642/) | vent | whislingwind.WAV | stomachache | CC0 1.0 |
| [53488](https://freesound.org/s/53488/) | cheval | horse_arches.wav | giddykipper | CC0 1.0 |
| [66763](https://freesound.org/s/66763/) | corbeau | Raven.mp3 | Bidone | CC0 1.0 |
| [67356](https://freesound.org/s/67356/) | corbeau | Raven 2.mp3 | Bidone | CC0 1.0 |
| [70895](https://freesound.org/s/70895/) | feu | somerset fire 1 | mauxuam | CC0 1.0 |
| [95264](https://freesound.org/s/95264/) | grincement | tree_creak_06.wav | Department64 | CC0 1.0 |
| VCSL `Anvil_Hit1_v2_rr1_Mid.wav` | enclume | Anvil | Versilian Community Sample Library | CC0 1.0 |
| VCSL `Anvil_Hit2_v2_rr1_Mid.wav` | enclume | Anvil | Versilian Community Sample Library | CC0 1.0 |
| VCSL `Anvil_Hit3_v2_rr1_Mid.wav` | enclume | Anvil | Versilian Community Sample Library | CC0 1.0 |

LaSonothèque, Kenney et OpenGameArt ne sont pas utilisés : ces sites refusent le téléchargement par des robots.

## Sons du monde (ajout v9)

Tout est sous **CC0 1.0** (métadonnées FSD50K).

| Clip (FSD50K) | Usage | Auteur |
|---|---|---|
| [188204](https://freesound.org/s/188204/) | meuble déplacé | SpliceSound |
| [249319](https://freesound.org/s/249319/) | cornet à dés | blukotek |
| [144943](https://freesound.org/s/144943/), [144946](https://freesound.org/s/144946/), [144949](https://freesound.org/s/144949/) | dés sur le bois | Adam_N |
| [53488](https://freesound.org/s/53488/) | sabots sur les pavés | giddykipper |
| [23500](https://freesound.org/s/23500/) | chevaux | kupper |
| [346960](https://freesound.org/s/346960/) | rumeur du marché | andrebola |
| [244947](https://freesound.org/s/244947/) | rumeur du marché | VKProduktion |
| [266525](https://freesound.org/s/266525/) | volée de cloches | ivolipa |
| [57070](https://freesound.org/s/57070/) | cloche des heures | dADDoiT |

Reconstruction : voir la section « Version 11 » (le crieur vient désormais de la toccata, ne plus lancer rendu_crieur.py).

## Version 11 : bruitages auparavant synthétisés par le navigateur

Freesound, tous **CC0 1.0**. Ordre de reconstruction : `preparer-sons.py`, `preparer-sons2.py`, puis `preparer-v11.py`.
Fanfares (win, chapter) et appel du crieur : extraits de la toccata de l'Orfeo ci-dessus. Plus aucun son n'est fabriqué à l'exécution.

| Clip | Usage | Auteur |
|---|---|---|
| [655375](https://freesound.org/s/655375/) | balai | 21100495 |
| [759526](https://freesound.org/s/759526/) | sceau | Cerise_Virtuelle |
| [401622](https://freesound.org/s/401622/) | chaîne | Roxis_Boy |
| [776567](https://freesound.org/s/776567/) | serrure | SPAudiobooks |
| [884019](https://freesound.org/s/884019/) | bagarre (coups) | vahanb |
| [438322](https://freesound.org/s/438322/) | bagarre (chaise brisée) | craigsmith |
| [532649](https://freesound.org/s/532649/) | clochette | brittgym98 |
| [370007](https://freesound.org/s/370007/) | clochettes | radwoc |
| [499333](https://freesound.org/s/499333/) | gouttes | 16F_Panska_Belakova_Marketa |
| [517779](https://freesound.org/s/517779/) | coucou (appeau) | SamuelGremaud |
| [69206](https://freesound.org/s/69206/) | cor de chasse | Countrychap999 |
| [415432](https://freesound.org/s/415432/) | harpe (découverte) | luckylittleraven |
| [415476](https://freesound.org/s/415476/) | harpe (ami, amélioration) | luckylittleraven |
| [149187](https://freesound.org/s/149187/) | harpe (niveau, relique) | adriann |
