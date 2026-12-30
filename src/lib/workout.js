import { exercisesDB } from '../data/exercises'
import { normalize } from './text'
import { newId } from './nutrition'

const byName = new Map(exercisesDB.map((exercise) => [normalize(exercise.name), exercise]))

export const findExercise = (name) => byName.get(normalize(name))
export const isTimed = (name) => findExercise(name)?.type === 'Temps'

export const emptySet = () => ({ reps: 0, weight: 0, minutes: 0 })

// Série sans son état « faite », propre à la séance en cours.
const plainSet = ({ reps = 0, weight = 0, minutes = 0 }) => ({ reps, weight, minutes })

// Copie complète : modifier une séance ne doit jamais modifier la routine d'origine.
export const cloneExercises = (exercises) =>
  exercises.map((exercise) => ({
    id: newId(),
    name: exercise.name,
    sets: exercise.sets.map(plainSet),
  }))

export const newExercise = (name = '') => ({ id: newId(), name, sets: [emptySet()] })

export const isPristine = (exercise) =>
  exercise.sets.length === 1 && !exercise.sets[0].reps && !exercise.sets[0].weight && !exercise.sets[0].minutes

// Séries des dernières séances où l'exercice apparaît, de la plus récente à la plus ancienne.
export const recentSets = (sessions, name, count) => {
  const key = normalize(name)
  if (!key) return []
  return [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((session) => session.exercises.find((e) => normalize(e.name) === key && e.sets.length > 0))
    .filter(Boolean)
    .slice(0, count)
    .map((exercise) => exercise.sets.map(plainSet))
}

export const lastSetsFor = (sessions, name) => recentSets(sessions, name, 1)[0] ?? null

const best = (sets, field) => Math.max(...sets.map((set) => set[field] || 0))
const total = (sets, field) => sets.reduce((sum, set) => sum + (set[field] || 0), 0)

const HIGH_REPS = 12
const LOW_REPS = 8

// Prochain objectif, en double progression : d'abord des répétitions, puis de la charge.
// Si la dernière séance a reculé, on propose de refaire la précédente avant de monter.
export const nextTarget = (sessions, name) => {
  const [last, previous] = recentSets(sessions, name, 2)
  if (!last) return null
  const field = isTimed(name) ? 'minutes' : 'reps'
  const weight = best(last, 'weight')
  if (previous && best(previous, 'weight') === weight && total(last, field) < total(previous, field))
    return { kind: 'repeat', last, sets: previous }
  if (field === 'minutes') return { kind: 'minutes', last, sets: last.map((s) => ({ ...s, minutes: s.minutes + 1 })) }
  const moreReps = last.map((s) => ({ ...s, reps: s.reps + 1 }))
  if (weight > 0 && last.every((s) => s.reps >= HIGH_REPS)) {
    // Haltères : petit saut. Barre et machines : les disques imposent souvent 2,5 kg.
    const step = /halt[eè]re|marteau|lat[eé]rales/i.test(name) ? 1 : 2.5
    return { kind: 'weight', step, last, sets: last.map((s) => ({ ...s, weight: s.weight + step, reps: LOW_REPS })), moreReps }
  }
  return { kind: 'reps', last, sets: moreReps }
}

export const sameSets = (a, b) =>
  a.length === b.length && a.every((s, i) => s.reps === b[i].reps && s.weight === b[i].weight && s.minutes === b[i].minutes)

// « 3 × 10 à 12 kg », ou le détail si les séries diffèrent.
export const describeSets = (sets) => {
  const one = (s) => (s.minutes ? `${s.minutes} min` : s.weight ? `${s.reps} × ${s.weight} kg` : `${s.reps}`)
  const parts = sets.map(one)
  if (parts.length > 1 && parts.every((p) => p === parts[0])) return `${parts.length} × (${parts[0]})`
  return parts.join(' · ')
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
  const field = isTimed(name) ? 'minutes' : rows.some((r) => best(r.sets, 'weight') > 0) ? 'weight' : 'reps'
  return {
    unit: { minutes: 'min', weight: 'kg', reps: 'reps' }[field],
    points: rows.map((row) => ({ date: row.date, value: best(row.sets, field) })),
  }
}

const isFilled = (set) => Boolean(set.reps || set.weight || set.minutes)
const hasDone = (exercises) => exercises.some((e) => e.sets.some((s) => s.done))

// Séries remplies mais pas cochées. Sans aucune coche, on considère que tout est fait.
export const uncheckedCount = (exercises) =>
  hasDone(exercises) ? exercises.flatMap((e) => e.sets).filter((s) => isFilled(s) && !s.done).length : 0

// Garde les séries réellement faites, sans les exercices sans nom ni les séries vides.
export const cleanExercises = (exercises) => {
  const onlyDone = hasDone(exercises)
  return exercises
    .map((e) => ({ ...e, name: e.name.trim(), sets: e.sets.filter((s) => isFilled(s) && (!onlyDone || s.done)).map(plainSet) }))
    .filter((e) => e.name && e.sets.length > 0)
}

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
