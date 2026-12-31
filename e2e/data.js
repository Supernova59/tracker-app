// Sauvegarde d'essai, calée sur le jour du test.
const key = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const line = (id, dishId, name, calories) => ({ uniqueId: id, dishId, name, kind: 'portion', amount: 1, unit: 'g', estimated: true, grams: 300, calcCalories: calories, calcProtein: 30, calcCarbs: 80, calcFat: 20 })
const meal = (offset, moment, ...lines) => ({
  id: `${offset}${moment}`, date: key(offset), moment, ingredients: lines,
  totals: { calories: lines.reduce((s, l) => s + l.calcCalories, 0), protein: 30, carbs: 80, fat: 20 },
})
const set = (reps, weight = 0) => ({ reps, weight, minutes: 0, seconds: 0 })

export const backup = () => ({
  app: 'tracker-app',
  version: 2,
  data: {
    meals: Array.from({ length: 20 }, (_, i) => [
      meal(-1 - i, 'lunch', line(`l${i}`, 'lasagnes', 'Lasagnes bolognaise', 1300)),
      meal(-1 - i, 'dinner', line(`d${i}`, 'soupe', 'Soupe de légumes', 1100)),
    ]).flat(),
    sessions: [
      { id: 'a', date: key(-2), muscleGroup: 'Mixte', routine: 'Ma routine', minutes: 30, exercises: [{ id: '1', name: 'Curl marteau', sets: [set(12, 10), set(12, 10), set(12, 10)] }, { id: '2', name: 'Pompes', sets: [set(15), set(14), set(12)] }] },
      { id: 'b', date: key(-9), muscleGroup: 'Pectoraux', exercises: [{ id: '3', name: 'Pompes', sets: [set(12), set(12), set(12)] }] },
    ],
    weight: [-24, -20, -16, -12, -8, -4, -1].map((o) => ({ date: key(o), weight: Math.round((70 + (0.3 * o) / 7) * 10) / 10 })),
    goals: { calories: 2100, protein: 140, carbs: 230, fat: 70 },
    profile: { gender: 'male', age: 30, height: 178, activity: 1.375, goal: 'gain' },
    routines: [{ id: 'r', name: 'Ma routine', exercises: [{ name: 'Curl marteau', sets: [set(8, 8)] }, { name: 'Pompes', sets: [set(8)] }] }],
  },
})
