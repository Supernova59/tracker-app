const fr = {
  // Général
  loading: 'Chargement...',
  loadError: "Impossible de lire les données de l'app. Ferme-la puis rouvre-la.",
  saveError: "Échec de l'enregistrement",
  save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer', delete: 'Supprimer', add: 'Ajouter', search: 'Rechercher...',
  calories: 'Calories', protein: 'Protéines', carbs: 'Glucides', fat: 'Lipides',
  proteinShort: 'P', carbsShort: 'G', fatShort: 'L',
  navMeals: 'Repas', navSport: 'Sport', navRecipes: 'Recettes', navEvolution: 'Évolution', navProfile: 'Profil',

  // Repas
  today: "Aujourd'hui", yesterday: 'Hier', previousDay: 'Jour précédent', nextDay: 'Jour suivant',
  remaining: 'restantes', over: 'en trop',
  hydration: 'Hydratation', glasses: '{n} / 8 verres ({l} L)', addGlass: 'Ajouter un verre', removeGlass: 'Retirer un verre',
  addMeal: 'Ajouter un repas',
  modeDish: 'Plat déjà prêt', modeFood: 'Je pèse / je cuisine',
  dishHelp: "Touche ce qu'il y a dans ton assiette, puis ajuste la taille.",
  freeEstimate: 'Pas dans la liste ? Estimation libre', freeName: 'Nom du plat', freeKcal: 'kcal',
  frequent: 'Souvent', noResult: 'Aucun résultat.',
  portion_small: 'Petite', portion_normal: 'Normale', portion_large: 'Grosse', portion_double: 'Double',
  myFavorites: 'Mes plats favoris',
  scan: 'Scanner', createFood: 'Créer un aliment', quantity: 'Quantité',
  mealName: 'Nom du repas (facultatif)',
  meal_breakfast: 'Petit-déjeuner', meal_lunch: 'Déjeuner', meal_snack: 'Goûter', meal_dinner: 'Dîner',
  saveMeal: 'Valider le repas', saveFavorite: 'Garder en favori', total: 'Total',
  mealSaved: 'Repas ajouté', favoriteSaved: 'Ajouté à tes favoris', favoriteNeedsName: 'Donne un nom au repas pour le garder en favori',
  mealsOf: 'Repas : {day}', noMeals: 'Aucun repas pour ce jour.', repeatToday: "Refaire aujourd'hui",
  estimated: 'Estimation',
  confirmDelete: 'Supprimer « {name} » ?',
  foodName: 'Nom (ex : pâte à pizza)', category: 'Catégorie', unit: 'Unité', valuesFor100: 'Valeurs pour 100 {unit}', saveFood: "Enregistrer l'aliment",
  scanTitle: 'Scanner un code-barres', cameraError: "Caméra indisponible. Autorise l'accès, ou tape le code ci-dessous.",
  typeBarcode: 'Ou tape le code-barres', ok: 'OK', searching: 'Recherche du produit...',
  productUnknown: 'Produit inconnu : remplis ses valeurs', productOffline: 'Pas de connexion : remplis les valeurs à la main',

  myDishes: 'Mes plats', myPortion: 'ma portion', createDish: 'Créer mon plat', saveDish: 'Enregistrer le plat', dishSaved: 'Ta portion est enregistrée', noDishes: 'Crée un plat que tu manges souvent chez toi.', setMyPortion: 'Régler ma portion', homeVersion: '{name} (maison)', portionWeight: 'Poids de ta portion en g (facultatif)', dishFormHelp: 'Donne les apports de ta portion habituelle. Seules les calories sont obligatoires.', dishFormFromBase: 'Change le poids de ta portion : les apports se recalculent.',

  // Sport
  savedRoutines: 'Mes routines', noRoutines: 'Aucune routine enregistrée.', routineTemplates: 'Modèles',
  muscleGroup: 'Groupe musculaire', currentSession: 'Séance en cours', saveRoutine: 'Garder en routine',
  routineName: 'Nom de la routine', noExercises: 'Ajoute un exercice ou charge une routine.',
  exerciseName: "Nom de l'exercice", addSet: '+ Série', removeSet: 'Retirer la série', newExercise: '+ Exercice', finishSession: 'Terminer la séance',
  routineSaved: 'Routine enregistrée', sessionSaved: 'Séance enregistrée', sessionEmpty: 'Remplis au moins une série avec un nom d’exercice',
  kg: 'kg', reps: 'reps', min: 'min',
  showMove: 'Voir le geste', allMoves: 'Tous les exercices et leurs gestes', moves: 'Exercices', play: 'Lire', pause: 'Pause',
  howTo: 'Comment faire', avoidTitle: 'À éviter', muscle: 'Muscle principal : {name}', addToSession: 'Ajouter à ma séance', exerciseAdded: 'Exercice ajouté à ta séance',
  safety: 'Douleur vive ou inhabituelle : arrête le mouvement.',
  rest: 'Repos', skip: 'Passer', restOver: 'Repos terminé, série suivante !', setDone: 'Série faite',
  confirmUnchecked: '{n} série(s) non cochée(s) ne seront pas enregistrées. Terminer quand même ?',
  lastTime: 'Dernière fois : {sets}', next_reps: 'Viser +1 répétition', next_weight: 'Viser +{n} kg, 8 répétitions', next_minutes: 'Viser +1 minute', next_repeat: 'Refaire la séance d’avant',

  // Évolution
  week: 'Bilan des 7 derniers jours', avgCalories: 'Calories par jour', avgProtein: 'Protéines par jour', workouts: 'Séances', weightTrend: 'Poids',
  goalIs: 'objectif {value}', previousWeek: '{n} la semaine d’avant', perWeek: 'par semaine', needMoreWeight: 'pèse-toi 3 fois sur 7 jours', daysLogged: 'Moyennes sur {n} jour(s) noté(s), sans aujourd’hui.',
  realGoal: 'Objectif ajusté à ton corps', adjustMissing: 'Pour le calculer, il manque :', needMeals: '{n} jour(s) de repas notés', needWeighIns: '{n} pesée(s)', needSpan: '{n} jour(s) entre la première et la dernière pesée',
  adjustProfile: 'Remplis ton profil pour activer ce calcul.', adjustUnreliable: 'Tes repas et ton poids ne collent pas : il manque sûrement des repas. Note tes journées en entier pour un calcul fiable.',
  realExpenditure: 'Tu dépenses environ {kcal} kcal par jour, d’après tes repas et ton poids ({trend} kg par semaine).', adjustOk: 'Ton objectif actuel est bien réglé.', adjustApply: 'Passer de {from} à {to} kcal',
  bodyWeight: 'Poids (kg)', addWeight: 'Poids du jour', noWeight: 'Ajoute ton poids pour lancer la courbe.', weightSaved: 'Poids enregistré',
  progress: 'Progression', chooseExercise: 'Choisir un exercice...', progressHelp: 'Choisis un exercice pour voir ta meilleure série par séance.',
  recentSessions: 'Dernières séances', noSessions: 'Aucune séance pour le moment.', exerciseCount: '{n} exercice(s)', best: 'Meilleure série',

  // Recettes et courses
  ideas: 'Idées de recettes', all: 'Toutes', allGroups: 'Tous', noFavorites: 'Compose un repas puis touche « Garder en favori ».',
  shoppingList: 'Liste de courses', ingredients: 'Ingrédients', preparation: 'Préparation',
  perServing: 'Par portion, estimation (la recette en fait {n})', addToDay: 'Ajouter à ma journée',
  planned: 'Prévus cette semaine', noShopping: "Tes plats favoris apparaîtront ici. Il faut qu'ils contiennent des aliments pesés.",
  atStore: 'Au supermarché', emptyShopping: 'Ces plats sont des estimations : aucun ingrédient à acheter.', back: 'Retour',
  less: 'Moins', more: 'Plus',

  // Profil
  language: 'Langue', appearance: 'Apparence', darkMode: 'Mode sombre', enabled: 'Activé', disabled: 'Désactivé',
  goals: 'Objectifs par jour', goalsSaved: 'Objectifs enregistrés', recompute: 'Recalculer depuis mon profil',
  backup: 'Sauvegarde', backupHelp: "Tes données restent sur ce téléphone. Exporte-les de temps en temps : désinstaller l'app les efface.",
  export: 'Exporter mes données', import: 'Importer une sauvegarde',
  exportDone: 'Sauvegarde créée', exportError: "L'export a échoué",
  confirmImport: 'Remplacer les données actuelles par celles de la sauvegarde ?', importDone: 'Données importées', importError: 'Fichier de sauvegarde invalide',

  sources: 'Sources', sourcesText: 'Valeurs nutritionnelles : table Ciqual 2025 (Anses), complétée par des estimations. Produits scannés : Open Food Facts.',

  // Premier lancement
  profileTitle: 'Ton profil', profileHelp: 'Pour calculer tes objectifs du jour', male: 'Homme', female: 'Femme',
  age: 'Âge', weight: 'Poids (kg)', height: 'Taille (cm)', activity: 'Activité', goal: 'Objectif',
  activity_1: 'Sédentaire (pas de sport)', activity_2: 'Léger (1 à 3 fois par semaine)', activity_3: 'Modéré (3 à 5 fois par semaine)', activity_4: 'Actif (6 à 7 fois par semaine)',
  goal_lose: 'Perte de poids (jusqu’à -500 kcal)', goal_maintain: 'Maintien', goal_gain: 'Prise de masse (+300 kcal)',
  underweight: 'Ton poids est déjà bas pour ta taille : l’app garde un objectif de maintien, sans déficit. Un médecin peut te conseiller.',
  computeGoals: 'Calculer mes objectifs', haveBackup: "J'ai déjà une sauvegarde",
}

const en = {
  loading: 'Loading...',
  loadError: 'Could not read the app data. Close the app and open it again.',
  saveError: 'Could not save',
  save: 'Save', cancel: 'Cancel', close: 'Close', delete: 'Delete', add: 'Add', search: 'Search...',
  calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat',
  proteinShort: 'P', carbsShort: 'C', fatShort: 'F',
  navMeals: 'Meals', navSport: 'Workout', navRecipes: 'Recipes', navEvolution: 'Progress', navProfile: 'Profile',

  today: 'Today', yesterday: 'Yesterday', previousDay: 'Previous day', nextDay: 'Next day',
  remaining: 'left', over: 'over',
  hydration: 'Water', glasses: '{n} / 8 glasses ({l} L)', addGlass: 'Add a glass', removeGlass: 'Remove a glass',
  addMeal: 'Add a meal',
  modeDish: 'Ready-made dish', modeFood: 'I weigh / I cook',
  dishHelp: 'Tap what is on your plate, then adjust the size.',
  freeEstimate: 'Not in the list? Free estimate', freeName: 'Dish name', freeKcal: 'kcal',
  frequent: 'Frequent', noResult: 'No result.',
  portion_small: 'Small', portion_normal: 'Normal', portion_large: 'Large', portion_double: 'Double',
  myFavorites: 'My favourite meals',
  scan: 'Scan', createFood: 'Create a food', quantity: 'Quantity',
  mealName: 'Meal name (optional)',
  meal_breakfast: 'Breakfast', meal_lunch: 'Lunch', meal_snack: 'Snack', meal_dinner: 'Dinner',
  saveMeal: 'Save meal', saveFavorite: 'Keep as favourite', total: 'Total',
  mealSaved: 'Meal added', favoriteSaved: 'Added to your favourites', favoriteNeedsName: 'Name the meal to keep it as a favourite',
  mealsOf: 'Meals: {day}', noMeals: 'No meal for this day.', repeatToday: 'Repeat today',
  estimated: 'Estimate',
  confirmDelete: 'Delete "{name}"?',
  foodName: 'Name (e.g. pizza dough)', category: 'Category', unit: 'Unit', valuesFor100: 'Values per 100 {unit}', saveFood: 'Save food',
  scanTitle: 'Scan a barcode', cameraError: 'Camera unavailable. Allow access, or type the code below.',
  typeBarcode: 'Or type the barcode', ok: 'OK', searching: 'Looking up the product...',
  productUnknown: 'Unknown product: fill in its values', productOffline: 'No connection: fill in the values by hand',
  myDishes: 'My dishes', myPortion: 'my portion', createDish: 'Create my dish', saveDish: 'Save dish', dishSaved: 'Your portion is saved', noDishes: 'Create a dish you often eat at home.', setMyPortion: 'Set my portion', homeVersion: '{name} (home)', portionWeight: 'Weight of your portion in g (optional)', dishFormHelp: 'Enter the values for your usual portion. Only calories are required.', dishFormFromBase: 'Change the weight of your portion: the values update.',

  savedRoutines: 'My routines', noRoutines: 'No saved routine.', routineTemplates: 'Templates',
  muscleGroup: 'Muscle group', currentSession: 'Current workout', saveRoutine: 'Keep as routine',
  routineName: 'Routine name', noExercises: 'Add an exercise or load a routine.',
  exerciseName: 'Exercise name', addSet: '+ Set', removeSet: 'Remove set', newExercise: '+ Exercise', finishSession: 'Finish workout',
  routineSaved: 'Routine saved', sessionSaved: 'Workout saved', sessionEmpty: 'Fill in at least one set with an exercise name',
  kg: 'kg', reps: 'reps', min: 'min',
  showMove: 'Show the move', allMoves: 'All exercises and how to do them', moves: 'Exercises', play: 'Play', pause: 'Pause',
  howTo: 'How to', avoidTitle: 'Avoid', muscle: 'Main muscle: {name}', addToSession: 'Add to my workout', exerciseAdded: 'Exercise added to your workout',
  safety: 'Sharp or unusual pain: stop the exercise.',
  rest: 'Rest', skip: 'Skip', restOver: 'Rest over, next set!', setDone: 'Set done',
  confirmUnchecked: '{n} unticked set(s) will not be saved. Finish anyway?',
  lastTime: 'Last time: {sets}', next_reps: 'Aim for +1 rep', next_weight: 'Aim for +{n} kg, 8 reps', next_minutes: 'Aim for +1 minute', next_repeat: 'Repeat the previous workout',

  week: 'Last 7 days', avgCalories: 'Calories per day', avgProtein: 'Protein per day', workouts: 'Workouts', weightTrend: 'Weight',
  goalIs: 'goal {value}', previousWeek: '{n} the week before', perWeek: 'per week', needMoreWeight: 'weigh in 3 times over 7 days', daysLogged: 'Averages over {n} logged day(s), today excluded.',
  realGoal: 'Goal adjusted to your body', adjustMissing: 'To compute it, still missing:', needMeals: '{n} day(s) of logged meals', needWeighIns: '{n} weigh-in(s)', needSpan: '{n} day(s) between first and last weigh-in',
  adjustProfile: 'Fill in your profile to enable this.', adjustUnreliable: 'Your meals and weight do not match: some meals are probably missing. Log full days for a reliable result.',
  realExpenditure: 'You burn about {kcal} kcal a day, based on your meals and weight ({trend} kg per week).', adjustOk: 'Your current goal is well set.', adjustApply: 'Change from {from} to {to} kcal',
  bodyWeight: 'Weight (kg)', addWeight: "Today's weight", noWeight: 'Add your weight to start the chart.', weightSaved: 'Weight saved',
  progress: 'Progress', chooseExercise: 'Choose an exercise...', progressHelp: 'Choose an exercise to see your best set per workout.',
  recentSessions: 'Latest workouts', noSessions: 'No workout yet.', exerciseCount: '{n} exercise(s)', best: 'Best set',

  ideas: 'Recipe ideas', all: 'All', allGroups: 'All', noFavorites: 'Build a meal, then tap "Keep as favourite".',
  shoppingList: 'Shopping list', ingredients: 'Ingredients', preparation: 'Steps',
  perServing: 'Per serving, estimate (recipe makes {n})', addToDay: 'Add to my day',
  planned: 'Planned this week', noShopping: 'Your favourite meals will show up here. They need to contain weighed foods.',
  atStore: 'At the store', emptyShopping: 'These meals are estimates: nothing to buy.', back: 'Back',
  less: 'Less', more: 'More',

  language: 'Language', appearance: 'Appearance', darkMode: 'Dark mode', enabled: 'On', disabled: 'Off',
  goals: 'Daily goals', goalsSaved: 'Goals saved', recompute: 'Recompute from my profile',
  backup: 'Backup', backupHelp: 'Your data stays on this phone. Export it now and then: uninstalling the app deletes it.',
  export: 'Export my data', import: 'Import a backup',
  exportDone: 'Backup created', exportError: 'Export failed',
  confirmImport: 'Replace the current data with the backup?', importDone: 'Data imported', importError: 'Invalid backup file',
  sources: 'Sources', sourcesText: 'Nutrition values: Ciqual 2025 table (Anses), completed with estimates. Scanned products: Open Food Facts.',

  profileTitle: 'Your profile', profileHelp: 'To compute your daily goals', male: 'Male', female: 'Female',
  age: 'Age', weight: 'Weight (kg)', height: 'Height (cm)', activity: 'Activity', goal: 'Goal',
  activity_1: 'Sedentary (no exercise)', activity_2: 'Light (1 to 3 times a week)', activity_3: 'Moderate (3 to 5 times a week)', activity_4: 'Active (6 to 7 times a week)',
  goal_lose: 'Lose weight (up to -500 kcal)', goal_maintain: 'Maintain', goal_gain: 'Gain mass (+300 kcal)',
  underweight: 'Your weight is already low for your height: the app keeps a maintenance goal, with no deficit. A doctor can advise you.',
  computeGoals: 'Compute my goals', haveBackup: 'I already have a backup',
}

// Libellés des catégories : la clé est la valeur française enregistrée dans les données.
const enLabels = {
  Viandes: 'Meat', 'Poissons & Mer': 'Fish & seafood', 'Œufs & Végétal': 'Eggs & plant-based', Féculents: 'Starches', Légumes: 'Vegetables',
  Fruits: 'Fruit', Laitiers: 'Dairy', Oléagineux: 'Nuts & seeds', Boissons: 'Drinks', 'Matières grasses': 'Fats', Compléments: 'Supplements',
  Condiments: 'Condiments', Autres: 'Other',
  'Plats complets': 'Main dishes', 'Viandes et poissons': 'Meat & fish', Accompagnements: 'Sides', 'Entrées et fromages': 'Starters & cheese',
  'Sur le pouce': 'Fast food', 'Petit-déj et desserts': 'Breakfast & desserts',
  Pectoraux: 'Chest', Dos: 'Back', Jambes: 'Legs', Épaules: 'Shoulders', Bras: 'Arms', Abdos: 'Abs', Cardio: 'Cardio', Mixte: 'Mixed',
  Quadriceps: 'Quadriceps', Ischio: 'Hamstrings', Fessiers: 'Glutes', Biceps: 'Biceps', Triceps: 'Triceps', 'Full body': 'Full body',
  'Smoothies & Shakes': 'Smoothies & shakes', Plats: 'Mains', Snacks: 'Snacks', Desserts: 'Desserts',
}

export const translations = { fr, en }

export const translate = (lang, key, params) => {
  const text = translations[lang]?.[key] ?? fr[key] ?? key
  return params ? text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match) : text
}

export const labelOf = (lang, value) => (lang === 'en' ? (enLabels[value] ?? value) : value)
