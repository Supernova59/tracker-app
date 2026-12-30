import { lazy, Suspense, useMemo, useState } from 'react'
import { FOOD_CATEGORIES, ingredientsDB } from '../data/ingredients'
import { makeFoodLine, newId } from '../lib/nutrition'
import { fetchProduct } from '../lib/openFoodFacts'
import { matches } from '../lib/text'
import { useStore } from '../store'
import { useT } from '../useT'
import FoodForm from './FoodForm'

const BarcodeScanner = lazy(() => import('./BarcodeScanner'))

const FAVORITES = 'favorites'

const FoodPicker = ({ onAdd }) => {
  const { t, label } = useT()
  const custom = useStore((s) => s.customIngredients)
  const recipes = useStore((s) => s.recipes)
  const update = useStore((s) => s.update)
  const notify = useStore((s) => s.notify)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(recipes.length > 0 ? FAVORITES : FOOD_CATEGORIES[0])
  const [selected, setSelected] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [form, setForm] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [searching, setSearching] = useState(false)

  const foods = useMemo(() => [...custom, ...ingredientsDB], [custom])
  const searchingText = query.trim() !== ''
  const favorites = recipes.filter((r) => (searchingText ? matches(r.name, query) : category === FAVORITES))
  const results = foods.filter((f) => (searchingText ? matches(f.name, query) : f.category === category))

  const pick = (food) => {
    setSelected(food)
    setQuantity(food.countInfo ? '1' : '100')
  }

  const addSelected = (event) => {
    event.preventDefault()
    const amount = Number(quantity)
    if (!(amount > 0)) return
    onAdd([makeFoodLine(selected, amount)])
    setSelected(null)
    setQuery('')
  }

  const saveFood = (food) => {
    const created = { ...food, id: newId() }
    update((s) => ({ customIngredients: [...s.customIngredients, created] }))
    setForm(null)
    pick(created)
  }

  const handleScan = async (barcode) => {
    setScanning(false)
    const known = custom.find((f) => f.barcode === barcode)
    if (known) return pick(known)
    setSearching(true)
    try {
      const product = await fetchProduct(barcode)
      if (!product) notify('productUnknown')
      setForm({ ...product, barcode })
    } catch {
      notify('productOffline')
      setForm({ barcode })
    } finally {
      setSearching(false)
    }
  }

  const removeCustom = (food) => {
    if (window.confirm(t('confirmDelete', { name: food.name })))
      update((s) => ({ customIngredients: s.customIngredients.filter((f) => f.id !== food.id) }))
  }

  if (selected) {
    const unit = selected.countInfo?.plural ?? selected.unit
    return (
      <form onSubmit={addSelected} className="space-y-3 rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
        <p className="font-bold">{selected.name}</p>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">{t('quantity')}</span>
          <input autoFocus type="number" inputMode="decimal" step="any" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} onFocus={(e) => e.target.select()} className="input w-28 text-center font-bold" />
          {unit}
          <span className="ml-auto font-bold text-indigo-600 dark:text-indigo-400">
            {Math.round(makeFoodLine(selected, Number(quantity) || 0).calcCalories)} kcal
          </span>
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => setSelected(null)} className="btn-soft flex-1">{t('cancel')}</button>
          <button type="submit" disabled={!(Number(quantity) > 0)} className="btn-primary flex-1">{t('add')}</button>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-3">
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search')} aria-label={t('search')} className="input" />
      <div className="flex gap-2">
        <button type="button" disabled={searching} onClick={() => setScanning(true)} className="btn-success flex-1 py-2.5">
          {searching ? t('searching') : t('scan')}
        </button>
        <button type="button" onClick={() => setForm({ name: query.trim() })} className="btn-accent flex-1 py-2.5">{t('createFood')}</button>
      </div>
      {!searchingText && (
        <div className="row-scroll">
          {[...(recipes.length > 0 ? [FAVORITES] : []), ...FOOD_CATEGORIES]
            .filter((c) => c !== 'Autres' || custom.some((f) => f.category === 'Autres'))
            .map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className={`chip ${category === c ? 'chip-on' : ''}`}>
                {c === FAVORITES ? t('myFavorites') : label(c)}
              </button>
            ))}
        </div>
      )}
      <ul className="max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800">
        {favorites.map((recipe) => (
          <li key={recipe.id}>
            <button type="button" onClick={() => onAdd(recipe.ingredients.map((line) => ({ ...line, uniqueId: newId() })))} className="w-full px-3 py-3 text-left text-sm font-semibold active:bg-gray-50 dark:active:bg-slate-800">
              ⭐ {recipe.name}
            </button>
          </li>
        ))}
        {results.map((food) => (
          <li key={food.id} className="flex items-center">
            <button type="button" onClick={() => pick(food)} className="flex flex-1 items-center justify-between gap-3 px-3 py-3 text-left text-sm active:bg-gray-50 dark:active:bg-slate-800">
              <span className="font-semibold">{food.name}</span>
              <span className="muted shrink-0">{food.calories} kcal / 100 {food.unit}</span>
            </button>
            {custom.includes(food) && (
              <button type="button" onClick={() => removeCustom(food)} aria-label={`${t('delete')} ${food.name}`} className="btn-icon">✕</button>
            )}
          </li>
        ))}
        {favorites.length + results.length === 0 && <li className="muted p-4 text-center">{t('noResult')}</li>}
      </ul>
      {form && <FoodForm initial={form} onSave={saveFood} onClose={() => setForm(null)} />}
      {scanning && (
        <Suspense fallback={null}>
          <BarcodeScanner onScan={handleScan} onClose={() => setScanning(false)} />
        </Suspense>
      )}
    </div>
  )
}

export default FoodPicker
