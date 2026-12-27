# Biblioteca de animações compartilhada do Mini War (models/rig/anims_padrao.glb).
# Uso: blender -b --python tools/rig/make_anims.py -- <ual1.glb> <ual2.glb>
#
# Fonte: Quaternius "Universal Animation Library" 1 e 2, versão Standard gratuita (licença CC0 1.0),
# https://quaternius.com/packs/universalanimationlibrary.html e .../universalanimationlibrary2.html
# (os arquivos UAL1_Standard.glb / UAL2_Standard.glb são os da distribuição oficial gratuita).
#
# Como funciona o retarget (cópia do movimento para o nosso esqueleto, que tem outras proporções):
#   para cada osso, rotação no mundo do alvo = R_fonte(t) * R_fonte_repouso^-1 * C * R_alvo_repouso
#   (C alinha a direção do osso em repouso: a fonte está em T e os nossos bonecos em A). Só rotações são
#   copiadas; o quadril (Hips) também move, escalado pela altura da perna. Depois, por script:
#   - braços nunca entram no corpo largo dos chibis (abertura mínima de 28° quando apontam para baixo)
#   - clipes de lado (L/R) e de costas (B) derivados da corrida/andar/agachado de frente
#   - poses feitas por script: segurar fuzil (com IK de dois ossos), pistola, recarga do fuzil, tiro,
#     jetpack (5 variações), frear e arrancar, deitado e rastejando
# Todas as rotações ficam nas convenções do esqueleto padrão (tools/rig/common.py), então os mesmos clipes
# servem para todos os personagens com esse esqueleto.
import bpy, sys, os, json, math
from mathutils import Vector, Matrix, Quaternion
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

argv = sys.argv[sys.argv.index('--') + 1:]
UAL1, UAL2 = argv[0], argv[1]
FPS_SRC, FPS = 24, 30
OUT = os.path.join(ROOT, 'models', 'rig', 'anims_padrao_raw.glb')

reset()
bpy.context.scene.render.fps = FPS_SRC


def import_src(path, tag):
    before = set(bpy.data.objects)
    acts0 = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    arm = [o for o in new if o.type == 'ARMATURE'][0]
    for o in new:
        if o.type != 'ARMATURE':
            bpy.data.objects.remove(o)
    arm.name = tag
    acts = {}
    for a in bpy.data.actions:
        if a not in acts0:
            acts[a.name.rsplit('_Armature', 1)[0]] = a
    return arm, acts


SRC = {}
for path, tag in ((UAL1, 'ual1'), (UAL2, 'ual2')):
    SRC[tag] = import_src(path, tag)

cfg = load_cfg('sold1')
TA = build_armature(cfg, 'Armature')
TB = TA.data.bones
ORDER = DEFORM
PARENT = {b[0]: b[1] for b in BONES}
CHILD = {b: [c for c in ORDER if PARENT[c] == b] for b in ORDER}
Rt = {b: TB[b].matrix_local.to_quaternion() for b in ORDER}
RH = {b: TB[b].head_local.copy() for b in ORDER}
TDIR = {b: (TB[b].tail_local - TB[b].head_local).normalized() for b in ORDER}


def subtree(b):
    out = [b]
    for c in CHILD[b]:
        out += subtree(c)
    return out


SUB = {b: subtree(b) for b in ORDER}
INV_MAP = {v: k for k, v in UAL_MAP.items()}


# ---------- frames: {'W': {bone: Quaternion mundo}, 'hips': Vector} ----------
def positions(fr):
    P = {}
    for b in ORDER:
        p = PARENT[b]
        if p is None:
            P[b] = fr['hips'].copy()
        else:
            d = fr['W'][p] @ Rt[p].inverted()
            P[b] = P[p] + d @ (RH[b] - RH[p])
    return P


def rot(fr, bone, axis, deg):
    """gira o osso (e tudo o que vem depois dele) em torno de um eixo do mundo (X esq, Y trás, Z cima)"""
    q = Quaternion(Vector(axis).normalized(), math.radians(deg))
    for b in SUB[bone]:
        fr['W'][b] = q @ fr['W'][b]
    if bone == 'Hips':
        pass


def rotq(fr, bone, q):
    for b in SUB[bone]:
        fr['W'][b] = q @ fr['W'][b]


def copyf(fr):
    return {'W': {k: v.copy() for k, v in fr['W'].items()}, 'hips': fr['hips'].copy()}


def bone_dir(fr, b):
    return (fr['W'][b] @ Rt[b].inverted()) @ TDIR[b]


def ik2(fr, upper, lower, end, target, pole):
    """IK de dois ossos: põe a cabeça de 'end' (punho) no alvo, cotovelo para o lado do 'pole'"""
    P = positions(fr)
    S = P[upper]
    a = (RH[lower] - RH[upper]).length
    b = (RH[end] - RH[lower]).length
    T = Vector(target)
    d = T - S
    L = max(0.02, min(a + b - 1e-3, d.length))
    u = d.normalized()
    v = Vector(pole) - u * Vector(pole).dot(u)
    v.normalize()
    ca = (a * a + L * L - b * b) / (2 * a * L)
    ca = max(-1, min(1, ca))
    E = S + u * (a * ca) + v * (a * math.sqrt(1 - ca * ca))
    cur = P[lower] - S
    rotq(fr, upper, cur.rotation_difference(E - S))
    P = positions(fr)
    cur = P[end] - P[lower]
    W = S + u * L
    rotq(fr, lower, cur.rotation_difference(W - P[lower]))


# ---------- retarget ----------
def src_rest(arm):
    R, D, Hd = {}, {}, {}
    for sb, tb in UAL_MAP.items():
        bone = arm.data.bones[sb]
        R[tb] = (arm.matrix_world @ bone.matrix_local).to_quaternion()
        D[tb] = (arm.matrix_world.to_3x3() @ (bone.tail_local - bone.head_local)).normalized()
        Hd[tb] = arm.matrix_world @ bone.head_local
    return R, D, Hd


def retarget(tag, name, t0=None, t1=None, inplace=False):
    arm, acts = SRC[tag]
    act = acts[name]
    arm.animation_data.action = act
    R0, D0, H0 = src_rest(arm)
    C = {}
    for b in ORDER:
        C[b] = Quaternion() if b in ('Hips',) else TDIR[b].rotation_difference(D0[b])
    k = RH['LeftUpLeg'].z / H0['LeftUpLeg'].z
    f0, f1 = act.frame_range
    dur = (f1 - f0) / FPS_SRC
    ta = t0 if t0 is not None else 0
    tb = t1 if t1 is not None else dur
    n = max(2, int(round((tb - ta) * FPS)) + 1)
    frames = []
    for i in range(n):
        t = ta + (tb - ta) * i / (n - 1)
        fr = f0 + t * FPS_SRC
        bpy.context.scene.frame_set(int(math.floor(fr)), subframe=fr - math.floor(fr))
        W = {}
        for sb, b in UAL_MAP.items():
            pb = arm.pose.bones[sb]
            S = (arm.matrix_world @ pb.matrix).to_quaternion()
            W[b] = S @ R0[b].inverted() @ C[b] @ Rt[b]
        ph = arm.matrix_world @ arm.pose.bones['pelvis'].head
        hips = RH['Hips'] + (ph - H0['Hips']) * k
        frames.append({'W': W, 'hips': hips})
    if inplace:
        # tira o deslocamento horizontal (fica no lugar) e deixa o começo e o fim iguais
        a, z = frames[0]['hips'], frames[-1]['hips']
        for i, fr in enumerate(frames):
            s = i / (len(frames) - 1)
            fr['hips'].x -= a.x + (z.x - a.x) * s - RH['Hips'].x
            fr['hips'].y -= a.y + (z.y - a.y) * s - RH['Hips'].y
    return frames


def arm_floor(frames, floor=28):
    for fr in frames:
        for side, sg in (('Left', 1), ('Right', -1)):
            d = bone_dir(fr, side + 'Arm')
            if d.z > -0.25:
                continue
            out = d.x * sg
            ang = math.degrees(math.atan2(out, -d.z))
            if ang < floor:
                blend = min(1, (-d.z - 0.25) / 0.3)
                rot(fr, side + 'Arm', (0, 1, 0), -sg * (floor - ang) * blend)


def loop_fix(frames):
    # garante emenda perfeita no loop (último quadro = primeiro), distribuindo a diferença
    first, last = frames[0], frames[-1]
    n = len(frames) - 1
    for b in ORDER:
        qa, qb = first['W'][b], last['W'][b]
        if qa.dot(qb) < 0:
            qb = -qb
        diff = qa @ qb.inverted()
        for i, fr in enumerate(frames):
            s = i / n
            fr['W'][b] = Quaternion().slerp(diff, s) @ fr['W'][b]
    dh = first['hips'] - last['hips']
    for i, fr in enumerate(frames):
        fr['hips'] = fr['hips'] + dh * (i / n)


def strafe(frames, side):
    """lado: quadril e pernas giram para o lado do movimento, o tronco continua de frente"""
    sg = 1 if side == 'L' else -1
    out = []
    for fr in frames:
        g = copyf(fr)
        rot(g, 'Hips', (0, 0, 1), 32 * sg)
        rot(g, 'Spine', (0, 0, 1), -32 * sg)
        for s in ('Left', 'Right'):
            rot(g, s + 'UpLeg', (0, 0, 1), 40 * sg)
        # corpo inclina um pouco para dentro do movimento
        rot(g, 'Hips', (0, 1, 0), 4 * sg)
        out.append(g)
    return out


def backward(frames):
    out = [copyf(f) for f in reversed(frames)]
    for g in out:
        rot(g, 'Spine', (1, 0, 0), -4)
    return out


# ---------- poses feitas por script ----------
idle = retarget('ual1', 'Idle_Loop', inplace=True)
arm_floor(idle)
BASE = copyf(idle[0])


def hold_pose(kind, fr=None):
    """parte de cima segurando arma (fuzil/pistola), com IK de dois ossos nos braços"""
    g = copyf(fr or BASE)
    P = positions(g)
    sh = P['LeftArm'].z
    if kind == 'rifle':
        rot(g, 'Spine1', (0, 0, 1), -10)
        rot(g, 'Spine2', (0, 0, 1), -12)
        rot(g, 'Neck', (0, 0, 1), 12)
        rot(g, 'Head', (0, 0, 1), 10)
        rot(g, 'LeftShoulder', (0, 0, 1), -14)
        ik2(g, 'RightArm', 'RightForeArm', 'RightHand', (-0.22, -0.24, sh - 0.13), (-0.6, 0.5, -0.6))
        ik2(g, 'LeftArm', 'LeftForeArm', 'LeftHand', (-0.06, -0.36, sh - 0.10), (0.7, 0.1, -0.7))
    else:  # pistola: braços para a frente, mãos juntas na altura do peito
        rot(g, 'Spine2', (0, 0, 1), -6)
        rot(g, 'Head', (0, 0, 1), 6)
        rot(g, 'LeftShoulder', (0, 0, 1), -16)
        rot(g, 'RightShoulder', (0, 0, 1), 10)
        ik2(g, 'RightArm', 'RightForeArm', 'RightHand', (-0.13, -0.36, sh - 0.06), (-0.7, 0.4, -0.6))
        ik2(g, 'LeftArm', 'LeftForeArm', 'LeftHand', (-0.02, -0.36, sh - 0.08), (0.7, 0.3, -0.6))
    # mãos alinhadas com o antebraço, um pouco para dentro
    rot(g, 'RightHand', (0, 0, 1), 15)
    rot(g, 'LeftHand', (0, 0, 1), -20)
    return g


def breathe(pose, dur=3.0, amp=1.0):
    """respiração: peito sobe e desce de leve, ombros acompanham"""
    n = int(dur * FPS) + 1
    out = []
    for i in range(n):
        s = math.sin(2 * math.pi * i / (n - 1))
        g = copyf(pose)
        rot(g, 'Spine1', (1, 0, 0), -1.2 * s * amp)
        rot(g, 'Spine2', (1, 0, 0), -1.0 * s * amp)
        rot(g, 'Neck', (1, 0, 0), 2.0 * s * amp)
        out.append(g)
    return out


def keys_to_frames(keys, dur, base):
    """keys: lista de (tempo 0..1, função que edita uma cópia da base); interpola com suavização"""
    n = int(round(dur * FPS)) + 1
    poses = []
    for t, fn in keys:
        g = copyf(base)
        fn(g)
        poses.append((t, g))
    out = []
    for i in range(n):
        t = i / (n - 1)
        for j in range(len(poses) - 1):
            if poses[j][0] <= t <= poses[j + 1][0]:
                break
        (ta, A), (tb, B) = poses[j], poses[j + 1]
        s = (t - ta) / max(1e-6, tb - ta)
        s = s * s * (3 - 2 * s)
        g = {'W': {}, 'hips': A['hips'].lerp(B['hips'], s)}
        for b in ORDER:
            qa, qb = A['W'][b], B['W'][b]
            if qa.dot(qb) < 0:
                qb = -qb
            g['W'][b] = qa.slerp(qb, s)
        out.append(g)
    return out


CLIPS = {}
META = {}


def add(name, frames, loop=False, layer='full', stride=None):
    CLIPS[name] = frames
    META[name] = {'loop': loop, 'layer': layer, 'dur': round((len(frames) - 1) / FPS, 4)}
    if stride:
        META[name]['speed'], META[name]['ph0'] = stride


def stride_speed(frames, axis, sign):
    """velocidade (m/s) em que os pés não escorregam (2 passos por ciclo, passo = alcance do pé no eixo do
    movimento) e fase 0..1 em que o pé esquerdo está mais à frente no sentido do movimento (sincroniza misturas)"""
    rng = 0
    for s in ('Left', 'Right'):
        vals = [positions(f)[s + 'Foot'][axis] for f in frames]
        rng = max(rng, max(vals) - min(vals))
    lv = [positions(f)['LeftFoot'][axis] * sign for f in frames[:-1]]
    ph0 = lv.index(max(lv)) / (len(frames) - 1)
    dur = (len(frames) - 1) / FPS
    return (round(2 * rng / dur, 3), round(ph0, 4))


def exaggerate(frames, bones, k):
    """aumenta a amplitude das passadas (giro local em relação à pose parada) — passada maior na corrida rápida"""
    for fr in frames:
        for b in bones:
            p = PARENT[b]
            loc = fr['W'][p].inverted() @ fr['W'][b]
            base = BASE['W'][p].inverted() @ BASE['W'][b]
            d = base.inverted() @ loc
            ax, ang = d.to_axis_angle()
            nl = base @ Quaternion(ax, ang * k)
            q = fr['W'][p] @ nl
            rotq(fr, b, q @ fr['W'][b].inverted())


# ---------- locomoção ----------
add('Idle', idle, loop=True)
for src, nm in (('Walk_Loop', 'Walk'), ('Jog_Fwd_Loop', 'Jog')):
    F = retarget('ual1', src, inplace=True)
    arm_floor(F)
    loop_fix(F)
    add(nm + '_F', F, True, 'lower', stride_speed(F, 1, -1))
    B = backward(F)
    add(nm + '_B', B, True, 'lower', stride_speed(B, 1, 1))
    for sd in ('L', 'R'):
        S_ = strafe(F, sd)
        add(nm + '_' + sd, S_, True, 'lower', stride_speed(S_, 0, 1 if sd == 'L' else -1))
SP = retarget('ual1', 'Sprint_Loop', inplace=True)
arm_floor(SP)
exaggerate(SP, ['LeftUpLeg', 'RightUpLeg'], 1.35)
loop_fix(SP)
add('Sprint_F', SP, True, 'lower', stride_speed(SP, 1, -1))


def upright(frames, deg, head=0):
    """endireita a coluna (cabeça grande dos chibis fica "olhando para o chão" no agachado da captura)"""
    for g in frames:
        rot(g, 'Spine', (1, 0, 0), -deg)
        if head:
            rot(g, 'Neck', (1, 0, 0), -head)


CI = retarget('ual1', 'Crouch_Idle_Loop', inplace=True)
arm_floor(CI)
upright(CI, 16, 6)
loop_fix(CI)
add('Crouch_Idle', CI, True, 'lower')
CF = retarget('ual1', 'Crouch_Fwd_Loop', inplace=True)
arm_floor(CF)
upright(CF, 18, 6)
loop_fix(CF)
add('Crouch_F', CF, True, 'lower', stride_speed(CF, 1, -1))
CB = backward(CF)
add('Crouch_B', CB, True, 'lower', stride_speed(CB, 1, 1))
for sd in ('L', 'R'):
    S_ = strafe(CF, sd)
    add('Crouch_' + sd, S_, True, 'lower', stride_speed(S_, 0, 1 if sd == 'L' else -1))
# pulo: começa já na flexão dos joelhos (o pulo do jogo sai na hora), sobe, fica no ar e aterrissa
JS = retarget('ual1', 'Jump_Start', t0=0.0, t1=1.0, inplace=True)
arm_floor(JS)
add('Jump_Start', JS, False, 'lower')
JL = retarget('ual1', 'Jump_Loop', inplace=True)
arm_floor(JL)
loop_fix(JL)
add('Jump_Loop', JL, True, 'lower')
JD = retarget('ual1', 'Jump_Land', inplace=True)
arm_floor(JD)
add('Jump_Land', JD, False, 'lower')
# deslize com uma perna estendida (UAL2)
SS = retarget('ual2', 'Slide_Start', inplace=True)
add('Slide_Start', SS, False, 'lower')
SL = retarget('ual2', 'Slide_Loop', inplace=True)
loop_fix(SL)
add('Slide', SL, True, 'lower')
DE = retarget('ual1', 'Death01')
arm_floor(DE)
for g in DE:  # chibi deitado é mais grosso que o manequim: o quadril não afunda no chão
    g['hips'].z = max(g['hips'].z, 0.24)
add('Death', DE, False, 'full')
HI = retarget('ual1', 'Hit_Chest')
add('Hit', HI, False, 'upper')
RO = retarget('ual1', 'Roll', inplace=True)
add('Roll', RO, False, 'full')


# jetpack: pernas soltas, balançando; variações para a direção (frente, trás, lados)
def jet(dirn):
    def mk(ph):
        def f(g):
            sw = math.sin(ph * 2 * math.pi)
            # pernas soltas: coxas um pouco à frente, joelhos dobrados, pés apontando para baixo
            for s, sg, off in (('Left', 1, 0), ('Right', -1, 0.5)):
                w = math.sin((ph + off) * 2 * math.pi)
                fw, kn, ab = -18 + 6 * w, 38 - 8 * w, 4
                if dirn == 'F':
                    fw, kn = 22 + 5 * w, 55 - 6 * w        # pernas para trás
                elif dirn == 'B':
                    fw, kn = -42 + 5 * w, 22 - 5 * w       # pernas para a frente
                elif dirn in ('L', 'R'):
                    lat = 1 if dirn == 'L' else -1
                    ab = -lat * sg * 16 + 4               # pernas balançam para o lado contrário
                    fw, kn = -12 + 5 * w, 40 - 6 * w
                rot(g, s + 'UpLeg', (1, 0, 0), fw)
                rot(g, s + 'UpLeg', (0, 1, 0), -sg * ab)
                rot(g, s + 'Leg', (1, 0, 0), kn)
                rot(g, s + 'Foot', (1, 0, 0), 25)
            g['hips'] = g['hips'] + Vector((0, 0, 0.015 * sw))
        return f
    keys = [(i / 4, mk(i / 4)) for i in range(5)]
    return keys_to_frames(keys, 1.6, BASE)


for d in ('Idle', 'F', 'B', 'L', 'R'):
    fr = jet(d)
    loop_fix(fr)
    add('Jet_' + d, fr, True, 'lower')


# frear (para de correr: uma perna à frente firma, quadril baixa e o corpo vai para trás) e arrancar
def brake_pose(g):
    rot(g, 'LeftUpLeg', (1, 0, 0), -38)
    rot(g, 'LeftLeg', (1, 0, 0), 20)
    rot(g, 'LeftFoot', (1, 0, 0), -15)
    rot(g, 'RightUpLeg', (1, 0, 0), 18)
    rot(g, 'RightLeg', (1, 0, 0), 42)
    rot(g, 'Spine', (1, 0, 0), -10)
    g['hips'] = g['hips'] + Vector((0, 0.03, -0.07))


def brake_mid(g):
    rot(g, 'LeftUpLeg', (1, 0, 0), -20)
    rot(g, 'LeftLeg', (1, 0, 0), 22)
    rot(g, 'RightUpLeg', (1, 0, 0), 5)
    rot(g, 'RightLeg', (1, 0, 0), 25)
    rot(g, 'Spine', (1, 0, 0), -4)
    g['hips'] = g['hips'] + Vector((0, 0.01, -0.045))


add('Stop', keys_to_frames([(0, lambda g: None), (0.25, brake_pose), (0.6, brake_mid), (1, lambda g: None)], 0.5, BASE), False, 'lower')


def push_pose(g):
    rot(g, 'Spine', (1, 0, 0), 14)
    rot(g, 'RightUpLeg', (1, 0, 0), 30)
    rot(g, 'RightLeg', (1, 0, 0), 25)
    rot(g, 'RightFoot', (1, 0, 0), 25)
    rot(g, 'LeftUpLeg', (1, 0, 0), -42)
    rot(g, 'LeftLeg', (1, 0, 0), 60)
    g['hips'] = g['hips'] + Vector((0, -0.03, -0.05))


add('Start', keys_to_frames([(0, lambda g: None), (0.45, push_pose), (1, lambda g: None)], 0.35, BASE), False, 'lower')


# deitado (o jogo gira o corpo 90°; aqui a pose é "em pé"): pernas esticadas, braços para a frente da cabeça
def prone(ph):
    def f(g):
        w = math.sin(ph * 2 * math.pi)
        for s, sg in (('Left', 1), ('Right', -1)):
            rot(g, s + 'UpLeg', (0, 1, 0), -sg * 6)
            rot(g, s + 'UpLeg', (1, 0, 0), -10 * w * sg)
            rot(g, s + 'Leg', (1, 0, 0), 15 + 12 * max(0, w * sg))
            rot(g, s + 'Foot', (1, 0, 0), 40)
        rot(g, 'Head', (1, 0, 0), -45)
        rot(g, 'Neck', (1, 0, 0), -15)
    return f


add('Prone_Idle', keys_to_frames([(0, prone(0)), (1, prone(0))], 1.0, BASE), True, 'lower')
pc = keys_to_frames([(i / 4, prone(i / 4)) for i in range(5)], 1.2, BASE)
loop_fix(pc)
add('Prone_Crawl', pc, True, 'lower', (1.2, 0))

# ---------- parte de cima (tronco e braços) ----------
RIFLE = hold_pose('rifle')
PISTOL = hold_pose('pistol')
add('Rifle_Hold', breathe(RIFLE), True, 'upper')
add('Pistol_Hold', breathe(PISTOL), True, 'upper')


def recoil(pose, amt):
    def f(g):
        rot(g, 'Spine2', (1, 0, 0), -4 * amt)
        rot(g, 'RightArm', (1, 0, 0), -9 * amt)
        rot(g, 'LeftArm', (1, 0, 0), -6 * amt)
        rot(g, 'RightHand', (1, 0, 0), -10 * amt)
        rot(g, 'Head', (1, 0, 0), 2 * amt)
    return f


add('Rifle_Shoot', keys_to_frames([(0, lambda g: None), (0.15, recoil(RIFLE, 1)), (1, lambda g: None)], 0.25, RIFLE), False, 'upper')
add('Pistol_Shoot', keys_to_frames([(0, lambda g: None), (0.15, recoil(PISTOL, 1.3)), (1, lambda g: None)], 0.25, PISTOL), False, 'upper')

# recarga do fuzil: inclina a arma, mão esquerda tira o pente (desce até o cinto), põe o novo e puxa o ferrolho
P0 = positions(RIFLE)
sh = P0['LeftArm'].z


def rl_tilt(g):
    rot(g, 'RightForeArm', (0, 1, 0), 22)
    rot(g, 'Spine2', (1, 0, 0), 6)
    rot(g, 'Head', (1, 0, 0), 12)


def rl_mag(g):
    rl_tilt(g)
    ik2(g, 'LeftArm', 'LeftForeArm', 'LeftHand', (-0.12, -0.26, sh - 0.24), (0.8, 0.2, -0.5))


def rl_belt(g):
    rl_tilt(g)
    ik2(g, 'LeftArm', 'LeftForeArm', 'LeftHand', (0.26, -0.12, sh - 0.40), (0.8, 0.4, -0.3))


def rl_bolt(g):
    ik2(g, 'LeftArm', 'LeftForeArm', 'LeftHand', (-0.14, -0.14, sh - 0.08), (0.8, 0.3, -0.5))


add('Rifle_Reload', keys_to_frames([(0, lambda g: None), (0.12, rl_tilt), (0.25, rl_mag), (0.42, rl_belt), (0.58, rl_belt),
                                    (0.72, rl_mag), (0.84, rl_bolt), (1, lambda g: None)], 2.0, RIFLE), False, 'upper')
# recarga da pistola: captura de movimento da Quaternius, com os braços corrigidos para o corpo chibi
PR = retarget('ual1', 'Pistol_Reload')
arm_floor(PR, 20)
add('Pistol_Reload', PR, False, 'upper')
PS = retarget('ual1', 'Pistol_Idle_Loop', inplace=True)
loop_fix(PS)
add('Pistol_Idle', PS, True, 'upper')
KN = retarget('ual1', 'Sword_Attack', inplace=True)
add('Knife', KN, False, 'upper')
TH = retarget('ual2', 'OverhandThrow', inplace=True)
add('Throw', TH, False, 'upper')
PU = retarget('ual1', 'Punch_Jab', inplace=True)
add('Punch', PU, False, 'upper')
ZB = retarget('ual2', 'Zombie_Idle_Loop', inplace=True)
loop_fix(ZB)
add('Zombie_Arms', ZB, True, 'upper')
add('TPose', [copyf(BASE), copyf(BASE)], False, 'full')

# ---------- grava as actions no esqueleto alvo ----------
for tag in SRC:
    arm, acts = SRC[tag]
    for a in acts.values():
        bpy.data.actions.remove(a)
    bpy.data.objects.remove(arm)
bpy.context.scene.render.fps = FPS
TA.animation_data_create()
for name, frames in CLIPS.items():
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    act.id_root = 'OBJECT'
    cur = {}
    prevq = {}
    data = {b: [] for b in ORDER}
    loc = []
    for i, fr in enumerate(frames):
        for b in ORDER:
            p = PARENT[b]
            W = fr['W'][b]
            if p is None:
                q = Rt[b].inverted() @ W
                l = Rt[b].inverted() @ (fr['hips'] - RH[b])
                loc.append(l)
            else:
                q = Rt[b].inverted() @ Rt[p] @ fr['W'][p].inverted() @ W
            q.normalize()
            if b in prevq and prevq[b].dot(q) < 0:
                q = -q
            prevq[b] = q
            data[b].append(q)
    for b in ORDER:
        path = 'pose.bones["%s"].rotation_quaternion' % b
        for k in range(4):
            fc = act.fcurves.new(path, index=k, action_group=b)
            fc.keyframe_points.add(len(frames))
            co = []
            for i, q in enumerate(data[b]):
                co += [i, q[k]]
            fc.keyframe_points.foreach_set('co', co)
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
    for k in range(3):
        fc = act.fcurves.new('pose.bones["Hips"].location', index=k, action_group='Hips')
        fc.keyframe_points.add(len(frames))
        co = []
        for i, l in enumerate(loc):
            co += [i, l[k]]
        fc.keyframe_points.foreach_set('co', co)
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
for pb in TA.pose.bones:
    pb.rotation_mode = 'QUATERNION'
TA.animation_data.action = CLIPS and bpy.data.actions['TPose']
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
TA.select_set(True)
bpy.context.view_layer.objects.active = TA
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_animations=True,
                          export_animation_mode='ACTIONS', export_force_sampling=True, export_frame_step=1,
                          export_def_bones=False, export_skins=True, export_yup=True, export_optimize_animation_size=False,
                          export_anim_single_armature=True, export_reset_pose_bones=True)
META['_hipsY'] = round(RH['Hips'].z, 4)
with open(os.path.join(ROOT, 'models', 'rig', 'anims_meta.json'), 'w') as f:
    json.dump(META, f, indent=1)
print('ANIMS_DONE', len(CLIPS), json.dumps(META))
