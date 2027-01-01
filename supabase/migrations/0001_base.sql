-- =====================================================================
-- Mini War — banco de dados (Supabase) — parte 1: base
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada (usa "if not exists" / "or replace").
--
-- Ideia de segurança:
--  * cada jogador só LÊ as próprias linhas (RLS);
--  * ninguém ESCREVE nível, XP, ouro, diamante ou itens direto nas tabelas:
--    só as funções mw_* abaixo mudam isso, e elas conferem tudo
--    (preço vem da tabela catalogo, recompensa é calculada aqui, com limites por dia);
--  * configurações (teclas, sensibilidade, mira...) o próprio jogador grava.
-- =====================================================================

-- ---------- tabelas ----------
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default 'Jogador',
  avatar text not null default '',
  nivel int not null default 1 check (nivel between 1 and 1000),
  xp int not null default 0 check (xp >= 0),
  ouro int not null default 300 check (ouro >= 0),
  diamante int not null default 20 check (diamante >= 0),
  partidas int not null default 0,
  vitorias int not null default 0,
  abates int not null default 0,
  equipado jsonb not null default '{"wing":"","hat":"","sword":"ciano","perks":["",""]}',
  importado_em timestamptz,
  suspeito boolean not null default false,       -- marcado quando bate nos limites (para olhar depois)
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.catalogo (        -- preços da loja (gerado por tools/gerar_catalogo.js)
  tipo text not null,      -- chars | wing | hat | sword | perks
  item text not null,
  nivel int not null default 0,   -- para habilidades (perks): 0 Comum, 1 Raro, 2 Épico, 3 Lendário
  ouro int not null default 0,
  diamante int not null default 0,
  ativo boolean not null default true,
  primary key (tipo, item, nivel)
);

create table if not exists public.inventario (
  usuario uuid not null references public.perfis(id) on delete cascade,
  tipo text not null,
  item text not null,
  nivel int not null default 0,   -- perks: nível comprado
  criado_em timestamptz not null default now(),
  primary key (usuario, tipo, item)
);

create table if not exists public.config (          -- teclas, sensibilidade, mira, HUD, missões do dia...
  usuario uuid primary key references public.perfis(id) on delete cascade,
  dados jsonb not null default '{}',
  atualizado_em timestamptz not null default now(),
  constraint config_tamanho check (pg_column_size(dados) < 65536)
);

create table if not exists public.movimentos (      -- extrato: tudo que mudou ouro/diamante/XP
  id bigserial primary key,
  usuario uuid not null references public.perfis(id) on delete cascade,
  tipo text not null,      -- partida | compra | missao | bonus | importacao | ajuste
  chave text,              -- id do evento mandado pelo jogo (evita contar 2 vezes)
  xp int not null default 0,
  ouro int not null default 0,
  diamante int not null default 0,
  detalhe jsonb not null default '{}',
  criado_em timestamptz not null default now()
);
create unique index if not exists movimentos_chave on public.movimentos (usuario, chave) where chave is not null;
create index if not exists movimentos_usuario_data on public.movimentos (usuario, criado_em desc);

create table if not exists public.missoes_resgatadas (
  usuario uuid not null references public.perfis(id) on delete cascade,
  dia date not null,
  vaga smallint not null,  -- 0,1,2 = missões; 9 = bônus das 3
  criado_em timestamptz not null default now(),
  primary key (usuario, dia, vaga)
);

-- ---------- RLS: cada um vê só o seu ----------
alter table public.perfis enable row level security;
alter table public.catalogo enable row level security;
alter table public.inventario enable row level security;
alter table public.config enable row level security;
alter table public.movimentos enable row level security;
alter table public.missoes_resgatadas enable row level security;

drop policy if exists "ver o meu perfil" on public.perfis;
create policy "ver o meu perfil" on public.perfis for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "ver o catalogo" on public.catalogo;
create policy "ver o catalogo" on public.catalogo for select to anon, authenticated using (true);
drop policy if exists "ver o meu inventario" on public.inventario;
create policy "ver o meu inventario" on public.inventario for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "ver a minha config" on public.config;
create policy "ver a minha config" on public.config for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "criar a minha config" on public.config;
create policy "criar a minha config" on public.config for insert to authenticated with check ((select auth.uid()) = usuario);
drop policy if exists "mudar a minha config" on public.config;
create policy "mudar a minha config" on public.config for update to authenticated using ((select auth.uid()) = usuario) with check ((select auth.uid()) = usuario);
drop policy if exists "ver o meu extrato" on public.movimentos;
create policy "ver o meu extrato" on public.movimentos for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "ver as minhas missoes" on public.missoes_resgatadas;
create policy "ver as minhas missoes" on public.missoes_resgatadas for select to authenticated using ((select auth.uid()) = usuario);

-- ninguém de fora escreve direto nas tabelas de progresso (só as funções abaixo)
revoke all on public.perfis, public.catalogo, public.inventario, public.movimentos, public.missoes_resgatadas from anon, authenticated;
revoke all on public.config from anon;
grant select on public.perfis, public.inventario, public.movimentos, public.missoes_resgatadas to authenticated;
grant select on public.catalogo to anon, authenticated;
grant select, insert, update on public.config to authenticated;
revoke all on sequence public.movimentos_id_seq from anon, authenticated;

-- ---------- perfil novo a cada conta nova (Google ou convidado) ----------
create or replace function public.mw_novo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id) values (new.id) on conflict do nothing;
  insert into public.config (usuario) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists mw_novo_usuario on auth.users;
create trigger mw_novo_usuario after insert on auth.users for each row execute function public.mw_novo_usuario();

-- ---------- funções internas ----------
-- quem está chamando (recusa quem não entrou)
create or replace function public.mw_eu() returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'precisa entrar' using errcode = '28000'; end if;
  insert into public.perfis (id) values (u) on conflict do nothing;
  insert into public.config (usuario) values (u) on conflict do nothing;
  return u;
end $$;

-- soma XP e sobe de nível igual ao jogo: precisa de 200 + nível*40; cada nível dá +5 diamantes e +100 de ouro
create or replace function public.mw_dar_xp(u uuid, n int) returns int
language plpgsql security definer set search_path = '' as $$
declare p public.perfis; subiu int := 0;
begin
  select * into p from public.perfis where id = u for update;
  p.xp := p.xp + greatest(n, 0);
  while p.xp >= 200 + p.nivel * 40 and p.nivel < 1000 loop
    p.xp := p.xp - (200 + p.nivel * 40); p.nivel := p.nivel + 1; subiu := subiu + 1;
  end loop;
  update public.perfis set xp = p.xp, nivel = p.nivel, diamante = diamante + 5 * subiu, ouro = ouro + 100 * subiu, atualizado_em = now() where id = u;
  return subiu;
end $$;

-- tudo que o jogo precisa saber de mim, num pacote só
create or replace function public.mw_estado() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); r jsonb;
begin
  select jsonb_build_object(
    'perfil', to_jsonb(p) - 'suspeito',
    'inventario', coalesce((select jsonb_agg(jsonb_build_object('tipo', i.tipo, 'item', i.item, 'nivel', i.nivel)) from public.inventario i where i.usuario = u), '[]'),
    'config', coalesce((select c.dados from public.config c where c.usuario = u), '{}'),
    'missoes', coalesce((select jsonb_agg(jsonb_build_object('dia', m.dia, 'vaga', m.vaga)) from public.missoes_resgatadas m where m.usuario = u and m.dia >= current_date - 2), '[]'),
    'anonimo', coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
  ) into r from public.perfis p where p.id = u;
  return r;
end $$;

-- ---------- recompensa de partida ----------
-- O jogo manda o resumo; a conta é feita AQUI (mesma fórmula do game.js), com limites.
-- Limites por conta: 60 abates por partida, 25 partidas por hora, 150 por dia, 40 mil XP e 15 mil de ouro por dia.
-- Quando o servidor de partidas (server/) estiver no ar, as ranqueadas serão relatadas por ele, não pelo navegador.
create or replace function public.mw_partida(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := public.mw_eu();
  v_chave text := left(coalesce(p ->> 'id', ''), 64);
  vit boolean := coalesce((p ->> 'vitoria')::boolean, false);
  ab int := least(greatest(coalesce((p ->> 'abates')::int, 0), 0), 60);
  ex int := least(greatest(coalesce((p ->> 'extra')::int, 0), 0), 500);
  v_xp int; v_ouro int; n_h int; n_d int; xp_d int; ouro_d int; subiu int;
begin
  if v_chave = '' then raise exception 'falta o id da partida'; end if;
  if exists (select 1 from public.movimentos where usuario = u and movimentos.chave = v_chave) then return public.mw_estado(); end if;
  select count(*) filter (where criado_em > now() - interval '1 hour'), count(*),
         coalesce(sum(movimentos.xp), 0), coalesce(sum(movimentos.ouro), 0)
    into n_h, n_d, xp_d, ouro_d
    from public.movimentos where usuario = u and tipo = 'partida' and criado_em > now() - interval '1 day';
  v_xp := 50 + ab * 15 + case when vit then 100 else 0 end + ex;
  v_ouro := 40 + ab * 5 + case when vit then 60 else 0 end;
  if n_h >= 25 or n_d >= 150 then v_xp := 0; v_ouro := 0; update public.perfis set suspeito = true where id = u; end if;
  v_xp := greatest(0, least(v_xp, 40000 - xp_d)); v_ouro := greatest(0, least(v_ouro, 15000 - ouro_d));
  insert into public.movimentos (usuario, tipo, chave, xp, ouro, detalhe)
    values (u, 'partida', v_chave, v_xp, v_ouro, jsonb_build_object('vitoria', vit, 'abates', ab, 'extra', ex, 'modo', left(coalesce(p ->> 'modo', ''), 16)));
  update public.perfis set ouro = perfis.ouro + v_ouro, partidas = partidas + 1, vitorias = vitorias + case when vit then 1 else 0 end, abates = abates + ab where id = u;
  subiu := public.mw_dar_xp(u, v_xp);
  return public.mw_estado();
end $$;

-- ---------- loja ----------
create or replace function public.mw_comprar(tipo text, item text, nivel int default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); c public.catalogo; atual int; p public.perfis;
begin
  select * into c from public.catalogo k where k.tipo = mw_comprar.tipo and k.item = mw_comprar.item and k.nivel = coalesce(mw_comprar.nivel, 0) and k.ativo;
  if not found then raise exception 'item não existe na loja'; end if;
  select i.nivel into atual from public.inventario i where i.usuario = u and i.tipo = c.tipo and i.item = c.item;
  if c.tipo = 'perks' then
    if coalesce(atual, -1) + 1 <> c.nivel then raise exception 'compre o nível anterior primeiro'; end if;
  elsif atual is not null then raise exception 'já é seu'; end if;
  select * into p from public.perfis where id = u for update;
  if p.ouro < c.ouro or p.diamante < c.diamante then raise exception 'moedas insuficientes'; end if;
  update public.perfis set ouro = ouro - c.ouro, diamante = diamante - c.diamante, atualizado_em = now() where id = u;
  insert into public.inventario (usuario, tipo, item, nivel) values (u, c.tipo, c.item, c.nivel)
    on conflict on constraint inventario_pkey do update set nivel = excluded.nivel;
  insert into public.movimentos (usuario, tipo, ouro, diamante, detalhe)
    values (u, 'compra', -c.ouro, -c.diamante, jsonb_build_object('tipo', c.tipo, 'item', c.item, 'nivel', c.nivel));
  return public.mw_estado();
end $$;

-- ---------- missões diárias ----------
-- vaga 0..2: as 3 missões do dia (recompensas possíveis iguais às do jogo). vaga 9: bônus de 15 diamantes por fazer as 3.
-- (O progresso da missão ainda é contado no aparelho; o servidor garante que cada uma só paga 1 vez e no valor certo.)
create or replace function public.mw_missao(dia date, vaga int, xp int default 0, ouro int default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); k int;
begin
  if dia < current_date - 1 or dia > current_date + 1 then raise exception 'dia inválido'; end if;
  if vaga = 9 then
    if (select count(*) from public.missoes_resgatadas m where m.usuario = u and m.dia = mw_missao.dia and m.vaga between 0 and 2) < 3 then raise exception 'faltam missões'; end if;
    insert into public.missoes_resgatadas values (u, dia, 9) on conflict do nothing;
    if not found then return public.mw_estado(); end if;
    update public.perfis set diamante = diamante + 15 where id = u;
    insert into public.movimentos (usuario, tipo, diamante, detalhe) values (u, 'bonus', 15, jsonb_build_object('dia', dia));
    return public.mw_estado();
  end if;
  if vaga not between 0 and 2 then raise exception 'vaga inválida'; end if;
  k := array_position(array[150, 250, 400], xp);
  if k is null or ouro <> (array[80, 140, 220])[k] then raise exception 'recompensa inválida'; end if;
  insert into public.missoes_resgatadas values (u, dia, vaga) on conflict do nothing;
  if not found then return public.mw_estado(); end if;
  update public.perfis set ouro = perfis.ouro + mw_missao.ouro where id = u;
  insert into public.movimentos (usuario, tipo, xp, ouro, detalhe) values (u, 'missao', xp, ouro, jsonb_build_object('dia', dia, 'vaga', vaga));
  perform public.mw_dar_xp(u, xp);
  return public.mw_estado();
end $$;

-- ---------- equipar, nome e avatar ----------
create or replace function public.mw_equipar(eq jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); w text := coalesce(eq ->> 'wing', ''); h text := coalesce(eq ->> 'hat', ''); s text := coalesce(eq ->> 'sword', 'ciano');
  pk text[] := array(select jsonb_array_elements_text(coalesce(eq -> 'perks', '[]')) limit 2); x text;
begin
  if w <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'wing' and i.item = w) then w := ''; end if;
  if h <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'hat' and i.item = h) then h := ''; end if;
  if s <> 'ciano' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'sword' and i.item = s) then s := 'ciano'; end if;
  for k in 1..2 loop
    x := coalesce(pk[k], '');
    if x <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'perks' and i.item = x) then x := ''; end if;
    pk[k] := x;
  end loop;
  update public.perfis set equipado = jsonb_build_object('wing', w, 'hat', h, 'sword', s, 'perks', to_jsonb(pk[1:2])), atualizado_em = now() where id = u;
  return public.mw_estado();
end $$;

create or replace function public.mw_nome(nome text, avatar text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); n text := btrim(regexp_replace(coalesce(nome, ''), '\s+', ' ', 'g'));
begin
  if char_length(n) < 2 or char_length(n) > 16 or n !~ '^[[:alnum:] _.\-]+$' then raise exception 'nome inválido (2 a 16 letras ou números)'; end if;
  update public.perfis set nome = n, avatar = case when mw_nome.avatar is null then perfis.avatar else left(mw_nome.avatar, 32) end, atualizado_em = now() where id = u;
  return public.mw_estado();
end $$;

-- ---------- trazer o progresso que já estava no aparelho (1 vez por conta) ----------
-- Só funciona numa conta que ainda não jogou nem comprou nada pela nuvem, e só até o prazo abaixo.
-- Tem teto (nível 60, 30 mil de ouro, 600 diamantes, itens até 40 mil de ouro + 600 diamantes) para ninguém inventar um progresso gigante.
create or replace function public.mw_importar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); pf public.perfis; it jsonb; c public.catalogo; gasto_o int := 0; gasto_d int := 0; t int;
  lv int := least(greatest(coalesce((p ->> 'lvl')::int, 1), 1), 60);
begin
  if now() > timestamptz '2027-12-31 23:59:59-03' then raise exception 'prazo de importação acabou'; end if;
  select * into pf from public.perfis where id = u for update;
  if pf.importado_em is not null then return public.mw_estado(); end if;
  if exists (select 1 from public.movimentos m where m.usuario = u and m.tipo in ('partida', 'compra', 'missao', 'bonus')) then
    update public.perfis set importado_em = now() where id = u; return public.mw_estado();
  end if;
  update public.perfis set
    nivel = lv,
    xp = least(greatest(coalesce((p ->> 'xp')::int, 0), 0), 200 + lv * 40 - 1),
    ouro = least(greatest(coalesce((p ->> 'gold')::int, 300), 0), 30000),
    diamante = least(greatest(coalesce((p ->> 'dia')::int, 20), 0), 600),
    partidas = least(greatest(coalesce((p ->> 'games')::int, 0), 0), 5000),
    vitorias = least(greatest(coalesce((p ->> 'wins')::int, 0), 0), 5000),
    abates = least(greatest(coalesce((p ->> 'kills')::int, 0), 0), 100000),
    importado_em = now(), atualizado_em = now()
  where id = u;
  -- itens: só os que existem na loja, até o teto de valor
  for it in select * from jsonb_array_elements(coalesce(p -> 'itens', '[]')) limit 80 loop
    t := coalesce((it ->> 'nivel')::int, 0);
    if it ->> 'tipo' = 'perks' then
      -- habilidade nível N: paga todos os níveis até N
      for c in select * from public.catalogo k where k.tipo = 'perks' and k.item = it ->> 'item' and k.nivel <= t and k.ativo order by k.nivel loop
        exit when gasto_o + c.ouro > 40000 or gasto_d + c.diamante > 600;
        gasto_o := gasto_o + c.ouro; gasto_d := gasto_d + c.diamante;
        insert into public.inventario (usuario, tipo, item, nivel) values (u, 'perks', c.item, c.nivel)
          on conflict (usuario, tipo, item) do update set nivel = greatest(inventario.nivel, excluded.nivel);
      end loop;
    else
      select * into c from public.catalogo k where k.tipo = it ->> 'tipo' and k.item = it ->> 'item' and k.nivel = 0 and k.ativo;
      continue when not found or gasto_o + c.ouro > 40000 or gasto_d + c.diamante > 600;
      gasto_o := gasto_o + c.ouro; gasto_d := gasto_d + c.diamante;
      insert into public.inventario (usuario, tipo, item, nivel) values (u, c.tipo, c.item, 0) on conflict do nothing;
    end if;
  end loop;
  select * into pf from public.perfis where id = u;
  insert into public.movimentos (usuario, tipo, xp, ouro, diamante, detalhe)
    values (u, 'importacao', 0, pf.ouro, pf.diamante, jsonb_build_object('nivel', pf.nivel, 'itens_ouro', gasto_o, 'itens_diamante', gasto_d));
  if p ? 'eq' then perform public.mw_equipar(p -> 'eq'); end if;
  return public.mw_estado();
end $$;

-- ---------- apagar a minha conta (exigência da Play Store) ----------
create or replace function public.mw_apagar_conta() returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'precisa entrar'; end if;
  delete from auth.users where id = u;   -- apaga perfil, itens, config e extrato junto (on delete cascade)
end $$;

-- ---------- quem pode chamar o quê ----------
revoke all on function public.mw_novo_usuario(), public.mw_eu(), public.mw_dar_xp(uuid, int) from public, anon, authenticated;
revoke all on function public.mw_estado(), public.mw_partida(jsonb), public.mw_comprar(text, text, int), public.mw_missao(date, int, int, int),
  public.mw_equipar(jsonb), public.mw_nome(text, text), public.mw_importar(jsonb), public.mw_apagar_conta() from public, anon;
grant execute on function public.mw_estado(), public.mw_partida(jsonb), public.mw_comprar(text, text, int), public.mw_missao(date, int, int, int),
  public.mw_equipar(jsonb), public.mw_nome(text, text), public.mw_importar(jsonb), public.mw_apagar_conta() to authenticated;
