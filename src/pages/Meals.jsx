import { MessageSquareText } from 'lucide-react'
import { useMemo, useState } from 'react'
import AddSheet from '../components/AddSheet'
import Barbell from '../components/Barbell'
import FinishDay from '../components/FinishDay'
import MealSlot from '../components/MealSlot'
import PhraseSheet from '../components/PhraseSheet'
import WaterRow from '../components/WaterRow'
import WeekStrip from '../components/WeekStrip'
import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { findMeal } from '../lib/journal'
import { MOMENTS, sumMeals } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const Meals = () => {
  const { t, n, lang } = useT()
  const { meals, goals, telling, setTelling } = useStore()
  const today = useToday()
  // null : le jour courant, même si minuit passe pendant que l'app est ouverte.
  const [chosen, setChosen] = useState(null)
  const [adding, setAdding] = useState(null)
  const date = chosen ?? today

  const caloriesByDay = useMemo(() => {
    const days = new Map()
    for (const meal of meals) days.set(meal.date, (days.get(meal.date) ?? 0) + meal.totals.calories)
    return days
  }, [meals])

  const yesterday = toDateKey(addDays(-1, parseDay(today)))
  const before = toDateKey(addDays(-1, parseDay(date)))
  const title = date === today ? t('today') : date === yesterday ? t('yesterday') : formatDay(date, lang, { weekday: 'long', day: 'numeric', month: 'long' })
  const slots = MOMENTS.map((moment) => ({ moment, meal: findMeal(meals, date, moment), previous: findMeal(meals, before, moment) }))
  const totals = sumMeals(slots.flatMap(({ meal }) => (meal ? [meal] : [])))
  const calories = Object.fromEntries(slots.map(({ moment, meal }) => [moment, meal?.totals.calories ?? 0]))
  const left = Math.round(goals.calories - totals.calories)

  return (
    <main className="page">
      <div className="bg-surface pb-1">
        <div className="page-head">
          <h1 className="page-title flex-1 first-letter:uppercase">{title}</h1>
          {date !== today && <button type="button" onClick={() => setChosen(null)} className="btn-soft min-h-[2.5rem]">{t('today')}</button>}
        </div>
        <div className="px-4 pb-3 pt-1">
          <WeekStrip date={date} today={today} goal={goals.calories} caloriesOn={(day) => caloriesByDay.get(day) ?? 0} onSelect={(day) => setChosen(day === today ? null : day)} />
        </div>
      </div>

      <section className="band">
        <div className="flex items-end justify-between gap-3">
          <p className="wide text-[2.6rem] leading-none">{n(totals.calories)}</p>
          <p className="text-right text-sm leading-snug">
            <span className="block font-bold">{left >= 0 ? t('left', { n: n(left) }) : t('over', { n: n(-left) })}</span>
            <span className="text-muted">{t('ofGoal', { goal: n(goals.calories) })}</span>
          </p>
        </div>
        <div className="mt-3"><Barbell calories={calories} goal={goals.calories} /></div>
        <dl className="mt-3 grid grid-cols-3 gap-4">
          {['protein', 'carbs', 'fat'].map((key) => (
            <div key={key}>
              <dt className="note">{t(key)}</dt>
              <dd className="num whitespace-nowrap text-[15px] max-[359px]:text-[13px]">{n(totals[key])}<span className="font-normal text-muted"> / {n(goals[key])} g</span></dd>
              <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${goals[key] > 0 ? Math.min(100, (totals[key] / goals[key]) * 100) : 0}%` }} />
              </div>
            </div>
          ))}
        </dl>
      </section>

      <div className="bg-surface px-4 py-3">
        <button type="button" onClick={() => setTelling(true)} className="flex min-h-[3.25rem] w-full items-center gap-3 rounded-lg border border-line bg-sunken px-3 text-left">
          <MessageSquareText size={22} aria-hidden="true" className="shrink-0 text-link" />
          <span className="min-w-0">
            <span className="block font-bold leading-snug">{t('tellMeal')}</span>
            <span className="note block truncate">{t('tellExample')}</span>
          </span>
        </button>
      </div>

      <div className="rows bg-surface">
        {slots.map(({ moment, meal, previous }) => (
          <MealSlot key={moment} moment={moment} meal={meal} previous={previous} date={date} today={today} onAdd={() => setAdding(moment)} />
        ))}
      </div>

      {date === today && <FinishDay totals={totals} today={today} />}
      <WaterRow date={date} />

      {telling && <PhraseSheet date={date} today={today} onClose={() => setTelling(false)} />}
      {adding && <AddSheet date={date} moment={adding} onClose={() => setAdding(null)} />}
    </main>
  )
}

export default Meals
