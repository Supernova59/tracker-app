import { exercisesDB } from '../data/exercises'
import { MUSCLES, TRAINS } from '../data/muscles'
import { fieldOf, findExercise } from './workout'

// Repères simples : un muscle bien travaillé récupère en 2 à 3 jours,
// et progresse avec une dizaine de séries par semaine.
const RECOVERY_DAYS = 3
export const WEEKLY_SETS = 10

const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

// Une série compte pour 1 sur les muscles principaux, 0,5 sur ceux qui aident. Dix minutes de cardio valent une série.
const effortOf = ({ name, sets }) => (fieldOf(name) === 'minutes' ? sets.reduce((sum, s) => sum + (s.minutes || 0), 0) / 10 : sets.length)

export const muscleState = (sessions, today) => {
  const state = Object.fromEntries(MUSCLES.map((m) => [m, { fatigue: 0, week: 0, last: null }]))
  for (const session of sessions) {
    const days = daysBetween(session.date, today)
    if (!(days >= 0)) continue
    for (const exercise of session.exercises) {
      const trains = TRAINS[findExercise(exercise.name)?.id]
      if (!trains) continue
      const effort = effortOf(exercise)
      trains.forEach((muscles, helping) => {
        for (const muscle of muscles) {
          const entry = state[muscle]
          const share = effort * (helping ? 0.5 : 1)
          entry.fatigue += share * Math.max(0, 1 - days / RECOVERY_DAYS)
          if (days < 7) entry.week += share
          if (!helping && effort > 0 && (entry.last === null || days < entry.last)) entry.last = days
        }
      })
    }
  }
  for (const entry of Object.values(state)) entry.status = entry.fatigue >= 3 ? 'tired' : entry.fatigue >= 1 ? 'recovering' : 'ready'
  return state
}

export const GEARS = ['none', 'dumbbells', 'gym']
const DUMBBELLS = new Set([2, 6, 10, 34, 35, 36, 37, 38, 39, 41])
// Demandent déjà de la force ou de la technique : proposés seulement si on les a déjà faits.
const ADVANCED = new Set([11, 20, 21, 25, 30, 31, 32, 33, 48])
const NO_GEAR = new Set([19, 22, 23, 24, 26, 30, 31, 33, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50])
const possible = (id, gear) => NO_GEAR.has(id) || (gear !== 'none' && DUMBBELLS.has(id)) || gear === 'gym'

const SETS = 3
const WORK_SECONDS = 40
// Durée d'un exercice : trois séries, leurs repos, et l'installation.
export const secondsPerExercise = (rest) => SETS * (WORK_SECONDS + rest) + 30

// Petit hasard reproductible : même numéro de proposition, même séance.
const shuffle = (id, seed) => {
  const x = Math.sin(id * 127.1 + seed * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export const composeWorkout = ({ sessions, today, minutes, gear, rest = 90, seed = 0 }) => {
  const state = muscleState(sessions, today)
  const done = new Set(sessions.flatMap((s) => s.exercises.map((e) => findExercise(e.name)?.id)))
  const need = (muscle) => {
    const { status, week } = state[muscle]
    return { ready: 1, recovering: 0.35, tired: -0.6 }[status] + Math.max(0, 1 - week / WEEKLY_SETS) * 0.5
  }
  const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length
  const pool = exercisesDB.filter((e) => e.type !== 'Temps' && e.muscle !== 'Full body' && possible(e.id, gear) && (!ADVANCED.has(e.id) || done.has(e.id)))
  const count = Math.max(2, Math.min(10, Math.round((minutes * 60) / secondsPerExercise(rest))))

  const picked = []
  const covered = {}
  while (picked.length < count) {
    const best = pool
      .filter((e) => !picked.includes(e))
      .map((exercise) => {
        const [main, helpers] = TRAINS[exercise.id]
        const repeat = main.reduce((sum, m) => sum + (covered[m] ?? 0), 0) / main.length
        const twin = picked.some((p) => p.baseName === exercise.baseName) ? 0.8 : 0
        // Les gestes qui engagent plus de muscles rentabilisent mieux le temps.
        const wide = Math.min(4, main.length + helpers.length) * 0.08
        return { exercise, score: average(main.map(need)) - repeat * 0.9 - twin + wide + (done.has(exercise.id) ? 0.12 : 0) + (gear !== 'none' && !NO_GEAR.has(exercise.id) ? 0.25 : 0) + shuffle(exercise.id, seed) * 0.4 }
      })
      .sort((a, b) => b.score - a.score)[0]
    if (!best) break
    picked.push(best.exercise)
    const [main, helpers] = TRAINS[best.exercise.id]
    for (const m of main) covered[m] = (covered[m] ?? 0) + 1
    for (const m of helpers) covered[m] = (covered[m] ?? 0) + 0.35
  }

  // Gros gestes d'abord, abdos et gainage à la fin.
  const order = (e) => (e.muscle === 'Abdos' ? 0 : TRAINS[e.id][0].length + TRAINS[e.id][1].length)
  const exercises = picked.sort((a, b) => order(b) - order(a))
  const muscles = MUSCLES.filter((m) => exercises.some((e) => TRAINS[e.id][0].includes(m)))
  return {
    exercises: exercises.map(({ name }) => ({ name, sets: [] })),
    muscles,
    // Muscles encore fatigués que la séance touche quand même, faute de mieux.
    tired: muscles.filter((m) => state[m].status === 'tired'),
    minutes: Math.round((exercises.length * secondsPerExercise(rest)) / 60),
  }
}
