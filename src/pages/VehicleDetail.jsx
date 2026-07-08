import { useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Trash2, Wallet, Receipt, TrendingUp, TrendingDown, Minus, FileUp,
  FileText, ExternalLink, Paperclip, X,
} from 'lucide-react'
import { useFleetStore } from '../store/useFleetStore'
import { useToast } from '../store/useToast'
import { formatBRLFromCents } from '../lib/money'
import { formatDateBR } from '../lib/date'
import { summarizeVehicle } from '../lib/calculations'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import ProfitVsCostBar from '../components/ProfitVsCostBar'
import FAB from '../components/ui/FAB'
import QuickEntrySheet from '../components/forms/QuickEntrySheet'
import BottomSheet from '../components/ui/BottomSheet'
import DocumentUploadForm from '../components/forms/DocumentUploadForm'

const TABS = [
  { id: 'gastos', label: 'Histórico de gastos', icon: Wallet },
  { id: 'alugueis', label: 'Histórico de aluguéis', icon: Receipt },
]

const PAYMENT_TONE = {
  pago: 'green',
  pendente: 'amber',
  atrasado: 'red',
}

export default function VehicleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  // Pegar arrays "crus" do store e filtrar com useMemo.
  // Filtrar DENTRO do selector retorna nova referência a cada chamada,
  // o que dispara re-render infinito no Zustand → tela branca.
  const allVeiculos = useFleetStore((s) => s.veiculos)
  const allCustos = useFleetStore((s) => s.custos)
  const allReceitas = useFleetStore((s) => s.receitas)
  const removeCusto = useFleetStore((s) => s.removeCusto)
  const removeReceita = useFleetStore((s) => s.removeReceita)
  const removeVeiculo = useFleetStore((s) => s.removeVeiculo)
  const updateVeiculo = useFleetStore((s) => s.updateVeiculo)
  const updateCusto = useFleetStore((s) => s.updateCusto)
  const updateReceita = useFleetStore((s) => s.updateReceita)

  const veiculo = useMemo(
    () => allVeiculos.find((v) => v.id === id),
    [allVeiculos, id]
  )
  const custos = useMemo(
    () => allCustos.filter((c) => c.veiculo_id === id),
    [allCustos, id]
  )
  const receitas = useMemo(
    () => allReceitas.filter((r) => r.veiculo_id === id),
    [allReceitas, id]
  )

  const [tab, setTab] = useState('gastos')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [defaultTab, setDefaultTab] = useState('custo')
  const [contractOpen, setContractOpen] = useState(false)
  // Anexo de comprovante em um lançamento: { kind: 'custo'|'receita', id }
  const [docTarget, setDocTarget] = useState(null)

  const summary = useMemo(
    () => summarizeVehicle(id, custos, receitas),
    [id, custos, receitas]
  )

  if (!veiculo) {
    return (
      <div className="space-y-3">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700">
          <ArrowLeft size={16} /> Voltar
        </Link>
        <EmptyState
          title="Veículo não encontrado"
          description="Ele pode ter sido removido."
          action={<Button onClick={() => navigate('/')}>Ir ao início</Button>}
        />
      </div>
    )
  }

  const isProfit = summary.status === 'positivo'
  const isLoss   = summary.status === 'negativo'
  const TrendIcon = isProfit ? TrendingUp : isLoss ? TrendingDown : Minus

  const handleDeleteCusto = async (c) => {
    if (!confirm(`Excluir gasto "${c.descricao}"?`)) return
    try {
      await removeCusto(c.id)
      toast.success('Gasto excluído')
    } catch (err) {
      toast.error(err.message ?? 'Erro ao excluir')
    }
  }

  const handleDeleteReceita = async (r) => {
    if (!confirm('Excluir esta receita?')) return
    try {
      await removeReceita(r.id)
      toast.success('Receita excluída')
    } catch (err) {
      toast.error(err.message ?? 'Erro ao excluir')
    }
  }

  const handleDeleteVeiculo = async () => {
    if (!confirm(`Excluir veículo ${veiculo.placa}? Os lançamentos também serão removidos.`)) return
    try {
      await removeVeiculo(veiculo.id)
      toast.success('Veículo excluído')
      navigate('/')
    } catch (err) {
      toast.error(err.message ?? 'Erro ao excluir')
    }
  }

  const handleDeleteContrato = async () => {
    if (!confirm('Excluir o contrato deste veículo?')) return
    try {
      await updateVeiculo(veiculo.id, { contrato_url: null, contrato_email: null })
      toast.success('Contrato excluído')
    } catch (err) {
      toast.error(err.message ?? 'Erro ao excluir contrato')
    }
  }

  const handleDeleteComprovante = async (kind, item) => {
    if (!confirm('Excluir o comprovante deste lançamento?')) return
    const update = kind === 'custo' ? updateCusto : updateReceita
    try {
      await update(item.id, { comprovante_url: null, comprovante_email: null })
      toast.success('Comprovante excluído')
    } catch (err) {
      toast.error(err.message ?? 'Erro ao excluir comprovante')
    }
  }

  const openSheet = (tabId) => {
    setDefaultTab(tabId)
    setSheetOpen(true)
  }

  // Botão de anexo exibido em cada lançamento (gasto/aluguel).
  const Attachment = ({ kind, item }) =>
    item.comprovante_url ? (
      <div className="flex items-center gap-1">
        <a
          href={item.comprovante_url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg p-1.5 text-brand-600 hover:bg-brand-50"
          aria-label="Ver comprovante"
          title="Ver comprovante"
        >
          <Paperclip size={16} />
        </a>
        <button
          onClick={() => handleDeleteComprovante(kind, item)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
          aria-label="Excluir comprovante"
          title="Excluir comprovante"
        >
          <X size={16} />
        </button>
      </div>
    ) : (
      <button
        onClick={() => setDocTarget({ kind, id: item.id })}
        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        aria-label="Anexar comprovante"
        title="Anexar comprovante / ordem de serviço"
      >
        <Paperclip size={16} />
      </button>
    )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700">
          <ArrowLeft size={16} /> Voltar
        </Link>
        <Button variant="danger" onClick={handleDeleteVeiculo}>
          <Trash2 size={16} /> Excluir
        </Button>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="space-y-5">
      <section className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {veiculo.modelo} · {veiculo.ano}
            </p>
            <h1 className="text-2xl font-bold text-slate-900">{veiculo.placa}</h1>
          </div>
          <Badge tone={isProfit ? 'green' : isLoss ? 'red' : 'slate'}>
            <TrendIcon size={12} />
            {isProfit ? 'Se pagando' : isLoss ? 'Não está se pagando' : 'Neutro'}
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Receita</p>
            <p className="text-sm font-semibold text-emerald-700">
              {formatBRLFromCents(summary.receitaPagaCents)}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Custo</p>
            <p className="text-sm font-semibold text-red-700">
              {formatBRLFromCents(summary.custoTotalCents)}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Lucro</p>
            <p
              className={[
                'text-sm font-semibold',
                isProfit ? 'text-emerald-700' : isLoss ? 'text-red-700' : 'text-slate-700',
              ].join(' ')}
            >
              {formatBRLFromCents(summary.lucroCents)}
            </p>
          </div>
        </div>
      </section>

      <ProfitVsCostBar
        receitaCents={summary.receitaPagaCents}
        custoCents={summary.custoTotalCents}
      />

      {veiculo.contrato_url ? (
        <div className="card flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileText size={20} className="shrink-0 text-brand-600" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">Contrato de aluguel</p>
              {veiculo.contrato_email && (
                <p className="truncate text-xs text-slate-500">{veiculo.contrato_email}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={veiculo.contrato_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <ExternalLink size={16} /> Ver
            </a>
            <button
              onClick={handleDeleteContrato}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
              aria-label="Excluir contrato"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          onClick={() => setContractOpen(true)}
          className="w-full"
        >
          <FileUp size={16} /> Enviar contrato de aluguel
        </Button>
      )}
        </div>

      <section className="mt-5 lg:mt-0">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={[
                  'flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition',
                  active ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600',
                ].join(' ')}
              >
                <Icon size={16} />
                {t.label}
              </button>
            )
          })}
        </div>

        <div className="mt-3 space-y-2">
          {tab === 'gastos' && (
            custos.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Sem gastos registrados"
                description="Lance o primeiro gasto deste veículo."
                action={<Button onClick={() => openSheet('custo')}>Lançar gasto</Button>}
              />
            ) : (
              custos.map((c) => (
                <div key={c.id} className="card flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone={c.tipo === 'fixo' ? 'brand' : 'slate'}>
                        {c.tipo === 'fixo' ? 'Fixo' : 'Variável'}
                      </Badge>
                      <Badge tone="slate">{c.categoria}</Badge>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900">
                      {c.descricao}
                    </p>
                    <p className="text-xs text-slate-500">{formatDateBR(c.data_custo)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm font-semibold text-red-700">
                      − {formatBRLFromCents(Math.round(Number(c.valor) * 100))}
                    </span>
                    <div className="flex items-center gap-1">
                      <Attachment kind="custo" item={c} />
                      <button
                        onClick={() => handleDeleteCusto(c)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}

          {tab === 'alugueis' && (
            receitas.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="Sem aluguéis registrados"
                description="Lance o primeiro aluguel deste veículo."
                action={<Button onClick={() => openSheet('receita')}>Lançar receita</Button>}
              />
            ) : (
              receitas.map((r) => (
                <div key={r.id} className="card flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone={PAYMENT_TONE[r.status_pagamento]}>
                        {r.status_pagamento}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900">
                      {formatDateBR(r.data_inicio)}
                      {r.data_fim ? ` → ${formatDateBR(r.data_fim)}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={[
                        'text-sm font-semibold',
                        r.status_pagamento === 'pago' ? 'text-emerald-700' : 'text-slate-700',
                      ].join(' ')}
                    >
                      + {formatBRLFromCents(Math.round(Number(r.valor_aluguel) * 100))}
                    </span>
                    <div className="flex items-center gap-1">
                      <Attachment kind="receita" item={r} />
                      <button
                        onClick={() => handleDeleteReceita(r)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>
      </section>
      </div>

      <FAB onClick={() => openSheet('custo')} label="Novo lançamento neste veículo" />

      <QuickEntrySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        veiculoId={veiculo.id}
        defaultTab={defaultTab}
      />

      <BottomSheet
        open={contractOpen}
        onClose={() => setContractOpen(false)}
        title="Contrato de aluguel"
      >
        <DocumentUploadForm
          tipo="contrato"
          tipoDocumento="Contrato"
          submitLabel="Enviar contrato"
          description={
            <>
              Envie o contrato de aluguel do veículo{' '}
              <span className="font-medium text-slate-700">{veiculo.placa}</span>.
            </>
          }
          meta={{
            veiculo_id: veiculo.id,
            placa: veiculo.placa,
            modelo: veiculo.modelo,
            ano: veiculo.ano,
          }}
          onUploaded={(url, email) =>
            updateVeiculo(veiculo.id, { contrato_url: url, contrato_email: email })
          }
          onSuccess={() => setContractOpen(false)}
        />
      </BottomSheet>

      <BottomSheet
        open={!!docTarget}
        onClose={() => setDocTarget(null)}
        title="Comprovante / Ordem de serviço"
      >
        {docTarget && (() => {
          const isCusto = docTarget.kind === 'custo'
          const item = isCusto
            ? custos.find((c) => c.id === docTarget.id)
            : receitas.find((r) => r.id === docTarget.id)
          return (
            <DocumentUploadForm
              tipo={isCusto ? 'comprovante_custo' : 'comprovante_receita'}
              tipoDocumento={isCusto ? 'Despesa' : 'Receita'}
              submitLabel="Enviar comprovante"
              description={
                isCusto
                  ? 'Anexe a nota, ordem de serviço ou comprovante deste gasto.'
                  : 'Anexe o comprovante deste aluguel.'
              }
              meta={{
                veiculo_id: veiculo.id,
                placa: veiculo.placa,
                modelo: veiculo.modelo,
                [isCusto ? 'custo_id' : 'receita_id']: docTarget.id,
                // Nome que o usuário deu à despesa (só existe em custo).
                ...(isCusto ? { descricao: item?.descricao ?? '' } : {}),
              }}
              onUploaded={(url, email) =>
                (isCusto ? updateCusto : updateReceita)(docTarget.id, {
                  comprovante_url: url,
                  comprovante_email: email,
                })
              }
              onSuccess={() => setDocTarget(null)}
            />
          )
        })()}
      </BottomSheet>
    </div>
  )
}
