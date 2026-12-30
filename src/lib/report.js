import { addDays, toDateKey } from './dates'
import { basalRate, macrosFor, sumMeals, targetCalories } from './nutrition'

// Énergie d'un kilo de poids corporel : approximation courante, suffisante pour une tendance.
const KCAL_PER_KG = 7700
const WINDOW = 28
export const NEEDED = { mealDays: 10, weighIns: 4, spanDays: 14 }

const DAY = 86_400_000
const dayNumber = (key) => Date.parse(`${key}T00:00:00Z`) / DAY
const average = (values) => values.reduce((a, b) => a + b, 0) / values.length

// Totaux des jours notés entre deux dates incluses.
const loggedDays = (meals, from, to) => {
  const days = new Map()
  for (const meal of meals)
    if (meal.date >= from && meal.date <= to) days.set(meal.date, [...(days.get(meal.date) ?? []), meal])
  return [...days.values()].map(sumMeals)
}

// Pente de la droite qui passe au mieux par les pesées, en kg par semaine.
export const weightTrend = (weight, from, to) => {
  const points = weight.filter((w) => w.date >= from && w.date <= to).map((w) => [dayNumber(w.date), w.weight])
  const span = points.length ? Math.max(...points.map((p) => p[0])) - Math.min(...points.map((p) => p[0])) : 0
  if (points.length < 2 || span < 1) return { count: points.length, span, perWeek: null }
  const x = average(points.map((p) => p[0]))
  const y = average(points.map((p) => p[1]))
  const slope = points.reduce((sum, p) => sum + (p[0] - x) * (p[1] - y), 0) / points.reduce((sum, p) => sum + (p[0] - x) ** 2, 0)
  return { count: points.length, span, perWeek: slope * 7 }
}

// Sept derniers jours complets : aujourd'hui, encore incomplet, fausserait la moyenne.
export const weekSummary = ({ meals, sessions, weight }, today = new Date()) => {
  const key = (offset) => toDateKey(addDays(offset, today))
  const days = loggedDays(meals, key(-7), key(-1))
  const between = (from, to) => sessions.filter((s) => s.date >= from && s.date <= to).length
  const trend = weightTrend(weight, key(-WINDOW), key(0))
  return {
    daysLogged: days.length,
    calories: days.length ? Math.round(average(days.map((d) => d.calories))) : null,
    protein: days.length ? Math.round(average(days.map((d) => d.protein))) : null,
    sessions: between(key(-6), key(0)),
    previousSessions: between(key(-13), key(-7)),
    // Sur moins d'une semaine, la courbe suit surtout l'eau et les repas.
    weightPerWeek: trend.span >= 7 && trend.count >= 3 ? Math.round(trend.perWeek * 10) / 10 : null,
  }
}

// Dépense réelle = ce qui est mangé, corrigé de ce que le corps a gagné ou perdu.
export const goalAdjustment = ({ meals, weight, profile, goals }, today = new Date()) => {
  if (!profile?.age || !profile?.height || !profile?.gender) return { status: 'profile' }
  const from = toDateKey(addDays(-WINDOW, today))
  const days = loggedDays(meals, from, toDateKey(addDays(-1, today)))
  const trend = weightTrend(weight, from, toDateKey(today))
  const missing = {
    mealDays: Math.max(0, NEEDED.mealDays - days.length),
    weighIns: Math.max(0, NEEDED.weighIns - trend.count),
    spanDays: Math.max(0, NEEDED.spanDays - trend.span),
  }
  if (missing.mealDays || missing.weighIns || missing.spanDays) return { status: 'missing', missing }

  const latest = [...weight].sort((a, b) => a.date.localeCompare(b.date)).at(-1).weight
  const person = { ...profile, weight: latest }
  const expenditure = average(days.map((d) => d.calories)) - (trend.perWeek * KCAL_PER_KG) / 7
  const basal = basalRate(person)
  // Hors de ces bornes, il manque sûrement des repas ou une pesée est fausse.
  if (expenditure < basal || expenditure > basal * 2.5) return { status: 'unreliable' }

  // Un seul ajustement ne change pas l'objectif de plus de 300 kcal.
  const wanted = targetCalories(expenditure, person)
  const calories = Math.round(Math.min(goals.calories + 300, Math.max(goals.calories - 300, wanted)) / 10) * 10
  const result = { expenditure: Math.round(expenditure / 10) * 10, perWeek: Math.round(trend.perWeek * 10) / 10 }
  if (Math.abs(calories - goals.calories) < 100) return { status: 'ok', ...result }
  return { status: 'change', ...result, goals: macrosFor(calories, latest) }
}

// Moyenne des pesées de la semaine écoulée, à chaque date : efface les à-coups d'un jour à l'autre.
export const smoothWeight = (history) =>
  history.map((entry) => {
    const near = history.filter((w) => w.date <= entry.date && dayNumber(entry.date) - dayNumber(w.date) < 7)
    return { date: entry.date, value: average(near.map((w) => w.weight)) }
  })
