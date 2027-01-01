-- Teste das regras: roda como jogador "A" e jogador "B" e confere que ninguém trapaceia.
\set ON_ERROR_STOP 0
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
\echo '--- 1. estado inicial de A (nível 1, 300 ouro, 20 diamante)'
select mw_estado() -> 'perfil' ->> 'nivel' nivel, mw_estado() -> 'perfil' ->> 'ouro' ouro, mw_estado() -> 'perfil' ->> 'diamante' dia;
\echo '--- 2. A tenta mudar o próprio ouro direto (tem que dar ERRO de permissão)'
update perfis set ouro = 999999;
\echo '--- 3. A tenta se dar um item direto (ERRO)'
insert into inventario values ('00000000-0000-0000-0000-00000000000a', 'wing', 'fogo', 0);
\echo '--- 4. partida: vitória com 10 abates => 50+150+100 = 300 XP, 40+50+60 = 150 ouro'
select mw_partida('{"id":"p1","vitoria":true,"abates":10}') -> 'perfil' ->> 'ouro' ouro;
\echo '--- 5. mesma partida mandada de novo não conta 2 vezes (ouro continua 450+100 do nível)'
select (mw_partida('{"id":"p1","vitoria":true,"abates":10}') -> 'perfil') ->> 'ouro' ouro, (mw_estado()->'perfil')->>'nivel' nivel;
\echo '--- 6. partida com 9999 abates conta só 60'
select mw_partida('{"id":"p2","abates":9999}') -> 'perfil' ->> 'abates' abates;
\echo '--- 7. comprar boné (600): deve dar certo'
select jsonb_array_length(mw_comprar('hat', 'bone') -> 'inventario') itens;
\echo '--- 8. comprar de novo: ERRO já é seu'
select mw_comprar('hat', 'bone');
\echo '--- 9. comprar item que não existe: ERRO'
select mw_comprar('hat', 'coroa_falsa');
\echo '--- 10. comprar coroa (60 diamantes) sem ter: ERRO moedas insuficientes'
select mw_comprar('hat', 'coroa');
\echo '--- 11. perk nível Épico sem ter o Raro: ERRO'
select mw_comprar('perks', 'velo', 2);
\echo '--- 12. missão com recompensa inventada: ERRO'
select mw_missao(current_date, 0, 400, 9999);
\echo '--- 13. missão certa paga 1 vez só'
select (mw_missao(current_date, 0, 150, 80) -> 'perfil') ->> 'ouro' o1, (mw_missao(current_date, 0, 150, 80) -> 'perfil') ->> 'ouro' o2;
\echo '--- 14. bônus sem as 3 missões: ERRO'
select mw_missao(current_date, 9);
\echo '--- 15. equipar asa que não tem: fica vazio; boné que tem: fica'
select mw_equipar('{"wing":"fogo","hat":"bone","perks":["velo","x"]}') -> 'perfil' -> 'equipado' eq;
\echo '--- 16. config (teclas) o próprio jogador grava'
update config set dados = '{"keys":{"jump":"Space"}}' where usuario = auth.uid();
select dados from config;
\echo '--- 17. importar depois de já ter jogado pela nuvem: ignora (ouro não vira 30000)'
select (mw_importar('{"lvl":99,"gold":999999}') -> 'perfil') ->> 'ouro' ouro;
\echo '--- 18. B não vê nada de A'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select count(*) perfis_que_B_ve from perfis; select count(*) config_que_B_ve from config where usuario <> auth.uid();
update config set dados = '{}' where usuario = '00000000-0000-0000-0000-00000000000a';
\echo '--- 19. B importa progresso gigante: fica no teto (nível 60, 30000 ouro, 600 dia) e itens só da loja'
select (r -> 'perfil') ->> 'nivel' nivel, (r -> 'perfil') ->> 'ouro' ouro, (r -> 'perfil') ->> 'diamante' dia, r -> 'inventario' itens
  from (select mw_importar('{"lvl":999,"gold":999999,"dia":99999,"itens":[{"tipo":"hat","item":"coroa"},{"tipo":"perks","item":"vida","nivel":3},{"tipo":"hat","item":"inventado"}]}') r) x;
\echo '--- 20. importar de novo: não muda'
select (mw_importar('{"lvl":1,"gold":1}') -> 'perfil') ->> 'ouro' ouro;
\echo '--- 21. nome: válido e inválido'
select (mw_nome('Soldado 01') -> 'perfil') ->> 'nome' nome; select mw_nome('<script>');
\echo '--- 22. limite por hora: 30 partidas, as passadas de 25 não pagam'
select (mw_partida(jsonb_build_object('id', 'h' || g)) -> 'perfil') ->> 'partidas' from generate_series(1, 30) g offset 29;
select count(*) filter (where ouro = 0) partidas_sem_pagar from movimentos where tipo = 'partida';
\echo '--- 23. sem entrar (anon): ERRO'
reset role; set role anon; select mw_estado();
\echo '--- 24. apagar conta de B (como B) apaga tudo'
reset role; set role authenticated; select mw_apagar_conta();
reset role; select count(*) perfis_restantes from perfis; select count(*) movimentos_de_b from movimentos where usuario = '00000000-0000-0000-0000-00000000000b';
\echo '--- 25. amigos: C pede para D pelo código, D aceita, os dois se veem; E não vê'
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000e');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
reset role;
select set_config('mw.cod_d', (select codigo from perfis where id = '00000000-0000-0000-0000-00000000000d'), false);
select set_config('mw.cod_c', (select codigo from perfis where id = '00000000-0000-0000-0000-00000000000c'), false);
set role authenticated;
select mw_amigo_pedir(current_setting('mw.cod_d'));
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', false);
select situacao from mw_amigos();
select mw_amigo_responder(current_setting('mw.cod_c'), true);
select situacao from mw_amigos();
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', false);
select count(*) amizades_que_E_ve from amizades;
\echo '--- 26. ninguém escreve ranqueada pelo navegador (ERRO)'
insert into ranqueadas (modo, mapa, servidor) values ('bomba', 'nacar', 'eu');
\echo '--- 27. ranking aberto mostra só nome/nível'
reset role; set role anon; select posicao, nome, nivel from mw_ranking(3);
\echo '--- 28. conta normal não usa o painel de teste (ERRO) nem consegue se marcar testadora (ERRO)'
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
select mw_teste('ouro', 1000);
update perfis set testador = true where id = auth.uid();
\echo '--- 29. dono marca C como testadora pelo painel; C muda nível, ganha ouro, libera tudo, zera'
reset role; update perfis set testador = true where id = '00000000-0000-0000-0000-00000000000c';
set role authenticated;
select (mw_teste('nivel', 42) -> 'perfil') ->> 'nivel' nivel, (mw_teste('ouro', 5000) -> 'perfil') ->> 'ouro' ouro;
select jsonb_array_length(mw_teste('liberar') -> 'inventario') itens_liberados;
select (r -> 'perfil') ->> 'nivel' nivel, (r -> 'perfil') ->> 'ouro' ouro, jsonb_array_length(r -> 'inventario') itens from (select mw_teste('zerar') r) x;
