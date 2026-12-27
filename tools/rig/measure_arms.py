# Medição do eixo dos braços (PCA) e perfis das pernas e pescoço. Uso: blender -b --python tools/rig/measure_arms.py -- models/tripo/sold1.glb
import bpy,sys
import numpy as np
argv=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=argv[0])
o=[o for o in bpy.data.objects if o.type=='MESH'][0]
V=np.array([(o.matrix_world@v.co)[:] for v in o.data.vertices]);H=V[:,2].max();V=V/H  # normalized height=1
for side in [1]:
  A=V[(V[:,0]*side>0.22)&(V[:,2]>0.25)&(V[:,2]<0.6)]
  c=A.mean(0);u,s,vt=np.linalg.svd(A-c);d=vt[0]; 
  t=(A-c)@d;print('arm pts',len(A),'centroid',c.round(3),'dir',d.round(3),'t range',t.min().round(3),t.max().round(3))
  print(' end1',(c+d*t.min()).round(3),' end2',(c+d*t.max()).round(3))
  # profile along arm: radius & centroid per t bin
  for b in np.linspace(t.min(),t.max(),12):
    m=np.abs(t-b)<0.02
    if m.sum(): P=A[m];print('  t%.2f n%3d cen %s  r %.3f'%(b,m.sum(),P.mean(0).round(3),np.linalg.norm((P-P.mean(0))-np.outer((P-P.mean(0))@d,d),axis=1).mean()))
# leg profile: x>0 verts below 0.35, per height centroid
for h in np.arange(0.0,0.4,0.025):
  m=(V[:,0]>0.015)&(np.abs(V[:,2]-h)<0.0125)
  if m.sum():P=V[m];print('leg h%.3f n%3d cx %.3f cy %.3f xr[%.3f %.3f] yr[%.3f %.3f]'%(h,m.sum(),P[:,0].mean(),P[:,1].mean(),P[:,0].min(),P[:,0].max(),P[:,1].min(),P[:,1].max()))
for h in np.arange(0.5,0.7,0.02):
  m=(np.abs(V[:,2]-h)<0.01)&(np.abs(V[:,0])<0.2)
  if m.sum():P=V[m];print('neck h%.3f xr[%.3f %.3f] yr[%.3f %.3f]'%(h,P[:,0].min(),P[:,0].max(),P[:,1].min(),P[:,1].max()))
print('H',H)
