import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import WeekReport from '../components/WeekReport'
import { formatDay, toDateKey } from '../lib/dates'
import { performedExercises, progressFor } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'

const Chart = ({ points, color, unit, name }) => {
  const { lang } = useT()
  const dark = useStore((s) => s.dark)
  const axis = { fontSize: 11, fill: dark ? '#94a3b8' : '#6b7280' }
  return (
    <div className="h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={dark ? '#1e293b' : '#eef0f3'} />
          <XAxis dataKey="date" tickFormatter={(d) => formatDay(d, lang)} tick={axis} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis domain={['auto', 'auto']} width={36} tick={axis} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: 'none', background: dark ? '#0f172a' : '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
            labelFormatter={(d) => formatDay(d, lang, { day: 'numeric', month: 'long', year: 'numeric' })}
            formatter={(value) => [`${value} ${unit}`, name]}
          />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={3} dot={{ r: 4, fill: color }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

const Evolution = () => {
  const { t, lang, label } = useT()
  const { weight, sessions, update, notify } = useStore()
  const [value, setValue] = useState('')
  const [exercise, setExercise] = useState('')

  const history = useMemo(() => [...weight].sort((a, b) => a.date.localeCompare(b.date)), [weight])
  const exercises = useMemo(() => performedExercises(sessions), [sessions])
  const progress = useMemo(() => (exercise ? progressFor(sessions, exercise) : null), [sessions, exercise])

  const saveWeight = async (event) => {
    event.preventDefault()
    const date = toDateKey()
    const entry = { date, weight: Number(value) }
    // Une seule pesée par jour : la dernière remplace la précédente.
    const saved = await update((s) => ({ weight: [...s.weight.filter((w) => w.date !== date), entry] }))
    setValue('')
    if (saved) notify('weightSaved')
  }

  const deleteWeight = (entry) => {
    if (window.confirm(t('confirmDelete', { name: `${entry.weight} kg` })))
      update((s) => ({ weight: s.weight.filter((w) => w.date !== entry.date) }))
  }
  const deleteSession = (session) => {
    if (window.confirm(t('confirmDelete', { name: `${label(session.muscleGroup)}, ${formatDay(session.date, lang)}` })))
      update((s) => ({ sessions: s.sessions.filter((x) => x.id !== session.id) }))
  }

  return (
    <main className="page">
      <h1 className="page-title">{t('navEvolution')}</h1>

      <WeekReport />

      <section className="card">
        <h2 className="card-title">{t('bodyWeight')}</h2>
        <form onSubmit={saveWeight} className="mb-4 flex gap-2">
          <input type="number" inputMode="decimal" step="0.1" min="20" max="400" required value={value} onChange={(e) => setValue(e.target.value)} placeholder={t('addWeight')} aria-label={t('addWeight')} className="input" />
          <button type="submit" className="btn-primary">{t('add')}</button>
        </form>
        {history.length === 0 ? (
          <p className="muted py-6 text-center">{t('noWeight')}</p>
        ) : (
          <>
            <Chart points={history.map((w) => ({ date: w.date, value: w.weight }))} color="#6366f1" unit="kg" name={t('bodyWeight')} />
            <div className="row-scroll mt-3">
              {history.slice(-8).reverse().map((w) => (
                <button key={w.date} type="button" onClick={() => deleteWeight(w)} aria-label={`${t('delete')} ${w.weight} kg`} className="chip">
                  {formatDay(w.date, lang)} : {w.weight} <span className="opacity-50">✕</span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="card">
        <h2 className="card-title">{t('progress')}</h2>
        <select value={exercise} onChange={(e) => setExercise(e.target.value)} aria-label={t('chooseExercise')} className="input mb-4">
          <option value="">{t('chooseExercise')}</option>
          {exercises.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        {progress ? (
          <Chart points={progress.points} color="#10b981" unit={progress.unit} name={t('best')} />
        ) : (
          <p className="muted py-6 text-center">{t('progressHelp')}</p>
        )}
      </section>

      <section>
        <h2 className="card-title px-1">{t('recentSessions')}</h2>
        {sessions.length === 0 && <p className="card muted py-6 text-center">{t('noSessions')}</p>}
        <div className="space-y-2">
          {[...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map((session) => (
            <div key={session.id} className="card flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{formatDay(session.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <p className="text-sm font-bold">{label(session.muscleGroup)} <span className="muted font-normal">{t('exerciseCount', { n: session.exercises.length })}</span></p>
                <p className="muted truncate">{session.exercises.map((e) => e.name).join(', ')}</p>
              </div>
              <button type="button" onClick={() => deleteSession(session)} aria-label={t('delete')} className="btn-icon -mr-2">✕</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Evolution
