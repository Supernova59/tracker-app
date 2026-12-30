import { describe, expect, it } from 'vitest'
import {
  canonicalName, cleanExercises, cloneExercises, currentStep, describeSets, lastSetsFor, newRecords, nextTarget, performedExercises, progressFor, sessionGroup, startExercises, suggestRoutine, suggestedSet, templates, uncheckedCount,
} from '../src/lib/workout'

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

describe('progression', () => {
  const sets = (n, reps, weight = 0) => Array.from({ length: n }, () => ({ reps, weight, minutes: 0, seconds: 0 }))
  it('ajoute une répétition, puis de la charge à 12', () => {
    expect(nextTarget([session('2026-01-01', 'Curl marteau', sets(3, 10, 10))], 'Curl marteau')).toMatchObject({ kind: 'reps', sets: sets(3, 11, 10) })
    const heavy = nextTarget([session('2026-01-01', 'Curl marteau', sets(3, 12, 10))], 'Curl marteau')
    expect(heavy).toMatchObject({ kind: 'weight', step: 1, sets: sets(3, 8, 11), moreReps: sets(3, 13, 10) })
    expect(nextTarget([session('2026-01-01', 'Squat (Barre)', sets(3, 12, 60))], 'Squat (Barre)').step).toBe(2.5)
  })
  it('au poids du corps, reste sur les répétitions', () => {
    expect(nextTarget([session('2026-01-01', 'Pompes', sets(3, 20))], 'Pompes')).toMatchObject({ kind: 'reps', sets: sets(3, 21) })
  })
  it('fait consolider après une baisse', () => {
    const sessions = [session('2026-01-08', 'Pompes', sets(3, 8)), session('2026-01-01', 'Pompes', sets(3, 10))]
    expect(nextTarget(sessions, 'Pompes')).toMatchObject({ kind: 'repeat', sets: sets(3, 10) })
  })
  it('n’enregistre que les séries cochées, s’il y en a', () => {
    const draft = [{ name: 'Pompes', sets: [{ reps: 10, done: true }, { reps: 10 }, { reps: 0 }] }]
    expect(uncheckedCount(draft)).toBe(1)
    expect(cleanExercises(draft)[0].sets).toEqual([{ reps: 10, weight: 0, minutes: 0, seconds: 0 }])
    expect(uncheckedCount([{ name: 'Pompes', sets: [{ reps: 10 }] }])).toBe(0)
  })
})

describe('nouveautés de séance', () => {
  const set = (reps, weight = 0) => ({ reps, weight })
  it('mesure le gainage en secondes, y compris les anciennes minutes', () => {
    const old = [session('2026-01-01', 'Gainage (Planche)', [{ minutes: 0.5 }])]
    expect(progressFor(old, 'Gainage (Planche)')).toMatchObject({ unit: 's', points: [{ value: 30 }] })
    expect(nextTarget(old, 'Gainage (Planche)')).toMatchObject({ kind: 'seconds', step: 5, sets: [{ seconds: 35 }] })
  })
  it('repère les records, pas les premières fois', () => {
    const before = [session('2026-01-01', 'Curl marteau', [set(10, 10)])]
    expect(newRecords(before, [{ name: 'Curl marteau', sets: [set(11, 10)] }])).toMatchObject([{ set: { reps: 11, weight: 10 } }])
    expect(newRecords(before, [{ name: 'Curl marteau', sets: [set(6, 12)] }])).toHaveLength(1)
    expect(newRecords(before, [{ name: 'Curl marteau', sets: [set(10, 10)] }, { name: 'Pompes', sets: [set(20)] }])).toEqual([])
  })
  it('écrit les séries lisiblement', () => {
    expect(describeSets([set(10, 12), set(10, 12), set(10, 12)])).toBe('3 × 10 à 12 kg')
    expect(describeSets([set(12), set(10)])).toBe('12, 10')
  })
  it('déduit le groupe musculaire', () => {
    expect(sessionGroup([{ name: 'Curl marteau' }, { name: 'Dips' }])).toBe('Bras')
    expect(sessionGroup([{ name: 'Curl marteau' }, { name: 'Pompes' }])).toBe('Mixte')
  })
  it('propose la routine délaissée, et repart des dernières charges', () => {
    const routines = [{ name: 'A', exercises: [{ name: 'Pompes', sets: [set(5)] }] }, { name: 'B', exercises: [] }]
    const done = [{ ...session('2026-02-01', 'Pompes', [set(9)]), routine: 'A' }]
    expect(suggestRoutine(routines, done).name).toBe('B')
    expect(startExercises(routines[0], done)[0].sets[0].reps).toBe(9)
    expect(startExercises(routines[0], [])[0].sets[0].reps).toBe(5)
    expect(startExercises(templates[0], [])[0].sets).toHaveLength(3)
    expect(suggestRoutine([], []).exercises.length).toBeGreaterThan(0)
  })
})

describe('mode guidé', () => {
  const set = (done, extra) => ({ reps: 0, weight: 0, minutes: 0, seconds: 0, done, ...extra })
  const list = [
    { id: 'a', name: 'Pompes', sets: [set(true, { reps: 12 }), set(false)] },
    { id: 'b', name: 'Gainage (Planche)', sets: [set(false), set(false)] },
  ]
  it('va à la première série à faire, ou à l’exercice choisi', () => {
    expect(currentStep(list)).toMatchObject({ index: 0, setIndex: 1 })
    expect(currentStep(list, 'b')).toMatchObject({ index: 1, setIndex: 0 })
    const done = list.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s, done: true })) }))
    expect(currentStep(done)).toBeNull()
    expect(currentStep(done, 'a')).toMatchObject({ index: 0, setIndex: null })
    expect(currentStep([])).toBeNull()
  })
  it('propose les valeurs de la série d’avant, sinon un départ courant', () => {
    expect(suggestedSet(list[0], 1)).toMatchObject({ reps: 12 })
    expect(suggestedSet(list[1], 0)).toMatchObject({ seconds: 30, reps: 0 })
    expect(suggestedSet({ name: 'Pompes', sets: [set(false)] }, 0)).toMatchObject({ reps: 10, weight: 0 })
    expect(suggestedSet({ name: 'Pompes', sets: [set(false, { reps: 7 })] }, 0).reps).toBe(7)
  })
})
