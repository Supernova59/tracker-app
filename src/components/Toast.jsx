import { createPortal } from 'react-dom'
import { useStore } from '../store'
import { useT } from '../useT'

const Toast = () => {
  const { t } = useT()
  const toast = useStore((s) => s.toast)
  const closeToast = useStore((s) => s.closeToast)
  return createPortal(
    <div role="status" className="pointer-events-none fixed inset-x-4 z-[60] flex justify-center" style={{ bottom: 'calc(5.5rem + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))' }}>
      {toast && (
        <p key={toast.id} className="sheet-in pointer-events-auto flex min-h-[3rem] max-w-[480px] items-center gap-1 rounded-lg bg-ink px-4 text-sm font-semibold text-surface shadow-lg">
          <span className="py-2.5">{t(toast.key, toast.params)}</span>
          {toast.undo && (
            <button type="button" onClick={() => { toast.undo(); closeToast() }} className="-mr-2 min-h-[2.75rem] shrink-0 px-3 font-bold underline underline-offset-4">{t('undo')}</button>
          )}
        </p>
      )}
    </div>,
    document.body,
  )
}

export default Toast
