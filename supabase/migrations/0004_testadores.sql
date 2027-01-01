-- =====================================================================
-- Mini War — parte 4: contas de teste
-- Uma conta só vira "testadora" pelo painel do Supabase (Table Editor → perfis → coluna testador).
-- Nenhuma função do jogo consegue ligar essa marca. Só contas testadoras podem usar mw_teste
-- (mudar nível, ganhar moedas, liberar tudo, zerar). Testadores não aparecem no ranking.
-- =====================================================================
alter table public.perfis add column if not exists testador boolean not null default false;

create or replace function public.mw_teste(acao text, valor int default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu();
begin
  if not coalesce((select testador from public.perfis where id = u), false) then
    raise exception 'só para contas de teste' using errcode = '42501';
  end if;
  if acao = 'nivel' then
    update public.perfis set nivel = least(greatest(valor, 1), 1000), xp = 0, atualizado_em = now() where id = u;
  elsif acao = 'ouro' then
    update public.perfis set ouro = least(ouro + greatest(valor, 0), 100000000), atualizado_em = now() where id = u;
  elsif acao = 'diamante' then
    update public.perfis set diamante = least(diamante + greatest(valor, 0), 100000000), atualizado_em = now() where id = u;
  elsif acao = 'liberar' then
    -- tudo da loja; habilidades no nível mais alto
    insert into public.inventario (usuario, tipo, item, nivel)
      select u, c.tipo, c.item, max(c.nivel) from public.catalogo c where c.ativo group by c.tipo, c.item
    on conflict on constraint inventario_pkey do update set nivel = excluded.nivel;
  elsif acao = 'zerar' then
    delete from public.inventario where usuario = u;
    delete from public.missoes_resgatadas where usuario = u;
    update public.perfis set nivel = 1, xp = 0, ouro = 300, diamante = 20, partidas = 0, vitorias = 0, abates = 0,
      equipado = '{"wing":"","hat":"","sword":"ciano","perks":["",""]}', atualizado_em = now() where id = u;
  else
    raise exception 'ação inválida';
  end if;
  insert into public.movimentos (usuario, tipo, detalhe) values (u, 'teste', jsonb_build_object('acao', acao, 'valor', valor));
  return public.mw_estado();
end $$;
revoke all on function public.mw_teste(text, int) from public, anon;
grant execute on function public.mw_teste(text, int) to authenticated;

-- ranking sem contas de teste
create or replace function public.mw_ranking(quanto int default 50) returns table (posicao bigint, nome text, avatar text, nivel int, vitorias int, abates int)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by p.nivel desc, p.xp desc, p.criado_em), p.nome, p.avatar, p.nivel, p.vitorias, p.abates
  from public.perfis p join auth.users u on u.id = p.id
  where not p.suspeito and not p.testador and not coalesce(u.is_anonymous, false)
  order by p.nivel desc, p.xp desc, p.criado_em
  limit least(greatest(quanto, 1), 100)
$$;
create or replace function public.mw_ranking_ranqueada(temporada int, quanto int default 50) returns table (posicao bigint, nome text, avatar text, pontos int, vitorias int)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by r.pontos desc, r.vitorias desc), p.nome, p.avatar, r.pontos, r.vitorias
  from public.pontos_ranqueada r join public.perfis p on p.id = r.usuario
  where r.temporada = mw_ranking_ranqueada.temporada and not p.suspeito and not p.testador
  order by r.pontos desc, r.vitorias desc limit least(greatest(quanto, 1), 100)
$$;
