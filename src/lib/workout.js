import { exercisesDB, ROUTINES } from '../data/exercises'
import { newId } from './nutrition'
import { normalize } from './text'

const byName = new Map(exercisesDB.map((exercise) => [normalize(exercise.name), exercise]))

export const findExercise = (name) => byName.get(normalize(name))

// Groupes affichés, et les muscles de la base qu'ils contiennent.
export const GROUPS = {
  Pectoraux: ['Pectoraux'],
  Dos: ['Dos'],
  Jambes: ['Quadriceps', 'Ischio', 'Fessiers', 'Mollets'],
  Épaules: ['Épaules'],
  Bras: ['Biceps', 'Triceps'],
  Abdos: ['Abdos'],
  Cardio: ['Full body'],
}
const groupOf = (name) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(findExercise(name)?.muscle))

// Groupe d'une séance : celui de tous ses exercices, sinon « Mixte ».
export const sessionGroup = (exercises) => {
  const groups = new Set(exercises.map((e) => groupOf(e.name)).filter(Boolean))
  return groups.size === 1 ? [...groups][0] : 'Mixte'
}

// Ce qu'on mesure : minutes (cardio), secondes (gainage) ou répétitions.
export const fieldOf = (name) => ({ Temps: 'minutes', Tenue: 'seconds' })[findExercise(name)?.type] ?? 'reps'
export const fieldsFor = (name) => (fieldOf(name) === 'reps' ? ['weight', 'reps'] : [fieldOf(name)])

export const emptySet = () => ({ reps: 0, weight: 0, minutes: 0, seconds: 0 })

// Série sans son état « faite », propre à la séance en cours.
const plainSet = ({ reps = 0, weight = 0, minutes = 0, seconds = 0 }) => ({ reps, weight, minutes, seconds })
const plainSets = (name, sets) => {
  // Avant, le gainage se notait en minutes.
  if (fieldOf(name) === 'seconds') return sets.map(plainSet).map((s) => (s.seconds || !s.minutes ? s : { ...s, seconds: Math.round(s.minutes * 60), minutes: 0 }))
  return sets.map(plainSet)
}

// Copie complète : modifier une séance ne doit jamais modifier la routine d'origine.
export const cloneExercises = (exercises) =>
  exercises.map((exercise) => ({ id: newId(), name: exercise.name, sets: plainSets(exercise.name, exercise.sets) }))

const sortedSessions = (sessions) => [...sessions].sort((a, b) => b.date.localeCompare(a.date))

// Séries des dernières séances où l'exercice apparaît, de la plus récente à la plus ancienne.
export const recentSets = (sessions, name, count) => {
  const key = normalize(name)
  if (!key) return []
  return sortedSessions(sessions)
    .map((session) => session.exercises.find((e) => normalize(e.name) === key && e.sets.length > 0))
    .filter(Boolean)
    .slice(0, count)
    .map((exercise) => plainSets(name, exercise.sets))
}

export const lastSetsFor = (sessions, name) => recentSets(sessions, name, 1)[0] ?? null

// Exercice prêt à remplir : reprend la dernière séance, sinon trois séries vides (une en cardio).
export const newExercise = (name, sessions = []) => ({
  id: newId(),
  name,
  sets: lastSetsFor(sessions, name) ?? Array.from({ length: fieldOf(name) === 'minutes' ? 1 : 3 }, emptySet),
})

export const templates = Object.entries(ROUTINES).map(([name, ids]) => ({
  id: `template:${name}`,
  name,
  exercises: ids.map((id) => ({ name: exercisesDB.find((e) => e.id === id).name, sets: [] })),
}))

// Une routine repart des charges de la dernière séance, plus justes que celles enregistrées.
export const startExercises = (routine, sessions) =>
  routine.exercises.map((exercise) => {
    const fresh = newExercise(exercise.name, sessions)
    return lastSetsFor(sessions, exercise.name) || exercise.sets.length === 0 ? fresh : { ...fresh, sets: plainSets(exercise.name, exercise.sets) }
  })

// Routine à proposer : parmi les siennes si elles existent, celle faite il y a le plus longtemps.
export const suggestRoutine = (routines, sessions) => {
  const choices = routines.length > 0 ? routines : templates.filter((t) => t.name.startsWith('Maison') || t.name.startsWith('Débutant'))
  const lastDone = (routine) => sessions.reduce((latest, s) => (s.routine === routine.name && s.date > latest ? s.date : latest), '')
  return [...choices].sort((a, b) => lastDone(a).localeCompare(lastDone(b)))[0]
}

const best = (sets, field) => Math.max(0, ...sets.map((set) => set[field] || 0))
const total = (sets, field) => sets.reduce((sum, set) => sum + (set[field] || 0), 0)

// Haltères : petit saut. Barre et machines : les disques imposent souvent 2,5 kg.
export const weightStep = (name) => (/halt[eè]re|marteau|lat[eé]rales|oiseau|bulgare|t[eê]te/i.test(name) ? 1 : 2.5)

const HIGH_REPS = 12
const LOW_REPS = 8

// Prochain objectif, en double progression : d'abord des répétitions, puis de la charge.
// Si la dernière séance a reculé, on propose de refaire la précédente avant de monter.
export const nextTarget = (sessions, name) => {
  const [last, previous] = recentSets(sessions, name, 2)
  if (!last) return null
  const field = fieldOf(name)
  const weight = best(last, 'weight')
  if (previous && best(previous, 'weight') === weight && total(last, field) < total(previous, field))
    return { kind: 'repeat', last, sets: previous }
  if (field !== 'reps') {
    const step = field === 'minutes' ? 1 : 5
    return { kind: field, step, last, sets: last.map((s) => ({ ...s, [field]: s[field] + step })) }
  }
  const moreReps = last.map((s) => ({ ...s, reps: s.reps + 1 }))
  if (weight > 0 && last.every((s) => s.reps >= HIGH_REPS)) {
    const step = weightStep(name)
    return { kind: 'weight', step, last, sets: last.map((s) => ({ ...s, weight: s.weight + step, reps: LOW_REPS })), moreReps }
  }
  return { kind: 'reps', last, sets: moreReps }
}

const VALUES = ['reps', 'weight', 'minutes', 'seconds']
export const sameSets = (a, b) => a.length === b.length && a.every((s, i) => VALUES.every((v) => (s[v] || 0) === (b[i][v] || 0)))

export const describeSet = (set, format = String, at = 'à') => {
  if (set.minutes) return `${format(set.minutes)} min`
  if (set.seconds) return `${format(set.seconds)} s`
  return set.weight ? `${set.reps} ${at} ${format(set.weight)} kg` : `${set.reps}`
}

// « 3 × 10 à 12 kg » si toutes les séries sont identiques, sinon le détail.
export const describeSets = (sets, format, at) => {
  const parts = sets.map((set) => describeSet(set, format, at))
  if (parts.length > 1 && parts.every((p) => p === parts[0])) return `${parts.length} × ${parts[0]}`
  return parts.join(', ')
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

const UNITS = { minutes: 'min', seconds: 's', weight: 'kg', reps: 'reps' }

// Meilleure série par séance. Unité choisie selon l'exercice.
export const progressFor = (sessions, name) => {
  const key = normalize(name)
  const rows = sessions
    .map((session) => ({ date: session.date, sets: session.exercises.filter((e) => normalize(e.name) === key).flatMap((e) => plainSets(name, e.sets)) }))
    .filter((row) => row.sets.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  const main = fieldOf(name)
  const field = main === 'reps' && rows.some((r) => best(r.sets, 'weight') > 0) ? 'weight' : main
  return { unit: UNITS[field], points: rows.map((row) => ({ date: row.date, value: best(row.sets, field) })) }
}

const isFilled = (set) => VALUES.some((v) => set[v])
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

// Comparaison de deux séries : la charge d'abord, puis les répétitions ou la durée.
const topSet = (sets, field) =>
  sets.reduce((top, s) => ((s.weight || 0) > top.weight || ((s.weight || 0) === top.weight && (s[field] || 0) > top[field]) ? { weight: s.weight || 0, [field]: s[field] || 0 } : top), { weight: 0, [field]: 0 })

// Exercices où la séance dépasse tout ce qui précède. Une première fois n'est pas un record.
export const newRecords = (previousSessions, exercises) =>
  exercises.flatMap(({ name, sets }) => {
    const field = fieldOf(name)
    const key = normalize(name)
    const before = previousSessions.flatMap((s) => s.exercises.filter((e) => normalize(e.name) === key).flatMap((e) => plainSets(name, e.sets)))
    if (before.length === 0) return []
    const now = topSet(sets, field)
    const old = topSet(before, field)
    const beaten = now.weight > old.weight || (now.weight === old.weight && now[field] > old[field])
    return beaten ? [{ name, set: { ...emptySet(), ...now } }] : []
  })

// Où en est la séance : l'exercice choisi, sinon le premier qui a encore une série à faire.
export const currentStep = (exercises, chosen = null) => {
  const pending = (e) => e.sets.some((s) => !s.done)
  const exercise = exercises.find((e) => e.id === chosen) ?? exercises.find(pending) ?? null
  if (!exercise) return null
  const setIndex = exercise.sets.findIndex((s) => !s.done)
  return { exercise, index: exercises.indexOf(exercise), setIndex: setIndex < 0 ? null : setIndex }
}

// Valeurs proposées pour une série vide : celles de la série d'avant, sinon un point de départ courant.
const FIRST_TRY = { reps: 10, weight: 0, minutes: 10, seconds: 30 }
export const suggestedSet = (exercise, setIndex) => {
  const set = exercise.sets[setIndex]
  if (isFilled(set)) return set
  const before = exercise.sets[setIndex - 1]
  if (before && isFilled(before)) return { ...plainSet(before) }
  return { ...plainSet(set), ...Object.fromEntries(fieldsFor(exercise.name).map((field) => [field, FIRST_TRY[field]])) }
}

export const sessionStats = (exercises) => {
  const sets = exercises.flatMap((e) => e.sets)
  return { sets: sets.length, volume: Math.round(sets.reduce((sum, s) => sum + (s.weight || 0) * (s.reps || 0), 0)) }
}
