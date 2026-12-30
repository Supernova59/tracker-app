import { MOVES } from '../data/moves'
import { useT } from '../useT'
import ExerciseFigure from './ExerciseFigure'
import Sheet from './Sheet'

const ExerciseGuide = ({ exercise, onClose, onAdd }) => {
  const { t, label } = useT()
  const move = MOVES[exercise.id]
  return (
    <Sheet title={exercise.name} onClose={onClose} footer={onAdd && <button type="button" onClick={onAdd} className="btn-main w-full">{t('addToSession')}</button>}>
      <ExerciseFigure move={move} label={exercise.name} playLabel={t('play')} pauseLabel={t('pause')} />
      <p className="mt-3 flex items-center gap-2 text-sm">
        <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-plate-red" />
        {t('muscle', { name: label(exercise.muscle).toLowerCase() })}
      </p>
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
