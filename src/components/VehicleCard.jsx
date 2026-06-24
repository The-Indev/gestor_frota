import { Link } from 'react-router-dom'
import { ChevronRight, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import Badge from './ui/Badge'
import { formatBRLFromCents } from '../lib/money'

const STATUS_VEICULO = {
  disponivel: { tone: 'brand', label: 'Disponível' },
  alugado:    { tone: 'green', label: 'Alugado' },
  manutencao: { tone: 'amber', label: 'Manutenção' },
}

export default function VehicleCard({ veiculo, summary }) {
  const isProfit = summary.status === 'positivo'
  const isLoss   = summary.status === 'negativo'
  const TrendIcon = isProfit ? TrendingUp : isLoss ? TrendingDown : Minus
  const statusMeta = STATUS_VEICULO[veiculo.status] ?? STATUS_VEICULO.disponivel

  return (
    <Link
      to={`/veiculos/${veiculo.id}`}
      className="card flex items-center gap-3 active:scale-[0.99] transition"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {veiculo.placa}
          </h3>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
        </div>
        <p className="mt-0.5 truncate text-sm text-slate-500">
          {veiculo.modelo} · {veiculo.ano}
        </p>

        {/* barra de cobertura: quanto da receita cobre o custo */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cobertura</span>
            <span className="font-medium text-slate-700">{summary.cobertura}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={[
                'h-full rounded-full transition-all',
                isProfit ? 'bg-emerald-500' : isLoss ? 'bg-red-500' : 'bg-slate-400',
              ].join(' ')}
              style={{ width: `${summary.cobertura}%` }}
            />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Badge tone={isProfit ? 'green' : isLoss ? 'red' : 'slate'}>
            <TrendIcon size={12} />
            {isProfit
              ? 'Se pagando'
              : isLoss
              ? 'Não está se pagando'
              : 'Neutro'}
          </Badge>
          <span className="text-sm font-semibold text-slate-900">
            {formatBRLFromCents(summary.lucroCents)}
          </span>
        </div>
      </div>

      <ChevronRight className="text-slate-400" />
    </Link>
  )
}
