-- =====================================================================
--  Gestor de Frota — Schema MVP (schema: gestor)
--  Rode este arquivo no SQL Editor do Supabase.
--  Idempotente: pode ser executado mais de uma vez sem erro.
--
--  IMPORTANTE — exponha o schema para a API:
--    Painel Supabase → Project Settings → API → Data API
--    em "Exposed schemas" adicione: gestor
--    (sem esse passo o PostgREST não enxerga as tabelas)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Schema
-- ---------------------------------------------------------------------
create schema if not exists gestor;

-- Permissões para os papéis usados pelo Supabase (anon = chave pública,
-- authenticated = usuário logado, service_role = chave de servidor).
grant usage on schema gestor to anon, authenticated, service_role;
grant all   on all tables    in schema gestor to anon, authenticated, service_role;
grant all   on all sequences in schema gestor to anon, authenticated, service_role;
grant all   on all routines  in schema gestor to anon, authenticated, service_role;

-- Privilégios padrão para objetos criados daqui pra frente
alter default privileges in schema gestor
  grant all on tables    to anon, authenticated, service_role;
alter default privileges in schema gestor
  grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema gestor
  grant all on routines  to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Tabela: veiculos
-- ---------------------------------------------------------------------
create table if not exists gestor.veiculos (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  placa       text not null,  -- única por dono (constraint unique (owner_id, placa) abaixo)
  modelo      text not null,
  ano         int  not null check (ano between 1950 and extract(year from now())::int + 1),
  status      text not null default 'disponivel'
              check (status in ('disponivel', 'alugado', 'manutencao')),
  contrato_url    text,
  contrato_email  text,
  created_at  timestamptz not null default now(),
  unique (owner_id, placa)
);

-- Colunas de contrato (idempotente para bancos já existentes)
alter table gestor.veiculos add column if not exists contrato_url   text;
alter table gestor.veiculos add column if not exists contrato_email text;

-- ---------------------------------------------------------------------
-- Tabela: custos
-- ---------------------------------------------------------------------
create table if not exists gestor.custos (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  veiculo_id  uuid not null references gestor.veiculos(id) on delete cascade,
  descricao   text not null,
  tipo        text not null check (tipo in ('fixo', 'variavel')),
  categoria   text not null check (categoria in ('IPVA','Manutenção','Seguro','Combustível','Outros')),
  valor       numeric(12,2) not null check (valor >= 0),
  data_custo  date not null default current_date,
  comprovante_url    text,
  comprovante_email  text,
  created_at  timestamptz not null default now()
);

-- Comprovante / ordem de serviço (idempotente para bancos já existentes)
alter table gestor.custos add column if not exists comprovante_url   text;
alter table gestor.custos add column if not exists comprovante_email text;

create index if not exists idx_custos_veiculo on gestor.custos(veiculo_id);
create index if not exists idx_custos_data    on gestor.custos(data_custo desc);

-- ---------------------------------------------------------------------
-- Tabela: receitas
-- ---------------------------------------------------------------------
create table if not exists gestor.receitas (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  veiculo_id        uuid not null references gestor.veiculos(id) on delete cascade,
  valor_aluguel     numeric(12,2) not null check (valor_aluguel >= 0),
  data_inicio       date not null,
  data_fim          date,
  status_pagamento  text not null default 'pendente'
                    check (status_pagamento in ('pago','pendente','atrasado')),
  comprovante_url   text,
  comprovante_email text,
  created_at        timestamptz not null default now(),
  constraint receitas_periodo_valido check (data_fim is null or data_fim >= data_inicio)
);

-- Comprovante / ordem de serviço (idempotente para bancos já existentes)
alter table gestor.receitas add column if not exists comprovante_url   text;
alter table gestor.receitas add column if not exists comprovante_email text;

create index if not exists idx_receitas_veiculo on gestor.receitas(veiculo_id);
create index if not exists idx_receitas_inicio  on gestor.receitas(data_inicio desc);

-- ---------------------------------------------------------------------
-- Row Level Security — multi-tenant
--  Cada usuário só enxerga/edita os próprios dados (owner_id = auth.uid()).
--  owner_id é preenchido automaticamente pelo default auth.uid() no insert.
-- ---------------------------------------------------------------------
alter table gestor.veiculos enable row level security;
alter table gestor.custos   enable row level security;
alter table gestor.receitas enable row level security;

drop policy if exists "veiculos_all"   on gestor.veiculos;
drop policy if exists "custos_all"     on gestor.custos;
drop policy if exists "receitas_all"   on gestor.receitas;
drop policy if exists "veiculos_owner" on gestor.veiculos;
drop policy if exists "custos_owner"   on gestor.custos;
drop policy if exists "receitas_owner" on gestor.receitas;

create policy "veiculos_owner" on gestor.veiculos
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "custos_owner" on gestor.custos
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "receitas_owner" on gestor.receitas
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
