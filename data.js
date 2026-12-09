'use strict';
const SECTEURS = [
{id:"garage",nom:"Garage — réparation automobile",units:[
{nom:"Atelier mécanique",desc:"Réception, réparation et essai des véhicules.",risques:[
{fam:"Risque chimique",sit:"Contact et inhalation d'huiles, solvants, dégraissants et aérosols lors des vidanges, freinages et nettoyages.",g:3,f:4,exist:"Produits en armoire fermée, gants nitrile fournis, bacs de rétention sous les fûts.",act:"Substituer les dégraissants par des références moins nocives, gants et lunettes obligatoires, FDS accessibles, fûts étiquetés et couvercles fermés."},
{fam:"Manutention manuelle",sit:"Port et dépose de roues, batteries, boîtes de vitesses, travail accroupi ou allongé sous le véhicule.",g:2,f:4,exist:"Pont élévateur, chariot de roues, tabourets à roulettes.",act:"Formation gestes et postures, aides mécaniques systématiques au-delà de 15 kg, réglage de la hauteur de travail."},
{fam:"Risque électrique",sit:"Interventions sur batteries, alternateurs et circuits 12 V, emploi d'outillage électroportatif en milieu humide.",g:3,f:3,exist:"Outillage 12 V, contrôle visuel des cordons, prises avec terre.",act:"Outillage isolé, consignation avant intervention, habilitation B0/B1V, vérification annuelle des installations."},
{fam:"Incendie / explosion",sit:"Stockage de carburants, solvants et aérosols à proximité des zones de meulage et de soudure.",g:4,f:3,exist:"Extincteurs contrôlés, consignes affichées, permis feu informel.",act:"Armoire ventilée pour produits inflammables, permis feu formalisé, formation incendie annuelle et exercice d'évacuation."},
{fam:"Bruit",sit:"Usage de clés à chocs, meuleuse, compresseur et soufflette.",g:2,f:4,exist:"Compresseur en local technique, capot insonorisant.",act:"Casque antibruit près du compresseur, outillage à faible émission, mesure du niveau sonore."},
{fam:"Chute de plain-pied",sit:"Sol souillé d'huile et de graisse, allées encombrées de pièces et de câbles.",g:2,f:4,exist:"Nettoyage quotidien, serpillière et absorbant disponibles.",act:"Bac anti-fuite sous chaque véhicule, marquage des zones de circulation, rangement en fin de poste."}]},
{nom:"Accueil / vente",desc:"Réception client, encaissement, administratif.",risques:[
{fam:"Travail sur écran",sit:"Saisie et téléphone assis plusieurs heures, écran mal positionné.",g:2,f:3,exist:"Fauteuil réglable, repose-pieds.",act:"Réglage du poste, écran à hauteur des yeux, pauses visuelles toutes les heures."},
{fam:"Agression / vol",sit:"Encaissement d'espèces, gestion de clients mécontents, ouverture tôt ou fermeture tard.",g:3,f:2,exist:"Coffre, vitrage, caméras.",act:"Limiter les espèces, procédure de fermeture à deux, consigne de non-résistance, numéro d'urgence affiché."},
{fam:"Risque routier",sit:"Essais de véhicules clients et livraison de pièces dans le secteur.",g:4,f:2,exist:"Véhicules assurés, contrôles visuels.",act:"Parcours d'essai définis, interdiction du téléphone au volant, contrôle pneumatiques avant départ."},
{fam:"Chute de plain-pied",sit:"Sol mouillé à l'entrée, tapis et seuils.",g:2,f:2,exist:"Tapis, signalement par panneau.",act:"Tapis fixés, sol antidérapant, éclairage renforcé à l'entrée."},
{fam:"Incendie / évacuation",sit:"Présence de public, issues de secours encombrées.",g:4,f:1,exist:"Extincteurs, plan d'évacuation affiché.",act:"Dégagement permanent des issues, exercice annuel, point de rassemblement connu de tous."},
{fam:"Risques psychosociaux",sit:"Charge mentale liée au flux de clients et aux délais de réparation.",g:2,f:3,exist:"Répartition informelle des tâches.",act:"Point hebdomadaire d'organisation, règles claires de priorité, écoute des difficultés."}]}]},

{id:"boulangerie",nom:"Boulangerie — pâtisserie",units:[
{nom:"Fournil",desc:"Pétrissage, façonnage, cuisson du pain.",risques:[
{fam:"Risque thermique",sit:"Ouverture des fours, vapeur, plaques et pains brûlants.",g:3,f:4,exist:"Gants anti-chaleur, manches longues.",act:"Gants adaptés à chaque usage, pince de défournement, signalisation des zones chaudes, contrôle des brûlures au registre."},
{fam:"Manutention manuelle",sit:"Port de sacs de farine de 25 kg, déplacement de bannetons et de plaques.",g:3,f:4,exist:"Diable, chariots.",act:"Livraison en sacs de 10 kg ou en silo, formation gestes et postures, aide mécanique systématique."},
{fam:"Machines tournantes",sit:"Pétrin, diviseuse, façonneuse : risque d'entraînement des mains et des vêtements.",g:4,f:3,exist:"Protecteurs en place, arrêt d'urgence.",act:"Consignation avant nettoyage, interdiction des manches larges et bijoux, contrôle mensuel des protecteurs."},
{fam:"Poussières de farine",sit:"Empoussièrement au pétrissage et au fleurage, exposition allergisante.",g:3,f:4,exist:"Aspiration partielle, nettoyage à sec.",act:"Captage à la source, éviter le soufflage, masque FFP2 pour les tâches empoussiérantes, surveillance médicale renforcée."},
{fam:"Coupures",sit:"Lames de scarificateur, couteaux de façonnage.",g:3,f:3,exist:"Gants anti-coupure à certaines étapes.",act:"Gants anti-coupure systématiques, rangement des lames,protocole de changement de lame."},
{fam:"Bruit",sit:"Pétrin, diviseuse et chambre de pousse en fonctionnement.",g:2,f:3,exist:"Local séparé partiellement.",act:"Capotage, isolation, éloignement des postes fixes, mesure du niveau sonore."}]},
{nom:"Laboratoire / pâtisserie",desc:"Préparation des pâtisseries, chocolat, crèmes.",risques:[
{fam:"Risque thermique",sit:"Four, chocolatière, sirop et caramel brûlants.",g:3,f:3,exist:"Gants, tablier.",act:"Gants anti-chaleur, récipients adaptés, poste de travail stable, formation aux gestes de versement."},
{fam:"Risque du froid",sit:"Entrées en chambre froide négative, risque d'enfermement.",g:4,f:2,exist:"Poignée intérieure, consigne affichée.",act:"Contrôle du dispositif d'ouverture de l'intérieur, alarme, interdiction de travail seul en chambre négative."},
{fam:"Machines",sit:"Batteur planétaire, laminoir, hachoir : accès aux organes en mouvement.",g:3,f:3,exist:"Carters en place.",act:"Consignation avant nettoyage, vérification des carters, formation à l'usage."},
{fam:"Allergènes et poussières",sit:"Manipulation de farine, sucre glace, fruits à coque.",g:2,f:3,exist:"Aspiration, nettoyage.",act:"Captage local, masque pour le sucre glace, plan de maîtrise des allergènes."},
{fam:"Manutention manuelle",sit:"Port de plaques, seaux et bacs, postures penchées.",g:2,f:3,exist:"Chariots à pâtisserie.",act:"Hauteur des plans de travail, chariots adaptés, alternance des tâches."},
{fam:"Hygiène et coupures",sit:"Couteaux, douilles, contamination croisée.",g:2,f:4,exist:"Plan de nettoyage, gants.",act:"Gants et lavage des mains, marche en avant, rangement des couteaux."}]},
{nom:"Boutique / vente",desc:"Vente au comptoir, encaissement.",risques:[
{fam:"Manutention manuelle",sit:"Mise en vitrine, port de cagettes et de plateaux.",g:2,f:3,exist:"Chariots, rangement à hauteur.",act:"Réduire les charges, rangement entre hanches et épaules, formation gestes et postures."},
{fam:"Chute de plain-pied",sit:"Sol, seuils, farine au sol.",g:2,f:3,exist:"Nettoyage régulier.",act:"Nettoyage immédiat, tapis fixés, éclairage suffisant."},
{fam:"Agression / vol",sit:"Encaissement, ouverture très matinale.",g:3,f:2,exist:"Caméra, vitrine.",act:"Ouverture à deux, limitation des espèces, consigne de non-résistance."},
{fam:"Station debout prolongée",sit:"Tenue du comptoir plusieurs heures sans appui.",g:2,f:4,exist:"Tabouret occasionnel.",act:"Tapis antifatigue, assise d'appoint, alternance des tâches."},
{fam:"Produits d'entretien",sit:"Usage de détergents et désinfectants alimentaires.",g:2,f:2,exist:"Produits étiquetés, rangés séparément.",act:"Dosage automatique, gants, FDS disponibles, jamais de transfert en bouteille alimentaire."},
{fam:"Incendie / évacuation",sit:"Public présent, issues de secours.",g:4,f:1,exist:"Extincteurs, plan affiché.",act:"Issues dégagées, exercice annuel, consignes en français et pictogrammes."}]}]},

{id:"restauration",nom:"Restauration — café / brasserie",units:[
{nom:"Cuisine",desc:"Préparation chaude et froide, plonge.",risques:[
{fam:"Coupures",sit:"Couteaux, trancheuse, mandoline.",g:3,f:4,exist:"Gants anti-coupure, protecteur sur trancheuse.",act:"Gants anti-coupure, protège-doigts, formation à la mandoline, rangement des lames hors plan de travail."},
{fam:"Brûlures",sit:"Friteuse, fourneaux, vapeur, plats sortis du four.",g:3,f:4,exist:"Gants, manches longues.",act:"Gants anti-chaleur, remplissage des friteuses à froid, protection des poignées, ordre de marche en cuisine."},
{fam:"Chute de plain-pied",sit:"Sol gras, projections d'eau, passages étroits.",g:2,f:4,exist:"Nettoyage, chaussures antidérapantes.",act:"Chaussures antidérapantes obligatoires, absorbant au pied des friteuses, nettoyage immédiat signalé."},
{fam:"Machines",sit:"Hachoir, robot coupe, batteur, trancheuse.",g:4,f:3,exist:"Protecteurs, arrêt d'urgence.",act:"Consignation avant nettoyage, jamais de main dans la goulotte, vérification des sécurités."},
{fam:"Ambiance thermique",sit:"Chaleur des fourneaux et de la friteuse, ventilation insuffisante.",g:2,f:4,exist:"Extracteur, eau à disposition.",act:"Entretien de la hotte, ventilation, pauses à l'extérieur, surveillance des malaises."},
{fam:"Produits d'entretien",sit:"Dégraissants et désinfectants puissants, projections.",g:3,f:3,exist:"Produits étiquetés, gants.",act:"Dosage, gants et lunettes, stockage séparé des denrées, FDS accessibles."},
{fam:"Manutention manuelle",sit:"Port de cagettes, de sacs et de bacs gastronormes.",g:2,f:4,exist:"Chariots.",act:"Aides mécaniques, charges réduites, formation gestes et postures."}]},
{nom:"Salle / bar",desc:"Service, encaissement, bar.",risques:[
{fam:"Manutention manuelle",sit:"Port de plateaux, cagettes et bouteilles, gestes répétés.",g:2,f:4,exist:"Chariots, plateaux légers.",act:"Formation gestes et postures, service en plusieurs voyages, rangement à hauteur."},
{fam:"Chute de plain-pied",sit:"Sol mouillé, verre brisé, encombrement.",g:2,f:3,exist:"Nettoyage, signalement.",act:"Nettoyage immédiat, chaussures antidérapantes, balayage du verre avec matériel dédié."},
{fam:"Coupures",sit:"Verre brisé, manipulation de bouteilles.",g:2,f:3,exist:"Matériel de ramassage.",act:"Ramassage avec pelle et balai, jamais à main nue, évacuation dans un contenant rigide."},
{fam:"Agression / incivilité",sit:"Clients alcoolisés, conflits, fermeture de nuit.",g:3,f:2,exist:"Caméras, videur ponctuel.",act:"Formation à la gestion de conflit, procédure d'appel, arrêt du service d'alcool, sortie accompagnée."},
{fam:"Station debout prolongée",sit:"Service de plusieurs heures sans repos.",g:2,f:4,exist:"Chaussures adaptées.",act:"Tapis antifatigue, pauses, alternance salle/bar."},
{fam:"Bruit",sit:"Ambiance musicale et brouhaha.",g:1,f:3,exist:"Volume modéré.",act:"Limitation du volume, mesure ponctuelle, protection auditive au bar si besoin."}]}]},

{id:"commerce",nom:"Commerce de détail",units:[
{nom:"Surface de vente",desc:"Conseil client, caisse, mise en rayon.",risques:[
{fam:"Manutention manuelle",sit:"Mise en rayon, port de cartons, réassort en hauteur.",g:2,f:3,exist:"Chariots, marchepieds.",act:"Marchepieds à hauteur adaptée, charges limitées, formation gestes et postures."},
{fam:"Travail sur écran / caisse",sit:"Tenue de caisse et saisie, station debout ou assise prolongée.",g:2,f:3,exist:"Siège réglable, tapis.",act:"Réglage du poste, tapis antifatigue, pauses et rotations."},
{fam:"Agression / vol",sit:"Encaissement, contrôle des vols, fermeture.",g:3,f:2,exist:"Caméras, agent de sécurité.",act:"Consigne de non-intervention, limitation des espèces, procédure d'ouverture et fermeture à deux."},
{fam:"Chute de plain-pied",sit:"Sol, escalators, tapis et seuils.",g:2,f:3,exist:"Signalement, nettoyage.",act:"Contrôle des sols, signalisation immédiate, éclairage suffisant."},
{fam:"Risque électrique",sit:"Prises multiples, câbles au sol, matériel d'éclairage.",g:3,f:1,exist:"Prises avec terre.",act:"Suppression des multiprises en cascade, cheminement des câbles, vérification annuelle."},
{fam:"Incendie / évacuation",sit:"Public nombreux, issues de secours.",g:4,f:1,exist:"Extincteurs, plan affiché.",act:"Issues dégagées, exercice annuel, désignation des guides et serre-files."}]},
{nom:"Réserve / stock",desc:"Réception, stockage, préparation des commandes.",risques:[
{fam:"Manutention manuelle",sit:"Déchargement, port de cartons, stockage en hauteur.",g:3,f:3,exist:"Transpalette, échelle.",act:"Transpalette et diable systématiques, rangement des charges lourdes en bas, formation."},
{fam:"Chute d'objets",sit:"Stockage en racks et palettes instables.",g:3,f:3,exist:"Racks fixés.",act:"Contrôle des racks, rangement stable, interdiction de monter sur les étagères."},
{fam:"Chute de hauteur",sit:"Accès aux niveaux supérieurs par échelle ou escabeau.",g:3,f:2,exist:"Escabeau.",act:"Escabeau conforme, utilisation à trois points d'appui, remplacement par un marchepied à main courante."},
{fam:"Circulation d'engins",sit:"Transpalette et chariot en espace réduit avec piétons.",g:3,f:2,exist:"Marquage au sol partiel.",act:"Séparation des flux, vitesse limitée, avertisseur sonore, formation du cariste."},
{fam:"Produits chimiques",sit:"Produits d'entretien et aérosols stockés.",g:2,f:2,exist:"Local ou armoire dédiée.",act:"Armoire fermée et étiquetée, FDS, gants, interdiction de stockage à proximité des denrées."},
{fam:"Poussière et qualité de l'air",sit:"Réserve peu ventilée, cartons et poussières.",g:1,f:2,exist:"Ventilation naturelle.",act:"Nettoyage régulier, ventilation, aspiration plutôt que balayage."}]}]},

{id:"btp",nom:"Bâtiment — artisan du BTP",units:[
{nom:"Chantier",desc:"Travaux sur site, coactivité, déplacements.",risques:[
{fam:"Chute de hauteur",sit:"Travail en hauteur, toiture, échafaudage, trémie non protégée.",g:4,f:3,exist:"Échafaudage monté, harnais disponible.",act:"Plan de prévention, garde-corps et plancher de sécurité, harnais avec point d'ancrage, formation travail en hauteur."},
{fam:"Chute de plain-pied",sit:"Encombrement, gravats, dénivellations.",g:2,f:4,exist:"Nettoyage partiel.",act:"Évacuation des gravats en continu, balisage, chaussures de sécurité montantes."},
{fam:"Coactivité et engins",sit:"Circulation d'engins et présence de plusieurs corps de métier.",g:4,f:3,exist:"Plan de prévention, réunion de chantier.",act:"Plan de circulation, rendez-vous quotidien de coordination, cloisons de séparation."},
{fam:"Risque routier",sit:"Déplacements entre chantiers avec véhicule et remorque.",g:4,f:3,exist:"Véhicules entretenus.",act:"Planification des tournées, contrôle des charges, pause toutes les deux heures, interdiction du téléphone."},
{fam:"Risque électrique",sit:"Raccordement d'outillage, réseau provisoire, perceuse.",g:3,f:3,exist:"Tableau de chantier, disjoncteur.",act:"Vérification des cordons, outillage 24 V ou batterie, habilitation, consignation avant démontage."},
{fam:"Poussières et silice",sit:"Découpe de béton, ponçage, démolition.",g:3,f:3,exist:"Masques, aspiration.",act:"Aspirateur à filtration, voie humide, masque FFP3, surveillance médicale."},
{fam:"Bruit",sit:"Scie, meuleuse, marteau-piqueur.",g:2,f:4,exist:"Protections auditives fournies.",act:"Casque ou bouchons obligatoires, entretien du matériel, éloignement des postes bruyants."},
{fam:"Manutention manuelle",sit:"Port de sacs, parpaings et charges lourdes.",g:3,f:4,exist:"Diable, aide ponctuelle.",act:"Aides mécaniques, limitation à 25 kg, formation gestes et postures, travail à deux."}]},
{nom:"Atelier / dépôt",desc:"Préparation du matériel, stockage.",risques:[
{fam:"Machines",sit:"Scie circulaire, meuleuse, perceuse à colonne.",g:4,f:3,exist:"Protecteurs, lunettes.",act:"Vérification des carters, lunettes et protection auditive, formation, consignation au changement de lame."},
{fam:"Manutention manuelle",sit:"Chargement du véhicule, rangement du matériel.",g:3,f:3,exist:"Diable.",act:"Rangement à hauteur, aides mécaniques, deux personnes pour les charges lourdes."},
{fam:"Produits chimiques",sit:"Solvants, colles, résines, peintures.",g:3,f:2,exist:"Stockage en local.",act:"Armoire ventilée, étiquetage, gants et masque, FDS, interdiction de fumer."},
{fam:"Incendie / explosion",sit:"Stockage de produits inflammables et de bouteilles de gaz.",g:4,f:2,exist:"Extincteurs.",act:"Séparation des gaz et des solvants, signalisation, formation incendie, contrôle des extincteurs."},
{fam:"Circulation interne",sit:"Manœuvre de véhicules et de remorques dans la cour.",g:3,f:2,exist:"Marquage partiel.",act:"Plan de circulation, guidage au sol, rétroviseurs et caméra de recul."},
{fam:"Bruit",sit:"Outillage et essais en atelier.",g:2,f:3,exist:"Local fermé.",act:"Protections auditives, entretien, isolation."}]}]},

{id:"logistique",nom:"Logistique — entrepôt",units:[
{nom:"Quai / réception",desc:"Déchargement, contrôle, mise à quai.",risques:[
{fam:"Circulation d'engins",sit:"Chariots élévateurs et piétons sur le même quai, manœuvres de camions.",g:4,f:4,exist:"Marquage partiel, gilets.",act:"Séparation physique des flux piétons/engins, zones de sécurité, formation cariste, rétroviseurs et avertisseurs."},
{fam:"Chute de hauteur",sit:"Bord de quai, accès aux bennes et aux remorques.",g:3,f:2,exist:"Butoirs, barrières.",act:"Barrières de quai, protection anti-chute, signalisation du bord de quai."},
{fam:"Manutention manuelle",sit:"Déchargement de colis et palettes, gestes répétés.",g:3,f:4,exist:"Transpalette, convoyeurs.",act:"Aides mécaniques, limitation des charges, formation gestes et postures, rotation des postes."},
{fam:"Chute d'objets",sit:"Colis instables, palettes mal sanglées.",g:3,f:3,exist:"Sangles disponibles.",act:"Contrôle du sanglage, hauteur de pile limitée, casque en zone de gerbage."},
{fam:"Ambiance thermique",sit:"Quai ouvert, froid hivernal et chaleur estivale.",g:2,f:3,exist:"Local de pause chauffé.",act:"Vêtements adaptés, pauses régulières, eau à disposition, adaptation des horaires en canicule."},
{fam:"Bruit",sit:"Engins, transpalettes et compresseurs.",g:2,f:3,exist:"Protections disponibles.",act:"Mesure du bruit, protections auditives, entretien des engins."}]},
{nom:"Préparation de commandes",desc:"Picking, colisage, expédition.",risques:[
{fam:"TMS / gestes répétitifs",sit:"Prélèvement répété, cadence soutenue, stations debout.",g:3,f:4,exist:"Chariots de préparation.",act:"Réglage des hauteurs de prélèvement, pauses actives, rotation des tâches, étude ergonomique des postes."},
{fam:"Circulation d'engins",sit:"Chariots de préparation et transpalettes dans les allées.",g:3,f:3,exist:"Marquage au sol.",act:"Sens de circulation unique, vitesse limitée, éclairage, formation."},
{fam:"Chute d'objets",sit:"Prélèvement en hauteur, colis au-dessus de la tête.",g:3,f:3,exist:"Escabeaux.",act:"Rangement des références lourdes en bas, escabeaux conformes, ne jamais grimper sur les racks."},
{fam:"Chute de plain-pied",sit:"Allées encombrées, films et cartons au sol.",g:2,f:3,exist:"Nettoyage.",act:"Nettoyage en fin de poste, évacuation des films, marquage des zones."},
{fam:"Bruit",sit:"Convoyeurs et machines d'emballage.",g:2,f:3,exist:"Capotage.",act:"Protections auditives, entretien, mesure sonore."},
{fam:"Éclairage / ergonomie",sit:"Zones peu éclairées, lecture des étiquettes.",g:2,f:3,exist:"Éclairage général.",act:"Renforcement de l'éclairage aux postes, contraste des étiquettes, contrôle régulier."}]}]},

{id:"industrie",nom:"Industrie — métallurgie / production",units:[
{nom:"Production / usinage",desc:"Machines-outils, assemblage, contrôle.",risques:[
{fam:"Machines et organes en mouvement",sit:"Tour, fraiseuse, presse, convoyeur : accès aux parties tournantes et aux zones de presse.",g:4,f:3,exist:"Carters, capteurs, arrêt d'urgence.",act:"Contrôle des protecteurs et des capteurs, consignation avant intervention, formation, interdiction de neutraliser les sécurités."},
{fam:"Bruit",sit:"Usinage, meulage, découpe.",g:2,f:4,exist:"Capotage partiel, protections fournies.",act:"Mesure du niveau sonore, protections auditives obligatoires, isolation des machines les plus bruyantes."},
{fam:"Risque chimique",sit:"Huiles de coupe, aérosols, dégraissants, fluides hydrauliques.",g:3,f:3,exist:"Aspiration, gants.",act:"Captage des brouillards d'huile, substitution, gants et lunettes, surveillance médicale, FDS."},
{fam:"Manutention manuelle",sit:"Chargement de pièces, port d'outillages et de moules.",g:3,f:3,exist:"Palans, chariots.",act:"Palans et aides mécaniques, formation gestes et postures, limitation des charges."},
{fam:"Risque électrique",sit:"Armoires électriques, machines sous tension.",g:3,f:2,exist:"Armoires fermées, habilitations.",act:"Habilitation B1V/BR, consignation, vérification périodique, interdiction d'ouverture sans habilitation."},
{fam:"Ambiance thermique",sit:"Proximité des fours et des zones de traitement.",g:2,f:3,exist:"Ventilation.",act:"Écrans thermiques, pauses, hydratation, surveillance des expositions."},
{fam:"Incendie / ATEX",sit:"Présence de solvants, poussières combustibles, points chauds.",g:4,f:1,exist:"Extincteurs, consignes.",act:"Étude ATEX, aspiration des poussières, permis feu, formation incendie."}]},
{nom:"Maintenance",desc:"Interventions préventives et curatives sur installations.",risques:[
{fam:"Consignation / énergies",sit:"Intervention sur machines et réseaux avec énergies résiduelles.",g:4,f:3,exist:"Procédure de consignation, cadenas.",act:"Consignation systématique avec cadenas personnel, vérification d'absence de tension, formation LOTO."},
{fam:"Travail en hauteur",sit:"Accès aux passerelles, toitures et silos.",g:4,f:2,exist:"Échelles, garde-corps.",act:"Points d'ancrage, harnais, nacelle plutôt qu'échelle, autorisation de travail."},
{fam:"Espace confiné",sit:"Entrée en cuve, fosse ou silo.",g:4,f:2,exist:"Consigne affichée.",act:"Autorisation d'entrée, mesure d'atmosphère, surveillant extérieur, secours."},
{fam:"Outillage électroportatif",sit:"Meuleuse, perceuse, clé à chocs.",g:3,f:3,exist:"Outillage entretenu.",act:"Contrôle visuel avant usage, lunettes et gants, disque adapté à la machine."},
{fam:"Risque chimique",sit:"Graisses, solvants, produits de nettoyage.",g:3,f:3,exist:"Gants, ventilation.",act:"Substitution, gants adaptés, FDS, stockage fermé."},
{fam:"Coactivité",sit:"Intervention pendant la production, circulation d'engins.",g:3,f:3,exist:"Plan de prévention.",act:"Plan de prévention formalisé, communication avec la production, balisage de la zone."}]}]},

{id:"bureau",nom:"Bureau — tertiaire",units:[
{nom:"Postes administratifs",desc:"Travail sur écran, réunions, archivage.",risques:[
{fam:"Travail sur écran",sit:"Saisie prolongée, écran mal réglé, postures statiques.",g:2,f:4,exist:"Sièges réglables, repose-pieds.",act:"Diagnostic ergonomique des postes, écran à hauteur des yeux, pauses visuelles, support de documents."},
{fam:"Risques psychosociaux",sit:"Charge de travail, isolement, horaires, conflits.",g:2,f:3,exist:"Entretiens annuels.",act:"Suivi de la charge, régulation des priorités, droit à la déconnexion, écoute et médiation."},
{fam:"Chute de plain-pied",sit:"Câbles au sol, seuils, escaliers.",g:2,f:2,exist:"Rangement partiel.",act:"Passe-câbles, éclairage, signalisation des marches, main courante."},
{fam:"Risque électrique",sit:"Multiprises, câbles endommagés, matériel informatique.",g:2,f:1,exist:"Prises avec terre.",act:"Suppression des multiprises en cascade, contrôle annuel, remplacement des cordons abîmés."},
{fam:"Incendie / évacuation",sit:"Locaux de bureaux, issues de secours.",g:4,f:1,exist:"Extincteurs, plan affiché.",act:"Issues dégagées, exercice annuel, guides désignés."},
{fam:"Ambiance sonore",sit:"Open space, téléphone, imprimantes.",g:1,f:3,exist:"Cloisons partielles.",act:"Zones calmes, phones, éloignement des imprimantes, mesure du bruit."}]},
{nom:"Accueil / déplacements",desc:"Réception du public et trajets professionnels.",risques:[
{fam:"Agression / incivilité",sit:"Accueil de public mécontent, situations de tension.",g:3,f:2,exist:"Accueil séparé, caméra.",act:"Formation à la gestion de conflit, bouton d'alerte, procédure d'escalade, consigne de non-résistance."},
{fam:"Risque routier",sit:"Déplacements en voiture entre sites et clients.",g:4,f:3,exist:"Véhicules de service.",act:"Planification des déplacements, visioconférence privilégiée, contrôle des véhicules, interdiction du téléphone."},
{fam:"Chute de hauteur / escaliers",sit:"Escaliers, accès aux étages.",g:2,f:2,exist:"Main courante.",act:"Éclairage, marquage des nez de marche, revêtement antidérapant."},
{fam:"TMS",sit:"Port de dossiers, archivage, station debout à l'accueil.",g:2,f:2,exist:"Chariot.",act:"Chariot d'archives, rangement à hauteur, alternance assis/debout."}]}]},

{id:"nettoyage",nom:"Nettoyage — entretien de locaux",units:[
{nom:"Intervention chez le client",desc:"Nettoyage de bureaux, sanitaires, surfaces.",risques:[
{fam:"Risque chimique",sit:"Dilution et projection de détergents, désinfectants et détartrants.",g:3,f:3,exist:"Produits étiquetés, gants.",act:"Dosage automatique, gants et lunettes, jamais de mélange javel/acide, FDS accessibles, formation."},
{fam:"TMS / manutention",sit:"Gestes répétitifs, port de seaux et de matériel, positions penchées.",g:3,f:3,exist:"Chariot de ménage.",act:"Chariot complet, matériel léger, formation gestes et postures, alternance des tâches."},
{fam:"Chute de plain-pied",sit:"Sol mouillé pendant et après le nettoyage.",g:2,f:4,exist:"Panneau signalétique.",act:"Signalisation systématique, chaussures antidérapantes, balayage humide plutôt que lavage."},
{fam:"Risque électrique",sit:"Usage de machines et aspiration sur installations du client.",g:3,f:2,exist:"Cordons contrôlés.",act:"Contrôle des cordons, prise avec terre, pas de raccordement improvisé, formation."},
{fam:"Risque biologique",sit:"Nettoyage des sanitaires, poubelles, déchets et linge souillé.",g:3,f:3,exist:"Gants, tablier.",act:"Gants à usage unique, hygiène des mains, vaccination hépatite B proposée, protocole déchets."},
{fam:"Travail isolé et horaires",sit:"Interventions seules, tôt le matin ou tard le soir.",g:2,f:3,exist:"Pointage, téléphone.",act:"Procédure d'appel de fin d'intervention, personne ressource désignée, alerte si absence de nouvelles."}]},
{nom:"Local produits et matériel",desc:"Stockage, dilution, entretien du matériel.",risques:[
{fam:"Stockage chimique",sit:"Produits concentrés, incompatibilités, local peu ventilé.",g:3,f:2,exist:"Étagères, étiquetage.",act:"Local ventilé et fermé, rétention, séparation des familles, inventaire et FDS, interdiction de transvasement sans étiquette."},
{fam:"Manutention manuelle",sit:"Port de bidons de 20 L et de matériel.",g:3,f:2,exist:"Diable.",act:"Pompes doseuses, bidons de 5 L, aides mécaniques, formation."},
{fam:"Machines",sit:"Monobrosse, autolaveuse : organes en rotation.",g:3,f:2,exist:"Protecteurs.",act:"Formation à la conduite, vérification des sécurités, débranchement avant entretien."},
{fam:"Incendie",sit:"Stockage de produits et de consommables.",g:4,f:1,exist:"Extincteur.",act:"Extincteur adapté, issues dégagées, pas de stockage sous escalier."},
{fam:"Ventilation / air",sit:"Émanations de produits concentrés.",g:2,f:2,exist:"Aération naturelle.",act:"Ventilation mécanique, conservation des bidons fermés, contrôle de l'ambiance."}]}]},

{id:"coiffure",nom:"Coiffure — esthétique",units:[
{nom:"Poste coiffure",desc:"Coupe, coloration, brushing.",risques:[
{fam:"Risque chimique",sit:"Colorations, permanentes, décolorations : contact cutané et inhalation.",g:3,f:4,exist:"Gants, ventilation.",act:"Gants à usage unique, bols doseurs, ventilation, test de tolérance, FDS, formation aux mélanges."},
{fam:"TMS",sit:"Station debout prolongée, bras en élévation, gestes répétés.",g:3,f:4,exist:"Tabourets, sièges réglables.",act:"Réglage des hauteurs, sièges ergonomiques, pauses actives, alternance des tâches, étirements."},
{fam:"Coupures",sit:"Ciseaux, rasoirs, lames.",g:2,f:4,exist:"Rangement en tiroir.",act:"Rangement immédiat après usage, élimination des lames en collecteur, désinfection."},
{fam:"Brûlures",sit:"Fers à lisser, sèche-cheveux, cire chaude.",g:2,f:3,exist:"Supports adaptés.",act:"Supports de repos pour les fers, contrôle des températures, protection du client."},
{fam:"Risque électrique / eau",sit:"Appareils près des bacs et des points d'eau.",g:3,f:2,exist:"Prises avec terre, disjoncteur.",act:"Prises à distance des bacs, protection différentielle 30 mA, contrôle annuel, cordons en bon état."},
{fam:"Allergies cutanées",sit:"Contact répété avec shampoings, colorants, latex.",g:3,f:3,exist:"Gants fournis.",act:"Gants nitrile plutôt que latex, crèmes barrière, surveillance médicale, substitution des produits allergisants."}]},
{nom:"Bac / accueil",desc:"Shampooing, encaissement, attente.",risques:[
{fam:"Manutention manuelle",sit:"Port de cartons de produits, réassort.",g:2,f:2,exist:"Rangement à hauteur.",act:"Charges limitées, rangement entre hanches et épaules, aide pour les cartons lourds."},
{fam:"Chute de plain-pied",sit:"Sol mouillé près des bacs, cheveux au sol.",g:2,f:3,exist:"Nettoyage.",act:"Nettoyage immédiat, tapis absorbant, chaussures antidérapantes, signalisation."},
{fam:"Produits stockés",sit:"Stock de colorants et de produits techniques.",g:2,f:2,exist:"Étagères.",act:"Armoire fermée, étiquetage, stock limité, FDS, hors de portée des enfants."},
{fam:"Bruit",sit:"Sèche-cheveux et ambiance.",g:1,f:4,exist:"Aucune mesure.",act:"Éloigner les postes de séchage, entretien des appareils, protections si besoin."},
{fam:"Ambiance / ventilation",sit:"Vapeurs de produits et chaleur.",g:2,f:3,exist:"Ventilation.",act:"VMC ou extraction, aération entre deux clientes, produits en récipients fermés."}]}]}
];

const RISQUES_COMMUNS = [
{fam:"Incendie / évacuation",sit:"Présence de sources d'ignition et de matières combustibles dans les locaux.",g:4,f:1,exist:"Extincteurs contrôlés, plan d'évacuation affiché.",act:"Vérifier le dégagement des issues, exercice d'évacuation annuel, désigner guides et serre-files."},
{fam:"Risque électrique",sit:"Installations et matériels électriques, multiprises, cordons.",g:3,f:1,exist:"Installation conforme, disjoncteur différentiel.",act:"Vérification périodique, suppression des multiprises en cascade, remplacement des cordons endommagés."},
{fam:"Risque routier",sit:"Déplacements professionnels en véhicule.",g:4,f:2,exist:"Véhicules assurés et entretenus.",act:"Planifier les trajets, privilégier la visioconférence, interdiction du téléphone au volant, contrôle des véhicules."},
{fam:"Risques psychosociaux",sit:"Charge de travail, horaires, relations avec la clientèle.",g:2,f:3,exist:"Échanges informels dans l'équipe.",act:"Point régulier sur la charge, règles claires de priorité, écoute et orientation vers un professionnel si besoin."},
{fam:"Travail sur écran",sit:"Poste informatique utilisé quotidiennement.",g:2,f:3,exist:"Écran et siège standards.",act:"Réglage du poste, écran à hauteur des yeux, pauses visuelles, support de documents."},
{fam:"Chute de plain-pied",sit:"Circulation dans les locaux, seuils, escaliers, sols mouillés.",g:2,f:2,exist:"Nettoyage régulier, éclairage.",act:"Signalisation des sols mouillés, passe-câbles, éclairage des circulations, main courante."}
];
