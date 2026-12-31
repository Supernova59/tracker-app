import { dishesDB } from '../data/dishes'
import { ingredientsDB } from '../data/ingredients'
import { recipesDB } from '../data/recipes'
import { makeDishLine, makeFoodLine, makeTotalLine } from './nutrition'

export const MINE = 'mine'

// Tout ce qu'on peut ajouter à un repas, avec de quoi créer sa ligne. Les siens d'abord.
export const buildCatalog = ({ customDishes = [], customIngredients = [] } = {}) => {
  const dish = (item, own) => ({
    key: `dish:${item.id}`, type: 'dishes', own, item, name: item.name, category: own ? MINE : item.category,
    make: (amount) => makeDishLine(item, amount), initial: 1,
  })
  const food = (item, own) => ({
    key: `food:${item.id}`, type: 'foods', own, item, name: item.name, category: item.category,
    make: (amount) => makeFoodLine(item, amount), initial: item.countInfo ? 1 : 100,
  })
  const recipe = (item) => ({
    key: `recipe:${item.id}`, type: 'recipes', item, name: item.name,
    make: (amount) => makeTotalLine(item.name, item.perServing, amount, { recipeId: item.id }), initial: 1,
  })
  return [
    ...customDishes.map((d) => dish(d, true)),
    ...dishesDB.map((d) => dish(d, false)),
    ...customIngredients.map((f) => food(f, true)),
    ...ingredientsDB.map((f) => food(f, false)),
    ...recipesDB.map(recipe),
  ]
}
