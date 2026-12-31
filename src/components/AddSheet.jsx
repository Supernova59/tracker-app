import { ChevronLeft, Plus, ScanBarcode, Search, Star } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { DISH_CATEGORIES } from '../data/dishes'
import { FOOD_CATEGORIES } from '../data/ingredients'
import { buildCatalog, MINE } from '../lib/catalog'
import { addLines, frequentSources, lastAmount } from '../lib/journal'
import { copyLines, makeDishLine, makeFoodLine, newId, sumLines } from '../lib/nutrition'
import { fetchProduct } from '../lib/openFoodFacts'
import { matches } from '../lib/text'
import { useStore } from '../store'
import { useT } from '../useT'
import DishForm from './DishForm'
import FoodForm from './FoodForm'
import QuantityPanel from './QuantityPanel'
import Sheet from './Sheet'

const BarcodeScanner = lazy(() => import('./BarcodeScanner'))

const TABS = ['frequent', 'dishes', 'foods', 'favorites']

const AddSheet = ({ date, moment, onClose }) => {
  const { t, n, label, quantity } = useT()
  const { meals, recipes, customDishes, customIngredients, update, updateWithUndo, notify } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState({ dishes: customDishes.length > 0 ? MINE : DISH_CATEGORIES[0], foods: FOOD_CATEGORIES[0] })
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [searching, setSearching] = useState(false)
  const [added, setAdded] = useState([])

  const entries = useMemo(() => buildCatalog({ customDishes, customIngredients }), [customDishes, customIngredients])
  const detailOf = ({ type, item }) => {
    if (type === 'recipes') return t('recipePortion')
    if (type === 'foods') return null
    return item.hint ?? (item.noWeight ? t('myPortion') : `${t('myPortion')}, ${n(item.portion)} g`)
  }

  const byKey = useMemo(() => new Map(entries.map((e) => [e.key, e])), [entries])
  // L'ordre des habitudes est figé à l'ouverture : la liste ne bouge pas sous le doigt.
  const [habits] = useState(() => frequentSources(meals, moment))
  const frequent = habits.map((h) => byKey.has(h.key) && { ...byKey.get(h.key), usual: h.amount }).filter(Boolean)
  const [tab, setTab] = useState(frequent.length > 0 ? 'frequent' : 'dishes')

  const text = query.trim()
  const favorites = recipes.filter((r) => (text ? matches(r.name, text) : tab === 'favorites'))
  const visible = text
    ? entries.filter((e) => matches(e.name, text))
    : tab === 'frequent'
      ? frequent
      : entries.filter((e) => e.type === tab && e.category === category[tab])

  const add = (lines) => {
    setAdded([...added, ...lines])
    update((s) => ({ meals: addLines(s.meals, date, moment, lines) }))
    navigator.vibrate?.(8)
  }
  const amountFor = (entry) => entry.usual ?? lastAmount(meals, entry.key) ?? entry.initial
  const pick = (entry) => setPicked({ line: entry.make(amountFor(entry)), entry })

  const saveDish = (dish) => {
    update((s) => ({ customDishes: [...s.customDishes, dish] }))
    setForm(null)
    add([makeDishLine(dish)])
  }
  const saveFood = (food) => {
    const created = { ...food, id: newId() }
    update((s) => ({ customIngredients: [...s.customIngredients, created] }))
    setForm(null)
    setPicked({ line: makeFoodLine(created, 100) })
  }
  const removeOwn = (entry) => {
    const field = entry.type === 'dishes' ? 'customDishes' : 'customIngredients'
    setPicked(null)
    updateWithUndo((s) => ({ [field]: s[field].filter((x) => x.id !== entry.item.id) }), 'deleted', { name: entry.name })
  }

  const handleScan = async (barcode) => {
    setScanning(false)
    const known = customIngredients.find((f) => f.barcode === barcode)
    if (known) return pick(byKey.get(`food:${known.id}`))
    setSearching(true)
    try {
      const product = await fetchProduct(barcode)
      if (!product) notify('productUnknown')
      setForm({ type: 'food', initial: { ...product, barcode } })
    } catch {
      notify('productOffline')
      setForm({ type: 'food', initial: { barcode } })
    } finally {
      setSearching(false)
    }
  }

  const title = t(`meal_${moment}`)
  if (picked)
    return (
      <Sheet key="quantity" title={picked.line.name} onClose={onClose} lead={<button type="button" onClick={() => setPicked(null)} aria-label={t('back')} className="btn-icon -ml-3"><ChevronLeft size={24} /></button>}>
        <QuantityPanel line={picked.line} submitLabel={t('addTo', { meal: title.toLowerCase() })} onSubmit={(line) => { add([line]); setPicked(null); setQuery('') }}>
          {picked.entry?.type === 'dishes' && !picked.entry.own && (
            <button type="button" onClick={() => setForm({ type: 'dish', base: picked.entry.item })} className="btn-text -ml-2">{t('setMyPortion')}</button>
          )}
          {picked.entry?.own && <button type="button" onClick={() => removeOwn(picked.entry)} className="btn-text -ml-2">{t('deleteFromList')}</button>}
        </QuantityPanel>
        {form?.type === 'dish' && <DishForm base={form.base} onClose={() => setForm(null)} onSave={(dish) => { saveDish(dish); setPicked(null) }} />}
      </Sheet>
    )

  const total = sumLines(added).calories
  return (
    <Sheet
      key="list"
      title={title}
      onClose={onClose}
      tall
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm">{added.length > 0 ? t('addedCount', { n: added.length, kcal: n(total) }) : t('tapToAdd')}</span>
          <button type="button" onClick={onClose} className="btn-main">{t('done')}</button>
        </div>
      }
    >
      <div className="sticky top-0 z-10 -mx-4 space-y-3 bg-surface px-4 pb-3">
        <div className="flex gap-2">
          <label className="relative flex-1">
            <Search size={18} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchAll')} aria-label={t('searchAll')} className="input pl-10" />
          </label>
          <button type="button" onClick={() => setScanning(true)} disabled={searching} aria-label={t('scan')} className="btn-soft px-3"><ScanBarcode size={22} /></button>
        </div>
        {!text && (
          <div role="tablist" className="flex border-b border-line">
            {TABS.map((id) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`-mb-px min-h-[2.75rem] flex-1 border-b-[3px] text-sm font-bold ${tab === id ? 'border-ink' : 'border-transparent text-muted'}`}>{t(`tab_${id}`)}</button>
            ))}
          </div>
        )}
        {!text && (tab === 'dishes' || tab === 'foods') && (
          <div className="scroll-x">
            {(tab === 'dishes' ? [MINE, ...DISH_CATEGORIES] : FOOD_CATEGORIES.filter((c) => c !== 'Autres' || customIngredients.some((f) => f.category === c))).map((c) => (
              <button key={c} type="button" onClick={() => setCategory({ ...category, [tab]: c })} aria-pressed={category[tab] === c} className={`chip ${category[tab] === c ? 'chip-on' : ''}`}>{c === MINE ? t('myDishes') : label(c)}</button>
            ))}
          </div>
        )}
        {searching && <p role="status" className="note">{t('searching')}</p>}
      </div>

      <ul className="rows">
        {favorites.map((recipe) => (
          <li key={recipe.id} className="flex items-center gap-2 py-1.5">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-semibold"><Star size={15} aria-hidden="true" className="shrink-0 fill-plate-yellow text-plate-yellow" />{recipe.name}</span>
              <span className="note">{n(sumLines(recipe.ingredients).calories)} kcal</span>
            </span>
            <button type="button" onClick={() => add(copyLines(recipe.ingredients))} aria-label={t('addNamed', { name: recipe.name })} className="btn-icon bg-sunken text-ink"><Plus size={22} /></button>
          </li>
        ))}
        {visible.map((entry) => {
          const line = entry.make(amountFor(entry))
          return (
            <li key={entry.key} className="flex items-center gap-2">
              <button type="button" onClick={() => pick(entry)} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2.5 text-left">
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{entry.name}</span>
                  <span className="note">{(line.amount === 1 && detailOf(entry)) || quantity(line)}</span>
                </span>
                <span className="num shrink-0 text-sm">{n(line.calcCalories)}</span>
              </button>
              <button type="button" onClick={() => add([line])} aria-label={t('addNamed', { name: entry.name })} className="btn-icon bg-sunken text-ink"><Plus size={22} /></button>
            </li>
          )
        })}
      </ul>
      {visible.length + favorites.length === 0 && (
        <p className="note py-6">{t(text ? 'noResult' : tab === 'favorites' ? 'noFavorites' : 'noDishes')}</p>
      )}
      <div className="mt-4 rounded-lg bg-sunken p-3">
        <p className="text-sm font-semibold">{t('notListed')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => setForm({ type: 'dish', name: text })} className="btn bg-surface text-sm">{t('createDish')}</button>
          <button type="button" onClick={() => setForm({ type: 'food', initial: { name: text } })} className="btn bg-surface text-sm">{t('createFood')}</button>
        </div>
      </div>

      {form?.type === 'food' && <FoodForm initial={form.initial} onSave={saveFood} onClose={() => setForm(null)} />}
      {form?.type === 'dish' && <DishForm name={form.name} onSave={saveDish} onClose={() => setForm(null)} />}
      {scanning && (
        <Suspense fallback={null}>
          <BarcodeScanner onScan={handleScan} onClose={() => setScanning(false)} />
        </Suspense>
      )}
    </Sheet>
  )
}

export default AddSheet
