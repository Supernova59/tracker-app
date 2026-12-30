import { useEffect, useRef } from 'react'
import { TRAINS } from '../data/muscles'
import { pose3d } from '../lib/pose3d'
import { createGear, createMannequin } from '../three/mannequin'
import { createStage, readPalette } from '../three/stage'
import { useOrbit } from '../three/useOrbit'

const NOTHING = [[], []]

// Cadre le geste entier une fois pour toutes, quel que soit l'angle.
const frameOf = (move) => {
  const points = []
  for (let i = 0; i < 16; i += 1) {
    const pose = pose3d(move, i / 16)
    points.push(pose.head, pose.hip, ...pose.arms.flatMap((a) => [a.middle, a.end]), ...pose.legs.flatMap((l) => [l.middle, l.end]))
  }
  const range = (k) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))]
  const [x, y, z] = [range(0), range(1), range(2)]
  const middle = ([low, high]) => (low + high) / 2
  const center = [middle(x), Math.max(0, y[0] - 6) / 2 + (y[1] + 8) / 2, middle(z)]
  const margin = move.margin ?? 0
  const gear = { barbell: 12, plates: 16 }[move.grip] ?? 0
  return {
    center,
    tall: Math.max(38, center[1] + 9 + margin * 0.5),
    wide: Math.max(34, gear + 24, ...points.map((p) => Math.hypot(p[0] - center[0], p[2] - center[2]) + 9 + margin)),
    rise: move.rise ?? 0.14,
  }
}

const Figure3D = ({ move, id, speed = 1, playing = true, label, onFail }) => {
  const canvas = useRef(null)
  const state = useRef({ t: 0, speed, playing })
  const orbit = useOrbit(move.view === 'front' ? 1.05 : 0.55)

  useEffect(() => {
    Object.assign(state.current, { speed, playing })
  }, [speed, playing])

  useEffect(() => {
    const palette = readPalette()
    let stage
    try {
      stage = createStage(canvas.current, palette)
    } catch {
      onFail?.()
      return
    }
    const body = createMannequin(palette)
    const gear = createGear(move, palette)
    stage.scene.add(body.root, gear.root)
    Object.assign(stage.view, frameOf(move))
    const [main, helpers] = TRAINS[id] ?? NOTHING
    body.paint((muscle) => (main.includes(muscle) ? palette.main : helpers.includes(muscle) ? palette.helper : null))
    const stop = stage.run((seconds) => {
      const s = state.current
      if (s.playing) s.t = (s.t + (seconds * s.speed) / (move.duration ?? 3.2)) % 1
      const pose = pose3d(move, s.t)
      body.update(pose)
      gear.update(pose, s.t)
      stage.view.angle = orbit.step(s.playing ? seconds : 0)
    })
    return () => {
      stop()
      body.dispose()
      gear.dispose()
      stage.dispose()
    }
  }, [move, id, onFail, orbit])

  return (
    <div {...orbit.handlers} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={360} aria-valuenow={0} className="cursor-grab touch-pan-y select-none rounded-xl active:cursor-grabbing">
      <canvas ref={canvas} aria-hidden="true" className="block aspect-[5/4] max-h-[34dvh] w-full" />
    </div>
  )
}

export default Figure3D
