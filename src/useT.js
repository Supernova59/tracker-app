import { useMemo } from 'react'
import { labelOf, translate } from './data/translations'
import { formatNumber } from './lib/dates'
import { useStore } from './store'

export const useT = () => {
  const lang = useStore((s) => s.lang)
  return useMemo(() => {
    const t = (key, params) => translate(lang, key, params)
    const n = (value, digits) => formatNumber(value, lang, digits)
    return {
      lang,
      t,
      n,
      label: (value) => labelOf(lang, value),
      // Quantité d'une ligne de repas : « 2 œufs », « 150 g », « Grosse, ≈ 490 g ».
      quantity: (line) => {
        const { kind, amount, unit, countInfo, grams } = line
        if (kind === 'count') return `${n(amount, 2)} ${amount >= 2 ? countInfo.plural : countInfo.singular}`
        if (kind === 'grams') return `${n(amount, 1)} ${unit}`
        if (grams) return `≈ ${n(grams)} ${unit}`
        return t('portions', { n: n(amount, 2), raw: amount })
      },
    }
  }, [lang])
}
