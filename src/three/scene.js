import { TRAINS } from '../data/muscles'
import { pose3d } from '../lib/pose3d'
import { createGear } from './mannequin'

const WHOLE = Array.from({ length: 16 }, (_, i) => i / 16)

// Cadre le geste entier une fois pour toutes, quel que soit l'angle. small : plus petit cadre permis.
export const frameOf = (move, times = WHOLE, small = 38) => {
  const points = []
  for (const t of times) {
    const pose = pose3d(move, t)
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
    tall: Math.max(small, center[1] + 9 + margin * 0.5),
    wide: Math.max(small - 4, gear + 24, ...points.map((p) => Math.hypot(p[0] - center[0], p[2] - center[2]) + 9 + margin)),
    rise: move.rise ?? 0.14,
  }
}

// Installe un geste dans la scène : matériel, cadrage, muscles en couleur.
export const applyMove = ({ stage, body, palette, move, id, t = 0 }) => {
  const gear = createGear(move, palette)
  stage.scene.add(gear.root)
  Object.assign(stage.view, frameOf(move))
  const [main, helpers] = TRAINS[id] ?? [[], []]
  body.paint((muscle) => (main.includes(muscle) ? palette.main : helpers.includes(muscle) ? palette.helper : null))
  return { gear, pose: pose3d(move, t) }
}
