# Gera a versão simplificada (menos triângulos) dos painéis da Kepler (nós w_w0..w_w5 do kepler9.glb).
# Uso: blender -b -P tools/kepler_lod/decimar.py -- models/mapas/kepler9.glb models/mapas/kepler9_lod.glb 0.13
# Sai um .glb só com as malhas (sem materiais nem imagens): o jogo usa o material do original.
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]
src, dst, ratio = a[0], a[1], float(a[2]) if len(a) > 2 else 0.13
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
keep = []
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and o.name.startswith('w_w') and not o.name.endswith('_mag'):
        keep.append(o)
    else:
        bpy.data.objects.remove(o, do_unlink=True)
for o in keep:
    n0 = sum(len(p.vertices) - 2 for p in o.data.polygons)
    m = o.modifiers.new('dec', 'DECIMATE')
    m.decimate_type = 'COLLAPSE'
    m.ratio = ratio
    m.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='dec')
    n1 = sum(len(p.vertices) - 2 for p in o.data.polygons)
    print('LOD', o.name, n0, '->', n1)
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_materials='NONE', export_normals=True,
                          export_texcoords=True, export_yup=True, export_apply=True)
