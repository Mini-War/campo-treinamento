#!/bin/sh
# Testa o 0008_boas_vindas.sql num Postgres local: aplica 0001-0007, depois o 0008 DUAS vezes (tem que poder rodar de novo)
# e confere o presente (1 vez só, só itens da lista, 1 de cada raridade, nada de Ápice) e o prêmio do tutorial.
cd "$(dirname "$0")/../.." || exit 1
M="$(ls supabase/migrations/*.sql | grep -v 0008 | sed 's/^/-f /' | tr '\n' ' ')"
su postgres -c "dropdb --if-exists mwbv; createdb mwbv" &&
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwbv -f supabase/testes/stub_supabase.sql $M" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwbv" <<'SQL'
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000b1'), ('00000000-0000-0000-0000-0000000000b2'), ('00000000-0000-0000-0000-0000000000b3'), ('00000000-0000-0000-0000-0000000000b4');
insert into public.inventario (usuario, tipo, item, nivel) values ('00000000-0000-0000-0000-0000000000b3', 'wing', 'anjo', 0);
SQL
for i in 1 2; do su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwbv -f supabase/migrations/0008_boas_vindas.sql" 2>&1 | grep -v NOTICE; done
su postgres -c "psql -q -d mwbv -f supabase/testes/teste_boas_vindas.sql" 2>&1 | grep -v "^ set_config\|^-----\|^ 0000\|^(1 row)\|^$\|CONTEXT\|^LINE\|^ *^\|PL/pgSQL"
