import { describe, expect, it } from 'vitest'
import { buildCatalog } from '../src/lib/catalog'
import { buildIndex, parsePhrase } from '../src/lib/phrase'

const index = buildIndex(buildCatalog())
const read = (text, usual) => parsePhrase(text, index, usual)
// « moment/nom de l'entrée x quantité », pour des attentes lisibles.
const short = (text) => read(text).items.map((i) => `${i.entry.key.split(':')[1]} x${i.amount}`)

describe('phrase : aliments et quantités', () => {
  it.each([
    ['une grosse assiette de lasagnes', ['lasagnes x1.4']],
    ['2 œufs et un yaourt', ['5 x2', 'yaourt x1']],
    ['150g de riz', ['riz x0.83']],
    ['riz 90 g, pain 4 tranches', ['riz x0.5', 'pain x2']],
    ['une demi pizza et une bière', ['pizza x0.5', 'biere x1']],
    ['trois boules de glace', ['glace x1.5']],
    ['3 nuggets', ['nuggets x0.5']],
    ['deux tartines', ['tartines x1']],
    ["une cuillère à soupe d'huile d'olive", ['27 x15']],
    ['2 cuillères à café de miel', ['101 x10']],
    ['un verre de lait et 4 carrés de chocolat', ['lait x0.8', 'chocolat x1']],
    ['1,5 litre de lait', ['lait x6']],
    ['un demi litre de bière', ['biere x2']],
    ['une poignée d’amandes', ['29 x30']],
    ['200 g de saumon', ['saumon x1.54']],
  ])('%s', (text, expected) => expect(short(text)).toEqual(expected))
})

describe('phrase : choix du bon aliment', () => {
  it.each([
    ['curry de poulet et riz', ['curry-riz x1']],
    ['du poulet et du riz', ['poulet-roti x1', 'riz x1']],
    ['céréales avec du lait', ['cereales-lait x1']],
    ['pain au chocolat', ['croissant x1']],
    ['pain et chocolat', ['pain x1', 'chocolat x1']],
    ['pomme de terre', ['pdt-vapeur x1']],
    ['une pomme', ['21 x1']],
    ['steak frites', ['steak x1', 'frites x1']],
    ['moules frites', ['moules-frites x1']],
    ['jus d’orange', ['26 x200']],
    ['tarte au maroilles', ['tarte-maroilles x1']],
    ['des pates bolognaize', ['bolo x1']],
    ['pizza 4 fromages', ['pizza x1']],
    ['coquillettes jambon fromage', ['pates x1', 'jambon x1', 'fromage x1']],
  ])('%s', (text, expected) => expect(short(text)).toEqual(expected))
})

describe('phrase : repas et jours', () => {
  const when = (text) => read(text).items.map((i) => `${i.moment}${i.daysAgo ? `-${i.daysAgo}` : ''}:${i.entry.key.split(':')[1]}`)
  it.each([
    ['ce matin un café, à midi une quiche, ce soir une soupe', ['breakfast:133', 'lunch:quiche', 'dinner:soupe']],
    ['lasagnes à midi et une soupe ce soir', ['lunch:lasagnes', 'dinner:soupe']],
    ['hier soir raclette et vin', ['dinner-1:raclette', 'dinner-1:vin']],
    ['avant-hier au dîner une pizza', ['dinner-2:pizza']],
    ['hier midi un kebab, ce midi une salade', ['lunch-1:kebab', 'lunch:salade-verte']],
    ['petit-déjeuner : croissant. Goûter : une banane', ['breakfast:croissant', 'snack:20']],
    ['vers 16h un croissant', ['snack:croissant']],
    ['4 heures : compote', ['snack:compote']],
    ['un kebab', ['null:kebab']],
  ])('%s', (text, expected) => expect(when(text)).toEqual(expected))
})

it('phrase : signale les mots inconnus, ignore le reste', () => {
  expect(read("J'ai mangé au resto avec des potes un bon plat de couscous")).toMatchObject({ items: [{ entry: { key: 'dish:couscous' } }], unknown: [] })
  expect(read('du quinquina et une pomme').unknown).toEqual(['quinquina'])
  for (const text of ['', '   ', ',,,', '12', 'à midi', 'un une deux', '3 g', "l'", '1/2', 'et avec', '99999999 g de riz'])
    expect(() => read(text)).not.toThrow()
})

it('phrase : reprend la quantité habituelle quand rien n’est précisé', () => {
  const usual = new Map([['dish:riz', 1.4]])
  expect(read('du riz', usual).items[0].amount).toBe(1.4)
  expect(read('100 g de riz', usual).items[0].amount).toBe(0.56)
})

it('phrase : les plats personnels passent devant', () => {
  const own = buildIndex(buildCatalog({ customDishes: [{ id: 'mine', name: 'Couscous de maman', portion: 400, calories: 150, protein: 8, carbs: 15, fat: 5 }] }))
  expect(parsePhrase('du couscous', own).items[0].entry.key).toBe('dish:mine')
})

it('phrase : chaque nom du catalogue se retrouve lui-même', () => {
  const missed = buildCatalog().filter((e) => e.type === 'dishes').filter((entry) => read(entry.name.split('(')[0]).items[0]?.entry.key !== entry.key)
  expect(missed.map((e) => e.name)).toEqual([])
})

it('phrase : apprend un mot, ou l’ignore', () => {
  const taught = buildIndex(buildCatalog(), { quinquina: 'dish:vin', truite: 'dish:saumon', blabla: null, perdu: 'dish:supprime' })
  const { items, unknown } = parsePhrase('2 verres de quinquina, une truite, blabla, perdu', taught)
  expect(items.map((i) => `${i.entry.key} x${i.amount}`)).toEqual(['dish:vin x2', 'dish:saumon x1'])
  expect(unknown).toEqual(['perdu'])
})
