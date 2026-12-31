import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { MUSCLES } from '../data/muscles'
import { muscleState, WEEKLY_SETS } from '../lib/coach'
import { useT } from '../useT'

const BodyMap = lazy(() => import('./BodyMap'))
const DOTS = { ready: 'bg-plate-green', recovering: 'bg-plate-yellow', tired: 'bg-plate-red' }

const BodyBand = ({ sessions, today, onCompose }) => {
  const { t, n } = useT()
  const state = useMemo(() => muscleState(sessions, today), [sessions, today])
  const [selected, setSelected] = useState(null)
  const [flat, setFlat] = useState(false)
  const fail = useCallback(() => setFlat(true), [])
  const detail = selected && state[selected]
  const ready = MUSCLES.filter((m) => state[m].status === 'ready').length

  return (
    <section className="band">
      <h2 className="band-title">{t('yourBody')}</h2>
      <p className="note">{t('bodyHint')}</p>
      <div className="relative -mx-4 mt-1">
        {flat ? null : (
          <Suspense fallback={<div className="h-[21rem]" />}>
            <BodyMap state={state} selected={selected} onSelect={setSelected} label={t('turnBody')} onFail={fail} />
          </Suspense>
        )}
        {!flat && (
          <ul aria-hidden="true" className="pointer-events-none absolute left-4 top-3 space-y-1.5 text-[13px]">
            {Object.keys(DOTS).map((status) => <li key={status} className="flex items-center gap-2"><span className={`h-3 w-3 rounded-sm ${DOTS[status]}`} />{t(`status_${status}`)}</li>)}
          </ul>
        )}
      </div>
      <div className="scroll-x" role="group" aria-label={t('muscles')}>
        {MUSCLES.map((muscle) => (
          <button key={muscle} type="button" onClick={() => setSelected(selected === muscle ? null : muscle)} aria-pressed={selected === muscle} className={`chip relative flex items-center gap-2 ${selected === muscle ? 'chip-on' : ''}`}>
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${DOTS[state[muscle].status]}`} />
            {t(`muscle_${muscle}`)}
            <span className="sr-only">{t(`status_${state[muscle].status}`)}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-[2.6rem] text-sm">
        {detail ? (
          <>
            <b>{t(`muscle_${selected}`)} : {t(`status_${detail.status}`).toLowerCase()}.</b>{' '}
            {detail.last === null ? t('muscleNever') : detail.last === 0 ? t('muscleToday') : t('muscleLast', { n: detail.last })}{' '}
            {t('muscleWeek', { sets: n(detail.week, 1), goal: WEEKLY_SETS })}
          </>
        ) : t('bodySummary', { n: ready, total: MUSCLES.length })}
      </p>
      <button type="button" onClick={onCompose} className="btn-main mt-3 w-full">{t('composeWorkout')}</button>
    </section>
  )
}

export default BodyBand
