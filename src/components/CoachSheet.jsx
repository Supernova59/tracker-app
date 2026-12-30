import { Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MOVES } from '../data/moves'
import { TRAINS } from '../data/muscles'
import { composeWorkout, GEARS } from '../lib/coach'
import { describeSets, findExercise, lastSetsFor } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import { FigureFrame } from './ExerciseFigure'
import ExerciseGuide from './ExerciseGuide'
import Sheet from './Sheet'

const TIMES = [15, 30, 45, 60]

const CoachSheet = ({ today, onStart, onClose }) => {
  const { t, n } = useT()
  const { sessions, coach, restSeconds, update } = useStore()
  const [seed, setSeed] = useState(0)
  const [guide, setGuide] = useState(null)
  const { minutes, gear } = coach
  const plan = useMemo(() => composeWorkout({ sessions, today, minutes, gear, rest: restSeconds, seed }), [sessions, today, minutes, gear, restSeconds, seed])
  const set = (change) => {
    setSeed(0)
    update({ coach: { ...coach, ...change } })
  }

  // Sa dernière performance si elle existe, sinon les muscles travaillés.
  const detailOf = (exercise) => {
    const last = lastSetsFor(sessions, exercise.name)
    return last ? t('lastTime', { sets: describeSets(last, (v) => n(v, 2), t('at')) }) : TRAINS[exercise.id][0].map((m) => t(`muscle_${m}`)).join(', ')
  }

  return (
    <Sheet
      title={t('composeTitle')}
      onClose={onClose}
      tall
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={() => setSeed(seed + 1)} className="btn-soft flex-1"><Shuffle size={18} aria-hidden="true" />{t('another')}</button>
          <button type="button" onClick={() => onStart({ name: t('customWorkout'), exercises: plan.exercises })} className="btn-main flex-1">{t('begin')}</button>
        </div>
      }
    >
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{t('timeAvailable')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {TIMES.map((value) => <button key={value} type="button" onClick={() => set({ minutes: value })} aria-pressed={minutes === value} className={`chip px-1 ${minutes === value ? 'chip-on' : ''}`}>{value} min</button>)}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="mb-1.5 text-sm font-semibold">{t('gearAvailable')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {GEARS.map((value) => <button key={value} type="button" onClick={() => set({ gear: value })} aria-pressed={gear === value} className={`chip whitespace-normal px-1 leading-tight ${gear === value ? 'chip-on' : ''}`}>{t(`gear_${value}`)}</button>)}
        </div>
        {gear === 'none' && <p className="note mt-2">{t('gearNoneHint')}</p>}
      </fieldset>

      <p className="mt-5 text-sm" role="status">
        <b>{t('planSummary', { n: plan.exercises.length, minutes: plan.minutes })}</b>{' '}
        {t('planMuscles', { list: plan.muscles.map((m) => t(`muscle_${m}`).toLowerCase()).join(', ') })}
      </p>
      {plan.tired.length > 0 && <p className="mt-2 rounded-lg bg-sunken p-3 text-sm">{t('planTired', { list: plan.tired.map((m) => t(`muscle_${m}`).toLowerCase()).join(', ') })}</p>}
      <ul className="rows mt-2">
        {plan.exercises.map(({ name }) => {
          const exercise = findExercise(name)
          return (
            <li key={name}>
              <button type="button" onClick={() => setGuide(exercise)} aria-label={t('showMoveOf', { name })} className="flex w-full items-center gap-3 py-2 text-left">
                <span className="w-20 shrink-0 rounded-lg bg-sunken p-1"><FigureFrame move={MOVES[exercise.id]} t={0.5} /></span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{name}</span>
                  <span className="note">{detailOf(exercise)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="note mt-3">{t('coachNote')}</p>
      {guide && <ExerciseGuide exercise={guide} onClose={() => setGuide(null)} />}
    </Sheet>
  )
}

export default CoachSheet
