#!/bin/sh
# Testa o 0009_ranqueada_filas.sql num Postgres local: aplica 0001-0008, cria jogadores, aplica o 0009 DUAS vezes
# (tem que poder rodar de novo) e confere RLS (o navegador só lê o que é dele, nunca grava), relatório repetido, punições.
cd "$(dirname "$0")/../.." || exit 1
M="$(ls supabase/migrations/*.sql | grep -v "0009\|0011" | sed 's/^/-f /' | tr '\n' ' ')"
su postgres -c "dropdb --if-exists mwrank; createdb mwrank" &&
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwrank -f supabase/testes/stub_supabase.sql $M" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwrank" <<'SQL'
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000a2');
insert into auth.users (id, is_anonymous) values ('00000000-0000-0000-0000-0000000000a3', true);
update public.perfis set nivel = 12 where id in ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a2');
SQL
for i in 1 2; do su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwrank -f supabase/migrations/0009_ranqueada_filas.sql" 2>&1 | grep -v NOTICE; done
su postgres -c "psql -q -d mwrank -f supabase/testes/teste_ranqueada.sql" 2>&1 | grep -v "^ set_config\|^-----\|^ 0000\|^(1 row)\|^$\|CONTEXT\|^LINE\|^ *^"
