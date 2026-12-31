import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { useT } from '../useT'

const WEEKS = 15

// Une colonne par semaine, une case par jour : on voit d'un coup d'œil sa régularité.
const ActivityGrid = ({ sessions, today }) => {
  const { t, lang } = useT()
  const now = parseDay(today)
  const monday = addDays(-((now.getDay() + 6) % 7) - (WEEKS - 1) * 7, now)
  const trained = new Set(sessions.map((s) => s.date))
  const weeks = Array.from({ length: WEEKS }, (_, w) => Array.from({ length: 7 }, (_, d) => toDateKey(addDays(w * 7 + d, monday))))
  const total = weeks.flat().filter((day) => trained.has(day)).length

  return (
    <div role="img" aria-label={t('activityLabel', { n: total, weeks: WEEKS })}>
      <div className="flex gap-1">
        {weeks.map((days, w) => {
          const month = formatDay(days[0], lang, { month: 'short' })
          const isNew = w === 0 || month !== formatDay(weeks[w - 1][0], lang, { month: 'short' })
          return (
            <div key={days[0]} className="min-w-0 flex-1 space-y-1">
              {days.map((day) => <div key={day} className={`aspect-square rounded-[3px] ${trained.has(day) ? 'bg-plate-red' : day > today ? '' : 'bg-line'}`} />)}
              <p className="h-4 overflow-visible whitespace-nowrap text-xs text-muted">{isNew && w < WEEKS - 1 ? month : ''}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ActivityGrid
