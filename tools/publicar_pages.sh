#!/bin/sh
# Monta a pasta "dist" que o Cloudflare Pages publica (Build command: sh tools/publicar_pages.sh · Build output: dist).
# Copia TUDO do repositório, menos o que é interno. Assim um arquivo novo do jogo nunca fica de fora.
# Para esconder algo do site, acrescente na lista FORA abaixo.
set -e
FORA="dist .git .github .claude relatorios server tools supabase docs functions node_modules"
rm -rf dist && mkdir dist
for f in * .well-known; do
  [ -e "$f" ] || continue
  pula=0; for x in $FORA; do [ "$f" = "$x" ] && pula=1; done
  case "$f" in *.md) pula=1;; esac
  [ $pula = 1 ] && continue
  cp -r "$f" dist/
done
# _headers (cabeçalhos do Cloudflare) também vai
[ -f _headers ] && cp _headers dist/
find dist -name '*.md' -delete
echo "dist pronto: $(find dist -type f | wc -l) arquivos, $(du -sh dist | cut -f1)"
