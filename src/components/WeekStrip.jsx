import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { useT } from '../useT'

// Semaine du lundi au dimanche, avec le remplissage de chaque jour.
const WeekStrip = ({ date, today, goal, caloriesOn, onSelect }) => {
  const { t, lang } = useT()
  const selected = parseDay(date)
  const monday = addDays(-((selected.getDay() + 6) % 7), selected)
  const days = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(i, monday)))
  const shift = (offset) => {
    const target = toDateKey(addDays(offset, selected))
    onSelect(target > today ? today : target)
  }

  return (
    <div className="flex items-center">
      <button type="button" onClick={() => shift(-7)} aria-label={t('previousWeek')} className="btn-icon -ml-3 w-9"><ChevronLeft size={20} /></button>
      <div className="flex min-w-0 flex-1 justify-between">
        {days.map((day) => {
          const share = Math.min(1, caloriesOn(day) / goal)
          const on = day === date
          return (
            <button key={day} type="button" disabled={day > today} onClick={() => onSelect(day)} aria-current={on ? 'date' : undefined} aria-label={formatDay(day, lang, { weekday: 'long', day: 'numeric', month: 'long' })} className={`flex min-w-0 max-w-[2.75rem] flex-1 flex-col items-center rounded-lg pb-2 pt-1.5 ${on ? 'bg-ink text-surface' : ''}`}>
              <span className={`text-xs ${on ? '' : 'text-muted'}`}>{formatDay(day, lang, { weekday: 'narrow' })}</span>
              <span className="num text-base leading-tight">{Number(day.slice(8))}</span>
              <span className={`mt-1 h-1.5 w-3/5 overflow-hidden rounded-full ${on ? 'bg-surface/30' : 'bg-line'}`}>
                <span className={`block h-full rounded-full ${on ? 'bg-surface' : 'bg-ink'}`} style={{ width: `${share * 100}%` }} />
              </span>
            </button>
          )
        })}
      </div>
      <button type="button" onClick={() => shift(7)} disabled={days[6] >= today} aria-label={t('nextWeek')} className="btn-icon -mr-3 w-9"><ChevronRight size={20} /></button>
    </div>
  )
}

export default WeekStrip
