# Medição das juntas: cortes horizontais da malha (largura e grupos por altura). Uso: blender -b --python tools/rig/measure_slices.py -- models/tripo/sold1.glb
import bpy,sys,bmesh
import numpy as np
argv=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=argv[0])
o=[o for o in bpy.data.objects if o.type=='MESH'][0]
bm=bmesh.new();bm.from_mesh(o.data);bm.transform(o.matrix_world)
H=max(v.co.z for v in bm.verts)
# slice: intersect edges with plane z, collect x,y points; cluster in x
for i in range(40,-1,-1):
    z=H*i/40+1e-4
    pts=[]
    for e in bm.edges:
        a,b=e.verts[0].co,e.verts[1].co
        if (a.z-z)*(b.z-z)<0:
            t=(z-a.z)/(b.z-a.z);pts.append((a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))
    if not pts: print(i,'-');continue
    P=np.array(pts);xs=np.sort(P[:,0])
    gaps=np.where(np.diff(xs)>0.012)[0]
    segs=[];s=0
    for g in list(gaps)+[len(xs)-1]:
        segs.append((xs[s],xs[g]));s=g+1
    segs=[(round(a,3),round(b,3)) for a,b in segs]
    print('%2d z=%.3f (%.2f) y[%.3f,%.3f] '%(i,z,z/H,P[:,1].min(),P[:,1].max()),segs)
