import { describe, expect, it } from 'vitest'
import { buildBackup, parseBackup } from '../src/lib/backup'

const state = {
  meals: [{ id: 1, date: '2026-01-01', name: 'Midi', ingredients: [], totals: { calories: 500, protein: 0, carbs: 0, fat: 0 } }],
  sessions: [], recipes: [], customIngredients: [],
  routines: [{ id: 1, name: 'Push', exercises: [{ name: 'Dips', sets: [{ reps: 5 }] }] }],
  weight: [{ date: '2026-01-01', weight: 70 }],
  water: { '2026-01-01': 4 },
  goals: { calories: 2000, protein: 100, carbs: 200, fat: 60 },
  profile: null,
  lang: 'fr',
}

describe('sauvegarde', () => {
  it('restaure tout, eau et routines comprises', () => {
    const expected = { ...state }
    delete expected.profile
    delete expected.lang
    expect(parseBackup(JSON.stringify(buildBackup(state)))).toEqual(expected)
  })
  it('lit une sauvegarde de la V1 et ignore son PIN', () => {
    const v1 = {
      meals: [], sessions: [], custom_ingredients: [{ id: 5, name: 'Pâte', calories: 200 }], goals: {}, pin: '1234',
      recipes: [{ id: 1, name: 'Bowl', ingredients: [{ name: 'Poulet', unit: 'g', calories: 120, calcCalories: 240 }] }],
      weight: [{ date: '2026-05-01', weight: 70 }], measurements: [{ date: '2026-05-01', size: 175 }],
    }
    const data = parseBackup(JSON.stringify(v1))
    expect(data.recipes[0].ingredients[0].grams).toBe(200)
    expect(data.customIngredients).toHaveLength(1)
    expect(data.profile).toEqual({ height: 175 })
    expect(data).not.toHaveProperty('pin')
    expect(data).not.toHaveProperty('goals')
  })
  it('refuse un fichier abîmé ou étranger', () => {
    for (const bad of ['pas du json', '[]', '{}', '{"meals":"x"}', '{"meals":[{"date":1}]}', '{"version":3,"data":{}}'])
      expect(() => parseBackup(bad), bad).toThrow()
  })
})
