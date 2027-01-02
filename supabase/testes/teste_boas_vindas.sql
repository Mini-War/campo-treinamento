-- Teste do 0008 (boas-vindas e tutorial). Rode com: sh supabase/testes/rodar_boas_vindas.sh
\set ON_ERROR_STOP 0
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
\echo '--- B1. lista do presente: 41 itens, nenhum Ápice (esperado: 41 | 0)'
select count(*) total, count(*) filter (where raridade = 'apice') apice from boas_vindas_itens;
\echo '--- B2. presente certo (1 de cada raridade): ganha os 4 itens e boas_vindas_em fica preenchido'
select (mw_boas_vindas('[{"tipo":"gsk","item":"selva"},{"tipo":"wing","item":"anjo"},{"tipo":"fin","item":"arvore"},{"tipo":"gsk","item":"galaxia"}]', '{"jogo":"sniper"}') -> 'perfil') ->> 'boas_vindas_em' is not null recebeu;
select tipo, item from inventario order by tipo, item;
\echo '--- B3. pedir de novo (mesmos itens ou outros) => ERRO presente de boas-vindas já recebido'
select mw_boas_vindas('[{"tipo":"gsk","item":"neve"}]');
\echo '--- B4. ouro e diamante não mudaram com o presente (300 | 20)'
select (mw_estado() -> 'perfil') ->> 'ouro' ouro, (mw_estado() -> 'perfil') ->> 'diamante' dia;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);
\echo '--- B5. item Ápice (prisma) => ERRO item fora do presente'
select mw_boas_vindas('[{"tipo":"gsk","item":"prisma"}]');
\echo '--- B6. duas Lendárias => ERRO só um item de cada raridade'
select mw_boas_vindas('[{"tipo":"gsk","item":"magma"},{"tipo":"gsk","item":"galaxia"}]');
\echo '--- B7. 5 itens => ERRO presente inválido'
select mw_boas_vindas('[{"tipo":"gsk","item":"selva"},{"tipo":"gsk","item":"oceano"},{"tipo":"gsk","item":"cromado"},{"tipo":"gsk","item":"magma"},{"tipo":"hat","item":"bone"}]');
\echo '--- B8. personagem pago (não é cosmético do presente) => ERRO item fora do presente'
select mw_boas_vindas('[{"tipo":"chars","item":"robo"}]');
\echo '--- B9. depois das recusas, a conta b2 continua sem itens e pode receber o presente certo (0 itens, depois true)'
select count(*) itens from inventario;
select (mw_boas_vindas('[{"tipo":"hat","item":"bone"},{"tipo":"sword","item":"vermelha"}]') -> 'perfil') ->> 'boas_vindas_em' is not null recebeu;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b3', false);
\echo '--- B10. conta que já tinha a asa anjo: recebe o presente sem erro e a asa continua 1 só (anjo, selva)'
select mw_boas_vindas('[{"tipo":"wing","item":"anjo"},{"tipo":"gsk","item":"selva"}]') is not null ok;
select tipo, item from inventario order by tipo, item;
\echo '--- T1. prêmio do tutorial: +500 ouro e +300 XP. 300 XP sobe para o nível 2 (+100 ouro): ouro 900, xp 60, nível 2'
select (mw_tutorial() -> 'perfil') ->> 'ouro' ouro, (mw_estado() -> 'perfil') ->> 'xp' xp, (mw_estado() -> 'perfil') ->> 'nivel' nivel;
\echo '--- T2. de novo: não paga outra vez (continua 900)'
select (mw_tutorial() -> 'perfil') ->> 'ouro' ouro;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b4', false);
\echo '--- T3. so_marcar (veio do aparelho na importação): anota sem pagar (ouro 300, tutorial_em preenchido), e depois não paga mais'
select (mw_tutorial(true) -> 'perfil') ->> 'ouro' ouro, (mw_estado() -> 'perfil') ->> 'tutorial_em' is not null marcado;
select (mw_tutorial() -> 'perfil') ->> 'ouro' ouro;
\echo '--- T4. importar depois do presente ainda funciona (movimento boasvindas não trava a importação): ouro 1234'
select (mw_importar('{"lvl":3,"xp":10,"gold":1234,"dia":20,"itens":[{"tipo":"hat","item":"coroa","nivel":0}]}') -> 'perfil') ->> 'ouro' ouro;
reset role;
\echo '--- X1. quem não entrou (anon) não pode chamar => ERRO permission denied'
set role anon;
select mw_boas_vindas('[]');
reset role;
\echo '--- X2. extrato: 1 boasvindas por conta'
select usuario, count(*) from movimentos where tipo = 'boasvindas' group by usuario order by usuario;
