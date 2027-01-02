-- =====================================================================
-- Mini War — parte 10: loja v2 (itens da partida na loja, skins por arma, coleção Dragão)
-- Cole no painel do Supabase: SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada. Precisa dos arquivos 0001 a 0009 antes.
--
-- O que faz:
--  1. Itens da partida (Arma de cura, Barreira, Reviver...) entram na tabela de preços (catalogo, tipo "item"),
--     com os preços do jogo: Comum 600, Raro 2000, Épico 4000, Lendário 7000 (só ouro).
--     Os 8 itens grátis (cura, caixavel, sapatos, flashparede, fios, barreira, drone, portal) não entram: não precisam de compra.
--     Assim mw_comprar aceita a compra (tipo "item") e "Liberar tudo da loja" (conta de teste) também libera os itens.
--  2. Skin nova "Dragão" da Sniper (gsk dragao_sn) e a finalização "Sopro do Dragão" (fin dragao).
--  3. Pacotes (coleções): Dragão — parte 1, Tecnologia e Selva (novos); Vulcão sem o Robô (o Robô agora é da Tecnologia).
--  4. As skins novas que podem sair no presente de boas-vindas (mesma lista do jogo: MWTut.pool()).
--  Nada do inventário é apagado: quem comprou skins/finalizações/habilidades continua com elas.
--  (As linhas de preço são as mesmas do 0002 gerado por tools/gerar_catalogo.js.)
-- =====================================================================

-- 1 e 2. preços
insert into public.catalogo (tipo,item,nivel,ouro,diamante) values
  ('item','estacao',0,4000,0),
  ('item','reviver',0,7000,0),
  ('item','fumacas',0,2000,0),
  ('item','bombardeio',0,4000,0),
  ('item','supersalto',0,2000,0),
  ('item','retorno',0,4000,0),
  ('item','teleporte',0,7000,0),
  ('item','raiox',0,2000,0),
  ('item','sentinela',0,7000,0),
  ('item','torreta',0,2000,0),
  ('item','telefixo',0,4000,0),
  ('item','escudo',0,4000,0),
  ('item','ancora',0,4000,0),
  ('item','pulseira',0,7000,0),
  ('gsk','dragao_sn',0,0,90),
  ('fin','dragao',0,0,120)
on conflict (tipo,item,nivel) do update set ouro=excluded.ouro, diamante=excluded.diamante, ativo=true;

-- 3. pacotes das coleções (mesmas de COLECOES no js/game.js; desconto 20%)
insert into public.pacotes (id, desconto, itens) values
  ('dragao', 20, '[["gsk","dragao"],["gsk","dragao_sn"],["fin","dragao"]]'),
  ('vulcao', 20, '[["gsk","magma"],["gsk","poente"],["sword","vermelha"],["anun","lendario"]]'),
  ('cosmos', 20, '[["gsk","galaxia"],["sword","roxa"],["fin","portal"],["anun","apice"]]'),
  ('tecno', 20, '[["gsk","circuito"],["gsk","glitch"],["gsk","cromado"],["gsk","carbono"],["fin","robo"]]'),
  ('selva', 20, '[["gsk","selva"],["gsk","tigre"],["fin","arvore"]]')
on conflict (id) do update set desconto = excluded.desconto, itens = excluded.itens, ativo = true;

-- 4. presente de boas-vindas: a skin nova (Lendária) pode sair também
insert into public.boas_vindas_itens (tipo, item, raridade) values
  ('gsk','dragao_sn','lendaria'),
  ('fin','dragao','lendaria')
on conflict (tipo, item) do update set raridade = excluded.raridade;
