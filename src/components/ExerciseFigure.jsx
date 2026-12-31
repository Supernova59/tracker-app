import { Pause, Play, Rotate3d } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { fitBox, GROUND, SIZE, skeleton } from '../lib/figure'
import { useT } from '../useT'

const Figure3D = lazy(() => import('./Figure3D'))

const line = (...points) => points.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')
const angleOf = (from, to) => (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Position dans l'animation, de 0 à 1. En pause, on garde l'image affichée.
const useClock = (seconds, playing) => {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!playing) return
    let frame
    let last = performance.now()
    const tick = (now) => {
      const step = (now - last) / 1000 / seconds
      last = now
      setT((value) => (value + step) % 1)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [seconds, playing])
  return t
}

const GEAR = 'stroke-gear'
const GEAR_FILL = 'fill-gear'
const METAL = 'fill-muted'

const Prop = ({ prop, body, t }) => {
  const [hand, hand2] = body.arms.map((arm) => arm.end)
  const [foot, foot2] = body.legs.map((leg) => leg.end)
  const solid = { className: GEAR, strokeWidth: prop.thin ? 3 : 5 }
  switch (prop.type) {
    case 'line':
      return <polyline points={line(prop.from, prop.to)} {...solid} />
    case 'bench':
      return (
        <g className={GEAR}>
          <polyline points={line([prop.x[0], prop.y], [prop.x[1], prop.y])} strokeWidth="5" />
          <polyline points={line([prop.x[0] + 8, prop.y], [prop.x[0] + 8, GROUND])} strokeWidth="3" />
          <polyline points={line([prop.x[1] - 8, prop.y], [prop.x[1] - 8, GROUND])} strokeWidth="3" />
        </g>
      )
    case 'cable':
      return <polyline points={line(prop.from, hand)} {...solid} strokeWidth="1.5" />
    case 'roller':
      return <circle cx={foot[0] + (prop.behind ? 0 : 5)} cy={foot[1] - (prop.behind ? 6 : 3)} r="4.5" className={GEAR_FILL} stroke="none" />
    case 'pedals':
      return [foot, foot2].map((p, i) => <polyline key={i} points={line([p[0] - 6, p[1] + 5], [p[0] + 14, p[1] + 5])} {...solid} strokeWidth="3.5" />)
    case 'handles':
      return [hand, hand2].map((p, i) => <polyline key={i} points={line(prop.pivot, p)} {...solid} strokeWidth="3" />)
    case 'seat':
      return <polyline points={line([body.hips[0][0] - 9, 130], [body.hips[0][0] + 9, 130])} {...solid} />
    case 'wheel':
      return <circle cx={prop.at[0]} cy={prop.at[1]} r={prop.r} {...solid} strokeWidth="3" />
    case 'pullbar':
      return <polyline points={line([48, 14], [152, 14])} {...solid} strokeWidth="4" />
    case 'pullpoint':
      return <circle cx={hand[0]} cy={hand[1]} r="4" className={GEAR_FILL} stroke="none" />
    case 'rope': {
      // La corde passe sous les pieds pendant le saut (t = 0,75).
      const control = 72 - 118 * Math.sin(t * Math.PI * 2)
      return <path d={`M${hand[0]} ${hand[1]} C${hand[0] + 26} ${control} ${hand2[0] - 26} ${control} ${hand2[0]} ${hand2[1]}`} {...solid} strokeWidth="2" />
    }
    case 'diamond':
      return (
        <g className="stroke-muted" strokeWidth="4">
          <polyline points="160,34 169,18 178,34" />
          <polyline points="160,34 169,46 178,34" />
        </g>
      )
    default:
      return null
  }
}

const Grip = ({ type, arm, leg }) => {
  const [x, y] = arm.end
  if (type === 'barbell' || type === 'plates') {
    return (
      <g stroke="none">
        <circle cx={x} cy={y} r={type === 'plates' ? 21 : 11} className="fill-plate-blue" />
        <circle cx={x} cy={y} r="3" className="fill-surface" />
      </g>
    )
  }
  if (type === 'bar') return <circle cx={x} cy={y} r="3.5" className={METAL} stroke="none" />
  if (type === 'platform') {
    const [fx, fy] = leg.end
    return <polyline points={line([fx - 12, fy - 20], [fx + 20, fy + 12])} className={GEAR} strokeWidth="5" />
  }
  if (type !== 'hammer') return <circle cx={x} cy={y} r="6" className="fill-plate-blue" stroke="none" />
  // Prise marteau : on voit l'haltère de côté.
  return (
    <g transform={`translate(${x} ${y}) rotate(${angleOf(arm.middle, arm.end) + 90})`} stroke="none" className="fill-plate-blue">
      <rect x="-8" y="-1.5" width="16" height="3" />
      <rect x="-10" y="-5" width="5" height="10" rx="1.5" />
      <rect x="5" y="-5" width="5" height="10" rx="1.5" />
    </g>
  )
}

// Dessin d'une pose. t : 0 à 1.
export const FigureFrame = ({ move, t, label }) => {
  const body = skeleton(move, t)
  const front = move.view === 'front'
  const works = (part) => move.work.includes(part)
  const near = 'stroke-ink'
  const far = front ? near : 'stroke-far'
  const active = 'stroke-plate-red'
  const activeFar = front ? active : 'stroke-plate-red-far'

  const limb = (l, part, isFar) => {
    const on = isFar ? activeFar : active
    return (
      <g strokeWidth="7" className={isFar ? far : near}>
        <polyline points={line(l.middle, l.end)} className={part === 'leg' && works('calf') ? on : ''} />
        {l.toe && <polyline points={line(l.end, l.toe)} strokeWidth="5" />}
        <polyline points={line(l.root, l.middle)} className={works(part) ? on : ''} />
      </g>
    )
  }
  const props = move.props ?? []
  const labelled = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }

  return (
    <svg viewBox={fitBox(move)} {...labelled} fill="none" strokeLinecap="round" strokeLinejoin="round" className="w-full">
      <line x1="-40" x2="240" y1={GROUND + 3} y2={GROUND + 3} className="stroke-line" strokeWidth="2" />
      {props.filter((p) => p.type !== 'cable').map((prop, i) => <Prop key={i} prop={prop} body={body} t={t} />)}
      {limb(body.arms[1], 'arm', true)}
      {limb(body.legs[1], 'leg', true)}
      {move.grip && front && <Grip type={move.grip} arm={body.arms[1]} leg={body.legs[1]} />}
      {limb(body.legs[0], 'leg', false)}
      {front ? (
        <polygon points={line(body.shoulders[0], body.hips[0], body.hips[1], body.shoulders[1])} strokeWidth="7" className={works('torso') ? 'fill-plate-red stroke-plate-red' : 'fill-ink stroke-ink'} />
      ) : (
        <polyline points={line(body.hips[0], body.shoulders[0])} strokeWidth="11" className={works('torso') ? active : near} />
      )}
      <circle cx={body.head[0]} cy={body.head[1]} r={SIZE.head} className="fill-ink" stroke="none" />
      {props.filter((p) => p.type === 'cable').map((prop, i) => <Prop key={i} prop={prop} body={body} t={t} />)}
      {move.grip === 'barbell' && !front && <Grip type={move.grip} arm={body.arms[0]} leg={body.legs[0]} />}
      {limb(body.arms[0], 'arm', false)}
      {works('shoulder') && body.shoulders.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="6" className="fill-plate-red" stroke="none" />)}
      {move.grip && move.grip !== 'barbell' && <Grip type={move.grip} arm={body.arms[0]} leg={body.legs[0]} />}
    </svg>
  )
}

// Bonhomme animé sans commande, pour l'illustration.
export const LiveFigure = ({ move, label }) => {
  const t = useClock(move.duration ?? 3.2, !reducedMotion())
  return <FigureFrame move={move} t={t} label={label} />
}

const ExerciseFigure = ({ move, id, label }) => {
  const { t } = useT()
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const [slow, setSlow] = useState(false)
  // Téléphone sans 3D : on garde le dessin de profil.
  const [flat, setFlat] = useState(false)
  const fail = useCallback(() => setFlat(true), [])
  const position = useClock((move.duration ?? 3.2) * (slow ? 2.5 : 1), playing)
  const drawing = <div className="mx-auto aspect-[5/4] max-w-full p-2"><FigureFrame move={move} t={position} label={label} /></div>
  const round = 'flex h-11 min-w-[2.75rem] items-center justify-center rounded-full bg-surface text-sm font-bold text-ink'
  return (
    <div className="relative overflow-hidden rounded-xl bg-sunken">
      {flat ? drawing : (
        <Suspense fallback={drawing}>
          <Figure3D move={move} id={id} speed={slow ? 0.4 : 1} playing={playing} label={t('turnFigure', { name: label })} onFail={fail} />
        </Suspense>
      )}
      <div className="absolute right-2 top-2 flex flex-col gap-2">
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={t(playing ? 'pause' : 'play')} className={round}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button type="button" onClick={() => setSlow(!slow)} aria-pressed={slow} aria-label={t('slowMotion')} className={`${round} ${slow ? 'bg-ink text-surface' : ''}`}>×½</button>
      </div>
      {!flat && <p className="pointer-events-none absolute bottom-2 left-3 flex items-center gap-1.5 text-[13px] text-muted"><Rotate3d size={16} aria-hidden="true" />{t('turnHint')}</p>}
    </div>
  )
}

export default ExerciseFigure
