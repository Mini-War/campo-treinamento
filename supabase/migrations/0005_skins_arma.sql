-- =====================================================================
-- Mini War — parte 5: skins de arma (só visual)
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada.
--
-- O que faz:
--  1. põe as skins de arma na tabela de preços (catalogo, tipo 'gsk'), com os mesmos preços do jogo
--     (tabela GSK no js/game.js), e também as finalizações ('fin') e estilos do anúncio de abates ('anun') (tabela COSX). Assim mw_comprar aceita a compra e cobra o preço certo.
--     As skins grátis (as antigas "Cor da arma") não entram: não precisam de compra.
--  2. mw_equipar passa a guardar também qual skin está em cada arma (equipado.gsk = {arma: skin, "*": skin de todas}).
--     Skin paga só fica equipada se a conta tiver comprado.
--  Sem mudança: "Liberar tudo da loja" (mw_teste, conta de teste) já libera tudo o que está no catalogo,
--  então libera as skins também. mw_importar também já leva as skins compradas no aparelho.
--
-- Quando mudar um preço de skin no jogo: rode `node tools/gerar_catalogo.js` e cole o 0002 gerado
-- (ele já inclui as skins), ou mude aqui e cole de novo.
-- =====================================================================

insert into public.catalogo (tipo,item,nivel,ouro,diamante) values
  ('gsk','selva',0,600,0),
  ('gsk','deserto',0,600,0),
  ('gsk','urbana',0,700,0),
  ('gsk','neve',0,700,0),
  ('gsk','oceano',0,1500,0),
  ('gsk','poente',0,1500,0),
  ('gsk','carbono',0,2200,0),
  ('gsk','tigre',0,1800,0),
  ('gsk','cromado',0,0,40),
  ('gsk','circuito',0,0,50),
  ('gsk','cristal',0,0,45),
  ('gsk','glitch',0,0,55),
  ('gsk','dragao',0,0,60),
  ('gsk','rubi',0,0,45),
  ('gsk','ouro24',0,0,90),
  ('gsk','magma',0,0,100),
  ('gsk','holo',0,0,110),
  ('gsk','galaxia',0,0,120),
  ('gsk','pulso',0,0,180),
  ('gsk','prisma',0,0,250),
  -- finalizações e estilos do anúncio de abates: já ficam na tabela de preços para a loja nova
  -- (ainda não são cobrados no jogo; a conta de teste "Liberar tudo" já libera)
  ('fin','arvore',0,0,60),
  ('fin','robo',0,0,120),
  ('fin','portal',0,0,200),
  ('anun','raro',0,2500,0),
  ('anun','epico',0,0,40),
  ('anun','lendario',0,0,90),
  ('anun','apice',0,0,160)
on conflict (tipo,item,nivel) do update set ouro=excluded.ouro, diamante=excluded.diamante, ativo=true;

-- equipar: igual ao de antes (0001) + as skins de arma
create or replace function public.mw_equipar(eq jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); w text := coalesce(eq ->> 'wing', ''); h text := coalesce(eq ->> 'hat', ''); s text := coalesce(eq ->> 'sword', 'ciano');
  pk text[] := array(select jsonb_array_elements_text(coalesce(eq -> 'perks', '[]')) limit 2); x text;
  g jsonb := '{}'; r record; n int := 0;
begin
  if w <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'wing' and i.item = w) then w := ''; end if;
  if h <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'hat' and i.item = h) then h := ''; end if;
  if s <> 'ciano' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'sword' and i.item = s) then s := 'ciano'; end if;
  for k in 1..2 loop
    x := coalesce(pk[k], '');
    if x <> '' and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'perks' and i.item = x) then x := ''; end if;
    pk[k] := x;
  end loop;
  -- skins de arma: no máximo 40 armas; nomes curtos; skin paga só se estiver no inventário (grátis = fora do catalogo)
  if jsonb_typeof(eq -> 'gsk') = 'object' then
    for r in select e.key, e.value from jsonb_each_text(eq -> 'gsk') e loop
      exit when n >= 40;
      continue when r.key !~ '^([a-z0-9_]{1,24}|\*)$' or coalesce(r.value, '') !~ '^[a-z0-9_]{0,24}$';
      if coalesce(r.value, '') <> ''
         and exists (select 1 from public.catalogo c where c.tipo = 'gsk' and c.item = r.value)
         and not exists (select 1 from public.inventario i where i.usuario = u and i.tipo = 'gsk' and i.item = r.value) then
        continue;
      end if;
      g := g || jsonb_build_object(r.key, coalesce(r.value, ''));
      n := n + 1;
    end loop;
  end if;
  update public.perfis set equipado = jsonb_build_object('wing', w, 'hat', h, 'sword', s, 'perks', to_jsonb(pk[1:2]), 'gsk', g), atualizado_em = now() where id = u;
  return public.mw_estado();
end $$;
revoke all on function public.mw_equipar(jsonb) from public, anon;
grant execute on function public.mw_equipar(jsonb) to authenticated;
