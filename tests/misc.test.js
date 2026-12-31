import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DISH_CATEGORIES } from '../src/data/dishes'
import { FOOD_CATEGORIES } from '../src/data/ingredients'
import { labelOf, translate, translations } from '../src/data/translations'
import { formatClock, toDateKey } from '../src/lib/dates'
import { niceTicks } from '../src/lib/ticks'
import { toFood } from '../src/lib/openFoodFacts'
import { matches } from '../src/lib/text'

describe('dates', () => {
  it('utilise le jour local, même juste après minuit', () => {
    expect(toDateKey(new Date(2026, 6, 1, 0, 30))).toBe('2026-07-01')
  })
})

describe('graphiques', () => {
  it('encadre les valeurs avec des graduations rondes', () => {
    expect(niceTicks(68.2, 70.9)).toEqual([68, 69, 70, 71])
    for (const [a, b] of [[10, 10], [0, 0], [3, 480], [67.9, 68.1]]) {
      const ticks = niceTicks(a, b)
      expect(ticks[0]).toBeLessThanOrEqual(a)
      expect(ticks.at(-1)).toBeGreaterThanOrEqual(b)
      expect(ticks.length).toBeLessThan(9)
    }
    expect(formatClock(95)).toBe('1:35')
  })
})

describe('recherche', () => {
  it('ignore accents, casse et ordre des mots', () => {
    expect(matches('Œufs au plat', 'oeuf')).toBe(true)
    expect(matches('Curry de poulet et riz', 'poulet curry')).toBe(true)
    expect(matches('Pâtes', 'riz')).toBe(false)
  })
})

describe('Open Food Facts', () => {
  it('convertit les kJ si les kcal manquent', () => {
    expect(toFood({ product_name: 'X', nutriments: { 'energy-kj_100g': 418.4, proteins_100g: 0 } })).toMatchObject({ calories: 100, protein: 0, fat: '' })
  })
})

describe('traductions', () => {
  const files = ['src', 'src/pages', 'src/components'].flatMap((dir) =>
    readdirSync(dir).filter((f) => /\.jsx?$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')))
  const source = files.join('\n')

  it('a les mêmes clés et paramètres dans les deux langues', () => {
    expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.fr).sort())
    const params = (text) => [...new Set([...text.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort()
    for (const key of Object.keys(translations.fr)) expect(params(translations.en[key]), key).toEqual(params(translations.fr[key]))
  })
  it('définit chaque clé utilisée', () => {
    const used = [...source.matchAll(/\b(?:t|notify)\('([^']+)'/g)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(50)
    for (const key of used) expect(translations.fr, key).toHaveProperty(key)
  })
  it('n’a pas de clé inutile', () => {
    const dynamic = /^(portion_|meal_|activity_|goal_|next_|tab_|update_|status_|muscle_|gear_)|^(kg|reps|min|s|calories|protein|carbs|fat|saveError)$/
    const unused = Object.keys(translations.fr).filter((key) => !dynamic.test(key) && !source.includes(`'${key}'`))
    expect(unused).toEqual([])
  })
  it('traduit les catégories', () => {
    for (const c of [...DISH_CATEGORIES, ...FOOD_CATEGORIES]) expect(labelOf('en', c)).not.toMatch(/[éèœ]/)
  })
  it('accorde les pluriels', () => {
    expect(translate('fr', 'sessionCount', { n: 1 })).toBe('1 séance')
    expect(translate('fr', 'sessionCount', { n: 0 })).toBe('0 séance')
    expect(translate('fr', 'sessionCount', { n: 2 })).toBe('2 séances')
    expect(translate('en', 'sessionCount', { n: 0 })).toBe('0 workouts')
  })
})
