// Graduations « rondes » qui encadrent les valeurs.
export const niceTicks = (min, max, count = 4) => {
  if (min === max) {
    const margin = Math.max(1, Math.abs(max) * 0.05)
    return niceTicks(Math.max(0, min - margin), max + margin, count)
  }
  const span = max - min
  const raw = span / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)
  const start = Math.floor(min / step) * step
  const ticks = []
  for (let v = start; ticks.length < 12; v += step) {
    ticks.push(Math.round(v * 1000) / 1000)
    if (v >= max) break
  }
  return ticks
}
