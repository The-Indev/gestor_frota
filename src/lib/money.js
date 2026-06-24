// Toda matemática monetária acontece em CENTAVOS (inteiros).
// Conversão para/de reais só nas bordas (input do usuário e exibição).

export const toCents = (value) => {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') return Math.round(value * 100)
  const normalized = String(value).replace(/\s/g, '').replace(/\./g, '').replace(',', '.')
  const num = Number(normalized)
  return Number.isFinite(num) ? Math.round(num * 100) : 0
}

export const fromCents = (cents) => (Number(cents) || 0) / 100

export const sumCents = (items, picker) =>
  items.reduce((acc, item) => acc + toCents(picker(item)), 0)

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatBRL = (value) => brl.format(fromCents(toCents(value)))
export const formatBRLFromCents = (cents) => brl.format(fromCents(cents))
