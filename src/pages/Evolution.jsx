import { ChevronRight, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ActivityGrid from '../components/ActivityGrid'
import CalorieBars from '../components/CalorieBars'
import LineChart from '../components/LineChart'
import SessionSheet from '../components/SessionSheet'
import Sheet from '../components/Sheet'
import WeekReport from '../components/WeekReport'
import { formatDay } from '../lib/dates'
import { smoothWeight } from '../lib/report'
import { performedExercises, progressFor } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const RECENT = 6

const WeightHistory = ({ history, onClose }) => {
  const { t, n, lang } = useT()
  const updateWithUndo = useStore((s) => s.updateWithUndo)
  const remove = (entry) =>
    updateWithUndo((s) => ({ weight: s.weight.filter((w) => w.date !== entry.date) }), 'deleted', { name: `${n(entry.weight, 1)} kg` })
  return (
    <Sheet title={t('weighIns')} onClose={onClose}>
      <ul className="rows">
        {[...history].reverse().map((entry) => (
          <li key={entry.date} className="flex items-center">
            <span className="flex-1">{formatDay(entry.date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <b className="num">{n(entry.weight, 1)} kg</b>
            <button type="button" onClick={() => remove(entry)} aria-label={t('deleteNamed', { name: `${n(entry.weight, 1)} kg` })} className="btn-icon"><Trash2 size={18} /></button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

const Evolution = () => {
  const { t, n, lang, label } = useT()
  const navigate = useNavigate()
  const today = useToday()
  const { meals, goals, weight, sessions, update, notify } = useStore()
  const [value, setValue] = useState('')
  const [exercise, setExercise] = useState(null)
  const [open, setOpen] = useState(null)
  const [all, setAll] = useState(false)
  const [listing, setListing] = useState(false)

  const history = useMemo(() => [...weight].sort((a, b) => a.date.localeCompare(b.date)), [weight])
  const exercises = useMemo(() => performedExercises(sessions), [sessions])
  const sorted = useMemo(() => [...sessions].sort((a, b) => b.date.localeCompare(a.date)), [sessions])
  // Par défaut, le premier exercice de la dernière séance.
  const shownExercise = exercises.includes(exercise) ? exercise : exercises.find((name) => name === sorted[0]?.exercises[0]?.name) ?? exercises[0]
  const progress = useMemo(() => (shownExercise ? progressFor(sessions, shownExercise) : null), [sessions, shownExercise])
  const byDay = useMemo(() => {
    const days = new Map()
    for (const meal of meals) days.set(meal.date, (days.get(meal.date) ?? 0) + meal.totals.calories)
    return days
  }, [meals])

  const saveWeight = async (event) => {
    event.preventDefault()
    const entry = { date: today, weight: Number(value.replace(',', '.')) }
    if (!(entry.weight >= 20 && entry.weight <= 400)) return notify('weightInvalid')
    // Une seule pesée par jour : la dernière remplace la précédente.
    const saved = await update((s) => ({ weight: [...s.weight.filter((w) => w.date !== today), entry] }))
    setValue('')
    if (saved) notify('weightSaved')
  }

  return (
    <main className="page">
      <div className="page-head"><h1 className="page-title">{t('navEvolution')}</h1></div>

      <section className="band">
        <h2 className="band-title mb-3">{t('bodyWeight')}</h2>
        {history.length > 0 ? (
          <LineChart points={history.slice(-60).map((w) => ({ date: w.date, value: w.weight }))} trend={history.length > 3 ? smoothWeight(history).slice(-60) : null} unit="kg" label={t('bodyWeight')} />
        ) : (
          <p className="note mb-1">{t('noWeight')}</p>
        )}
        {history.length > 3 && <p className="note">{t('trendHelp')}</p>}
        <form onSubmit={saveWeight} className="mt-3 flex gap-2">
          <input type="text" inputMode="decimal" required value={value} onChange={(e) => setValue(e.target.value)} placeholder={t('addWeight')} aria-label={t('addWeight')} className="input" />
          <button type="submit" className="btn-main">{t('add')}</button>
        </form>
        {history.length > 0 && <button type="button" onClick={() => setListing(true)} className="btn-text -ml-2 mt-1">{t('seeWeighIns')}</button>}
      </section>

      <WeekReport />

      {meals.length > 0 && (
        <section className="band">
          <h2 className="band-title mb-3">{t('calories14')}</h2>
          <CalorieBars caloriesOn={(day) => byDay.get(day) ?? 0} goal={goals.calories} today={today} />
        </section>
      )}

      {sessions.length > 0 && (
        <section className="band">
          <h2 className="band-title mb-3">{t('regularity')}</h2>
          <ActivityGrid sessions={sessions} today={today} />
        </section>
      )}

      {progress && (
        <section className="band">
          <h2 className="band-title mb-3">{t('progress')}</h2>
          <select value={shownExercise} onChange={(e) => setExercise(e.target.value)} aria-label={t('chooseExercise')} className="input mb-3">
            {exercises.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <LineChart key={shownExercise} points={progress.points} unit={t(progress.unit)} label={shownExercise} />
          <p className="note">{t('bestSet')}</p>
        </section>
      )}

      <section className="band">
        <h2 className="band-title">{t('recentSessions')}</h2>
        {sorted.length === 0 && <p className="note mt-1">{t('noSessions')}</p>}
        <ul className="rows">
          {(all ? sorted : sorted.slice(0, RECENT)).map((session) => (
            <li key={session.id}>
              <button type="button" onClick={() => setOpen(session)} className="flex min-h-[3.75rem] w-full items-center gap-2 py-2 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{session.routine ?? label(session.muscleGroup)}</span>
                  <span className="note block truncate">{formatDay(session.date, lang, { weekday: 'short', day: 'numeric', month: 'short' })}, {session.exercises.map((e) => e.name).join(', ')}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-muted" />
              </button>
            </li>
          ))}
        </ul>
        {!all && sorted.length > RECENT && <button type="button" onClick={() => setAll(true)} className="btn-text -ml-2">{t('seeAll', { n: n(sorted.length) })}</button>}
      </section>

      {open && <SessionSheet session={open} onClose={() => setOpen(null)} onRepeat={() => navigate('/sport')} />}
      {listing && <WeightHistory history={history} onClose={() => setListing(false)} />}
    </main>
  )
}

export default Evolution
