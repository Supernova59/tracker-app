import { useT } from '../useT'

const Modal = ({ title, onClose, children }) => {
  const { t } = useT()
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex overflow-y-auto bg-black/60 p-4">
      <div className="card m-auto w-full max-w-[420px] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('close')} className="btn-icon -mr-2">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal
