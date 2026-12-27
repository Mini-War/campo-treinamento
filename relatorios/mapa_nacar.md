# Mapa Nácar (Plante a Bomba) — relatório da montagem

Base: planta V4 e `montagem.json` (V4 • montagem 1.0), mais `Nacar_V4_Texturas.json` e a folha do Tripo com as 16 peças.

## Atualização — nave por fora: casco em bico, Lua à frente, janelas, telão de 3 telas e brecha dos soldados

**Casco por fora**
- O mapa agora tem casco de verdade: é o fecho convexo da planta, afastado 0,9 m da borda do piso, mais a **ponta do bico na proa** (−X, lado da Cabine/Bomb A; a popa é a Pista C).
- Por fora, a nave tem a altura dos 2 andares: parede vertical de −0,5 a 9,3 m, chanfro até 11,2 m e cumeeira a 15,5 m. Por baixo, a quilha desce a −7,5 m. Por dentro nada mudou: o teto continua a 9 m e só as varandas que já existiam usam o andar de cima.
- O casco tem faces dos dois lados (`DoubleSide`). Tem friso verde, 2 motores na popa com brilho, asas em lâmina com a raiz para dentro da borda do casco (não entram em sala nenhuma), barbatana nas costas e espinho na ponta.
- As paredes cheias da planta foram cortadas no casco (fatias de 0,25 m, 5 cm para dentro, depois juntadas de novo). O chão e o teto agora seguem o casco, sem sobra para fora.
- **Bico de vidro:** à frente de x = −50,4 o casco é de vidro com nervuras e abaixa na ponta (o topo desce de 9,3 para ~6,4 m). Ninguém entra lá: atrás dos vidros da cabine é só uma baia vazia até o bico.
- **Céu:** `spaceSky` (o mesmo da Véspera), com estrelas, nebulosas, um planeta pequeno com anel e a **Lua grande à frente da proa** (direção −X, um pouco para cima), como se a nave estivesse indo para lá. A Lua é um disco desenhado com crateras e terminador, com halo.

**Janelas (11 vãos)**
- **Panorâmica da cabine (Bomb A):** 3 vidros em volta, de 0,45 a 8,4 m de altura. São a frente (7,4 m) e as duas diagonais (8,6 m e 6,6 m), com montantes. Dali se vê a Lua pelo bico de vidro.
- **8 janelas nas laterais**, todas dando para fora, de 2,8 a 3,6 m de largura e de 0,9 a ~4,3 m de altura:
  - Estratégia (2);
  - Sala de chegada P1;
  - Sala do portal P2;
  - Sala de chegada P2;
  - corredor diagonal da Pista;
  - corredor da Brecha;
  - Long A (diagonal).
- Cada janela é um vão aberto na parede até o casco, com batentes nas laterais, e um vidro com colisão de material novo `vidro`. O vidro barra gente, bala e granada.
- Os vidros e molduras de todas as janelas juntos dão só 2 desenhos.
- A lista fica em `NAC_JANELAS` (`js/game.js`). Cada entrada tem um ponto na parede, a direção para fora, a largura e a altura.
- **Linha de visão:** como o casco é convexo, a reta entre duas janelas passa por dentro da nave, pelas paredes cheias. Assim uma janela nunca enxerga outra por fora.
  - Teste com 400 pontos (nós da navegação, os 10 nascimentos e os 3 bombs), ou 79.800 pares: **0 linhas de visão novas** e 0 perdidas, comparado com a versão anterior.

**Telão do Bomb A**
- São 3 telas curvas, lado a lado, flutuando à frente dos consoles (x ≈ −54,5, a 6,3 m de altura). Têm brilho aditivo e transparente e flutuam de leve. Não têm colisão, nem as telas nem o suporte.
- **Direita:** `Nacar_T06_Tela_Holografica`, copiada reduzida para `img/nacar/Nacar_T06_Tela_Holografica.jpg` (1280 × 720). Por cima dela, um **aviso de perigo vermelho piscando**, com anel pulsando, no hexágono da brecha lateral da imagem.
- **Meio** (navegação: Lua, rota pontilhada, nave-mãe, aliados, bússola, velocidade) e **esquerda** (4 canhões com carga, mísseis, hangar com 2 de 6 caças prontos, radar com aliados verdes e inimigos vermelhos e alerta de mira): as duas são desenhadas em canvas, no mesmo estilo de cor, até chegarem os arquivos.
- O suporte procedural tem molduras finas, uma barra flutuante com cristais verdes e um brilho ciano embaixo.

**Brecha lateral (entrada dos soldados)**
- A placa lisa saiu. No lugar há um **rombo de verdade** no casco (≈ 8 × 6,5 m), que dá para o espaço, com:
  - borda grossa rasgada;
  - brilho de metal quente;
  - lascas dobradas para dentro;
  - rachaduras procedurais em volta.
- A **nave dos soldados** fica encostada lá fora, com a **rampa de desembarque aberta** até o rombo e o interior aceso. É procedural, em cinza-azulado, branco e amarelo, com cabine de vidro e 2 motores.
- **Barreira de energia** azul com hexágonos (como a da Véspera) no formato do rombo, pulsando:
  - **Gente não passa:** a colisão vai de z 34,92 a 35,75, na largura do corredor.
  - **Bala passa:** a caixa tem `nb`. O raio do teste passou os 20 m inteiros.
  - Emissor procedural: duas colunas com anéis ciano, barra em cima e no chão.
- Os soldados continuam nascendo ali, como antes.

**Arquivos que entram sozinhos quando o dono mandar** (mesmo nome, nesta pasta; depois rode `python3 tools/opcionais.py`):

| Arquivo | O que troca |
|---|---|
| `img/nacar/Nacar_T07_Navegacao.jpg` (ou `.png`) | tela do meio do telão |
| `img/nacar/Nacar_T08_Armas_Frota.jpg` (ou `.png`) | tela da esquerda do telão |
| `img/nacar/Nacar_T09_Rachaduras.png` (fundo transparente) | rachaduras em volta do rombo da brecha |
| `img/nacar/Nacar_T10_Janela_Vidro.png` (fundo transparente) | vidro das janelas e do bico |
| `models/nacar/Nacar_N01_Nave_Soldados.glb` | nave dos soldados lá fora (comprimento ao longo do casco) |
| `models/nacar/Nacar_J01_Janela.glb` | moldura das janelas (esticada no tamanho de cada vão) |
| `models/nacar/Nacar_J02_Bico.glb` | bico (esconde o bico de vidro procedural) |
| `models/nacar/Nacar_J03_Telao.glb` | suporte do telão (as telas continuam) |
| `models/nacar/Nacar_J04_Barreira.glb` | emissor da barreira da brecha (o campo azul continua) |

**Como o jogo procura os arquivos (sem erro 404):**
- `models/opcionais.json` lista os arquivos que existem em `models/nacar`, `models/vespera`, `models/mapas`, `img/nacar` e `img/vespera`. Ele é gerado por `tools/opcionais.py`.
- O jogo só pede um arquivo opcional se ele estiver nessa lista. Se a lista faltar, faz um HEAD por arquivo, uma vez só.
- A lista central é a `ARTE_OPC` em `js/game.js`. Se uma nave vier virada (rampa do lado errado), ajuste o giro em `ARTE_GIRO`.
- As 16 peças `Nacar_A01…D04` e o `models/mapas/nacar.glb` também passaram a usar a lista: antes eram 17 erros 404 a cada partida no Nácar, agora são 0.

**Desempenho:** cerca de 25 desenhos a mais no mapa inteiro:
- casco e enfeites: 4;
- janelas: 3;
- telão: 6;
- brecha e nave: 10;
- céu: 6.

Não tem luz nova. As texturas são canvas de 128 a 1024 px, e o telão da direita tem 1280 px.

## Atualização — paredes diagonais inteiras, salas dos portais livres, consoles maiores e lados trocados

**O que mudou**
- **Parede girada de verdade no motor.** Antes a colisão só tinha caixas alinhadas a X/Z, então toda parede diagonal virava uma "escadinha" de blocos de 0,25 m. Agora existe a caixa girada (centro, comprimento, espessura, altura, ângulo). Ela vale em tudo: andar e deslizar ao longo da parede, chão/teto (`groundAt`/`ceilAt`/`blockedAt`), tiro e penetração com material e espessura (`rayWorld`/`castPen`, furo de bala com a normal certa), visão dos bots e marcações (`los`/`seeLos`), granada (quica na normal da parede), drone, navegação dos bots e minimapa. Usa a mesma grade espacial das caixas (não pesa no celular).
- **Nácar: 76 paredes diagonais inteiras** no lugar das escadinhas (cada aresta diagonal da planta V4 vira **uma** parede, com a textura da parede correndo ao longo do comprimento). As 11 bordas diagonais das lajes das varandas e os corrimãos diagonais também ficaram lisos (uma peça só, sem degraus).
- **Salas de chegada dos portais (P1, P2, P3):** tiradas as duas divisórias em zigue-zague (era o "monte de parede inútil"). Agora sai da plataforma e anda reto até a porta (vão de 2,2 m). Continua: um sentido só, a porta só abre por dentro (chegando perto dela) e fecha depois de passar; quem está no corredor não entra. Teste andando reto do destino até a saída: P1 4,6 s, P2 2,7 s, P3 3,0 s (antes: ficava preso na divisória). No `montagem.json` cada portal ganhou a nota `paredes_removidas_no_jogo`.
- **Bomb A (cabine):** os 3 consoles A01 cresceram para **2,4 × 2,0 × 1,6 m** (largura × profundidade × altura) para dar para se esconder atrás; colisão acompanha; sobra 1,7 m de passagem entre eles.
- **Lados no Nácar:** aqui quem **ataca são os soldados** e quem **defende são os alienígenas** (nos outros mapas continua atacante alien). Soldado atacante começa com a Sussurro; alien defensor com a Faísca.

**Modelos de parede que valeria fazer (opcional — hoje está resolvido com geometria + as texturas de img/nacar):**
- `Nacar_W01_Diagonal` — painel de parede reto, 4 m de comprimento × 9 m de altura × 0,3 m de espessura, mesma pintura da T02_Parede, com as bordas das pontas chanfradas a 45° para encaixar em canto diagonal sem fresta. Seria esticado no comprimento de cada diagonal.
- `Nacar_W02_Quina45` — coluna de quina para cantos de 135° (onde uma parede reta encontra uma diagonal), 0,6 × 0,6 × 9 m, com friso verde como as lâmpadas da textura; esconde a emenda da textura nos cantos.
- `Nacar_W03_BordaLaje` — perfil da borda das varandas (0,3 m de altura, 0,5 m de fundo, 2 m de comprimento) com a faixa luminosa, para as bordas retas e diagonais das lajes.

## Como jogar
- No menu: modo **Plante a Bomba** (ou Treino mata-mata estilo bomba) → mapa **Nácar**.
- É o primeiro mapa com **3 bombs**: **A Cabine**, **B Motor**, **C Hangar**. Os outros mapas continuam com A e B.
- Ataque (soldados) nasce na **Brecha lateral**; defesa (alienígenas) nasce na **Sala de estratégia**. No Nácar é o contrário dos outros mapas: soldado ataca, alien defende.

## O que foi montado
- **Pisos e paredes**: o contorno do piso térreo e os 6 furos da V4 viraram paredes até o teto (9 m). As paredes usam uma grade de 0,25 m. **O desenho e a colisão são as mesmas caixas**, então não existe parede invisível nem chão mais alto que o desenho.
- **Teto** a 9 m (colisão e desenho).
- **Três varandas (céus)** a 4,5 m: `CEU_B_DEF`, `CEU_C_DEF`, `CEU_C_ATQ`, com laje de 0,3 m onde passam por cima do térreo.
- **Três rampas contínuas** pelas costas das varandas: `R_B_DEF`, `R_C_DEF`, `R_C_ATQ`. Desenho liso; colisão em degraus de 0,15 m por baixo (o boneco sobe até 0,45 m).
- **Corrimãos** em todas as bordas altas das varandas que dão para o térreo, menos nas **quedas** marcadas (2,2 m) e na escada do C. Altura 1,45 m: segura o boneco e não dá para escalar; bala e granada passam.
- **Escada `E_C_ATQ`** do hangar até o céu de ataque do C.
- **Escudo da pista** (popa) e **contenção da brecha**: vidro de energia que bloqueia passagem e tiro.
- **Visor da cabine** (janela) no fundo do A.
- **3 portais** (P1, P2, P3) com anel brilhante, os dois meios-arcos e as **salas de chegada** com as duas divisórias, os batentes e a porta.
- **10 barreiras de preparação** (as da V4), transparentes, do chão ao teto (a `DEF_C1` vai de 4,5 m ao teto e fecha a escada). Somem na largada.
- **Nascimentos**: os 5 de cada equipe da V4.
- **66 peças** do catálogo nas posições e giros do JSON.
- **Bots**: a rede de caminhos cobre o térreo, as rampas, as varandas e a escada. Os 10 nascimentos e os 3 bombs estão ligados. Na defesa, os bots se dividem entre os 3 bombs; no ataque, eles sorteiam um dos 3.
- **Minimapa** próprio, com o térreo e as varandas.
- **Texturas** do dono (T01 Chão, T02 Parede, T03 Teto, T04 Pista C, T05 Rampa), reduzidas para 1024 px em `img/nacar/`. Escala e repetição seguem o JSON de texturas: espelhado onde ele pede espelho e UV em metros da planta antes de centralizar.

## Modelos 3D das peças
- A folha do Tripo `models/nacar/Nacar_16_Tripo.glb` já está ligada. Cada nó `tripo_part_N` vira uma peça (A01=4, A02=2, A03=0, A04=1, D01=3, D02=12, D03=10, D04=13, B01=7, B02=5, B03=8, B04=9, C01=11, C02=6, C03=14, C04=15). Cada modelo é esticado para a medida `lpa_m` do catálogo e segue o giro e o espelho de cada instância.
- A **colisão continua pelos volumes simples**, não pelas malhas.
- Se a folha não carregar, aparece o substituto (volume com o tamanho da peça).
- Se o dono quiser trocar uma peça por um arquivo só dela, basta pôr o arquivo com o nome exato abaixo. O jogo procura sozinho e, se achar, usa no lugar da folha:

| Peça | Arquivo (caminho exato no projeto) |
|---|---|
| A01 Console de voo | `models/nacar/Nacar_A01_Console.glb` |
| A02 Mesa de estratégia | `models/nacar/Nacar_A02_Mesa.glb` |
| A03 Núcleo do motor | `models/nacar/Nacar_A03_Motor.glb` |
| A04 Caça alienígena | `models/nacar/Nacar_A04_Caca.glb` |
| B01 Caixa baixa | `models/nacar/Nacar_B01_Caixa.glb` |
| B02 Armário de carga | `models/nacar/Nacar_B02_Armario.glb` |
| B03 Barricada | `models/nacar/Nacar_B03_Barricada.glb` |
| B04 Cilindro de energia | `models/nacar/Nacar_B04_Cilindro.glb` |
| C01 Meio arco | `models/nacar/Nacar_C01_Arco.glb` |
| C02 Plataforma de chegada | `models/nacar/Nacar_C02_Plataforma.glb` |
| C03 Botão interno | `models/nacar/Nacar_C03_Botao.glb` |
| C04 Folha da porta | `models/nacar/Nacar_C04_Porta.glb` |
| D01 Assento | `models/nacar/Nacar_D01_Assento.glb` |
| D02 Nervura de parede | `models/nacar/Nacar_D02_Nervura.glb` |
| D03 Luminária | `models/nacar/Nacar_D03_Luminaria.glb` |
| D04 Balizador de pista | `models/nacar/Nacar_D04_Balizador.glb` |
| Cenário inteiro (casco, pisos, paredes) | `models/mapas/nacar.glb` (em metros, origem no canto superior esquerdo da planta, igual ao montagem.json) |

Quando `models/mapas/nacar.glb` existir, o jogo mostra esse modelo e esconde as paredes e pisos substitutos. A colisão continua a da planta.

## Divergências por ID
- **Paredes (todas)**: grade de 0,25 m. Nas paredes em diagonal, a borda vira uma "escadinha" de até ~0,18 m em relação à linha da planta. O desenho segue a mesma escadinha. Fica perfeito quando o cenário 3D (`nacar.glb`) chegar.
- **R_B_DEF, R_C_DEF, R_C_ATQ**: a colisão é uma escada de 30 degraus de 0,15 m, e o desenho é a rampa lisa por cima. O pé pode ficar até 0,15 m acima da superfície.
- **E_C_ATQ**: a planta pede uma escada vertical (mesmo ponto em baixo e em cima). O jogo não tem escalada de escada de mão, então virou uma **escada íngreme** de 15 degraus de 0,30 m. Ela começa na aproximação (`aproximacao_xyz`, 3,5 m antes) e sobe até a borda da varanda, com 1,2 m de largura.
- **CEU_B_DEF, CEU_C_DEF, CEU_C_ATQ**: corrimão de 1,45 m nas bordas abertas (a V4 não dá a altura). Bala passa.
- **P1, P2, P3**: versão simples. Ao entrar no anel (gatilho de 1,8 × 0,65 × 2,6 m), o jogador é levado para o `destino_xyz` da sala, virado para a saída (+Z). Recarga de 1,2 s.
  - Só jogadores usam portal. **Bots não usam** e não entram nas salas.
  - O P3 fica desligado na preparação (como a V4 pede). P1 e P2 ficam ligados na preparação, porque estão na área da defesa.
- **C04-001, C04-002, C04-003 (portas)**: abrem quando o jogador está **dentro da sala, perto da porta**. Sobem 2,85 m e fecham 1,2 s depois que ele sai. De fora não abrem.
  - O botão **C03** é só visual: abre por proximidade, por dentro.
  - O estado da porta é de cada aparelho (no multijogador não é sincronizado).
  - A folha fechada bloqueia tiro.
- **C01 (meios-arcos)**: colisão só no pé e no corpo do meio-arco (até 2,4 m), medida na malha. O vão do anel e a curva de cima não têm colisão.
- **A03-001 (motor)**: colisão em octógono (3 caixas) de raio 2,2 m e altura 5,6 m.
- **A04-001, A04-002 (caças)**: colisão medida na malha do Tripo, com 14 caixas em duas faixas de altura (0–1 m e 1–2,1 m). As asas não chegam na escada nem na pista.
- **A02-001 (mesa)**: colisão de 80% × 85% do lpa, porque a mesa é sextavada.
- **B04 (cilindros)**: colisão de 85% do lpa.
- **B01-001 (340°) e B01-004 (40°)**: giro fora de 90°, então a colisão é feita com várias caixas pequenas por dentro da peça.
- **D02, D03, D04, C02, C03**: sem colisão, como no catálogo.
- **Zonas de plantio** (a V4 deixa em aberto): círculos no chão.
  - A: centro (47,5; 38,8), raio 5 m.
  - B: em volta do motor, centro (86,5; 38,4), raio 6,5 m.
  - C: centro (120,5; 39,4), raio 4,8 m, entre os dois caças e fora da escada.
  - Coordenadas da planta. No jogo, cada coordenada tem [90, 0, 39] subtraído.
- **Barreiras de preparação**: vão do chão até o teto (9 m) em vez de uma altura fixa. Duram 20 s (o padrão do modo nos mapas com barreira).
- **Visão entre as equipes na preparação**: não foi medida em 3D (pendência da V4).
- **Luzes**: 8 luzes pontuais (cabine, nexo, estratégia, doca, motor, hangar), poucas por causa do celular. As luminárias D03 brilham sem luz própria.

## Arquivos
- `tools/nacar/montagem.json`: cópia do JSON do dono.
- `tools/nacar/gerar_nacar.py`: gera `js/nacar_data.js`. Se o JSON mudar, rode `python3 tools/nacar/gerar_nacar.py`.
- `js/nacar_data.js`: dados gerados (não editar à mão).
- `js/game.js`: `buildNacar`, `nacTick` (portas e portais), tabela `NACAR_GLB`, folha `NACAR_SHEET`, e a bomba com 3 locais (`siteNames`).
- `img/nacar/`: as 5 texturas em 1024 px.
- `models/nacar/Nacar_16_Tripo.glb`: folha das 16 peças.
