import { useStore } from '../store'
import { useT } from '../useT'

const Toast = () => {
  const { t } = useT()
  const toast = useStore((s) => s.toast)
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-28 z-[60] flex justify-center">
      {toast && (
        <p className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl dark:bg-slate-100 dark:text-slate-900">
          {t(toast.key, toast.params)}
        </p>
      )}
    </div>
  )
}

export default Toast
