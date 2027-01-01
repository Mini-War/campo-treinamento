#!/bin/sh
# Copia o código de shared/ usado pelo navegador para js/ (o site publica js/, mas não shared/).
cd "$(dirname "$0")/.." || exit 1
{ echo '// CÓPIA de shared/sim/colisao.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh'; cat shared/sim/colisao.js; } > js/shared_colisao.js
echo "ok: js/shared_colisao.js atualizado"
