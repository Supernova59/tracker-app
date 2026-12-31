import { describe, expect, it } from 'vitest'
import { exercisesDB } from '../src/data/exercises'
import { MOVES } from '../src/data/moves'
import { MUSCLES, TRAINS } from '../src/data/muscles'
import { composeWorkout, GEARS, muscleState } from '../src/lib/coach'
import { pose3d, segmentForward } from '../src/lib/pose3d'
import { SIZE } from '../src/lib/figure'

const today = '2026-12-30'
const session = (date, name, count) => ({ date, exercises: [{ name, sets: Array.from({ length: count }, () => ({ reps: 10 })) }] })

it('chaque exercice dit quels muscles il travaille', () => {
  for (const { id } of exercisesDB) {
    const [main, helpers] = TRAINS[id]
    expect(main.length).toBeGreaterThan(0)
    for (const m of [...main, ...helpers]) expect(MUSCLES).toContain(m)
    expect(new Set([...main, ...helpers]).size).toBe(main.length + helpers.length)
  }
})

describe('récupération', () => {
  it('fatigue le jour même, puis récupère en 3 jours', () => {
    const at = (date) => muscleState([session(date, 'Pompes', 4)], today)
    expect(at('2026-12-30').chest).toMatchObject({ status: 'tired', last: 0, week: 4 })
    expect(at('2026-12-29').chest.status).toBe('recovering')
    expect(at('2026-12-27').chest).toMatchObject({ status: 'ready', last: 3, week: 4 })
    expect(at('2026-12-20').chest).toMatchObject({ status: 'ready', last: 10, week: 0 })
  })
  it('compte les muscles qui aident pour moitié, et ignore le futur et l’inconnu', () => {
    expect(muscleState([session(today, 'Pompes', 4)], today).triceps).toMatchObject({ week: 2, last: null })
    const state = muscleState([session('2027-01-03', 'Pompes', 4), session(today, 'Mon exercice', 4)], today)
    expect(Object.values(state).every((s) => s.week === 0 && s.status === 'ready')).toBe(true)
  })
})

describe('séance sur mesure', () => {
  const compose = (options) => composeWorkout({ sessions: [], today, minutes: 30, gear: 'none', ...options })
  it('respecte le temps et ne répète rien', () => {
    for (const gear of GEARS)
      for (const minutes of [15, 30, 45, 60])
        for (let seed = 0; seed < 12; seed += 1) {
          const plan = compose({ gear, minutes, seed })
          expect(Math.abs(plan.minutes - minutes)).toBeLessThanOrEqual(7)
          expect(new Set(plan.exercises.map((e) => e.name)).size).toBe(plan.exercises.length)
        }
  })
  it('ne propose sans matériel que des gestes faisables, et rien de très dur à un débutant', () => {
    for (let seed = 0; seed < 20; seed += 1)
      for (const { name } of compose({ minutes: 60, seed }).exercises) {
        const exercise = exercisesDB.find((e) => e.name === name)
        expect(exercise.category).toBe('Bodyweight')
        expect(name).not.toMatch(/Pistol|Tractions|Chin|Suspendus|mur|Diamant/i)
      }
  })
  it('laisse reposer les muscles travaillés la veille', () => {
    const sessions = [session('2026-12-29', 'Pompes', 6), session('2026-12-29', 'Développé couché (Haltères)', 4)]
    for (let seed = 0; seed < 12; seed += 1) expect(compose({ sessions, gear: 'dumbbells', seed }).muscles).not.toContain('chest')
  })
  it('garde la même proposition tant qu’on n’en demande pas une autre', () => {
    expect(compose({ seed: 3 })).toEqual(compose({ seed: 3 }))
  })
})

describe('bonhomme en 3D', () => {
  const length = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))
  it.each(Object.entries(MOVES))('exercice %s : corps entier, proportions gardées, rien sous le sol', (_, move) => {
    for (let i = 0; i < 24; i += 1) {
      const pose = pose3d(move, i / 24)
      for (const l of [...pose.arms, ...pose.legs]) for (const p of [l.root, l.middle, l.end]) {
        expect(p.every(Number.isFinite)).toBe(true)
        expect(p[1]).toBeGreaterThan(-1)
      }
      for (const [limbs, size] of [[pose.arms, SIZE.arm], [pose.legs, SIZE.thigh]])
        for (const l of limbs) for (const [a, b] of [[l.root, l.middle], [l.middle, l.end]]) {
          expect(length(a, b)).toBeGreaterThan(size * 0.85)
          expect(length(a, b)).toBeLessThan(size * 1.35)
          expect(Math.hypot(...segmentForward(pose, a, b))).toBeCloseTo(1, 3)
        }
    }
  })
})
