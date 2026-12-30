import { MOVES } from '../data/moves'
import { useT } from '../useT'
import ExerciseFigure from './ExerciseFigure'
import Modal from './Modal'

const ExerciseGuide = ({ exercise, onClose, onAdd }) => {
  const { t, label } = useT()
  const move = MOVES[exercise.id]
  return (
    <Modal title={exercise.name} onClose={onClose}>
      <ExerciseFigure move={move} label={exercise.name} playLabel={t('play')} pauseLabel={t('pause')} />
      <p className="mt-3 text-sm font-bold text-orange-700 dark:text-orange-400">{t('muscle', { name: label(exercise.muscle) })}</p>
      <h3 className="mb-1 mt-3 text-sm font-bold">{t('howTo')}</h3>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-600 dark:text-slate-300">
        {move.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <h3 className="mb-1 mt-3 text-sm font-bold">{t('avoidTitle')}</h3>
      <p className="text-sm text-gray-600 dark:text-slate-300">{move.avoid}</p>
      <p className="muted mt-3">{t('safety')}</p>
      {onAdd && <button type="button" onClick={onAdd} className="btn-success mt-4 w-full">{t('addToSession')}</button>}
    </Modal>
  )
}

export default ExerciseGuide
