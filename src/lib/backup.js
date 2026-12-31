import { DEFAULT_GOALS } from './nutrition'

const isList = Array.isArray
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

const validMeal = (m) => isObject(m) && typeof m.date === 'string' && isObject(m.totals) && Number.isFinite(m.totals.calories) && isList(m.ingredients)
const validSession = (s) =>
  isObject(s) && typeof s.date === 'string' && isList(s.exercises) && s.exercises.every(validExercise)
const validExercise = (e) => isObject(e) && typeof e.name === 'string' && isList(e.sets)
const validRecipe = (r) => isObject(r) && typeof r.name === 'string' && isList(r.ingredients)

const listOf = (check) => (value) => isList(value) && value.every(check)

// Données sauvegardées, avec leur contrôle à l'import.
const FIELDS = {
  meals: listOf(validMeal),
  sessions: listOf(validSession),
  recipes: listOf(validRecipe),
  routines: listOf((r) => isObject(r) && typeof r.name === 'string' && isList(r.exercises) && r.exercises.every(validExercise)),
  customIngredients: listOf((i) => isObject(i) && typeof i.name === 'string' && Number.isFinite(i.calories)),
  customDishes: listOf((d) => isObject(d) && typeof d.name === 'string' && Number.isFinite(d.calories) && d.portion > 0),
  weight: listOf((w) => isObject(w) && typeof w.date === 'string' && Number.isFinite(w.weight)),
  water: (value) => isObject(value) && Object.values(value).every(Number.isFinite),
  words: (value) => isObject(value) && Object.values(value).every((v) => v === null || typeof v === 'string'),
  goals: (value) => isObject(value) && Object.keys(DEFAULT_GOALS).every((k) => Number.isFinite(value[k])),
  profile: isObject,
}

export const buildBackup = (state) => ({
  app: 'tracker-app',
  version: 2,
  exportedAt: new Date().toISOString(),
  data: Object.fromEntries(Object.keys(FIELDS).filter((k) => state[k] != null).map((k) => [k, state[k]])),
})

// Les anciennes lignes ne gardaient pas leur poids : on le retrouve depuis les calories.
const restoreGrams = (line) => {
  if (line.grams || !line.calories) return line
  return { ...line, grams: Math.round((line.calcCalories / line.calories) * 1000) / 10 }
}

const fromV1 = (raw) => {
  const size = isList(raw.measurements) ? raw.measurements.at(-1)?.size : undefined
  return {
    meals: raw.meals,
    sessions: raw.sessions,
    recipes: isList(raw.recipes)
      ? raw.recipes.map((r) => (isList(r?.ingredients) ? { ...r, ingredients: r.ingredients.map(restoreGrams) } : r))
      : raw.recipes,
    customIngredients: raw.custom_ingredients,
    weight: raw.weight,
    goals: isObject(raw.goals) && Object.keys(raw.goals).length === 0 ? undefined : raw.goals,
    profile: size ? { height: size } : undefined,
  }
}

// Lit une sauvegarde (V1 ou V2). Lève une erreur sans rien modifier si un champ est invalide.
export const parseBackup = (text) => {
  const raw = JSON.parse(text)
  if (!isObject(raw)) throw new Error('Format inconnu')
  if (raw.version > 2) throw new Error('Version plus récente')
  const source = raw.version === 2 ? raw.data : fromV1(raw)
  if (!isObject(source)) throw new Error('Format inconnu')
  const data = {}
  for (const [key, check] of Object.entries(FIELDS)) {
    if (source[key] == null) continue
    if (!check(source[key])) throw new Error(`Champ invalide : ${key}`)
    data[key] = source[key]
  }
  if (Object.keys(data).length === 0) throw new Error('Sauvegarde vide')
  return data
}
