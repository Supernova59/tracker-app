import { describe, expect, it } from 'vitest'
import { canonicalName, cleanExercises, cloneExercises, lastSetsFor, performedExercises, progressFor } from '../src/lib/workout'

const session = (date, name, sets) => ({ id: date + name, date, exercises: [{ name, sets }] })

describe('séances', () => {
  it('copie une routine sans la lier à la séance', () => {
    const routine = [{ name: 'Squat (Barre)', sets: [{ reps: 5, weight: 50 }] }]
    const copy = cloneExercises(routine)
    copy[0].sets[0].weight = 999
    expect(routine[0].sets[0].weight).toBe(50)
  })
  it('regroupe un même exercice malgré la casse et les accents', () => {
    const sessions = [session('2026-01-01', 'developpe militaire', [{ reps: 5, weight: 30 }]), session('2026-01-08', 'Développé militaire', [{ reps: 5, weight: 35 }])]
    expect(performedExercises(sessions)).toEqual(['Développé militaire'])
    expect(progressFor(sessions, 'Développé militaire').points.map((p) => p.value)).toEqual([30, 35])
    expect(canonicalName(sessions, ' DEVELOPPE militaire ')).toBe('Développé militaire')
  })
  it('choisit l’unité selon l’exercice', () => {
    expect(progressFor([session('2026-01-01', 'Pompes', [{ reps: 20, weight: 0 }])], 'Pompes')).toMatchObject({ unit: 'reps', points: [{ value: 20 }] })
    expect(progressFor([session('2026-01-01', 'Rameur', [{ minutes: 15 }])], 'Rameur')).toMatchObject({ unit: 'min', points: [{ value: 15 }] })
  })
  it('reprend les séries de la séance la plus récente', () => {
    const sessions = [session('2026-01-01', 'Dips', [{ reps: 5 }]), session('2026-02-01', 'Dips', [{ reps: 9 }])]
    expect(lastSetsFor(sessions, 'dips')[0].reps).toBe(9)
  })
  it('retire les séries vides', () => {
    expect(cleanExercises([{ name: 'Dips', sets: [{ reps: 5 }, { reps: 0 }] }, { name: '', sets: [{ reps: 5 }] }, { name: 'Squat', sets: [{ reps: 0 }] }])).toHaveLength(1)
  })
})
