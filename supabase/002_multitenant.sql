-- =====================================================================
--  Gestor de Frota — Migração 002: Multi-tenant (owner_id + RLS)
--
--  O QUE FAZ:
--    1. Adiciona owner_id (dono) em veiculos, custos e receitas.
--    2. Vincula TODOS os dados atuais ao usuário leok-s2@hotmail.com.
--    3. Torna owner_id obrigatório e com default = auth.uid().
--    4. Substitui as políticas abertas por políticas por usuário (RLS).
--
--  PRÉ-REQUISITO (obrigatório):
--    Crie o usuário leok-s2@hotmail.com em:
--      Painel Supabase → Authentication → Users → Add user
--    (defina uma senha). Sem isso, esta migração aborta com mensagem clara.
--
--  ⚠️ IMPORTANTE — DEPOIS DE RODAR ISTO O APP EXIGE LOGIN:
--    Com as políticas por usuário, a chave anônima (sem sessão) deixa de
--    ler/gravar dados. Rode esta migração em conjunto com a Etapa 2
--    (login no frontend). Enquanto o login não existir, o app ficará sem
--    acesso aos dados.
--
--  Idempotente: pode ser executado mais de uma vez sem erro.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Colunas owner_id (nullable por enquanto, com default = usuário logado)
-- ---------------------------------------------------------------------
alter table gestor.veiculos add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table gestor.custos   add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table gestor.receitas add column if not exists owner_id uuid references auth.users(id) on delete cascade;

alter table gestor.veiculos alter column owner_id set default auth.uid();
alter table gestor.custos   alter column owner_id set default auth.uid();
alter table gestor.receitas alter column owner_id set default auth.uid();

-- ---------------------------------------------------------------------
-- 2) Backfill: vincula os dados existentes ao usuário atual
-- ---------------------------------------------------------------------
do $$
declare
  uid uuid;
begin
  select id into uid from auth.users where email = 'leok-s2@hotmail.com';

  if uid is null then
    raise exception
      'Usuário leok-s2@hotmail.com não encontrado em auth.users. Crie-o em Authentication → Users antes de rodar esta migração.';
  end if;

  update gestor.veiculos set owner_id = uid where owner_id is null;
  update gestor.custos    set owner_id = uid where owner_id is null;
  update gestor.receitas  set owner_id = uid where owner_id is null;

  raise notice 'Dados vinculados ao usuário % (%).', 'leok-s2@hotmail.com', uid;
end $$;

-- ---------------------------------------------------------------------
-- 3) Torna owner_id obrigatório (após o backfill não deve restar null)
-- ---------------------------------------------------------------------
alter table gestor.veiculos alter column owner_id set not null;
alter table gestor.custos   alter column owner_id set not null;
alter table gestor.receitas alter column owner_id set not null;

create index if not exists idx_veiculos_owner on gestor.veiculos(owner_id);
create index if not exists idx_custos_owner   on gestor.custos(owner_id);
create index if not exists idx_receitas_owner on gestor.receitas(owner_id);

-- Placa deixa de ser única globalmente e passa a ser única por dono
-- (a constraint global padrão criada pelo "unique" inline chama-se veiculos_placa_key).
alter table gestor.veiculos drop constraint if exists veiculos_placa_key;
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'veiculos_owner_id_placa_key'
  ) then
    alter table gestor.veiculos add constraint veiculos_owner_id_placa_key unique (owner_id, placa);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4) RLS por usuário — cada um só enxerga/edita os próprios dados
-- ---------------------------------------------------------------------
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
