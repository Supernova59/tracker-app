// Passe un geste de profil ou de face en trois dimensions.
// Repère : x vers l'avant du bonhomme, y vers le haut (sol à 0), z vers sa droite à l'image.
import { GROUND, SIZE, skeleton } from './figure'

const SHOULDER = 12.5
const HIP = 6

const sub = (a, b) => a.map((v, i) => v - b[i])
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => {
  const length = Math.hypot(...a) || 1
  return a.map((v) => v / length)
}
const Z = [0, 0, 1]

// Écart des mains par rapport à l'axe du corps, selon ce qu'elles tiennent.
const HANDS = { barbell: 17, plates: 15, bar: 14, dumbbell: 14, hammer: 15 }

const side = (move, body) => {
  const at = ([x, y], z) => [x - 100, GROUND - y, z]
  const handZ = move.hands ?? HANDS[move.grip] ?? 14
  const hip = at(body.hips[0], 0)
  const shoulder = at(body.shoulders[0], 0)
  const limb = (l, segment, rootZ, endZ, flare, sign) => {
    // Plus le membre est plié, plus le coude ou le genou s'écarte.
    const straight = Math.hypot(l.end[0] - l.root[0], l.end[1] - l.root[1]) / (segment * 2)
    const open = Math.sqrt(Math.max(0, 1 - straight ** 2))
    return {
      root: at(l.root, sign * rootZ),
      middle: at(l.middle, sign * ((rootZ + endZ) / 2 + flare * open)),
      end: at(l.end, sign * endZ),
      ...(l.toe && { toe: at(l.toe, sign * (endZ + 1.5)) }),
    }
  }
  return {
    hip,
    shoulder,
    head: at(body.head, 0),
    forward: unit(cross(sub(shoulder, hip), Z)),
    lateral: Z,
    arms: body.arms.map((l, i) => limb(l, SIZE.arm, SHOULDER, handZ, move.flare ?? 7, i ? -1 : 1)),
    legs: body.legs.map((l, i) => limb(l, SIZE.thigh, HIP, 7, 5, i ? -1 : 1)),
  }
}

const front = (body) => {
  const at = ([x, y], forward = 0) => [forward, GROUND - y, x - 100]
  const widen = ([x, y], half) => at([100 + Math.sign(x - 100) * half, y])
  const hip = at([100, body.hips[0][1]])
  const shoulder = at([100, body.shoulders[0][1]])
  return {
    hip,
    shoulder,
    head: at(body.head),
    forward: [1, 0, 0],
    lateral: Z,
    facing: true,
    arms: body.arms.map((l) => ({ root: widen(l.root, SHOULDER), middle: at(l.middle, 2), end: at(l.end, 2) })),
    legs: body.legs.map((l) => ({ root: widen(l.root, HIP), middle: at(l.middle, 1.5), end: at(l.end), toe: plus(at(l.end), [8, -2, 0]) })),
  }
}

// Gainage latéral : le corps est tourné d'un quart de tour, un côté au-dessus de l'autre.
const stacked = (body) => {
  const flat = side({}, body)
  const spine = unit(sub(flat.shoulder, flat.hip))
  const up = unit(cross(Z, spine))
  const lift = (point, k) => plus([point[0], point[1], 0], up, k)
  const elbow = flat.arms[0].middle
  const shoulder = lift(flat.shoulder, SHOULDER)
  const hip = lift(flat.hip, HIP + 2)
  const foot = (k) => {
    const end = lift(flat.legs[0].end, k)
    const root = lift(flat.hip, k === 0 ? 2 : HIP * 2 + 2)
    return { root, middle: root.map((v, i) => (v + end[i]) / 2), end, toe: plus(end, [0, 0, 9]) }
  }
  const top = lift(flat.shoulder, SHOULDER * 2)
  return {
    hip,
    shoulder,
    head: plus(shoulder, spine, SIZE.neck),
    forward: Z,
    lateral: up,
    arms: [
      { root: lift(flat.shoulder, 0), middle: [elbow[0], elbow[1], 0], end: [elbow[0], elbow[1], SIZE.arm] },
      { root: top, middle: plus(top, [0, 1, 0], SIZE.arm), end: plus(top, [0, 1, 0], SIZE.arm * 2) },
    ],
    legs: [foot(0), foot(6)],
  }
}

export const pose3d = (move, t) => {
  const body = skeleton(move, t)
  if (move.stacked) return stacked(body)
  return move.view === 'front' ? front(body) : side(move, body)
}

// Vers où regarde l'avant d'un segment (biceps, cuisse) selon sa direction.
export const segmentForward = (pose, from, to) => {
  const direction = unit(sub(to, from))
  const hint = pose.facing || pose.forward[2] ? pose.forward : cross(pose.lateral, direction)
  const along = hint[0] * direction[0] + hint[1] * direction[1] + hint[2] * direction[2]
  const forward = plus(hint, direction, -along)
  return Math.hypot(...forward) < 0.05 ? unit(cross(pose.lateral, direction)) : unit(forward)
}

// Debout, bras un peu écartés : la pose de la carte du corps.
export const STANDING = {
  hip: [0, 58, 0],
  shoulder: [0, 96, 0],
  head: [0, 110, 0],
  forward: [1, 0, 0],
  lateral: Z,
  facing: true,
  arms: [1, -1].map((s) => ({ root: [0, 96, s * SHOULDER], middle: [-1, 77.8, s * 18], end: [1.5, 59.4, s * 22.4] })),
  legs: [1, -1].map((s) => ({ root: [0, 58, s * HIP], middle: [0.8, 31, s * 8], end: [-1, 4, s * 9.6], toe: [8, 2, s * 11.6] })),
}
