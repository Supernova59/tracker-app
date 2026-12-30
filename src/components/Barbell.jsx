import { MOMENTS } from '../lib/nutrition'
import { PLATES } from '../moments'
import { useT } from '../useT'

// La journée en barre chargée : chaque repas est un disque, large selon ses calories.
// Le collier marque l'objectif. Au-delà, la barre s'allonge et le collier recule.
const Barbell = ({ calories, goal }) => {
  const { t, n } = useT()
  const total = MOMENTS.reduce((sum, m) => sum + (calories[m] ?? 0), 0)
  const scale = Math.max(goal, total, 1)
  const summary = MOMENTS.filter((m) => calories[m] > 0).map((m) => `${t(`meal_${m}`)} ${n(calories[m])} kcal`).join(', ')

  return (
    <div role="img" aria-label={t('barbell', { total: n(total), goal: n(goal), detail: summary || t('empty') })} className="flex h-[4.5rem] items-center">
      <div className="h-2.5 w-4 rounded-l-full bg-muted" />
      <div className="h-9 w-2 rounded-sm bg-muted" />
      <div className="relative flex h-full flex-1 items-center">
        <div className="absolute inset-x-0 h-2.5 rounded-r-full bg-line" />
        {MOMENTS.map((m) => {
          const share = ((calories[m] ?? 0) / scale) * 100
          if (share <= 0) return null
          return (
            <div key={m} className="relative h-full pl-[2px]" style={{ width: `${share}%`, minWidth: 6, transition: 'width 300ms ease-out' }}>
              <div className={`plate-in num flex h-full items-center justify-center overflow-hidden rounded-[5px] text-[13px] ${PLATES[m].fill} ${PLATES[m].text}`}>
                {share > 13 && n(calories[m])}
              </div>
            </div>
          )
        })}
        <div className="absolute h-7 w-2.5 -translate-x-1/2 rounded-sm bg-ink ring-2 ring-surface" style={{ left: `${(goal / scale) * 100}%`, transition: 'left 300ms ease-out' }} />
      </div>
      <div className="w-1.5" />
    </div>
  )
}

export default Barbell
