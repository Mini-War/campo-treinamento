# Faz o rig de um personagem do Mini War no Blender (sem Tripo).
# Uso: blender -b --python tools/rig/rig_char.py -- sold1 [--preview pose.glb]
#  1. importa o GLB otimizado (~8 mil triângulos), gira (rotZ) para a frente ficar em -Y e escala para a altura
#  2. junta vértices duplicados (costuras de UV) e corrige a topologia nas articulações (cortes em anel)
#  3. cria o esqueleto padrão (tools/rig/common.py) com as juntas medidas (tools/rig/chars.json)
#  4. pesos: Automatic Weights (heat) + correções por script (cabeça/capacete, peito, cinto e botas rígidos),
#     no máximo 4 influências por vértice, normalizado
#  5. exporta GLB com esqueleto e textura, sem animações (models/rig/<id>_rig.glb) e um relatório JSON
import bpy, bmesh, sys, os, json, math
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
NAME = argv[0]
cfg = load_cfg(NAME)
H = cfg['height']
REP = {'char': NAME}

reset()
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, cfg['src']))
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in bpy.data.objects:
    o.select_set(o in meshes)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
# tira pais vazios e aplica transformações
ob.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o != ob:
        bpy.data.objects.remove(o)
me = ob.data
REP['src_tris'] = sum(len(p.vertices) - 2 for p in me.polygons)
REP['src_verts_gltf'] = len(me.vertices)

# --- orientação e escala ---
# Método da frente: o glTF do Tripo olha para +Z (no Blender -Y). Conferência automática: as botas/pés avançam
# mais para a frente do que para trás, e o rosto/viseira fica no lado da frente. Se o personagem estiver de lado
# (Soldado 4), usar rotZ no chars.json (90 ou -90) até "toe_front" ficar maior que "toe_back".
bm = bmesh.new()
bm.from_mesh(me)
rz = math.radians(cfg.get('rotZ', 0))
if rz:
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(rz, 3, 'Z'))
xs = [v.co.x for v in bm.verts]; ys = [v.co.y for v in bm.verts]; zs = [v.co.z for v in bm.verts]
cx, cy, z0 = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)
s = H / (max(zs) - z0)
bmesh.ops.translate(bm, verts=bm.verts, vec=(-cx, -cy, -z0))
bmesh.ops.scale(bm, verts=bm.verts, vec=(s, s, s))
low = [v.co for v in bm.verts if v.co.z < 0.04 * H]
REP['front_check'] = {'toe_front_m': round(-min(c.y for c in low), 3), 'toe_back_m': round(max(c.y for c in low), 3)}

# --- juntar vértices duplicados (as UVs ficam por canto de face, não se perdem) ---
n0 = len(bm.verts)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
REP['merged_verts'] = n0 - len(bm.verts)

J = joints_m(cfg)


def seg_dir(a, b):
    return (J[b] - J[a]).normalized()


# --- topologia nas articulações ---
# Para cada articulação: plano perpendicular ao membro passando pela junta. Conta triângulos que atravessam o
# plano com arestas longas (o Decimate deixa "faixas" compridas que dobram mal) e faz cortes em anel
# (bisect) na junta e um pouco antes/depois, só nas faces do membro (cilindro em volta do eixo).
JOINTS = []
for S in ('Left', 'Right'):
    JOINTS += [
        (S + 'ForeArm', S + 'Arm', S + 'Hand', 0.085, (-1, 0, 1)),      # cotovelo: 3 cortes
        (S + 'Leg', S + 'UpLeg', S + 'Foot', 0.11, (-1, 0, 1)),        # joelho
        (S + 'Arm', S + 'Shoulder', S + 'ForeArm', 0.10, (0.5, 1.0)),   # ombro: só do lado do braço
        (S + 'UpLeg', 'Hips', S + 'Leg', 0.12, (0.4, 1.0)),            # quadril: só do lado da coxa
    ]


def joint_stats(bm, tag):
    out = {}
    for jn, a, b, rad, cuts in JOINTS:
        Pj = J[jn]
        d = ((J[jn] - J[a]).normalized() + (J[b] - J[jn]).normalized()).normalized()
        n, long_, mx = 0, 0, 0.0
        for f in bm.faces:
            c = f.calc_center_median()
            r = c - Pj
            t = r.dot(d)
            if abs(t) > rad or (r - d * t).length > rad * 1.3:
                continue
            ds = [(v.co - Pj).dot(d) for v in f.verts]
            if min(ds) < 0 < max(ds):
                n += 1
                L = max(e.calc_length() for e in f.edges)
                mx = max(mx, L)
                if L > rad * 0.9:
                    long_ += 1
        out[jn] = {'tris_crossing': n, 'long_crossing': long_, 'max_edge_m': round(mx, 3)}
    REP['joints_' + tag] = out


joint_stats(bm, 'before')
bmesh.ops.triangulate(bm, faces=bm.faces)
for jn, a, b, rad, cuts in JOINTS:
    Pj = J[jn]
    d = ((J[jn] - J[a]).normalized() + (J[b] - J[jn]).normalized()).normalized()
    step = rad * 0.45
    for k in cuts:
        co = Pj + d * (k * step)
        faces = []
        for f in bm.faces:
            ok = True
            for v in f.verts:
                r = v.co - Pj
                t = r.dot(d)
                if abs(t) > rad * 1.6 or (r - d * t).length > rad * 1.2:
                    ok = False
                    break
            if ok:
                faces.append(f)
        if not faces:
            continue
        geom = list({e for f in faces for e in f.edges}) + faces + list({v for f in faces for v in f.verts})
        bmesh.ops.bisect_plane(bm, geom=geom, dist=0.002, plane_co=co, plane_no=d)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
joint_stats(bm, 'after')
bm.to_mesh(me)
bm.free()
me.update()
REP['tris'] = len(me.polygons)
# normais suaves com quinas acima de 55° marcadas (igual ao smoothNormals do jogo)
for p in me.polygons:
    p.use_smooth = True
if hasattr(me, 'use_auto_smooth'):
    me.use_auto_smooth = True
    me.auto_smooth_angle = math.radians(55)
if me.has_custom_normals:
    bpy.context.view_layer.objects.active = ob
    bpy.ops.mesh.customdata_custom_splitnormals_clear()

# --- esqueleto ---
arm = build_armature(cfg)
bpy.ops.object.select_all(action='DESELECT')
ob.select_set(True)
arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
vg = {g.name: g for g in ob.vertex_groups}
for bn in DEFORM:
    if bn not in vg:
        vg[bn] = ob.vertex_groups.new(name=bn)
gidx = {g.index: g.name for g in ob.vertex_groups}

# --- correções de peso por script ---
R = cfg['rigid']
TORSO = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']
# perfil rígido do tronco em altura: trechos com o mesmo osso = placa rígida; entre eles, rampa curta
cz = [(R['belt_z'][0], 'Hips'), (R['belt_z'][1], 'Hips'), ((R['belt_z'][1] + R['chest_z'][0]) / 2 - 0.02, 'Spine'),
      ((R['belt_z'][1] + R['chest_z'][0]) / 2 + 0.02, 'Spine1'), (R['chest_z'][0], 'Spine2'), (R['chest_z'][1], 'Spine2'),
      (R['neck_z'] + 0.008, 'Neck'), (R['head_z'], 'Head')]
cz = [(z * H, b) for z, b in cz]


def torso_profile(z):
    if z <= cz[0][0]:
        return {cz[0][1]: 1.0}
    for (za, ba), (zb, bb) in zip(cz, cz[1:]):
        if z <= zb:
            t = (z - za) / max(1e-6, zb - za)
            t = t * t * (3 - 2 * t)
            w = {}
            w[ba] = w.get(ba, 0) + 1 - t
            w[bb] = w.get(bb, 0) + t
            return w
    return {cz[-1][1]: 1.0}


def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


stats = {'zero_weight_fixed': 0, 'head_rigid': 0, 'boot_rigid': 0}
ankle = J['LeftFoot'].z
toe_y = J['LeftToeBase'].y
for v in me.vertices:
    w = {}
    for g in v.groups:
        n = gidx[g.group]
        if n in DEFORM and g.weight > 0:
            w[n] = w.get(n, 0) + g.weight
    co = v.co
    side = 'Left' if co.x > 0 else 'Right'
    tot = sum(w.values())
    if tot < 1e-4:
        # o heat falhou neste vértice: osso mais próximo (distância ao segmento)
        best, bd = None, 1e9
        for bn, par, h, t in BONES:
            a, b = J[h], J[t]
            ab = b - a
            k = max(0, min(1, (co - a).dot(ab) / ab.length_squared))
            dd = (co - (a + ab * k)).length
            if dd < bd:
                best, bd = bn, dd
        w = {best: 1.0}
        stats['zero_weight_fixed'] += 1
        tot = 1.0
    w = {k: x / tot for k, x in w.items()}
    z = co.z
    if z >= R['head_z'] * H:
        # capacete / cabeça: rígido, 100% no osso Head
        w = {'Head': 1.0}
        stats['head_rigid'] += 1
    elif z <= ankle + 0.03 and abs(co.x) > 0.02 and sum(x for k, x in w.items() if 'Leg' in k or 'Foot' in k or 'Toe' in k) > 0.5:
        # botas rígidas: pé + ponta (dobra só na linha dos dedos); canela só no cano da bota
        up = smooth(ankle - 0.01, ankle + 0.03, z)
        toe = smooth(toe_y + 0.02, toe_y - 0.02, co.y) * (1 - smooth(0.05, 0.09, z))
        w = {side + 'Leg': up, side + 'Foot': (1 - up) * (1 - toe), side + 'ToeBase': (1 - up) * toe}
        stats['boot_rigid'] += 1
    else:
        tw = sum(x for k, x in w.items() if k in TORSO)
        if tw > 0.02 and z < R['head_z'] * H:
            # tronco: mantém a parte dos braços/pernas que o heat calculou e reparte o resto pelo perfil rígido
            prof = torso_profile(z)
            w = {k: x for k, x in w.items() if k not in TORSO}
            for k, x in prof.items():
                w[k] = w.get(k, 0) + x * tw
    # no máximo 4 influências, normalizado
    items = sorted(((k, x) for k, x in w.items() if x > 0.01), key=lambda kv: -kv[1])[:4]
    s_ = sum(x for k, x in items) or 1
    for g in list(v.groups):
        vg[gidx[g.group]].remove([v.index])
    for k, x in items:
        vg[k].add([v.index], x / s_, 'REPLACE')
REP['weights'] = stats
mx_inf = max(len(v.groups) for v in me.vertices)
REP['max_influences'] = mx_inf
REP['bones'] = len(arm.data.bones)
REP['bone_names'] = [b.name for b in arm.data.bones]

# --- exportar ---
out = os.path.join(ROOT, cfg['out'])
os.makedirs(os.path.dirname(out), exist_ok=True)
ob.name = NAME
me.name = NAME
arm.name = NAME + '_rig'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=False,
                          export_skins=True, export_influence_nb=4, export_all_influences=False, export_def_bones=False,
                          export_yup=True, export_apply=False, export_texcoords=True, export_normals=True,
                          export_tangents=False, export_materials='EXPORT', export_image_format='AUTO')
REP['out'] = cfg['out']
REP['size_bytes'] = os.path.getsize(out)
with open(out.replace('.glb', '_info.json'), 'w') as f:
    json.dump(REP, f, indent=1)
print('RIG_REPORT', json.dumps(REP))
# arquivo .blend para inspeção (fora do repositório)
if len(argv) > 2 and argv[1] == '--blend':
    bpy.ops.wm.save_as_mainfile(filepath=argv[2])
