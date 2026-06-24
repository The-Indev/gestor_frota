import { useState } from 'react'
import { Car, Receipt, Wallet } from 'lucide-react'
import BottomSheet from '../ui/BottomSheet'
import VehicleForm from './VehicleForm'
import CostForm from './CostForm'
import RevenueForm from './RevenueForm'

const tabs = [
  { id: 'custo',   label: 'Gasto',   icon: Wallet  },
  { id: 'receita', label: 'Receita', icon: Receipt },
  { id: 'veiculo', label: 'Veículo', icon: Car     },
]

export default function QuickEntrySheet({ open, onClose, veiculoId, defaultTab = 'custo' }) {
  const [active, setActive] = useState(defaultTab)

  const title = {
    custo: 'Lançar gasto',
    receita: 'Lançar receita',
    veiculo: 'Novo veículo',
  }[active]

  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="mb-3 grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1">
        {tabs.map((t) => {
          const Icon = t.icon
          const isActive = active === t.id
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={[
                'flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800',
              ].join(' ')}
            >
              <Icon size={16} />
              {t.label}
            </button>
          )
        })}
      </div>

      {active === 'custo'   && <CostForm    veiculoId={veiculoId} onSuccess={onClose} />}
      {active === 'receita' && <RevenueForm veiculoId={veiculoId} onSuccess={onClose} />}
      {active === 'veiculo' && <VehicleForm                       onSuccess={onClose} />}
    </BottomSheet>
  )
}
