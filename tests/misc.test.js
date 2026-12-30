import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DISH_CATEGORIES } from '../src/data/dishes'
import { FOOD_CATEGORIES } from '../src/data/ingredients'
import { labelOf, translate, translations } from '../src/data/translations'
import { toDateKey } from '../src/lib/dates'
import { toFood } from '../src/lib/openFoodFacts'
import { matches } from '../src/lib/text'

describe('dates', () => {
  it('utilise le jour local, même juste après minuit', () => {
    expect(toDateKey(new Date(2026, 6, 1, 0, 30))).toBe('2026-07-01')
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
    readdirSync(dir).filter((f) => f.endsWith('.jsx')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')))
  const source = files.join('\n')

  it('a les mêmes clés et paramètres dans les deux langues', () => {
    expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.fr).sort())
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort()
    for (const key of Object.keys(translations.fr)) expect(params(translations.en[key]), key).toEqual(params(translations.fr[key]))
  })
  it('définit chaque clé utilisée', () => {
    const used = [...source.matchAll(/\b(?:t|notify)\('([^']+)'/g)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(50)
    for (const key of used) expect(translations.fr, key).toHaveProperty(key)
  })
  it('n’a pas de clé inutile', () => {
    const dynamic = /^(portion_|meal_|activity_|goal_|next_)|^(kg|reps|min|calories|protein|carbs|fat|saveError)$/
    const unused = Object.keys(translations.fr).filter((key) => !dynamic.test(key) && !source.includes(`'${key}'`))
    expect(unused).toEqual([])
  })
  it('traduit les catégories', () => {
    for (const c of [...DISH_CATEGORIES, ...FOOD_CATEGORIES]) expect(labelOf('en', c)).not.toMatch(/[éèœ]/)
    expect(translate('en', 'glasses', { n: 2, l: '0.50' })).toBe('2 / 8 glasses (0.50 L)')
  })
})
