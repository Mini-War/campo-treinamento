#!/bin/sh
# Refaz todo o rig da fase 1 (Soldado 1 e Alien 1) e a biblioteca de animações.
# Precisa do Blender 4.x e dos arquivos UAL1_Standard.glb / UAL2_Standard.glb da Quaternius (CC0)
# na pasta tools/rig/tmp_ual/ (não vão para o repositório; baixar da distribuição oficial gratuita).
set -e
cd "$(dirname "$0")/../.."
for c in ${CHARS:-sold1 alien1}; do blender -b --python tools/rig/rig_char.py -- $c | grep RIG_REPORT; done
blender -b --python tools/rig/make_anims.py -- tools/rig/tmp_ual/ual1_standard.glb tools/rig/tmp_ual/ual2_standard.glb | grep -c ANIMS_DONE
python3 tools/rig/strip_anims.py models/rig/anims_padrao_raw.glb models/rig/anims_padrao.glb
rm -f models/rig/anims_padrao_raw.glb
