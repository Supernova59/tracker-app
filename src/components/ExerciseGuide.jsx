import { MOVES } from '../data/moves'
import { TRAINS } from '../data/muscles'
import { useT } from '../useT'
import ExerciseFigure from './ExerciseFigure'
import Sheet from './Sheet'

const ExerciseGuide = ({ exercise, onClose, onAdd }) => {
  const { t } = useT()
  const move = MOVES[exercise.id]
  return (
    <Sheet title={exercise.name} onClose={onClose} footer={onAdd && <button type="button" onClick={onAdd} className="btn-main w-full">{t('addToSession')}</button>}>
      <ExerciseFigure move={move} id={exercise.id} label={exercise.name} />
      <dl className="mt-3 grid gap-1.5 text-sm">
        {TRAINS[exercise.id].map((muscles, helping) => muscles.length > 0 && (
          <div key={helping} className="flex items-baseline gap-2">
            <dt className="flex shrink-0 items-center gap-2 text-muted"><span aria-hidden="true" className={`h-3 w-3 rounded-sm ${helping ? 'bg-plate-red/45' : 'bg-plate-red'}`} />{t(helping ? 'helpingMuscles' : 'mainMuscles')}</dt>
            <dd className="font-semibold">{muscles.map((m) => t(`muscle_${m}`)).join(', ')}</dd>
          </div>
        ))}
      </dl>
      <h3 className="band-title mb-1 mt-4">{t('howTo')}</h3>
      <ol className="list-decimal space-y-1.5 pl-5">
        {move.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <h3 className="band-title mb-1 mt-4">{t('avoidTitle')}</h3>
      <p>{move.avoid}</p>
      <p className="note mt-4">{t('safety')}</p>
    </Sheet>
  )
}

export default ExerciseGuide
