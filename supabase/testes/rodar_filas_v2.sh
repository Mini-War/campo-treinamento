#!/bin/sh
# Testa o 0011_filas_v2.sql num Postgres local: aplica 0001-0009, grava uma partida no Duelo ANTIGO, aplica o 0011 DUAS vezes
# (tem que poder rodar de novo) e confere: o Duelo antigo virou Duelo 1ª pessoa, as filas novas gravam, as antigas são recusadas.
cd "$(dirname "$0")/../.." || exit 1
M="$(ls supabase/migrations/*.sql | grep -v "0009\|0011" | sed 's/^/-f /' | tr '\n' ' ')"
su postgres -c "dropdb --if-exists mwfilas; createdb mwfilas" &&
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwfilas -f supabase/testes/stub_supabase.sql $M -f supabase/migrations/0009_ranqueada_filas.sql" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -d mwfilas -f supabase/testes/teste_filas_v2_antes.sql" 2>&1 | grep -v "^$\|^(1 row)"
for i in 1 2; do su postgres -c "psql -q -v ON_ERROR_STOP=1 -d mwfilas -f supabase/migrations/0011_filas_v2.sql" 2>&1 | grep -v NOTICE; done
su postgres -c "psql -q -d mwfilas -f supabase/testes/teste_filas_v2.sql" 2>&1 | grep -v "^ set_config\|^-----\|^(1 row)\|^$\|CONTEXT\|^LINE\|^ *^"
