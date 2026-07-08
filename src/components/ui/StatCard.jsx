const tones = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  red:   'bg-red-50 text-red-700 ring-red-100',
  slate: 'bg-slate-50 text-slate-700 ring-slate-100',
}

export default function StatCard({ label, value, icon: Icon, tone = 'slate', hint, className = '' }) {
  return (
    <div className={`card flex items-start gap-3 ${className}`}>
      {Icon && (
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${tones[tone]}`}>
          <Icon size={20} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-0.5 truncate text-lg font-semibold text-slate-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  )
}
