import { describe, expect, it } from 'vitest'
import { exercisesDB } from '../src/data/exercises'
import { finishIdeas } from '../src/lib/ideas'
import { addLines } from '../src/lib/journal'
import { newestRelease } from '../src/lib/updates'
import { buildCatalog } from '../src/lib/catalog'
import { existsSync } from 'node:fs'

const goals = { calories: 2400, protein: 140, carbs: 280, fat: 75 }
const ask = (totals, more = {}) => finishIdeas({ goals, totals, meals: [], customDishes: [], customIngredients: [], ...more })

describe('pour finir ta journée', () => {
  it('propose des choses utiles qui tiennent dans les calories', () => {
    for (const calories of [300, 1200, 1900, 2200])
      for (const protein of [0, 60, 100, 124]) {
        const ideas = ask({ calories, protein })
        expect(ideas.length).toBeGreaterThan(0)
        expect(ideas.length).toBeLessThanOrEqual(3)
        for (const { line } of ideas) {
          expect(line.calcCalories).toBeLessThanOrEqual(goals.calories - calories)
          expect(line.calcProtein).toBeGreaterThanOrEqual(8)
        }
        expect(new Set(ideas.map((i) => i.key)).size).toBe(ideas.length)
      }
  })
  it('se tait quand l’objectif est atteint, ou les calories épuisées', () => {
    expect(ask({ calories: 1500, protein: 130 })).toEqual([])
    expect(ask({ calories: 2380, protein: 60 })).toEqual([])
    expect(ask({ calories: 2700, protein: 60 })).toEqual([])
  })
  it('met en avant ce que la personne mange d’habitude, avec sa quantité', () => {
    const eggs = buildCatalog().find((e) => e.key === 'dish:oeufs')
    const meals = ['2026-12-28', '2026-12-29'].reduce((all, date) => addLines(all, date, 'dinner', [eggs.make(1.4)]), [])
    const [first] = ask({ calories: 1500, protein: 90 }, { meals })
    expect(first.key).toBe('dish:oeufs')
    expect(first.line.amount).toBe(1.4)
  })
})

it('ne propose rien à cuisiner, même parmi ses habitudes, mais accepte ses propres produits', () => {
  const steak = buildCatalog().find((e) => e.key === 'dish:steak')
  const bar = { id: 'barre', name: 'Barre protéinée', category: 'Autres', unit: 'g', calories: 350, protein: 33, carbs: 30, fat: 10 }
  const own = buildCatalog({ customIngredients: [bar] }).find((e) => e.own)
  const meals = ['2026-12-28', '2026-12-29'].reduce((all, date) => addLines(all, date, 'dinner', [steak.make(1), own.make(60)]), [])
  const keys = ask({ calories: 1500, protein: 90 }, { meals, customIngredients: [bar] }).map((i) => i.key)
  expect(keys).toContain('food:barre')
  expect(keys).not.toContain('dish:steak')
})

describe('mises à jour', () => {
  const release = (tag, more = {}) => ({ tag_name: tag, draft: false, prerelease: false, assets: [{ name: 'tracker.apk', browser_download_url: `https://x/${tag}` }], ...more })
  it('prend la plus récente, et ignore les versions de la V1', () => {
    const list = [release('v2026.05.22-0821'), release('v2.9.0'), release('v2.10.1'), release('v2.10.0')]
    expect(newestRelease(list, '2.2.0')).toEqual({ version: [2, 10, 1], name: '2.10.1', url: 'https://x/v2.10.1' })
    expect(newestRelease(list, '2.10.1')).toBeNull()
  })
  it('ignore brouillons, essais et versions sans APK', () => {
    expect(newestRelease([release('v3.0.0', { draft: true }), release('v3.0.1', { prerelease: true }), release('v3.0.2', { assets: [] }), release('nimporte')], '2.2.0')).toBeNull()
  })
})

it('chaque exercice a son image', () => {
  expect(exercisesDB.filter(({ id }) => !existsSync(`src/assets/gestes/${id}.webp`))).toEqual([])
})
