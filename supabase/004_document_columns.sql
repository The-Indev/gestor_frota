-- =====================================================================
--  Gestor de Frota — Migração 004: Colunas de documentos
--
--  CONTEXTO:
--    As colunas de contrato/comprovante foram adicionadas ao schema.sql
--    depois do setup inicial, então não estavam no banco ao vivo. Sem elas,
--    o frontend falha ao salvar o link retornado pela webhook (erro de
--    coluna/tabela inexistente no cache do PostgREST).
--
--  Idempotente: pode ser executado mais de uma vez sem erro.
-- =====================================================================

-- Contrato de aluguel (por veículo)
alter table gestor.veiculos add column if not exists contrato_url    text;
alter table gestor.veiculos add column if not exists contrato_email  text;

-- Comprovante / ordem de serviço (por custo)
alter table gestor.custos add column if not exists comprovante_url   text;
alter table gestor.custos add column if not exists comprovante_email text;

-- Comprovante (por receita)
alter table gestor.receitas add column if not exists comprovante_url   text;
alter table gestor.receitas add column if not exists comprovante_email text;

-- Recarrega o cache de schema do PostgREST para que a API enxergue as
-- novas colunas imediatamente (sem esperar o reload automático).
notify pgrst, 'reload schema';
