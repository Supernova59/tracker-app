import { mealMoment } from './nutrition'
import { normalize } from './text'

// Comprend « ce midi une grosse assiette de lasagnes, 2 œufs et un yaourt ».
// Tout se passe sur le téléphone : on lit les mots de gauche à droite, et à chaque position
// on cherche l'aliment connu qui explique le plus de mots.

const words = (text) => text.split(' ')
const singular = (word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word)

// Les mots du texte perdent leur pluriel : les listes aussi.
const keyed = (map) => Object.fromEntries(Object.entries(map).map(([word, value]) => [singular(word), value]))
const setOf = (text) => new Set(words(text).map(singular))

const NUMBERS = keyed({ un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12, quinze: 15, vingt: 20, douzaine: 12, dizaine: 10, quelque: 3 })
const SIZES = keyed({ petit: 0.6, petite: 0.6, peu: 0.6, demie: 0.5, demi: 0.5, moitie: 0.5, moyen: 1, moyenne: 1, normal: 1, normale: 1, gros: 1.4, grosse: 1.4, grand: 1.4, grande: 1.4, beaucoup: 1.4, bonne: 1.4, enorme: 2, double: 2 })
const GRAMS = { g: 1, gr: 1, gramme: 1, kg: 1000, kilo: 1000, ml: 1, cl: 10, dl: 100, l: 1000, litre: 1000 }
// Contenants : volume en ml, ou poids en g.
const VOLUMES = { verre: 200, tasse: 150, bol: 250, mug: 250, canette: 330, cannette: 330, bouteille: 500, pinte: 500, brique: 200 }
const WEIGHTS = keyed({ tranche: 30, poignee: 30, morceau: 30, pot: 125, filet: 130, pave: 130, dose: 30, scoop: 30, cuillere: 15, carre: 6, boule: 50, barre: 30, paquet: 100, sachet: 40, assiette: 200, part: 150, portion: 0, plat: 0, piece: 0, bout: 30 })
const SKIP = setOf("de d du des la le l les au aux a en sur sans mon ma mes ce cet cette ces")
const LINKS = setOf('et avec puis +')
const FILLERS = setOf('j je ai on mange manger pris prend prendre bu boire bouffe me suis fait eu avait etait y c est il elle que qui ensuite apres avant aussi plus encore comme dessert entree plat repas chez maman papa parents vers dans pour tout toute juste bien bon maison environ genre truc ou par eau accompagne cote dedans dessus alors donc euh bah heure reste non oui fini termine tres hui rien resto restaurant pote ami famille copain copine liegeoise')

// Mots de tous les jours, reliés à l'entrée la plus probable.
const ALIASES = {
  'food:5': 'oeuf', 'food:133': 'cafe|expresso|cafe noir', 'food:134': 'the|tisane|infusion', 'food:97': 'baguette', 'food:10': 'avoine|flocon|porridge', 'food:33': 'whey|shaker|proteine|shaker whey|shaker proteine',
  'food:30': 'beurre cacahuete', 'food:114': 'beurre', 'food:132': 'confiture', 'food:51': 'ketchup', 'food:70': 'haricot vert', 'food:45': 'mozza|mozzarella', 'food:95': 'noix', 'food:21': 'pomme', 'food:27': 'huile', 'food:129': 'sucre',
  'food:32': 'skyr', 'food:31': 'fromage blanc', 'food:4': 'thon', 'food:19': 'tomate', 'food:26': 'jus orange', 'food:146': 'patate douce',
  'dish:poulet-roti': 'poulet|cuisse poulet', 'dish:escalope': 'dinde|blanc poulet|escalope', 'dish:escalope-panee': 'cordon bleu|cordon', 'dish:pates': 'pate|spaghetti|macaroni|tagliatelle|coquillette|penne|nouille',
  'dish:bolo': 'pate bolo|spaghetti bolo|spaghetti bolognaise|bolognaise|bolo', 'dish:carbo': 'pate carbo|spaghetti carbo|carbonara|carbo', 'dish:riz': 'riz', 'dish:semoule': 'semoule', 'dish:steak': 'steak|viande hachee|bavette|entrecote|boeuf|viande',
  'dish:saumon': 'saumon', 'dish:jambon': 'jambon', 'dish:poisson-blanc': 'poisson|cabillaud|colin|merlu', 'dish:poisson-pane': 'poisson pane', 'dish:pain': 'pain|toast', 'dish:pdt-vapeur': 'patate|pomme terre', 'dish:pdt-sautees': 'patate sautee|potatoe',
  'dish:puree': 'puree', 'dish:frites': 'frite', 'dish:lentilles': 'lentille|haricot sec', 'dish:legumes': 'legume|courgette|ratatouille|brocoli', 'dish:salade-verte': 'salade|laitue', 'dish:salade-composee': 'salade composee|salade cesar',
  'dish:soupe': 'soupe|potage|veloute', 'dish:crudites': 'crudite|carotte rapee', 'dish:charcuterie': 'charcuterie|saucisson|salami|chorizo|pate campagne', 'dish:fromage': 'fromage|camembert|comte|gruyere|brie|emmental', 'dish:saucisse': 'saucisse|merguez|chipolata|knacki',
  'dish:burger': 'burger|hamburger|cheeseburger|mcdo|big mac', 'dish:pizza': 'pizza|margherita', 'dish:tacos': 'taco', 'dish:nuggets': 'nugget', 'dish:sushi': 'sushi|maki', 'dish:oeufs': 'oeuf brouille|oeuf plat|oeuf dur', 'dish:sandwich': 'sandwich|jambon beurre|sandwich poulet|sandwich poulet crudite|sandwich thon|sandwich thon crudite', 'dish:croque': 'croque monsieur|croque',
  'dish:quiche': 'quiche', 'dish:raclette': 'raclette', 'dish:couscous': 'couscous', 'dish:choucroute': 'choucroute', 'dish:carbonade': 'carbonade', 'dish:tartines': 'tartine', 'dish:cereales-lait': 'cereale|muesli|granola', 'dish:croissant': 'croissant|pain chocolat|chocolatine|viennoiserie|brioche', 'dish:crepe': 'crepe|gaufre|pancake',
  'dish:yaourt': 'yaourt', 'dish:compote': 'compote', 'dish:fruit': 'fruit|poire|clementine|mandarine|nectarine|prune', 'dish:gateau': 'gateau|brownie|cake|muffin', 'dish:biscuits': 'biscuit|cookie|gateau sec|speculoo', 'dish:tarte-fruits': 'tarte|tarte pomme', 'dish:creme-dessert': 'creme dessert|mousse|mousse chocolat|flan|danette',
  'dish:glace': 'glace|sorbet', 'dish:chocolat': 'chocolat', 'dish:chips': 'chip', 'dish:soda': 'soda|coca|coca cola|limonade|orangina|fanta|pepsi|ice tea', 'dish:jus': 'jus|jus fruit', 'dish:lait': 'lait', 'dish:chocolat-chaud': 'chocolat chaud', 'dish:biere': 'biere', 'dish:vin': 'vin', 'dish:pate-tartiner': 'nutella|pate tartiner', 'dish:bonbons': 'bonbon|haribo|sucrerie', 'dish:sauce': 'sauce|mayo|mayonnaise|vinaigrette',
}

// Poids d'une pièce, et quantité courante, pour les aliments qui se pèsent.
const PIECES = { 97: 250, 19: 100, 17: 100, 16: 200, 11: 100, 145: 100, 146: 200, 12: 200, 63: 150, 64: 150, 67: 100, 122: 300, 131: 8, 95: 5, 129: 5, 22: 12, 78: 7, 37: 130, 142: 130, 1: 130, 137: 130, 141: 130, 3: 130, 138: 100, 139: 100, 2: 100, 45: 125, 43: 125, 85: 125, 32: 150, 31: 100, 133: 80, 134: 200, 4: 110, 38: 90 }
const USUAL = { Boissons: 200, 'Oléagineux': 30, 'Matières grasses': 10, 'Compléments': 30, Condiments: 15, Laitiers: 30, 'Féculents': 180, 'Légumes': 150, Fruits: 100, Viandes: 120, 'Poissons & Mer': 120 }
const USUAL_FOOD = { 10: 50, 97: 60, 39: 60, 24: 200, 84: 200, 110: 5, 132: 20, 30: 20, 119: 9 }
const usualGrams = (item) => USUAL_FOOD[item.id] ?? PIECES[item.id] ?? USUAL[item.category] ?? 100

const tokensOf = (text) =>
  normalize(text)
    .replace(/pizza (\d|trois|quatre) fromages?/g, 'pizza')
    .replace(/(\d)[.,](\d)/g, '$1·$2')
    .replace(/1\s*\/\s*2/g, ' demi ')
    .replace(/[.;:!?\n()]/g, ' , ')
    .replace(/,/g, ' , ')
    .replace(/['’"«»%-]/g, ' ')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/\bx\s*(\d)/g, '$1')
    .replace(/·/g, '.')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (GRAMS[word] || word === 'x' ? word : singular(word)))

// À une faute près pour les mots assez longs.
const close = (a, b) => {
  if (a === b) return true
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i += 1
  if (i < 2) return false
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

const contentOf = (text) => tokensOf(text).filter((w) => w !== ',' && !SKIP.has(w) && !LINKS.has(w) && !/^\d/.test(w))

// Prépare une seule fois les mots de chaque entrée du catalogue.
// learned : mots appris de l'utilisateur, { mot: clé de l'entrée, ou null pour l'ignorer }.
export const buildIndex = (catalog, learned = {}) => {
  const rows = catalog.map((entry) => {
    const [outer] = entry.name.split('(')
    return { entry, need: contentOf(outer), extra: contentOf(entry.name.slice(outer.length)), alias: false }
  })
  const byKey = new Map(catalog.map((entry) => [entry.key, entry]))
  for (const [key, list] of Object.entries(ALIASES))
    for (const alias of list.split('|')) if (byKey.has(key)) rows.push({ entry: byKey.get(key), need: words(alias).map(singular), extra: [], alias: true })
  const ignored = new Set()
  for (const [word, key] of Object.entries(learned)) {
    if (key === null) ignored.add(word)
    else if (byKey.has(key)) rows.push({ entry: byKey.get(key), need: [word], extra: [], alias: true, learned: true })
  }
  return Object.assign(rows.filter((row) => row.need.length > 0), { ignored })
}

// Combien de mots cette entrée explique, à partir d'une position.
const explain = (row, tokens, start) => {
  const need = [...row.need]
  const extra = [...row.extra]
  let used = 0
  let end = start
  let linked = false
  let before = null
  for (let i = start; i < tokens.length && i < start + 9; i += 1) {
    const word = tokens[i]
    if (word === ',') break
    if (SKIP.has(word)) continue
    if (LINKS.has(word)) {
      // « pain et chocolat » n'est pas un pain au chocolat.
      if (row.alias) break
      if (!linked) before = { used, end, left: need.length }
      linked = true
      continue
    }
    const at = need.findIndex((n) => close(n, word))
    if (at >= 0) need.splice(at, 1)
    else {
      const other = extra.findIndex((n) => close(n, word))
      if (other < 0) break
      extra.splice(other, 1)
    }
    used += 1
    end = i + 1
  }
  // Après un « et », on ne continue que si le nom entier est là : « poulet et riz » reste deux aliments.
  if (before && need.length > 0) return { used: before.used, end: before.end, covered: (row.need.length - before.left) / row.need.length }
  return { used, end, covered: (row.need.length - need.length) / row.need.length }
}

const bestMatch = (index, tokens, start, usual) => {
  const found = new Map()
  for (const row of index) {
    const { used, end, covered } = explain(row, tokens, start)
    if (used === 0 || covered === 0) continue
    const { entry } = row
    const score = used * 10 + covered * 4 + (row.alias ? 3.5 : 0) + (row.learned ? 20 : 0) + (entry.own ? 9 : 0) + (entry.type === 'dishes' ? 1.5 : 0) + (entry.type === 'recipes' ? -4 : 0) + (usual.has(entry.key) ? 2 : 0) + (/\(cru/.test(entry.name) ? -1.5 : 0)
    const previous = found.get(entry.key)
    if (!previous || score > previous.score) found.set(entry.key, { entry, score, used, end, sure: row.alias || covered >= 0.6 })
  }
  return [...found.values()].sort((a, b) => b.score - a.score)
}

const hintOf = (item) => {
  const found = /^(\d+)(?: à \d+)? (\S+)/.exec(item.hint ?? '')
  return found ? { count: Number(found[1]), unit: singular(normalize(found[2])) } : { count: 1, unit: '' }
}

// Quantité dans l'unité de l'entrée : facteur de portion, nombre de pièces ou grammes.
const amountFor = (entry, { number, size, grams, container, spoon }) => {
  const { item } = entry
  const n = (number ?? 1) * (size ?? 1)
  const weigh = () => {
    if (grams) return n * grams
    if (container === 'cuillere') return n * (spoon === 'cafe' ? 5 : 15)
    if (container && item.unit === 'ml' && VOLUMES[container]) return n * VOLUMES[container]
    return null
  }
  if (entry.type === 'recipes') return n
  if (entry.type === 'dishes') {
    const hint = hintOf(item)
    if (!item.noWeight && grams) return weigh() / item.portion
    if (container && container === hint.unit) return n / hint.count
    if (!item.noWeight && weigh()) return weigh() / item.portion
    if (!item.noWeight && container && ['tranche', 'poignee', 'morceau', 'carre', 'boule', 'bout'].includes(container)) return (n * WEIGHTS[container]) / item.portion
    if (!container && number !== null && ['piece', 'oeuf', 'moyenne', 'sandwich', 'tranche'].includes(hint.unit)) return n / hint.count
    return n
  }
  if (item.countInfo) return grams ? (n * grams) / item.countInfo.gramsPerUnit : n
  const known = weigh()
  if (known) return known
  if (container) return n * (VOLUMES[container] || WEIGHTS[container] || usualGrams(item))
  if (number !== null) return n * (PIECES[item.id] ?? usualGrams(item))
  return n * usualGrams(item)
}

const MOMENT_WORDS = [
  [['petit', 'dejeuner'], 'breakfast'], [['petit', 'dej'], 'breakfast'], [['ptit', 'dej'], 'breakfast'], [['matin'], 'breakfast'], [['matinee'], 'breakfast'], [['reveil'], 'breakfast'],
  [['apre', 'midi'], 'snack'], [['gouter'], 'snack'], [['collation'], 'snack'], [['midi'], 'lunch'], [['dejeuner'], 'lunch'], [['dej'], 'lunch'], [['soir'], 'dinner'], [['soiree'], 'dinner'], [['diner'], 'dinner'], [['souper'], 'dinner'],
]
const DAY_WORDS = [[['avant', 'hier'], 2], [['hier'], 1], [['aujourd', 'hui'], 0], [['ajd'], 0]]
const startsWith = (tokens, i, sequence) => sequence.every((word, k) => tokens[i + k] === word)

// Heure dite : « vers 16h ». Un « 4 h » du goûter vaut 16 h.
const hourAt = (tokens, i) => {
  if (!/^\d{1,2}$/.test(tokens[i]) || !['h', 'heure'].includes(tokens[i + 1])) return null
  const hour = Number(tokens[i])
  return hour > 23 ? null : { moment: mealMoment(hour >= 1 && hour <= 5 ? hour + 12 : hour), length: /^\d+$/.test(tokens[i + 2] ?? '') && Number(tokens[i + 2]) < 60 ? 3 : 2 }
}

// Quantité : nombre, taille, unité et contenant, dans n'importe quel ordre.
const readQuantity = (tokens, start) => {
  const quantity = { number: null, size: null, grams: null, container: null, spoon: null }
  let j = start
  for (; j < tokens.length; j += 1) {
    const word = tokens[j]
    if (SKIP.has(word) && !(word === 'l' && quantity.number !== null && tokens[j + 1] === 'de')) continue
    if (/^\d+(\.\d+)?$/.test(word)) quantity.number = Number(word)
    else if (word === 'x') continue
    else if (NUMBERS[word]) quantity.number = quantity.number !== null && ['douzaine', 'dizaine'].includes(word) ? quantity.number * NUMBERS[word] : NUMBERS[word]
    else if (word === 'et' && ['demi', 'demie'].includes(tokens[j + 1]) && quantity.number !== null) {
      quantity.number += 0.5
      j += 1
    } else if (GRAMS[word] && (quantity.number !== null || (quantity.size && word.length > 2))) quantity.grams = GRAMS[word]
    else if (word === 'cuillere' || word === 'cuiller' || word === 'cas' || word === 'cac') {
      quantity.container = 'cuillere'
      if (word === 'cac') quantity.spoon = 'cafe'
      const kind = tokens[j + 1] === 'a' ? tokens[j + 2] : tokens[j + 1]
      if (['soupe', 'cafe'].includes(kind)) {
        quantity.spoon = kind
        j += tokens[j + 1] === 'a' ? 2 : 1
      }
    } else if (word in VOLUMES || word in WEIGHTS) quantity.container = word
    else if (SIZES[word]) quantity.size = (quantity.size ?? 1) * SIZES[word]
    else break
  }
  return { quantity, next: j }
}
const isSaid = (quantity) => quantity.number !== null || quantity.container !== null || quantity.size !== null

/**
 * Renvoie { items, unknown }. Chaque item : { entry, amount, guess, others, moment, daysAgo }.
 * moment vaut null si la phrase n'en dit rien. guess : aliment reconnu seulement en partie, à vérifier.
 */
export const parsePhrase = (text, index, usualAmounts = new Map()) => {
  const tokens = tokensOf(text)
  const items = []
  const unknown = []
  let daysAgo = 0
  let moment = null // annoncé avant les aliments
  let pending = [] // aliments en attente d'un moment dit après eux
  let last = null

  const mark = (value) => {
    last = value
    if (pending.length > 0) {
      for (const item of pending) Object.assign(item, { moment: value, daysAgo })
      pending = []
      moment = null
    } else moment = value
  }

  let i = 0
  while (i < tokens.length) {
    const day = DAY_WORDS.find(([sequence]) => startsWith(tokens, i, sequence))
    if (day) {
      daysAgo = day[1]
      for (const item of pending) item.daysAgo = daysAgo
      i += day[0].length
      continue
    }
    const found = MOMENT_WORDS.find(([sequence]) => startsWith(tokens, i, sequence))
    if (found) {
      if (['ce', 'cet', 'cette'].includes(tokens[i - 1])) daysAgo = 0
      mark(found[1])
      i += found[0].length
      continue
    }
    const hour = hourAt(tokens, i)
    if (hour) {
      mark(hour.moment)
      i += hour.length
      continue
    }

    const before = readQuantity(tokens, i)
    const j = before.next
    let { quantity } = before

    const matches = j < tokens.length ? bestMatch(index, tokens, j, usualAmounts) : []
    const word = tokens[j]
    const filler = (FILLERS.has(word) || index.ignored.has(word)) && !(matches[0]?.used > 1)
    if (matches.length === 0 || filler) {
      if (j > i) {
        // Rien après cette quantité : on relit le mot seul, c'est peut-être « midi » ou « hier ».
        i = j
        continue
      }
      if (word !== ',' && !LINKS.has(word) && !filler && word.length > 1 && !/^\d/.test(word)) unknown.push(word)
      i += 1
      continue
    }

    const [match] = matches
    // « riz 80 g » : la quantité peut suivre l'aliment.
    if (!isSaid(quantity)) {
      const after = readQuantity(tokens, match.end)
      const following = tokens[after.next]
      if ((after.quantity.grams || after.quantity.container) && (!following || following === ',' || LINKS.has(following))) {
        quantity = after.quantity
        match.end = after.next
      }
    }
    const said = isSaid(quantity)
    const habit = said ? undefined : usualAmounts.get(match.entry.key)
    const amount = Math.max(0.05, Math.round((habit ?? amountFor(match.entry, quantity)) * 100) / 100)
    const others = matches
      .slice(1)
      .filter((m) => m.used === match.used && m.entry.type !== 'recipes')
      .slice(0, 3)
      .map(({ entry }) => ({ entry, amount: Math.max(0.05, Math.round(amountFor(entry, quantity) * 100) / 100) }))
    const item = { entry: match.entry, amount, guess: !match.sure && others.length > 0, others, moment, daysAgo }
    items.push(item)
    if (moment === null) pending.push(item)
    i = match.end
  }
  // Un aliment ajouté après « à midi » reste au même repas.
  for (const item of pending) item.moment = last
  return { items, unknown: [...new Set(unknown)] }
}
