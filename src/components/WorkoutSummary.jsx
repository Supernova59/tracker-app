import { Trophy } from 'lucide-react'
import { useState } from 'react'
import { CELEBRATION } from '../data/moves'
import { newId } from '../lib/nutrition'
import { cloneExercises, describeSet, sessionStats } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import MovingFigure from './MovingFigure'
import Sheet from './Sheet'

const Stat = ({ value, label }) => (
  <div>
    <dd className="wide text-2xl">{value}</dd>
    <dt className="note">{label}</dt>
  </div>
)

const WorkoutSummary = ({ session, records, onClose }) => {
  const { t, n } = useT()
  const { routines, update, notify } = useStore()
  const [name, setName] = useState('')
  const stats = sessionStats(session.exercises)

  const saveRoutine = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    update((s) => ({ routines: [...s.routines, { id: newId(), name: name.trim(), exercises: cloneExercises(session.exercises) }] }))
    notify('routineSaved')
    onClose()
  }

  return (
    <Sheet title={t('sessionSaved')} onClose={onClose} footer={<button type="button" onClick={onClose} className="btn-main w-full">{t('done')}</button>}>
      <MovingFigure move={CELEBRATION} label={t('turnFigure', { name: t('sessionSaved') })} className="h-48" />
      <dl className="mt-2 grid grid-cols-3 gap-3 text-center">
        <Stat value={n(session.minutes)} label={t('minutesLabel', { n: session.minutes })} />
        <Stat value={n(stats.sets)} label={t('setsLabel', { n: stats.sets })} />
        <Stat value={n(stats.volume)} label={t('volumeLabel')} />
      </dl>
      {records.length > 0 && (
        <div className="mt-5">
          <h3 className="band-title mb-1">{t(records.length > 1 ? 'newRecords' : 'newRecord')}</h3>
          <ul className="rows">
            {records.map((record) => (
              <li key={record.name} className="flex min-h-[2.75rem] items-center gap-2.5">
                <Trophy size={18} aria-hidden="true" className="shrink-0 text-plate-yellow" />
                <span className="flex-1">{record.name}</span>
                <b className="num">{describeSet(record.set, (v) => n(v, 2), t('at'))}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!session.routine && !routines.some((r) => r.name === name) && (
        <form onSubmit={saveRoutine} className="mt-5">
          <label className="text-sm font-semibold">
            {t('keepRoutine')}
            <span className="mt-1 flex gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('routineName')} className="input" />
              <button type="submit" disabled={!name.trim()} className="btn-soft">{t('save')}</button>
            </span>
          </label>
        </form>
      )}
    </Sheet>
  )
}

export default WorkoutSummary
