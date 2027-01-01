-- =====================================================================
-- Mini War — parte 6: pacotes da loja (coleção em destaque com desconto)
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada. Precisa dos arquivos 0001 a 0005 antes.
--
-- O que faz:
--  1. cria a tabela "pacotes" com as coleções da loja (mesmas do jogo: COLECOES no js/game.js)
--     e o desconto de cada uma (o jogo usa 20%, DESC no js/menu_loja.js).
--  2. cria mw_comprar_pacote(pacote): o servidor soma o preço (tabela catalogo) só dos itens que a conta
--     ainda não tem, aplica o desconto e cobra ouro e diamante. A conta é feita com números inteiros,
--     igual ao jogo: preço = (soma × (100 − desconto) + 50) / 100, separado para ouro e para diamante.
--  Sem este arquivo o jogo continua funcionando: compra os itens do pacote um por um pelo preço cheio.
-- =====================================================================

create table if not exists public.pacotes (
  id text primary key,
  desconto int not null default 20 check (desconto between 0 and 90),
  itens jsonb not null,            -- [["gsk","magma"],["sword","vermelha"],...]
  ativo boolean not null default true
);
alter table public.pacotes enable row level security;
revoke all on public.pacotes from anon, authenticated;
grant select on public.pacotes to anon, authenticated;
drop policy if exists pacotes_ler on public.pacotes;
create policy pacotes_ler on public.pacotes for select using (true);

insert into public.pacotes (id, desconto, itens) values
  ('vulcao', 20, '[["gsk","magma"],["sword","vermelha"],["fin","robo"],["anun","lendario"]]'),
  ('cosmos', 20, '[["gsk","galaxia"],["sword","roxa"],["fin","portal"],["anun","apice"]]')
on conflict (id) do update set desconto = excluded.desconto, itens = excluded.itens, ativo = true;

create or replace function public.mw_comprar_pacote(pacote text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); pk public.pacotes; p public.perfis; it jsonb; c public.catalogo;
  s_ouro int := 0; s_dia int := 0; v_ouro int; v_dia int; faltam jsonb := '[]';
begin
  select * into pk from public.pacotes k where k.id = mw_comprar_pacote.pacote and k.ativo;
  if not found then raise exception 'pacote não existe'; end if;
  select * into p from public.perfis where id = u for update;
  for it in select * from jsonb_array_elements(pk.itens) loop
    select * into c from public.catalogo k where k.tipo = it ->> 0 and k.item = it ->> 1 and k.nivel = 0 and k.ativo;
    if not found then continue; end if;                       -- item grátis ou fora da loja: não cobra nem dá
    if exists (select 1 from public.inventario i where i.usuario = u and i.tipo = c.tipo and i.item = c.item) then continue; end if;
    s_ouro := s_ouro + c.ouro; s_dia := s_dia + c.diamante; faltam := faltam || jsonb_build_array(jsonb_build_array(c.tipo, c.item));
  end loop;
  if jsonb_array_length(faltam) = 0 then raise exception 'já é seu'; end if;
  v_ouro := (s_ouro * (100 - pk.desconto) + 50) / 100;
  v_dia := (s_dia * (100 - pk.desconto) + 50) / 100;
  if p.ouro < v_ouro or p.diamante < v_dia then raise exception 'moedas insuficientes'; end if;
  update public.perfis set ouro = ouro - v_ouro, diamante = diamante - v_dia, atualizado_em = now() where id = u;
  insert into public.inventario (usuario, tipo, item, nivel)
    select u, x ->> 0, x ->> 1, 0 from jsonb_array_elements(faltam) x
    on conflict on constraint inventario_pkey do nothing;
  insert into public.movimentos (usuario, tipo, ouro, diamante, detalhe)
    values (u, 'compra', -v_ouro, -v_dia, jsonb_build_object('tipo', 'pacote', 'item', pk.id, 'itens', faltam));
  return public.mw_estado();
end $$;

revoke all on function public.mw_comprar_pacote(text) from public, anon;
grant execute on function public.mw_comprar_pacote(text) to authenticated;
