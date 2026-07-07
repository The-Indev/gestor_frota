import { toCents, sumCents, fromCents } from './money'

// Custos: soma TUDO atrelado ao veículo (fixos + variáveis).
export const calcCustoTotalCents = (custos = []) =>
  sumCents(custos, (c) => c.valor)

// Receita: soma apenas o que está PAGO (regra de negócio do enunciado).
export const calcReceitaPagaCents = (receitas = []) =>
  sumCents(
    receitas.filter((r) => r.status_pagamento === 'pago'),
    (r) => r.valor_aluguel
  )

export const calcReceitaPrevistaCents = (receitas = []) =>
  sumCents(receitas, (r) => r.valor_aluguel)

export const calcLucroLiquidoCents = (custos, receitas) =>
  calcReceitaPagaCents(receitas) - calcCustoTotalCents(custos)

// Indicador "está se pagando?": positivo, neutro ou negativo.
export const getProfitStatus = (lucroCents) => {
  if (lucroCents > 0) return 'positivo'
  if (lucroCents < 0) return 'negativo'
  return 'neutro'
}

// % de cobertura da receita sobre o custo (0–100 limita visualmente).
export const calcCoberturaPct = (custosCents, receitaCents) => {
  if (custosCents <= 0) return receitaCents > 0 ? 100 : 0
  return Math.max(0, Math.min(100, Math.round((receitaCents / custosCents) * 100)))
}

// Agrega resumo por veículo (usado no Dashboard e na lista).
export const summarizeVehicle = (vehicleId, allCustos, allReceitas) => {
  const custos = allCustos.filter((c) => c.veiculo_id === vehicleId)
  const receitas = allReceitas.filter((r) => r.veiculo_id === vehicleId)
  const custoTotalCents = calcCustoTotalCents(custos)
  const receitaPagaCents = calcReceitaPagaCents(receitas)
  const lucroCents = receitaPagaCents - custoTotalCents
  return {
    custoTotalCents,
    receitaPagaCents,
    lucroCents,
    custoTotal: fromCents(custoTotalCents),
    receitaPaga: fromCents(receitaPagaCents),
    lucro: fromCents(lucroCents),
    status: getProfitStatus(lucroCents),
    cobertura: calcCoberturaPct(custoTotalCents, receitaPagaCents),
  }
}

// Resumo financeiro por veículo, no formato "extrato":
//   custo com compra  = comprado por + despesas com compra
//   custo atual       = custo com compra + despesas operacionais − receitas
//   lucro da venda    = vendido por − custo atual (só quando vendido)
// Valores de compra/venda sempre no financeiro FINAL (financiado = com juros).
export const summarizeVehicleFinance = (veiculo, allCustos, allReceitas) => {
  const base = summarizeVehicle(veiculo.id, allCustos, allReceitas)
  const fipeCents = toCents(veiculo.preco_fipe)
  const compradoPorCents = toCents(veiculo.valor_aquisicao)
  const despesasCompraCents = toCents(veiculo.despesas_compra)
  const custoCompraCents = compradoPorCents + despesasCompraCents
  const custoAtualCents = custoCompraCents + base.custoTotalCents - base.receitaPagaCents

  const vendidoPorCents = toCents(veiculo.valor_venda)
  const vendido = vendidoPorCents > 0
  const lucroVendaCents = vendido ? vendidoPorCents - custoAtualCents : 0
  // % de lucro sobre o custo atual do carro (igual ao extrato de referência).
  const percentualLucro =
    vendido && custoAtualCents > 0 ? (lucroVendaCents / custoAtualCents) * 100 : null

  // Enquanto não vendeu: quanto o veículo já devolveu (receitas − tudo gasto).
  const resultadoAtualCents = base.receitaPagaCents - base.custoTotalCents - custoCompraCents

  return {
    ...base,
    fipeCents,
    compradoPorCents,
    despesasCompraCents,
    custoCompraCents,
    custoAtualCents,
    vendido,
    vendidoPorCents,
    lucroVendaCents,
    percentualLucro,
    resultadoAtualCents,
  }
}

// Totais da frota para o dashboard de métricas.
export const summarizeFleetFinance = (veiculos, allCustos, allReceitas) => {
  const porVeiculo = veiculos.map((v) => ({
    veiculo: v,
    finance: summarizeVehicleFinance(v, allCustos, allReceitas),
  }))
  const total = porVeiculo.reduce(
    (acc, { finance }) => ({
      receitaCents: acc.receitaCents + finance.receitaPagaCents,
      despesasCents: acc.despesasCents + finance.custoTotalCents,
      custoCompraCents: acc.custoCompraCents + finance.custoCompraCents,
      vendasCents: acc.vendasCents + finance.vendidoPorCents,
    }),
    { receitaCents: 0, despesasCents: 0, custoCompraCents: 0, vendasCents: 0 }
  )
  total.resultadoFinalCents =
    total.receitaCents + total.vendasCents - total.despesasCents - total.custoCompraCents
  // Retorno % sobre o que foi investido em compra (quando houver).
  total.percentualLucro =
    total.custoCompraCents > 0
      ? (total.resultadoFinalCents / total.custoCompraCents) * 100
      : null
  return { porVeiculo, total }
}

// Filtro de mês corrente (usado nos cards do dashboard).
export const isInCurrentMonth = (isoDate) => {
  if (!isoDate) return false
  const d = new Date(isoDate)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

export const summarizeMonth = (allCustos, allReceitas) => {
  const custosMes = allCustos.filter((c) => isInCurrentMonth(c.data_custo))
  const receitasMes = allReceitas.filter((r) => isInCurrentMonth(r.data_inicio))
  const custoCents = sumCents(custosMes, (c) => c.valor)
  const receitaCents = sumCents(
    receitasMes.filter((r) => r.status_pagamento === 'pago'),
    (r) => r.valor_aluguel
  )
  return {
    custoCents,
    receitaCents,
    lucroCents: receitaCents - custoCents,
  }
}
