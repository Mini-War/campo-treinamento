# Rig fase 1 — Soldado 1 e Alien 1 com esqueleto e animações

Feito só para o **Soldado Nível 1** (`sold1`) e o **Alienígena Nível 1** (`alien1`). Os outros 8 personagens não mudaram.

## O que foi entregue

| Arquivo | O que é |
|---|---|
| `models/rig/sold1_rig.glb` | Soldado 1 com esqueleto e pesos, textura própria, sem animações (0,89 MB) |
| `models/rig/alien1_rig.glb` | Alien 1 com esqueleto e pesos, 2 texturas próprias, sem animações (1,17 MB) |
| `models/rig/anims_padrao.glb` | Biblioteca com 44 animações para o esqueleto padrão, compartilhada pelos dois (0,94 MB) |
| `models/rig/*_info.json`, `anims_meta.json` | Relatórios gerados pelos scripts (topologia, pesos, duração e velocidade de cada clipe) |
| `tools/rig/` | Scripts do Blender para refazer tudo e aplicar depois nos outros 8 (`build_all.sh`) |
| `relatorios/rig_fase1/` | Comparação antigo × novo (GIF e folhas de quadros) |

## Esqueleto (o mesmo nos dois)

23 ossos, nomes e hierarquia no padrão Mixamo:

```
Hips
├─ Spine ─ Spine1 ─ Spine2
│                    ├─ Neck ─ Head
│                    ├─ LeftShoulder ─ LeftArm ─ LeftForeArm ─ LeftHand
│                    └─ RightShoulder ─ RightArm ─ RightForeArm ─ RightHand ─ RightHandWeapon (encaixe da arma, sem peso)
├─ LeftUpLeg ─ LeftLeg ─ LeftFoot ─ LeftToeBase
└─ RightUpLeg ─ RightLeg ─ RightFoot ─ RightToeBase
```

- **Proporções de cada um**: as juntas foram medidas na malha com cortes horizontais e com o eixo dos braços
  (`tools/rig/measure_*` → números em `tools/rig/chars.json`). Ex.: quadril a 0,33 da altura no soldado e 0,32 no alien;
  ombro a 0,52; joelho a 0,185/0,17. O mesmo nome e a mesma regra de giro de cada osso nos dois — por isso os
  mesmos clipes servem para os dois (validado no jogo: 0 trilhas sem osso correspondente).
- **Altura**: os dois foram escalados para 1,9 m no Blender (o jogo usa 1,9 m).
- **Frente**: o Tripo exporta olhando para +Z do glTF (−Y no Blender), que é o que o jogo espera. Método de conferência:
  (1) render de frente/lado/costas (viseira/rosto do lado da frente); (2) o script mede quanto o pé avança para a
  frente e para trás no chão (`front_check`: alien 0,35 m × 0,17 m — claramente de frente; soldado 0,29 × 0,28 — botas
  simétricas, por isso vale o render). Para o **Soldado 4** (hoje girado 270° no jogo) basta pôr `"rotZ": 90` ou `-90`
  no `chars.json` e conferir de novo — o giro é aplicado na malha antes de criar o esqueleto.

## Topologia nas articulações

O Decimate deixou triângulos longos atravessando cotovelos, joelhos, ombros e quadril. O script faz **cortes em anel**
(bisect) perpendiculares ao membro: na junta e um pouco antes/depois em cotovelos e joelhos, e do lado do membro em
ombros e quadril, só nas faces do membro. Também junta os vértices duplicados das costuras de UV (as UVs se mantêm).

| | Triângulos antes → depois | Triângulos longos cruzando a junta (antes → depois) |
|---|---|---|
| Soldado 1 | 7 984 → 8 302 | cotovelos 11/8 → 7/5 · joelhos 12/8 → 11/5 · quadril 15/17 → 6/8 · ombros 8/6 → 8/6 |
| Alien 1 | 7 996 → 8 832 | cotovelos 2/2 → 0/0 · joelhos 2/0 → 2/0 · ombros e quadril já estavam bons (0) |

No soldado sobram triângulos longos nas placas da armadura (ombreira, joelheira) — essas peças ficam rígidas, então não dobram.

## Pesos e partes rígidas

- Automatic Weights (heat) do Blender e, depois, correções por script:
  - **cabeça/capacete** 100% no osso `Head` (1 033 vértices no soldado, 1 174 no alien);
  - **peito** rígido em `Spine2`, **cinto** rígido em `Hips`, com rampas curtas entre eles (a parte dos braços e pernas que o heat calculou é mantida);
  - **botas** rígidas: pé inteiro em `Foot`, dobra só na linha dos dedos (`ToeBase`), canela só no cano.
- **No máximo 4 influências por vértice**, normalizado (conferido: máximo = 4).
- Não há arma nem capa grudada nesses dois modelos.

## Animações: fonte e licença

- **Quaternius — Universal Animation Library 1 e 2, versão Standard gratuita**, licença **CC0 1.0** (domínio público,
  pode usar em jogo comercial, sem obrigação de crédito; damos o crédito mesmo assim).
  Páginas: https://quaternius.com/packs/universalanimationlibrary.html e .../universalanimationlibrary2.html.
  Os arquivos `UAL1_Standard.glb`/`UAL2_Standard.glb` vieram de cópias públicas no GitHub da distribuição gratuita
  (o itch.io está bloqueado nesta rede); não vão para o repositório (só as animações já convertidas).
- **Retarget no Blender** (`tools/rig/make_anims.py`): copia a rotação de cada osso em relação à pose de repouso,
  corrigindo a diferença entre a pose em T da fonte e a pose em A dos nossos bonecos; o quadril anda na proporção da perna.
  Ajustes para o corpo chibi: braços nunca entram no corpo (abertura mínima de 28°), agachado com a coluna mais reta
  (cabeça grande), morte com o quadril acima do chão, corrida rápida com passada 35% maior.

### Clipes (44)

- **Captura de movimento (Quaternius)**: Idle (respiração), Walk_F, Jog_F, Sprint_F, Crouch_Idle, Crouch_F, Jump_Start
  (com flexão dos joelhos), Jump_Loop, Jump_Land (absorção), Slide_Start e Slide (**uma perna estendida**), Death, Hit,
  Roll, Pistol_Idle, Pistol_Reload, Knife (golpe), Throw (granada), Punch, Zombie_Arms.
- **Derivados por script da captura**: Walk_B/L/R, Jog_B/L/R, Crouch_B/L/R (de costas = tempo invertido; de lado =
  quadril e pernas giram para o lado do movimento e o tronco continua de frente).
- **Feitos por script (keyframes)**: Rifle_Hold e Pistol_Hold (com IK de dois ossos nas mãos e respiração), Rifle_Shoot
  e Pistol_Shoot (recuo leve), Rifle_Reload (tira o pente, desce ao cinto, põe o novo, puxa o ferrolho), Jet_Idle/F/B/L/R
  (pernas soltas balançando, variações para cada direção), Stop (frear) e Start (arrancar), Prone_Idle e Prone_Crawl.

## Como funciona no jogo (Three.js r128)

- Cada personagem com rig carrega o seu GLB uma vez; a biblioteca de animações é carregada **uma vez só** para todos.
  Cada boneco é um `SkeletonUtils.clone` com o seu `AnimationMixer`. Os clipes são compartilhados (só a trilha de
  posição do quadril é ajustada à altura da perna de cada personagem).
- **Duas camadas** com pesos independentes:
  - **pernas** (`Hips`, `Spine` e pernas): parado/andar/correr/sprint misturados pela **velocidade real** (medida pelo
    deslocamento) e pela **direção** (4 lóbulos F/B/L/R → 8 direções e tudo entre elas); agachado em 4 direções; pulo
    (início, no ar, aterrissagem com absorção); deslize; jetpack; deitado; morte. A cadência das passadas segue a
    velocidade real (fase única para todos os clipes de passo, sem descompasso nas misturas).
  - **tronco** (resto): segurar fuzil ou pistola, tiro, recarga sincronizada com o tempo de recarga da arma, faca
    sincronizada com o golpe, granada, reação ao dano. Com faca, os braços balançam com a corrida.
  - Transições por pesos suavizados (~0,1–0,2 s); pulsos por cima para frear, arrancar e aterrissar.
- **Por código (procedural)**: mira independente (Spine1/Spine2/Neck/Head acompanham a inclinação da mira; pernas
  seguem o movimento), inclinação do corpo nas curvas (giro × velocidade) e na aceleração/freada, jetpack inclinando
  para a direção do voo, recuo do tronco no tiro, tranco ao levar dano.
- **Arma**: presa à palma da mão direita (osso `RightHandWeapon`/`RightHand`) e apontada para a mira; armas duplas
  usam também a mão esquerda; faca/espada segue o antebraço. Todo o resto (troca de armas, recarga das peças da arma,
  tiros, hitboxes, câmera, rede) continua igual.
- **Primeira pessoa**: aparecem só as pernas (o tronco do esqueleto é escondido), como no sistema antigo.
- Bots e jogadores remotos usam a nova animação quando o personagem é Soldado 1 ou Alien 1.
- Chapéu e asas (cosméticos) ficam presos aos ossos da cabeça e das costas.

### Como alternar entre o novo e o antigo

- **Configurações → "Animação nova com esqueleto (Soldado 1 e Alien 1)"** (ligado por padrão), ou
- abrir o jogo com **`?anim=velha`** na URL.

O sistema antigo (recortes) continua inteiro; ao desligar, os bonecos são refeitos na hora.

## Comparação antigo × novo

Em `relatorios/rig_fase1/`: `sold1_comparacao.gif` e `alien1_comparacao.gif` (antigo à esquerda, novo à direita) e
folhas por trecho: parado, correr em 8 direções, correr e frear, pulo e aterrissagem, deslize, jetpack, mira e tiro
andando, recarga, faca; `clipes_*.jpg` (clipes no visualizador) e `primeira_pessoa_pernas.png`.
Gravado no modo treino com Playwright (deviceScaleFactor 1). Quadros completos em
`/tmp/claude-0/s/882502477861/scratchpad/rig/cmp/`.

## Desempenho

| Medida | Resultado |
|---|---|
| Triângulos / vértices na GPU | Soldado 1: 8 302 / 11 149 · Alien 1: 8 832 / 9 452 |
| Ossos | 23 (22 com peso), máx. 4 por vértice |
| Tamanho | sold1_rig 0,89 MB (antes 0,90) · alien1_rig 1,17 MB (antes 1,23) · animações 0,94 MB (uma vez para todos) |
| Carregamento (servidor local, Chromium headless) | animações 0,37–0,44 s · Soldado 1 0,57–0,76 s · Alien 1 0,69–1,0 s (em paralelo) |
| CPU da animação, **10 personagens** (mixer + camadas + ajustes + arma), Chromium headless | **0,37 ms por quadro** perto; **0,09 ms** com todos a mais de 25 m |
| Estimativa celular médio (CPU ~4–6× mais lenta) | ~1,5–2,2 ms por quadro para 10 personagens (orçamento de 16,6 ms a 60 fps) |

- Longe da câmera o mixer atualiza menos: metade das vezes a mais de 25 m, um quarto a mais de 45 m.
- Sem sombras novas; o skinning é feito na GPU (4 ossos por vértice).
- O teste em jogo completo com swiftshader (GPU por software) não serve para medir FPS real — o tempo é todo de desenho.

## Testes

`modes.js` bomba Véspera 15 s, bomba Nácar 15 s, mata-mata Praia 12 s, mmb Lua 12 s — todos `end shown false ERR []`,
com os 6 lutadores forçados para Soldado 1/Alien 1 (todos com o modelo novo), e também sem forçar. Sem erros no console.

## O que ficou aquém / próximos passos

- **Velocidade do jogo × perna curta**: o jogo corre a 7 m/s e a perna do chibi tem ~0,57 m. A cadência foi limitada a
  3 ciclos/s (6 passos/s) para não virar borrão; até ~4 m/s os pés não escorregam, acima disso há um pouco de deslize.
- **Mão esquerda no guarda-mão do fuzil**: os braços dos chibis são curtos demais para alcançar o guarda-mão de uma arma
  longa; a pose segura a arma com as duas mãos perto do peito. Um IK de dois ossos no jogo pode ser testado depois.
- Os clipes de lado são derivados (giro do quadril/pernas), não captura própria — a versão paga da biblioteca tem
  strafes de verdade.
- **Para os outros 8**: medir as juntas (`tools/rig/chars.json`), rodar `CHARS="sold2 ..." sh tools/rig/build_all.sh`,
  conferir as poses no `tools/rig/viewer.html` e pôr `rig:'models/rig/<id>_rig.glb'` no `CHARS` do jogo.
  **Soldado 4**: está virado de lado (o jogo gira 270°); usar `"rotZ"` no `chars.json` até a frente ficar em −Y e
  conferir com o render e o `front_check`. Peças soltas (mochila, capa, arma grudada) devem ganhar regras de peso
  rígido como o capacete.
