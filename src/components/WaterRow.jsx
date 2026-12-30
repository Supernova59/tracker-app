import { useStore } from '../store'
import { useT } from '../useT'

const GOAL = 8

// Huit verres à toucher. Toucher le dernier rempli le vide.
const WaterRow = ({ date }) => {
  const { t, n } = useT()
  const glasses = useStore((s) => s.water[date] || 0)
  const update = useStore((s) => s.update)
  const shown = Math.max(GOAL, glasses >= GOAL ? glasses + 1 : GOAL)
  const setGlasses = (count) => update((s) => ({ water: { ...s.water, [date]: count } }))

  return (
    <section className="band">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="band-title">{t('water')}</h2>
        <span className="note">{t('liters', { n: n(glasses * 0.25, 2) })}</span>
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: Math.min(shown, 12) }, (_, i) => {
          const full = i < glasses
          return (
            <button key={i} type="button" onClick={() => setGlasses(glasses === i + 1 ? i : i + 1)} aria-pressed={full} aria-label={t('glass', { n: i + 1 })} className="flex h-12 flex-1 items-end justify-center">
              <svg viewBox="0 0 24 32" aria-hidden="true" className="h-10 w-full max-w-[2rem]">
                {full && <path d="M4.2 9h15.6l-1.6 19H5.8z" className="fill-plate-blue" />}
                <path d="M3 3h18l-2.2 26H5.2z" fill="none" strokeWidth="2.2" strokeLinejoin="round" className={full ? 'stroke-plate-blue' : 'stroke-gear'} />
              </svg>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default WaterRow
