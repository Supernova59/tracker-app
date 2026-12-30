import { Search } from 'lucide-react'
import { useState } from 'react'
import { exercisesDB } from '../data/exercises'
import { MOVES } from '../data/moves'
import { matches, normalize } from '../lib/text'
import { GROUPS, performedExercises } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import { FigureFrame } from './ExerciseFigure'

// Liste filtrable des exercices. onCustom : autorise un nom libre.
const ExerciseList = ({ onPick, onCustom, action }) => {
  const { t, label } = useT()
  const sessions = useStore((s) => s.sessions)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(null)
  const text = query.trim()
  const visible = exercisesDB.filter((e) => (!group || GROUPS[group].includes(e.muscle)) && matches(e.name, text))
  const known = new Set(exercisesDB.map((e) => normalize(e.name)))
  const own = onCustom ? performedExercises(sessions).filter((name) => !known.has(normalize(name)) && !group && matches(name, text)) : []
  const canCreate = onCustom && text && ![...known, ...own.map(normalize)].includes(normalize(text))

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 space-y-3 bg-surface px-4 pb-3">
        <label className="relative block">
          <Search size={18} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchExercise')} aria-label={t('searchExercise')} className="input pl-10" />
        </label>
        <div className="scroll-x">
          {[null, ...Object.keys(GROUPS)].map((g) => (
            <button key={g ?? 'all'} type="button" onClick={() => setGroup(g)} aria-pressed={g === group} className={`chip ${g === group ? 'chip-on' : ''}`}>{g ? label(g) : t('allGroups')}</button>
          ))}
        </div>
      </div>
      <ul className="rows">
        {canCreate && (
          <li><button type="button" onClick={() => onCustom(text)} className="min-h-[3.5rem] w-full text-left font-semibold text-link">{t('addCustom', { name: text })}</button></li>
        )}
        {own.map((name) => (
          <li key={name}><button type="button" onClick={() => onCustom(name)} className="min-h-[3.5rem] w-full text-left font-semibold">{name}</button></li>
        ))}
        {visible.map((exercise) => (
          <li key={exercise.id} className="flex items-center gap-2">
            <button type="button" onClick={() => onPick(exercise)} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
              <span className="w-[5.5rem] shrink-0 rounded-lg bg-sunken p-1"><FigureFrame move={MOVES[exercise.id]} t={0.4} /></span>
              <span className="min-w-0">
                <span className="block font-semibold leading-snug">{exercise.name}</span>
                <span className="note">{label(exercise.muscle)}</span>
              </span>
            </button>
            {action?.(exercise)}
          </li>
        ))}
      </ul>
      {visible.length + own.length === 0 && !canCreate && <p className="note py-6">{t('noResult')}</p>}
    </>
  )
}

export default ExerciseList
