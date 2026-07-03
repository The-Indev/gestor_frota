-- =====================================================================
--  Gestor de Frota — Migração 003: Corrige o dono dos dados
--
--  CONTEXTO:
--    A migração 002 vinculou os dados ao e-mail ERRADO (leok-s2@gmail.com).
--    O e-mail correto é leok-s2@hotmail.com (usuário já criado no painel).
--    Este script reatribui TODOS os dados do usuário errado para o correto.
--
--  ⚠️ ORDEM OBRIGATÓRIA:
--    Rode ESTE script ANTES de apagar o usuário errado. Como owner_id tem
--    "on delete cascade", apagar o usuário errado primeiro apagaria todos
--    os dados dele em cascata. Depois de rodar isto (e conferir), pode
--    apagar leok-s2@gmail.com em Authentication → Users.
--
--  Idempotente: rodar de novo não causa efeito colateral.
-- =====================================================================

do $$
declare
  wrong_id uuid;
  right_id uuid;
begin
  select id into wrong_id from auth.users where email = 'leok-s2@gmail.com';
  select id into right_id from auth.users where email = 'leok-s2@hotmail.com';

  if right_id is null then
    raise exception
      'Usuário correto leok-s2@hotmail.com não encontrado em auth.users. Crie-o antes de rodar esta correção.';
  end if;

  -- Move tudo que estava com o usuário errado (ou sem dono) para o correto.
  update gestor.veiculos set owner_id = right_id where owner_id = wrong_id or owner_id is null;
  update gestor.custos    set owner_id = right_id where owner_id = wrong_id or owner_id is null;
  update gestor.receitas  set owner_id = right_id where owner_id = wrong_id or owner_id is null;

  raise notice 'Dados reatribuídos para leok-s2@hotmail.com (%).', right_id;
  if wrong_id is not null then
    raise notice 'Agora pode apagar o usuário errado leok-s2@gmail.com (%) em Authentication → Users.', wrong_id;
  end if;
end $$;
