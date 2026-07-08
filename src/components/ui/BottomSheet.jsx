import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function BottomSheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/40 animate-fade-in"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-lg rounded-t-3xl bg-white shadow-sheet animate-slide-up
                   sm:mx-4 sm:rounded-3xl sm:max-h-[90vh] max-h-[92vh] flex flex-col lg:max-w-xl"
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-slate-200 sm:hidden absolute left-1/2 -translate-x-1/2 top-2" />
          <h2 className="text-base font-semibold text-slate-900 mt-3 sm:mt-0">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="ml-auto -mr-2 rounded-full p-2 text-slate-500 hover:bg-slate-100 active:bg-slate-200"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-6 safe-bottom">{children}</div>
      </div>
    </div>
  )
}
