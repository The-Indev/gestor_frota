const tones = {
  green:  'bg-emerald-100 text-emerald-700',
  red:    'bg-red-100 text-red-700',
  amber:  'bg-amber-100 text-amber-800',
  slate:  'bg-slate-100 text-slate-700',
  brand:  'bg-brand-100 text-brand-700',
}

export default function Badge({ tone = 'slate', children, className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
        tones[tone],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
