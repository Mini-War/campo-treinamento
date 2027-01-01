# Relatório de desempenho (antes × depois)

Máquina de teste: contêiner com 4 núcleos, **sem placa de vídeo** (Chromium desenhando com SwiftShader), com outros testes rodando ao mesmo tempo.
Por isso o FPS daqui não vale para o PC; os números que valem são o **tempo de JavaScript por quadro**, os **picos** (travadas),
os **triângulos / chamadas de desenho** e a **memória que cresce**. "Antes" = `origin/main` com os mesmos ganchos de medição; "depois" = este ramo.
Tudo na qualidade **Alta**, Plante a Bomba, Impossível, 12 bonecos.

PC do dono: Ryzen 5 + RTX 3060 Ti, Chrome 159, Windows 11, aceleração de vídeo ligada (D3D11). Com essa placa o desenho não é o gargalo:
o que trava é o processador (JavaScript) e as travadas pontuais — e foi isso que apareceu nas medições.

## 1. Travada a cada morte (o maior problema)

`testes/death.js`: mata os bots um por um e mede o maior quadro logo depois.

| Mapa | Antes (ms por morte) | Depois (ms por morte) |
|---|---|---|
| Véspera | 490, 349, 503, 400, 374, 535, 504, 546 (média **463**) | 29, 13, 15, 19, 12, 15, 98, 10 (média **26**) |
| Base Lunar | 351, 480, 412, 406, 319, 361, 405, 423 (média **395**) | 19, 18, 46, 17, 24, 15, 18, 12 (média **21**) |

Causa (perfil de CPU, `testes/hitch.js` + `testes/agg.js`): `rigDropGun` → `clone` → `copy` → `toJSON` → `getDataURL` → `toDataURL`
(8,9% de todo o tempo da partida só nisso). A arma da mão guarda no `userData` a referência às peças dela (`wrap`, `body`, `mag`);
o `Object3D.copy` do three.js faz `JSON.parse(JSON.stringify(userData))`, e isso serializava o objeto 3D inteiro, com as texturas virando PNG.
Conserto: `T.Object3D.prototype.copy` agora tira do JSON só as referências pesadas (Object3D, Material, Texture, BufferGeometry, ou listas delas).

## 2. Memória presa a cada partida

`testes/cycle.js`: menu → partida → sair → menu, 6 vezes (Véspera, Nácar, Kepler, Véspera, Nácar, Kepler). Valores no menu depois de cada partida:

| Depois da partida | Geometrias antes | Geometrias depois | Texturas antes | Texturas depois |
|---|---|---|---|---|
| início (menu) | 61 | 61 | 23 | 23 |
| 1 | 216 | 82 | 127 | 51 |
| 2 | 361 | 88 | 190 | 70 |
| 3 | 472 | 88 | 257 | 82 |
| 4 | 565 | 88 | 336 | 97 |
| 5 | 684 | 88 | 392 | 114 |
| 6 | 737 | 88 | 445 | 126 |

- `requestAnimationFrame` por quadro: 1 em todos os ciclos (não há laço duplicado).
- Shaders (programas): sobem até ~65 e param (são reaproveitados de propósito; não foram liberados).
- Ainda sobem ~15 texturas por partida (modelos .glb do mapa relidos a cada partida — item 7 da lista).

## 3. Triângulos desenhados (recorte das peças repetidas)

`testes/yaw.js`: mesma posição, 8 direções, média por quadro.

| Mapa | Antes: chamadas / triângulos | Depois: chamadas / triângulos |
|---|---|---|
| Kepler | 147 / 3.575.014 | 193 / 2.078.135 (**−42%**) |
| Véspera | 133 / 862.469 | 131 / 578.096 (**−33%**) |

Imagem igual: `testes/fixshot.js` com câmera parada na mesma posição → Véspera 0,01% dos pixels diferentes;
Kepler ~4% (só a animação parada da arma/estrelas). Fotos: `fotos/fixcmp_vespera.jpg`, `fotos/fixcmp_kepler.jpg`.

## 4. Tempo de JavaScript por quadro (ms)

`testes/prof.js`, janela pequena (320×180), 10 s de partida com os bots lutando (inclui mortes):

| Cenário | Antes: total / visuais / maior quadro | Depois: total / visuais / maior quadro |
|---|---|---|
| Véspera | 12,97 / 3,13 / 95 | 12,94 / 2,74 / 71 |
| Base Lunar | 11,56 / 3,99 / **328** | 7,75 / 1,65 / **28** |

Rodada com 640×360 (mais barulhenta por causa dos outros testes na máquina), maior quadro: Nácar 294 → 197, Kepler 104 → 49,
Ruptura 159 → 107, Base Lunar 419 → 164, X1 Nácar 1 230 → 21. Memória JS parecida (80–130 MB).

Sem mortes, o jogo gasta pouco JavaScript por quadro (~2–5 ms aqui; menos num Ryzen): animação dos bonecos (`poseHero`/`rigPose`) ~1 ms,
HUD ~0,5 ms, envio do desenho para o three.js o resto.

## 5. Outras medições

- Efeitos pela primeira vez (`testes/events.js`): explosão, fumaça, fogo, flash e granada não criam shader novo; picos de 12–67 ms (aqui).
- Troca de arma (`testes/swap.js`): 5–33 ms por troca, +1 textura por ciclo (item 9).
- Começo da partida: 17–30 shaders são montados no 1º segundo (0,5–3 s de quadro travado aqui; no D3D11 também é perceptível).
  Agora `renderer.compile` roda logo no começo e em 1,5 s e 4 s (pega os modelos que chegam depois).

## 6. Qualidade gráfica nova

Configurações → "Qualidade gráfica": **Automático** (padrão), Alta, Média, Baixa, Econômico; "Limite de FPS" (sem limite / 60 / 30); "Mostrar FPS na tela".

| Nível | Resolução | Antisserrilhado | Luzes pontuais | Outros |
|---|---|---|---|---|
| Alta | até 2× da tela | sim (definido ao abrir o jogo) | todas | — |
| Média | até 1,25× | — | todas | — |
| Baixa | 1× | — | desligadas | metade das partículas |
| Econômico | 0,6× | — | desligadas | 30 FPS, vista até 110 m, metade das partículas |

Automático: começa em Alta no computador e em Média no celular (toque). Na partida, depois de 4 s, mede janelas de 5 s;
abaixo de 40 FPS desce um nível (Alta → Média → Baixa). Se o navegador estiver sem placa de vídeo, começa em Baixa e mostra um aviso uma vez.
Quem tinha "Alta" salvo (era o padrão) passa para Automático uma vez; no PC isso continua sendo Alta.
O contador mostra "FPS · ms de JavaScript por quadro · nível do automático". Fotos: `fotos/ui_cfg.jpg`, `fotos/ui_fps.jpg`, `fotos/ui_tip.jpg`.

## 7. Regressão

- `modes.js bomba vespera 12` → end shown false ERR []
- `modes.js bomba nacar 12` → end shown false ERR []
- `modes_rig.js mmb lua 12` → end shown false ERR []
- `campo3.js` → ERROS []
- `x1_online_itens/teste/itens_online.js x1 nacar1 teleporte,portal,flashparede,raiox` → ERROS A [] B [], FALHAS 0
- `bots_v2/testes/quick.js bomba vespera impossivel 40` → ERR []
- Nenhum erro no console em todos os cenários medidos (só a falha de rede esperada do placar online).

## Como medir de novo

Servidor do jogo numa porta, depois (ex.): `node testes/death.js 8080 vespera`, `node testes/cycle.js 8080 6`,
`node testes/yaw.js 8080 bomba:kepler`, `CPU=1 node testes/hitch.js 8080 bomba:lua 40 && node testes/agg.js hitch.cpuprofile visuals`.

# Rodada 2

Mesma máquina de teste (sem placa de vídeo, SwiftShader). "Antes" = `origin/main` no começo desta rodada; "depois" = este ramo. Qualidade Alta, Plante a Bomba, Impossível, 12 bonecos (menos onde está escrito).

## R2.1 Modelos e texturas do mapa guardados entre partidas

- Os `.glb` dos mapas (Véspera, Nácar, paredes da Kepler, artes opcionais) agora são lidos **uma vez**; cada partida recebe uma cópia (`mapGlb`). As imagens das artes opcionais também (`opcTexGet`).
- O `disposeWorld` continua liberando só a placa de vídeo (geometria/textura do original guardado é mandada de novo se voltar). Quem mexe na geometria (folha da Nácar) já fazia `geometry.clone()`.
- Achado com `testes/texturas.js` (lista as texturas vivas fora da cena e quem as criou): o que acumulava não era o .glb, e sim
  (a) a **textura de ossos de cada boneco** (16×16, 1 por boneco, nunca liberada ao tirar o boneco — ~14 por partida) → `skelFree` em `removeFighter`/`rebuildModel`;
  (b) a **textura provisória desenhada** que a arte opcional substitui (rachadura da Brecha, vidro da Nácar) → liberada na troca.

`testes/cycle.js 6` (Véspera, Nácar, Kepler, Lua, Véspera, Nácar), valores no menu depois de cada partida:

| Depois da partida | Texturas antes | Texturas depois | Geometrias antes | Geometrias depois |
|---|---|---|---|---|
| início | 23 | 23 | 61 | 61 |
| 1 | 48 | 33 | 78 | 77 |
| 2 | 66 | 41 | 81 | 84 |
| 3 | 82 | 39 | 82 | 84 |
| 4 | 99 | 42 | 88 | 91 |
| 5 | 114 | 42 | 88 | 91 |
| 6 | 129 | **42** | 88 | 91 |

Programas (shaders) iguais (~79, param de subir). Memória JS depois de limpar: igual (Kepler 103 → 96 MB).
Tempo até o modelo da Véspera aparecer (`testes/mload.js`): 1ª partida 4,6 s → 4,1 s; **2ª e 3ª: 2,1–2,3 s → 0,86–0,96 s**.

## R2.2 Painéis da Kepler simplificados (perto completo, longe simplificado)

- `tools/kepler_lod/decimar.py` (Blender, redução "collapse") gera `models/mapas/kepler9_lod.glb`: cada painel de **7.000 → 909 triângulos** (mesmas coordenadas; usa o material/textura do original, arquivo de 240 KB sem imagens).
- Cada bloco de 40 m tem as duas versões. Na **Alta**, blocos a menos de 10 m da câmera usam o completo e o resto o simplificado; na **Média/Baixa/Econômico** sempre o simplificado. Chamadas de desenho iguais (só uma das duas aparece).

`testes/yawq.js` (média de 8 direções, mesma posição):

| Kepler | Triângulos antes | Triângulos depois |
|---|---|---|
| Alta | 1.941.029 | 1.219.846 (**−37%**) |
| Média | 1.979.114 | 1.016.006 (**−49%**) |

Aqui (desenho por software) a Kepler foi de 3,2 para 4,3 FPS. Fotos com a câmera parada no mesmo lugar (esquerda antes, direita depois):
`fotos/r2_kepler_alta_frente.jpg`, `fotos/r2_kepler_alta_lado.jpg` (Alta) e `fotos/r2_kepler_simplificado.jpg` (forçando o simplificado também de perto, como na Média).
As diferenças nas fotos são caixas/objetos que mudam de lugar a cada partida e a animação da arma; os painéis ficam iguais.

## R2.3 Troca de arma sem montar os braços de novo

- Os braços (cópia do boneco) e a arma da primeira pessoa ficam guardados por arma+boneco (até 6; zera a cada mapa). Voltar para uma arma só recoloca o que já estava pronto.
- `testes/swap2.js` + perfil de CPU (12 trocas fuzil/pistola/faca, CPU 4× mais lenta como num celular): tempo de montar a 1ª pessoa **126 ms → 39 ms** no total (`vmBuild` some depois da 1ª vez de cada arma).
- Também parou de vazar: em 6 ciclos de troca, **+88 geometrias e +13 texturas → +4 e +1**.
- Nenhum shader novo e nenhum pico na 1ª explosão/fumaça/fogo/flash/granada (`testes/events.js`: 4–13 ms, +0 shaders, igual ao antes).

## R2.4 Base Lunar: menos chamadas de desenho + bonecos fora da tela

- `staticMerge`: as peças paradas pequenas da Base Lunar (caixas, mureta, pedras, paredes, montes de fora) são juntadas por material em blocos de 16 m. A colisão (`boxes`) não muda (é outra lista).
- Bonecos: esfera de recorte folgada (antes o recorte ficava desligado), então quem está atrás da câmera não é desenhado.
- Boneco fora da tela anima só a cada 0,1 s (com o tempo acumulado; passos continuam tocando todo quadro). As caixas de acerto continuam vindo dos ossos: `testes/hbfresh.js` virando a câmera de costas → 541 de 649 amostras fora da tela, idade máxima do esqueleto **0,10 s** (o `hitParts` aceita até 0,5 s).

| Base Lunar (`testes/yawq.js`) | Antes | Depois |
|---|---|---|
| Chamadas de desenho (média de 8 direções) | 182 | **119 (−35%)** |
| Chamadas na pior direção | 476 | 273 |
| Triângulos (média) | 147.352 | 93.250 (−37%) |
| Chamadas num quadro (`prof.js`, com a 1ª pessoa) | 1.078 | 642 |

Fotos (mesma câmera): `fotos/r2_lua_frente.jpg`, `fotos/r2_lua_lado.jpg` (as pedras e montes mudam de lugar a cada partida, antes também).

## R2.5 Lixo de memória por quadro

Medido com o amostrador de memória do Chrome (CDP `HeapProfiler.startSampling`, contando também o que já foi recolhido), `testes/alloc.js`:

| Mapa | Antes (KB alocados por quadro) | Depois |
|---|---|---|
| Base Lunar | 1.339 | **373 (−72%)** |
| Véspera | 781 | **474 (−39%)** |

- O maior lixo não era a animação: era `rayBox` (teste de raio contra caixa) criando 4 listas a cada chamada — os bots testam centenas de raios por quadro (granada, visão). Agora sem listas; `boxNormal`/`grenRay` também.
- Animação: quatérnios e lista da inclinação do tronco (`rigPose`/`rigChain`) e as listas dos braços (`poseHero`) reaproveitados. `vmTick` aloca ~3,6 KB por quadro (só nas recargas) e ficou como estava.
- O que sobrou de maior é de dentro do three.js e o `smoothNormals` (só na carga das armas).

## R2.6 Regressão (rodada 2)

Tudo neste ramo, sem erro no console (só a falha de rede esperada do placar online):
- `modes.js bomba vespera 12`, `bomba nacar 12`, `bomba kepler 12`, `bomba ruptura 12` → end shown false ERR []
- `modes_rig.js mmb lua 12` → end shown false ERR []; `campo3.js` (teclas H/J) → ERROS []
- `x1_online_itens/teste/run_all.sh` (5 lotes, 20 itens, online) → ERROS A [] B [], FALHAS 0 em todos
- `bots_v2/testes/quick.js` (Véspera e Lua), `duel.js`, `raiox.js` → ERR []
- Animação (anim/): `t_hit`, `t_death`, `t_slide`, `t_land`, `t_lean` → ERR []; movimento (mov/): `fpchk.js` igual ao antes, `net.js` (caixas de acerto vistas pelo amigo online) → ERR A [] B []
- `testes/death.js` Lua: 19 ms por morte (igual à rodada 1); `testes/events.js`: sem shader novo nem pico

## Como medir (rodada 2)

`node testes/texturas.js PORTA vespera,nacar,kepler`, `node testes/mload.js PORTA`, `Q=media node testes/yawq.js PORTA bomba:kepler`,
`MAIN=rifle node testes/swap2.js PORTA bomba:vespera 6`, `node testes/hbfresh.js PORTA`, `node testes/alloc.js PORTA bomba:lua 8`,
`POS=-2,0,-9 node testes/fixshot2.js PORTA lua depois` e `python3 testes/cmp.py a.png b.png lado_a_lado.jpg`.
Painéis simplificados de novo: `blender -b -P tools/kepler_lod/decimar.py -- models/mapas/kepler9.glb models/mapas/kepler9_lod.glb 0.13`.
