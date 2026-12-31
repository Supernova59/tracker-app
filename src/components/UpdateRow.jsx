import { Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { findUpdate } from '../lib/updates'
import { useT } from '../useT'

const UpdateRow = () => {
  const { t } = useT()
  // null, 'searching', 'latest', 'error', ou la version trouvée.
  const [state, setState] = useState(null)
  const search = async () => {
    setState('searching')
    try {
      setState((await findUpdate(__APP_VERSION__)) ?? 'latest')
    } catch {
      setState('error')
    }
  }
  return (
    <div className="py-1.5">
      {state?.url ? (
        <a href={state.url} target="_blank" rel="noreferrer" className="btn-main w-full"><Download size={18} aria-hidden="true" />{t('updateGet', { v: state.name })}</a>
      ) : (
        <button type="button" onClick={search} disabled={state === 'searching'} className="btn-text -ml-2 text-left"><RefreshCw size={18} aria-hidden="true" />{t('updateSearch')}</button>
      )}
      <p role="status" className="note">{typeof state === 'string' ? t(`update_${state}`) : state ? t('updateHelp') : ''}</p>
    </div>
  )
}

export default UpdateRow
