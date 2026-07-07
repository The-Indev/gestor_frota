import { useState } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { useFleetStore } from '../../store/useFleetStore'
import { useToast } from '../../store/useToast'
import { toCents, fromCents } from '../../lib/money'
import { TIPOS_AQUISICAO } from './VehicleValueForm'

const STATUS = [
  { value: 'disponivel', label: 'Disponível' },
  { value: 'alugado', label: 'Alugado' },
  { value: 'manutencao', label: 'Em manutenção' },
]

const initial = {
  placa: '',
  modelo: '',
  ano: new Date().getFullYear(),
  status: 'disponivel',
  tipo_aquisicao: 'comprado',
  valor_aquisicao: '',
}

export default function VehicleForm({ onSuccess }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const addVeiculo = useFleetStore((s) => s.addVeiculo)
  const toast = useToast()

  const update = (field) => (e) => {
    const value = field === 'placa' ? e.target.value.toUpperCase() : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
  }

  const validate = () => {
    const e = {}
    if (!form.placa.trim()) e.placa = 'Informe a placa'
    if (!form.modelo.trim()) e.modelo = 'Informe o modelo'
    const ano = Number(form.ano)
    if (!ano || ano < 1950 || ano > new Date().getFullYear() + 1) e.ano = 'Ano inválido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const valorCents = toCents(form.valor_aquisicao)
      await addVeiculo({
        placa: form.placa.trim(),
        modelo: form.modelo.trim(),
        ano: Number(form.ano),
        status: form.status,
        // Valor financeiro final do veículo (opcional no cadastro;
        // pode ser lançado depois na tela de métricas).
        ...(valorCents > 0
          ? { tipo_aquisicao: form.tipo_aquisicao, valor_aquisicao: fromCents(valorCents) }
          : {}),
      })
      toast.success('Veículo cadastrado')
      setForm(initial)
      onSuccess?.()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao salvar veículo')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-2">
      <Input
        label="Placa"
        name="placa"
        value={form.placa}
        onChange={update('placa')}
        placeholder="ABC1D23"
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={8}
        error={errors.placa}
      />
      <Input
        label="Modelo"
        name="modelo"
        value={form.modelo}
        onChange={update('modelo')}
        placeholder="Ex.: Onix 1.0"
        autoComplete="off"
        error={errors.modelo}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Ano"
          type="number"
          inputMode="numeric"
          name="ano"
          value={form.ano}
          onChange={update('ano')}
          error={errors.ano}
        />
        <Select
          label="Status"
          name="status"
          value={form.status}
          onChange={update('status')}
          options={STATUS}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Aquisição"
          name="tipo_aquisicao"
          value={form.tipo_aquisicao}
          onChange={update('tipo_aquisicao')}
          options={TIPOS_AQUISICAO}
        />
        <Input
          label="Valor final (R$)"
          name="valor_aquisicao"
          inputMode="decimal"
          placeholder="0,00"
          value={form.valor_aquisicao}
          onChange={update('valor_aquisicao')}
          hint="Se financiado, total com juros"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving} className="flex-1">
          {saving ? 'Salvando…' : 'Cadastrar veículo'}
        </Button>
      </div>
    </form>
  )
}
