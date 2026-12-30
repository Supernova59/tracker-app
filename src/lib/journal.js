import { MOMENTS, copyLines, mealMoment, newId, sumLines, upgradeLine } from './nutrition'
import { normalize } from './text'

// Journal : un repas par jour et par moment, chacun avec ses lignes.

const withLines = (meal, ingredients) => ({ ...meal, ingredients, totals: sumLines(ingredients) })

// Moment d'un repas venu d'une ancienne version : son nom, sinon l'heure de création.
const guessMoment = (meal) => {
  const name = normalize(meal.name)
  if (/petit|breakfast/.test(name)) return 'breakfast'
  if (/gouter|collation|snack/.test(name)) return 'snack'
  if (/diner|dinner|soir/.test(name)) return 'dinner'
  if (/dejeuner|lunch|midi/.test(name)) return 'lunch'
  return typeof meal.id === 'number' && meal.id > 1e12 ? mealMoment(new Date(meal.id).getHours()) : 'lunch'
}

export const upgradeMeals = (meals) => {
  const merged = new Map()
  for (const meal of meals) {
    const moment = MOMENTS.includes(meal.moment) ? meal.moment : guessMoment(meal)
    let lines = meal.ingredients.map(upgradeLine)
    // Un repas sans détail garde au moins son total.
    if (lines.length === 0 && meal.totals.calories > 0)
      lines = [upgradeLine({ name: meal.name || '', estimated: true, calcCalories: meal.totals.calories, calcProtein: meal.totals.protein || 0, calcCarbs: meal.totals.carbs || 0, calcFat: meal.totals.fat || 0 })]
    const key = `${meal.date}|${moment}`
    const previous = merged.get(key)
    merged.set(key, withLines(previous ?? { id: String(meal.id ?? newId()), date: meal.date, moment }, [...(previous?.ingredients ?? []), ...lines]))
  }
  return [...merged.values()]
}

export const findMeal = (meals, date, moment) => meals.find((m) => m.date === date && m.moment === moment)

export const addLines = (meals, date, moment, lines) => {
  const meal = findMeal(meals, date, moment)
  if (!meal) return [...meals, withLines({ id: newId(), date, moment }, lines)]
  return meals.map((m) => (m === meal ? withLines(m, [...m.ingredients, ...lines]) : m))
}

// Remplace une ligne, ou la retire si « next » vaut null. Un repas vide disparaît.
export const replaceLine = (meals, lineId, next) =>
  meals
    .map((meal) =>
      meal.ingredients.some((l) => l.uniqueId === lineId)
        ? withLines(meal, meal.ingredients.flatMap((l) => (l.uniqueId !== lineId ? [l] : next ? [next] : [])))
        : meal,
    )
    .filter((meal) => meal.ingredients.length > 0)

export const copyMeal = (meals, meal, date) => addLines(meals, date, meal.moment, copyLines(meal.ingredients))

const sourceKey = (line) => (line.dishId ? `dish:${line.dishId}` : line.foodId !== undefined ? `food:${line.foodId}` : line.recipeId ? `recipe:${line.recipeId}` : null)

// Ce qui revient souvent, en privilégiant le moment du repas et les jours récents.
// Renvoie { clé, dernière quantité } du plus probable au moins probable.
export const frequentSources = (meals, moment, limit = 12) => {
  const stats = new Map()
  const recent = [...meals].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 240)
  recent.forEach((meal, rank) => {
    for (const line of meal.ingredients) {
      const key = sourceKey(line)
      if (!key) continue
      const entry = stats.get(key) ?? { key, amount: line.amount, score: 0 }
      entry.score += (meal.moment === moment ? 3 : 1) * (1 - rank / 300)
      stats.set(key, entry)
    }
  })
  return [...stats.values()].sort((a, b) => b.score - a.score).slice(0, limit)
}

export const lastAmount = (meals, key) => {
  let found
  let date = ''
  for (const meal of meals)
    for (const line of meal.ingredients)
      if (sourceKey(line) === key && meal.date >= date) {
        found = line.amount
        date = meal.date
      }
  return found
}
