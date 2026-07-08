import { useEffect, useMemo, useState } from 'react'
import { TrendingUp, TrendingDown, Wallet, Car } from 'lucide-react'
import { useFleetStore } from '../store/useFleetStore'
import { formatBRLFromCents } from '../lib/money'
import { summarizeVehicle, summarizeMonth } from '../lib/calculations'
import StatCard from '../components/ui/StatCard'
import VehicleCard from '../components/VehicleCard'
import EmptyState from '../components/ui/EmptyState'
import FAB from '../components/ui/FAB'
import QuickEntrySheet from '../components/forms/QuickEntrySheet'
import Button from '../components/ui/Button'

export default function Dashboard() {
  const veiculos = useFleetStore((s) => s.veiculos)
  const custos = useFleetStore((s) => s.custos)
  const receitas = useFleetStore((s) => s.receitas)
  const loading = useFleetStore((s) => s.loading)
  const error = useFleetStore((s) => s.error)
  const fetchAll = useFleetStore((s) => s.fetchAll)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [defaultTab, setDefaultTab] = useState('custo')

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const monthSummary = useMemo(
    () => summarizeMonth(custos, receitas),
    [custos, receitas]
  )

  const vehicleSummaries = useMemo(
    () => veiculos.map((v) => ({
      veiculo: v,
      summary: summarizeVehicle(v.id, custos, receitas),
    })),
    [veiculos, custos, receitas]
  )

  const openSheet = (tab) => {
    setDefaultTab(tab)
    setSheetOpen(true)
  }

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm text-slate-500">Resumo do mês</p>
        <h1 className="text-2xl font-bold text-slate-900">Sua frota hoje</h1>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
        <StatCard
          label="Receita (pago)"
          value={formatBRLFromCents(monthSummary.receitaCents)}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Custos"
          value={formatBRLFromCents(monthSummary.custoCents)}
          icon={Wallet}
          tone="red"
        />
        <StatCard
          className="col-span-2 lg:col-span-1"
          label="Lucro líquido do mês"
          value={formatBRLFromCents(monthSummary.lucroCents)}
          icon={monthSummary.lucroCents >= 0 ? TrendingUp : TrendingDown}
          tone={monthSummary.lucroCents >= 0 ? 'green' : 'red'}
          hint={
            monthSummary.lucroCents >= 0
              ? 'No azul este mês'
              : 'No vermelho este mês'
          }
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Veículos</h2>
          <Button variant="ghost" onClick={() => openSheet('veiculo')}>
            + Novo
          </Button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
            {error}
          </div>
        )}

        {loading && veiculos.length === 0 && (
          <div className="card text-sm text-slate-500">Carregando…</div>
        )}

        {!loading && veiculos.length === 0 && (
          <EmptyState
            icon={Car}
            title="Nenhum veículo cadastrado"
            description="Comece adicionando o primeiro carro da sua frota."
            action={
              <Button onClick={() => openSheet('veiculo')}>
                Cadastrar veículo
              </Button>
            }
          />
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 lg:gap-4">
          {vehicleSummaries.map(({ veiculo, summary }) => (
            <VehicleCard key={veiculo.id} veiculo={veiculo} summary={summary} />
          ))}
        </div>
      </section>

      <FAB onClick={() => openSheet('custo')} />

      <QuickEntrySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        defaultTab={defaultTab}
      />
    </div>
  )
}
