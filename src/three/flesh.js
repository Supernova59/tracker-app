import { BufferAttribute, BufferGeometry } from 'three'
import { MUSCLES } from '../data/muscles'

// Surface lisse d'un segment du corps : des ellipsoïdes fondus ensemble, vus depuis l'axe du segment.
// Chaque point retient à quel muscle il appartient, pour pouvoir le colorier.

const prepare = ([muscle, x, y, z, rx, ry, rz, turn = 0]) => ({ muscle, x, y, z, rx, ry, rz, cos: Math.cos(turn), sin: Math.sin(turn) })

// Distance approchée à un ellipsoïde (négative à l'intérieur).
const distanceTo = (shape, px, py, pz) => {
  const dx = px - shape.x
  const dy = py - shape.y
  const x = dx * shape.cos + dy * shape.sin
  const y = dy * shape.cos - dx * shape.sin
  const z = pz - shape.z
  const [a, b, c] = [x / shape.rx, y / shape.ry, z / shape.rz]
  const near = Math.sqrt(a * a + b * b + c * c)
  if (near < 1e-6) return -Math.min(shape.rx, shape.ry, shape.rz)
  const [u, v, w] = [a / shape.rx, b / shape.ry, c / shape.rz]
  return (near * (near - 1)) / Math.sqrt(u * u + v * v + w * w)
}

// Minimum adouci : k règle la profondeur du sillon entre deux muscles.
const blend = (shapes, k, x, y, z) => {
  let result = 1e3
  for (const shape of shapes) {
    const d = distanceTo(shape, x, y, z)
    const h = k - Math.abs(result - d)
    if (d < result) result = d
    if (h > 0) result -= (h * h) / (4 * k)
  }
  return result
}

// axis : [début, fin] de la partie parcourue tout droit, prolongée par une calotte à chaque bout.
export const sculpt = (list, { axis, reach = 18, k = 1.6, rows = 48, columns = 40 }) => {
  const shapes = list.map(prepare)
  const cap = Math.round(rows * 0.2)
  const positions = []
  const normals = []
  const muscles = []
  const strengths = []
  const field = (x, y, z) => blend(shapes, k, x, y, z)

  let near = reach
  for (let row = 0; row <= rows; row += 1) {
    // Départ sur l'axe, et inclinaison du rayon : -90° au premier bout, +90° au dernier.
    const tilt = row < cap ? (-Math.PI / 2) * (1 - row / cap) : row > rows - cap ? (Math.PI / 2) * (1 - (rows - row) / cap) : 0
    const along = Math.min(1, Math.max(0, (row - cap) / (rows - 2 * cap)))
    const from = axis[0] + (axis[1] - axis[0]) * along
    for (let column = 0; column <= columns; column += 1) {
      const around = (column / columns) * Math.PI * 2
      const [ux, uy, uz] = [Math.cos(tilt) * Math.cos(around), Math.sin(tilt), Math.cos(tilt) * Math.sin(around)]
      // On repart du point voisin, tout proche de la surface : bien plus rapide que de loin.
      let r = Math.min(reach, near + 1.5)
      if (field(ux * r, from + uy * r, uz * r) < 0) r = reach
      for (let i = 0; i < 60 && r > 0.02; i += 1) {
        const d = field(ux * r, from + uy * r, uz * r)
        if (d < 0.01) break
        r -= d * 0.85
      }
      r = Math.max(0.02, r)
      near = r
      const [x, y, z] = [ux * r, from + uy * r, uz * r]
      positions.push(x, y, z)

      const e = 0.05
      const here = field(x, y, z)
      const nx = field(x + e, y, z) - here
      const ny = field(x, y + e, z) - here
      const nz = field(x, y, z + e) - here
      const length = Math.hypot(nx, ny, nz) || 1
      normals.push(nx / length, ny / length, nz / length)

      let neutral = Infinity
      let best = Infinity
      let owner = null
      for (const shape of shapes) {
        const d = distanceTo(shape, x, y, z)
        if (!shape.muscle) neutral = Math.min(neutral, d)
        else if (d < best) {
          best = d
          owner = shape.muscle
        }
      }
      const edge = Math.min(1, Math.max(0, (neutral - best + 0.75) / 0.6))
      muscles.push(owner && edge > 0 ? MUSCLES.indexOf(owner) : -1)
      strengths.push(edge * edge * (3 - 2 * edge))
    }
  }

  const index = []
  const width = columns + 1
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1) {
      const a = row * width + column
      index.push(a, a + width, a + 1, a + 1, a + width, a + width + 1)
    }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(positions.length).fill(1), 3))
  geometry.setIndex(index)
  Object.assign(geometry.userData, { muscles, strengths })
  return geometry
}
