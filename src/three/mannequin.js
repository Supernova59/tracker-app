import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, Matrix4, Mesh, MeshStandardMaterial, Vector3,
} from 'three'
import { MUSCLES } from '../data/muscles'
import { segmentForward } from '../lib/pose3d'
import { sculpt } from './flesh'

const tube = new CylinderGeometry(1, 1, 1, 24)
const box = new BoxGeometry(1, 1, 1)
const vector = (p) => new Vector3(p[0], p[1], p[2])

// Oriente un groupe : y suit le segment, x regarde vers l'avant.
const basis = new Matrix4()
const orient = (group, from, to, forward) => {
  const y = vector(to).sub(vector(from)).normalize()
  const x = vector(forward)
  x.addScaledVector(y, -x.dot(y)).normalize()
  basis.makeBasis(x, y, new Vector3().crossVectors(x, y))
  group.quaternion.setFromRotationMatrix(basis)
  group.position.copy(vector(from))
}

// Formes d'un segment : [muscle ou null, centre x y z, rayons x y z, rotation éventuelle].
// Elles sont fondues ensemble par sculpt(). Mêmes longueurs que le bonhomme en 2D.
const both = ([muscle, x, y, z, ...rest]) => [[muscle, x, y, z, ...rest], [muscle, x, y, -z, ...rest]]
const TORSO = [
  [null, 0, -1.5, 0, 5.6, 6.6, 8.2],
  [null, 0, 11, 0, 5, 13, 7.6],
  [null, 0, 26, 0, 6, 11.5, 9.6],
  [null, -0.6, 36.6, 0, 3.4, 3.4, 9.5],
  [null, -0.8, 42, 0, 3, 8, 3.1],
  ...both(['glutes', -3.2, -3, 4, 4.7, 6, 4.8]),
  ...both(['chest', 3.3, 28.6, 3.3, 3.2, 4.2, 3.9]),
  ...both(['chest', 3, 29.8, 6.4, 3.1, 4.4, 4.2]),
  ...both(['chest', 2.1, 33.2, 4.8, 3.1, 3.6, 5]),
  ...both(['chest', 1.6, 31.6, 9.2, 2.9, 3.4, 2.8]),
  ...both(['lats', -2.4, 23.4, 6.4, 4.5, 10.8, 4.7]),
  ...both(['traps', -3.2, 33, 3.2, 3.2, 8.4, 4]),
  ...both(['traps', -1.4, 40, 4, 2, 3.2, 4.6]),
  ...both(['lowerBack', -3.6, 9, 2.4, 2.4, 8.6, 2.6]),
  ...[[21.2, 2.5, 3.9], [16.4, 2.5, 3.8], [11.6, 2.5, 3.5], [4.8, 4.6, 3.5]].flatMap(([y, ry, x]) => both(['abs', x, y, 2.25, 1.9, ry, 2.4])),
  ...both([null, 1.2, 10.5, 5.4, 3.5, 9, 3]),
]
const UPPER_ARM = [
  ['shoulders', 0, 1.8, 0, 4.3, 6.2, 4.3],
  [null, 0, 11, 0, 2.2, 9, 2.2],
  ['biceps', 1.35, 11.4, 0, 2.3, 6.6, 2.5],
  ['triceps', -1.35, 10.4, 0, 2.6, 8, 2.8],
  [null, 0, 18.6, 0, 2.15, 3, 2.2],
]
const FOREARM = [
  ['forearms', 0, 5.6, 0, 2.6, 6.8, 2.8],
  [null, 0, 11, 0, 1.6, 9, 1.9],
]
const HAND = [
  [null, 0, 2, 0, 1.5, 3, 2.3],
  [null, 0.6, 4.6, 0, 1.3, 2.6, 2],
]
const THIGH = [
  [null, 0, 4, 0, 5.2, 7.4, 5.7],
  ['quads', 1.8, 12.2, 0.5, 4.3, 13.8, 5.3],
  ['quads', 1.9, 21.4, -1.9, 2.5, 4.6, 2.3],
  ['quads', 1.9, 19.6, 2, 2.5, 5, 2.4],
  ['hamstrings', -2, 13, 0, 4, 12.8, 4.8],
  [null, 0.7, 27, 0, 3, 3.9, 3.1],
]
const SHIN = [
  [null, 0.6, 12, 0, 2.3, 15, 2.5],
  ['calves', -1.5, 8.2, 1.2, 2.9, 7.4, 2.5],
  ['calves', -1.5, 9.2, -1.2, 2.9, 8, 2.5],
  [null, -0.3, 23, 0, 1.8, 5.6, 1.9],
]
const FOOT = [
  [null, -1.6, 4, 0, 1.8, 7, 2.7],
  [null, -0.6, -0.6, 0, 2.6, 2.8, 2.4],
]
const HEAD = [
  [null, 0, 1.6, 0, 6.6, 7.4, 5.9],
  [null, 1.8, -3.4, 0, 4.4, 4.8, 4.3],
]

// Calculées une seule fois, à la première ouverture.
let parts
const getParts = () => {
  parts ??= {
    torso: sculpt(TORSO, { axis: [-3, 44], reach: 20, k: 1.5, rows: 96, columns: 72 }),
    upper: sculpt(UPPER_ARM, { axis: [0, 18] }),
    fore: sculpt(FOREARM, { axis: [1, 18] }),
    hand: sculpt(HAND, { axis: [1, 5], rows: 24, columns: 20, k: 2 }),
    thigh: sculpt(THIGH, { axis: [1, 27] }),
    shin: sculpt(SHIN, { axis: [0, 26] }),
    foot: sculpt(FOOT, { axis: [0, 8], rows: 28, columns: 24, k: 2.5 }),
    head: sculpt(HEAD, { axis: [-2, 3], rows: 40, columns: 36, k: 4 }),
  }
  return parts
}

export const createMannequin = (palette) => {
  const shapes = getParts()
  const root = new Group()
  const skin = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.68, side: DoubleSide })
  const geometries = []

  const segment = (part, mirror = 1) => {
    // Chaque mannequin a ses couleurs, les formes sont partagées.
    const geometry = new BufferGeometry()
    for (const name of ['position', 'normal']) geometry.setAttribute(name, part.getAttribute(name))
    geometry.setAttribute('color', part.getAttribute('color').clone())
    geometry.setIndex(part.getIndex())
    geometry.userData = part.userData
    geometries.push(geometry)
    const mesh = new Mesh(geometry, skin)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.scale.z = mirror
    const group = new Group()
    group.add(mesh)
    root.add(group)
    return group
  }

  const torso = segment(shapes.torso)
  const head = segment(shapes.head)
  const arms = [1, -1].map((s) => ({ upper: segment(shapes.upper, s), fore: segment(shapes.fore, s), hand: segment(shapes.hand, s) }))
  const legs = [1, -1].map((s) => ({ thigh: segment(shapes.thigh, s), shin: segment(shapes.shin, s), foot: segment(shapes.foot, s) }))

  // colorOf(muscle) : une couleur, ou null pour laisser la peau.
  const paint = (colorOf) => {
    const base = new Color(palette.body)
    const tones = MUSCLES.map((name) => new Color(colorOf(name) ?? palette.body))
    const color = new Color()
    for (const geometry of geometries) {
      const attribute = geometry.getAttribute('color')
      const { muscles, strengths } = geometry.userData
      muscles.forEach((muscle, i) => {
        color.copy(base)
        if (muscle >= 0) color.lerp(tones[muscle], strengths[i])
        attribute.setXYZ(i, color.r, color.g, color.b)
      })
      attribute.needsUpdate = true
    }
  }
  paint(() => null)

  const update = (pose) => {
    orient(torso, pose.hip, pose.shoulder, pose.forward)
    const up = vector(pose.head).sub(vector(pose.shoulder)).normalize()
    // La tête garde le regard vers l'avant du buste.
    orient(head, pose.head, vector(pose.head).add(up).toArray(), pose.forward)
    pose.arms.forEach((arm, i) => {
      const beyond = arm.end.map((v, k) => v + (v - arm.middle[k]))
      orient(arms[i].upper, arm.root, arm.middle, segmentForward(pose, arm.root, arm.middle))
      orient(arms[i].fore, arm.middle, arm.end, segmentForward(pose, arm.middle, arm.end))
      orient(arms[i].hand, arm.end, beyond, segmentForward(pose, arm.middle, arm.end))
    })
    pose.legs.forEach((leg, i) => {
      orient(legs[i].thigh, leg.root, leg.middle, segmentForward(pose, leg.root, leg.middle))
      orient(legs[i].shin, leg.middle, leg.end, segmentForward(pose, leg.middle, leg.end))
      // Le dessus du pied regarde vers le tibia.
      orient(legs[i].foot, leg.end, leg.toe, leg.middle.map((v, k) => v - leg.end[k]))
    })
  }

  // Muscle sous le doigt, d'après un point touché par le rayon.
  const muscleAt = ({ object, face }) => {
    const { muscles, strengths } = object.geometry.userData
    const corner = [face.a, face.b, face.c].find((i) => muscles[i] >= 0 && strengths[i] > 0.3)
    return corner === undefined ? null : MUSCLES[muscles[corner]]
  }

  const dispose = () => {
    skin.dispose()
    geometries.forEach((geometry) => geometry.dispose())
  }
  return { root, paint, update, muscleAt, dispose }
}

// --- Matériel : barres, haltères, bancs, poulies.
const Y = new Vector3(0, 1, 0)

export const createGear = (move, palette) => {
  const root = new Group()
  const steel = new MeshStandardMaterial({ color: palette.metal, roughness: 0.35, metalness: 0.55 })
  const pad = new MeshStandardMaterial({ color: palette.pad, roughness: 0.8 })
  const plate = new MeshStandardMaterial({ color: palette.plate, roughness: 0.5 })
  const steps = []

  const mesh = (geometry, material) => {
    const item = new Mesh(geometry, material)
    item.castShadow = true
    item.receiveShadow = true
    root.add(item)
    return item
  }
  // Cylindre tendu entre deux points.
  const rod = (radius, material = steel) => {
    const item = mesh(tube, material)
    return (from, to) => {
      const a = vector(from)
      const along = vector(to).sub(a)
      const length = along.length()
      item.scale.set(radius, length, radius)
      item.position.copy(a.addScaledVector(along, 0.5))
      item.quaternion.setFromUnitVectors(Y, along.normalize())
    }
  }
  const flat = (point, z = 0) => [point[0] - 100, 150 - point[1], z]
  // Planche entre deux points du profil, de largeur w.
  const slab = (from, to, w, thick, material, z = 0) => {
    // Une planche posée au sol reste visible.
    const [a, b] = [flat(from), flat(to)].map(([x, y, z]) => [x, Math.max(0.6, y), z])
    const item = mesh(box, material)
    item.scale.set(Math.hypot(b[0] - a[0], b[1] - a[1]), thick, w)
    item.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z)
    item.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0])
  }
  const middle = (a, b) => a.map((v, i) => (v + b[i]) / 2)
  const offset = (p, axis, k) => p.map((v, i) => v + axis[i] * k)

  // Haltère ou barre centrée sur un point, dirigée par un axe.
  const bar = (half, radius, plates) => {
    const shaft = rod(radius)
    const discs = plates.flatMap(({ at, r, w }) => [1, -1].map((s) => ({ place: rod(r, plate), at: at * s, w })))
    return (center, axis) => {
      shaft(offset(center, axis, -half), offset(center, axis, half))
      for (const disc of discs) disc.place(offset(center, axis, disc.at - disc.w / 2), offset(center, axis, disc.at + disc.w / 2))
    }
  }

  const { grip } = move
  if (grip === 'barbell' || grip === 'plates') {
    const r = grip === 'plates' ? 20 : 12
    const place = bar(44, 0.9, [{ at: 33, r, w: 3 }, { at: 36.5, r: r * 0.8, w: 2.4 }])
    steps.push((pose) => place(middle(pose.arms[0].end, pose.arms[1].end), [0, 0, 1]))
  } else if (grip === 'bar') {
    const place = bar(20, 1.1, [])
    steps.push((pose) => place(middle(pose.arms[0].end, pose.arms[1].end), [0, 0, 1]))
  } else if (grip === 'dumbbell' || grip === 'hammer') {
    const places = (move.oneHand ? [0] : [0, 1]).map(() => bar(7, 0.9, [{ at: 5.6, r: 4.2, w: 3.4 }]))
    steps.push((pose) => places.forEach((place, i) => {
      const arm = pose.arms[i]
      const hand = offset(arm.end, arm.end.map((v, k) => (v - arm.middle[k]) / 19), 1.6)
      const axis = grip === 'hammer' ? segmentForward(pose, arm.middle, arm.end) : move.axis ?? [0, 0, 1]
      place(hand, axis)
    }))
  } else if (grip === 'platform') {
    const item = mesh(box, pad)
    item.scale.set(46, 3, 44)
    item.rotation.z = -Math.PI / 4
    steps.push((pose) => item.position.set(pose.legs[0].end[0] + 4.6, pose.legs[0].end[1] + 4.6, 0))
  }

  for (const prop of move.props ?? []) {
    switch (prop.type) {
      case 'line': {
        const pairs = prop.pair ? [prop.pair, -prop.pair] : null
        if (pairs) pairs.forEach((z) => rod(prop.thin ? 1.2 : 1.5)(flat(prop.from, z), flat(prop.to, z)))
        else if (prop.thin) rod(1.5)(flat(prop.from), flat(prop.to))
        else slab(prop.from, prop.to, prop.w ?? 22, 3, pad)
        break
      }
      case 'bench': {
        const { w = 22, z: shift = 0 } = prop
        slab([prop.x[0], prop.y], [prop.x[1], prop.y], w, 4.5, pad, shift)
        for (const x of [prop.x[0] + 7, prop.x[1] - 7]) for (const z of [shift + w / 2 - 3, shift - w / 2 + 3]) rod(1.2)(flat([x, prop.y], z), flat([x, 150], z))
        break
      }
      case 'cable': {
        const place = rod(0.4)
        steps.push((pose) => place(flat(prop.from), middle(pose.arms[0].end, pose.arms[1].end)))
        break
      }
      case 'roller': {
        const place = rod(4, pad)
        steps.push((pose) => {
          const [x, y] = middle(pose.legs[0].end, pose.legs[1].end)
          const at = prop.behind ? [x, y + 6] : [x + 5.5, y + 3]
          place([...at, -15], [...at, 15])
        })
        break
      }
      case 'pedals': {
        const items = [0, 1].map(() => mesh(box, pad))
        steps.push((pose) => items.forEach((item, i) => {
          const [x, y, z] = pose.legs[i].end
          item.scale.set(21, 2, 8)
          item.position.set(x + 4, y - 5, z)
        }))
        break
      }
      case 'handles': {
        const places = [0, 1].map(() => rod(1.2))
        steps.push((pose) => places.forEach((place, i) => place(flat(prop.pivot, i ? -12 : 12), pose.arms[i].end)))
        break
      }
      case 'seat': {
        const item = mesh(box, pad)
        item.scale.set(20, 3, 20)
        steps.push((pose) => item.position.set(pose.hip[0], 19, 0))
        break
      }
      case 'wheel': {
        const [x, y] = flat(prop.at)
        rod(prop.r, pad)([x, y, -5], [x, y, 5])
        break
      }
      case 'pullbar':
        rod(1.4)([2, 136, -46], [2, 136, 46])
        break
      case 'pullpoint': {
        const place = rod(1.4)
        steps.push((pose) => place([pose.arms[0].end[0], pose.arms[0].end[1], -38], [pose.arms[0].end[0], pose.arms[0].end[1], 38]))
        break
      }
      case 'rope': {
        const links = Array.from({ length: 18 }, () => rod(0.6, plate))
        steps.push((pose, t) => {
          // La corde passe sous les pieds pendant le saut (t = 0,75).
          const reach = [-Math.cos(t * Math.PI * 2) * 60, Math.sin(t * Math.PI * 2) * 66, 0]
          const [a, b] = pose.arms.map((arm) => arm.end)
          const point = (k) => a.map((v, i) => v + (b[i] - v) * k + reach[i] * Math.sin(k * Math.PI) ** 0.6)
          links.forEach((place, i) => place(point(i / 18), point((i + 1) / 18)))
        })
        break
      }
      default:
    }
  }

  return { root, update: (pose, t) => steps.forEach((step) => step(pose, t)), dispose: () => [steel, pad, plate].forEach((material) => material.dispose()) }
}
