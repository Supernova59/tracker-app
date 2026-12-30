import { useState } from 'react'
import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { useT } from '../useT'

const DAYS = 14

// Calories des 14 derniers jours, avec la ligne d'objectif.
const CalorieBars = ({ caloriesOn, goal, today }) => {
  const { t, n, lang } = useT()
  const days = Array.from({ length: DAYS }, (_, i) => toDateKey(addDays(i - DAYS + 1, parseDay(today))))
  const [active, setActive] = useState(null)
  const values = days.map(caloriesOn)
  const top = Math.max(goal * 1.25, ...values)
  const shown = days.includes(active) ? active : today

  return (
    <figure>
      <figcaption className="mb-2 flex items-baseline justify-between">
        <span className="wide text-2xl">{n(caloriesOn(shown))} <span className="text-sm">kcal</span></span>
        <span className="note">{formatDay(shown, lang, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
      </figcaption>
      <div className="relative flex h-32 items-end gap-1">
        <div aria-hidden="true" className="absolute inset-x-0 border-t-2 border-dashed border-muted" style={{ bottom: `${(goal / top) * 100}%` }} />
        {days.map((day, i) => (
          <button key={day} type="button" onClick={() => setActive(day)} aria-pressed={day === shown} aria-label={`${formatDay(day, lang)} : ${n(values[i])} kcal`} className="flex h-full flex-1 items-end">
            <span className={`block w-full rounded-t-[3px] ${day === shown ? 'bg-plate-red' : 'bg-ink'}`} style={{ height: values[i] > 0 ? `max(3px, ${(values[i] / top) * 100}%)` : 2, opacity: values[i] > 0 ? 1 : 0.25 }} />
          </button>
        ))}
      </div>
      <p className="note mt-2">{t('dashedGoal', { goal: n(goal) })}</p>
    </figure>
  )
}

export default CalorieBars
