import { useMemo, useState } from 'react'
import { DISH_CATEGORIES, dishesDB } from '../data/dishes'
import { makeDishLine, makeTotalLine, portionOf } from '../lib/nutrition'
import { matches } from '../lib/text'
import { useStore } from '../store'
import { useT } from '../useT'
import DishForm from './DishForm'

const FREQUENT = 'frequent'
const MINE = 'mine'

// Plats que l'utilisateur note le plus souvent, pour les retrouver en un geste.
const frequentDishes = (meals, dishes) => {
  const counts = new Map()
  for (const meal of meals)
    for (const line of meal.ingredients)
      if (line.dishId) counts.set(line.dishId, (counts.get(line.dishId) ?? 0) + 1)
  return dishes
    .filter((dish) => counts.has(dish.id))
    .sort((a, b) => counts.get(b.id) - counts.get(a.id))
    .slice(0, 8)
}

const DishPicker = ({ onAdd }) => {
  const { t, label } = useT()
  const meals = useStore((s) => s.meals)
  const custom = useStore((s) => s.customDishes)
  const update = useStore((s) => s.update)
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(null)
  const [free, setFree] = useState({ name: '', calories: '' })

  const dishes = useMemo(() => [...custom, ...dishesDB], [custom])
  const frequent = useMemo(() => frequentDishes(meals, dishes), [meals, dishes])
  const category = chosen ?? (frequent.length > 0 ? FREQUENT : DISH_CATEGORIES[0])
  const results = query.trim()
    ? dishes.filter((dish) => matches(dish.name, query))
    : category === FREQUENT
      ? frequent
      : category === MINE
        ? custom
        : dishesDB.filter((dish) => dish.category === category)

  const saveDish = async (dish) => {
    setCreating(false)
    setQuery('')
    setChosen(MINE)
    await update((s) => ({ customDishes: [...s.customDishes, dish] }))
  }
  const removeDish = (dish) => {
    if (window.confirm(t('confirmDelete', { name: dish.name })))
      update((s) => ({ customDishes: s.customDishes.filter((d) => d.id !== dish.id) }))
  }

  const addFree = (event) => {
    event.preventDefault()
    onAdd([makeTotalLine(free.name.trim() || t('estimated'), { calories: Number(free.calories) })])
    setFree({ name: '', calories: '' })
  }

  return (
    <div className="space-y-3">
      <p className="muted">{t('dishHelp')}</p>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search')} aria-label={t('search')} className="input" />
      {!query.trim() && (
        <div className="row-scroll">
          {[...(frequent.length > 0 ? [FREQUENT] : []), MINE, ...DISH_CATEGORIES].map((c) => (
            <button key={c} type="button" onClick={() => setChosen(c)} aria-pressed={category === c} className={`chip ${category === c ? 'chip-on' : ''}`}>
              {c === FREQUENT ? t('frequent') : c === MINE ? t('myDishes') : label(c)}
            </button>
          ))}
        </div>
      )}
      <ul className="max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800">
        {results.map((dish) => (
          <li key={dish.id} className="flex items-center">
            <button type="button" onClick={() => onAdd([makeDishLine(dish)])} className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3 py-2.5 text-left active:bg-gray-50 dark:active:bg-slate-800">
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{dish.name}</span>
                <span className="muted">{dish.hint ?? (dish.noWeight ? t('myPortion') : `${t('myPortion')} : ${dish.portion} g`)}</span>
              </span>
              <span className="shrink-0 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                ≈ {portionOf(dish).calories} kcal
              </span>
            </button>
            {custom.includes(dish) && (
              <button type="button" onClick={() => removeDish(dish)} aria-label={`${t('delete')} ${dish.name}`} className="btn-icon">✕</button>
            )}
          </li>
        ))}
        {results.length === 0 && <li className="muted p-4 text-center">{t(category === MINE && !query.trim() ? 'noDishes' : 'noResult')}</li>}
      </ul>
      <button type="button" onClick={() => setCreating(true)} className="btn-accent w-full py-2.5">{t('createDish')}</button>
      {creating && <DishForm onSave={saveDish} onClose={() => setCreating(false)} />}
      <form onSubmit={addFree}>
        <p className="muted mb-1.5">{t('freeEstimate')}</p>
        <div className="flex gap-2">
          <input value={free.name} onChange={(e) => setFree({ ...free, name: e.target.value })} placeholder={t('freeName')} aria-label={t('freeName')} className="input flex-1" />
          <input type="number" inputMode="numeric" min="1" max="5000" required value={free.calories} onChange={(e) => setFree({ ...free, calories: e.target.value })} placeholder={t('freeKcal')} aria-label={t('freeKcal')} className="input w-20 px-2 text-center" />
          <button type="submit" aria-label={t('add')} className="btn-accent px-4 text-lg leading-none">+</button>
        </div>
      </form>
    </div>
  )
}

export default DishPicker
