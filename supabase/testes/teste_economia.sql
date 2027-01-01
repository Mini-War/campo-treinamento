-- Teste da economia (0007). Rode com: sh supabase/testes/rodar_economia.sh
\set ON_ERROR_STOP 0
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
\echo '--- E1. itens que o jogador JÁ tinha antes do 0007 continuam dele (habilidade velo Lendário, finalização portal, asa fogo)'
select tipo, item, nivel from inventario order by tipo, item;
\echo '--- E2. habilidade Comum custa 600 de ouro (tinha 5000, fica 4400)'
select (mw_comprar('perks', 'vida', 0) -> 'perfil') ->> 'ouro' ouro;
\echo '--- E3. Raro custa 2000 de ouro e nenhum diamante (ouro 2400, diamante igual: 50)'
select (mw_comprar('perks', 'vida', 1) -> 'perfil') ->> 'ouro' ouro, (mw_estado() -> 'perfil') ->> 'diamante' dia;
\echo '--- E4. Épico custa 4000: sem ouro suficiente (2400) => ERRO moedas insuficientes'
select mw_comprar('perks', 'vida', 2);
\echo '--- E5. preço errado não existe: o servidor usa a tabela (Épico = 4000 ouro, 0 diamante)'
select ouro, diamante from catalogo where tipo = 'perks' and item = 'vida' and nivel = 2;
\echo '--- E6. personagem de nível com diamantes: alien2 custa 150 (tem 50) => ERRO; sold2 não é grátis para comprar sem pagar'
select mw_comprar('chars', 'alien2');
\echo '--- E7. bônus das 3 missões: +15 diamantes e +250 de ouro'
select (mw_missao(current_date, 0, 150, 80) -> 'perfil') ->> 'ouro' o1;
select mw_missao(current_date, 1, 150, 80) is not null ok1, mw_missao(current_date, 2, 150, 80) is not null ok2;
select (mw_estado() -> 'perfil') ->> 'ouro' antes, (mw_estado() -> 'perfil') ->> 'diamante' dia_antes;
select (mw_missao(current_date, 9) -> 'perfil') ->> 'ouro' depois, (mw_estado() -> 'perfil') ->> 'diamante' dia_depois;
\echo '--- E8. ranqueada: nível 1 => false'
select mw_ranqueada_liberada() liberada;
reset role;
update perfis set nivel = 9 where id = '00000000-0000-0000-0000-0000000000e1';
set role authenticated;
\echo '--- E9. nível 9 => false'
select mw_ranqueada_liberada() liberada;
reset role;
update perfis set nivel = 10 where id = '00000000-0000-0000-0000-0000000000e1';
set role authenticated;
\echo '--- E10. nível 10 => true'
select mw_ranqueada_liberada() liberada;
\echo '--- E11. conta de teste: liberar tudo inclui personagens de nível, finalizações, anúncios e habilidades no Lendário'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', false);
select mw_estado() is not null;
reset role;
update perfis set testador = true where id = '00000000-0000-0000-0000-0000000000e2';
set role authenticated;
select mw_ranqueada_liberada() testador_ranqueada_nivel1;
select jsonb_array_length(mw_teste('liberar', 0) -> 'inventario') itens;
select count(*) filter (where tipo = 'chars' and item in ('sold2','sold5','alien5')) chars_nivel, count(*) filter (where tipo = 'fin') fins,
       count(*) filter (where tipo = 'anun') anuns, min(nivel) filter (where tipo = 'perks') perk_min from inventario;
\echo '--- E12. importar do aparelho com as 7 habilidades no Lendário + finalização: não perde nenhuma (teto novo)'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e3', false);
select jsonb_array_length(mw_importar('{"lvl":20,"gold":1000,"dia":50,"itens":[{"tipo":"perks","item":"velo","nivel":3},{"tipo":"perks","item":"vida","nivel":3},{"tipo":"perks","item":"recarga","nivel":3},{"tipo":"perks","item":"pulo","nivel":3},{"tipo":"perks","item":"regen","nivel":3},{"tipo":"perks","item":"mira","nivel":3},{"tipo":"perks","item":"gran","nivel":3},{"tipo":"fin","item":"portal","nivel":0}]}') -> 'inventario') itens;
select count(*) filter (where tipo = 'perks' and nivel = 3) perks_lendario from inventario;
\echo '--- E13. conta normal não libera nada pelo painel de teste (ERRO)'
select mw_teste('liberar', 0);
