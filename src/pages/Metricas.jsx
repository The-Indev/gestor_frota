import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Car, ChevronDown, ArrowUpCircle, ArrowDownCircle, LineChart, Pencil, Plus,
} from 'lucide-react'
import { useFleetStore } from '../store/useFleetStore'
import { formatBRLFromCents } from '../lib/money'
import { summarizeFleetFinance } from '../lib/calculations'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import BottomSheet from '../components/ui/BottomSheet'
import VehicleValueForm, { TIPOS_AQUISICAO } from '../components/forms/VehicleValueForm'

const tipoLabel = (value) =>
  TIPOS_AQUISICAO.find((t) => t.value === value)?.label ?? null

// azul p/ valores informativos, verde p/ entradas, vermelho p/ saídas —
// mesma linguagem de cores do extrato de referência.
const TONE = {
  blue: 'text-brand-600',
  green: 'text-emerald-600',
  red: 'text-red-700',
  darkred: 'text-red-900',
}

const formatPct = (pct) => `${Math.abs(pct).toFixed(2).replace('.', ',')}%`

function Row({ label, tone = 'blue', children }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 last:border-0">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${TONE[tone]}`}>
        {children}
      </span>
    </div>
  )
}

function PctRow({ label, pct }) {
  const up = pct >= 0
  const Icon = up ? ArrowUpCircle : ArrowDownCircle
  return (
    <Row label={label} tone={up ? 'green' : 'red'}>
      <Icon size={16} className={up ? 'text-emerald-500' : 'text-red-500'} />
      {formatPct(pct)}
    </Row>
  )
}

// Card estilo extrato: cabeçalho azul recolhível + linhas rótulo/valor.
function FinanceCard({ title, badge, defaultOpen = true, children, footer }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 bg-brand-600 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-bold uppercase tracking-wide text-white">
            {title}
          </span>
          {badge}
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
          <ChevronDown
            size={16}
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
      {open && (
        <div>
          {children}
          {footer}
        </div>
      )}
    </section>
  )
}

function VehicleFinanceCard({ veiculo, finance, onEditValue }) {
  const temCompra = finance.compradoPorCents > 0
  const tipo = tipoLabel(veiculo.tipo_aquisicao)

  return (
    <FinanceCard
      title={`${veiculo.placa} · ${veiculo.modelo}`}
      badge={
        finance.vendido ? (
          <Badge tone="green">Vendido</Badge>
        ) : !temCompra ? (
          <Badge tone="amber">Sem valores</Badge>
        ) : null
      }
    >
      {temCompra ? (
        <>
          {finance.fipeCents > 0 && (
            <Row label="Preço FIPE">
              {formatBRLFromCents(finance.fipeCents)}
              <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500 text-white">
                <LineChart size={12} />
              </span>
            </Row>
          )}
          <Row label={tipo ? `Comprado por (${tipo})` : 'Comprado por'}>
            {formatBRLFromCents(finance.compradoPorCents)}
          </Row>
          <Row label="Despesas com compra" tone="red">
            {formatBRLFromCents(finance.despesasCompraCents)}
          </Row>
          <Row label="Custo com compra">
            {formatBRLFromCents(finance.custoCompraCents)}
          </Row>
          <Row label="Receitas" tone="green">
            {formatBRLFromCents(finance.receitaPagaCents)}
          </Row>
          <Row label="Despesas" tone="red">
            {formatBRLFromCents(finance.custoTotalCents)}
          </Row>
          <Row label="Custo atual do carro" tone="darkred">
            {formatBRLFromCents(finance.custoAtualCents)}
          </Row>
          {finance.vendido ? (
            <>
              <Row label="Vendido por">
                {formatBRLFromCents(finance.vendidoPorCents)}
              </Row>
              <Row
                label="Lucro da venda"
                tone={finance.lucroVendaCents >= 0 ? 'green' : 'red'}
              >
                {formatBRLFromCents(finance.lucroVendaCents)}
              </Row>
              {finance.percentualLucro != null && (
                <PctRow label="Percentual de lucro" pct={finance.percentualLucro} />
              )}
            </>
          ) : (
            <Row
              label="Resultado atual"
              tone={finance.resultadoAtualCents >= 0 ? 'green' : 'red'}
            >
              {formatBRLFromCents(finance.resultadoAtualCents)}
            </Row>
          )}
        </>
      ) : (
        <>
          <Row label="Receitas" tone="green">
            {formatBRLFromCents(finance.receitaPagaCents)}
          </Row>
          <Row label="Despesas" tone="red">
            {formatBRLFromCents(finance.custoTotalCents)}
          </Row>
          <p className="px-4 py-3 text-xs text-slate-500">
            Lance os valores de compra para ver o resumo financeiro completo.
          </p>
        </>
      )}

      <div className="flex gap-2 border-t border-slate-100 px-4 py-3">
        <Button
          variant="secondary"
          onClick={onEditValue}
          className="flex-1 !py-2 text-xs"
        >
          {temCompra ? <Pencil size={14} /> : <Plus size={14} />}
          {temCompra ? 'Editar valores' : 'Lançar valores'}
        </Button>
        <Link
          to={`/veiculos/${veiculo.id}`}
          className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
        >
          Ver veículo
        </Link>
      </div>
    </FinanceCard>
  )
}

export default function Metricas() {
  const veiculos = useFleetStore((s) => s.veiculos)
  const custos = useFleetStore((s) => s.custos)
  const receitas = useFleetStore((s) => s.receitas)
  const loading = useFleetStore((s) => s.loading)
  const error = useFleetStore((s) => s.error)
  const fetchAll = useFleetStore((s) => s.fetchAll)

  // Veículo cujos valores estão sendo lançados/editados (abre o BottomSheet).
  const [valueTarget, setValueTarget] = useState(null)

  useEffect(() => {
    if (veiculos.length === 0) fetchAll()
  }, [fetchAll]) // eslint-disable-line react-hooks/exhaustive-deps

  const { porVeiculo, total } = useMemo(
    () => summarizeFleetFinance(veiculos, custos, receitas),
    [veiculos, custos, receitas]
  )

  const targetVeiculo = valueTarget
    ? veiculos.find((v) => v.id === valueTarget)
    : null

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm text-slate-500">Métricas gerais</p>
        <h1 className="text-2xl font-bold text-slate-900">Resumo financeiro</h1>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <FinanceCard title="Resumo financeiro — frota">
        <Row label="Custo com compra">
          {formatBRLFromCents(total.custoCompraCents)}
        </Row>
        <Row label="Receitas" tone="green">
          {formatBRLFromCents(total.receitaCents)}
        </Row>
        <Row label="Despesas" tone="red">
          {formatBRLFromCents(total.despesasCents)}
        </Row>
        <Row label="Vendas">
          {formatBRLFromCents(total.vendasCents)}
        </Row>
        <Row
          label="Resultado final"
          tone={total.resultadoFinalCents >= 0 ? 'green' : 'red'}
        >
          {formatBRLFromCents(total.resultadoFinalCents)}
        </Row>
        {total.percentualLucro != null && (
          <PctRow label="Percentual de lucro" pct={total.percentualLucro} />
        )}
      </FinanceCard>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Por veículo</h2>

        {loading && veiculos.length === 0 && (
          <div className="card text-sm text-slate-500">Carregando…</div>
        )}

        {!loading && veiculos.length === 0 && (
          <EmptyState
            icon={Car}
            title="Nenhum veículo cadastrado"
            description="Cadastre um veículo no início para ver as métricas aqui."
            action={
              <Link to="/">
                <Button>Ir ao início</Button>
              </Link>
            }
          />
        )}

        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-3">
          {porVeiculo.map(({ veiculo, finance }) => (
            <VehicleFinanceCard
              key={veiculo.id}
              veiculo={veiculo}
              finance={finance}
              onEditValue={() => setValueTarget(veiculo.id)}
            />
          ))}
        </div>
      </section>

      <BottomSheet
        open={!!targetVeiculo}
        onClose={() => setValueTarget(null)}
        title="Resumo financeiro do veículo"
      >
        {targetVeiculo && (
          <VehicleValueForm
            veiculo={targetVeiculo}
            onSuccess={() => setValueTarget(null)}
          />
        )}
      </BottomSheet>
    </div>
  )
}
