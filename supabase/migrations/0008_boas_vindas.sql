-- =====================================================================
-- Mini War — parte 8: boas-vindas (presente do questionário) e prêmio do tutorial
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada. Precisa dos arquivos 0001 a 0007 antes.
--
-- O que faz:
--  1. perfis ganha 2 colunas: boas_vindas_em (quando recebeu o presente) e tutorial_em (quando recebeu o prêmio do tutorial).
--  2. tabela boas_vindas_itens: os únicos itens que podem sair no presente (pagos, raridades Comum, Rara, Épica e Lendária;
--     Ápice nunca). É a mesma lista que o jogo usa (MWTut.pool() no js/tutorial.js).
--  3. mw_boas_vindas(itens, respostas): o jogo manda os itens que escolheu pelas respostas. O servidor confere:
--     no máximo 4, todos da lista acima, um de cada raridade, e só UMA vez por conta (a segunda vez é recusada).
--  4. mw_tutorial(so_marcar): prêmio do tutorial (● 500 + 300 XP), uma vez por conta. so_marcar = true só anota
--     que já recebeu, sem pagar (usado quando o prêmio veio do aparelho na importação).
--  Sem este arquivo o jogo funciona: quem está sem conta recebe tudo no aparelho; quem está com conta recebe na hora,
--  mas a nuvem tira os itens/prêmio até este arquivo ser colado (aí eles voltam sozinhos, o pedido fica guardado na fila).
-- =====================================================================

alter table public.perfis add column if not exists boas_vindas_em timestamptz;
alter table public.perfis add column if not exists tutorial_em timestamptz;

create table if not exists public.boas_vindas_itens (
  tipo text not null,
  item text not null,
  raridade text not null check (raridade in ('comum', 'rara', 'epica', 'lendaria')),
  primary key (tipo, item)
);
alter table public.boas_vindas_itens enable row level security;
revoke all on public.boas_vindas_itens from anon, authenticated;
grant select on public.boas_vindas_itens to anon, authenticated;
drop policy if exists boas_vindas_ler on public.boas_vindas_itens;
create policy boas_vindas_ler on public.boas_vindas_itens for select using (true);

insert into public.boas_vindas_itens (tipo, item, raridade) values
  ('gsk','selva','comum'),
  ('gsk','deserto','comum'),
  ('gsk','urbana','comum'),
  ('gsk','neve','comum'),
  ('gsk','oceano','rara'),
  ('gsk','poente','rara'),
  ('gsk','carbono','rara'),
  ('gsk','tigre','rara'),
  ('gsk','cromado','epica'),
  ('gsk','circuito','epica'),
  ('gsk','cristal','epica'),
  ('gsk','glitch','epica'),
  ('gsk','dragao','epica'),
  ('gsk','rubi','epica'),
  ('gsk','ouro24','lendaria'),
  ('gsk','magma','lendaria'),
  ('gsk','holo','lendaria'),
  ('gsk','galaxia','lendaria'),
  ('wing','anjo','rara'),
  ('wing','morcego','rara'),
  ('wing','jato','epica'),
  ('wing','neon','epica'),
  ('wing','fogo','lendaria'),
  ('hat','bone','comum'),
  ('hat','antena','comum'),
  ('hat','cartola','comum'),
  ('hat','orelhas','comum'),
  ('hat','moicano','comum'),
  ('hat','chifres','comum'),
  ('hat','aureola','epica'),
  ('hat','coroa','epica'),
  ('sword','vermelha','rara'),
  ('sword','verde','rara'),
  ('sword','branca','rara'),
  ('sword','roxa','rara'),
  ('sword','dourada','lendaria'),
  ('fin','arvore','epica'),
  ('fin','robo','lendaria'),
  ('anun','raro','rara'),
  ('anun','epico','epica'),
  ('anun','lendario','lendaria')
on conflict (tipo, item) do update set raridade = excluded.raridade;

-- presente do questionário: 1 vez por conta, só itens da lista, um de cada raridade
create or replace function public.mw_boas_vindas(itens jsonb, respostas jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); pf public.perfis; it jsonb; r text; vistas text[] := '{}'; dados jsonb := '[]';
begin
  select * into pf from public.perfis where id = u for update;
  if pf.boas_vindas_em is not null then raise exception 'presente de boas-vindas já recebido'; end if;
  if jsonb_typeof(itens) is distinct from 'array' or jsonb_array_length(itens) < 1 or jsonb_array_length(itens) > 4 then raise exception 'presente inválido'; end if;
  for it in select * from jsonb_array_elements(itens) loop
    select b.raridade into r from public.boas_vindas_itens b where b.tipo = it ->> 'tipo' and b.item = it ->> 'item';
    if not found then raise exception 'item fora do presente'; end if;
    if r = any(vistas) then raise exception 'só um item de cada raridade'; end if;
    if not exists (select 1 from public.catalogo k where k.tipo = it ->> 'tipo' and k.item = it ->> 'item' and k.nivel = 0 and k.ativo) then raise exception 'item não existe na loja'; end if;
    vistas := vistas || r;
    insert into public.inventario (usuario, tipo, item, nivel) values (u, it ->> 'tipo', it ->> 'item', 0) on conflict do nothing;
    dados := dados || jsonb_build_array(jsonb_build_array(it ->> 'tipo', it ->> 'item', r));
  end loop;
  update public.perfis set boas_vindas_em = now(), atualizado_em = now() where id = u;
  insert into public.movimentos (usuario, tipo, chave, detalhe)
    values (u, 'boasvindas', 'boasvindas', jsonb_build_object('itens', dados, 'respostas', left(coalesce(respostas, '{}')::text, 300)));
  return public.mw_estado();
end $$;

-- prêmio do tutorial: ● 500 + 300 XP, 1 vez por conta (de novo só devolve o estado, sem pagar)
create or replace function public.mw_tutorial(so_marcar boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); pf public.perfis;
begin
  select * into pf from public.perfis where id = u for update;
  if pf.tutorial_em is not null then return public.mw_estado(); end if;
  update public.perfis set tutorial_em = now(), ouro = ouro + case when so_marcar then 0 else 500 end, atualizado_em = now() where id = u;
  insert into public.movimentos (usuario, tipo, chave, xp, ouro, detalhe)
    values (u, 'tutorial', 'tutorial', case when so_marcar then 0 else 300 end, case when so_marcar then 0 else 500 end, jsonb_build_object('so_marcar', so_marcar));
  if not so_marcar then perform public.mw_dar_xp(u, 300); end if;
  return public.mw_estado();
end $$;

revoke all on function public.mw_boas_vindas(jsonb, jsonb), public.mw_tutorial(boolean) from public, anon;
grant execute on function public.mw_boas_vindas(jsonb, jsonb), public.mw_tutorial(boolean) to authenticated;
