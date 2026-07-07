-- =====================================================================
--  006 — Resumo financeiro do veículo
--  Rode este arquivo no SQL Editor do Supabase (após a 005).
--  Idempotente: pode ser executado mais de uma vez sem erro.
--
--  Complementa a 005 (tipo_aquisicao + valor_aquisicao) com os campos
--  do resumo financeiro estilo "extrato":
--    preco_fipe       → referência de mercado (informativo)
--    despesas_compra  → gastos na compra (transferência, docs, frete…)
--    valor_venda      → preenchido quando o veículo é vendido
-- =====================================================================

alter table gestor.veiculos
  add column if not exists preco_fipe numeric(12,2)
  check (preco_fipe >= 0);

alter table gestor.veiculos
  add column if not exists despesas_compra numeric(12,2)
  check (despesas_compra >= 0);

alter table gestor.veiculos
  add column if not exists valor_venda numeric(12,2)
  check (valor_venda >= 0);
