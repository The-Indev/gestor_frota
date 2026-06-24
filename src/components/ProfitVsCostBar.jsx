import { formatBRLFromCents } from '../lib/money'

// Visualização simples: duas barras horizontais comparando receita paga vs custos.
// Largura proporcional ao maior dos dois, com mínimo de 4% para visibilidade.
export default function ProfitVsCostBar({ receitaCents = 0, custoCents = 0 }) {
  const max = Math.max(receitaCents, custoCents, 1)
  const widthPct = (v) => Math.max(4, Math.round((v / max) * 100))

  return (
    <div className="card space-y-4">
      <div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Receita paga</span>
          <span className="font-semibold text-emerald-700">
            {formatBRLFromCents(receitaCents)}
          </span>
        </div>
        <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${widthPct(receitaCents)}%` }}
          />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Custos totais</span>
          <span className="font-semibold text-red-700">
            {formatBRLFromCents(custoCents)}
          </span>
        </div>
        <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-red-500 transition-all"
            style={{ width: `${widthPct(custoCents)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
