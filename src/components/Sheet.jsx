import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { onBack } from '../lib/native'
import { useSheets } from '../sheets'
import { useT } from '../useT'

// Panneau qui monte du bas. Se ferme avec la croix, le fond, Échap ou le bouton retour d'Android.
const Sheet = ({ title, onClose, children, footer, tall = false, full = false, lead }) => {
  const { t } = useT()
  const id = useId()
  const panel = useRef(null)
  const close = useRef(onClose)
  const isTop = useSheets((s) => s.open.at(-1) === id)

  useEffect(() => {
    close.current = onClose
  }, [onClose])

  useEffect(() => {
    const { push, remove } = useSheets.getState()
    const before = document.activeElement
    push(id)
    const offBack = onBack(() => close.current())
    const onKey = (event) => {
      if (event.key === 'Escape' && useSheets.getState().open.at(-1) === id) close.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      remove(id)
      offBack()
      document.removeEventListener('keydown', onKey)
      // Une fois la page derrière de nouveau active.
      requestAnimationFrame(() => before?.focus?.())
    }
  }, [id])

  // Une fenêtre inerte ne peut pas prendre le focus : on attend qu'elle passe au premier plan.
  useEffect(() => {
    if (!isTop || panel.current.contains(document.activeElement)) return
    ;(panel.current.querySelector('[data-autofocus]') ?? panel.current).focus()
  }, [isTop])

  return createPortal(
    <div inert={!isTop} className="fixed inset-0 z-50 flex items-end justify-center">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/55" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`sheet-in relative flex w-full max-w-[520px] flex-col bg-surface outline-none ${full ? 'h-[100dvh]' : tall ? 'h-[92dvh] rounded-t-2xl' : 'max-h-[92dvh] rounded-t-2xl'}`}
      >
        {full && <div style={{ height: 'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))' }} />}
        <div className="flex items-center gap-1 py-2 pl-4 pr-2">
          {lead}
          <h2 className="min-w-0 flex-1 truncate text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('close')} className="btn-icon"><X size={22} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5">{children}</div>
        {footer && <div className="border-t border-line px-4 py-3">{footer}</div>}
        <div style={{ height: 'var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))' }} />
      </div>
    </div>,
    document.body,
  )
}

export default Sheet
