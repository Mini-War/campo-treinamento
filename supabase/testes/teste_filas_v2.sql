-- Teste das filas v2 (0011). Rode com: sh supabase/testes/rodar_filas_v2.sh
\set ON_ERROR_STOP 0
\pset footer off
\echo '--- F1. o Duelo antigo virou Duelo 1ª pessoa (mesma nota e mesmo PR); não sobrou fila "duelo"'
select right(usuario::text,2) u, fila, round(r) r, partidas from mmr where fila in ('duelo','duelo1') order by usuario;
select right(usuario::text,2) u, fila, pr, vitorias from ranque order by usuario;
\echo '--- F2. a Equipe antiga continua só como histórico na nota (não apaga nada)'
select fila, count(*) from mmr where fila = 'equipe' group by fila;
\echo '--- F3. grava Duelo 3ª pessoa e Batalha'
set role service_role;
select mw_relatar_partida('{"id":"31111111-2222-3333-4444-555555555555","fila":"duelo3","modo":"x1","vencedor":"b","duracaoS":150,"jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","time":0},{"id":"00000000-0000-0000-0000-0000000000b2","time":1}]}',
  '{"jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","resultado":"d","mmr":{"r":1300,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":0,"derrotas":1,"empates":0}},
                 {"id":"00000000-0000-0000-0000-0000000000b2","resultado":"v","mmr":{"r":1500,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":1,"derrotas":0,"empates":0}}]}') ->> 'ok' duelo3;
select mw_relatar_partida('{"id":"41111111-2222-3333-4444-555555555555","fila":"batalha","modo":"time","vencedor":"a","rodadas":5,"jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","time":0},{"id":"00000000-0000-0000-0000-0000000000b2","time":1}]}',
  '{"jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","resultado":"v","mmr":{"r":1500,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":1,"derrotas":0,"empates":0}},
                 {"id":"00000000-0000-0000-0000-0000000000b2","resultado":"d","mmr":{"r":1300,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":0,"derrotas":1,"empates":0}}]}') ->> 'ok' batalha;
\echo '--- F4. filas antigas (duelo, equipe) => ERRO fila invalida (2 vezes)'
select mw_relatar_partida('{"id":"51111111-2222-3333-4444-555555555555","fila":"duelo","jogadores":[]}', '{"jogadores":[]}');
select mw_relatar_partida('{"id":"61111111-2222-3333-4444-555555555555","fila":"equipe","jogadores":[]}', '{"jogadores":[]}');
reset role;
\echo '--- F5. jogador b1 pelo navegador: mw_meu_ranque mostra só as filas novas (duelo1, duelo3, batalha)'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select string_agg(k, ',' order by k) filas from jsonb_object_keys(mw_meu_ranque() -> 'filas') k;
\echo '--- F6. o navegador continua sem gravar => ERRO permission denied'
select mw_relatar_partida('{}', '{}');
update ranque set pr = 9999;
reset role;
