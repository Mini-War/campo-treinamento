#!/bin/sh
# Testa o 0007_economia.sql num Postgres local: aplica 0001-0006, cria um jogador com itens comprados ANTES,
# aplica o 0007 duas vezes (tem que poder rodar de novo) e confere preços, itens mantidos, missões, ranqueada e conta de teste.
cd "$(dirname "$0")/../.." || exit 1
M="$(ls supabase/migrations/*.sql | grep -v 0007 | sed 's/^/-f /' | tr '\n' ' ')"
su postgres -c "dropdb --if-exists mwecon; createdb mwecon" &&
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwecon -f supabase/testes/stub_supabase.sql $M" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwecon" <<'SQL'
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000e1'), ('00000000-0000-0000-0000-0000000000e2'), ('00000000-0000-0000-0000-0000000000e3');
update public.perfis set ouro = 5000, diamante = 50 where id = '00000000-0000-0000-0000-0000000000e1';
insert into public.inventario (usuario, tipo, item, nivel) values
 ('00000000-0000-0000-0000-0000000000e1', 'perks', 'velo', 3), ('00000000-0000-0000-0000-0000000000e1', 'fin', 'portal', 0), ('00000000-0000-0000-0000-0000000000e1', 'wing', 'fogo', 0);
SQL
for i in 1 2; do su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwecon -f supabase/migrations/0007_economia.sql" 2>&1 | grep -v NOTICE; done
su postgres -c "psql -q -d mwecon -f supabase/testes/teste_economia.sql" 2>&1 | grep -v "^ set_config\|^-----\|^ 0000\|^(1 row)\|^$\|CONTEXT\|^LINE\|^ *^"
