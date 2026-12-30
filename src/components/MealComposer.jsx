import { useMemo, useState } from 'react'
import { dishesDB } from '../data/dishes'
import { makeDishLine, makeMeal, mealMoment, newId, PORTIONS, sumLines } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'
import DishForm from './DishForm'
import DishPicker from './DishPicker'
import FoodPicker from './FoodPicker'

const MealComposer = ({ date }) => {
  const { t } = useT()
  const draft = useStore((s) => s.mealDraft)
  const update = useStore((s) => s.update)
  const notify = useStore((s) => s.notify)
  const customDishes = useStore((s) => s.customDishes)
  const dishById = useMemo(() => new Map([...dishesDB, ...customDishes].map((dish) => [dish.id, dish])), [customDishes])
  const [adjusting, setAdjusting] = useState(null)
  const [mode, setMode] = useState('dish')
  const [name, setName] = useState('')
  const totals = sumLines(draft)

  const addLines = (lines) => update((s) => ({ mealDraft: [...s.mealDraft, ...lines] }))
  const removeLine = (id) => update((s) => ({ mealDraft: s.mealDraft.filter((l) => l.uniqueId !== id) }))
  const resize = (line, factor) =>
    update((s) => ({
      mealDraft: s.mealDraft.map((l) =>
        l.uniqueId === line.uniqueId ? { ...makeDishLine(dishById.get(l.dishId), factor), uniqueId: l.uniqueId } : l,
      ),
    }))

  // Garde la portion maison d'un plat, et l'utilise tout de suite dans le repas.
  const saveOwnPortion = async (dish) => {
    const lineId = adjusting.uniqueId
    setAdjusting(null)
    const saved = await update((s) => ({
      customDishes: [...s.customDishes, dish],
      mealDraft: s.mealDraft.map((l) => (l.uniqueId === lineId ? { ...makeDishLine(dish), uniqueId: lineId } : l)),
    }))
    if (saved) notify('dishSaved')
  }

  const saveMeal = async () => {
    const mealName = name.trim() || t(`meal_${mealMoment(new Date().getHours())}`)
    const saved = await update((s) => ({ meals: [...s.meals, makeMeal(mealName, date, s.mealDraft)], mealDraft: [] }))
    setName('')
    if (saved) notify('mealSaved')
  }

  const saveFavorite = async () => {
    if (!name.trim()) return notify('favoriteNeedsName')
    if (await update((s) => ({ recipes: [...s.recipes, { id: newId(), name: name.trim(), ingredients: s.mealDraft }] })))
      notify('favoriteSaved')
  }

  return (
    <section className="card">
      <h2 className="card-title">{t('addMeal')}</h2>
      <div className="mb-3 flex gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
        {[['dish', 'modeDish'], ['food', 'modeFood']].map(([id, key]) => (
          <button key={id} type="button" onClick={() => setMode(id)} aria-pressed={mode === id} className={`flex-1 rounded-lg px-2 py-2.5 text-xs font-bold ${mode === id ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-950 dark:text-indigo-300' : 'text-gray-500 dark:text-slate-400'}`}>
            {t(key)}
          </button>
        ))}
      </div>

      {mode === 'dish' ? <DishPicker onAdd={addLines} /> : <FoodPicker onAdd={addLines} />}

      {draft.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 dark:border-slate-800">
          <ul className="space-y-2" data-testid="draft">
            {draft.map((line) => (
              <li key={line.uniqueId} className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 text-sm font-semibold">{line.name} <span className="muted font-normal">{line.displayQty}</span></span>
                  <span className="flex shrink-0 items-center text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {Math.round(line.calcCalories)} kcal
                    <button type="button" onClick={() => removeLine(line.uniqueId)} aria-label={`${t('delete')} ${line.name}`} className="btn-icon -my-2 -mr-2">✕</button>
                  </span>
                </div>
                {dishById.has(line.dishId) && (
                  <div className="mt-2 flex gap-1.5">
                    {PORTIONS.map(({ id, factor }) => (
                      <button key={id} type="button" onClick={() => resize(line, factor)} aria-pressed={line.factor === factor} className={`chip flex-1 px-1 ${line.factor === factor ? 'chip-on' : 'bg-white dark:bg-slate-900'}`}>
                        {t(`portion_${id}`)}
                      </button>
                    ))}
                  </div>
                )}
                {dishById.has(line.dishId) && !customDishes.some((d) => d.id === line.dishId) && (
                  <button type="button" onClick={() => setAdjusting(line)} className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">{t('setMyPortion')}</button>
                )}
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap justify-between gap-x-3 text-sm font-bold">
            <span>{t('total')}</span>
            <span>
              {Math.round(totals.calories)} kcal
              <span className="muted ml-2 font-semibold">
                {t('proteinShort')} {Math.round(totals.protein)} · {t('carbsShort')} {Math.round(totals.carbs)} · {t('fatShort')} {Math.round(totals.fat)}
              </span>
            </span>
          </p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('mealName')} aria-label={t('mealName')} className="input" />
          <button type="button" onClick={saveMeal} className="btn-primary w-full">{t('saveMeal')}</button>
          <button type="button" onClick={saveFavorite} className="btn-soft w-full">⭐ {t('saveFavorite')}</button>
        </div>
      )}
      {adjusting && <DishForm base={dishById.get(adjusting.dishId)} onSave={saveOwnPortion} onClose={() => setAdjusting(null)} />}
    </section>
  )
}

export default MealComposer
