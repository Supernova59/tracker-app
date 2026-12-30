import { describe, expect, it } from 'vitest'
import { addLines, copyMeal, findMeal, frequentSources, lastAmount, replaceLine, upgradeMeals } from '../src/lib/journal'
import { setAmount } from '../src/lib/nutrition'

const line = (id, kcal, extra = {}) => ({ uniqueId: id, name: id, kind: 'portion', amount: 1, calcCalories: kcal, calcProtein: 1, calcCarbs: 1, calcFat: 1, ...extra })
const D = '2026-01-05'

describe('journal', () => {
  it('regroupe les ajouts d’un même repas', () => {
    let meals = addLines([], D, 'lunch', [line('a', 100)])
    meals = addLines(meals, D, 'lunch', [line('b', 50)])
    meals = addLines(meals, D, 'dinner', [line('c', 10)])
    expect(meals).toHaveLength(2)
    expect(findMeal(meals, D, 'lunch').totals.calories).toBe(150)
  })
  it('modifie ou retire une ligne, et enlève un repas vidé', () => {
    const meals = addLines([], D, 'lunch', [line('a', 100), line('b', 50)])
    expect(replaceLine(meals, 'a', setAmount(line('a', 100), 2))[0].totals.calories).toBe(250)
    const less = replaceLine(meals, 'a', null)
    expect(less[0].totals.calories).toBe(50)
    expect(replaceLine(less, 'b', null)).toEqual([])
  })
  it('copie un repas sans partager ses lignes', () => {
    const meals = copyMeal(addLines([], D, 'lunch', [line('a', 100)]), addLines([], D, 'lunch', [line('a', 100)])[0], '2026-01-06')
    const ids = meals.map((m) => m.ingredients[0].uniqueId)
    expect(new Set(ids).size).toBe(2)
  })
  it('range les anciens repas et garde leurs calories', () => {
    const old = [
      { id: 1, date: D, name: 'Petit-déj', ingredients: [{ uniqueId: 1, name: 'Pain', unit: 'g', calcCalories: 200, calcProtein: 5, calcCarbs: 40, calcFat: 1 }], totals: { calories: 200, protein: 5, carbs: 40, fat: 1 } },
      { id: 2, date: D, name: 'Dîner', ingredients: [], totals: { calories: 700, protein: 0, carbs: 0, fat: 0 } },
      { id: 3, date: D, name: 'Bowl', ingredients: [], totals: { calories: 500, protein: 0, carbs: 0, fat: 0 } },
      { id: 4, date: D, name: 'Midi', ingredients: [], totals: { calories: 100, protein: 0, carbs: 0, fat: 0 } },
    ]
    const meals = upgradeMeals(old)
    expect(meals.map((m) => [m.moment, m.totals.calories])).toEqual([['breakfast', 200], ['dinner', 700], ['lunch', 600]])
    expect(upgradeMeals(meals)).toEqual(meals)
  })
  it('propose d’abord ce qu’on mange à ce moment-là', () => {
    let meals = []
    for (const day of ['2026-01-01', '2026-01-02']) {
      meals = addLines(meals, day, 'breakfast', [line(`t${day}`, 1, { dishId: 'tartines' })])
      meals = addLines(meals, day, 'dinner', [line(`s${day}`, 1, { dishId: 'soupe', amount: day.endsWith('2') ? 1.4 : 1 })])
    }
    expect(frequentSources(meals, 'breakfast')[0].key).toBe('dish:tartines')
    expect(frequentSources(meals, 'dinner')[0]).toMatchObject({ key: 'dish:soupe', amount: 1.4 })
    expect(lastAmount(meals, 'dish:soupe')).toBe(1.4)
  })
})
