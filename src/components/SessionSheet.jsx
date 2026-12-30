import { formatDay } from '../lib/dates'
import { cloneExercises, describeSets, sessionStats } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import Sheet from './Sheet'

const SessionSheet = ({ session, onClose, onRepeat }) => {
  const { t, n, lang, label } = useT()
  const { workout, update, updateWithUndo } = useStore()
  const stats = sessionStats(session.exercises)

  const repeat = () => {
    update({ workout: { startedAt: Date.now(), name: session.routine ?? null, exercises: cloneExercises(session.exercises) } })
    onRepeat()
  }
  const remove = () => {
    onClose()
    updateWithUndo((s) => ({ sessions: s.sessions.filter((x) => x.id !== session.id) }), 'sessionDeleted')
  }

  return (
    <Sheet title={session.routine ?? label(session.muscleGroup)} onClose={onClose} footer={!workout && <button type="button" onClick={repeat} className="btn-main w-full">{t('repeatSession')}</button>}>
      <p className="note first-letter:uppercase">{formatDay(session.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <p className="mt-1">
        {[session.minutes && t('minutesCount', { n: session.minutes }), t('setsCount', { n: stats.sets }), stats.volume > 0 && t('volumeCount', { n: n(stats.volume) })].filter(Boolean).join(', ')}
      </p>
      <ul className="rows mt-3">
        {session.exercises.map((exercise, i) => (
          <li key={exercise.id ?? i} className="py-2.5">
            <p className="font-semibold">{exercise.name}</p>
            <p className="note">{describeSets(exercise.sets, (v) => n(v, 2), t('at'))}</p>
          </li>
        ))}
      </ul>
      <button type="button" onClick={remove} className="btn-text -ml-2 mt-2">{t('deleteSession')}</button>
    </Sheet>
  )
}

export default SessionSheet
