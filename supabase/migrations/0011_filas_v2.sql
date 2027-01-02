-- =====================================================================
-- Mini War — parte 11: RANQUEADA com as FILAS v2
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada. Precisa do 0009 (ranqueada) antes.
--
-- Filas novas (cada uma com o seu elo):
--   bomba   = Plante a Bomba, 1ª pessoa, SEMPRE 5x5
--   duelo1  = Duelo 1ª pessoa (X1 e Todos contra todos dividem o elo)
--   duelo3  = Duelo 3ª pessoa (X1 e Todos contra todos dividem o elo; dá para trocar para 1ª na partida)
--   batalha = Batalha (estilo "Contra Squad"), 3ª pessoa, 4x4, rodadas curtas
-- O que muda:
--  1. as tabelas mmr e ranque aceitam as filas novas ('duelo' e 'equipe' continuam aceitas só para o histórico antigo).
--  2. quem já jogou o Duelo antigo: a nota e o elo passam para o Duelo 1ª pessoa (duelo1).
--     A Equipe antiga virou modo casual: o elo dela fica guardado como histórico, mas não aparece mais no jogo.
--  3. mw_relatar_partida passa a aceitar só bomba, duelo1, duelo3 e batalha.
--  4. mw_meu_ranque devolve só as filas novas.
-- O navegador continua sem gravar nada aqui.
-- =====================================================================

-- 1. filas aceitas nas tabelas (troca a regra antiga, que tinha nome automático, por uma com nome fixo)
do $$
declare c record;
begin
  for c in select con.conname, rel.relname from pg_constraint con join pg_class rel on rel.oid = con.conrelid
           join pg_namespace n on n.oid = rel.relnamespace
           where n.nspname = 'public' and rel.relname in ('mmr', 'ranque') and con.contype = 'c'
             and pg_get_constraintdef(con.oid) like '%fila%' loop
    execute format('alter table public.%I drop constraint %I', c.relname, c.conname);
  end loop;
end $$;
alter table public.mmr add constraint mmr_fila_v2 check (fila in ('casual', 'bomba', 'duelo1', 'duelo3', 'batalha', 'duelo', 'equipe'));
alter table public.ranque add constraint ranque_fila_v2 check (fila in ('bomba', 'duelo1', 'duelo3', 'batalha', 'duelo', 'equipe'));

-- 2. Duelo antigo -> Duelo 1ª pessoa (se já tiver duelo1, fica o duelo1)
insert into public.mmr (usuario, fila, r, rd, sigma, partidas, atualizado_em)
  select usuario, 'duelo1', r, rd, sigma, partidas, atualizado_em from public.mmr where fila = 'duelo'
  on conflict (usuario, fila) do nothing;
delete from public.mmr where fila = 'duelo';
insert into public.ranque (usuario, temporada, fila, pr, pr_max, posicionamento_restante, escudos, imunidade, partidas, vitorias, derrotas, empates, ultima_partida_em)
  select usuario, temporada, 'duelo1', pr, pr_max, posicionamento_restante, escudos, imunidade, partidas, vitorias, derrotas, empates, ultima_partida_em
  from public.ranque where fila = 'duelo'
  on conflict (usuario, temporada, fila) do nothing;
delete from public.ranque where fila = 'duelo';

-- 3. gravar uma partida (service_role): igual ao 0009, só com as filas novas
create or replace function public.mw_relatar_partida(rel jsonb, calc jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  pid uuid := (rel ->> 'id')::uuid;
  t int := public.mw_temporada_atual();
  f text := rel ->> 'fila';
  j jsonb; c jsonb; u uuid; n int;
begin
  if f is null or f not in ('bomba', 'duelo1', 'duelo3', 'batalha') then raise exception 'fila invalida'; end if;
  if t is null then raise exception 'sem temporada ativa'; end if;
  insert into public.ranqueadas (id, temporada, modo, mapa, servidor, fila, formato, placar, resultado, duracao_s, versao_regras, encerrada_em)
  values (pid, t, coalesce(rel ->> 'modo', f), coalesce(rel ->> 'mapa', '?'), coalesce(rel ->> 'servidor', '?'), f, rel ->> 'formato',
          rel -> 'placar', rel ->> 'vencedor', (rel ->> 'duracaoS')::int, coalesce((rel ->> 'versaoRegras')::int, 1), now())
  on conflict (id) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', true, 'repetida', true); end if;
  if rel ->> 'vencedor' = 'anulada' then return jsonb_build_object('ok', true, 'anulada', true); end if;

  for j in select * from jsonb_array_elements(rel -> 'jogadores') loop
    u := (j ->> 'id')::uuid;
    select x into c from jsonb_array_elements(calc -> 'jogadores') x where x ->> 'id' = j ->> 'id';
    if c is null then raise exception 'jogador sem calculo'; end if;
    insert into public.ranqueada_jogadores (partida, usuario, time, abates, mortes, venceu, pontos, grupo, colocacao, assistencias, dano, impacto, bonus,
        pr_antes, pr_depois, r_antes, r_depois, rd_antes, rd_depois, abandonou, afk, aparelho_hash)
    values (pid, u, (j ->> 'time')::smallint, coalesce((j -> 'stats' ->> 'abates')::int, 0), coalesce((j -> 'stats' ->> 'mortes')::int, 0),
        c ->> 'resultado' = 'v', coalesce((c ->> 'delta')::int, 0), (j ->> 'grupo')::smallint, (c ->> 'colocacao')::real,
        coalesce((j -> 'stats' ->> 'assistencias')::int, 0), coalesce((j -> 'stats' ->> 'dano')::int, 0), (j ->> 'impacto')::real,
        coalesce((c ->> 'bonus')::smallint, 0), (c ->> 'prAntes')::int, (c ->> 'prDepois')::int,
        (j -> 'mmrAntes' ->> 'r')::real, (c -> 'mmr' ->> 'r')::real, (j -> 'mmrAntes' ->> 'rd')::real, (c -> 'mmr' ->> 'rd')::real,
        coalesce((j ->> 'abandonou')::boolean, false), coalesce((j ->> 'afk')::boolean, false), left(j ->> 'aparelho', 80));
    insert into public.mmr as m (usuario, fila, r, rd, sigma, partidas, atualizado_em)
    values (u, f, (c -> 'mmr' ->> 'r')::real, (c -> 'mmr' ->> 'rd')::real, (c -> 'mmr' ->> 'sigma')::real, coalesce((c -> 'mmr' ->> 'partidas')::int, 1), now())
    on conflict (usuario, fila) do update set r = excluded.r, rd = excluded.rd, sigma = excluded.sigma, partidas = excluded.partidas, atualizado_em = now();
    insert into public.ranque as q (usuario, temporada, fila, pr, pr_max, posicionamento_restante, escudos, imunidade, partidas, vitorias, derrotas, empates, ultima_partida_em)
    values (u, t, f, greatest(0, (c -> 'ranque' ->> 'pr')::int), greatest(0, (c -> 'ranque' ->> 'prMax')::int), (c -> 'ranque' ->> 'posRest')::smallint,
        (c -> 'ranque' ->> 'escudos')::smallint, (c -> 'ranque' ->> 'imunidade')::smallint, (c -> 'ranque' ->> 'partidas')::int,
        (c -> 'ranque' ->> 'vitorias')::int, (c -> 'ranque' ->> 'derrotas')::int, (c -> 'ranque' ->> 'empates')::int, now())
    on conflict (usuario, temporada, fila) do update set pr = excluded.pr, pr_max = excluded.pr_max, posicionamento_restante = excluded.posicionamento_restante,
        escudos = excluded.escudos, imunidade = excluded.imunidade, partidas = excluded.partidas, vitorias = excluded.vitorias,
        derrotas = excluded.derrotas, empates = excluded.empates, ultima_partida_em = now();
    if c ? 'punicao' then
      insert into public.punicoes_ranqueada (usuario, tipo, partida, fim)
      values (u, case when coalesce((j ->> 'afk')::boolean, false) then 'afk' else 'abandono' end, pid, now() + make_interval(mins => (c -> 'punicao' ->> 'minutos')::int));
      update public.perfis set honra = greatest(0, least(100, honra + (c -> 'punicao' ->> 'honra')::int)) where id = u;
    else
      update public.perfis set honra = least(100, honra + 1) where id = u;
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'temporada', t);
end $$;

-- 4. leitura pelo jogo: só as filas novas
create or replace function public.mw_meu_ranque() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'temporada', (select jsonb_build_object('id', t.id, 'nome', t.nome, 'inicio', t.inicio, 'fim', t.fim) from public.temporadas t where t.id = public.mw_temporada_atual()),
    'honra', (select p.honra from public.perfis p where p.id = auth.uid()),
    'punido_ate', (select max(x.fim) from public.punicoes_ranqueada x where x.usuario = auth.uid() and x.fim > now()),
    'filas', (select coalesce(jsonb_object_agg(q.fila, jsonb_build_object('pr', q.pr, 'prMax', q.pr_max, 'posRest', q.posicionamento_restante, 'escudos', q.escudos,
        'imunidade', q.imunidade, 'partidas', q.partidas, 'vitorias', q.vitorias, 'derrotas', q.derrotas, 'empates', q.empates)), '{}'::jsonb)
      from public.ranque q where q.usuario = auth.uid() and q.temporada = public.mw_temporada_atual() and q.fila in ('bomba', 'duelo1', 'duelo3', 'batalha')))
$$;

revoke all on function public.mw_relatar_partida(jsonb, jsonb), public.mw_meu_ranque() from public, anon, authenticated;
grant execute on function public.mw_relatar_partida(jsonb, jsonb) to service_role;
grant execute on function public.mw_meu_ranque() to authenticated;
