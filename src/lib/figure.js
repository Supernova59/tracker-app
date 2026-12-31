// Bonhomme articulé en 2D. Une pose fixe le bassin (ou les épaules), l'inclinaison du buste
// et la cible de chaque membre ; coudes et genoux en sont déduits, longueurs constantes.
//
// Angles en degrés. Buste : 0 = droit, 90 = penché à l'horizontale vers la droite.
// Bras et jambes : 0 = vers le bas, 90 = vers l'avant (la droite), 180 = vers le haut.

export const SIZE = { torso: 38, arm: 19, thigh: 27, neck: 14, head: 8, foot: 9 }
export const GROUND = 150

const rad = (deg) => (deg * Math.PI) / 180
const down = (deg, length) => [Math.sin(rad(deg)) * length, Math.cos(rad(deg)) * length]
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const mix = (a, b, k) => a + (b - a) * k

// Articulation du milieu pour un membre de deux segments égaux.
const bend = (root, end, segment, side) => {
  let dx = end[0] - root[0]
  let dy = end[1] - root[1]
  let distance = Math.hypot(dx, dy) || 0.01
  const reach = Math.min(distance, segment * 2 - 0.01)
  dx *= reach / distance
  dy *= reach / distance
  distance = reach
  const height = Math.sqrt(segment ** 2 - (distance / 2) ** 2)
  const middle = [root[0] + dx / 2 + (side * dy * height) / distance, root[1] + dy / 2 - (side * dx * height) / distance]
  return [middle, [root[0] + dx, root[1] + dy]]
}

// Un membre : { to: [x, y] } (point fixe), { by: [dx, dy] } (relatif) ou { angles: [haut, bas] }.
const solveLimb = (limb, root, segment, defaultSide) => {
  if (limb.angles) {
    const middle = add(root, down(limb.angles[0], segment))
    return [middle, add(middle, down(limb.angles[1], segment))]
  }
  return bend(root, limb.to ?? add(root, limb.by), segment, limb.side ?? defaultSide)
}

const solveFoot = (limb, ankle) => {
  const angle = limb.toe ?? (limb.angles ? limb.angles[1] + 90 : 90)
  return add(ankle, down(angle, SIZE.foot))
}

const lerp = (a, b, k) => {
  if (typeof a === 'number') return mix(a, b, k)
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], k))
  if (a && typeof a === 'object') return Object.fromEntries(Object.keys(a).map((key) => [key, key in b ? lerp(a[key], b[key], k) : a[key]]))
  return a
}

// Position gainée (pompes, planche) : corps droit de la cheville à l'épaule.
const resolve = (pose) => {
  if (!pose.plank) return pose
  const { height, ankle } = pose.plank
  const dy = (height - ankle[1]) / (SIZE.torso + SIZE.thigh * 2)
  const dx = Math.sqrt(1 - dy * dy)
  return {
    ...pose,
    hip: [ankle[0] + dx * SIZE.thigh * 2, ankle[1] + dy * SIZE.thigh * 2],
    lean: 90 + (Math.asin(dy) * 180) / Math.PI,
    leg: { to: ankle, toe: 20 },
  }
}

// Entre deux planches, on interpole la hauteur : le corps reste droit pendant tout le trajet.
const between = (a, b, k) => (a.plank && b.plank ? resolve(lerp(a, b, k)) : lerp(resolve(a), resolve(b), k))

const smooth = (k) => k * k * (3 - 2 * k)

// Pose à l'instant t (0 à 1). Deux poses : aller-retour avec une courte pause à chaque bout.
export const poseAt = (move, t) => {
  if (move.pose) return resolve(move.pose(t))
  const { frames } = move
  if (frames.length === 2) {
    const wave = t < 0.5 ? t * 2 : 2 - t * 2
    return between(frames[0], frames[1], smooth(Math.min(1, Math.max(0, (wave - 0.1) / 0.8))))
  }
  const position = (t % 1) * frames.length
  const index = Math.floor(position)
  return between(frames[index], frames[(index + 1) % frames.length], smooth(position - index))
}

const sideView = (pose) => {
  const lean = down(180 - pose.lean, SIZE.torso)
  let hip = pose.hip ?? [pose.shoulder[0] - lean[0], pose.shoulder[1] - lean[1]]
  if (pose.grounded !== undefined) {
    // Marche et course : le pied le plus bas touche le sol.
    const lowest = Math.max(...[pose.leg, pose.leg2].map((leg) => solveLimb(leg, [0, 0], SIZE.thigh, 1)[1][1]))
    hip = [hip[0], GROUND - 4 - pose.grounded - lowest]
  }
  const shoulder = add(hip, lean)
  const limb = (spec, root, segment, side) => {
    const [middle, end] = solveLimb(spec, root, segment, side)
    return { root, middle, end }
  }
  const leg = (spec) => {
    const solved = limb(spec, hip, SIZE.thigh, 1)
    return { ...solved, toe: solveFoot(spec, solved.end) }
  }
  return {
    hips: [hip, hip],
    shoulders: [shoulder, shoulder],
    head: add(shoulder, down(180 - pose.lean - (pose.nod ?? 0), SIZE.neck)),
    arms: [limb(pose.arm, shoulder, SIZE.arm, -1), limb(pose.arm2 ?? pose.arm, shoulder, SIZE.arm, -1)],
    legs: [leg(pose.leg), leg(pose.leg2 ?? pose.leg)],
  }
}

// Vue de face : on décrit le côté droit de l'image, l'autre est son miroir.
const frontView = (pose) => {
  const [x, hipY] = pose.hip
  const build = (spec, dx, y, segment, side) => {
    const root = [x + dx, y]
    const [middle, end] = solveLimb(spec, root, segment, side)
    return { root, middle, end }
  }
  const flip = (p) => [2 * x - p[0], p[1]]
  const mirror = (l) => Object.fromEntries(Object.entries(l).map(([key, p]) => [key, flip(p)]))
  const shoulderY = hipY - SIZE.torso
  const arm = build(pose.arm, 11, shoulderY, SIZE.arm, -1)
  const legBase = build(pose.leg, 6, hipY, SIZE.thigh, 1)
  const leg = { ...legBase, toe: add(legBase.end, [4, 4]) }
  return {
    hips: [leg.root, flip(leg.root)],
    shoulders: [arm.root, flip(arm.root)],
    head: [x, shoulderY - SIZE.neck],
    arms: [arm, mirror(arm)],
    legs: [leg, mirror(leg)],
  }
}

export const skeleton = (move, t) => {
  const pose = poseAt(move, t)
  return move.view === 'front' ? frontView(pose) : sideView(pose)
}

// Cadre serré sur le geste entier, au format 4:3, pour que le bonhomme remplisse l'image.
const boxes = new WeakMap()
export const fitBox = (move) => {
  if (boxes.has(move)) return boxes.get(move)
  const xs = []
  const ys = [GROUND + 4]
  const keep = ([x, y], r = 0) => {
    xs.push(x - r, x + r)
    ys.push(y - r, y + r)
  }
  for (let i = 0; i < 24; i += 1) {
    const body = skeleton(move, i / 24)
    keep(body.head, SIZE.head)
    for (const arm of body.arms) keep(arm.end, { barbell: 11, plates: 21, dumbbell: 6, hammer: 10 }[move.grip] ?? 4)
    for (const l of [...body.arms, ...body.legs]) keep(l.middle, 4)
    for (const leg of body.legs) keep(leg.toe, 3)
  }
  for (const prop of move.props ?? []) {
    if (prop.type === 'line') [prop.from, prop.to].forEach((p) => keep(p, 2))
    if (prop.type === 'bench') prop.x.forEach((x) => keep([x, prop.y], 2))
    if (prop.type === 'wheel') keep(prop.at, prop.r)
    if (prop.type === 'rope') keep([100, 0])
  }
  const [left, right, top, bottom] = [Math.min(...xs) - 8, Math.max(...xs) + 8, Math.min(...ys) - 8, Math.max(...ys) + 4]
  const width = Math.max(right - left, ((bottom - top) * 4) / 3, 124)
  const height = (width * 3) / 4
  const box = [(left + right - width) / 2, bottom - height, width, height].map((n) => Math.round(n * 10) / 10).join(' ')
  boxes.set(move, box)
  return box
}
