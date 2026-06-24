import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { useToast } from '../../store/useToast'

const tones = {
  success: { Icon: CheckCircle2, ring: 'ring-emerald-200', text: 'text-emerald-700', bg: 'bg-emerald-50' },
  error:   { Icon: AlertCircle,  ring: 'ring-red-200',     text: 'text-red-700',     bg: 'bg-red-50' },
  info:    { Icon: Info,         ring: 'ring-slate-200',   text: 'text-slate-700',   bg: 'bg-white' },
}

export default function ToastViewport() {
  const toasts = useToast((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[60] flex flex-col items-center gap-2 px-3 safe-top">
      {toasts.map((t) => {
        const tone = tones[t.kind] ?? tones.info
        const { Icon } = tone
        return (
          <div
            key={t.id}
            className={`pointer-events-auto w-full max-w-md rounded-2xl px-4 py-3 shadow-md ring-1 ${tone.bg} ${tone.ring} ${tone.text} animate-fade-in flex items-start gap-3`}
          >
            <Icon size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm font-medium">{t.message}</p>
          </div>
        )
      })}
    </div>
  )
}
