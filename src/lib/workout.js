import { exercisesDB } from '../data/exercises'
import { normalize } from './text'
import { newId } from './nutrition'

const byName = new Map(exercisesDB.map((exercise) => [normalize(exercise.name), exercise]))

export const findExercise = (name) => byName.get(normalize(name))
export const isTimed = (name) => findExercise(name)?.type === 'Temps'

export const emptySet = () => ({ reps: 0, weight: 0, minutes: 0 })

// Copie complète : modifier une séance ne doit jamais modifier la routine d'origine.
export const cloneExercises = (exercises) =>
  exercises.map((exercise) => ({
    id: newId(),
    name: exercise.name,
    sets: exercise.sets.map((set) => ({ ...emptySet(), ...set })),
  }))

export const newExercise = (name = '') => ({ id: newId(), name, sets: [emptySet()] })

export const isPristine = (exercise) =>
  exercise.sets.length === 1 && !exercise.sets[0].reps && !exercise.sets[0].weight && !exercise.sets[0].minutes

export const lastSetsFor = (sessions, name) => {
  const key = normalize(name)
  if (!key) return null
  for (const session of [...sessions].sort((a, b) => b.date.localeCompare(a.date))) {
    const found = session.exercises.find((e) => normalize(e.name) === key && e.sets.length > 0)
    if (found) return found.sets.map((set) => ({ ...emptySet(), ...set }))
  }
  return null
}

// Noms connus (historique puis base), sans doublon de casse ou d'accent.
export const knownNames = (sessions) => {
  const names = new Map(exercisesDB.map((e) => [normalize(e.name), e.name]))
  for (const session of sessions)
    for (const exercise of session.exercises) {
      const key = normalize(exercise.name)
      if (key && !names.has(key)) names.set(key, exercise.name.trim())
    }
  return names
}

export const canonicalName = (sessions, name) => knownNames(sessions).get(normalize(name)) ?? name.trim()

export const performedExercises = (sessions) => {
  const known = knownNames(sessions)
  const keys = new Set(sessions.flatMap((s) => s.exercises.map((e) => normalize(e.name))).filter(Boolean))
  return [...keys].map((key) => known.get(key)).sort((a, b) => a.localeCompare(b, 'fr'))
}

// Meilleure série par séance. Unité choisie selon l'exercice : minutes, kg, ou répétitions.
export const progressFor = (sessions, name) => {
  const key = normalize(name)
  const rows = sessions
    .map((session) => ({
      date: session.date,
      sets: session.exercises.filter((e) => normalize(e.name) === key).flatMap((e) => e.sets),
    }))
    .filter((row) => row.sets.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  const best = (sets, field) => Math.max(...sets.map((set) => set[field] || 0))
  const field = isTimed(name) ? 'minutes' : rows.some((r) => best(r.sets, 'weight') > 0) ? 'weight' : 'reps'
  return {
    unit: { minutes: 'min', weight: 'kg', reps: 'reps' }[field],
    points: rows.map((row) => ({ date: row.date, value: best(row.sets, field) })),
  }
}

// Retire les exercices sans nom et les séries vides avant d'enregistrer.
export const cleanExercises = (exercises) =>
  exercises
    .map((e) => ({ ...e, name: e.name.trim(), sets: e.sets.filter((s) => s.reps || s.weight || s.minutes) }))
    .filter((e) => e.name && e.sets.length > 0)

// Groupes affichés, et les muscles de la base qu'ils contiennent.
export const GROUPS = {
  Pectoraux: ['Pectoraux'],
  Dos: ['Dos'],
  Jambes: ['Quadriceps', 'Ischio', 'Fessiers'],
  Épaules: ['Épaules'],
  Bras: ['Biceps', 'Triceps'],
  Abdos: ['Abdos'],
  Cardio: ['Full body'],
  Mixte: [],
}
