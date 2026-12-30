import { parseBackup } from '../lib/backup'
import { useStore } from '../store'
import { useT } from '../useT'

const ImportButton = ({ label, className, confirm = true }) => {
  const { t } = useT()
  const update = useStore((s) => s.update)
  const notify = useStore((s) => s.notify)

  const handleFile = async (event) => {
    const input = event.target
    const file = input.files[0]
    if (!file) return
    try {
      const data = parseBackup(await file.text())
      if (confirm && !window.confirm(t('confirmImport'))) return
      if (await update({ ...data, onboarded: true })) notify('importDone')
    } catch {
      notify('importError')
    } finally {
      input.value = ''
    }
  }

  return (
    <label className={`${className} block cursor-pointer text-center focus-within:ring-2 focus-within:ring-indigo-500`}>
      {label}
      <input type="file" onChange={handleFile} className="sr-only" />
    </label>
  )
}

export default ImportButton
