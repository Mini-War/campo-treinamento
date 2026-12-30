# Mede as juntas automaticamente (rig fase 5: os 8 personagens restantes) e escreve no chars.json.
# Uso: blender -b --python tools/rig/auto_joints.py -- sold2 [--rotZ 90] [--write]
# Faz a mesma preparação do rig_char.py (junta as peças, gira rotZ, centraliza, altura 1) e procura, por faixas de altura:
# virilha (onde as pernas se separam), braços (grupo de vértices separado do tronco), pés (ponta mais à frente) e pescoço.
import bpy, bmesh, sys, os, json, math
import numpy as np
from mathutils import Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
argv = sys.argv[sys.argv.index('--') + 1:]
NAME = argv[0]; ROT = float(argv[argv.index('--rotZ') + 1]) if '--rotZ' in argv else 0.0; WRITE = '--write' in argv
cfgall = json.load(open(os.path.join(HERE, 'chars.json')))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'models/tripo/%s.glb' % NAME))
V = []
for o in bpy.data.objects:
    if o.type == 'MESH':
        for v in o.data.vertices: V.append((o.matrix_world @ v.co)[:])
V = np.array(V)
if ROT:
    a = math.radians(ROT); c, s = math.cos(a), math.sin(a); V = V @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
V[:, 0] -= (V[:, 0].min() + V[:, 0].max()) / 2; V[:, 1] -= (V[:, 1].min() + V[:, 1].max()) / 2; V[:, 2] -= V[:, 2].min(); V /= V[:, 2].max()
X, Y, Z = V[:, 0], V[:, 1], V[:, 2]
band = lambda z, w=.0125: np.abs(Z - z) < w
# front check (pés mais à frente que atrás = frente em -Y)
low = V[Z < .04]; front = -low[:, 1].min(); back = low[:, 1].max()
# virilha
crotch = .2
for z in np.arange(.05, .55, .005):
    m = band(z, .006)
    if not m.any(): continue
    if (np.abs(X[m]) < .012).any(): break
    crotch = z
hips = crotch + .03
L = lambda m: m & (X > .02)
def med(a): return float(np.median(a)) if len(a) else 0.0
legX = med(X[L(band(.13))]); legY = med(Y[L(band(.13))])
kneeZ = (hips + .075) / 2 - .01; kneeX = med(X[L(band(kneeZ))]); kneeY = med(Y[L(band(kneeZ))])
upX = med(X[L(band(crotch - .04))])
fm = L(Z < .05); toeEnd = Y[fm].min() if fm.any() else legY - .16; footX = med(X[L(band(.075))]); footY = med(Y[L(band(.075))])
# braços: grupo de fora separado do tronco (lado esquerdo, x>0)
arm = []
for z in np.arange(.2, .6, .01):
    m = band(z, .006) & (X > 0)
    xs = np.sort(X[m])
    if len(xs) < 6: continue
    g = np.diff(xs); idx = np.where((g > .02) & (xs[:-1] > .06))[0]
    if len(idx):
        i = idx[-1]; outer = m & (X > xs[i] + 1e-6)
        if outer.sum() >= 3: arm.append((z, xs[i + 1], xs[-1], med(Y[outer]), med(X[outer])))
# maior trecho contínuo
best = []; cur = []
for a in arm:
    if cur and a[0] - cur[-1][0] > .025:
        if len(cur) > len(best): best = cur
        cur = []
    cur.append(a)
if len(cur) > len(best): best = cur
tmpl = cfgall['sold1' if NAME.startswith('sold') else 'alien1']['joints']
# modelo-base (Soldado 1 / Alien 1, medidos à mão) ajustado pelas medidas deste personagem
_tb = band(hips + .08, .02) & (np.abs(X) < .08); ty = float((Y[_tb].min() + Y[_tb].max()) / 2) if _tb.any() else 0.0
J = {k: list(v) for k, v in tmpl.items()}
ty0 = tmpl['Hips'][1]
for k in J: J[k][1] += ty - ty0
hz = float(np.clip(hips, tmpl['Hips'][2] - .06, tmpl['Hips'][2] + .06)); dh = hz - tmpl['Hips'][2]
J['Hips'][2] = hz; J['LeftUpLeg'][2] += dh; J['Spine'][2] += dh * .6; J['Spine1'][2] += dh * .3
J['LeftUpLeg'][0] = round(float(np.clip(upX or legX, .06, .14)), 3); J['LeftLeg'] = [round(float(np.clip(kneeX, .07, .17)), 3), kneeY, (hz + .075) / 2 - .01]
J['LeftFoot'] = [footX, footY, .075]; J['LeftToeBase'] = [footX, footY + (toeEnd - footY) * .55, .03]; J['LeftToeEnd'] = [footX, toeEnd, .03]
a45 = []
# braço por PCA: vértices do lado de fora do tronco, na altura dos braços, perto do meio (sem capa/tentáculos atrás)
cand = (X > .2) & (Z > .26) & (Z < .6) & (np.abs(Y - ty) < .13)
if cand.sum() > 60:
    A = V[cand]; c0 = A.mean(0); u, sv, vt = np.linalg.svd(A - c0); d = vt[0]
    if d[2] > 0: d = -d   # aponta para baixo (ombro → mão)
    t = (A - c0) @ d; t0, t1 = np.percentile(t, 2), np.percentile(t, 98)
    top = c0 + d * t0; bot = c0 + d * t1
    if abs(d[2]) > .3 and (bot[2] < top[2]):
        J['LeftArm'] = [float(top[0] - .015), float(top[1]), float(min(top[2] - .01, .53))]
        J['LeftHandEnd'] = [float(bot[0]), float(bot[1]), float(bot[2])]
        hd = bot - d * .075; J['LeftHand'] = [float(hd[0]), float(hd[1]), float(hd[2])]
        ar = np.array(J['LeftArm']); el = (ar + hd) / 2 + np.array([.01, 0, 0]); J['LeftForeArm'] = [float(v) for v in el]
        armSrc = 'PCA'

armSrc = 'modelo-base'
if a45 and armSrc == 'modelo-base':
    mx = float(np.median([a[4] for a in a45])); dx = float(np.clip(mx - tmpl['LeftForeArm'][0], -.08, .08)); my = float(np.median([a[3] for a in a45])); dy = float(np.clip(my - tmpl['LeftForeArm'][1], -.08, .08))
    for k, f in (('LeftArm', .5), ('LeftForeArm', 1), ('LeftHand', 1), ('LeftHandEnd', 1)): J[k][0] += dx * f; J[k][1] += dy * f
    armSrc = 'ajustado dx=%.3f dy=%.3f' % (dx, dy)
neck = J['Neck'][2]
J = {k: [round(float(c), 3) for c in v] for k, v in J.items()}
rigid = {'head_z': round(neck + .02, 3), 'neck_z': round(neck - .015, 3), 'chest_z': [round(J['Spine1'][2] + .015, 3), round(neck - .02, 3)], 'belt_z': [round(hips - .04, 3), round(hips + .025, 3)], 'torso_r': .19}
out = {'src': 'models/tripo/%s.glb' % NAME, 'out': 'models/rig/%s_rig.glb' % NAME, 'height': 1.9, 'rotZ': ROT, 'joints': J, 'rigid': rigid}
print('AUTO', NAME, json.dumps({'front': round(front, 3), 'back': round(back, 3), 'crotch': round(crotch, 3), 'arms': armSrc, 'armBands': len(best)}))
print('AUTOJ', json.dumps(out))
if WRITE:
    cfgall[NAME] = out; json.dump(cfgall, open(os.path.join(HERE, 'chars.json'), 'w'), indent=1, ensure_ascii=False)
