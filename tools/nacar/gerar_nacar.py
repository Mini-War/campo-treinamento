#!/usr/bin/env python3
"""Gera js/nacar_data.js a partir de tools/nacar/montagem.json (planta V4 do Nácar).

Uso:  python3 tools/nacar/gerar_nacar.py
Não edite js/nacar_data.js à mão: troque o JSON e rode de novo.

Coordenadas de saída: as do jogo = (X-90, Y, Z-39) do JSON (o JSON manda subtrair [90,0,39]).
Colisão: grade de 0,25 m. Cada célula vira uma "coluna" (chão, parede até o teto, varanda,
rampa em degraus de 0,15 m). Células iguais lado a lado viram uma caixa só (fusão gulosa).
"""
import json, math, os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
D = json.load(open(os.path.join(AQUI, 'montagem.json'), encoding='utf-8'))
G = D['geometria_v4']
OX, OZ = 90.0, 39.0
TETO = float(D['convencoes'].get('teto_y_proposto', 9.0))
PISO2 = 4.5
LAJE = 0.3          # espessura da laje das varandas por cima do térreo
CELL = 0.25
RAMP_STEPS = 45     # degraus de 0,1 m (o boneco sobe até 0,45); com a rampa desenhada desde y 0 o pé fica no máximo 0,1 m acima do desenho

def r2(v): return round(v, 3)

def pip(x, z, poly):
    ins = False; n = len(poly); j = n - 1
    for i in range(n):
        xi, zi = poly[i]; xj, zj = poly[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            ins = not ins
        j = i
    return ins

def in_shape(x, z, sh):
    if not pip(x, z, sh['exterior']): return False
    return not any(pip(x, z, h) for h in sh.get('furos', []))

def in_any(x, z, shapes): return any(in_shape(x, z, s) for s in shapes)

piso1 = G['pisos'][0]['contornos_xz']
varandas = G['pisos'][1]['varandas']
rampas = G['rampas']

# ---------- grade ----------
xs = [p[0] for p in piso1[0]['exterior']]; zs = [p[1] for p in piso1[0]['exterior']]
X0 = math.floor((min(xs) - 2) / CELL) * CELL; X1 = math.ceil((max(xs) + 2.4) / CELL) * CELL
Z0 = math.floor((min(zs) - 2) / CELL) * CELL; Z1 = math.ceil((max(zs) + 2) / CELL) * CELL
NX = int(round((X1 - X0) / CELL)); NZ = int(round((Z1 - Z0) / CELL))

def ramp_h(r, x, z):
    (bx, by, bz), (tx, ty, tz) = r['base_xyz'], r['topo_xyz']
    dx, dz = tx - bx, tz - bz; L2 = dx * dx + dz * dz
    t = ((x - bx) * dx + (z - bz) * dz) / L2
    t = min(1, max(0, t))
    k = min(RAMP_STEPS, math.floor(t * RAMP_STEPS) + 1)
    return r2(by + (ty - by) * k / RAMP_STEPS)

ESCUDO = G['escudo_pista']['linha_xz']; BRECHA = G['brecha']['linha_xz']
def shield_cell(x, z):
    if x > ESCUDO[0][0] and min(ESCUDO[0][1], ESCUDO[1][1]) < z < max(ESCUDO[0][1], ESCUDO[1][1]): return True
    if z > BRECHA[0][1] and BRECHA[0][0] < x < BRECHA[1][0]: return True
    return False

key = [[None] * NX for _ in range(NZ)]
walk = [[0] * NX for _ in range(NZ)]   # 0 parede, 1 térreo, 2 varanda, 3 rampa
for j in range(NZ):
    z = Z0 + (j + .5) * CELL
    for i in range(NX):
        x = X0 + (i + .5) * CELL
        W = in_any(x, z, piso1)
        rp = next((r for r in rampas if in_any(x, z, r['projecao_xz'])), None)
        vb = next((v for v in varandas if in_any(x, z, v['plataforma_xz'])), None)
        if rp:
            key[j][i] = ('ramp', 0.0, ramp_h(rp, x, z)); walk[j][i] = 3
        elif vb:
            key[j][i] = ('balc', PISO2 - LAJE if W else 0.0, PISO2); walk[j][i] = 2
        elif W:
            key[j][i] = None; walk[j][i] = 1
        elif shield_cell(x, z):
            key[j][i] = ('shield', 0.0, TETO)
        else:
            key[j][i] = ('wall', 0.0, TETO)

# ---------- paredes diagonais inteiras ----------
# Toda aresta da planta que não é alinhada a X/Z vira UMA parede girada (o jogo tem caixa girada: colisão, tiro, granada e visão).
# As células da grade que encostam na aresta (até DCLR do lado de fora) saem; a parede girada cobre o buraco com a face exatamente na linha.
DCLR = 0.22
DTH = 0.6

def solid_kind(x, z):
    i = int((x - X0) // CELL); j = int((z - Z0) // CELL)
    if not (0 <= i < NX and 0 <= j < NZ): return 'wall'
    k = key[j][i]
    return k[0] if k else None

def classify(x, z):
    """o que tem no ponto (sem grade): None = andável no térreo"""
    if any(in_any(x, z, r['projecao_xz']) for r in rampas): return 'ramp'
    vb = next((v for v in varandas if in_any(x, z, v['plataforma_xz'])), None)
    W = in_any(x, z, piso1)
    if vb: return 'balc' if not W else 'slab'
    if W: return None
    if shield_cell(x, z): return 'shield'
    return 'wall'

diags = []
def diag_edges(ring):
    n = len(ring)
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        if abs(a[0] - b[0]) > 1e-3 and abs(a[1] - b[1]) > 1e-3: yield a, b

for sh in piso1:
    for ring in [sh['exterior']] + sh.get('furos', []):
        for a, b in diag_edges(ring):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            nx, nz = -uz, ux
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            if in_any(mx + nx * .05, mz + nz * .05, piso1): nx, nz = -nx, -nz   # normal para fora (lado sólido)
            # trechos com o mesmo tipo do lado de fora (parede até o teto ou varanda sobre parede)
            n = max(2, int(round(L / .1))); runs = []; cur = None
            for k in range(n + 1):
                t = k / n; x = a[0] + (b[0] - a[0]) * t; z = a[1] + (b[1] - a[1]) * t
                c = classify(x + nx * .3, z + nz * .3)
                c = c if c in ('wall', 'balc') else None
                if cur and cur[0] == c: cur[2] = t
                else:
                    if cur: runs.append(cur)
                    cur = [c, t, t]
            runs.append(cur)
            for c, t0, t1 in runs:
                if not c or (t1 - t0) * L < .1: continue
                pa = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); pb = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
                # espessura: até achar o próximo lugar andável do outro lado (parede fina entre duas salas)
                th = DTH; m = max(2, int((t1 - t0) * L / .25))
                for k in range(m + 1):
                    x = pa[0] + (pb[0] - pa[0]) * k / m; z = pa[1] + (pb[1] - pa[1]) * k / m; d = .05
                    while d < th and classify(x + nx * d, z + nz * d) == c: d += .05
                    th = min(th, d)
                th = max(.12, th)
                # pontas: estica um pouco quando o canto é "para dentro da parede" (o prolongamento é sólido)
                ext = []
                for (px, pz), sgn in ((pa, -1), (pb, 1)):
                    e = 0.
                    if classify(px + ux * sgn * .25 - nx * .04, pz + uz * sgn * .25 - nz * .04) == c and classify(px + ux * sgn * .25 + nx * th * .5, pz + uz * sgn * .25 + nz * th * .5) == c: e = .25
                    ext.append(e)
                diags.append({'a': pa, 'b': pb, 'u': (ux, uz), 'n': (nx, nz), 'th': th, 'k': c, 'ext': ext, 'L': (t1 - t0) * L})

# tira as células da escadinha (dentro da faixa da aresta, do lado de fora, até DCLR)
cleared = 0
for dg in diags:
    (ax, az), (bx, bz), (ux, uz), (nx, nz), L = dg['a'], dg['b'], dg['u'], dg['n'], dg['L']
    xs_ = [ax, bx, ax + nx * .6, bx + nx * .6]; zs_ = [az, bz, az + nz * .6, bz + nz * .6]
    i0 = max(0, int((min(xs_) - X0) // CELL) - 1); i1 = min(NX - 1, int((max(xs_) - X0) // CELL) + 1)
    j0 = max(0, int((min(zs_) - Z0) // CELL) - 1); j1 = min(NZ - 1, int((max(zs_) - Z0) // CELL) + 1)
    for j in range(j0, j1 + 1):
        z = Z0 + (j + .5) * CELL
        for i in range(i0, i1 + 1):
            x = X0 + (i + .5) * CELL
            k = key[j][i]
            if not k or k[0] != dg['k']: continue
            t = (x - ax) * ux + (z - az) * uz; d = (x - ax) * nx + (z - az) * nz
            if -.02 <= t <= L + .02 and -.01 <= d < DCLR:
                key[j][i] = None; cleared += 1

diag_out = []
for dg in diags:
    (ax, az), (bx, bz), (ux, uz), (nx, nz) = dg['a'], dg['b'], dg['u'], dg['n']
    e0, e1 = dg['ext']
    ax -= ux * e0; az -= uz * e0; bx += ux * e1; bz += uz * e1
    y1 = TETO if dg['k'] == 'wall' else PISO2
    diag_out.append([r2(ax - OX), r2(az - OZ), r2(bx - OX), r2(bz - OZ), r2(nx), r2(nz), r2(dg['th']), 0.0, y1, dg['k']])

# varandas: as bordas diagonais da laje viram uma laje girada (a grade some até DCLR para dentro)
slab_out = []
for v in varandas:
    for sh in v['plataforma_xz']:
        for a, b in diag_edges(sh['exterior']):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            nx, nz = -uz, ux                       # normal para dentro da varanda
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            if not in_shape(mx + nx * .05, mz + nz * .05, sh): nx, nz = -nx, -nz
            if not in_any(mx - nx * .3, mz - nz * .3, piso1): continue   # só quando embaixo é térreo (laje solta)
            th = .5
            for j in range(NZ):
                z = Z0 + (j + .5) * CELL
                if z < min(a[1], b[1]) - 1 or z > max(a[1], b[1]) + 1: continue
                for i in range(NX):
                    x = X0 + (i + .5) * CELL
                    k = key[j][i]
                    if not k or k[0] != 'balc' or k[1] < .1: continue
                    t = (x - a[0]) * ux + (z - a[1]) * uz; d = (x - a[0]) * nx + (z - a[1]) * nz
                    if -.02 <= t <= L + .02 and -.01 <= d < DCLR: key[j][i] = None; cleared += 1
            slab_out.append([r2(a[0] - OX), r2(a[1] - OZ), r2(b[0] - OX), r2(b[1] - OZ), r2(nx), r2(nz), th, PISO2 - LAJE, PISO2])

# fusão gulosa: corridas em X por linha, depois junta linhas iguais em Z
boxes = []
open_runs = {}
for j in range(NZ + 1):
    runs = []
    if j < NZ:
        i = 0
        while i < NX:
            k = key[j][i]
            if k is None: i += 1; continue
            s = i
            while i < NX and key[j][i] == k: i += 1
            runs.append((s, i, k))
    nxt = {}
    for r in runs:
        if r in open_runs: nxt[r] = open_runs.pop(r)
        else: nxt[r] = j
    for (s, e, k), j0 in open_runs.items():
        boxes.append([r2(X0 + s * CELL - OX), k[1], r2(Z0 + j0 * CELL - OZ), r2(X0 + e * CELL - OX), k[2], r2(Z0 + j * CELL - OZ), k[0]])
    open_runs = nxt

# ---------- corrimãos nas bordas altas das varandas (menos quedas e escada) ----------
def cell_of(x, z):
    i = int((x - X0) / CELL); j = int((z - Z0) / CELL)
    if 0 <= i < NX and 0 <= j < NZ: return walk[j][i]
    return 0
esc = G['escadas']
rails = []
for v in varandas:
    q = v['queda']; qb = q['borda_xyz']; qw = q['largura_m']
    gaps = [(qb[0], qb[2], qw / 2)]
    for e in esc.values():
        if e['destino'] == v['id']:
            gaps.append((e['topo_xyz'][0], e['topo_xyz'][2], e['largura_m'] / 2 + .05))
    for sh in v['plataforma_xz']:
        ring = sh['exterior']
        for a, b in zip(ring, ring[1:] + ring[:1]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 1e-3: continue
            ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            n = max(1, int(round(L / .1)))
            cur = None
            for k in range(n + 1):
                t = k / n; x = a[0] + (b[0] - a[0]) * t; z = a[1] + (b[1] - a[1]) * t
                # lado de fora da borda
                ox, oz = -uz * .3, ux * .3
                if in_shape(x + ox, z + oz, sh): ox, oz = -ox, -oz
                need = cell_of(x + ox, z + oz) == 1
                if need and any(math.hypot(x - gx, z - gz) < gr and abs((x - gx) * uz - (z - gz) * ux) < .2 for gx, gz, gr in gaps):
                    need = False
                if need:
                    if cur is None: cur = [x, z, x, z]
                    else: cur[2], cur[3] = x, z
                elif cur is not None:
                    rails.append(cur); cur = None
            if cur is not None: rails.append(cur)
rails = [[r2(a - OX), r2(b - OZ), r2(c - OX), r2(d - OZ)] for a, b, c, d in rails if math.hypot(c - a, d - b) > .15]

def P(pts): return [[r2(x - OX), r2(z - OZ)] for x, z in pts]
def SH(shapes): return [{'e': P(s['exterior']), 'h': [P(h) for h in s.get('furos', [])]} for s in shapes]
def V(p): return [r2(p[0] - OX), r2(p[1]), r2(p[2] - OZ)]

cat = {k: {'nome': v['nome'], 'glb': v['glb'], 'lpa': v['lpa_m'], 'col': v['colisao']} for k, v in D['catalogo'].items()}
inst = [[q['id'], q['peca'], r2(q['xyz'][0] - OX), r2(q['xyz'][1]), r2(q['xyz'][2] - OZ), q.get('giro_y', 0) or 0, 1 if q.get('espelhar_x') else 0] for q in D['instancias']]

bombs = []
for b in G['bombs']:
    bombs.append({'id': b['id'], 'nome': b['nome'], 'obj': b['objetivos'], 'per': P(b['perimetro_xz'][0]['exterior'])})

prep = G['preparacao']
bars = [{'id': q['id'], 'lado': q['lado'], 'y': q['y_base'], 'pts': P(q['tracado_xz'])} for q in prep['barreiras']]
portais = []
for p in G['portais']:
    portais.append({'id': p['id'], 'rota': p['rota'], 'ent': V(p['entrada_xyz']), 'nrm': p['normal_entrada_graus'], 'arcos': p['arcos'],
                    'dest': V(p['destino_xyz']), 'saida': V(p['saida_xyz']), 'sala': P(p['sala_xz'][0]['exterior']),
                    'paredes': [P(s) for s in p['paredes_ate_teto_xz']], 'esp': p['espessura_parede_m'], 'porta': p['porta'], 'botao': p['botao'],
                    'prep': p['preparacao'], 'gat': p['gatilho_lpa_m']})

data = {
    'fonte': D['versao'], 'off': [OX, 0, OZ], 'teto': TETO, 'piso2': PISO2, 'cell': CELL,
    'bounds': [70, 37],
    'boxes': boxes, 'rails': rails, 'diag': diag_out, 'diagLaje': slab_out,
    'piso': SH(piso1), 'varandas': [{'id': v['id'], 'bomb': v['bomb'], 'lado': v['lado'], 'sh': SH(v['plataforma_xz']), 'queda': V(v['queda']['borda_xyz']), 'qw': v['queda']['largura_m']} for v in varandas],
    'rampas': [{'id': r['id'], 'b': V(r['base_xyz']), 't': V(r['topo_xyz']), 'w': r['largura_m'], 'sh': SH(r['projecao_xz'])} for r in rampas],
    'escadas': [{'id': k, 'b': V(e['base_xyz']), 't': V(e['topo_xyz']), 'ap': V(e['aproximacao_xyz']), 'w': e['largura_m']} for k, e in esc.items()],
    'zonas': {k: [P(s['exterior']) for s in v] for k, v in G['pisos'][0]['zonas'].items()},
    'visor': P(G['visor_cabine_xz']), 'escudo': P(ESCUDO), 'brecha': P(BRECHA),
    'bombs': bombs, 'rotas': [{'id': r['id'], 'nome': r['nome'], 'eixo': P(r['eixo_indicativo_xz'])} for r in G['rotas_ataque']],
    'spawnAtq': [[r2(s['xyz'][0] - OX), r2(s['xyz'][2] - OZ), s['giro_y']] for s in prep['ataque']['surgimentos']],
    'spawnDef': [[r2(s['xyz'][0] - OX), r2(s['xyz'][2] - OZ), s['giro_y']] for s in prep['defesa']['surgimentos']],
    'bars': bars, 'portais': portais, 'cat': cat, 'inst': inst,
}
out = os.path.join(RAIZ, 'js', 'nacar_data.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write('/* gerado por tools/nacar/gerar_nacar.py a partir de tools/nacar/montagem.json (' + D['versao'] + '). Não editar à mão. */\n')
    f.write('window.NACAR_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('diagonais', len(diag_out), 'lajes', len(slab_out), 'celulas tiradas', cleared, 'caixas', len(boxes), 'corrimaos', len(rails), 'grade', NX, NZ, 'bytes', os.path.getsize(out))
