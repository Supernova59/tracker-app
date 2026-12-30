import { labelOf, translate } from './data/translations'
import { useStore } from './store'

export const useT = () => {
  const lang = useStore((s) => s.lang)
  return {
    lang,
    t: (key, params) => translate(lang, key, params),
    label: (value) => labelOf(lang, value),
  }
}
