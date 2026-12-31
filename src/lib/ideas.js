import { buildCatalog } from './catalog'
import { frequentSources } from './journal'

// Rien à cuisiner : ce qui se mange tel quel, avec une quantité courante et une famille.
const READY = {
  'food:32': [150, 'dairy'], // skyr
  'food:31': [200, 'dairy'], // fromage blanc
  'food:43': [150, 'dairy'], // yaourt grec 0 %
  'food:44': [150, 'dairy'], // cottage cheese
  'dish:lait': [1, 'dairy'],
  'food:4': [110, 'fish'], // thon
  'food:38': [90, 'fish'], // sardines
  'dish:jambon': [1, 'meat'],
  'dish:oeufs': [1, 'meat'],
}

// Change un peu d'un jour à l'autre, sans bouger dans la journée.
const daily = (key, day) => {
  let hash = 7
  for (const c of `${day}${key}`) hash = (hash * 31 + c.charCodeAt(0)) % 9973
  return hash / 9973
}

const MIN_PROTEIN = 15 // en dessous, l'objectif est pratiquement atteint
const MIN_CALORIES = 60

/**
 * Idées pour approcher l'objectif de protéines sans dépasser les calories.
 * Renvoie au plus « limit » lignes prêtes à ajouter, ou [] s'il n'y a rien d'utile à dire.
 */
export const finishIdeas = ({ goals, totals, meals, customDishes, customIngredients, today = '', limit = 3 }) => {
  const protein = goals.protein - totals.protein
  const calories = goals.calories - totals.calories
  if (protein < MIN_PROTEIN || calories < MIN_CALORIES) return []

  const habits = new Map(frequentSources(meals, null, 40).map(({ key, amount }, rank) => [key, { amount, rank }]))
  const ideas = buildCatalog({ customDishes, customIngredients }).flatMap((entry) => {
    const habit = habits.get(entry.key)
    const amount = habit?.amount ?? READY[entry.key]?.[0]
    // Hors de la liste, seulement ses produits à lui (scannés le plus souvent), s'ils sont riches en protéines.
    const listed = entry.key in READY
    if (!amount || (!listed && !(entry.own && entry.type === 'foods'))) return []
    const line = entry.make(amount)
    const rich = line.calcProtein * 4 >= line.calcCalories * 0.25
    if (line.calcProtein < 8 || line.calcCalories > calories || (!listed && !rich)) return []
    const useful = Math.min(line.calcProtein, protein) / protein
    const lean = (line.calcProtein * 4) / line.calcCalories
    const score = useful + lean * 0.35 + daily(entry.key, today) * 0.4 + (habit ? 0.6 - habit.rank * 0.01 : 0)
    return [{ key: entry.key, family: READY[entry.key]?.[1] ?? entry.category, line, score }]
  })
  // Le meilleur de chaque famille d'abord, pour laisser un vrai choix.
  const seen = new Set()
  const sorted = ideas.sort((a, b) => b.score - a.score)
  const varied = sorted.filter(({ family }) => !seen.has(family) && seen.add(family))
  return [...varied, ...sorted.filter((idea) => !varied.includes(idea))].slice(0, limit)
}
