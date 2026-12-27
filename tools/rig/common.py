# Esqueleto padrão do Mini War (nomes no padrão Mixamo) e funções usadas pelos scripts do Blender.
# Usado por rig_char.py (personagens) e make_anims.py (biblioteca de animações).
import bpy, json, os, math
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

# (osso, pai, junta da cabeça, junta da ponta). Juntas "Right*" são o espelho das "Left*".
BONES = [
    ('Hips', None, 'Hips', 'Spine'),
    ('Spine', 'Hips', 'Spine', 'Spine1'),
    ('Spine1', 'Spine', 'Spine1', 'Spine2'),
    ('Spine2', 'Spine1', 'Spine2', 'Neck'),
    ('Neck', 'Spine2', 'Neck', 'Head'),
    ('Head', 'Neck', 'Head', 'HeadTop'),
]
for S in ('Left', 'Right'):
    BONES += [
        (S + 'Shoulder', 'Spine2', S + 'Shoulder', S + 'Arm'),
        (S + 'Arm', S + 'Shoulder', S + 'Arm', S + 'ForeArm'),
        (S + 'ForeArm', S + 'Arm', S + 'ForeArm', S + 'Hand'),
        (S + 'Hand', S + 'ForeArm', S + 'Hand', S + 'HandEnd'),
        (S + 'UpLeg', 'Hips', S + 'UpLeg', S + 'Leg'),
        (S + 'Leg', S + 'UpLeg', S + 'Leg', S + 'Foot'),
        (S + 'Foot', S + 'Leg', S + 'Foot', S + 'ToeBase'),
        (S + 'ToeBase', S + 'Foot', S + 'ToeBase', S + 'ToeEnd'),
    ]
# osso extra (sem peso): ponto de encaixe da arma na palma da mão direita
EXTRA = [('RightHandWeapon', 'RightHand')]
BONE_NAMES = [b[0] for b in BONES] + [e[0] for e in EXTRA]
DEFORM = [b[0] for b in BONES]

# grupos para as duas camadas do jogo (pernas x tronco)
LOWER = ['Hips', 'Spine'] + [S + k for S in ('Left', 'Right') for k in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]
UPPER = [b for b in DEFORM if b not in LOWER]

# mapa do esqueleto da Quaternius (Universal Animation Library, versão UE/Godot) para o nosso
UAL_MAP = {
    'pelvis': 'Hips', 'spine_01': 'Spine', 'spine_02': 'Spine1', 'spine_03': 'Spine2', 'neck_01': 'Neck', 'Head': 'Head',
    'clavicle_l': 'LeftShoulder', 'upperarm_l': 'LeftArm', 'lowerarm_l': 'LeftForeArm', 'hand_l': 'LeftHand',
    'clavicle_r': 'RightShoulder', 'upperarm_r': 'RightArm', 'lowerarm_r': 'RightForeArm', 'hand_r': 'RightHand',
    'thigh_l': 'LeftUpLeg', 'calf_l': 'LeftLeg', 'foot_l': 'LeftFoot', 'ball_l': 'LeftToeBase',
    'thigh_r': 'RightUpLeg', 'calf_r': 'RightLeg', 'foot_r': 'RightFoot', 'ball_r': 'RightToeBase',
}


def load_cfg(name):
    with open(os.path.join(HERE, 'chars.json')) as f:
        return json.load(f)[name]


def joints_m(cfg):
    """Juntas em metros (espelha o lado direito)."""
    H = cfg['height']
    J = {}
    for k, v in cfg['joints'].items():
        p = Vector(v) * H
        J[k] = p
        if k.startswith('Left'):
            J['Right' + k[4:]] = Vector((-p.x, p.y, p.z))
    return J


def roll_ref(name):
    # regra única de rolagem (giro do osso em torno do próprio eixo): o eixo Z local aponta para a frente (-Y),
    # exceto pés e dedos (que já apontam para a frente): eixo Z para cima. Mesma regra em todos os personagens,
    # assim os mesmos clipes servem para todos.
    if 'Foot' in name or 'ToeBase' in name:
        return Vector((0, 0, 1))
    return Vector((0, -1, 0))


def build_armature(cfg, name='Armature'):
    J = joints_m(cfg)
    arm_data = bpy.data.armatures.new(name)
    arm = bpy.data.objects.new(name, arm_data)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones
    for bn, par, h, t in BONES:
        b = eb.new(bn)
        b.head = J[h]
        b.tail = J[t]
        b.align_roll(roll_ref(bn))
        if par:
            b.parent = eb[par]
            b.use_connect = False
        b.use_deform = True
    for bn, par in EXTRA:
        p = eb[par]
        b = eb.new(bn)
        d = (p.tail - p.head)
        b.head = p.head + d * 0.55
        b.tail = b.head + d.normalized() * 0.06
        b.align_roll(roll_ref(par))
        b.parent = p
        b.use_deform = False
    bpy.ops.object.mode_set(mode='OBJECT')
    return arm


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
