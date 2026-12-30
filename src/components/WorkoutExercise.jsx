import { Check, Ellipsis, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { MOVES } from '../data/moves'
import { emptySet, fieldsFor, findExercise } from '../lib/workout'
import { useT } from '../useT'
import { FigureFrame } from './ExerciseFigure'
import NextTarget from './NextTarget'
import Sheet from './Sheet'

const UNIT = { minutes: 'min', seconds: 's', weight: 'kg', reps: 'reps' }

// Nombre décimal saisi librement : on garde le texte tel quel pendant la frappe.
const NumberInput = ({ value, onChange, label }) => {
  const [text, setText] = useState(null)
  return (
    <input
      type="text"
      inputMode="decimal"
      placeholder="0"
      aria-label={label}
      value={text ?? (value ? String(value).replace('.', ',') : '')}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const next = e.target.value.replace(/[^\d.,]/g, '')
        setText(next)
        onChange(Math.min(9999, Number(next.replace(',', '.')) || 0))
      }}
      onBlur={() => setText(null)}
      className="input num flex-1 px-1 text-center text-lg"
    />
  )
}

const WorkoutExercise = ({ exercise, sessions, first, last, onChange, onDone, onMove, onRemove, onGuide }) => {
  const { t } = useT()
  const [menu, setMenu] = useState(false)
  const known = findExercise(exercise.name)
  const fields = fieldsFor(exercise.name)
  const setSets = (sets) => onChange({ ...exercise, sets })
  const editSet = (index, change) => setSets(exercise.sets.map((set, i) => (i === index ? { ...set, ...change } : set)))

  const toggle = (index) => {
    const done = !exercise.sets[index].done
    editSet(index, { done })
    if (done) onDone()
  }
  const choose = (action) => () => {
    setMenu(false)
    action()
  }

  return (
    <section aria-label={exercise.name} data-testid="exercise" className="band">
      <div className="flex items-start gap-3">
        {known && (
          <button type="button" onClick={() => onGuide(known)} aria-label={t('showMove')} className="w-24 shrink-0 rounded-lg bg-sunken p-1"><FigureFrame move={MOVES[known.id]} t={0.4} /></button>
        )}
        <div className="min-w-0 flex-1 pt-1">
          <h2 className="band-title mb-1">{exercise.name}</h2>
          <NextTarget exercise={exercise} sessions={sessions} onApply={(sets) => setSets(sets.map((s) => ({ ...s })))} />
        </div>
        <button type="button" onClick={() => setMenu(true)} aria-label={t('exerciseOptions', { name: exercise.name })} className="btn-icon -mr-2 -mt-1"><Ellipsis size={20} /></button>
      </div>

      <div className="mt-3 space-y-2">
        <div aria-hidden="true" className="note flex gap-2 text-center">
          <span className="w-5" />
          {fields.map((field) => <span key={field} className="flex-1">{t(UNIT[field])}</span>)}
          <span className="w-12" />
        </div>
        {exercise.sets.map((set, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="num w-5 text-center text-muted">{index + 1}</span>
            {fields.map((field) => (
              <NumberInput key={field} label={t('setField', { n: index + 1, unit: t(UNIT[field]) })} value={set[field]} onChange={(value) => editSet(index, { [field]: value })} />
            ))}
            <button type="button" onClick={() => toggle(index)} disabled={!fields.some((field) => set[field])} aria-pressed={Boolean(set.done)} aria-label={t('setDone', { n: index + 1 })} className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${set.done ? 'bg-plate-green text-on-plate' : 'border-2 border-line text-muted'}`}><Check size={24} strokeWidth={3} /></button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {/* Une nouvelle série reprend la précédente : souvent la même charge. */}
        <button type="button" onClick={() => setSets([...exercise.sets, { ...(exercise.sets.at(-1) ?? emptySet()), done: false }])} className="btn-text -ml-2 text-sm"><Plus size={16} />{t('addSet')}</button>
        {exercise.sets.length > 1 && (
          <button type="button" onClick={() => setSets(exercise.sets.slice(0, -1))} className="btn-text text-sm"><Minus size={16} />{t('removeSet')}</button>
        )}
      </div>

      {menu && (
        <Sheet title={exercise.name} onClose={() => setMenu(false)}>
          <div className="flex flex-col items-start">
            {known && <button type="button" onClick={choose(() => onGuide(known))} className="btn-text -ml-2">{t('showMove')}</button>}
            {!first && <button type="button" onClick={choose(() => onMove(-1))} className="btn-text -ml-2">{t('moveUp')}</button>}
            {!last && <button type="button" onClick={choose(() => onMove(1))} className="btn-text -ml-2">{t('moveDown')}</button>}
            <button type="button" onClick={choose(onRemove)} className="btn-text -ml-2">{t('removeExercise')}</button>
          </div>
        </Sheet>
      )}
    </section>
  )
}

export default WorkoutExercise
