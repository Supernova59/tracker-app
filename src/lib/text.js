// Forme comparable d'un texte : sans accents, sans casse, sans espaces superflus.
export const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// Chaque mot cherché doit apparaître : « poulet curry » trouve « Curry de poulet ».
export const matches = (text, query) => {
  const haystack = normalize(text)
  return normalize(query).split(' ').every((word) => haystack.includes(word))
}
