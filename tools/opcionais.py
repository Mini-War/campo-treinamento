#!/usr/bin/env python3
"""Gera models/opcionais.json: lista dos arquivos de arte que existem nas pastas abaixo.
O jogo só tenta carregar um arquivo opcional (modelo/textura que o dono ainda vai mandar) se ele estiver nesta lista,
então não aparece erro 404 no navegador. Rode depois de copiar qualquer arquivo novo:  python3 tools/opcionais.py"""
import json, os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTAS = ['models/nacar', 'models/vespera', 'models/mapas', 'img/nacar', 'img/vespera', 'models/ruptura', 'img/ruptura']
arqs = []
for p in PASTAS:
    d = os.path.join(RAIZ, p)
    if os.path.isdir(d):
        arqs += sorted(p + '/' + f for f in os.listdir(d) if f.lower().endswith(('.glb', '.png', '.jpg', '.jpeg', '.webp')))
with open(os.path.join(RAIZ, 'models/opcionais.json'), 'w') as f:
    json.dump({'gerado_por': 'tools/opcionais.py', 'arquivos': arqs}, f, indent=1, ensure_ascii=False)
print(len(arqs), 'arquivos')
