#!/usr/bin/env python3
"""Gera js/ruptura_data.js a partir de tools/ruptura/Ruptura_V8.json (mapa Ruptura V8.1, Plante a Bomba).

Uso:  python3 tools/ruptura/gerar_ruptura.py
Não edite js/ruptura_data.js à mão: troque o JSON e rode de novo.

Coordenadas: as do jogo = mundo do JSON menos OFF (centro do mapa). Y igual.
Camadas V1, V2 e D1 (Véspera) são giradas -45°: a grade de colisão é feita no sistema LOCAL delas
(eixos da planta) e cada caixa sai como parede girada (OBB) no jogo. As outras camadas usam caixas alinhadas.
Colisão e desenho saem dos MESMOS dados (pisos, paredes, coberturas), então não há parede invisível.
"""
import json, math, os, struct

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
D = json.load(open(os.path.join(AQUI, 'Ruptura_V8.json'), encoding='utf-8'))
C = D['camadas']
S2 = 1 / math.sqrt(2)
OFF = (109.0, 103.0)
CELL = 0.25

def r3(v): return round(v, 3)

# ---------------- transformações ----------------
def W(L, u, v):
    c = C[L]; ox, oz = c['origem_xz']
    if c['giro_planta']: return (ox + (u + v) * S2, oz + (v - u) * S2)
    return (u + ox, v + oz)

def Linv(L, x, z):
    c = C[L]; ox, oz = c['origem_xz']
    if c['giro_planta']: return ((x - ox - z + oz) * S2, (x - ox + z - oz) * S2)
    return (x - ox, z - oz)

def G(x, z): return [r3(x - OFF[0]), r3(z - OFF[1])]       # mundo -> jogo
def GL(L, u, v): x, z = W(L, u, v); return G(x, z)          # local -> jogo
ROT = {L: (-math.pi / 4 if C[L]['giro_planta'] else 0.0) for L in C}   # ângulo do eixo local X no jogo

def pip(x, z, poly):
    ins = False; n = len(poly); j = n - 1
    for i in range(n):
        xi, zi = poly[i]; xj, zj = poly[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: ins = not ins
        j = i
    return ins

def in_mp(u, v, mp):      # MultiPolygon: [[anel_ext, furo, ...], ...]
    for p in mp:
        if pip(u, v, p[0]) and not any(pip(u, v, h) for h in p[1:]): return True
    return False

def in_piso(L, u, v): return in_mp(u, v, C[L]['piso'])
def in_piso_w(L, x, z): u, v = Linv(L, x, z); return in_piso(L, u, v)

def bbox_mp(mp):
    xs = [q[0] for p in mp for r in p for q in r]; zs = [q[1] for p in mp for r in p for q in r]
    return min(xs), max(xs), min(zs), max(zs)

# ---------------- grade + fusão ----------------
def raster(test, x0, x1, z0, z1, cell):
    X0 = math.floor(x0 / cell) * cell; Z0 = math.floor(z0 / cell) * cell
    NX = int(math.ceil((x1 - X0) / cell)) + 1; NZ = int(math.ceil((z1 - Z0) / cell)) + 1
    grid = [[None] * NX for _ in range(NZ)]
    for j in range(NZ):
        v = Z0 + (j + .5) * cell
        for i in range(NX):
            u = X0 + (i + .5) * cell
            grid[j][i] = test(u, v)
    return grid, X0, Z0, NX, NZ

def merge(grid, X0, Z0, NX, NZ, cell):
    """fusão gulosa: corridas em X por linha, depois junta linhas iguais em Z. Saída (u0,v0,u1,v1,chave)"""
    out = []; open_runs = {}
    for j in range(NZ + 1):
        runs = []
        if j < NZ:
            i = 0
            while i < NX:
                k = grid[j][i]
                if k is None: i += 1; continue
                s = i
                while i < NX and grid[j][i] == k: i += 1
                runs.append((s, i, k))
        nxt = {}
        for r in runs:
            nxt[r] = open_runs.pop(r) if r in open_runs else j
        for (s, e, k), j0 in open_runs.items():
            out.append((X0 + s * cell, Z0 + j0 * cell, X0 + e * cell, Z0 + j * cell, k))
        open_runs = nxt
    return out

AABB = []   # [x0,y0,z0,x1,y1,z1,kind]
OBBS = []   # [cx,cz,ang,hl,ht,y0,y1,kind]

def emit_rect(L, u0, v0, u1, v1, y0, y1, kind):
    """retângulo no sistema local da camada -> caixa do jogo"""
    if not C[L]['giro_planta']:
        a = G(*W(L, u0, v0)); b = G(*W(L, u1, v1))
        AABB.append([min(a[0], b[0]), r3(y0), min(a[1], b[1]), max(a[0], b[0]), r3(y1), max(a[1], b[1]), kind])
    else:
        cx, cz = GL(L, (u0 + u1) / 2, (v0 + v1) / 2)
        OBBS.append([cx, cz, r3(ROT[L]), r3((u1 - u0) / 2), r3((v1 - v0) / 2), r3(y0), r3(y1), kind])

def emit_grid(L, test, bb, cell, y_of):
    """test(u,v) -> chave ou None; y_of(chave) -> (y0,y1,kind)"""
    g = raster(test, *bb, cell)
    n = 0
    for u0, v0, u1, v1, k in merge(*g, cell):
        y0, y1, kind = y_of(k); emit_rect(L, u0, v0, u1, v1, y0, y1, kind); n += 1
    return n

# ---------------- recortes ----------------
VERT = {v['id']: v for v in D['verticais']}
E2 = VERT['E2']; X1 = VERT['X1']
E2c = E2['centro']; E2r = E2['raio_recorte_m']
X1r = X1['recorte_xz']; X1u0, X1u1 = min(p[0] for p in X1r), max(p[0] for p in X1r); X1v0, X1v1 = min(p[1] for p in X1r), max(p[1] for p in X1r)
GRATES = C['D1']['grelhas']; GH = D['vertical_adicional']['D1']['recorte_grelha_m'][0] / 2

def cut_vert(u, v):   # V1/V2 locais: furo da escada helicoidal e do poço X1
    if math.hypot(u - E2c[0], v - E2c[1]) < E2r: return True
    if X1u0 < u < X1u1 and X1v0 < v < X1v1: return True
    return False

def cut_grate(u, v): return any(abs(u - g[0]) < GH and abs(v - g[1]) < GH for g in GRATES)

# ---------------- pisos (colisão) ----------------
FLOOR_Y0 = {'N': -0.94, 'V1': -0.94, 'B': -2.2, 'K1': -1.6, 'K2': -1.6, 'D1': -3.4}
stats = {}
for L in ['N', 'V1', 'B', 'K1', 'K2', 'R1', 'R2', 'R3', 'R4', 'D1']:
    c = C[L]; cota = c['cota']; y0 = FLOOR_Y0.get(L, cota - 3.5)
    bb = bbox_mp(c['piso'])
    if L == 'V1': test = lambda u, v, L=L: 1 if in_piso(L, u, v) and not cut_grate(u, v) else None
    else: test = lambda u, v, L=L: 1 if in_piso(L, u, v) else None
    kind = 'rock' if L[0] == 'R' else 'floor' if L in ('N', 'V1', 'D1') else 'frag'
    stats[L] = emit_grid(L, test, bb, CELL, lambda k, y0=y0, cota=cota, kind=kind: (y0, cota, kind))

# V2: laje de 4,70 a 8 (o vão entre o teto do 1º e o piso do 2º, como na Véspera)
bbV = bbox_mp(C['V2']['piso'])
bbV1 = bbox_mp(C['V1']['piso'])
bbVV = (min(bbV[0], bbV1[0]), max(bbV[1], bbV1[1]), min(bbV[2], bbV1[2]), max(bbV[3], bbV1[3]))
E2R2 = E2r + 0.6     # perto do caracol a laje sai numa grade mais fina (borda do furo igual ao desenho)
def v_test(u, v):
    if cut_vert(u, v) or math.hypot(u - E2c[0], v - E2c[1]) < E2R2: return None
    if in_piso('V2', u, v): return 'v2'
    if in_piso('V1', u, v): return 'c1'          # teto do 1º andar onde não há 2º andar em cima
    return None
stats['V2'] = emit_grid('V2', v_test, bbVV, CELL, lambda k: (4.7, 8.0, 'slab') if k == 'v2' else (4.7, 5.0, 'ceil'))
def ring_test(u, v):
    if math.hypot(u - E2c[0], v - E2c[1]) < E2r: return None
    pu = (math.floor(u / CELL) + .5) * CELL; pv = (math.floor(v / CELL) + .5) * CELL
    if math.hypot(pu - E2c[0], pv - E2c[1]) >= E2R2: return None
    return v_test.__wrapped__(u, v) if hasattr(v_test, '__wrapped__') else ('v2' if in_piso('V2', u, v) else 'c1' if in_piso('V1', u, v) else None)
emit_grid('V2', ring_test, (E2c[0] - E2R2 - .5, E2c[0] + E2R2 + .5, E2c[1] - E2R2 - .5, E2c[1] + E2R2 + .5), CELL / 2, lambda k: (4.7, 8.0, 'slab') if k == 'v2' else (4.7, 5.0, 'ceil'))
# teto do 2º andar
stats['V2teto'] = emit_grid('V2', lambda u, v: 1 if in_piso('V2', u, v) else None, bbV, CELL, lambda k: (12.7, 13.0, 'ceil'))

# Nácar: teto a 9 m em cima do piso, das plataformas (céus) e das rampas
NCEIL = ['N', 'HM', 'HH', 'HA']
bbN = bbox_mp(C['N']['piso'])
def n_ceil(u, v):
    if in_piso('N', u, v): return 1
    for L in ('HM', 'HH', 'HA'):
        if in_piso(L, u, v): return 1
    return None
stats['Nteto'] = emit_grid('N', n_ceil, bbN, CELL, lambda k: (9.0, 9.3, 'ceil'))

# céus da Nácar (HM, HH, HA): plataforma a 4,5 m e rampa em degraus de 0,15 m
RAMP_STEPS = 30
def ramp_h(r, x, z):
    (bx, by, bz), (tx, ty, tz) = r['base_xyz'], r['topo_xyz']
    dx, dz = tx - bx, tz - bz; L2 = dx * dx + dz * dz
    t = min(1, max(0, ((x - bx) * dx + (z - bz) * dz) / L2))
    k = min(RAMP_STEPS, math.floor(t * RAMP_STEPS) + 1)
    return r3(by + (ty - by) * k / RAMP_STEPS)

def in_ramp(r, x, z): return any(pip(x, z, s['exterior']) for s in r['projecao_xz'])

for L in ('HM', 'HH', 'HA'):
    c = C[L]; r = c['rampa']; bb = bbox_mp(c['piso'])
    def bt(u, v, c=c, r=r):
        if not in_piso(L, u, v): return None
        if in_ramp(r, u, v): return ('ramp', ramp_h(r, u, v))
        return ('slabN',) if in_piso('N', u, v) else ('col',)
    def by(k):
        if k[0] == 'ramp': return (0.0, k[1], 'ramp')
        if k[0] == 'slabN': return (4.22, 4.5, 'balc')
        return (0.0, 4.5, 'balc')
    stats[L] = emit_grid(L, bt, bb, CELL, by)

# ---------------- paredes (uma caixa girada por trecho, para fora do piso) ----------------
WALL_T = {'parede', 'sob_ceu', 'escudo'}
walls = []; rails = []
def surf_y(L, x, z):
    c = C[L]
    if 'rampa' in c and c['rampa'] and in_ramp(c['rampa'], x, z): return ramp_h(c['rampa'], x, z)
    return c['cota']

for L, c in C.items():
    for s in c['paredes_e_bordas']:
        t = s['tipo']
        if t not in WALL_T and t != 'guarda_corpo': continue
        (ax, ay, az), (bx, by_, bz) = s['a_xyz'], s['b_xyz']
        Ls = math.hypot(bx - ax, bz - az)
        if Ls < 1e-3: continue
        ux, uz = (bx - ax) / Ls, (bz - az) / Ls; nx, nz = -uz, ux
        mx, mz = (ax + bx) / 2, (az + bz) / 2
        ins_p = in_piso_w(L, mx + nx * .06, mz + nz * .06); ins_m = in_piso_w(L, mx - nx * .06, mz - nz * .06)
        if t == 'guarda_corpo':
            rails.append([L, ax, az, bx, bz]); continue
        th = s['espessura_m'] or 0.24; h = s['altura_m']; y0 = ay
        if ins_p and not ins_m: side = -1          # piso do lado +n: parede vai para -n
        elif ins_m and not ins_p: side = 1
        else: side = 0                              # piso dos dois lados (ou nenhum): centrada
        ox, oz = nx * side * th / 2, nz * side * th / 2
        # pontas: estica meia espessura quando o prolongamento não cai em cima do piso
        e = []
        for (px, pz), sg in (((ax, az), -1), ((bx, bz), 1)):
            qx, qz = px + ux * sg * th / 2 + ox, pz + uz * sg * th / 2 + oz
            e.append(th / 2 if not in_piso_w(L, qx, qz) else 0.0)
        cx = mx + ox + ux * (e[1] - e[0]) / 2; cz = mz + oz + uz * (e[1] - e[0]) / 2
        hl = Ls / 2 + (e[0] + e[1]) / 2
        g = G(cx, cz)
        kind = {'parede': 'wallN' if L in ('N', 'HM', 'HH', 'HA') else 'wallV', 'sob_ceu': 'wallN', 'escudo': 'shield'}[t]
        if L == 'D1': kind = 'wallD'
        walls.append([g[0], g[1], r3(math.atan2(uz, ux)), r3(hl), r3(th / 2), r3(y0), r3(y0 + h), kind])

# corrimão nas transições altas (beira das plataformas), menos na queda e na escada
TRANS_RAIL = []
for L in ('HM', 'HH', 'HA'):
    c = C[L]; q = c['queda']; qb = q['borda_xyz']; gaps = [(qb[0], q['largura_m'] / 2)]
    esc = D['vertical_adicional'].get({'HM': 'H1', 'HA': 'H3'}.get(L, ''), None)
    if esc: gaps.append((esc['escada_xz'][0], esc['largura_m'] / 2 + .05))
    for s in c['paredes_e_bordas']:
        if s['tipo'] != 'transicao' or abs(s['a_xyz'][1] - 4.5) > .01: continue
        (ax, _, az), (bx, _, bz) = s['a_xyz'], s['b_xyz']
        if abs(az - bz) > .01: continue
        if surf_y(L, (ax + bx) / 2, az - .3) < 4 and surf_y(L, (ax + bx) / 2, az + .3) < 4: continue
        x0, x1 = min(ax, bx), max(ax, bx); cuts = sorted((g - w, g + w) for g, w in gaps)
        cur = x0
        for a, b in cuts:
            if a > cur: rails.append([L, cur, az, min(a, x1), az])
            cur = max(cur, b)
        if cur < x1: rails.append([L, cur, az, x1, az])

rail_out = []
for L, ax, az, bx, bz in rails:
    Ls = math.hypot(bx - ax, bz - az)
    if Ls < .1: continue
    n = max(1, int(math.ceil(Ls / 0.6))) if 'rampa' in C[L] and C[L]['rampa'] else 1
    for k in range(n):
        x0 = ax + (bx - ax) * k / n; z0 = az + (bz - az) * k / n; x1 = ax + (bx - ax) * (k + 1) / n; z1 = az + (bz - az) * (k + 1) / n
        ux, uz = (bx - ax) / Ls, (bz - az) / Ls; nx, nz = -uz, ux
        mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
        ins = mx + nx * .3, mz + nz * .3
        if not in_piso_w(L, *ins): ins = (mx - nx * .3, mz - nz * .3)
        y = max(surf_y(L, *ins), surf_y(L, mx, mz)) if L in ('HM', 'HH', 'HA') else C[L]['cota']
        rail_out.append(G(x0, z0) + G(x1, z1) + [r3(y)])

# ---------------- coberturas ----------------
COV = []
def is_rect(ring):
    pts = ring[:-1] if ring[0] == ring[-1] else ring
    if len(pts) != 4: return False
    for i in range(4):
        a, b, c_ = pts[i - 1], pts[i], pts[(i + 1) % 4]
        d1 = (a[0] - b[0], a[1] - b[1]); d2 = (c_[0] - b[0], c_[1] - b[1])
        n1 = math.hypot(*d1); n2 = math.hypot(*d2)
        if n1 < 1e-6 or n2 < 1e-6 or abs((d1[0] * d2[0] + d1[1] * d2[1]) / (n1 * n2)) > 0.02: return False
    return True

def cov_kind(i):
    s = i.lower()
    if s.startswith('interceptor'): return 'jet'
    if 'rocha' in s or 'laje' in s or 'rocha' in s: return 'rock'
    if 'carga' in s or 'caixa' in s or 'pilha' in s or s.startswith('b01') or s.startswith('b02'): return 'crate'
    if 'parede' in s or 'placa' in s or 'carenagem' in s or 'costela' in s or 'casco' in s or 'nervura' in s or 'chapa' in s: return 'plate'
    if 'núcleo' in s: return 'core'
    return 'metal'

for L, c in C.items():
    for cv in c['coberturas']:
        ring = cv['poly'][0][0]
        y0 = c['cota'] + cv['base']; y1 = y0 + cv['altura']; kind = cov_kind(cv['id'])
        mt = {'rock': 'rock', 'crate': 'crate', 'jet': 'metal', 'plate': 'metal', 'core': 'metal', 'metal': 'metal'}[kind]
        if kind == 'jet': pass   # interceptor: colisão medida no modelo do caça (NACAR_COL.A04), montada no jogo
        elif is_rect(ring):
            p = ring[:4]
            a, b, d_ = p[0], p[1], p[3]
            ex = (b[0] - a[0], b[1] - a[1]); ez = (d_[0] - a[0], d_[1] - a[1])
            cu = (p[0][0] + p[2][0]) / 2; cvv = (p[0][1] + p[2][1]) / 2
            wa = W(L, a[0], a[1]); wb = W(L, b[0], b[1])
            ang = math.atan2(wb[1] - wa[1], wb[0] - wa[0])
            g = GL(L, cu, cvv)
            OBBS.append([g[0], g[1], r3(ang), r3(math.hypot(*ex) / 2), r3(math.hypot(*ez) / 2), r3(y0), r3(y1), 'cov:' + mt])
        else:
            pts = ring
            bb = (min(q[0] for q in pts), max(q[0] for q in pts), min(q[1] for q in pts), max(q[1] for q in pts))
            emit_grid(L, lambda u, v, pts=pts: 1 if pip(u, v, pts) else None, bb, 0.1, lambda k, y0=y0, y1=y1, mt=mt: (y0, y1, 'cov:' + mt))
        COV.append({'id': cv['id'], 'L': L, 'k': kind, 'y': r3(y0), 'h': r3(cv['altura']), 'p': [GL(L, u, v) for u, v in (ring[:-1] if ring[0] == ring[-1] else ring)]})


# ---------------- caça interceptor dos soldados (Hangar do C) ----------------
# Feito de caixas: o desenho e a colisão são as MESMAS caixas (sem parede invisível). Local: bico para -z, 6 m de envergadura, 6,8 m de comprimento.
# [x0,x1,z0,z1,y0,y1,parte]  parte: c corpo, v vidro, a asa, m motor, t trem
JETCOL = [[-.55, .55, -2.6, 3.0, .5, 1.6, 'c'], [-.35, .35, -3.4, -2.6, .7, 1.4, 'c'], [-.4, .4, -2.2, -.8, 1.6, 2.05, 'v'],
          [-3.0, 3.0, -.2, 1.6, .95, 1.15, 'a'], [-.08, .08, 2.0, 3.2, 1.6, 2.45, 'a'], [-1.6, 1.6, 2.3, 3.2, 1.1, 1.25, 'a'],
          [-1.05, -.55, 1.0, 3.4, .5, 1.2, 'm'], [.55, 1.05, 1.0, 3.4, .5, 1.2, 'm'],
          [-.12, .12, -2.4, -2.1, 0, .5, 't'], [-1.0, -.76, 1.2, 1.5, 0, .5, 't'], [.76, 1.0, 1.2, 1.5, 0, .5, 't']]
# ---------------- escadas H1 e H3 (degraus de 0,3 m até a borda do céu) ----------------
STAIRS = []
def stair(x, ztop, zbot, w, h=4.5, n=15):
    hw = w / 2; L_ = zbot - ztop
    out = []
    for k in range(n):
        za = zbot - L_ * k / n; zb = zbot - L_ * (k + 1) / n; y = h * (k + 1) / n
        a = G(x - hw, min(za, zb)); b = G(x + hw, max(za, zb))
        AABB.append([a[0], 0.0, a[1], b[0], r3(y), b[1], 'stair'])
        out.append([a[0], a[1], b[0], b[1], r3(y)])
    return out
# H1: do Motor (z 36) sobe para o norte até a borda do HM (z 33,8)
H1 = D['vertical_adicional']['H1']; H3 = D['vertical_adicional']['H3']
STAIRS.append({'id': 'H1', 'st': stair(H1['escada_xz'][0], 33.8, 36.0, H1['largura_m']), 'bot': G(H1['escada_xz'][0], 36.7) + [0], 'top': G(H1['escada_xz'][0], 33.2) + [4.5]})
# H3: sobe para o sul até a borda do HA (z 43,7)
def stair_s(x, ztop, zbot, w, h=4.5, n=15):
    hw = w / 2; L_ = ztop - zbot; out = []
    for k in range(n):
        za = zbot + L_ * k / n; zb = zbot + L_ * (k + 1) / n; y = h * (k + 1) / n
        a = G(x - hw, za); b = G(x + hw, zb)
        AABB.append([a[0], 0.0, a[1], b[0], r3(y), b[1], 'stair']); out.append([a[0], a[1], b[0], b[1], r3(y)])
    return out
STAIRS.append({'id': 'H3', 'st': stair_s(H3['escada_xz'][0], 43.7, 41.5, H3['largura_m']), 'bot': G(H3['escada_xz'][0], 40.8) + [0], 'top': G(H3['escada_xz'][0], 44.3) + [4.5]})

# ---------------- escada helicoidal E2 ----------------
e2w = W('V1', *E2c); E2g = G(*e2w)
n_st = E2['giros'] * E2['degraus_por_giro']; rise = 8.0 / n_st
d0 = W('V1', E2c[0], E2c[1] + 1); a0 = math.atan2(d0[0] - e2w[0], d0[1] - e2w[1])   # direção "sul" da planta (x=sin a, z=cos a)
per = E2['degraus_por_giro']; RM = 0.17; RR = E2r - 0.05
SP_CELL = 0.2
def sp_key(x, z):
    dx, dz = x - e2w[0], z - e2w[1]; r = math.hypot(dx, dz)
    if r < RM or r > RR: return None
    a = (math.atan2(dx, dz) - a0 + math.pi / per) % (2 * math.pi)   # degrau 0 centrado no sul
    return int(a / (2 * math.pi / per))
spiral_out = []
for s_ in range(n_st):
    top = rise * (s_ + 1); kk = s_ % per
    g = raster(lambda x, z: 1 if sp_key(x, z) == kk else None, e2w[0] - RR, e2w[0] + RR, e2w[1] - RR, e2w[1] + RR, SP_CELL)
    for u0, v0, u1, v1, k in merge(*g, SP_CELL):
        a = G(u0, v0); b = G(u1, v1)
        AABB.append([a[0], r3(top - .22), a[1], b[0], r3(top), b[1], 'spiral'])
SPIRAL = {'x': E2g[0], 'z': E2g[1], 'r': RR, 'rm': RM, 'n': n_st, 'per': per, 'a0': r3(a0), 'rise': r3(rise), 'y0': 0.0}
AABB.append([r3(E2g[0] - RM), 0.0, r3(E2g[1] - RM), r3(E2g[0] + RM), 9.0, r3(E2g[1] + RM), 'mast'])

# ---------------- poço X1: apoios de salto ----------------
ap = X1['apoios_y_m']        # [1,1.8,...,7.05,8]; o último é o piso do 2º andar
SUP = 1.4; m = SUP / 2
# lado do poço com piso do 2º andar (o último apoio encosta nele)
sides = {'S': ((X1u0 + X1u1) / 2, X1v1 + .4), 'N': ((X1u0 + X1u1) / 2, X1v0 - .4), 'L': (X1u1 + .4, (X1v0 + X1v1) / 2), 'O': (X1u0 - .4, (X1v0 + X1v1) / 2)}
okside = [k for k, (u, v) in sides.items() if in_piso('V2', u, v)]
# perímetro (sentido horário na planta) a partir do canto; s = comprimento ao longo do caminho dos centros
P0 = [(X1u0 + m, X1v0 + m), (X1u1 - m, X1v0 + m), (X1u1 - m, X1v1 - m), (X1u0 + m, X1v1 - m)]
seglen = [math.hypot(P0[(i + 1) % 4][0] - P0[i][0], P0[(i + 1) % 4][1] - P0[i][1]) for i in range(4)]
per_len = sum(seglen)
def at_s(s):
    s %= per_len
    for i in range(4):
        if s <= seglen[i]:
            a, b = P0[i], P0[(i + 1) % 4]; t = s / seglen[i]; return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        s -= seglen[i]
    return P0[0]
# 8 apoios sem sobrepor: cantos e terços de cada lado (passo = lado/3 > largura do apoio), subindo em volta do poço
STEPX = seglen[0] / 3
nsup = len(ap) - 1
X1SUP = []
for k in range(nsup):
    u, v = at_s(k * STEPX)
    emit_rect('V1', u - m, v - m, u + m, v + m, 0.0, ap[k], 'support')
    X1SUP.append(GL('V1', u, v) + [ap[k]])
# ponto no piso do 2º andar, para fora do poço a partir do último apoio (normal do lado em que ele está)
sl = (nsup - 1) * STEPX; side_i = 0; acc_ = 0
for i_ in range(4):
    if sl <= acc_ + seglen[i_] + 1e-6: side_i = i_; break
    acc_ += seglen[i_]
a_, b_ = P0[side_i], P0[(side_i + 1) % 4]; du, dv = b_[0] - a_[0], b_[1] - a_[1]; ln = math.hypot(du, dv); on = (dv / ln, -du / ln)
cu, cv = (X1u0 + X1u1) / 2, (X1v0 + X1v1) / 2; lu_, lv_ = at_s(sl)
if (lu_ - cu) * on[0] + (lv_ - cv) * on[1] < 0: on = (-on[0], -on[1])
target = 'lado %d' % side_i
X1TOP = GL('V2', lu_ + on[0] * 1.5, lv_ + on[1] * 1.5) + [8.0]
s_last = 0.0
X1g = GL('V1', (X1u0 + X1u1) / 2, (X1v0 + X1v1) / 2)

# ---------------- duto D1: grelhas ----------------
GRT = [GL('V1', g[0], g[1]) + [0.0, r3(0 - C['D1']['cota'])] for g in GRATES]   # x,z,y do piso de cima, profundidade

# ---------------- barreiras de preparação ----------------
BARS = []
for L, c in C.items():
    for b in c['barreiras']:
        pts = [G(p[0], p[2]) for p in b['mundo_xyz']]
        BARS.append({'id': b['id'], 'eq': b['equipe'], 'pts': pts, 'y': r3(b['mundo_xyz'][0][1]), 'h': r3(b['altura_m']), 'L': L})

# ---------------- portais ----------------
def nrm_w(L, n):
    if C[L]['giro_planta']: return [r3((n[0] + n[1]) * S2), r3((n[1] - n[0]) * S2)]
    return [n[0], n[1]]
PORT = []
for p in D['portais']:
    de, para = p['de'], p['para']
    e = p['entrada_mundo_xyz']; ch = p['chegada_mundo_xyz']; ns = nrm_w(para, p['normal_saida']); ne = nrm_w(de, p['normal'])
    PORT.append({'id': p['id'], 'ent': G(e[0], e[2]) + [r3(e[1])], 'n': ne, 'dest': G(ch[0], ch[2]) + [r3(ch[1])], 'face': ns,
                 'w': p['largura'], 'h': p['altura'], 'd': p['profundidade'], 'prep': p['preparacao'], 'cor': p['cor'], 'volta': 0})
    if p['sentido'] != 'ida':
        rt = W(para, *p['retorno']); vt = p['volta_mundo_xyz']
        PORT.append({'id': p['id'], 'ent': G(*rt) + [r3(C[para]['cota'])], 'n': ns, 'dest': G(vt[0], vt[2]) + [r3(vt[1])], 'face': ne,
                     'w': p['largura'], 'h': p['altura'], 'd': p['profundidade'], 'prep': p['preparacao'], 'cor': p['cor'], 'volta': 1})

# ---------------- varanda ----------------
V = D['varanda']; md = V['madeira']; ab = V['abertura']
vx = md['vao_x']; vz0, vz1 = md['vao_z']; ez0, ez1 = md['eixo_xz'][0][1], md['eixo_xz'][1][1]; th = md['espessura_m']; hv = md['altura_m']
def vrect(u0, v0, u1, v1, y0, y1, kind):
    cx, cz = GL('V2', (u0 + u1) / 2, (v0 + v1) / 2)
    return [cx, cz, r3(ROT['V2']), r3((u1 - u0) / 2), r3((v1 - v0) / 2), r3(y0), r3(y1), kind]
VAR = {
    'metal': [vrect(vx - th / 2, ez0, vx + th / 2, vz0, 8, 12.7, 'wallV'), vrect(vx - th / 2, vz1, vx + th / 2, ez1, 8, 12.7, 'wallV'),
              vrect(vx - th / 2, vz0, vx + th / 2, vz1, 8 + hv, 12.7, 'wallV')],
    'tabua': vrect(vx - th / 2, vz0, vx + th / 2, vz1, 8, 8 + hv - .01, 'board'),
    'hits': md['impactos_teste'],
}
(a1, b1), (a2, b2) = ab['eixo_xz']; nseg = len(ab['mureta_alturas_m'])
mur = []
for i, hh in enumerate(ab['mureta_alturas_m']):
    t0, t1 = i / nseg, (i + 1) / nseg
    pa = W('V2', a1 + (a2 - a1) * t0, b1 + (b2 - b1) * t0); pb = W('V2', a1 + (a2 - a1) * t1, b1 + (b2 - b1) * t1)
    mur.append(G(*pa) + G(*pb) + [hh])
VAR['mureta'] = mur
pa = W('V2', a1, b1); pb = W('V2', a2, b2)
VAR['abertura'] = G(*pa) + G(*pb)
VAR['botao'] = G(V['botao']['mundo_xyz'][0], V['botao']['mundo_xyz'][2]) + [V['botao']['mundo_xyz'][1]]
VAR['alcance'] = V['botao']['alcance_m']
# normal da abertura para dentro do 2º andar (lado do piso)
mx, mz = (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2; ux, uz = pb[0] - pa[0], pb[1] - pa[1]; Lab = math.hypot(ux, uz); nx, nz = -uz / Lab, ux / Lab
if not in_piso_w('V2', mx + nx * .5, mz + nz * .5): nx, nz = -nx, -nz
VAR['nin'] = [r3(nx), r3(nz)]

# ---------------- nascimentos, alvos, nomes ----------------
SPA = [G(p[0], p[2]) for p in C['N']['nascimentos_mundo_xyz']]
SPD = [G(p[0], p[2]) for p in C['V1']['nascimentos_mundo_xyz']]
SITES = [{'n': a['id'], 'p': G(a['mundo_xyz'][0], a['mundo_xyz'][2]) + [a['mundo_xyz'][1]], 'r': a['raio']} for a in D['alvos']]
LBL = [('N', 'MOTOR', (88, 40)), ('N', 'HANGAR', (118, 36)), ('N', 'PISTA', (138, 46)), ('N', 'MEIO', (82, 52)), ('N', 'LONG', (66, 66)), ('N', 'DOCA', (100, 64)),
       ('N', 'PORTA ARROMBADA', (88, 70)), ('N', 'TÚNEL', (71, 58)), ('K1', 'K1', (100, 88)), ('B', 'B', (100.4, 99)), ('K2', 'K2', (101, 116)),
       ('V1', 'TRIAGEM', (60, 56)), ('V1', 'OFICINA', (77.5, 57)), ('V1', 'SUCATA', (72, 76)), ('V1', 'POÇO', (48, 82)), ('V1', 'LESTE', (80, 80)), ('V1', 'BRECHA', (48, 100)),
       ('V2', 'MOTOR', (48, 64)), ('V2', 'PLASMA', (62, 38)), ('V2', 'TUBOS', (76.5, 46)), ('V2', 'VARANDA', (78, 39)), ('V2', 'ELEVADOR', (40, 82)), ('V2', 'ECLUSA', (60, 82)), ('V2', 'VAPOR', (83.5, 88))]
LABELS = []
for L, n, (u, v) in LBL:
    x, z = W(L, u, v) if C[L]['giro_planta'] else (u, v)
    LABELS.append([n] + G(x, z) + [C[L]['cota']])

# ---------------- pisos para o desenho (polígonos com furos) ----------------
def ring_g(L, r):
    pts = r[:-1] if r[0] == r[-1] else r
    return [GL(L, u, v) for u, v in pts]
def square_ring(L, u, v, h): return [GL(L, u - h, v - h), GL(L, u + h, v - h), GL(L, u + h, v + h), GL(L, u - h, v + h)]
def circle_ring(L, u, v, r, n=24): return [GL(L, u + r * math.cos(a * 2 * math.pi / n), v + r * math.sin(a * 2 * math.pi / n)) for a in range(n)]
FLOORS = []
for L in ['N', 'V1', 'B', 'K1', 'K2', 'R1', 'R2', 'R3', 'R4', 'D1', 'V2', 'HM', 'HH', 'HA']:
    c = C[L]
    for p in c['piso']:
        holes = [ring_g(L, h) for h in p[1:]]
        if L == 'V1':
            holes += [square_ring(L, g[0], g[1], GH) for g in GRATES if pip(g[0], g[1], p[0])]
        if L == 'V2':
            if pip(E2c[0], E2c[1], p[0]): holes.append(circle_ring(L, E2c[0], E2c[1], E2r, 48))
            if pip((X1u0 + X1u1) / 2, (X1v0 + X1v1) / 2, p[0]): holes.append([GL(L, X1u0, X1v0), GL(L, X1u1, X1v0), GL(L, X1u1, X1v1), GL(L, X1u0, X1v1)])
        y1 = c['cota'] if L not in ('HM', 'HH', 'HA') else 4.5
        y0 = FLOOR_Y0.get(L, c['cota'] - 3.5) if L not in ('V2', 'HM', 'HH', 'HA') else (4.7 if L == 'V2' else 4.22)
        FLOORS.append({'L': L, 'e': ring_g(L, p[0]), 'h': holes, 'y': r3(y1), 'y0': r3(y0)})
RAMPS = []
for L in ('HM', 'HH', 'HA'):
    r = C[L]['rampa']; RAMPS.append({'b': G(r['base_xyz'][0], r['base_xyz'][2]), 't': G(r['topo_xyz'][0], r['topo_xyz'][2]), 'w': r['largura_m'], 'h': r['topo_xyz'][1]})

# ---------------- ligações de navegação (saltos) ----------------
def floor_y_w(x, z):
    best = None
    for L in ['N', 'K1', 'B', 'K2', 'V1', 'R1', 'R2', 'R3', 'R4']:
        if in_piso_w(L, x, z): best = C[L]['cota'] if best is None else max(best, C[L]['cota'])
    return best
LINKS = []
# travessia do B pelo eixo x = 100,4 (N -> K1 -> B -> K2 -> V1): acha as bordas e liga 0,6 m para dentro de cada uma
xs_ = 100.4; zs_ = [70 + k * .05 for k in range(int((130 - 70) / .05))]
prof = [(z, floor_y_w(xs_, z)) for z in zs_]
spans = []; cur = None
for z, y in prof:
    if y is not None:
        if cur is None: cur = [z, z]
        else: cur[1] = z
    elif cur is not None: spans.append(cur); cur = None
if cur: spans.append(cur)
for a, b in zip(spans, spans[1:]):
    LINKS.append({'a': G(xs_, a[1] - .6) + [0.0], 'b': G(xs_, b[0] + .6) + [0.0], 'j': 1})
# mirante: N -> R1 -> R2 -> R3 -> R4
mir = [('N', (91.4, 78.3)), ('R1', tuple(C['R1']['centro'])), ('R2', tuple(C['R2']['centro'])), ('R3', tuple(C['R3']['centro'])), ('R4', tuple(C['R4']['abrigo']))]
for (La, pa_), (Lb, pb_) in zip(mir, mir[1:]):
    LINKS.append({'a': G(*pa_) + [C[La]['cota']], 'b': G(*pb_) + [C[Lb]['cota']], 'j': 1})
# poço X1
prev = None
x1_in = GL('V1', (X1u0 + X1u1) / 2 + .3, (X1v0 + X1v1) / 2 + .3)
LINKS.append({'a': x1_in + [0.0], 'b': X1SUP[0], 'j': 1})
for a, b in zip(X1SUP, X1SUP[1:]): LINKS.append({'a': a, 'b': b, 'j': 1})
LINKS.append({'a': X1SUP[-1], 'b': X1TOP, 'j': 1})
# escadas H1/H3 (degrau alto demais para a grade de navegação: liga direto)
for s in STAIRS: LINKS.append({'a': s['bot'], 'b': s['top'], 'j': 0})

# ---------------- limites ----------------
allx = []; allz = []
for f in FLOORS:
    for p in f['e']: allx.append(p[0]); allz.append(p[1])
BOUNDS = [math.ceil(max(abs(min(allx)), abs(max(allx))) + 4), math.ceil(max(abs(min(allz)), abs(max(allz))) + 4)]

# ---------------- texturas da Véspera (tiradas de models/mapas/vespera.glb) ----------------
def extrai_texturas():
    f = os.path.join(RAIZ, 'models', 'mapas', 'vespera.glb')
    if not os.path.exists(f): return []
    b = open(f, 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l])
    o = 20 + l; bl = struct.unpack('<I', b[o:o + 4])[0]; bn = b[o + 8:o + 8 + bl]
    os.makedirs(os.path.join(RAIZ, 'img', 'ruptura'), exist_ok=True); feitos = []
    for im in j.get('images', []):
        if im.get('mimeType') != 'image/jpeg': continue
        bv = j['bufferViews'][im['bufferView']]; s = bv.get('byteOffset', 0)
        nome = 'Vesp_' + im['name'] + '.jpg'
        open(os.path.join(RAIZ, 'img', 'ruptura', nome), 'wb').write(bn[s:s + bv['byteLength']]); feitos.append(nome)
    return feitos
tex = extrai_texturas()

data = {
    'fonte': 'Ruptura V' + D['versao'], 'off': [OFF[0], 0, OFF[1]], 'bounds': BOUNDS,
    'aabb': AABB, 'obb': OBBS, 'walls': walls, 'rails': rail_out, 'cov': COV, 'floors': FLOORS, 'ramps': RAMPS,
    'stairs': STAIRS, 'spiral': SPIRAL, 'x1': {'c': X1g, 'sup': X1SUP, 'top': X1TOP}, 'grates': GRT,
    'bars': BARS, 'jetcol': JETCOL, 'portais': PORT, 'varanda': VAR, 'spawnAtq': SPA, 'spawnDef': SPD, 'sites': SITES, 'labels': LABELS, 'links': LINKS,
    'retorno': GL('V1', *D['preparacao']['vazio']['retorno_XZ_V1']), 'yKill': D['preparacao']['vazio']['y_eliminacao'],
}
out = os.path.join(RAIZ, 'js', 'ruptura_data.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write('/* gerado por tools/ruptura/gerar_ruptura.py a partir de tools/ruptura/Ruptura_V8.json (' + data['fonte'] + '). Não editar à mão. */\n')
    f.write('window.RUPTURA_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('caixas', len(AABB), 'giradas', len(OBBS), 'paredes', len(walls), 'corrimaos', len(rail_out), 'coberturas', len(COV), 'barreiras', len(BARS),
      'portais', len(PORT), 'ligacoes', len(LINKS), 'limites', BOUNDS, 'X1 lado', target, okside, 'texturas', tex, 'bytes', os.path.getsize(out))
print(stats)
