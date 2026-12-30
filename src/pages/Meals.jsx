import { useState } from 'react'
import MacroPill from '../components/MacroPill'
import MealCard from '../components/MealCard'
import MealComposer from '../components/MealComposer'
import { addDays, formatDay, toDateKey } from '../lib/dates'
import { makeMeal, newId, sumMeals } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const GLASSES = 8

const Meals = () => {
  const { t, lang } = useT()
  const { meals, water, goals, update, notify } = useStore()
  const [offset, setOffset] = useState(0)
  useToday()

  const date = toDateKey(addDays(offset))
  const dayLabel =
    offset === 0 ? t('today') : offset === -1 ? t('yesterday') : formatDay(date, lang, { weekday: 'long', day: 'numeric', month: 'short' })
  const dayMeals = meals.filter((m) => m.date === date)
  const totals = sumMeals(dayMeals)
  const glasses = water[date] || 0
  const isOver = totals.calories > goals.calories
  const left = Math.abs(Math.round(goals.calories - totals.calories))

  const addWater = (n) =>
    update((s) => ({ water: { ...s.water, [date]: Math.max(0, (s.water[date] || 0) + n) } }))

  const deleteMeal = (meal) => {
    if (window.confirm(t('confirmDelete', { name: meal.name })))
      update((s) => ({ meals: s.meals.filter((m) => m.id !== meal.id) }))
  }

  const repeatMeal = async (meal) => {
    const lines = meal.ingredients.map((line) => ({ ...line, uniqueId: newId() }))
    if (await update((s) => ({ meals: [...s.meals, makeMeal(meal.name, toDateKey(), lines)] }))) notify('mealSaved')
  }

  return (
    <main className="page">
      <h1 className="sr-only">{t('navMeals')}</h1>
      <section className="rounded-2xl bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-5 text-white shadow-lg dark:from-[#23234a] dark:to-[#1b2a52]">
        <div className="mb-4 flex items-center justify-between rounded-xl bg-white/10">
          <button type="button" onClick={() => setOffset(offset - 1)} aria-label={t('previousDay')} className="px-4 py-2.5">◀</button>
          <span className="text-sm font-bold first-letter:uppercase">{dayLabel}</span>
          <button type="button" onClick={() => setOffset(offset + 1)} disabled={offset >= 0} aria-label={t('nextDay')} className="px-4 py-2.5">▶</button>
        </div>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold text-indigo-300">{t('calories')}</p>
            <p><span className="text-4xl font-extrabold">{Math.round(totals.calories)}</span> <span className="text-sm text-slate-300">/ {goals.calories}</span></p>
          </div>
          <p className={`text-right text-sm font-bold ${isOver ? 'text-rose-300' : 'text-emerald-300'}`}>
            {left} kcal
            <span className="block text-xs font-normal text-slate-300">{t(isOver ? 'over' : 'remaining')}</span>
          </p>
        </div>
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-[width] duration-500 ${isOver ? 'bg-rose-400' : 'bg-indigo-400'}`} style={{ width: `${goals.calories > 0 ? Math.min((totals.calories / goals.calories) * 100, 100) : 0}%` }} />
        </div>
        <div className="flex gap-2">
          <MacroPill label={t('protein')} value={totals.protein} goal={goals.protein} bar="bg-emerald-400" tone="bg-emerald-500/15 text-emerald-300" />
          <MacroPill label={t('carbs')} value={totals.carbs} goal={goals.carbs} bar="bg-amber-400" tone="bg-amber-500/15 text-amber-300" />
          <MacroPill label={t('fat')} value={totals.fat} goal={goals.fat} bar="bg-rose-400" tone="bg-rose-500/15 text-rose-300" />
        </div>
      </section>

      <MealComposer date={date} />

      <section>
        <h2 className="card-title px-1">{t('mealsOf', { day: dayLabel.toLowerCase() })}</h2>
        {dayMeals.length === 0 ? (
          <p className="card muted py-7 text-center">{t('noMeals')}</p>
        ) : (
          <div className="space-y-2">
            {dayMeals.map((meal) => (
              <MealCard key={meal.id} meal={meal} onDelete={deleteMeal} onRepeat={offset === 0 ? null : repeatMeal} />
            ))}
          </div>
        )}
      </section>

      <section className="card flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold">{t('hydration')}</h2>
          <p className="muted">{t('glasses', { n: glasses, l: (glasses * 0.25).toFixed(2) })}</p>
          <div className="mt-2 h-2 w-36 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-blue-500 transition-[width] duration-500" style={{ width: `${Math.min((glasses / GLASSES) * 100, 100)}%` }} />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => addWater(-1)} disabled={glasses === 0} aria-label={t('removeGlass')} className="h-11 w-11 rounded-full bg-gray-100 text-lg dark:bg-slate-800">−</button>
          <button type="button" onClick={() => addWater(1)} aria-label={t('addGlass')} className="h-11 w-11 rounded-full bg-blue-50 text-lg text-blue-600 dark:bg-blue-950 dark:text-blue-300">+</button>
        </div>
      </section>
    </main>
  )
}

export default Meals
