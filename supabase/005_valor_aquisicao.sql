-- =====================================================================
--  005 — Valor de aquisição do veículo
--  Rode este arquivo no SQL Editor do Supabase.
--  Idempotente: pode ser executado mais de uma vez sem erro.
--
--  valor_aquisicao guarda o VALOR FINANCEIRO FINAL do veículo:
--    - comprado à vista  → preço pago
--    - financiado        → total financiado com juros (todas as parcelas)
--    - consórcio         → valor total do plano
--  É esse número que o dashboard usa para calcular o resultado final
--  (lucro operacional − valor do veículo) e o % de recuperação.
-- =====================================================================

alter table gestor.veiculos
  add column if not exists tipo_aquisicao text
  check (tipo_aquisicao in ('comprado','financiado','consorcio','outro'));

alter table gestor.veiculos
  add column if not exists valor_aquisicao numeric(12,2)
  check (valor_aquisicao >= 0);
