-- Teste da ranqueada (0009). Rode com: sh supabase/testes/rodar_ranqueada.sh
\set ON_ERROR_STOP 0
\pset footer off
\echo '--- R1. rodou 2 vezes: 1 temporada só (Temporada 0), honra 100'
select count(*) temporadas, min(nome) nome, max(fim - inicio) dias from temporadas;
select honra from perfis where id = '00000000-0000-0000-0000-0000000000a1';
\echo '--- R2. servidor (service_role) grava uma partida de Duelo: a1 venceu a2'
set role service_role;
select mw_relatar_partida(
  '{"id":"11111111-2222-3333-4444-555555555555","fila":"duelo","modo":"x1","mapa":"praia","servidor":"teste","vencedor":"a","duracaoS":200,"placar":{"a":5,"b":2},
    "jogadores":[{"id":"00000000-0000-0000-0000-0000000000a1","time":0,"stats":{"abates":5,"mortes":2,"dano":600},"mmrAntes":{"r":1400,"rd":300}},
                 {"id":"00000000-0000-0000-0000-0000000000a2","time":1,"stats":{"abates":2,"mortes":5,"dano":300},"mmrAntes":{"r":1400,"rd":300}}]}',
  '{"jogadores":[{"id":"00000000-0000-0000-0000-0000000000a1","resultado":"v","delta":0,"bonus":0,"prAntes":0,"prDepois":0,"mmr":{"r":1560,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":1,"derrotas":0,"empates":0}},
                 {"id":"00000000-0000-0000-0000-0000000000a2","resultado":"d","delta":0,"bonus":0,"prAntes":0,"prDepois":0,"mmr":{"r":1240,"rd":250,"sigma":0.06,"partidas":1},"ranque":{"pr":0,"prMax":0,"posRest":4,"escudos":0,"imunidade":0,"partidas":1,"vitorias":0,"derrotas":1,"empates":0},"punicao":{"minutos":10,"honra":-10}}]}') r;
\echo '--- R3. o mesmo relatório de novo => repetida (não conta duas vezes)'
select mw_relatar_partida('{"id":"11111111-2222-3333-4444-555555555555","fila":"duelo","vencedor":"a","jogadores":[]}', '{"jogadores":[]}') r;
reset role;
select count(*) partidas from ranqueadas; select right(usuario::text,2) u, fila, round(r) r, partidas from mmr order by usuario;
select right(usuario::text,2) u, fila, posicionamento_restante pos, vitorias, derrotas from ranque order by usuario;
\echo '--- R4. a2 abandonou: honra 90 e punido; a1 ganhou +1 (máximo 100)'
select right(id::text,2) u, honra from perfis where id in ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-0000000000a2') order by id;
set role service_role;
select (e -> '00000000-0000-0000-0000-0000000000a2' ->> 'punido_ate') is not null punido, e -> '00000000-0000-0000-0000-0000000000a2' ->> 'abandonos7d' ab,
       e -> '00000000-0000-0000-0000-0000000000a1' -> 'mmr' -> 'duelo' ->> 'partidas' mmr_partidas, e -> '00000000-0000-0000-0000-0000000000a3' ->> 'convidado' convidado
  from mw_estado_ranqueada(array['00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-0000000000a3']::uuid[]) e;
\echo '--- R5. recusa: punição de 2 min e honra −2'
select mw_punir_recusa('00000000-0000-0000-0000-0000000000a1', 2, -2);
reset role;
select honra from perfis where id = '00000000-0000-0000-0000-0000000000a1';
reset role;
\echo '--- R6. jogador a1 pelo navegador: lê o SEU ranque; NÃO lê mmr (escondida); NÃO lê o ranque do a2'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select count(*) meus_ranques from ranque;
select mw_meu_ranque() -> 'filas' -> 'duelo' ->> 'posRest' pos, mw_meu_ranque() ->> 'honra' honra;
\echo '--- R7. ler mmr => ERRO permission denied'
select * from mmr;
\echo '--- R8. gravar ranque/mmr/ranqueadas/punicoes pelo navegador => ERRO permission denied (4 vezes)'
update ranque set pr = 9999;
insert into mmr (usuario, fila) values ('00000000-0000-0000-0000-0000000000a1', 'bomba');
insert into ranqueadas (modo, mapa, servidor) values ('x', 'y', 'z');
delete from punicoes_ranqueada;
\echo '--- R9. chamar as funções do servidor pelo navegador => ERRO permission denied (3 vezes)'
select mw_relatar_partida('{}', '{}');
select mw_estado_ranqueada(array[]::uuid[]);
select mw_punir_recusa('00000000-0000-0000-0000-0000000000a1', 1, 50);
\echo '--- R10. placar público: posicionamento ainda não acabou => ninguém aparece'
select count(*) no_placar from mw_ranking_ranqueada(mw_temporada_atual(), 'duelo', 10);
reset role;
\echo '--- R11. anon não lê ranque'
set role anon;
select count(*) from ranque;
reset role;
