// La Vigie des Risques — contenus fixes (fonctionnent hors ligne)
window.VIGIE_DATA = {

  risques: [
    { id: 'inondation', nom: 'Inondation et crue', icone: '🌊', couleur: '#2f6fb3',
      court: "L'eau sort de son lit et recouvre des zones habituellement au sec.",
      enfant: "Quand il pleut énormément, la rivière devient trop pleine et l'eau déborde partout.",
      comment: "Une crue est la montée du niveau d'un cours d'eau. Elle devient inondation quand l'eau déborde. Il y a les crues lentes des grands fleuves (plusieurs jours), les crues rapides des petites rivières de montagne et du Sud (quelques heures, très dangereuses lors des épisodes méditerranéens), le ruissellement urbain (l'eau ne peut plus s'infiltrer dans le sol bétonné) et la remontée de nappe (la nappe souterraine affleure).",
      reflexes: [
        "Monter à l'étage ou sur un point haut, ne pas descendre dans les sous-sols et parkings.",
        "Ne pas aller chercher les enfants à l'école : l'école les met à l'abri.",
        "Ne pas prendre la voiture ; ne jamais traverser une route inondée (30 cm d'eau peuvent emporter une voiture).",
        "Couper l'électricité et le gaz si on peut le faire sans danger.",
        "S'informer : radio, Vigicrues, consignes de la mairie et de la préfecture."
      ]},
    { id: 'pluie', nom: 'Fortes pluies et orages', icone: '⛈️', couleur: '#4b5fa8',
      court: "Pluies intenses en peu de temps : ruissellement, coulées de boue, foudre.",
      enfant: "Un gros orage, c'est beaucoup d'eau d'un coup, du tonnerre et des éclairs.",
      comment: "Un épisode méditerranéen (dit « cévenol ») apporte en automne l'équivalent de plusieurs mois de pluie en un ou deux jours : l'air chaud et humide venu de la mer bute sur les reliefs. Les sols secs ou saturés ne boivent plus : l'eau ruisselle, arrache la terre et grossit les rivières en quelques heures.",
      reflexes: [
        "Limiter les déplacements, se mettre à l'abri dans un bâtiment.",
        "Éviter les arbres isolés et les points hauts (foudre), débrancher les appareils.",
        "Sur chantier : mettre à l'abri le matériel en fond de fouille, sécuriser les talus frais.",
        "Ne pas stationner près des cours d'eau, des gués et des ponts submersibles."
      ]},
    { id: 'erosion', nom: 'Érosion et mouvements de terrain', icone: '⛰️', couleur: '#9a6a3a',
      court: "Le sol s'en va : ravines, glissements, éboulements, effondrements, berges qui reculent.",
      enfant: "La pluie et la rivière grignotent la terre petit à petit, ou parfois d'un coup.",
      comment: "L'érosion arrache les particules du sol (gouttes de pluie, ruissellement, courant). Les mouvements de terrain regroupent les glissements (une masse de terre glisse sur une couche plus fragile), les éboulements et chutes de blocs, les effondrements de cavités et les coulées de boue. Un sol nu, en pente et sans racines est le plus exposé : les racines des plantes jouent le rôle d'armature.",
      reflexes: [
        "S'éloigner de la zone, ne pas revenir sur ses pas.",
        "Signaler en mairie toute nouvelle fissure, tout bombement ou arbre penché.",
        "Sur chantier : ne pas laisser de talus raides à nu, couvrir ou végétaliser vite."
      ]},
    { id: 'argile', nom: 'Retrait-gonflement des argiles', icone: '🧱', couleur: '#b5833f',
      court: "Le sol argileux gonfle à l'humidité et se rétracte en séchant : fissures dans les maisons.",
      enfant: "Certaines terres font comme une éponge : elles gonflent quand il pleut et rétrécissent quand il fait sec.",
      comment: "Les argiles changent de volume avec leur teneur en eau. Les sécheresses répétées font tasser le sol sous les fondations, surtout au bord des maisons et près des arbres. C'est l'un des risques naturels les plus coûteux en France (reconnu en catastrophe naturelle « sécheresse »). En zone d'exposition moyenne ou forte, une étude de sol (G1) est demandée à la vente d'un terrain à bâtir.",
      reflexes: [
        "Éloigner les arbres des murs, garder un trottoir étanche autour de la maison.",
        "Gérer les eaux de pluie loin des fondations.",
        "Surveiller l'ouverture des fissures (témoins datés)."
      ]},
    { id: 'feu', nom: 'Feu de forêt', icone: '🔥', couleur: '#d2552b',
      court: "Incendie de forêt, de garrigue ou de maquis, poussé par le vent.",
      enfant: "Quand il fait très chaud, très sec et qu'il y a du vent, une petite étincelle peut faire brûler la forêt.",
      comment: "Il faut trois ingrédients : un combustible (végétation sèche), de l'oxygène (le vent en apporte beaucoup) et une source de chaleur. Environ 9 départs de feu sur 10 sont d'origine humaine (travaux, mégots, barbecues, brûlages). La sécheresse de la végétation, la chaleur, l'air sec et le vent fort font grimper le danger.",
      reflexes: [
        "Si vous voyez un départ de feu : appeler le 18 ou le 112 en donnant un lieu précis.",
        "Si le feu approche : rester dans une maison débroussaillée, fermer volets et portes, boucher les aérations avec des linges mouillés.",
        "Ne pas s'enfuir en voiture au milieu des fumées, ne pas fuir face au feu.",
        "Respecter les arrêtés : accès aux massifs, travaux, emploi du feu interdits en période à risque."
      ]},
    { id: 'seisme', nom: 'Tremblement de terre', icone: '🫨', couleur: '#7a4fa0',
      court: "Secousses du sol dues à la rupture brutale de roches en profondeur.",
      enfant: "Sous nos pieds, d'énormes plaques de roche bougent. Parfois elles se décrochent d'un coup et le sol tremble.",
      comment: "La magnitude mesure l'énergie libérée à la source (un degré de plus = environ 30 fois plus d'énergie). L'intensité décrit les effets ressentis à un endroit (échelle de I à XII). La France est découpée en 5 zones de sismicité, de 1 (très faible) à 5 (forte, Antilles). Les règles parasismiques dépendent de la zone et du type de bâtiment (dès la zone 3 pour les maisons individuelles, dès la zone 2 pour certains bâtiments comme les écoles).",
      reflexes: [
        "Pendant : s'abriter sous une table solide, loin des fenêtres ; dehors, s'éloigner des bâtiments et des fils électriques.",
        "En voiture : s'arrêter à l'écart des ponts et des bâtiments, rester dedans.",
        "Après : couper gaz et électricité, sortir sans ascenseur, se méfier des répliques.",
        "Ne pas fumer ni allumer de flamme (fuite de gaz possible)."
      ]},
    { id: 'volcan', nom: 'Éruption volcanique', icone: '🌋', couleur: '#b23a3a',
      court: "Sortie de magma, de gaz et de cendres. En France : La Réunion et les Antilles.",
      enfant: "Un volcan, c'est une montagne qui laisse sortir de la roche fondue toute chaude et de la fumée.",
      comment: "Les volcans effusifs (comme le Piton de la Fournaise) émettent des coulées de lave fluides, spectaculaires mais lentes. Les volcans explosifs (comme la Montagne Pelée) projettent cendres et nuées ardentes, beaucoup plus dangereuses. La Chaîne des Puys en Auvergne est endormie : sa dernière éruption date d'environ 7 000 ans.",
      reflexes: [
        "Suivre les consignes des autorités et des observatoires.",
        "Se protéger des cendres : rester à l'intérieur, fenêtres fermées, masque et lunettes dehors.",
        "Ne jamais s'approcher d'une coulée ou d'une zone interdite."
      ]},
    { id: 'submersion', nom: 'Submersion marine et tempête', icone: '🌬️', couleur: '#2b8a8a',
      court: "La mer envahit le littoral lors de tempêtes, grandes marées et houle.",
      enfant: "Pendant une grosse tempête, la mer peut monter très haut et entrer sur la plage et dans les rues.",
      comment: "La submersion combine marée haute, surcote due à la basse pression et au vent, et vagues. La tempête Xynthia (2010) a montré le danger des maisons basses construites derrière des digues.",
      reflexes: [
        "Rentrer à l'abri, s'éloigner du bord de mer, ne pas aller « voir les vagues ».",
        "Monter à l'étage si l'eau arrive.",
        "Ranger ou attacher ce qui peut s'envoler."
      ]},
    { id: 'avalanche', nom: 'Avalanche', icone: '🏔️', couleur: '#5b8db8',
      court: "Une masse de neige dévale la pente.",
      enfant: "En montagne, beaucoup de neige peut glisser d'un coup comme un toboggan géant.",
      comment: "Le risque dépend de la neige récente, du vent, de la température et de la pente (surtout entre 30° et 45°). Le bulletin d'estimation du risque d'avalanche (BRA) de Météo-France donne un niveau de 1 à 5 par massif.",
      reflexes: [
        "Consulter le bulletin d'avalanche avant toute sortie hors piste.",
        "Porter détecteur (DVA), pelle et sonde, et savoir s'en servir.",
        "Respecter les fermetures de pistes et de routes."
      ]}
  ],

  numeros: [
    { n: '112', t: "Numéro d'urgence européen (depuis tout téléphone)" },
    { n: '18', t: 'Pompiers' },
    { n: '15', t: 'SAMU (urgence médicale)' },
    { n: '17', t: 'Police / Gendarmerie' },
    { n: '114', t: "Urgence par SMS (personnes sourdes, malentendantes, ou quand on ne peut pas parler)" },
    { n: '196', t: 'Secours en mer' }
  ],

  kit: [
    { id: 'radio', t: 'Radio à piles ou à manivelle' },
    { id: 'lampe', t: 'Lampe de poche (ou frontale)' },
    { id: 'piles', t: 'Piles de rechange' },
    { id: 'eau', t: "Eau en bouteille (plusieurs litres par personne)" },
    { id: 'nourriture', t: 'Nourriture qui se conserve (conserves, barres, biscuits) + ouvre-boîte' },
    { id: 'secours', t: 'Trousse de premiers secours' },
    { id: 'medicaments', t: 'Médicaments habituels et ordonnances' },
    { id: 'papiers', t: "Copies des papiers importants (identité, assurance, carte vitale)" },
    { id: 'cles', t: 'Double des clés (maison, voiture)' },
    { id: 'argent', t: 'Un peu d’argent liquide' },
    { id: 'chargeur', t: 'Chargeur et batterie externe chargée' },
    { id: 'vetements', t: 'Vêtements chauds, couverture de survie' },
    { id: 'sifflet', t: 'Sifflet (pour signaler sa présence)' },
    { id: 'couteau', t: 'Couteau multifonction' },
    { id: 'masques', t: 'Masques et gel hydroalcoolique' },
    { id: 'enfants', t: 'Affaires des enfants (doudou, jeu, change)' },
    { id: 'animaux', t: 'Nourriture et laisse pour les animaux' },
    { id: 'papier', t: 'Papier et crayon, liste des contacts sur papier' }
  ],

  // Facteur K (érodibilité du sol), unités SI t·ha·h/(ha·MJ·mm) — valeurs moyennes indicatives
  sols: [
    { id: 'sable', t: 'Sable', k: 0.010 },
    { id: 'sable_lim', t: 'Sable limoneux', k: 0.017 },
    { id: 'lim_sab', t: 'Limon sableux', k: 0.030 },
    { id: 'limon', t: 'Limon', k: 0.040 },
    { id: 'limon_fin', t: 'Limon fin (très battant)', k: 0.050 },
    { id: 'lim_arg', t: 'Limon argileux', k: 0.035 },
    { id: 'argile', t: 'Argile', k: 0.020 },
    { id: 'caillou', t: 'Sol caillouteux / remblai graveleux', k: 0.015 }
  ],
  // Facteur C (couverture)
  couvertures: [
    { id: 'nu', t: 'Sol nu (terrassement frais)', c: 1.0 },
    { id: 'seme', t: 'Ensemencé, pas encore levé', c: 0.45 },
    { id: 'paillage', t: 'Paillage / mulch', c: 0.12 },
    { id: 'geotextile', t: 'Géotextile coco/jute + semis', c: 0.05 },
    { id: 'herbe_jeune', t: 'Herbe levée (moins d’un an)', c: 0.08 },
    { id: 'prairie', t: 'Prairie dense', c: 0.01 },
    { id: 'buissons', t: 'Arbustes / buissons', c: 0.02 },
    { id: 'foret', t: 'Forêt avec litière', c: 0.002 },
    { id: 'vigne', t: 'Vigne ou verger désherbé', c: 0.4 }
  ],
  // Facteur P (pratiques anti-érosion)
  pratiques: [
    { id: 'aucune', t: 'Aucune', p: 1.0 },
    { id: 'courbes', t: 'Travail selon les courbes de niveau', p: 0.6 },
    { id: 'fascines', t: 'Fascines / boudins en travers de pente', p: 0.5 },
    { id: 'bandes', t: 'Bandes enherbées', p: 0.4 },
    { id: 'terrasses', t: 'Terrasses / banquettes', p: 0.25 }
  ],
  // Facteur R (agressivité des pluies) en MJ·mm/(ha·h·an), ordres de grandeur pour la France
  regionsR: [
    { id: 'ouest', t: 'Nord, Ouest, Bassin parisien', r: 600 },
    { id: 'centre', t: 'Centre, Est', r: 850 },
    { id: 'montagne', t: 'Alpes, Pyrénées, Massif central', r: 1400 },
    { id: 'provence', t: 'Provence, Languedoc', r: 1800 },
    { id: 'cevennes', t: 'Cévennes, Roussillon, Corse', r: 2800 }
  ],

  // Techniques de protection de berge — tenue indicative (vitesse du courant)
  techniquesBerge: [
    { t: 'Ensemencement + géotextile biodégradable', v: 1.5, desc: "Couvre et fixe le sol le temps que les racines s'installent. Pour talus doux et courant faible." },
    { t: 'Bouturage de saules', v: 2.0, desc: "Boutures plantées serré : les racines arment la berge en 1 à 2 saisons." },
    { t: 'Tressage / clayonnage', v: 2.0, desc: "Branches vivantes tressées entre des pieux : retient le pied de talus." },
    { t: 'Fascines de saules en pied de berge', v: 2.5, desc: "Fagots vivants fixés par pieux : protègent le pied de berge contre l'affouillement." },
    { t: 'Lits de plants et plançons', v: 3.0, desc: "Couches de branches vivantes enfouies en épis dans le talus : stabilisation en profondeur." },
    { t: 'Caisson bois végétalisé', v: 3.5, desc: "Structure bois remplie de terre et de boutures, pour berges hautes et pentes fortes." },
    { t: 'Enrochement végétalisé', v: 5.0, desc: "Blocs avec boutures entre les joints : courant fort, ouvrages exposés." }
  ],

  volcans: [
    { nom: 'Piton de la Fournaise', pays: 'La Réunion (France)', type: 'Effusif, très actif', note: "Plusieurs éruptions certaines années, coulées de lave fluides dans l'enclos." },
    { nom: 'Montagne Pelée', pays: 'Martinique (France)', type: 'Explosif', note: "Éruption de 1902 : la ville de Saint-Pierre détruite par une nuée ardente." },
    { nom: 'La Soufrière', pays: 'Guadeloupe (France)', type: 'Explosif', note: "Surveillé de près, activité de fumerolles." },
    { nom: 'Chaîne des Puys', pays: 'Auvergne (France)', type: 'Endormi', note: "Dernière éruption il y a environ 7 000 ans. Inscrite au patrimoine mondial de l'UNESCO." },
    { nom: 'Etna', pays: 'Sicile (Italie)', type: 'Mixte, très actif', note: "Le plus grand volcan actif d'Europe." },
    { nom: 'Stromboli', pays: 'Îles Éoliennes (Italie)', type: 'Explosions régulières', note: "Le « phare de la Méditerranée »." },
    { nom: 'Vésuve', pays: 'Naples (Italie)', type: 'Explosif', note: "A enseveli Pompéi et Herculanum en 79." },
    { nom: 'Champs Phlégréens', pays: 'Naples (Italie)', type: 'Caldeira', note: "Sol qui se soulève (bradyséisme), très surveillé." },
    { nom: 'Santorin', pays: 'Grèce', type: 'Caldeira', note: "Éruption minoenne vers 1600 av. J.-C." },
    { nom: 'Hekla', pays: 'Islande', type: 'Mixte', note: "Surnommé autrefois la « porte de l'enfer »." },
    { nom: 'Eyjafjallajökull', pays: 'Islande', type: 'Explosif sous glacier', note: "En 2010, son nuage de cendres a bloqué le trafic aérien européen." },
    { nom: 'Cumbre Vieja', pays: 'La Palma (Espagne)', type: 'Effusif', note: "Éruption de 2021 : des milliers de bâtiments détruits." },
    { nom: 'Kīlauea', pays: 'Hawaï (États-Unis)', type: 'Effusif, très actif', note: "Lac de lave et coulées vers l'océan." },
    { nom: 'Mont Saint Helens', pays: 'États-Unis', type: 'Explosif', note: "Explosion latérale de 1980." },
    { nom: 'Popocatépetl', pays: 'Mexique', type: 'Explosif', note: "Domine la région de Mexico." },
    { nom: 'Fuji', pays: 'Japon', type: 'Stratovolcan', note: "Dernière éruption en 1707." },
    { nom: 'Merapi', pays: 'Java (Indonésie)', type: 'Explosif', note: "L'un des plus dangereux au monde." },
    { nom: 'Krakatoa', pays: 'Indonésie', type: 'Explosif', note: "Explosion de 1883 entendue à des milliers de kilomètres." },
    { nom: 'Nyiragongo', pays: 'RD Congo', type: 'Lac de lave', note: "Lave très fluide et rapide." },
    { nom: 'Erebus', pays: 'Antarctique', type: 'Lac de lave', note: "Le volcan actif le plus au sud." }
  ],

  histoire: [
    { a: 79, lieu: 'Italie', r: 'volcan', t: 'Éruption du Vésuve', d: 'Pompéi et Herculanum ensevelies sous les cendres.' },
    { a: 1248, lieu: 'Savoie', r: 'erosion', t: 'Effondrement du mont Granier', d: 'Un pan de montagne s’écroule et ensevelit plusieurs villages.' },
    { a: 1755, lieu: 'Portugal', r: 'seisme', t: 'Séisme et tsunami de Lisbonne', d: 'La ville est ravagée par le séisme, le tsunami puis les incendies.' },
    { a: 1815, lieu: 'Indonésie', r: 'volcan', t: 'Éruption du Tambora', d: 'La plus puissante des temps modernes ; 1816 devient « l’année sans été » en Europe.' },
    { a: 1883, lieu: 'Indonésie', r: 'volcan', t: 'Explosion du Krakatoa', d: 'Tsunamis meurtriers et ciel rougi dans le monde entier.' },
    { a: 1902, lieu: 'Martinique', r: 'volcan', t: 'Éruption de la Montagne Pelée', d: 'Une nuée ardente détruit Saint-Pierre : près de 28 000 morts.' },
    { a: 1909, lieu: 'Provence', r: 'seisme', t: 'Séisme de Lambesc', d: 'Le séisme le plus meurtrier en France métropolitaine au XXe siècle.' },
    { a: 1910, lieu: 'Paris', r: 'inondation', t: 'Crue de la Seine', d: 'Paris sous l’eau pendant des semaines ; la référence des crues de la Seine.' },
    { a: 1930, lieu: 'Tarn', r: 'inondation', t: 'Inondations du Tarn', d: 'Crue catastrophique dans le Sud-Ouest, des centaines de victimes.' },
    { a: 1959, lieu: 'Var', r: 'inondation', t: 'Rupture du barrage de Malpasset', d: 'Après des pluies diluviennes, le barrage cède et la vague dévaste Fréjus.' },
    { a: 1970, lieu: 'Savoie', r: 'avalanche', t: 'Avalanche de Val-d’Isère', d: 'Une avalanche frappe un chalet de vacances.' },
    { a: 1980, lieu: 'États-Unis', r: 'volcan', t: 'Mont Saint Helens', d: 'Le flanc du volcan s’effondre et explose latéralement.' },
    { a: 1985, lieu: 'Colombie', r: 'volcan', t: 'Nevado del Ruiz', d: 'Des coulées de boue (lahars) engloutissent la ville d’Armero.' },
    { a: 1988, lieu: 'Gard', r: 'pluie', t: 'Inondation de Nîmes', d: 'Des pluies diluviennes transforment les rues en torrents.' },
    { a: 1992, lieu: 'Vaucluse', r: 'inondation', t: 'Crue de l’Ouvèze à Vaison-la-Romaine', d: 'Crue éclair dévastatrice, plusieurs dizaines de morts dans la région.' },
    { a: 1999, lieu: 'Aude', r: 'inondation', t: 'Inondations de l’Aude', d: 'Épisode méditerranéen d’une violence exceptionnelle en novembre.' },
    { a: 1999, lieu: 'France', r: 'submersion', t: 'Tempêtes Lothar et Martin', d: 'Deux tempêtes en décembre couchent des millions d’arbres.' },
    { a: 2002, lieu: 'Gard', r: 'inondation', t: 'Crues du Gard', d: 'Des cumuls de pluie records en septembre, villages dévastés.' },
    { a: 2003, lieu: 'France', r: 'feu', t: 'Canicule et feux du Var', d: 'Été extrême : canicule meurtrière et grands incendies.' },
    { a: 2004, lieu: 'Océan Indien', r: 'seisme', t: 'Séisme et tsunami de Sumatra', d: 'Le tsunami frappe une dizaine de pays le 26 décembre.' },
    { a: 2010, lieu: 'Vendée, Charente-Maritime', r: 'submersion', t: 'Tempête Xynthia', d: 'La mer submerge des quartiers construits derrière des digues.' },
    { a: 2010, lieu: 'Var', r: 'pluie', t: 'Inondations de Draguignan', d: 'Plusieurs centaines de millimètres de pluie en une journée.' },
    { a: 2010, lieu: 'Islande', r: 'volcan', t: 'Eyjafjallajökull', d: 'Le nuage de cendres paralyse le ciel européen.' },
    { a: 2011, lieu: 'Japon', r: 'seisme', t: 'Séisme et tsunami du Tōhoku', d: 'Magnitude 9, tsunami géant et accident nucléaire de Fukushima.' },
    { a: 2018, lieu: 'Aude', r: 'inondation', t: 'Inondations de l’Aude', d: 'Nouvel épisode méditerranéen meurtrier en octobre.' },
    { a: 2019, lieu: 'Ardèche', r: 'seisme', t: 'Séisme du Teil', d: 'Secousse superficielle de magnitude proche de 5, nombreux bâtiments endommagés.' },
    { a: 2020, lieu: 'Alpes-Maritimes', r: 'pluie', t: 'Tempête Alex', d: 'Les vallées de la Roya et de la Vésubie dévastées par des crues torrentielles.' },
    { a: 2021, lieu: 'La Palma', r: 'volcan', t: 'Éruption de Cumbre Vieja', d: 'Trois mois d’éruption, des quartiers entiers sous la lave.' },
    { a: 2022, lieu: 'Gironde', r: 'feu', t: 'Feux de Landiras et de La Teste', d: 'Plus de 30 000 hectares brûlés.' },
    { a: 2023, lieu: 'Turquie, Syrie', r: 'seisme', t: 'Séisme de Kahramanmaraş', d: 'Magnitude 7,8, l’un des séismes les plus meurtriers du siècle.' },
    { a: 2024, lieu: 'Espagne', r: 'pluie', t: 'Inondations de Valence', d: 'Une « goutte froide » provoque des crues éclair meurtrières.' },
    { a: 2024, lieu: 'Mayotte', r: 'submersion', t: 'Cyclone Chido', d: 'Le cyclone le plus violent à frapper Mayotte depuis des décennies.' },
    { a: 2025, lieu: 'Aude', r: 'feu', t: 'Incendie des Corbières', d: 'Environ 16 000 hectares brûlés en août.' }
  ]
};
