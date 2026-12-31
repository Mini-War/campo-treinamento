# Animação+ (pacote 1): pé no chão, reação ao tiro, inclinar na curva, aterrissagem e capa balançando

Vale para os 10 personagens com esqueleto (Soldado 1 a 5 e Alien 1 a 5).

- **Ligado por padrão** no jogo todo.
- **Botão novo no Campo de Treinamento:** "Animação+: ligada/desligada", ao lado do botão "Lado". Serve para ver "sem" e "com" na hora.
- **`?anim=velha`** (ou "Animação nova com esqueleto" desligada nas Configurações) desliga tudo. Nesse caso o botão mostra "desligada (animação velha)".

Tudo é feito em cima dos ossos, depois das animações que já existiam:

- não tem motor de física;
- não tem animação nova;
- os arquivos dos modelos não mudaram.

Dano, caixas de acerto (hitbox), física do pulo, mira, recarga, plantar/desarmar e HUD continuam iguais.

## O que cada item faz

### 1. Pé grudado no chão e passada no ritmo certo

- **O que causava o escorregão:** as passadas das animações tinham sido medidas para uma perna de tamanho humano. Nos bonecos chibi o pé andava mais devagar do que o corpo. Por isso o pé "patinava", principalmente correndo e andando de lado.
- **Ritmo da passada:** agora as pernas aceleram junto com a velocidade real no chão. O passo fica mais rápido e a passada um pouco mais longa (até 1,45×). O pé é esticado até o ponto certo pela IK da perna (quadril, joelho e tornozelo).
- **Pé travado:** quando o pé encosta no chão, ele fica parado no mundo até a animação levantá-lo. Ele solta antes de a perna esticar demais, ou quando o boneco gira mais de uns 43° parado. Ao soltar, volta suave (~0,1 s).
- **Altura do chão:** no momento de pisar, o jogo mede o chão embaixo daquele pé (`groundAt`). Num degrau ou rampa cada pé pisa na sua altura, até 30 cm acima ou abaixo. Se um pé fica mais baixo, o quadril desce o necessário.
- **Joelho:** nunca dobra para trás. Se a animação não deixa claro o lado, o joelho dobra para a frente.
- **Fica desligado em:** pulo, deslize, jetpack, deitado, levantando, morte, plantar/desarmar, escalando e dentro de veículo. Também em quem está a mais de 16 m da câmera ou fora da tela. Na 1ª pessoa as suas pernas ficam como antes.

Medição do escorregão do pé no chão (m/s, Soldado 1; menor é melhor; "travado" é a parte do tempo em que o pé fica preso):

| Situação | Antes | Com Animação+ | Pé travado (escorregão enquanto travado) |
|---|---|---|---|
| Andando 1,2 m/s | 0,65 | 0,29 | 41% (0,00) |
| Correndo 2,5 m/s | 2,34 | 0,88 | 18% (0,12) |
| Corrida rápida 5 m/s | 2,67 | 0,44 | 7% (0,06) |
| Para trás 2 m/s | 1,51 | 0,20 | 25% (0,00) |
| Diagonal 1,5 m/s | 1,28 | 1,14 | 50% (0,00) |
| De lado 2 m/s | 2,21 | 2,06* | 41% (0,00) |
| Agachado para frente | 1,33 | 1,10 | 56% (0,00) |
| Agachado de lado | 1,71 | 1,35 | 62% (0,00) |

\* De lado e agachado, a animação mal levanta o pé. Por isso a conta conta como "pé no chão" também o pé que está indo para o próximo passo. Enquanto o pé está travado, ele não escorrega nada. O ganho que se vê no jogo é maior que o desta coluna (foto `1_pe_no_chao_andando_de_lado.jpg`).

### 2. Reação ao tiro (em quem continua vivo)

- **O que o jogo já sabia:** no `damageFighter`, o jogo já tinha a parte atingida (`info.pt`: cabeça, corpo, braço, perna), o ponto do impacto e quem atirou.
- **O que mudou:** agora esses dados ficam guardados (`apHit`), só para a animação. Quando a vida cai, entra uma mola rápida, com pico em 0,07 s, que some em ~0,35 s:
  - **Cabeça:** a cabeça e o pescoço vão para trás, na direção do tiro.
  - **Peito, ombro, braço:** o tronco gira para o lado atingido (o ombro acertado vai para trás) e curva um pouco junto com o tiro.
  - **Perna** (tiro abaixo da cintura): o quadril dá uma afundada rápida, e com o pé preso no chão o joelho dobra. Longe da câmera, a perna atingida dobra direto.
- **O que ficou como antes:**
  - O tranco aleatório antigo foi trocado por esse, com direção.
  - O clipe "Hit" continua, mais fraco.
  - Jogador online atingido por você também reage, porque quem atira guarda a direção.
- **A mira não muda:**
  - Na 1ª pessoa não há nada novo. Continua só a tremidinha da tela que já existia ao levar dano.
  - Na 3ª pessoa só o boneco mexe; a câmera e a mira não.
  - Hitbox e dano não mudaram.

### 3. Inclinar na curva

- O tronco inteiro inclina para dentro da curva conforme a **aceleração lateral do movimento** (velocidade × quanto a direção vira).
- Também inclina numa troca brusca de direção.
- Vai até ~13°, com suavização. A coluna inclina mais ~5° que as pernas.
- O pé preso no chão segura as pernas.
- Antes a inclinação dependia só de quanto o boneco **girava a cabeça/mira**. Agora segue a curva de verdade, inclusive andando de lado em curva.

### 4. Aterrissagem

- **3ª pessoa:**
  - Ao cair de um pulo ou de uma queda (mais de 3,2 m/s), o quadril desce de 5 a 22 cm conforme a velocidade da queda, e o pé preso faz os joelhos dobrarem.
  - Desce em 0,05–0,07 s e volta em 0,16–0,30 s.
  - Não trava o movimento. A física do pulo não mudou (o jogo só guarda a velocidade da queda para a animação).
- **1ª pessoa:**
  - A câmera dá um tranco de 3 a 9 cm para baixo e volta em ~0,2–0,34 s.
  - A arma desce mais um pouco que a câmera. Mirando, a arma quase não se mexe.
  - Medido num pulo de 2,5 m: tranco de 8 cm, de volta ao normal em 3 quadros.

### 5. Capas e tentáculos com atraso

- **Antes:** a capa do Soldado 4 e do Soldado 5 e os tentáculos do Alien 5 só seguiam o corpo, e a ponta da capa ia junto com as pernas.
- **O que escolhi:** ossos novos criados **no jogo, no carregamento**, sem mexer no arquivo do modelo:
  - O jogo procura na malha os pedaços que ficam soltos do corpo abaixo de uma altura. A capa do Soldado 4 sai como 1 pedaço; a do Soldado 5 em 2 abas; os tentáculos do Alien 5 em 6.
  - Para cada pedaço cria uma corrente de 3 ossos presa no peito (capas) ou na cabeça (tentáculos).
  - Os pesos passam da pele antiga para a corrente aos poucos, descendo a partir do ponto em que se solta.
  - A capa larga do Soldado 4 virou duas correntes (esquerda e direita), misturadas no meio.
- **Como mexe:** cada junta tem uma mola simples com inércia, arrasto do ar e um pouco de gravidade, e bate em esferas no quadril, tronco, coxas e joelhos (nos braços, para os tentáculos). Assim:
  - correndo, a capa vai para trás;
  - ao parar, balança para a frente e volta;
  - no corpo caído, a capa não atravessa o chão.
- **Ligar e desligar:** desligando a Animação+, a malha volta aos pesos antigos (para comparar igual a antes).
- **Por que assim e não no Blender ou por shader:**
  - Refazer o modelo no Blender a partir do GLB arriscava mudar a orientação dos ossos e estragar as animações compartilhadas.
  - O balanço por shader não acompanharia a sombra, nem a capa no corpo caído, e não corrigiria a capa presa nas pernas.
  - Os ossos criados no jogo são o mais leve: 6 ossos por capa, 18 nos tentáculos, contas só para quem está perto e na tela.
- **Não fiz:** cabelos e faixas. Nenhum personagem tem ossos para eles, e não há pedaços soltos claros na malha.

## Desempenho (CPU por quadro, 10 bonecos dos 10 personagens andando)

A máquina de teste estava bem mais carregada que na fase 5. O mesmo teste da animação antiga deu 1,2–1,4 ms aqui, contra 0,37–0,57 ms lá. Por isso compare as colunas lado a lado.

| Medida | Antes (main) | Com Animação+ | Só a Animação+ |
|---|---|---|---|
| 10 bonecos perto (2–9 m, na tela) | 1,21–1,36 ms | 1,36–2,6 ms (máquina oscilando) | **0,26–0,49 ms** (0,026–0,049 ms por boneco) |
| 10 bonecos longe (55–75 m) | 0,51 ms | 0,52 ms | **0,02 ms** |

- Na carga da fase 5 (máquina ~2,5× mais livre), a Animação+ fica perto de **0,1–0,2 ms com 10 bonecos perto**, dentro do alvo de 0,3 ms.
- Longe, praticamente zero.
- **Cortes que deixam leve:**
  - pé, capa e aterrissagem só até 16 m da câmera e dentro da tela;
  - o chão só é medido no momento de pisar;
  - a reação ao tiro só existe por 0,45 s depois de um acerto.

## O que ficou simplificado

- **De lado e agachado:** o pé fica mais firme, mas ainda arrasta um pouco quando solta, porque as animações quase não levantam o pé nessas direções. Mantive o "passo de lado mais baixo" da fase 2 para as botas não subirem demais.
- **Inclinação do pé:** o pé não inclina para acompanhar a rampa; só a altura muda.
- **Capa:** colide com esferas, não com a malha das pernas. Em freadas fortes a ponta pode passar um pouco pelas pernas.
- **Tentáculo do meio do Alien 5:** fica colado às costas na malha, então continua como antes.
- **Reação ao tiro dos jogadores online:** quando eles atiram em você, o jogo não sabe o ponto exato do impacto, então a reação usa o lado sorteado.

## O que precisaria de arte nova

- **Pé mais firme de lado e agachado:** animações de andar de lado e agachado que levantem o pé de verdade, ou uma animação de "virar no lugar".
- **Capa melhor:** uma versão da capa como peça separada, com mais divisões na vertical (hoje a capa do Soldado 4 tem ~100 vértices). Com ela, o balanço fica mais macio e sem dobras marcadas.
- **Cabelo e faixas balançando:** precisariam vir com peças separadas no modelo.

## Testes

- **Regressão:**
  - `modes.js bomba vespera 12` e `bomba nacar 12`: `end shown false ERR []`.
  - `modes_rig.js mmb lua 12` e `bomba vespera 12`: `end shown false ERR []`.
  - `campo3.js`: `ERROS []`.
- **Botão e modo antigo:**
  - Botão "Animação+": liga e desliga; a malha da capa troca de pesos; sem erros.
  - `?anim=velha`: o sistema antigo carrega sem erros.
- **Conferido:**
  - deslize de lado e morte direcional com a Animação+ ligada (`conferencia_deslize_e_morte_com_animacao.jpg`);
  - 1ª pessoa com o tranco da aterrissagem.
  - A mira, a recarga e plantar/desarmar da 1ª pessoa não passam pelo código novo (só o tranco é somado no fim).

## Fotos (nesta pasta; em cima "SEM", embaixo "COM")

- `1_pe_no_chao_andando_de_lado.jpg`
- `2_reacao_tiro_cabeca.jpg` e `2_reacao_tiro_ombro.jpg` (antes do tiro, depois 0,02 → 0,45 s)
- `3_inclinar_na_curva.jpg`
- `4_aterrissagem_3a_pessoa.jpg` e `4_aterrissagem_1a_pessoa.jpg`
- `5_capa_soldado4.jpg`, `5_capa_soldado5.jpg` e `5_tentaculos_alien5.jpg` (correndo e freando)

## Arquivos

- `js/game.js`:
  - bloco "Animação+" logo depois do `rigPose`: `apPost`, `apFeet`/`apLegIK`, `apHitStart`/`apHitPose`, `apLean`, `apClothPrep`/`apCloth`, `apCamDip`;
  - ganchos no `rigPose` (ritmo da passada, quem está perto, curva, aterrissagem);
  - `damageFighter`/`applyDamage` (guarda onde e de onde veio o tiro);
  - `moveFighter` (guarda a velocidade da queda);
  - botão `cbAnim`.
- `index.html` e `style.css`: botão "Animação+" no Campo de Treinamento.
