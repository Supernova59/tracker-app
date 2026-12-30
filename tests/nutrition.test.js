import { describe, expect, it } from 'vitest'
import { dishesDB } from '../src/data/dishes'
import { ingredientsDB, FOOD_CATEGORIES } from '../src/data/ingredients'
import { recipesDB } from '../src/data/recipes'
import { buildShoppingList, computeGoals, makeCustomDish, makeDishLine, makeFoodLine, makeTotalLine, mealMoment, setAmount, sumLines, upgradeLine } from '../src/lib/nutrition'

const chicken = ingredientsDB.find((f) => f.name === 'Blanc de poulet (cru)')
const egg = ingredientsDB.find((f) => f.name === 'Œuf entier')

describe('lignes de repas', () => {
  it('calcule un aliment pesé et garde son poids', () => {
    const line = makeFoodLine(chicken, 200)
    expect(line.calcCalories).toBeCloseTo(220)
    expect(line.grams).toBe(200)
  })
  it('convertit les unités en grammes', () => {
    const line = makeFoodLine(egg, 2)
    expect(line.grams).toBe(120)
    expect(line).toMatchObject({ kind: 'count', amount: 2 })
  })
  it('ajuste un plat à la taille de la portion', () => {
    const dish = dishesDB.find((d) => d.id === 'lasagnes')
    expect(makeDishLine(dish).calcCalories).toBeCloseTo(469)
    expect(makeDishLine(dish, 2).calcCalories).toBeCloseTo(938)
  })
  it('gère un plat personnel, avec ou sans poids', () => {
    const heavy = makeCustomDish({ name: ' Hachis ', weight: 450, calories: 630, protein: 27, carbs: 45, fat: 36 })
    expect(heavy).toMatchObject({ name: 'Hachis', portion: 450, noWeight: false })
    expect(makeDishLine(heavy).calcCalories).toBeCloseTo(630)
    const light = makeCustomDish({ name: 'Couscous', weight: 0, calories: 700, protein: '', carbs: '', fat: '' })
    expect(makeDishLine(light, 1.4)).toMatchObject({ amount: 1.4, grams: undefined })
    expect(makeDishLine(light, 1.4).calcCalories).toBeCloseTo(980)
  })
  it('additionne un repas, estimation libre comprise', () => {
    expect(sumLines([makeFoodLine(chicken, 100), makeTotalLine('Cantine', { calories: 700 })])).toEqual({ calories: 810, protein: 23.4, carbs: 0, fat: 1.5 })
  })
  it('modifie une quantité sans refaire la ligne', () => {
    const line = setAmount(makeFoodLine(egg, 2), 3)
    expect(line).toMatchObject({ amount: 3, grams: 180 })
    expect(line.calcCalories).toBeCloseTo(makeFoodLine(egg, 3).calcCalories)
  })
  it('met à niveau les lignes des anciennes versions', () => {
    expect(upgradeLine({ uniqueId: 1.5, name: 'Riz', unit: 'g', grams: 150, calcCalories: 200 })).toMatchObject({ kind: 'grams', amount: 150, uniqueId: '1.5' })
    expect(upgradeLine({ name: 'Bowl', calcCalories: 500 })).toMatchObject({ kind: 'portion', amount: 1 })
  })
  it('déduit le repas de l’heure', () => {
    expect([8, 12, 16, 20, 1].map(mealMoment)).toEqual(['breakfast', 'lunch', 'snack', 'dinner', 'dinner'])
  })
})

describe('objectifs', () => {
  const base = { gender: 'male', age: 30, weight: 70, height: 175, activity: 1.2, goal: 'maintain' }
  it('applique Mifflin-St Jeor', () => {
    expect(computeGoals(base)).toEqual({ calories: 1979, protein: 140, fat: 70, carbs: 197 })
  })
  it('ne descend pas sous le métabolisme de base', () => {
    expect(computeGoals({ ...base, goal: 'lose' }).calories).toBe(1649)
  })
  it('refuse un déficit si le poids est déjà bas', () => {
    const thin = { ...base, weight: 52 }
    expect(computeGoals({ ...thin, goal: 'lose' })).toEqual(computeGoals(thin))
  })
  it('garde des macros cohérentes avec les calories', () => {
    const g = computeGoals({ ...base, gender: 'female', age: 60, weight: 150, height: 155, goal: 'lose' })
    expect(g.carbs).toBeGreaterThan(0)
    expect(Math.abs(g.protein * 4 + g.carbs * 4 + g.fat * 9 - g.calories)).toBeLessThan(5)
  })
})

describe('liste de courses', () => {
  const recipes = [
    { id: 1, ingredients: [makeFoodLine(chicken, 150), makeFoodLine(egg, 2)] },
    { id: 2, ingredients: [makeFoodLine(chicken, 100), makeTotalLine('Cantine', { calories: 700 })] },
  ]
  it('fusionne les quantités et ignore les estimations', () => {
    expect(buildShoppingList(recipes, { 1: 2, 2: 1 }).map((i) => [i.name, i.label])).toEqual([
      ['Blanc de poulet (cru)', '400 g'],
      ['Œuf entier', '4 œufs'],
    ])
  })
})

describe('données', () => {
  const kcal = (f) => f.protein * 4 + f.carbs * 4 + f.fat * 9
  it('a des identifiants uniques et des catégories connues', () => {
    for (const db of [dishesDB, ingredientsDB, recipesDB]) expect(new Set(db.map((x) => x.id)).size).toBe(db.length)
    for (const food of ingredientsDB) expect(FOOD_CATEGORIES).toContain(food.category)
  })
  it('a des calories cohérentes avec les macros', () => {
    // Hors calcul : alcool, café, vinaigre, créatine. Les fibres (2 kcal/g) expliquent l'écart restant.
    const special = /^(Bière|Vin|Café|Vinaigre)/
    for (const food of [...dishesDB, ...ingredientsDB].filter((f) => !special.test(f.name))) {
      const gap = food.calories - kcal(food)
      expect(gap, food.name).toBeGreaterThanOrEqual(-Math.max(12, food.calories * 0.16))
      expect(gap, food.name).toBeLessThanOrEqual(Math.max(18, food.calories * 0.2))
    }
  })
  it('donne les apports de chaque recette', () => {
    for (const recipe of recipesDB) expect(recipe.perServing.calories, recipe.name).toBeGreaterThan(0)
  })
})
