const fr = {
  // Général
  loadError: "Impossible de lire les données. Ferme l'app puis rouvre-la.", saveError: "L'enregistrement a échoué. Libère un peu d'espace sur le téléphone.",
  save: 'Enregistrer', cancel: 'Annuler', undo: 'Annuler', close: 'Fermer', back: 'Retour', done: 'Terminé', add: 'Ajouter',
  deleted: '{name} : supprimé', deleteNamed: 'Supprimer {name}', noResult: 'Aucun résultat.', inProgress: 'séance en cours',
  calories: 'Calories', protein: 'Protéines', carbs: 'Glucides', fat: 'Lipides', proteinShort: '{n} g de protéines',
  navMeals: 'Repas', navSport: 'Sport', navRecipes: 'Recettes', navEvolution: 'Évolution', navProfile: 'Profil',

  // Journal
  today: "Aujourd'hui", yesterday: 'Hier', previousWeek: 'Semaine précédente', nextWeek: 'Semaine suivante',
  ofGoal: 'sur {goal} kcal', left: 'Il reste {n}', over: '{n} au-dessus',
  barbell: '{total} kcal sur {goal}. {detail}', empty: 'Rien pour le moment.',
  meal_breakfast: 'Petit-déjeuner', meal_lunch: 'Déjeuner', meal_snack: 'Goûter', meal_dinner: 'Dîner',
  addTo: 'Ajouter au {meal}', mealOptions: 'Options du {meal}', sameAsBefore: 'Reprendre celui de la veille ({kcal} kcal)', mealCopied: 'Repas de la veille repris',
  repeatToday: "Copier à aujourd'hui", copiedToday: "Copié à aujourd'hui", clearMeal: 'Vider ce repas', removeFromMeal: 'Retirer du repas',
  saveFavorite: 'Garder ce repas en favori', favoriteName: 'Nom du favori', favoriteSaved: 'Ajouté à tes favoris',
  water: 'Eau', liters: '{n} L sur 2', glass: 'Verre {n}',

  // Ajout
  searchAll: 'Chercher un plat, un aliment...', scan: 'Scanner un code-barres', tapToAdd: 'Touche + pour ajouter', addedCount: '{n} {n|ajouté|ajoutés}, {kcal} kcal',
  tab_frequent: 'Souvent', tab_dishes: 'Plats', tab_foods: 'Aliments', tab_favorites: 'Favoris', myDishes: 'Mes plats',
  addNamed: 'Ajouter {name}', recipePortion: 'recette, 1 portion', notListed: 'Pas dans la liste ?', deleteFromList: 'Supprimer de mes aliments',
  noFavorites: 'Tes repas favoris apparaîtront ici. Dans un repas, touche les trois points puis « Garder ce repas en favori ».', noDishes: 'Crée ici les plats que tu manges souvent chez toi.',
  quantity: 'Quantité', portionUnit: '{n|portion|portions}', portions: '{n} {raw|portion|portions}', estimated: 'Estimation',
  portion_small: 'Petite', portion_normal: 'Normale', portion_large: 'Grosse', portion_double: 'Double',
  createDish: 'Créer un plat', dishName: 'Nom du plat', dishFormHelp: 'Donne les apports de ta portion habituelle. Seules les calories sont obligatoires.', dishFormFromBase: 'Change le poids de ta portion : les apports se recalculent.',
  portionWeight: 'Poids de ta portion en g (facultatif)', saveAndAdd: 'Enregistrer et ajouter', setMyPortion: 'Régler ma portion', myPortion: 'ma portion', homeVersion: '{name} (maison)',
  createFood: 'Créer un aliment', foodName: "Nom de l'aliment", category: 'Catégorie', unit: 'Unité', valuesFor100: 'Valeurs pour 100 {unit}', saveFood: "Enregistrer l'aliment",
  cameraError: "Caméra indisponible. Autorise l'accès dans les réglages du téléphone, ou tape le code.", typeBarcode: 'Ou tape le code-barres', scanTitle: 'Scanner un code-barres', ok: 'OK', searching: 'Recherche du produit...',
  productUnknown: 'Produit inconnu : remplis ses valeurs', productOffline: 'Pas de connexion : remplis les valeurs à la main',


  // Raconter son repas
  tellMeal: 'Dis ce que tu as mangé', tellExample: '« Ce midi, lasagnes et un yaourt »', tellPlaceholder: 'Ce midi une grosse assiette de lasagnes et un yaourt. Hier soir, raclette.',
  tellHelp: "Écris comme tu parles, ou utilise le micro de ton clavier. Tu peux dire le repas, le jour et la quantité. Rien ne sort du téléphone.", tellHelpVoice: "Écris comme tu parles, ou touche le micro. Tu peux dire le repas, le jour et la quantité. L'app comprend le français.",
  dictate: 'Dicter', voiceError: 'La dictée ne marche pas sur ce téléphone. Utilise le micro du clavier.', addAll: 'Ajouter ({n})', phraseAdded: '{n} {n|ajouté|ajoutés}, {kcal} kcal', toCheck: 'à vérifier', ratherThis: 'Plutôt :',
  notUnderstood: 'Pas compris. Touche un mot pour me le montrer :', tellCheck: 'Touche une ligne pour changer la quantité ou le plat.',

  widgetLeft: 'kcal restantes', widgetOver: 'kcal au-dessus', addWidget: "Mettre le widget sur l'écran d'accueil", widgetHelp: "Appuie longtemps sur l'écran d'accueil, puis Widgets, puis Tracker.",

  teachTitle: 'C’est quoi, « {word} » ?', teachHelp: "Cherche le plat ou l'aliment le plus proche. L'app s'en souviendra la prochaine fois.", ignoreWord: 'Ignorer ce mot', wordLearned: '« {word} » : appris', wordIgnored: '« {word} » sera ignoré',
  learnedWords: 'Mots appris ({n})', learnedTitle: 'Mots appris', wordSkipped: 'ignoré', wordGone: 'plat supprimé',

  walker: 'Bonhomme qui marche',

  finishDay: 'Pour finir ta journée', finishDayText: 'Encore {protein} g de protéines et {kcal} kcal. Rien à cuisiner :',

  updateSearch: 'Chercher une mise à jour', updateGet: 'Télécharger la version {v}', updateHelp: "Ouvre ensuite le fichier téléchargé. Tes données restent en place.",
  update_searching: 'Recherche…', update_latest: 'Tu as la dernière version.', update_error: 'Recherche impossible. Vérifie ta connexion.',

  // Mode guidé
  guidedMode: 'Mode guidé', exerciseOf: 'Exercice {n} sur {total}', setOf: 'Série {n} sur {total}', exerciseDone: 'Exercice terminé', previousExercise: 'Exercice précédent', nextExercise: 'Exercice suivant',
  lessOf: 'Moins : {name}', moreOf: 'Plus : {name}', setFinished: 'Série faite', continueNext: 'Continuer', nextSet: '{name}, série {n}', upNext: 'Ensuite : {name}', goAgain: "C'est reparti",
  startHold: 'Lancer le chrono', stopHold: "J'arrête", getReady: 'Mets-toi en place', holdGoal: 'Objectif : {n} s', goalReached: 'Objectif atteint, continue si tu peux',
  allDone: 'Séance finie', allDoneTitle: 'Tout est fait, bravo', allDoneText: 'Enregistre ta séance pour voir ton bilan.', finishTitleShort: 'Enregistrer la séance',

  // Corps et coach
  yourBody: 'Ton corps', bodyHint: 'Touche un muscle, fais tourner avec le doigt.', turnBody: 'Corps en 3D, flèches gauche et droite pour tourner', muscles: 'Muscles',
  status_ready: 'Prêt', status_recovering: 'En récupération', status_tired: 'Fatigué', bodySummary: '{n} muscles prêts sur {total}. Estimation faite avec tes séries des 3 derniers jours.',
  muscleNever: 'Pas encore travaillé.', muscleLast: 'Travaillé il y a {n} {n|jour|jours}.', muscleToday: "Travaillé aujourd'hui.", muscleWeek: '{sets} séries sur 7 jours, vise environ {goal}.',
  muscle_chest: 'Pectoraux', muscle_shoulders: 'Épaules', muscle_biceps: 'Biceps', muscle_triceps: 'Triceps', muscle_forearms: 'Avant-bras', muscle_lats: 'Dos', muscle_traps: 'Trapèzes', muscle_lowerBack: 'Bas du dos', muscle_abs: 'Abdos', muscle_glutes: 'Fessiers', muscle_quads: 'Quadriceps', muscle_hamstrings: 'Ischios', muscle_calves: 'Mollets',
  composeWorkout: 'Composer une séance pour moi', composeTitle: 'Séance sur mesure', timeAvailable: 'Temps', gearAvailable: 'Matériel', gear_none: 'Rien', gear_dumbbells: 'Haltères et banc', gear_gym: 'Salle de sport', gearNoneHint: 'Une table ou une chaise solide peut servir.',
  another: 'Autre idée', planSummary: '{n} exercices, environ {minutes} min.', planMuscles: 'Au programme : {list}.', planTired: "Encore fatigué : {list}. Vas-y doucement, ou repose-toi aujourd'hui.", customWorkout: 'Séance sur mesure', coachNote: "Muscles les plus reposés et les moins travaillés d'abord. C'est une estimation : si tu as mal, repose-toi.",
  mainMuscles: 'Travaille surtout', helpingMuscles: 'Aide aussi', turnFigure: '{name} en 3D, flèches gauche et droite pour tourner', turnHint: 'Fais tourner', slowMotion: 'Ralenti',

  // Sport
  suggestedDetail: 'Ta prochaine séance, {n} {n|exercice|exercices}', startWorkout: 'Commencer cette séance', startEmpty: 'Séance libre', freeWorkout: 'Séance libre',
  thisWeek: 'Cette semaine', sessionCount: '{n} {n|séance|séances}', trained: 'séance faite',
  myRoutines: 'Mes routines', routineTemplates: 'Séances toutes prêtes', allMoves: 'Tous les exercices', allMovesDetail: '{n} gestes animés', moves: 'Exercices',
  addExercise: 'Ajouter un exercice', searchExercise: 'Chercher un exercice', addCustom: 'Ajouter « {name} »', allGroups: 'Tous',
  showMove: 'Voir le geste', showMoveOf: 'Voir le geste : {name}', exerciseOptions: 'Options de {name}', moveUp: 'Monter', moveDown: 'Descendre', removeExercise: "Retirer l'exercice",
  play: 'Lire', pause: 'Pause', howTo: 'Comment faire', avoidTitle: 'À éviter', addToSession: 'Ajouter à ma séance', exerciseAdded: 'Exercice ajouté à ta séance',
  safety: 'Douleur vive ou inhabituelle : arrête le mouvement.',
  kg: 'kg', reps: 'reps', min: 'min', s: 's', setField: 'Série {n}, {unit}', setDone: 'Série {n} faite', addSet: 'Ajouter une série', removeSet: 'Retirer',
  setsDone: '{done} {done|série faite|séries faites} sur {total}', finish: 'Terminer', abandon: 'Abandonner la séance', workoutAbandoned: 'Séance abandonnée',
  sessionEmpty: 'Remplis au moins une série', finishTitle: 'Terminer la séance ?', confirmUnchecked: '{n} {n|série n’est pas cochée et ne sera pas enregistrée|séries ne sont pas cochées et ne seront pas enregistrées}.', finishAnyway: 'Terminer quand même', keepGoing: 'Continuer la séance',
  rest: 'Repos', skipRest: 'Passer le repos', restOver: "C'est reparti pour la série suivante", restOverTitle: 'Repos terminé',
  lastTime: 'Dernière fois : {sets}', at: 'à', next_reps: '+1 répétition', next_weight: '+{n} kg, 8 reps', next_minutes: '+{n} min', next_seconds: '+{n} s', next_repeat: "Refaire la séance d'avant",
  sessionSaved: 'Séance enregistrée', minutesLabel: '{n|minute|minutes}', setsLabel: '{n|série|séries}', volumeLabel: 'kg soulevés', newRecord: 'Nouveau record', newRecords: 'Nouveaux records',
  keepRoutine: 'La garder comme routine', routineName: 'Nom de la routine', routineSaved: 'Routine enregistrée',

  // Évolution
  bodyWeight: 'Poids', addWeight: 'Poids du jour', noWeight: "Pèse-toi une à deux fois par semaine, le matin, pour voir ta tendance.", weightSaved: 'Poids enregistré', weightInvalid: 'Entre un poids en kg, par exemple 70,5',
  trendHelp: 'La ligne est ta moyenne sur 7 jours, les points sont tes pesées.', seeWeighIns: 'Voir mes pesées', weighIns: 'Mes pesées',
  week: 'Tes 7 derniers jours', avgCalories: 'Calories par jour', avgProtein: 'Protéines par jour', workouts: 'Séances', weightTrend: 'Poids par semaine',
  goalIs: 'objectif {value}', previousWeekCount: "{n} la semaine d'avant", perWeek: 'sur 4 semaines', needMoreWeight: 'il faut 3 pesées sur 7 jours',
  daysLogged: "Moyenne sur {n} {n|jour noté|jours notés}, sans aujourd'hui.", noDaysLogged: 'Note tes repas pour voir tes moyennes.',
  realGoal: 'Objectif ajusté à ton corps', adjustMissing: "L'app peut calculer ta vraie dépense. Il manque encore :", needMeals: '{n} {n|jour|jours} de repas notés', needWeighIns: '{n} {n|pesée|pesées}', needSpan: '{n} {n|jour|jours} entre la première et la dernière pesée',
  adjustProfile: 'Remplis ton profil pour activer ce calcul.', adjustUnreliable: 'Tes repas et ton poids ne collent pas : il manque sûrement des repas. Note tes journées en entier pour un calcul fiable.',
  realExpenditure: "Tu dépenses environ {kcal} kcal par jour, d'après tes repas et ton poids ({trend} kg par semaine).", adjustOk: 'Ton objectif actuel est bien réglé.', adjustApply: 'Passer de {from} à {to} kcal',
  calories14: 'Calories sur 14 jours', dashedGoal: 'En pointillés, ton objectif de {goal} kcal.', regularity: 'Régularité', activityLabel: '{n} {n|jour|jours} de sport en {weeks} semaines',
  progress: 'Progression', chooseExercise: 'Choisir un exercice', bestSet: 'Meilleure série de chaque séance.',
  recentSessions: 'Séances', noSessions: 'Ta première séance apparaîtra ici.', seeAll: 'Voir les {n} séances', repeatSession: 'Refaire cette séance', deleteSession: 'Supprimer la séance', sessionDeleted: 'Séance supprimée',
  minutesCount: '{n} min', setsCount: '{n} {n|série|séries}', volumeCount: '{n} kg soulevés',

  // Recettes et courses
  ideas: 'Idées de recettes', all: 'Toutes', searchRecipe: 'Nom ou ingrédient', ingredients: 'Ingrédients', preparation: 'Préparation',
  perServing: 'Apports estimés pour la recette entière.', perServings: 'Apports estimés par portion. La recette en fait {n}.',
  eatNow: 'Je la mange', eatNamed: 'Manger {name}', addedToMeal: '{name} ajouté au {meal}', planShopping: 'Aux courses', planNamed: 'Ajouter {name} aux courses', addedToShopping: '{name} : ajouté aux courses',
  shopping: 'Courses', shoppingList: 'Courses', noShopping: "Ta liste est vide. Dans une recette, touche « Aux courses » : ses ingrédients s'ajoutent ici.", seeRecipes: 'Voir les recettes',
  toBuy: '{n} à acheter', allBought: 'Tout est acheté', planned: 'Repas prévus', emptyShopping: 'Ces repas sont des estimations : aucun ingrédient à acheter.', clearShopping: 'Vider la liste', shoppingCleared: 'Liste vidée',
  less: 'Un de moins : {name}', more: 'Un de plus : {name}',

  // Profil
  goals: 'Objectifs par jour', goalsSaved: 'Objectifs enregistrés', recompute: 'Calculer depuis mon profil', profileSummary: 'Calculé pour {height} cm et {weight} kg.',
  backup: 'Sauvegarde', backupHelp: "Tes données restent sur cet appareil. Exporte-les de temps en temps.", backupHelpNative: "Tes données restent sur ce téléphone. Une copie se fait toute seule dans Documents/Tracker, et y reste si tu désinstalles l'app.",
  lastAutoBackup: 'Dernière copie automatique : {date}.', export: 'Exporter mes données', import: 'Importer une sauvegarde', exportDone: 'Sauvegarde créée', exportError: "L'export a échoué. Réessaie.",
  confirmImport: 'La sauvegarde contient {meals} repas et {sessions} {sessions|séance|séances}. Elle remplacera tes données actuelles.', replaceData: 'Remplacer mes données', importDone: 'Données importées', importError: "Ce fichier n'est pas une sauvegarde de Tracker",
  appearance: 'Thème', themeAuto: 'Auto', themeLight: 'Clair', themeDark: 'Sombre', language: 'Langue',
  sourcesText: 'Valeurs nutritionnelles : table Ciqual 2025 (Anses), complétée par des estimations. Produits scannés : Open Food Facts.', version: 'Version {v}, du {date}',

  // Premier lancement
  welcomeTitle: 'Mange, bouge, note', welcomeText: 'Quelques infos pour calculer ton objectif du jour. Elles restent sur ton téléphone.', profileTitle: 'Mon profil', sex: 'Sexe', male: 'Homme', female: 'Femme',
  age: 'Âge', weight: 'Poids (kg)', height: 'Taille (cm)', activity: 'Sport par semaine', goal: 'Objectif',
  activity_1: 'Aucun', activity_2: '1 à 3 fois', activity_3: '3 à 5 fois', activity_4: '6 à 7 fois',
  goal_lose: 'Perdre', goal_maintain: 'Maintenir', goal_gain: 'Prendre', kcalPerDay: 'kcal par jour', goalDetail: '{p} g de protéines, {c} g de glucides, {f} g de lipides.',
  underweight: "Ton poids est déjà bas pour ta taille : l'app garde un objectif de maintien, sans déficit. Un médecin peut te conseiller.",
  begin: 'Commencer', haveBackup: "J'ai déjà une sauvegarde",
}

const en = {
  loadError: 'Could not read your data. Close the app and open it again.', saveError: 'Saving failed. Free up some space on the phone.',
  save: 'Save', cancel: 'Cancel', undo: 'Undo', close: 'Close', back: 'Back', done: 'Done', add: 'Add',
  deleted: '{name}: deleted', deleteNamed: 'Delete {name}', noResult: 'No result.', inProgress: 'workout in progress',
  calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', proteinShort: '{n} g protein',
  navMeals: 'Meals', navSport: 'Workout', navRecipes: 'Recipes', navEvolution: 'Progress', navProfile: 'Profile',

  today: 'Today', yesterday: 'Yesterday', previousWeek: 'Previous week', nextWeek: 'Next week',
  ofGoal: 'of {goal} kcal', left: '{n} left', over: '{n} over',
  barbell: '{total} kcal of {goal}. {detail}', empty: 'Nothing yet.',
  meal_breakfast: 'Breakfast', meal_lunch: 'Lunch', meal_snack: 'Snack', meal_dinner: 'Dinner',
  addTo: 'Add to {meal}', mealOptions: '{meal} options', sameAsBefore: 'Same as the day before ({kcal} kcal)', mealCopied: 'Copied from the day before',
  repeatToday: 'Copy to today', copiedToday: 'Copied to today', clearMeal: 'Clear this meal', removeFromMeal: 'Remove from meal',
  saveFavorite: 'Keep this meal as a favourite', favoriteName: 'Favourite name', favoriteSaved: 'Added to your favourites',
  water: 'Water', liters: '{n} L of 2', glass: 'Glass {n}',

  searchAll: 'Search a dish or a food...', scan: 'Scan a barcode', tapToAdd: 'Tap + to add', addedCount: '{n} added, {kcal} kcal',
  tab_frequent: 'Frequent', tab_dishes: 'Dishes', tab_foods: 'Foods', tab_favorites: 'Favourites', myDishes: 'My dishes',
  addNamed: 'Add {name}', recipePortion: 'recipe, 1 serving', notListed: 'Not in the list?', deleteFromList: 'Delete from my foods',
  noFavorites: 'Your favourite meals will show up here. In a meal, tap the three dots, then "Keep this meal as a favourite".', noDishes: 'Create the dishes you often eat at home here.',
  quantity: 'Quantity', portionUnit: '{n|portion|portions}', portions: '{n} {raw|portion|portions}', estimated: 'Estimate',
  portion_small: 'Small', portion_normal: 'Normal', portion_large: 'Large', portion_double: 'Double',
  createDish: 'Create a dish', dishName: 'Dish name', dishFormHelp: 'Enter the values for your usual portion. Only calories are required.', dishFormFromBase: 'Change the weight of your portion: the values update.',
  portionWeight: 'Weight of your portion in g (optional)', saveAndAdd: 'Save and add', setMyPortion: 'Set my portion', myPortion: 'my portion', homeVersion: '{name} (home)',
  createFood: 'Create a food', foodName: 'Food name', category: 'Category', unit: 'Unit', valuesFor100: 'Values per 100 {unit}', saveFood: 'Save food',
  cameraError: 'Camera unavailable. Allow access in the phone settings, or type the code.', typeBarcode: 'Or type the barcode', scanTitle: 'Scan a barcode', ok: 'OK', searching: 'Looking up the product...',
  productUnknown: 'Unknown product: fill in its values', productOffline: 'No connection: fill in the values by hand',

  tellMeal: 'Say what you ate', tellExample: 'In French: « Ce midi, lasagnes et un yaourt »', tellPlaceholder: 'Ce midi une grosse assiette de lasagnes et un yaourt. Hier soir, raclette.',
  tellHelp: 'Write in French the way you speak, or use your keyboard microphone. You can name the meal, the day and the amount. Nothing leaves the phone.', tellHelpVoice: 'Write in French the way you speak, or tap the microphone. You can name the meal, the day and the amount.',
  dictate: 'Dictate', voiceError: 'Dictation does not work on this phone. Use the keyboard microphone.', addAll: 'Add ({n})', phraseAdded: '{n} added, {kcal} kcal', toCheck: 'please check', ratherThis: 'Or rather:',
  notUnderstood: 'Not understood. Tap a word to teach it:', tellCheck: 'Tap a line to change the amount or the dish.',
  widgetLeft: 'kcal left', widgetOver: 'kcal over', addWidget: 'Add the widget to the home screen', widgetHelp: 'Long-press the home screen, then Widgets, then Tracker.',

  teachTitle: 'What is “{word}”?', teachHelp: 'Search for the closest dish or food. The app will remember it next time.', ignoreWord: 'Ignore this word', wordLearned: '“{word}”: learned', wordIgnored: '“{word}” will be ignored',
  learnedWords: 'Learned words ({n})', learnedTitle: 'Learned words', wordSkipped: 'ignored', wordGone: 'dish deleted',

  finishDay: 'To finish your day', finishDayText: '{protein} g of protein and {kcal} kcal to go. No cooking needed:',
  updateSearch: 'Check for updates', updateGet: 'Download version {v}', updateHelp: 'Then open the downloaded file. Your data stays in place.',
  update_searching: 'Searching…', update_latest: 'You have the latest version.', update_error: 'Could not check. Check your connection.',
  walker: 'Walking figure', guidedMode: 'Guided mode', exerciseOf: 'Exercise {n} of {total}', setOf: 'Set {n} of {total}', exerciseDone: 'Exercise done', previousExercise: 'Previous exercise', nextExercise: 'Next exercise',
  lessOf: 'Less: {name}', moreOf: 'More: {name}', setFinished: 'Set done', continueNext: 'Continue', nextSet: '{name}, set {n}', upNext: 'Next: {name}', goAgain: "Let's go",
  startHold: 'Start the timer', stopHold: 'Stop', getReady: 'Get into position', holdGoal: 'Goal: {n} s', goalReached: 'Goal reached, keep going if you can',
  allDone: 'Workout done', allDoneTitle: 'All done, well played', allDoneText: 'Save your workout to see the summary.', finishTitleShort: 'Save the workout',

  yourBody: 'Your body', bodyHint: 'Tap a muscle, drag to turn around.', turnBody: '3D body, left and right arrows to turn', muscles: 'Muscles',
  status_ready: 'Ready', status_recovering: 'Recovering', status_tired: 'Tired', bodySummary: '{n} muscles ready out of {total}. Estimated from your sets of the last 3 days.',
  muscleNever: 'Not trained yet.', muscleLast: 'Trained {n} {n|day|days} ago.', muscleToday: 'Trained today.', muscleWeek: '{sets} sets over 7 days, aim for about {goal}.',
  muscle_chest: 'Chest', muscle_shoulders: 'Shoulders', muscle_biceps: 'Biceps', muscle_triceps: 'Triceps', muscle_forearms: 'Forearms', muscle_lats: 'Back', muscle_traps: 'Traps', muscle_lowerBack: 'Lower back', muscle_abs: 'Abs', muscle_glutes: 'Glutes', muscle_quads: 'Quads', muscle_hamstrings: 'Hamstrings', muscle_calves: 'Calves',
  composeWorkout: 'Build a workout for me', composeTitle: 'Custom workout', timeAvailable: 'Time', gearAvailable: 'Equipment', gear_none: 'None', gear_dumbbells: 'Dumbbells, bench', gear_gym: 'Gym', gearNoneHint: 'A sturdy table or chair can help.',
  another: 'Another idea', planSummary: '{n} exercises, about {minutes} min.', planMuscles: 'Today: {list}.', planTired: 'Still tired: {list}. Take it easy, or rest today.', customWorkout: 'Custom workout', coachNote: 'The most rested and least trained muscles come first. This is an estimate: if it hurts, rest.',
  mainMuscles: 'Mainly works', helpingMuscles: 'Also helps', turnFigure: '{name} in 3D, left and right arrows to turn', turnHint: 'Drag to turn', slowMotion: 'Slow motion',

  suggestedDetail: 'Your next workout, {n} {n|exercise|exercises}', startWorkout: 'Start this workout', startEmpty: 'Free workout', freeWorkout: 'Free workout',
  thisWeek: 'This week', sessionCount: '{n} {n|workout|workouts}', trained: 'workout done',
  myRoutines: 'My routines', routineTemplates: 'Ready-made workouts', allMoves: 'All exercises', allMovesDetail: '{n} animated moves', moves: 'Exercises',
  addExercise: 'Add an exercise', searchExercise: 'Search an exercise', addCustom: 'Add "{name}"', allGroups: 'All',
  showMove: 'Show the move', showMoveOf: 'Show the move: {name}', exerciseOptions: '{name} options', moveUp: 'Move up', moveDown: 'Move down', removeExercise: 'Remove exercise',
  play: 'Play', pause: 'Pause', howTo: 'How to', avoidTitle: 'Avoid', addToSession: 'Add to my workout', exerciseAdded: 'Exercise added to your workout',
  safety: 'Sharp or unusual pain: stop the exercise.',
  kg: 'kg', reps: 'reps', min: 'min', s: 's', setField: 'Set {n}, {unit}', setDone: 'Set {n} done', addSet: 'Add a set', removeSet: 'Remove',
  setsDone: '{done} of {total} sets', finish: 'Finish', abandon: 'Discard workout', workoutAbandoned: 'Workout discarded',
  sessionEmpty: 'Fill in at least one set', finishTitle: 'Finish the workout?', confirmUnchecked: '{n} {n|set is not ticked and will not be saved|sets are not ticked and will not be saved}.', finishAnyway: 'Finish anyway', keepGoing: 'Keep going',
  rest: 'Rest', skipRest: 'Skip rest', restOver: 'Time for the next set', restOverTitle: 'Rest over',
  lastTime: 'Last time: {sets}', at: 'at', next_reps: '+1 rep', next_weight: '+{n} kg, 8 reps', next_minutes: '+{n} min', next_seconds: '+{n} s', next_repeat: 'Repeat the workout before',
  sessionSaved: 'Workout saved', minutesLabel: '{n|minute|minutes}', setsLabel: '{n|set|sets}', volumeLabel: 'kg lifted', newRecord: 'New record', newRecords: 'New records',
  keepRoutine: 'Keep it as a routine', routineName: 'Routine name', routineSaved: 'Routine saved',

  bodyWeight: 'Weight', addWeight: "Today's weight", noWeight: 'Weigh in once or twice a week, in the morning, to see your trend.', weightSaved: 'Weight saved', weightInvalid: 'Enter a weight in kg, for example 70.5',
  trendHelp: 'The line is your 7-day average, the dots are your weigh-ins.', seeWeighIns: 'See my weigh-ins', weighIns: 'My weigh-ins',
  week: 'Your last 7 days', avgCalories: 'Calories per day', avgProtein: 'Protein per day', workouts: 'Workouts', weightTrend: 'Weight per week',
  goalIs: 'goal {value}', previousWeekCount: '{n} the week before', perWeek: 'over 4 weeks', needMoreWeight: 'needs 3 weigh-ins over 7 days',
  daysLogged: 'Average over {n} logged {n|day|days}, today excluded.', noDaysLogged: 'Log your meals to see your averages.',
  realGoal: 'Goal adjusted to your body', adjustMissing: 'The app can work out what you really burn. Still missing:', needMeals: '{n} {n|day|days} of logged meals', needWeighIns: '{n} {n|weigh-in|weigh-ins}', needSpan: '{n} {n|day|days} between first and last weigh-in',
  adjustProfile: 'Fill in your profile to enable this.', adjustUnreliable: 'Your meals and weight do not match: some meals are probably missing. Log full days for a reliable result.',
  realExpenditure: 'You burn about {kcal} kcal a day, based on your meals and weight ({trend} kg per week).', adjustOk: 'Your current goal is well set.', adjustApply: 'Change from {from} to {to} kcal',
  calories14: 'Calories over 14 days', dashedGoal: 'The dashed line is your goal of {goal} kcal.', regularity: 'Consistency', activityLabel: '{n} training {n|day|days} in {weeks} weeks',
  progress: 'Strength', chooseExercise: 'Choose an exercise', bestSet: 'Best set of each workout.',
  recentSessions: 'Workouts', noSessions: 'Your first workout will show up here.', seeAll: 'See all {n} workouts', repeatSession: 'Repeat this workout', deleteSession: 'Delete workout', sessionDeleted: 'Workout deleted',
  minutesCount: '{n} min', setsCount: '{n} {n|set|sets}', volumeCount: '{n} kg lifted',

  ideas: 'Recipe ideas', all: 'All', searchRecipe: 'Name or ingredient', ingredients: 'Ingredients', preparation: 'Steps',
  perServing: 'Estimated values for the whole recipe.', perServings: 'Estimated values per serving. The recipe makes {n}.',
  eatNow: 'I am eating it', eatNamed: 'Eat {name}', addedToMeal: '{name} added to {meal}', planShopping: 'To shopping', planNamed: 'Add {name} to shopping', addedToShopping: '{name}: added to shopping',
  shopping: 'Shopping', shoppingList: 'Shopping', noShopping: 'Your list is empty. In a recipe, tap "To shopping": its ingredients will be added here.', seeRecipes: 'See recipes',
  toBuy: '{n} to buy', allBought: 'All bought', planned: 'Planned meals', emptyShopping: 'These meals are estimates: nothing to buy.', clearShopping: 'Clear list', shoppingCleared: 'List cleared',
  less: 'One less: {name}', more: 'One more: {name}',

  goals: 'Daily goals', goalsSaved: 'Goals saved', recompute: 'Compute from my profile', profileSummary: 'Computed for {height} cm and {weight} kg.',
  backup: 'Backup', backupHelp: 'Your data stays on this device. Export it now and then.', backupHelpNative: 'Your data stays on this phone. A copy is saved automatically in Documents/Tracker, and stays there if you uninstall the app.',
  lastAutoBackup: 'Last automatic copy: {date}.', export: 'Export my data', import: 'Import a backup', exportDone: 'Backup created', exportError: 'Export failed. Try again.',
  confirmImport: 'The backup contains {meals} meals and {sessions} {sessions|workout|workouts}. It will replace your current data.', replaceData: 'Replace my data', importDone: 'Data imported', importError: 'This file is not a Tracker backup',
  appearance: 'Theme', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark', language: 'Language',
  sourcesText: 'Nutrition values: Ciqual 2025 table (Anses), completed with estimates. Scanned products: Open Food Facts.', version: 'Version {v}, {date}',

  welcomeTitle: 'Eat, move, log', welcomeText: 'A few details to work out your daily goal. They stay on your phone.', profileTitle: 'My profile', sex: 'Sex', male: 'Male', female: 'Female',
  age: 'Age', weight: 'Weight (kg)', height: 'Height (cm)', activity: 'Exercise per week', goal: 'Goal',
  activity_1: 'None', activity_2: '1 to 3 times', activity_3: '3 to 5 times', activity_4: '6 to 7 times',
  goal_lose: 'Lose', goal_maintain: 'Maintain', goal_gain: 'Gain', kcalPerDay: 'kcal per day', goalDetail: '{p} g protein, {c} g carbs, {f} g fat.',
  underweight: 'Your weight is already low for your height: the app keeps a maintenance goal, with no deficit. A doctor can advise you.',
  begin: 'Get started', haveBackup: 'I already have a backup',
}

// Libellés des catégories : la clé est la valeur française enregistrée dans les données.
const enLabels = {
  Viandes: 'Meat', 'Poissons & Mer': 'Fish & seafood', 'Œufs & Végétal': 'Eggs & plant-based', Féculents: 'Starches', Légumes: 'Vegetables',
  Fruits: 'Fruit', Laitiers: 'Dairy', Oléagineux: 'Nuts & seeds', Boissons: 'Drinks', 'Matières grasses': 'Fats', Compléments: 'Supplements',
  Condiments: 'Condiments', Autres: 'Other',
  'Plats complets': 'Main dishes', 'Viandes et poissons': 'Meat & fish', Accompagnements: 'Sides', 'Entrées et fromages': 'Starters & cheese',
  'Sur le pouce': 'Fast food', 'Petit-déj et desserts': 'Breakfast & desserts',
  Pectoraux: 'Chest', Dos: 'Back', Jambes: 'Legs', Épaules: 'Shoulders', Bras: 'Arms', Abdos: 'Abs', Cardio: 'Cardio', Mixte: 'Full body', Mollets: 'Calves',
  Quadriceps: 'Quadriceps', Ischio: 'Hamstrings', Fessiers: 'Glutes', Biceps: 'Biceps', Triceps: 'Triceps', 'Full body': 'Full body',
  'Smoothies & Shakes': 'Smoothies & shakes', Plats: 'Mains', Snacks: 'Snacks', Desserts: 'Desserts',
}

export const translations = { fr, en }

export const translate = (lang, key, params) => {
  const text = translations[lang]?.[key] ?? fr[key] ?? key
  if (!params) return text
  // {n} insère une valeur ; {n|jour|jours} choisit le mot selon le nombre.
  const isMany = (value) => (lang === 'en' ? Number(value) !== 1 : Math.abs(Number(value)) >= 2)
  return text
    .replace(/\{(\w+)\|([^|}]*)\|([^|}]*)\}/g, (_, name, one, many) => (isMany(params[name]) ? many : one))
    .replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match)
}

export const labelOf = (lang, value) => (lang === 'en' ? (enLabels[value] ?? value) : value)
