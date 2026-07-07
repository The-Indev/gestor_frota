import { useState } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { useFleetStore } from '../../store/useFleetStore'
import { useToast } from '../../store/useToast'
import { toCents, fromCents } from '../../lib/money'

export const TIPOS_AQUISICAO = [
  { value: 'comprado', label: 'Comprado à vista' },
  { value: 'financiado', label: 'Financiado' },
  { value: 'consorcio', label: 'Consórcio' },
  { value: 'outro', label: 'Outro' },
]

const numToInput = (v) => (v == null ? '' : String(v).replace('.', ','))

// Lança/edita o resumo financeiro do veículo. Compra e venda sempre no
// valor financeiro FINAL: financiado é o total com juros (todas as parcelas).
export default function VehicleValueForm({ veiculo, onSuccess }) {
  const [form, setForm] = useState({
    tipo_aquisicao: veiculo.tipo_aquisicao ?? 'comprado',
    preco_fipe: numToInput(veiculo.preco_fipe),
    valor_aquisicao: numToInput(veiculo.valor_aquisicao),
    despesas_compra: numToInput(veiculo.despesas_compra),
    valor_venda: numToInput(veiculo.valor_venda),
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const updateVeiculo = useFleetStore((s) => s.updateVeiculo)
  const toast = useToast()

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  // Campos opcionais: vazio vira null no banco.
  const optionalMoney = (raw) => {
    const cents = toCents(raw)
    return cents > 0 ? fromCents(cents) : null
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const compradoCents = toCents(form.valor_aquisicao)
    if (compradoCents <= 0) {
      setErrors({ valor_aquisicao: 'Informe o valor final de compra' })
      return
    }
    setErrors({})
    setSaving(true)
    try {
      await updateVeiculo(veiculo.id, {
        tipo_aquisicao: form.tipo_aquisicao,
        valor_aquisicao: fromCents(compradoCents),
        preco_fipe: optionalMoney(form.preco_fipe),
        despesas_compra: optionalMoney(form.despesas_compra),
        valor_venda: optionalMoney(form.valor_venda),
      })
      toast.success('Resumo financeiro salvo')
      onSuccess?.()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao salvar valores do veículo')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-2">
      <p className="text-sm text-slate-500">
        Veículo{' '}
        <span className="font-medium text-slate-700">{veiculo.placa}</span> —{' '}
        {veiculo.modelo}. Use o <strong>valor financeiro final</strong>: se for
        financiado, informe o total com juros (soma de todas as parcelas).
      </p>
      <Select
        label="Forma de aquisição"
        name="tipo_aquisicao"
        value={form.tipo_aquisicao}
        onChange={update('tipo_aquisicao')}
        options={TIPOS_AQUISICAO}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Comprado por (R$)"
          name="valor_aquisicao"
          inputMode="decimal"
          placeholder="0,00"
          value={form.valor_aquisicao}
          onChange={update('valor_aquisicao')}
          error={errors.valor_aquisicao}
        />
        <Input
          label="Preço FIPE (R$)"
          name="preco_fipe"
          inputMode="decimal"
          placeholder="0,00"
          value={form.preco_fipe}
          onChange={update('preco_fipe')}
          hint="Referência de mercado"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Despesas com compra (R$)"
          name="despesas_compra"
          inputMode="decimal"
          placeholder="0,00"
          value={form.despesas_compra}
          onChange={update('despesas_compra')}
          hint="Transferência, docs…"
        />
        <Input
          label="Vendido por (R$)"
          name="valor_venda"
          inputMode="decimal"
          placeholder="0,00"
          value={form.valor_venda}
          onChange={update('valor_venda')}
          hint="Vazio se ainda não vendeu"
        />
      </div>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? 'Salvando…' : 'Salvar resumo financeiro'}
      </Button>
    </form>
  )
}
