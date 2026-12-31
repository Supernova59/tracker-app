import { useState } from 'react'
import { parseBackup } from '../lib/backup'
import { useStore } from '../store'
import { useT } from '../useT'
import Sheet from './Sheet'

const ImportButton = ({ label, className, confirm = true }) => {
  const { t } = useT()
  const { importData, notify } = useStore()
  const [pending, setPending] = useState(null)

  const apply = async (data) => {
    setPending(null)
    if (await importData(data)) notify('importDone')
  }
  const handleFile = async (event) => {
    const input = event.target
    const file = input.files[0]
    if (!file) return
    try {
      const data = parseBackup(await file.text())
      if (confirm) setPending(data)
      else await apply(data)
    } catch {
      notify('importError')
    } finally {
      input.value = ''
    }
  }

  return (
    <>
      <label className={`${className} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-action`}>
        {label}
        <input type="file" onChange={handleFile} className="sr-only" />
      </label>
      {pending && (
        <Sheet title={t('import')} onClose={() => setPending(null)}>
          <p className="mb-4">{t('confirmImport', { meals: pending.meals?.length ?? 0, sessions: pending.sessions?.length ?? 0 })}</p>
          <button type="button" onClick={() => apply(pending)} className="btn-main w-full">{t('replaceData')}</button>
          <button type="button" onClick={() => setPending(null)} className="btn-soft mt-2 w-full">{t('cancel')}</button>
        </Sheet>
      )}
    </>
  )
}

export default ImportButton
