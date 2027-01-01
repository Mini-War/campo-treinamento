#!/bin/sh
# Testa as migrações num Postgres local (não precisa de Supabase). Uso: sh supabase/testes/rodar.sh
cd "$(dirname "$0")/../.." || exit 1
su postgres -c "dropdb --if-exists mwtest; createdb mwtest" &&
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwtest -f supabase/testes/stub_supabase.sql $(ls supabase/migrations/*.sql | sed 's/^/-f /' | tr '\n' ' ')" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -d mwtest -f supabase/testes/teste_regras.sql" 2>&1 | grep -v "^ set_config\|^-----\|^ 0000\|^(1 row)\|^$\|CONTEXT\|^LINE\|^ *^"
