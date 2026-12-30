const MACROS = ['calories', 'protein', 'carbs', 'fat']

export const DEFAULT_GOALS = { calories: 2500, protein: 160, carbs: 300, fat: 80 }

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

const round1 = (n) => Math.round(n * 10) / 10

const calcFor = (food, grams) => ({
  calcCalories: (food.calories * grams) / 100,
  calcProtein: (food.protein * grams) / 100,
  calcCarbs: (food.carbs * grams) / 100,
  calcFat: (food.fat * grams) / 100,
})

// Une ligne de repas garde sa quantité sous une forme modifiable :
//   count  : nombre d'unités (2 œufs)      grams : poids ou volume
//   portion : taille de portion (0,6 petite, 1 normale...)
export const makeFoodLine = (food, amount) => {
  const count = food.countInfo
  const grams = count ? amount * count.gramsPerUnit : amount
  return {
    uniqueId: newId(),
    foodId: food.id,
    name: food.name,
    kind: count ? 'count' : 'grams',
    amount,
    unit: food.unit,
    countInfo: count,
    grams,
    ...calcFor(food, grams),
  }
}

export const PORTIONS = [
  { id: 'small', factor: 0.6 },
  { id: 'normal', factor: 1 },
  { id: 'large', factor: 1.4 },
  { id: 'double', factor: 2 },
]

// Ligne estimée à l'œil : une portion type multipliée par une taille.
export const makeDishLine = (dish, factor = 1) => {
  const amount = dish.portion * factor
  return {
    uniqueId: newId(),
    dishId: dish.id,
    name: dish.name,
    kind: 'portion',
    amount: factor,
    unit: dish.unit ?? 'g',
    estimated: true,
    grams: dish.noWeight ? undefined : amount,
    ...calcFor(dish, amount),
  }
}

// Ligne dont on connaît seulement les apports (estimation libre, recette).
export const makeTotalLine = (name, totals, factor = 1, source = {}) => ({
  uniqueId: newId(),
  ...source,
  name,
  kind: 'portion',
  amount: factor,
  estimated: true,
  calcCalories: totals.calories * factor,
  calcProtein: (totals.protein ?? 0) * factor,
  calcCarbs: (totals.carbs ?? 0) * factor,
  calcFat: (totals.fat ?? 0) * factor,
})

// Complète une ligne enregistrée par une ancienne version.
export const upgradeLine = (line) => {
  if (line.kind) return line
  const base = { ...line, uniqueId: String(line.uniqueId ?? newId()) }
  if (line.countInfo && line.grams) return { ...base, kind: 'count', amount: line.grams / line.countInfo.gramsPerUnit }
  if (line.grams && !line.factor) return { ...base, kind: 'grams', amount: line.grams }
  return { ...base, kind: 'portion', amount: line.factor ?? 1 }
}

// Change la quantité d'une ligne : tout le reste suit en proportion.
export const setAmount = (line, amount) => {
  const ratio = amount / line.amount
  return {
    ...line,
    amount,
    grams: line.grams === undefined ? undefined : line.grams * ratio,
    calcCalories: line.calcCalories * ratio,
    calcProtein: line.calcProtein * ratio,
    calcCarbs: line.calcCarbs * ratio,
    calcFat: line.calcFat * ratio,
  }
}

export const copyLines = (lines) => lines.map((line) => ({ ...line, uniqueId: newId() }))

// Plat personnel : l'utilisateur donne les apports de sa portion, on les ramène à 100 g.
export const makeCustomDish = ({ id, name, weight, calories, protein, carbs, fat }) => {
  const portion = weight > 0 ? weight : 100
  const per100 = (value) => ((Number(value) || 0) * 100) / portion
  return {
    id: id ?? newId(),
    name: name.trim(),
    portion,
    noWeight: !(weight > 0),
    calories: per100(calories),
    protein: per100(protein),
    carbs: per100(carbs),
    fat: per100(fat),
  }
}

export const portionOf = (dish, weight = dish.portion) => ({
  calories: Math.round((dish.calories * weight) / 100),
  protein: round1((dish.protein * weight) / 100),
  carbs: round1((dish.carbs * weight) / 100),
  fat: round1((dish.fat * weight) / 100),
})

export const sumLines = (lines) =>
  lines.reduce(
    (acc, line) => ({
      calories: acc.calories + line.calcCalories,
      protein: acc.protein + line.calcProtein,
      carbs: acc.carbs + line.calcCarbs,
      fat: acc.fat + line.calcFat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )

export const sumMeals = (meals) =>
  meals.reduce(
    (acc, meal) => Object.fromEntries(MACROS.map((m) => [m, acc[m] + (meal.totals[m] || 0)])),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )

export const MOMENTS = ['breakfast', 'lunch', 'snack', 'dinner']

export const mealMoment = (hour) => {
  if (hour >= 4 && hour < 11) return 'breakfast'
  if (hour >= 11 && hour < 15) return 'lunch'
  if (hour >= 15 && hour < 18) return 'snack'
  return 'dinner'
}

// Métabolisme de base, formule de Mifflin-St Jeor.
export const basalRate = ({ gender, age, weight, height }) =>
  10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161)

// Sous un IMC de 18,5, l'app ne propose pas de perdre du poids.
export const isUnderweight = ({ weight, height }) => weight > 0 && height > 0 && weight / (height / 100) ** 2 < 18.5

// Écart à la dépense selon l'objectif. En perte de poids, jamais sous le métabolisme de base.
export const targetCalories = (expenditure, profile) => {
  if (profile.goal === 'gain') return Math.round(expenditure + 300)
  if (profile.goal === 'lose' && !isUnderweight(profile)) return Math.round(Math.max(expenditure - 500, basalRate(profile)))
  return Math.round(expenditure)
}

export const computeGoals = (profile) => macrosFor(targetCalories(basalRate(profile) * profile.activity, profile), profile.weight)

export const macrosFor = (calories, weight) => {
  let protein = weight * 2
  let fat = weight
  // Si protéines + lipides dépassent déjà le total, on les réduit pour rester cohérent.
  const budget = calories * 0.8
  const used = protein * 4 + fat * 9
  if (used > budget) {
    protein *= budget / used
    fat *= budget / used
  }
  protein = Math.round(protein)
  fat = Math.round(fat)
  return { calories, protein, fat, carbs: Math.round((calories - protein * 4 - fat * 9) / 4) }
}

// Fusionne les ingrédients des favoris prévus. Les estimations n'ont rien à acheter.
export const buildShoppingList = (recipes, portions) => {
  const items = new Map()
  for (const recipe of recipes) {
    const count = portions[recipe.id] || 0
    if (count <= 0) continue
    for (const line of recipe.ingredients) {
      if (!line.grams || line.estimated) continue
      const key = `${line.name.toLowerCase()}|${line.unit}`
      const item = items.get(key) ?? { key, name: line.name, unit: line.unit, countInfo: line.countInfo, grams: 0 }
      item.grams += line.grams * count
      items.set(key, item)
    }
  }
  return [...items.values()].map(({ countInfo, grams, ...item }) => {
    if (!countInfo) return { ...item, label: `${Math.round(grams)} ${item.unit}` }
    const units = Math.ceil(round1(grams / countInfo.gramsPerUnit))
    return { ...item, label: `${units} ${units > 1 ? countInfo.plural : countInfo.singular}` }
  })
}
