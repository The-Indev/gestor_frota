import { useState } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { useFleetStore } from '../../store/useFleetStore'
import { useToast } from '../../store/useToast'
import { toCents, fromCents } from '../../lib/money'
import { todayISO } from '../../lib/date'

const STATUS = [
  { value: 'pago', label: 'Pago' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'atrasado', label: 'Atrasado' },
]

const buildInitial = (veiculoId) => ({
  veiculo_id: veiculoId ?? '',
  valor_aluguel: '',
  data_inicio: todayISO(),
  data_fim: '',
  status_pagamento: 'pago',
})

export default function RevenueForm({ veiculoId, onSuccess }) {
  const [form, setForm] = useState(buildInitial(veiculoId))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const veiculos = useFleetStore((s) => s.veiculos)
  const addReceita = useFleetStore((s) => s.addReceita)
  const toast = useToast()

  const lockedVehicle = Boolean(veiculoId)
  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.veiculo_id) e.veiculo_id = 'Selecione o veículo'
    if (toCents(form.valor_aluguel) <= 0) e.valor_aluguel = 'Valor inválido'
    if (!form.data_inicio) e.data_inicio = 'Informe o início'
    if (form.data_fim && form.data_fim < form.data_inicio)
      e.data_fim = 'Fim antes do início'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const cents = toCents(form.valor_aluguel)
      await addReceita({
        veiculo_id: form.veiculo_id,
        valor_aluguel: fromCents(cents),
        data_inicio: form.data_inicio,
        data_fim: form.data_fim || null,
        status_pagamento: form.status_pagamento,
      })
      toast.success('Receita lançada')
      setForm(buildInitial(veiculoId))
      onSuccess?.()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao lançar receita')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-2">
      {!lockedVehicle && (
        <Select
          label="Veículo"
          name="veiculo_id"
          value={form.veiculo_id}
          onChange={update('veiculo_id')}
          placeholder="Selecione…"
          options={veiculos.map((v) => ({
            value: v.id,
            label: `${v.placa} — ${v.modelo}`,
          }))}
          error={errors.veiculo_id}
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Valor do aluguel (R$)"
          name="valor_aluguel"
          inputMode="decimal"
          placeholder="0,00"
          value={form.valor_aluguel}
          onChange={update('valor_aluguel')}
          error={errors.valor_aluguel}
        />
        <Select
          label="Pagamento"
          name="status_pagamento"
          value={form.status_pagamento}
          onChange={update('status_pagamento')}
          options={STATUS}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Início"
          type="date"
          name="data_inicio"
          value={form.data_inicio}
          onChange={update('data_inicio')}
          error={errors.data_inicio}
        />
        <Input
          label="Fim (opcional)"
          type="date"
          name="data_fim"
          value={form.data_fim}
          onChange={update('data_fim')}
          error={errors.data_fim}
        />
      </div>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? 'Salvando…' : 'Lançar receita'}
      </Button>
    </form>
  )
}
