import { useState } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { useFleetStore } from '../../store/useFleetStore'
import { useToast } from '../../store/useToast'
import { toCents, fromCents } from '../../lib/money'
import { todayISO } from '../../lib/date'

const TIPOS = [
  { value: 'fixo', label: 'Fixo' },
  { value: 'variavel', label: 'Variável' },
]

const CATEGORIAS = ['IPVA', 'Manutenção', 'Seguro', 'Combustível', 'Outros']

const buildInitial = (veiculoId) => ({
  veiculo_id: veiculoId ?? '',
  descricao: '',
  tipo: 'variavel',
  categoria: 'Combustível',
  valor: '',
  data_custo: todayISO(),
})

export default function CostForm({ veiculoId, onSuccess }) {
  const [form, setForm] = useState(buildInitial(veiculoId))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const veiculos = useFleetStore((s) => s.veiculos)
  const addCusto = useFleetStore((s) => s.addCusto)
  const toast = useToast()

  const lockedVehicle = Boolean(veiculoId)
  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.veiculo_id) e.veiculo_id = 'Selecione o veículo'
    if (!form.descricao.trim()) e.descricao = 'Descreva o gasto'
    if (toCents(form.valor) <= 0) e.valor = 'Valor inválido'
    if (!form.data_custo) e.data_custo = 'Informe a data'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const cents = toCents(form.valor)
      await addCusto({
        veiculo_id: form.veiculo_id,
        descricao: form.descricao.trim(),
        tipo: form.tipo,
        categoria: form.categoria,
        valor: fromCents(cents),
        data_custo: form.data_custo,
      })
      toast.success('Gasto lançado')
      setForm(buildInitial(veiculoId))
      onSuccess?.()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao lançar gasto')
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
      <Input
        label="Descrição"
        name="descricao"
        value={form.descricao}
        onChange={update('descricao')}
        placeholder="Ex.: Troca de óleo"
        autoComplete="off"
        error={errors.descricao}
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Tipo"
          name="tipo"
          value={form.tipo}
          onChange={update('tipo')}
          options={TIPOS}
        />
        <Select
          label="Categoria"
          name="categoria"
          value={form.categoria}
          onChange={update('categoria')}
          options={CATEGORIAS}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Valor (R$)"
          name="valor"
          inputMode="decimal"
          placeholder="0,00"
          value={form.valor}
          onChange={update('valor')}
          error={errors.valor}
        />
        <Input
          label="Data"
          type="date"
          name="data_custo"
          value={form.data_custo}
          onChange={update('data_custo')}
          error={errors.data_custo}
        />
      </div>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? 'Salvando…' : 'Lançar gasto'}
      </Button>
    </form>
  )
}
