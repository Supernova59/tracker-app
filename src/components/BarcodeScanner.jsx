import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode, Html5QrcodeSupportedFormats as Formats } from 'html5-qrcode'
import { useT } from '../useT'
import Modal from './Modal'

const FORMATS = [Formats.EAN_13, Formats.EAN_8, Formats.UPC_A, Formats.UPC_E]

const BarcodeScanner = ({ onScan, onClose }) => {
  const { t } = useT()
  const container = useRef(null)
  const onScanRef = useRef(onScan)
  const [cameraError, setCameraError] = useState(false)
  const [code, setCode] = useState('')

  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    // Un élément par lancement : l'arrêt du précédent ne gêne pas le suivant.
    const view = document.createElement('div')
    view.id = `reader-${Math.random().toString(36).slice(2)}`
    container.current.append(view)
    const scanner = new Html5Qrcode(view.id, { formatsToSupport: FORMATS, verbose: false })
    let active = true

    const started = scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 130 } },
        (text) => {
          if (!active) return
          active = false
          onScanRef.current(text)
        },
        () => {},
      )
      .then(() => true)
      .catch(() => {
        if (active) setCameraError(true)
        return false
      })

    return () => {
      active = false
      started
        .then((ok) => ok && scanner.stop())
        .catch(() => {})
        .finally(() => view.remove())
    }
  }, [])

  const submit = (event) => {
    event.preventDefault()
    if (/^\d{8,14}$/.test(code)) onScan(code)
  }

  return (
    <Modal title={t('scanTitle')} onClose={onClose}>
      <div ref={container} className="overflow-hidden rounded-xl" />
      {cameraError && <p className="mb-3 text-sm text-rose-600 dark:text-rose-400">{t('cameraError')}</p>}
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.trim())} placeholder={t('typeBarcode')} aria-label={t('typeBarcode')} className="input" />
        <button type="submit" disabled={!/^\d{8,14}$/.test(code)} className="btn-primary">{t('ok')}</button>
      </form>
    </Modal>
  )
}

export default BarcodeScanner
