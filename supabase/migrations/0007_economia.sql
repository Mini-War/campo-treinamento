-- =====================================================================
-- Mini War — parte 7: economia (personagens só visuais, habilidades só com ouro, ranqueada no nível 10)
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo quantas vezes quiser (não apaga nada). Precisa dos arquivos 0001 a 0006 antes.
--
-- O que faz:
--  1. Preços novos na tabela catalogo (o servidor só aceita compra por estes preços):
--     * Habilidades (perks): só OURO. Comum 600, Raro 2000, Épico 4000, Lendário 7000 (antes: 600, 1800, ◆30, ◆80).
--     * Personagens de nível (sold2..5 / alien2..5): continuam grátis ao chegar no nível (15, 30, 60, 100),
--       mas agora também dá para liberar antes com diamantes: ◆150, ◆300, ◆500, ◆800.
--     * Todo o resto (skins, asas, cabeças, espadas, finalizações, anúncios) com os mesmos preços de antes.
--  2. Bônus das 3 missões do dia: ◆15 + ●250 de ouro (antes só ◆15).
--  3. Trazer o progresso do aparelho (mw_importar): o teto de valor dos itens sobe para 120 mil de ouro e 2000 diamantes,
--     porque as habilidades ficaram mais caras. Assim quem já tinha habilidades compradas não perde nenhuma.
--  4. mw_ranqueada_liberada(): diz se a conta já pode jogar a ranqueada (nível 10 ou conta de teste).
--  O que já é seu continua seu: nenhuma linha do inventário é apagada nem mudada.
--  Conta de teste: "Liberar tudo da loja" (mw_teste) continua liberando tudo do catalogo, agora também os personagens de nível.
--  (Gerado a partir do js/game.js pela mesma conta do tools/gerar_catalogo.js.)
-- =====================================================================

-- 1. preços
insert into public.catalogo (tipo,item,nivel,ouro,diamante) values
  ('chars','operario',0,1200,0),
  ('chars','mercenario',0,1500,0),
  ('chars','hazmat',0,1500,0),
  ('chars','leo',0,1800,0),
  ('chars','agente',0,2000,0),
  ('chars','cavaleiro',0,2000,0),
  ('chars','robozinho',0,0,40),
  ('chars','ana',0,0,60),
  ('chars','robo',0,0,80),
  ('chars','sold2',0,0,150),
  ('chars','sold3',0,0,300),
  ('chars','sold4',0,0,500),
  ('chars','sold5',0,0,800),
  ('chars','alien2',0,0,150),
  ('chars','alien3',0,0,300),
  ('chars','alien4',0,0,500),
  ('chars','alien5',0,0,800),
  ('wing','anjo',0,2500,0),
  ('wing','morcego',0,2500,0),
  ('wing','jato',0,0,50),
  ('wing','neon',0,0,80),
  ('wing','fogo',0,0,120),
  ('hat','bone',0,600,0),
  ('hat','antena',0,800,0),
  ('hat','cartola',0,900,0),
  ('hat','orelhas',0,900,0),
  ('hat','moicano',0,1200,0),
  ('hat','chifres',0,1500,0),
  ('hat','aureola',0,0,30),
  ('hat','coroa',0,0,60),
  ('sword','vermelha',0,800,0),
  ('sword','verde',0,800,0),
  ('sword','branca',0,1000,0),
  ('sword','roxa',0,1200,0),
  ('sword','dourada',0,0,25),
  ('sword','arco',0,0,60),
  ('perks','velo',0,600,0),
  ('perks','velo',1,2000,0),
  ('perks','velo',2,4000,0),
  ('perks','velo',3,7000,0),
  ('perks','vida',0,600,0),
  ('perks','vida',1,2000,0),
  ('perks','vida',2,4000,0),
  ('perks','vida',3,7000,0),
  ('perks','recarga',0,600,0),
  ('perks','recarga',1,2000,0),
  ('perks','recarga',2,4000,0),
  ('perks','recarga',3,7000,0),
  ('perks','pulo',0,600,0),
  ('perks','pulo',1,2000,0),
  ('perks','pulo',2,4000,0),
  ('perks','pulo',3,7000,0),
  ('perks','regen',0,600,0),
  ('perks','regen',1,2000,0),
  ('perks','regen',2,4000,0),
  ('perks','regen',3,7000,0),
  ('perks','mira',0,600,0),
  ('perks','mira',1,2000,0),
  ('perks','mira',2,4000,0),
  ('perks','mira',3,7000,0),
  ('perks','gran',0,600,0),
  ('perks','gran',1,2000,0),
  ('perks','gran',2,4000,0),
  ('perks','gran',3,7000,0),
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
  ('fin','arvore',0,0,60),
  ('fin','robo',0,0,120),
  ('fin','portal',0,0,200),
  ('anun','raro',0,2500,0),
  ('anun','epico',0,0,40),
  ('anun','lendario',0,0,90),
  ('anun','apice',0,0,160)
on conflict (tipo,item,nivel) do update set ouro=excluded.ouro, diamante=excluded.diamante, ativo=true;

-- 2. missões: igual ao 0001, só o bônus das 3 missões ganhou ●250
create or replace function public.mw_missao(dia date, vaga int, xp int default 0, ouro int default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.mw_eu(); k int;
begin
  if dia < current_date - 1 or dia > current_date + 1 then raise exception 'dia inválido'; end if;
  if vaga = 9 then
    if (select count(*) from public.missoes_resgatadas m where m.usuario = u and m.dia = mw_missao.dia and m.vaga between 0 and 2) < 3 then raise exception 'faltam missões'; end if;
    insert into public.missoes_resgatadas values (u, dia, 9) on conflict do nothing;
    if not found then return public.mw_estado(); end if;
    update public.perfis set diamante = diamante + 15, ouro = perfis.ouro + 250 where id = u;
    insert into public.movimentos (usuario, tipo, ouro, diamante, detalhe) values (u, 'bonus', 250, 15, jsonb_build_object('dia', dia));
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

-- 3. importar: igual ao 0001, só o teto de valor dos itens subiu (120 mil de ouro, 2000 diamantes)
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
        exit when gasto_o + c.ouro > 120000 or gasto_d + c.diamante > 2000;
        gasto_o := gasto_o + c.ouro; gasto_d := gasto_d + c.diamante;
        insert into public.inventario (usuario, tipo, item, nivel) values (u, 'perks', c.item, c.nivel)
          on conflict (usuario, tipo, item) do update set nivel = greatest(inventario.nivel, excluded.nivel);
      end loop;
    else
      select * into c from public.catalogo k where k.tipo = it ->> 'tipo' and k.item = it ->> 'item' and k.nivel = 0 and k.ativo;
      continue when not found or gasto_o + c.ouro > 120000 or gasto_d + c.diamante > 2000;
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

-- 4. ranqueada: libera no nível 10 (conta de teste sempre pode)
create or replace function public.mw_ranqueada_liberada() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.nivel >= 10 or p.testador from public.perfis p where p.id = auth.uid()), false)
$$;

revoke all on function public.mw_missao(date, int, int, int), public.mw_importar(jsonb), public.mw_ranqueada_liberada() from public, anon;
grant execute on function public.mw_missao(date, int, int, int), public.mw_importar(jsonb), public.mw_ranqueada_liberada() to authenticated;
