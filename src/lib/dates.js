// Dates au format AAAA-MM-JJ dans le fuseau de l'utilisateur (jamais en UTC).
export const toDateKey = (date = new Date()) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const addDays = (offset, from = new Date()) => {
  const date = new Date(from)
  date.setDate(date.getDate() + offset)
  return date
}

const localeOf = (lang) => (lang === 'en' ? 'en-GB' : 'fr-FR')

export const formatDay = (key, lang, options = { day: 'numeric', month: 'short' }) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(localeOf(lang), options)
}
