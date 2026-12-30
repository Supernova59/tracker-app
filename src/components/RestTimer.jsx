import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatClock } from '../lib/dates'
import { isAway, scheduleRestAlert } from '../lib/native'
import { useStore } from '../store'
import { useT } from '../useT'

// Garde l'écran allumé pendant le repos, tant que l'app est affichée.
const keepAwake = () => {
  let lock = null
  let released = false
  navigator.wakeLock
    ?.request('screen')
    .then((sentinel) => {
      lock = sentinel
      if (released) lock.release()
    })
    .catch(() => {})
  return () => {
    released = true
    lock?.release().catch(() => {})
  }
}

const Countdown = ({ endsAt, total }) => {
  const { t } = useT()
  const { extendRest, stopRest, notify } = useStore()
  const [left, setLeft] = useState(() => (endsAt - Date.now()) / 1000)

  useEffect(() => keepAwake(), [])
  useEffect(() => {
    scheduleRestAlert(endsAt, t('restOverTitle'), t('restOver'))
    const timer = setInterval(() => {
      const seconds = (endsAt - Date.now()) / 1000
      setLeft(seconds)
      // App en arrière-plan : la notification prévient. L'arrêter ici l'annulerait.
      if (seconds > 0 || isAway()) return
      stopRest()
      // Fini depuis un moment : la notification a déjà prévenu.
      if (seconds < -3) return
      navigator.vibrate?.([300, 150, 300])
      notify('restOver')
    }, 250)
    return () => clearInterval(timer)
  }, [endsAt, stopRest, notify, t])

  const shown = Math.max(0, Math.ceil(left))
  return (
    <div role="timer" aria-label={t('rest')} className="fixed inset-x-0 z-40 mx-auto max-w-[520px] overflow-hidden bg-ink text-surface" style={{ bottom: 'calc(4.1rem + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))' }}>
      <div aria-hidden="true" className="h-1.5 bg-plate-green" style={{ width: `${Math.max(0, Math.min(1, left / total)) * 100}%`, transition: 'width 250ms linear' }} />
      <div className="flex items-center gap-2 py-1.5 pl-4 pr-1">
        <span className="text-sm">{t('rest')}</span>
        <span className="wide flex-1 text-2xl tabular-nums">{formatClock(shown)}</span>
        <button type="button" onClick={() => extendRest(15)} className="min-h-[2.75rem] rounded-lg px-3 text-sm font-bold">+15 s</button>
        <button type="button" onClick={stopRest} aria-label={t('skipRest')} className="flex h-11 w-11 items-center justify-center"><X size={22} /></button>
      </div>
    </div>
  )
}

const RestTimer = () => {
  const rest = useStore((s) => s.rest)
  return rest && <Countdown endsAt={rest.endsAt} total={rest.total} />
}

export default RestTimer
