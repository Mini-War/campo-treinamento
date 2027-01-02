-- antes do 0011: dois jogadores com uma partida do Duelo antigo (fila 'duelo') e uma nota da Equipe antiga
\pset footer off
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000b1'), ('00000000-0000-0000-0000-0000000000b2');
update public.perfis set nivel = 12 where id in ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000b2');
set role service_role;
select mw_relatar_partida(
  '{"id":"21111111-2222-3333-4444-555555555555","fila":"duelo","modo":"x1","mapa":"nacar1","servidor":"teste","vencedor":"a","duracaoS":200,
    "jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","time":0,"stats":{"abates":5}},{"id":"00000000-0000-0000-0000-0000000000b2","time":1,"stats":{"abates":1}}]}',
  '{"jogadores":[{"id":"00000000-0000-0000-0000-0000000000b1","resultado":"v","delta":20,"prAntes":500,"prDepois":520,"mmr":{"r":1560,"rd":90,"sigma":0.06,"partidas":21},"ranque":{"pr":520,"prMax":520,"posRest":0,"escudos":0,"imunidade":0,"partidas":21,"vitorias":12,"derrotas":9,"empates":0}},
                 {"id":"00000000-0000-0000-0000-0000000000b2","resultado":"d","delta":-19,"prAntes":500,"prDepois":481,"mmr":{"r":1440,"rd":90,"sigma":0.06,"partidas":21},"ranque":{"pr":481,"prMax":500,"posRest":0,"escudos":0,"imunidade":0,"partidas":21,"vitorias":9,"derrotas":12,"empates":0}}]}') antes;
reset role;
insert into public.mmr (usuario, fila, r, rd) values ('00000000-0000-0000-0000-0000000000b1', 'equipe', 1500, 100);
