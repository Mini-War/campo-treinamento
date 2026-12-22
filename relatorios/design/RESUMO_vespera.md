# Véspera de Guerra · relatório do designer

Fotos: `relatorios/design/v2/vespera/` (as boas) e `relatorios/design/vespera/` (a primeira volta).
Medidas: `relatorios/design/vespera/salas.md`. Andares: 1º no chão (y = 0), 2º em y = 5, 3º em y = 10. Pé-direito de todas as salas: 4,7 m.
Coordenadas no formato (x, z), iguais às de `js/vespera_data.js`. Norte = z negativo (lado da Torre), sul = z positivo (lado da Brecha).

> Aviso sobre as fotos: na primeira volta (`relatorios/design/vespera/`), os bots renasciam e matavam o personagem. Por isso as fotos de OESTE, CARGA, SUCATA, LESTE, BRECHA, RELÉ, GELO e PLASMA saíram com a câmera de morte (de cima do teto, dentro da parede). Rodei de novo uma cópia do passeio (em pasta temporária, sem mexer no jogo), com os bots desligados e o jogador protegido. As fotos corretas estão em `relatorios/design/v2/vespera/`. Vale corrigir o `tools/qa/tour.js` do mesmo jeito.

---

## 1. Visão geral

**Pontos fortes:** a planta funciona. São 3 andares ligados por 5 escadas, o elevador de caixas X1 e os dutos. As salas têm bom tamanho (quase todas entre 150 e 400 m²), os corredores medem 4 m e as cores do chão já separam os lados. Os alvos A e B estão bem marcados no chão.

**Os 3 maiores problemas:**
1. **Tudo tem a mesma cara.** As 31 salas usam a mesma parede branca/azul, o mesmo teto e a mesma caixa. O nome pintado no chão é a única diferença. O MOTOR não tem motor, o ESCUDO não tem gerador de escudo, GELO não tem gelo e TUBOS não tem tubos. O jogador não sabe onde está.
2. **Linhas de visão longas demais.** O corredor sul do 2º andar (z ≈ 28) tem **78 m** retos, de FILTROS até VAPOR. No 3º andar, o nascimento dos soldados na TORRE enxerga o alvo B em linha reta (**50 m**). No 1º andar, as duas alas laterais (x ≈ 17 e x ≈ −17) têm **42 a 48 m** retos, da Brecha até OFICINA e BOMBAS. O MOTOR tem um corredor leste-oeste de **52 m** passando pelo alvo A.
3. **Pouca cobertura e só um tipo de cobertura.** Nove salas têm 0 ou 1 pilha de caixas (RELÉ, POÇO 1º, TUBOS, CURVA, ARCO, AZUL, GELO 3º, PLASMA 3º, OFICINA). Toda cobertura é a mesma caixa azul. Faltam coberturas baixas (de agachar) e altas (de parede).

---

## 2. Sala por sala

Notas de 1 a 5: Cob = cobertura, Vis = linhas de visão, Ide = identidade, Luz = iluminação e leitura, Flu = fluxo, Esc = escala. Pilhas = pilhas de caixas pela planta.

| Sala (andar) | m² | Pilhas | Cob | Vis | Ide | Luz | Flu | Esc | Problema principal | Sugestão |
|---|---|---|---|---|---|---|---|---|---|---|
| TRIAGEM (1º) | 325 | 2 | 2 | 3 | 1 | 4 | 4 | 4 | Sala grande e quase vazia | 2 macas/cápsulas médicas + 1 balcão de triagem |
| BOMBAS (1º) | 223 | 2 | 3 | 3 | 1 | 4 | 4 | 4 | Sem bombas | 2 bombas hidráulicas grandes como cobertura alta |
| OFICINA (1º) | 265 | 1 | 2 | 2 | 1 | 4 | 3 | 4 | Fim do corredor de 48 m, 1 caixa só | Bancada de ferramentas + robô de carga parado |
| OESTE (1º) | 188 | 2 | 3 | 3 | 1 | 4 | 4 | 4 | Só a escada E1 dá cara à sala | Placa "E1 ↑ 2º ANDAR" + luz de escada |
| CARGA (1º) | 271 | 2 | 3 | 2 | 1 | 4 | 4 | 4 | Faz parte da ala reta de 42 m | Pilha de contêineres no meio (ver P3) |
| POÇO (1º) | 251 | 0 | 2 | 2 | 3 | 4 | 4 | 4 | Só tem o elevador X1; o corredor ao sul é reto | 2 coberturas baixas + grade do poço |
| SUCATA (1º) | 281 | 1–2 | 3 | 2 | 1 | 4 | 4 | 4 | Faz parte da ala reta de 48 m; sem sucata | Monte de sucata no meio (ver P3) |
| LESTE (1º) | 187 | 1–2 | 3 | 3 | 1 | 4 | 4 | 4 | Igual à OESTE | Placa "E2 ↑" + luz |
| BRECHA (1º, aliens) | 289 | 1 | 2 | 2 | 2 | 3 | 4 | 4 | A "parede de emergência" é um plano amarelo liso | Peça 3D de rombo no casco + gosma alienígena |
| RELÉ (2º) | 206 | 0 | 1 | 2 | 1 | 4 | 4 | 4 | Nenhuma cobertura; corredor de 42 m | Painel de relés + 2 coberturas baixas |
| GELO (2º) | 252 | 1 | 3 | 3 | 1 | 4 | 3 | 4 | Só a escada E4 | Tanques criogênicos, luz azul-clara |
| PLASMA (2º) | 241 | 1 | 3 | 3 | 1 | 4 | 3 | 4 | Só a escada E5 | Condutores de plasma, luz magenta |
| MOTOR (2º, alvo A) | 466 | 5 | 3 | 1 | 1 | 4 | 4 | 3 | Grande demais, sem motor, corredor de 52 m | Núcleo do motor + 2 máquinas laterais |
| CURVA (2º) | 91 | 0 | 2 | 3 | 1 | 4 | 4 | 3 | Corredor apertado sem nada | Tubos na parede + 1 cobertura baixa |
| TUBOS (2º) | 186 | 0 | 1 | 3 | 1 | 4 | 4 | 4 | Corredor "Tubos" sem tubos | Feixe de tubos no teto/parede + 1 válvula grande |
| FILTROS (2º) | 210 | 1 | 2 | 1 | 1 | 4 | 4 | 4 | Começo do corredor de 78 m | Colunas de filtros |
| GRUA (2º) | 289 | 1 | 2 | 1 | 2 | 4 | 3 | 4 | Escada E3 enorme e sem grua | Grua no teto com carga pendurada |
| ELEVADOR (2º) | 216 | 0 (+X1) | 2 | 1 | 3 | 4 | 4 | 4 | Meio do corredor de 78 m | Contêiner fora do eixo + cabine do elevador |
| ECLUSA (2º) | 289 | 1 | 3 | 1 | 1 | 3 | 4 | 4 | Fresta preta perto do teto (lado oeste) | Porta de eclusa meio fechada (ver P1) |
| VAPOR (2º) | 199 | 1 | 3 | 2 | 1 | 4 | 3 | 4 | Fim do corredor de 78 m | Saídas de vapor no chão |
| TORRE (3º, soldados) | 394 | 4 | 3 | 1 | 2 | 4 | 4 | 4 | Enxerga o alvo B a 50 m | Mureta na saída + consoles de comando |
| PONTE (3º) | 578 | 2 | 2 | 1 | 1 | 4 | 4 | 2 | 40 m de largura, quase vazia | Mesa de comando central + 4 consoles |
| GELO (3º) | 327 | 0 | 2 | 2 | 1 | 4 | 3 | 4 | Só o buraco da escada E4 | 2 tanques criogênicos |
| PLASMA (3º) | 353 | 0 | 2 | 2 | 1 | 4 | 3 | 4 | Só o buraco da escada E5 | 2 condutores de plasma |
| ESCUDO (3º, alvo B) | 418 | 2 | 3 | 1 | 1 | 4 | 4 | 3 | Sem gerador; visto direto da Torre | Gerador de escudo ao lado do B |
| ARCO (3º) | 172 | 0 | 1 | 3 | 1 | 4 | 4 | 4 | Corredor em L vazio | Arcos de metal no teto (dão nome à sala) |
| AZUL (3º) | 151 | 0 | 1 | 3 | 1 | 4 | 4 | 4 | Corredor de 24 m vazio | Luz azul forte + 1 cobertura baixa |
| GUINCHO (3º) | 209 | 1 | 2 | 3 | 1 | 4 | 3 | 4 | Só a escada E3 | Guincho grande com cabo |
| POÇO (3º) | 196 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | OK; o topo do X1 é bonito | Grade e luz de alerta no poço |
| SINAIS (3º) | 230 | 1 | 3 | 3 | 1 | 4 | 4 | 4 | Sem equipamento de sinais | Torres de rádio e painéis |
| ANTENA (3º) | 204 | 2 | 3 | 3 | 1 | 3 | 3 | 4 | Frestas pretas no alto da parede | Base da antena + conserto das frestas |

---

## 3. O que precisa ser feito (por prioridade)

Medidas em metros: largura (x) × fundo (z) × altura.

**P1. Quebrar o corredor de 78 m do 2º andar (z ≈ 26 a 30, de x −39 a x 39)**
- ECLUSA (13, 28), y = 5: porta de eclusa meio fechada, **4 × 0,6 × 4,7**, presa na parede norte. Deixa uma passagem de 2 m.
- ELEVADOR (−6, 27,5), y = 5: contêiner fora do eixo, **3 × 2,4 × 2,6**.
- GRUA (−19, 28), y = 5: carga pendurada da grua, **2,5 × 2,5 × 2**, com a base a 0,6 m do chão. Dá para atirar por baixo e não dá para ver de longe.
- Motivo: hoje um sniper cobre 5 salas de uma vez.

**P2. Proteger o alvo B da visão do nascimento dos soldados (3º andar, x ≈ 0)**
- Saída da TORRE (0, −31), y = 10: mureta de comando, **8 × 0,8 × 1,3** (cobertura de agachar). Ela tira a linha reta da Torre até o B.
- Centro da PONTE (0, −22,5), y = 10: mesa de comando, **5 × 2,5 × 1,2**. No lugar das 4 consoles soltas: **4 consoles de 1,5 × 0,8 × 1,3** em (±8, −20) e (±8, −26).
- ESCUDO (0, −11), y = 10: gerador de escudo, cilindro de **3 m de diâmetro × 4,7 m**, entre a porta (0, −18,9) e o B (0, −7). Fica a 4 m do centro do B.
- Motivo: com 50 m livres, quem nasce na Torre mata quem planta no B.

**P3. Quebrar as alas retas do 1º andar (x ≈ ±17, de z −4 a z 43)**
- SUCATA (17, 26), y = 0: monte de sucata, **4 × 3 × 2,5**.
- CARGA (−17, 26), y = 0: 2 contêineres empilhados, **6 × 2,5 × 2,6** (cobertura alta).
- OFICINA (16, 4), y = 0: bancada, **3,5 × 1,2 × 1,1** (cobertura baixa).
- Motivo: os aliens saem da Brecha e veem 48 m retos até OFICINA e BOMBAS.

**P4. MOTOR, alvo A (2º andar): dar o motor à sala e cortar o corredor de 52 m (z −3 a 0)**
- Núcleo do motor em (0, 9), y = 5: **5 × 5 × 4,7** (anel brilhante girando, pode ter colisão cilíndrica). Fica a cerca de 10 m do A, ao sul.
- 2 máquinas laterais (turbinas) em (−15, −1,5) e (15, −1,5): **2,5 × 3 × 3** cada, deixando 0,5 m de folga das paredes. Elas quebram a linha leste-oeste.

**P5. Cobertura nas salas vazias (todas no chão do andar)**
- RELÉ (−6, −27) e (6, −27), y = 5: painel de relés, **2 × 1 × 1,2**.
- POÇO 1º (−4, 22) e (4, 16), y = 0: grade/caixa baixa, **2 × 1 × 1,1**.
- TUBOS (24, 6), y = 5, e CURVA (−24, 6), y = 5: válvula grande, **1,5 × 1,5 × 1,4**, encostada na parede (deixa 2,5 m de corredor).
- ARCO (−13, 10) e AZUL (36, 2), y = 10: 1 cobertura baixa, **2 × 1 × 1,1**, no meio do corredor.
- GELO 3º (−20, −20) e PLASMA 3º (20, −20), y = 10: tanque, **2 × 2 × 3**.
- Regra: espaço de 4 a 8 m entre coberturas.

**P6. Identidade de cada sala (sem mudar colisão)**
- Uma cor de luz por sala, com 1 ponto de luz extra no centro (hoje só 7 salas têm luz própria):
  - azul-gelo: GELO
  - magenta: PLASMA
  - laranja: MOTOR
  - ciano forte: ESCUDO
  - verde: FILTROS
  - amarelo: GRUA e GUINCHO
  - azul forte: AZUL
  - vermelho piscando: BRECHA
- Placa com o nome em cima de cada porta (ver texturas).
- Peça central de cada sala (folhas B a E).

**P7. Consertos visuais**
- ECLUSA, 2º andar, lado oeste perto de (5, 28), y ≈ 9,5: fresta preta entre a parede e o teto. Dá para ver o vazio.
- ANTENA, 3º andar, perto de (30, 26) e (36, 30), y ≈ 14: frestas pretas no alto da parede.
- BRECHA: o "selo de emergência" é um plano liso de 12 × 4,2 m, amarelo claro. Trocar pela peça 3D de rombo no casco (folha D).
- Escadas: blocos cinza com postes em "T" soltos (parecem flutuar). Trocar por um módulo de escada com corrimão (folha F).
- Portas: são só arcos com listras amarelas e pretas. Pedir moldura de porta de nave (folha F), 4,85 m de vão × 3,4 m de altura.

---

## 4. Peças 3D para pedir (ChatGPT → imagem, Tripo → modelo)

Estilo de todas as folhas: cartoon sci-fi, painéis brancos e azul-marinho, faixas de luz ciano. Peças dos soldados com detalhes amarelos; peças dos aliens em roxo/magenta orgânico.

### Folha A: Núcleo do Motor (alvo A) e máquinas
Prompt:
```
Sheet of 7 separate sci-fi spaceship engine room props, cartoon stylized game assets, white and navy blue panels with glowing cyan light strips and small yellow hazard details, clean simple shapes, 3/4 view, each item isolated with space between them, pure white background, no text, no labels: 1) large cylindrical reactor engine core with a glowing cyan ring, 2) side turbine machine block with vents, 3) chunky pipe valve wheel unit, 4) bundle of horizontal pipes wall section, 5) control console with screens, 6) low metal crate barrier, 7) floor power conduit box
```
Tamanhos reais:
1. Núcleo do motor: 5 × 5 × 4,7
2. Turbina lateral: 2,5 × 3 × 3
3. Válvula: 1,5 × 1,5 × 1,4
4. Feixe de tubos: 4 × 0,6 × 1,2 (vai na parede, a 2,5 m do chão)
5. Console: 1,5 × 0,8 × 1,3
6. Barreira baixa: 2 × 1 × 1,1
7. Caixa de energia: 1,2 × 1,2 × 0,8

### Folha B: Ponte de Comando, Torre e Escudo (alvo B)
Prompt:
```
Sheet of 8 separate sci-fi command bridge props for a cartoon shooter game, white and navy blue armor panels, glowing cyan light strips, yellow military details, 3/4 view, each item isolated, pure white background, no text: 1) long command table with holographic map, 2) single pilot console with chair, 3) low command wall barrier, 4) tall shield generator pylon with glowing cyan energy sphere, 5) shield emitter small pillar, 6) radar screen stand, 7) weapon rack, 8) ammo supply crate with yellow stripes
```
Tamanhos reais:
1. Mesa de comando: 5 × 2,5 × 1,2
2. Console de piloto: 1,5 × 0,8 × 1,3
3. Mureta de comando: 8 × 0,8 × 1,3 (pode ser 2 peças de 4 m)
4. Gerador de escudo: 3 (diâmetro) × 4,7
5. Emissor pequeno: 1 × 1 × 2,5
6. Tela de radar: 1,2 × 0,6 × 2
7. Suporte de armas: 2 × 0,5 × 1,8
8. Caixa de munição: 1,2 × 0,8 × 0,8

### Folha C: Salas de máquinas (Gelo, Plasma, Filtros, Vapor, Bombas)
Prompt:
```
Sheet of 8 separate sci-fi spaceship utility props, cartoon stylized, white and navy blue panels with glowing light strips, 3/4 view, each item isolated, pure white background, no text: 1) cryogenic tank with frosty icy blue glass, 2) plasma conduit column with glowing magenta core, 3) tall air filter column with green glowing grilles, 4) floor steam vent grate with pipes, 5) big hydraulic water pump machine, 6) relay electrical panel cabinet, 7) wall pipe valve with red wheel, 8) low maintenance cart
```
Tamanhos reais:
1. Tanque criogênico: 2 × 2 × 3
2. Condutor de plasma: 2 × 2 × 4,7
3. Coluna de filtro: 1,5 × 1,5 × 3,5
4. Saída de vapor: 2 × 2 × 0,4 (no chão; a fumaça é efeito)
5. Bomba hidráulica: 3 × 2 × 2,5
6. Painel de relés: 2 × 1 × 1,2
7. Válvula de parede: 1 × 0,5 × 1
8. Carrinho: 2 × 1 × 1,1

### Folha D: Brecha e coisas dos aliens (1º andar)
Prompt:
```
Sheet of 7 separate alien invasion props for a cartoon sci-fi shooter, organic purple and magenta alien biomass with glowing pink spots, mixed with torn white spaceship hull plates, 3/4 view, each item isolated, pure white background, no text: 1) large torn hole in spaceship hull wall with bent metal edges and alien goo, 2) alien egg pod cluster, 3) organic alien growth barrier, 4) alien tendril column from floor to ceiling, 5) crashed alien boarding pod, 6) slime puddle decal piece, 7) alien crystal spike cluster
```
Tamanhos reais:
1. Rombo no casco: 12 × 1 × 4,7 (troca o plano amarelo da Brecha)
2. Ovos alienígenas: 2 × 2 × 1,5
3. Barreira orgânica: 3 × 1,2 × 1,3 (cobertura baixa)
4. Coluna de tentáculo: 1,5 × 1,5 × 4,7
5. Cápsula de abordagem: 4 × 3 × 3
6. Poça de gosma: 3 × 3 × 0,05
7. Cristais: 1,5 × 1,5 × 2

### Folha E: Carga, Sucata, Grua, Guincho, Antena, Sinais
Prompt:
```
Sheet of 8 separate sci-fi cargo bay props, cartoon stylized, white and navy blue metal with cyan light strips and yellow-black hazard stripes, 3/4 view, each item isolated, pure white background, no text: 1) stack of two cargo shipping containers, 2) pile of scrap metal and broken robot parts, 3) ceiling crane with hanging cargo box, 4) big cable winch drum, 5) satellite antenna base with dish, 6) radio signal tower cabinet with blinking lights, 7) workshop workbench with tools, 8) small parked cargo robot
```
Tamanhos reais:
1. Contêineres empilhados: 6 × 2,5 × 2,6
2. Monte de sucata: 4 × 3 × 2,5
3. Carga da grua: 2,5 × 2,5 × 2 (a 0,6 m do chão; o trilho vai no teto)
4. Guincho: 3 × 2 × 2
5. Base da antena: 3 × 3 × 3,5
6. Armário de sinais: 1,5 × 1 × 2,5
7. Bancada: 3,5 × 1,2 × 1,1
8. Robô de carga: 1,5 × 1,5 × 1,8

### Folha F: Portas, escadas e eclusa
Prompt:
```
Sheet of 6 separate modular sci-fi spaceship architecture pieces, cartoon stylized, white and navy blue panels with glowing cyan light strips and yellow hazard trim, 3/4 view, each item isolated, pure white background, no text: 1) wide doorway frame with open sliding doors, 2) heavy airlock door half closed, 3) straight metal staircase module with side railings, 4) railing segment, 5) cargo lift platform with cage, 6) ceiling arch rib
```
Tamanhos reais:
1. Moldura de porta: 5,6 × 0,7 × 4 (vão de 4,85 × 3,4)
2. Porta de eclusa: 4 × 0,6 × 4,7
3. Escada: 2,5 de largura × 7,5 de comprimento, subindo 5 m (degraus de 0,33)
4. Corrimão: 2 × 0,1 × 1,08
5. Plataforma do elevador X1: 2 × 7,2 × 0,3, com grade de 1,1 m
6. Arco do teto: 4 × 0,4 × 1 (para o corredor ARCO, a cada 3 m)

---

## 5. Texturas e imagens que faltam

1. **Placas com nomes das salas** (31): placa de parede de 2 × 0,5 m, para pôr em cima das portas. Fundo azul-marinho, letras ciano e o número do andar (ex.: "2 · MOTOR"). Prompt: `sci-fi spaceship door sign plate, navy blue background, glowing cyan bold letters "MOTOR", small yellow floor number, flat front view, no perspective`.
2. **Setas de caminho** pintadas no chão: "A →", "B →", "E1 ↑ 2º", com 1,5 × 0,5 m cada.
3. **Parede por zona** (4 variações do painel atual, mesmo formato):
   - motor: painéis com grade laranja
   - gelo: painéis com gelo nos cantos
   - comando (Torre, Ponte, Escudo): telas embutidas
   - Brecha: painéis rasgados com gosma roxa
4. **Chão por zona:** grade metálica (salas de máquinas), placa lisa (comando), placa riscada e suja (Carga, Sucata).
5. **Decalques:** listras de perigo, "PERIGO – PLASMA", gelo no chão, marcas de queimado e gosma alienígena (3 × 3 m).
6. **Painel do teto** com uma luz de cor diferente por sala (P6), no lugar da luminária branca igual em todas.

