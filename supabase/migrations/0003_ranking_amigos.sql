-- =====================================================================
-- Mini War — parte 3: ranking, amigos e ranqueada (pode colar já; o jogo usa aos poucos)
-- =====================================================================

-- código curto e público de cada jogador (para adicionar amigo), ex.: K7Q2XM
alter table public.perfis add column if not exists codigo text;
update public.perfis set codigo = upper(substr(md5(id::text || random()::text), 1, 6)) where codigo is null;
create unique index if not exists perfis_codigo on public.perfis (codigo);
create or replace function public.mw_codigo() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.codigo is null then
    loop
      new.codigo := upper(substr(md5(gen_random_uuid()::text), 1, 6));
      exit when not exists (select 1 from public.perfis where codigo = new.codigo);
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists mw_codigo on public.perfis;
create trigger mw_codigo before insert on public.perfis for each row execute function public.mw_codigo();

-- ---------- ranking geral (só mostra nome, nível e números; nada pessoal) ----------
-- Convidados (sem Google) e contas marcadas como suspeitas não entram.
create or replace function public.mw_ranking(quanto int default 50) returns table (posicao bigint, nome text, avatar text, nivel int, vitorias int, abates int)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by p.nivel desc, p.xp desc, p.criado_em), p.nome, p.avatar, p.nivel, p.vitorias, p.abates
  from public.perfis p join auth.users u on u.id = p.id
  where not p.suspeito and not coalesce(u.is_anonymous, false)
  order by p.nivel desc, p.xp desc, p.criado_em
  limit least(greatest(quanto, 1), 100)
$$;

-- ---------- amigos ----------
create table if not exists public.amizades (
  de uuid not null references public.perfis(id) on delete cascade,
  para uuid not null references public.perfis(id) on delete cascade,
  aceita boolean not null default false,
  criado_em timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
alter table public.amizades enable row level security;
drop policy if exists "ver as minhas amizades" on public.amizades;
create policy "ver as minhas amizades" on public.amizades for select to authenticated using ((select auth.uid()) in (de, para));
revoke all on public.amizades from anon, authenticated;
grant select on public.amizades to authenticated;

create or replace function public.mw_amigo_pedir(codigo text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); alvo uuid;
begin
  select id into alvo from public.perfis p where p.codigo = upper(btrim(mw_amigo_pedir.codigo));
  if alvo is null or alvo = u then raise exception 'código não encontrado'; end if;
  if (select count(*) from public.amizades where de = u and not aceita) >= 50 then raise exception 'pedidos demais'; end if;
  -- se o outro já tinha pedido, vira amizade aceita
  update public.amizades set aceita = true where de = alvo and para = u;
  if not found then insert into public.amizades (de, para) values (u, alvo) on conflict do nothing; end if;
end $$;

create or replace function public.mw_amigo_responder(codigo text, aceitar boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); outro uuid;
begin
  select id into outro from public.perfis p where p.codigo = upper(btrim(mw_amigo_responder.codigo));
  if aceitar then update public.amizades set aceita = true where de = outro and para = u;
  else delete from public.amizades where (de = outro and para = u) or (de = u and para = outro); end if;
end $$;

create or replace function public.mw_amigos() returns table (codigo text, nome text, avatar text, nivel int, situacao text)
language sql stable security definer set search_path = '' as $$
  select p.codigo, p.nome, p.avatar, p.nivel,
         case when a.aceita then 'amigo' when a.de = auth.uid() then 'pedido enviado' else 'pedido recebido' end
  from public.amizades a join public.perfis p on p.id = case when a.de = auth.uid() then a.para else a.de end
  where auth.uid() in (a.de, a.para)
  order by a.aceita desc, p.nome
$$;

-- ---------- ranqueada (o navegador NÃO escreve aqui) ----------
-- Quem grava é o servidor de partidas (server/), pela Edge Function "relatar-partida" (usa a chave service_role,
-- que fica só nos segredos do Supabase). Assim um jogador não consegue inventar vitória.
create table if not exists public.temporadas (
  id serial primary key, nome text not null, inicio date not null, fim date not null
);
create table if not exists public.ranqueadas (
  id uuid primary key default gen_random_uuid(),
  temporada int references public.temporadas(id),
  modo text not null, mapa text not null,
  servidor text not null,          -- qual servidor relatou
  criado_em timestamptz not null default now()
);
create table if not exists public.ranqueada_jogadores (
  partida uuid not null references public.ranqueadas(id) on delete cascade,
  usuario uuid not null references public.perfis(id) on delete cascade,
  time smallint, abates int not null default 0, mortes int not null default 0,
  venceu boolean not null default false, pontos int not null default 0,   -- pontos ganhos/perdidos
  primary key (partida, usuario)
);
create table if not exists public.pontos_ranqueada (
  usuario uuid not null references public.perfis(id) on delete cascade,
  temporada int not null references public.temporadas(id),
  pontos int not null default 1000, partidas int not null default 0, vitorias int not null default 0,
  primary key (usuario, temporada)
);
alter table public.temporadas enable row level security;
alter table public.ranqueadas enable row level security;
alter table public.ranqueada_jogadores enable row level security;
alter table public.pontos_ranqueada enable row level security;
drop policy if exists "ver temporadas" on public.temporadas;
create policy "ver temporadas" on public.temporadas for select to anon, authenticated using (true);
drop policy if exists "ver as minhas ranqueadas" on public.ranqueada_jogadores;
create policy "ver as minhas ranqueadas" on public.ranqueada_jogadores for select to authenticated using ((select auth.uid()) = usuario);
drop policy if exists "ver os meus pontos" on public.pontos_ranqueada;
create policy "ver os meus pontos" on public.pontos_ranqueada for select to authenticated using ((select auth.uid()) = usuario);
revoke all on public.temporadas, public.ranqueadas, public.ranqueada_jogadores, public.pontos_ranqueada from anon, authenticated;
grant select on public.temporadas to anon, authenticated;
grant select on public.ranqueada_jogadores, public.pontos_ranqueada to authenticated;

-- ranking da temporada (público: só nome, nível e pontos)
create or replace function public.mw_ranking_ranqueada(temporada int, quanto int default 50) returns table (posicao bigint, nome text, avatar text, pontos int, vitorias int)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by r.pontos desc, r.vitorias desc), p.nome, p.avatar, r.pontos, r.vitorias
  from public.pontos_ranqueada r join public.perfis p on p.id = r.usuario
  where r.temporada = mw_ranking_ranqueada.temporada and not p.suspeito
  order by r.pontos desc, r.vitorias desc limit least(greatest(quanto, 1), 100)
$$;

revoke all on function public.mw_codigo() from public, anon, authenticated;
revoke all on function public.mw_ranking(int), public.mw_amigo_pedir(text), public.mw_amigo_responder(text, boolean), public.mw_amigos(), public.mw_ranking_ranqueada(int, int) from public, anon;
grant execute on function public.mw_ranking(int), public.mw_ranking_ranqueada(int, int) to anon, authenticated;
grant execute on function public.mw_amigo_pedir(text), public.mw_amigo_responder(text, boolean), public.mw_amigos() to authenticated;
