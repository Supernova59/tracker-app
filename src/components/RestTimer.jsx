import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { useT } from '../useT'

const format = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// Garde l'écran allumé pendant le repos : écran éteint, le téléphone suspend l'app et ne vibre pas.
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

const Countdown = ({ endsAt }) => {
  const { t } = useT()
  const { extendRest, stopRest, notify } = useStore()
  const remaining = () => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
  const [left, setLeft] = useState(remaining)

  useEffect(() => keepAwake(), [])
  useEffect(() => {
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds > 0) return
      navigator.vibrate?.([300, 150, 300])
      stopRest()
      notify('restOver')
    }
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [endsAt, stopRest, notify])

  return (
    <div role="timer" aria-label={t('rest')} className="fixed inset-x-4 z-40 mx-auto flex max-w-[448px] items-center gap-2 rounded-2xl bg-slate-900 p-2 pl-4 text-white shadow-xl dark:bg-indigo-950" style={{ bottom: 'calc(5.75rem + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))' }}>
      <span className="text-sm text-slate-300">{t('rest')}</span>
      <span className="flex-1 text-2xl font-black tabular-nums">{format(left)}</span>
      <button type="button" onClick={() => extendRest(15)} className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-bold">+15 s</button>
      <button type="button" onClick={stopRest} className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-bold">{t('skip')}</button>
    </div>
  )
}

const RestTimer = () => {
  const rest = useStore((s) => s.rest)
  return rest && <Countdown endsAt={rest.endsAt} />
}

export default RestTimer
