-- =====================================================================
-- Mini War — parte 9: RANQUEADA com 3 filas (Bomba, Equipe, Duelo), nota escondida (Glicko-2), elos e punições
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada. Precisa dos arquivos 0001 a 0008 antes (usa as tabelas da ranqueada do 0003).
--
-- O que faz (regras em docs/ranqueada/pesquisa_e_projeto.md, seção 6.13):
--  1. mmr: nota escondida por jogador e fila (casual, bomba, equipe, duelo). NINGUÉM lê pelo navegador.
--  2. ranque: elo visível (PR, escudos, posicionamento...) por temporada e fila. O jogador lê só o dele.
--  3. colunas novas em ranqueadas e ranqueada_jogadores (fila, placar, PR antes/depois, abandono...).
--  4. honra nos perfis (0 a 100) e punicoes_ranqueada (tempo sem ranqueada).
--  5. config_ranque: números ajustáveis.
--  6. mw_relatar_partida(rel, calc): grava UMA partida inteira de uma vez (transação). Só a Edge Function
--     "relatar-partida" (com a chave service_role, que fica só nos segredos do Supabase) pode chamar.
--     O mesmo id de partida mandado duas vezes não conta duas vezes.
--  7. mw_estado_ranqueada(usuarios): o que o servidor de partidas precisa para procurar partida (só service_role).
--  8. mw_meu_ranque() e mw_ranking_ranqueada(temporada, fila, quanto): leitura para o jogo.
--  9. cria a "Temporada 0 — Pré-temporada" (4 semanas a partir de hoje) se ainda não houver nenhuma temporada.
-- O navegador NUNCA grava nada aqui.
-- =====================================================================

-- 1. nota escondida
create table if not exists public.mmr (
  usuario uuid not null references public.perfis(id) on delete cascade,
  fila text not null check (fila in ('casual', 'bomba', 'equipe', 'duelo')),
  r real not null default 1400, rd real not null default 300, sigma real not null default 0.06,
  partidas int not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (usuario, fila)
);

-- 2. elo visível por temporada e fila
create table if not exists public.ranque (
  usuario uuid not null references public.perfis(id) on delete cascade,
  temporada int not null references public.temporadas(id),
  fila text not null check (fila in ('bomba', 'equipe', 'duelo')),
  pr int not null default 0 check (pr >= 0),
  pr_max int not null default 0,
  posicionamento_restante smallint not null default 5,
  escudos smallint not null default 0,
  imunidade smallint not null default 0,
  partidas int not null default 0, vitorias int not null default 0,
  derrotas int not null default 0, empates int not null default 0,
  ultima_partida_em timestamptz,
  primary key (usuario, temporada, fila)
);
create index if not exists ranque_placar on public.ranque (temporada, fila, pr desc);

-- 3. colunas novas nas tabelas do 0003
alter table public.ranqueadas
  add column if not exists fila text,
  add column if not exists formato text,
  add column if not exists placar jsonb,
  add column if not exists resultado text,
  add column if not exists duracao_s int,
  add column if not exists versao_regras int not null default 1,
  add column if not exists encerrada_em timestamptz;
alter table public.ranqueada_jogadores
  add column if not exists grupo smallint,
  add column if not exists colocacao real,
  add column if not exists assistencias int not null default 0,
  add column if not exists dano int not null default 0,
  add column if not exists impacto real,
  add column if not exists bonus smallint not null default 0,
  add column if not exists pr_antes int, add column if not exists pr_depois int,
  add column if not exists r_antes real, add column if not exists r_depois real,
  add column if not exists rd_antes real, add column if not exists rd_depois real,
  add column if not exists abandonou boolean not null default false,
  add column if not exists afk boolean not null default false,
  add column if not exists aparelho_hash text;
create index if not exists ranqueada_jogadores_usuario on public.ranqueada_jogadores (usuario);

-- 4. honra e punições
alter table public.perfis add column if not exists honra smallint not null default 100;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'perfis_honra_0_100') then
    alter table public.perfis add constraint perfis_honra_0_100 check (honra between 0 and 100);
  end if;
end $$;
create table if not exists public.punicoes_ranqueada (
  id bigserial primary key,
  usuario uuid not null references public.perfis(id) on delete cascade,
  tipo text not null check (tipo in ('recusou', 'abandono', 'afk', 'revisao')),
  partida uuid references public.ranqueadas(id) on delete set null,
  inicio timestamptz not null default now(),
  fim timestamptz not null
);
create index if not exists punicoes_usuario on public.punicoes_ranqueada (usuario, inicio desc);

-- 5. números ajustáveis (o servidor lê; mudar aqui não precisa publicar o jogo)
create table if not exists public.config_ranque (chave text primary key, valor jsonb not null);
insert into public.config_ranque (chave, valor) values
  ('versao_regras', '1'),
  ('horario', '{"fuso": -3, "util": [19, 23], "fimSemana": [14, 23], "sempre": ["duelo"]}')
on conflict (chave) do nothing;

-- RLS: o jogador só LÊ o que é dele; ninguém grava pelo navegador
alter table public.mmr enable row level security;
alter table public.ranque enable row level security;
alter table public.punicoes_ranqueada enable row level security;
alter table public.config_ranque enable row level security;
drop policy if exists "ver o meu ranque" on public.ranque;
create policy "ver o meu ranque" on public.ranque for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "ver as minhas punicoes" on public.punicoes_ranqueada;
create policy "ver as minhas punicoes" on public.punicoes_ranqueada for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "ver config ranque" on public.config_ranque;
create policy "ver config ranque" on public.config_ranque for select to anon, authenticated using (true);
revoke all on public.mmr, public.ranque, public.punicoes_ranqueada, public.config_ranque from anon, authenticated;
revoke all on sequence public.punicoes_ranqueada_id_seq from anon, authenticated;
grant select on public.ranque, public.punicoes_ranqueada to authenticated;
grant select on public.config_ranque to anon, authenticated;
-- mmr: sem policy e sem grant = o navegador não lê nem grava (nota escondida)

-- 9. Temporada 0 (só se não houver nenhuma)
insert into public.temporadas (nome, inicio, fim)
select 'Temporada 0 — Pré-temporada', current_date, current_date + 28
where not exists (select 1 from public.temporadas);

create or replace function public.mw_temporada_atual() returns int
language sql stable security definer set search_path = '' as $$
  select id from public.temporadas where current_date between inicio and fim order by inicio desc, id desc limit 1
$$;

-- 7. estado para o matchmaking (service_role): nível, honra, punição, nota e elo nas 3 filas
create or replace function public.mw_estado_ranqueada(usuarios uuid[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(p.id::text, jsonb_build_object(
    'nivel', p.nivel, 'honra', p.honra, 'testador', p.testador, 'suspeito', p.suspeito,
    'convidado', coalesce(u.is_anonymous, false),
    'punido_ate', (select max(x.fim) from public.punicoes_ranqueada x where x.usuario = p.id and x.fim > now()),
    'abandonos7d', (select count(*) from public.punicoes_ranqueada x where x.usuario = p.id and x.tipo in ('abandono', 'afk') and x.inicio > now() - interval '7 days'),
    'recusas24h', (select count(*) from public.punicoes_ranqueada x where x.usuario = p.id and x.tipo = 'recusou' and x.inicio > now() - interval '24 hours'),
    'mmr', (select coalesce(jsonb_object_agg(m.fila, jsonb_build_object('r', m.r, 'rd', m.rd, 'sigma', m.sigma, 'partidas', m.partidas, 'em', m.atualizado_em)), '{}'::jsonb) from public.mmr m where m.usuario = p.id),
    'ranque', (select coalesce(jsonb_object_agg(q.fila, jsonb_build_object('pr', q.pr, 'prMax', q.pr_max, 'posRest', q.posicionamento_restante, 'escudos', q.escudos, 'imunidade', q.imunidade,
        'partidas', q.partidas, 'vitorias', q.vitorias, 'derrotas', q.derrotas, 'empates', q.empates, 'em', q.ultima_partida_em)), '{}'::jsonb)
      from public.ranque q where q.usuario = p.id and q.temporada = public.mw_temporada_atual())
  )), '{}'::jsonb)
  from public.perfis p left join auth.users u on u.id = p.id
  where p.id = any(usuarios)
$$;

-- 6. gravar uma partida (service_role). rel = relatório do servidor de partidas; calc = resultado de shared/ranque.js
--    calc.jogadores[i] = {id, delta, bonus, colocacao, mmr:{r,rd,sigma,partidas}, ranque:{pr,prMax,posRest,escudos,imunidade,partidas,vitorias,derrotas,empates}, punicao?:{minutos,honra}}
create or replace function public.mw_relatar_partida(rel jsonb, calc jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  pid uuid := (rel ->> 'id')::uuid;
  t int := public.mw_temporada_atual();
  f text := rel ->> 'fila';
  j jsonb; c jsonb; u uuid; n int;
begin
  if f not in ('bomba', 'equipe', 'duelo') then raise exception 'fila invalida'; end if;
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

-- recusou a partida (service_role): tempo sem ranqueada + honra
create or replace function public.mw_punir_recusa(usuario uuid, minutos int, honra int) returns void
language sql security definer set search_path = '' as $$
  insert into public.punicoes_ranqueada (usuario, tipo, fim) values (mw_punir_recusa.usuario, 'recusou', now() + make_interval(mins => greatest(1, least(minutos, 1440))));
  update public.perfis set honra = greatest(0, least(100, public.perfis.honra + mw_punir_recusa.honra)) where id = mw_punir_recusa.usuario;
$$;

-- 8. leitura pelo jogo
create or replace function public.mw_meu_ranque() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'temporada', (select jsonb_build_object('id', t.id, 'nome', t.nome, 'inicio', t.inicio, 'fim', t.fim) from public.temporadas t where t.id = public.mw_temporada_atual()),
    'honra', (select p.honra from public.perfis p where p.id = auth.uid()),
    'punido_ate', (select max(x.fim) from public.punicoes_ranqueada x where x.usuario = auth.uid() and x.fim > now()),
    'filas', (select coalesce(jsonb_object_agg(q.fila, jsonb_build_object('pr', q.pr, 'prMax', q.pr_max, 'posRest', q.posicionamento_restante, 'escudos', q.escudos,
        'imunidade', q.imunidade, 'partidas', q.partidas, 'vitorias', q.vitorias, 'derrotas', q.derrotas, 'empates', q.empates)), '{}'::jsonb)
      from public.ranque q where q.usuario = auth.uid() and q.temporada = public.mw_temporada_atual()))
$$;

create or replace function public.mw_ranking_ranqueada(temporada int, fila text, quanto int default 50) returns table (posicao bigint, nome text, avatar text, pr int, vitorias int)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by q.pr desc, q.vitorias desc), p.nome, p.avatar, q.pr, q.vitorias
  from public.ranque q join public.perfis p on p.id = q.usuario
  where q.temporada = mw_ranking_ranqueada.temporada and q.fila = mw_ranking_ranqueada.fila and q.posicionamento_restante = 0 and not p.suspeito
  order by q.pr desc, q.vitorias desc limit least(greatest(quanto, 1), 100)
$$;

revoke all on function public.mw_temporada_atual(), public.mw_estado_ranqueada(uuid[]), public.mw_relatar_partida(jsonb, jsonb), public.mw_punir_recusa(uuid, int, int),
  public.mw_meu_ranque(), public.mw_ranking_ranqueada(int, text, int) from public, anon, authenticated;
grant execute on function public.mw_estado_ranqueada(uuid[]), public.mw_relatar_partida(jsonb, jsonb), public.mw_punir_recusa(uuid, int, int), public.mw_temporada_atual() to service_role;
grant execute on function public.mw_meu_ranque() to authenticated;
grant execute on function public.mw_ranking_ranqueada(int, text, int), public.mw_temporada_atual() to anon, authenticated;
