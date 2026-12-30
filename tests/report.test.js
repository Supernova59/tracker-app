import { describe, expect, it } from 'vitest'
import { addDays, toDateKey } from '../src/lib/dates'
import { goalAdjustment, weekSummary } from '../src/lib/report'

const today = new Date(2026, 5, 30, 12)
const day = (offset) => toDateKey(addDays(offset, today))
const meal = (offset, calories) => ({ id: offset, date: day(offset), name: 'x', ingredients: [], totals: { calories, protein: 100, carbs: 0, fat: 0 } })
const profile = { gender: 'male', age: 30, height: 180, activity: 1.375, goal: 'maintain' }
const goals = { calories: 2300, protein: 150, carbs: 250, fat: 75 }
const mealsAt = (kcal, days = 20) => Array.from({ length: days }, (_, i) => meal(-1 - i, kcal))
// Poids qui évolue de « perWeek » kg par semaine, pesé tous les 4 jours.
const weights = (perWeek, end = 75) => [-24, -20, -16, -12, -8, -4, 0].map((o) => ({ date: day(o), weight: end + (perWeek * o) / 7 }))

describe('bilan de la semaine', () => {
  it('fait la moyenne des jours notés, sans aujourd’hui', () => {
    const w = weekSummary({ meals: [meal(0, 300), meal(-1, 2000), meal(-1, 200), meal(-3, 2600), meal(-8, 9000)], sessions: [{ date: day(0) }, { date: day(-6) }, { date: day(-7) }], weight: weights(0.3) }, today)
    expect(w).toMatchObject({ daysLogged: 2, calories: 2400, protein: 150, sessions: 2, previousSessions: 1, weightPerWeek: 0.3 })
  })
  it('n’invente rien sans données', () => {
    expect(weekSummary({ meals: [], sessions: [], weight: [] }, today)).toMatchObject({ daysLogged: 0, calories: null, weightPerWeek: null })
  })
})

describe('objectif ajusté', () => {
  it('retrouve la dépense réelle', () => {
    // 2500 mangées et -0,2 kg par semaine : dépense de 2500 + 0,2 × 7700 / 7 = 2720.
    const r = goalAdjustment({ meals: mealsAt(2500), weight: weights(-0.2), profile, goals }, today)
    expect(r).toMatchObject({ status: 'change', expenditure: 2720 })
    expect(r.goals.calories).toBe(2600) // 2720 visés, limité à +300
  })
  it('ne touche pas à un objectif déjà bon', () => {
    expect(goalAdjustment({ meals: mealsAt(2300), weight: weights(0), profile, goals }, today).status).toBe('ok')
  })
  it('demande plus de données, ou refuse des données incohérentes', () => {
    expect(goalAdjustment({ meals: mealsAt(2300, 3), weight: weights(0), profile, goals }, today)).toMatchObject({ status: 'missing', missing: { mealDays: 7, weighIns: 0 } })
    expect(goalAdjustment({ meals: mealsAt(900), weight: weights(0), profile, goals }, today).status).toBe('unreliable')
    expect(goalAdjustment({ meals: [], weight: [], profile: null, goals }, today).status).toBe('profile')
  })
  it('ne propose jamais de déficit en cas de poids déjà bas', () => {
    const r = goalAdjustment({ meals: mealsAt(2300), weight: weights(0, 55), profile: { ...profile, goal: 'lose' }, goals }, today)
    expect(r.status).toBe('ok')
  })
})
