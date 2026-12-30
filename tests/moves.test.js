import { describe, expect, it } from 'vitest'
import { exercisesDB, ROUTINES } from '../src/data/exercises'
import { MOVES } from '../src/data/moves'
import { GROUND, SIZE, skeleton } from '../src/lib/figure'
import { GROUPS } from '../src/lib/workout'

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const times = Array.from({ length: 41 }, (_, i) => i / 40)

describe('exercices', () => {
  it('ont tous un geste, des consignes et un groupe', () => {
    expect(Object.keys(MOVES).map(Number).sort((a, b) => a - b)).toEqual(exercisesDB.map((e) => e.id).sort((a, b) => a - b))
    const muscles = Object.values(GROUPS).flat()
    for (const e of exercisesDB) {
      expect(MOVES[e.id].steps, e.name).toHaveLength(3)
      expect(MOVES[e.id].avoid, e.name).toBeTruthy()
      expect(muscles, e.name).toContain(e.muscle)
    }
  })
  it('les modèles utilisent des exercices existants', () => {
    const ids = exercisesDB.map((e) => e.id)
    for (const list of Object.values(ROUTINES)) for (const id of list) expect(ids).toContain(id)
  })
})

describe('bonhomme', () => {
  it.each(exercisesDB.map((e) => [e.name, MOVES[e.id]]))('%s : corps cohérent pendant tout le geste', (name, move) => {
    let previous
    for (const t of times) {
      const body = skeleton(move, t)
      for (const [limbs, size] of [[body.arms, SIZE.arm], [body.legs, SIZE.thigh]])
        for (const l of limbs) {
          expect(distance(l.root, l.middle)).toBeCloseTo(size, 1)
          expect(distance(l.middle, l.end)).toBeCloseTo(size, 1)
        }
      const points = [body.head, ...body.arms.flatMap((l) => [l.middle, l.end]), ...body.legs.flatMap((l) => [l.middle, l.end, l.toe])]
      for (const [x, y] of points) {
        expect(x).toBeGreaterThan(0)
        expect(x).toBeLessThan(200)
        expect(y).toBeGreaterThan(-10)
        expect(y).toBeLessThanOrEqual(GROUND + 1)
      }
      expect(body.head[1] + SIZE.head).toBeLessThanOrEqual(GROUND + 3)
      // Pas de saut brusque d'une image à l'autre.
      if (previous) points.forEach((p, i) => expect(distance(p, previous[i]), `${name} t=${t} point ${i}`).toBeLessThan(30))
      previous = points
    }
  })
})
