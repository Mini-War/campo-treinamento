# Gera a tabela RIG.meta (colada em js/game.js) a partir de models/rig/anims_meta.json
# [loop, camada (f/l/u), duração s, velocidade sem escorregar m/s, fase do pé esquerdo à frente]
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
m = json.load(open(os.path.join(R, 'models', 'rig', 'anims_meta.json')))
o = {k: [1 if v['loop'] else 0, {'full': 'f', 'lower': 'l', 'upper': 'u'}[v['layer']], v['dur'], v.get('speed', 0), v.get('ph0', 0)]
     for k, v in m.items() if isinstance(v, dict)}
print(json.dumps(o, separators=(',', ':')))
