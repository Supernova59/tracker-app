import { useEffect, useState } from 'react'
import { GROUND, SIZE, skeleton } from '../lib/figure'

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

const Prop = ({ prop, body, t }) => {
  const [hand, hand2] = body.arms.map((arm) => arm.end)
  const [foot, foot2] = body.legs.map((leg) => leg.end)
  const solid = { className: 'stroke-slate-300 dark:stroke-slate-600', strokeWidth: prop.thin ? 3 : 5 }
  switch (prop.type) {
    case 'line':
      return <polyline points={line(prop.from, prop.to)} {...solid} />
    case 'bench':
      return (
        <g {...solid}>
          <polyline points={line([prop.x[0], prop.y], [prop.x[1], prop.y])} strokeWidth="5" />
          <polyline points={line([prop.x[0] + 8, prop.y], [prop.x[0] + 8, GROUND])} strokeWidth="3" />
          <polyline points={line([prop.x[1] - 8, prop.y], [prop.x[1] - 8, GROUND])} strokeWidth="3" />
        </g>
      )
    case 'cable':
      return <polyline points={line(prop.from, hand)} {...solid} strokeWidth="1.5" />
    case 'roller':
      return <circle cx={foot[0] + (prop.behind ? 0 : 5)} cy={foot[1] - (prop.behind ? 6 : 3)} r="4.5" className="fill-slate-300 dark:fill-slate-600" stroke="none" />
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
      return <circle cx={hand[0]} cy={hand[1]} r="4" className="fill-slate-300 dark:fill-slate-600" stroke="none" />
    case 'rope': {
      // La corde passe sous les pieds pendant le saut (t = 0,75).
      const control = 72 - 118 * Math.sin(t * Math.PI * 2)
      return <path d={`M${hand[0]} ${hand[1]} C${hand[0] + 26} ${control} ${hand2[0] - 26} ${control} ${hand2[0]} ${hand2[1]}`} {...solid} strokeWidth="2" />
    }
    case 'diamond':
      return (
        <g className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="4">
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
  const metal = 'fill-slate-500 dark:fill-slate-400'
  if (type === 'barbell' || type === 'plates') {
    const r = type === 'plates' ? 21 : 11
    return (
      <g stroke="none">
        <circle cx={x} cy={y} r={r} className={`${metal} opacity-60`} />
        <circle cx={x} cy={y} r="3" className="fill-slate-700 dark:fill-slate-200" />
      </g>
    )
  }
  if (type === 'bar') return <circle cx={x} cy={y} r="3.5" className={metal} stroke="none" />
  if (type === 'platform') {
    const [fx, fy] = leg.end
    return <polyline points={line([fx - 12, fy - 20], [fx + 20, fy + 12])} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="5" />
  }
  // Haltère : on le voit de côté en prise marteau, de bout sinon.
  const turn = angleOf(arm.middle, arm.end) + (type === 'hammer' ? 90 : 0)
  return type === 'hammer' ? (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} stroke="none" className={metal}>
      <rect x="-8" y="-1.5" width="16" height="3" />
      <rect x="-10" y="-5" width="5" height="10" rx="1.5" />
      <rect x="5" y="-5" width="5" height="10" rx="1.5" />
    </g>
  ) : (
    <circle cx={x} cy={y} r="6" className={metal} stroke="none" />
  )
}

// Dessin d'une pose. t : 0 à 1.
export const FigureFrame = ({ move, t, label }) => {
  const body = skeleton(move, t)
  const front = move.view === 'front'
  const works = (part) => move.work.includes(part)
  const near = 'stroke-slate-700 dark:stroke-slate-200'
  const far = front ? near : 'stroke-slate-400 dark:stroke-slate-500'
  const active = 'stroke-orange-500'
  const activeFar = front ? active : 'stroke-orange-300 dark:stroke-orange-800'

  const limb = (l, part, isFar) => (
    <g strokeWidth="7" className={isFar ? far : near}>
      <polyline points={line(l.middle, l.end)} />
      {l.toe && <polyline points={line(l.end, l.toe)} strokeWidth="5" />}
      <polyline points={line(l.root, l.middle)} className={works(part) ? (isFar ? activeFar : active) : ''} />
    </g>
  )
  const behind = (move.props ?? []).filter((p) => p.type !== 'cable')
  const cables = (move.props ?? []).filter((p) => p.type === 'cable')

  return (
    <svg viewBox="0 -12 200 168" role="img" aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round" className="w-full">
      <line x1="10" x2="190" y1={GROUND + 3} y2={GROUND + 3} className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
      {behind.map((prop, i) => <Prop key={i} prop={prop} body={body} t={t} />)}
      {limb(body.arms[1], 'arm', true)}
      {limb(body.legs[1], 'leg', true)}
      {move.grip && front && <Grip type={move.grip} arm={body.arms[1]} leg={body.legs[1]} />}
      {limb(body.legs[0], 'leg', false)}
      {front ? (
        <polygon points={line(body.shoulders[0], body.hips[0], body.hips[1], body.shoulders[1])} strokeWidth="7" className={works('torso') ? 'fill-orange-500 stroke-orange-500' : 'fill-slate-700 stroke-slate-700 dark:fill-slate-200 dark:stroke-slate-200'} />
      ) : (
        <polyline points={line(body.hips[0], body.shoulders[0])} strokeWidth="11" className={works('torso') ? active : near} />
      )}
      <circle cx={body.head[0]} cy={body.head[1]} r={SIZE.head} className="fill-slate-700 dark:fill-slate-200" stroke="none" />
      {cables.map((prop, i) => <Prop key={i} prop={prop} body={body} t={t} />)}
      {move.grip === 'barbell' && !front && <Grip type={move.grip} arm={body.arms[0]} leg={body.legs[0]} />}
      {limb(body.arms[0], 'arm', false)}
      {works('shoulder') && body.shoulders.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="6" className="fill-orange-500" stroke="none" />)}
      {move.grip && move.grip !== 'barbell' && <Grip type={move.grip} arm={body.arms[0]} leg={body.legs[0]} />}
    </svg>
  )
}

const ExerciseFigure = ({ move, label, playLabel, pauseLabel }) => {
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const t = useClock(move.duration ?? 3.2, playing)
  return (
    <div className="relative rounded-2xl bg-gray-50 p-2 dark:bg-slate-950">
      <FigureFrame move={move} t={t} label={label} />
      <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? pauseLabel : playLabel} className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xs text-slate-600 shadow dark:bg-slate-800 dark:text-slate-200">
        {playing ? '❚❚' : '▶'}
      </button>
    </div>
  )
}

export default ExerciseFigure
