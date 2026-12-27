# Enxuga o GLB de animações exportado pelo Blender (python3 puro, sem dependências):
# mantém só as rotações dos ossos e a posição do Hips; tira escalas e posições dos outros ossos
# (que não mudam e deixariam o arquivo maior), tira trilhas constantes iguais ao repouso e reempacota.
# Uso: python3 tools/rig/strip_anims.py models/rig/anims_padrao_raw.glb models/rig/anims_padrao.glb
import json, struct, sys

src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]
g = json.loads(b[20:20 + jl])
binoff = 20 + jl + 8
BIN = b[binoff:binoff + struct.unpack('<I', b[20 + jl:24 + jl])[0]]
names = {i: n.get('name') for i, n in enumerate(g['nodes'])}


def acc_floats(ai):
    a = g['accessors'][ai]
    bv = g['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']] * a['count']
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return list(struct.unpack('<%df' % n, BIN[o:o + 4 * n]))


kept = 0
for an in g['animations']:
    ch, sm = [], []
    for c in an['channels']:
        nm, path = names[c['target']['node']], c['target']['path']
        if path == 'scale' or (path == 'translation' and nm != 'Hips') or nm == 'RightHandWeapon':
            continue
        s = an['samplers'][c['sampler']]
        sm.append(s)
        c['sampler'] = len(sm) - 1
        ch.append(c)
    an['channels'], an['samplers'] = ch, sm
    kept += len(ch)

# reempacota só os acessores usados
used = sorted({s['input'] for an in g['animations'] for s in an['samplers']} | {s['output'] for an in g['animations'] for s in an['samplers']})
for m in g.get('meshes', []):
    for p in m['primitives']:
        used += list(p['attributes'].values()) + ([p['indices']] if 'indices' in p else [])
for sk in g.get('skins', []):
    if 'inverseBindMatrices' in sk:
        used.append(sk['inverseBindMatrices'])
used = sorted(set(used))
remap, accs, bvs, out = {}, [], [], bytearray()
for ai in used:
    a = dict(g['accessors'][ai])
    bv = g['bufferViews'][a['bufferView']]
    comp = {5126: 4, 5123: 2, 5125: 4, 5121: 1}[a['componentType']]
    ncomp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    ln = comp * ncomp * a['count']
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    while len(out) % 4:
        out.append(0)
    bvs.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': ln})
    out += BIN[o:o + ln]
    a['bufferView'] = len(bvs) - 1
    a.pop('byteOffset', None)
    remap[ai] = len(accs)
    accs.append(a)
for an in g['animations']:
    for s in an['samplers']:
        s['input'], s['output'] = remap[s['input']], remap[s['output']]
for m in g.get('meshes', []):
    for p in m['primitives']:
        p['attributes'] = {k: remap[v] for k, v in p['attributes'].items()}
        if 'indices' in p:
            p['indices'] = remap[p['indices']]
for sk in g.get('skins', []):
    if 'inverseBindMatrices' in sk:
        sk['inverseBindMatrices'] = remap[sk['inverseBindMatrices']]
g['accessors'], g['bufferViews'] = accs, bvs
while len(out) % 4:
    out.append(0)
g['buffers'] = [{'byteLength': len(out)}]
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4:
    js += b' '
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\x00' + bytes(out)
open(dst, 'wb').write(glb)
print('animações', len(g['animations']), 'trilhas', kept, 'bytes', len(glb))
