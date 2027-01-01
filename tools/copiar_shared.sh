#!/bin/sh
# Copia o código de shared/ usado pelo navegador para js/ (o site publica js/, mas não shared/).
# Rode sempre que mudar um destes arquivos de shared/. O teste server/test/copias_shared.test.js confere que as cópias estão iguais.
cd "$(dirname "$0")/.." || exit 1
copia() { { echo "// CÓPIA de $1 (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh"; cat "$1"; } > "$2"; echo "ok: $2 atualizado"; }
copia shared/sim/colisao.js js/shared_colisao.js
copia shared/armas.js js/shared_armas.js
copia shared/sim/tiro.js js/shared_tiro.js
