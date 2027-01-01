#!/usr/bin/env python3
"""Confere as malhas das armas (.glb) procurando o que deixa "ver através" da arma.

Uso:  python3 tools/armas/checar_malhas.py models/armas/*.glb

Para cada peça (nó com malha) mostra:
  - bordas abertas: arestas com uma face só (buraco ou rasgo na malha);
  - buracos: laços fechados de bordas abertas (um buraco de verdade que dá para ver através);
  - faces viradas: arestas em que as duas faces vizinhas estão em sentidos opostos (normal invertida);
  - volume: sinal do volume (negativo = a malha inteira está do avesso);
  - 2 lados: se o material já desenha as duas faces.
Só lê os arquivos (não muda nada). Sem dependências além do numpy.

Resultado em 2027-01 (relatorios/pegada_armas/relatorio.md): nenhum buraco fechado e nenhuma malha do avesso;
as poucas bordas abertas são arestas soltas (juntas em T), que não abrem buraco visível.
Mesmo assim a cópia da arma da primeira pessoa passou a desenhar as duas faces (material.side = DoubleSide).
"""
import sys, json, struct
from collections import defaultdict
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def load(path):
    f = open(path, 'rb').read()
    l = struct.unpack('<I', f[12:16])[0]
    j = json.loads(f[20:20 + l])
    o = 20 + l
    bl = struct.unpack('<I', f[o:o + 4])[0]
    return j, f[o + 8:o + 8 + bl]


def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    n = NC[a['type']]; dt = CT[a['componentType']]; sz = np.dtype(dt).itemsize
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride')
    if st and st != n * sz:
        raw = np.frombuffer(b, np.uint8, count=st * a['count'], offset=off).reshape(-1, st)
        return raw[:, :n * sz].copy().view(dt).reshape(-1, n)
    arr = np.frombuffer(b, dt, count=a['count'] * n, offset=off)
    return arr.reshape(-1, n) if n > 1 else arr


def analyze(P, I):
    q = np.round(P / (np.abs(P).max() * 1e-5 + 1e-12)).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.reshape(-1)
    F = inv[I]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    cnt = defaultdict(int); dirs = defaultdict(int); orient = set()
    for t in F:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            k = (min(a, b), max(a, b)); cnt[k] += 1; dirs[k] += 1 if a < b else -1; orient.add((a, b))
    border = [k for k, c in cnt.items() if c == 1]
    flipped = sum(1 for k, c in cnt.items() if c == 2 and dirs[k] != 0)
    # laços fechados de bordas abertas (buracos)
    nxt = defaultdict(list)
    for a, b in border:
        if (a, b) in orient: nxt[b].append(a)
        else: nxt[a].append(b)
    used = set(); holes = 0
    for s in list(nxt):
        for n0 in nxt[s]:
            if (s, n0) in used: continue
            cur = n0; used.add((s, n0)); ok = True; steps = 0
            while cur != s and steps < 500:
                cand = [c for c in nxt[cur] if (cur, c) not in used]
                if len(cand) != 1: ok = False; break
                used.add((cur, cand[0])); cur = cand[0]; steps += 1
            if ok and cur == s: holes += 1
    V = P.astype(np.float64)
    vol = np.einsum('ij,ij->i', V[I[:, 0]], np.cross(V[I[:, 1]], V[I[:, 2]])).sum() / 6
    return len(F), len(border), holes, flipped, vol


def main(paths):
    bad = 0
    for path in paths:
        j, b = load(path); mats = j.get('materials', [])
        for n in j['nodes']:
            if 'mesh' not in n: continue
            for pr in j['meshes'][n['mesh']]['primitives']:
                P = acc(j, b, pr['attributes']['POSITION']).astype(np.float64)
                I = acc(j, b, pr['indices']).reshape(-1, 3).astype(np.int64) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                t, bd, holes, fl, vol = analyze(P, I)
                dbl = mats[pr['material']].get('doubleSided', False) if 'material' in pr else False
                flag = holes > 0 or vol < 0 or fl > t * .01
                bad += flag
                print(f"{'!!' if flag else 'ok'} {path.split('/')[-1]:14s} {n.get('name', ''):18s} triângulos={t:6d} bordas_abertas={bd:4d} buracos={holes:3d} faces_viradas={fl:4d} volume={'+' if vol > 0 else '-'} 2lados={dbl}")
    print('peças com problema:', bad)


if __name__ == '__main__':
    main(sys.argv[1:])
