import { Plus } from 'lucide-react'

export default function FAB({ onClick, label = 'Novo lançamento' }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center
                 rounded-full bg-brand-600 text-white shadow-fab transition
                 hover:bg-brand-700 active:scale-95 active:bg-brand-800
                 safe-bottom lg:bottom-8 lg:right-8 lg:h-16 lg:w-16"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <Plus size={28} strokeWidth={2.5} />
    </button>
  )
}
