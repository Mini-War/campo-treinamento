# Mapa Nácar (Plante a Bomba) — relatório da montagem

Base: planta V4 e `montagem.json` (V4 • montagem 1.0), mais `Nacar_V4_Texturas.json` e a folha do Tripo com as 16 peças.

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
