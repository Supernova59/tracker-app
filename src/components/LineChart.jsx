import { useId, useState } from 'react'
import { formatDay, parseDay } from '../lib/dates'
import { niceTicks } from '../lib/ticks'
import { useT } from '../useT'

const W = 340
const H = 170
const PAD = { left: 38, right: 12, top: 14, bottom: 24 }

// Courbe dans le temps. Toucher un point affiche sa valeur ; sinon, on montre le dernier.
const LineChart = ({ points, unit, label, trend }) => {
  const { lang, n } = useT()
  const id = useId()
  const [active, setActive] = useState(null)
  const x0 = parseDay(points[0].date).getTime()
  const x1 = parseDay(points.at(-1).date).getTime()
  const values = points.map((p) => p.value)
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const [low, high] = [ticks[0], ticks.at(-1)]
  const px = (date) => (x1 === x0 ? (PAD.left + W - PAD.right) / 2 : PAD.left + ((parseDay(date).getTime() - x0) / (x1 - x0)) * (W - PAD.left - PAD.right))
  const py = (value) => H - PAD.bottom - ((value - low) / (high - low || 1)) * (H - PAD.top - PAD.bottom)
  const shown = points[Math.min(active ?? points.length - 1, points.length - 1)]

  const select = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * W
    let nearest = 0
    points.forEach((p, i) => {
      if (Math.abs(px(p.date) - x) < Math.abs(px(points[nearest].date) - x)) nearest = i
    })
    setActive(nearest)
  }

  return (
    <figure>
      <figcaption className="mb-1 flex items-baseline justify-between">
        <span className="wide text-2xl">{n(shown.value, 1)} <span className="text-sm">{unit}</span></span>
        <span className="note">{formatDay(shown.date, lang, { day: 'numeric', month: 'long' })}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} onPointerDown={select} onPointerMove={(e) => e.buttons && select(e)} className="w-full touch-pan-y select-none">
        <title id={id}>{`${label} : ${points.map((p) => `${formatDay(p.date, lang)} ${n(p.value, 1)} ${unit}`).join(', ')}`}</title>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={py(tick)} y2={py(tick)} className="stroke-line" />
            <text x={PAD.left - 7} y={py(tick) + 4} textAnchor="end" fontSize="11.5" className="fill-muted">{n(tick, 1)}</text>
          </g>
        ))}
        {points.length > 1 && (
          <>
            <text x={PAD.left} y={H - 5} fontSize="11.5" className="fill-muted">{formatDay(points[0].date, lang)}</text>
            <text x={W - PAD.right} y={H - 5} textAnchor="end" fontSize="11.5" className="fill-muted">{formatDay(points.at(-1).date, lang)}</text>
          </>
        )}
        {trend && <polyline points={trend.map((p) => `${px(p.date)},${py(p.value)}`).join(' ')} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-ink" />}
        {!trend && points.length > 1 && <polyline points={points.map((p) => `${px(p.date)},${py(p.value)}`).join(' ')} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-ink" />}
        {points.map((p) => (
          <circle key={p.date} cx={px(p.date)} cy={py(p.value)} r={p === shown ? 5.5 : 3.2} className={p === shown ? 'fill-plate-red' : trend ? 'fill-far' : 'fill-ink'} />
        ))}
      </svg>
    </figure>
  )
}

export default LineChart
