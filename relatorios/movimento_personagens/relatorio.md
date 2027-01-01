# Movimento dos personagens: nível 1, cabeça flutuando, caixas de acerto e o que falta nos níveis 2 a 5

Conferi os 10 personagens (Soldado 1 a 5 e Alien 1 a 5) no Campo de Treinamento, quadro a quadro, com fotos e medidas. Também testei online com dois navegadores (anfitrião e amigo).
Dano, tempos, velocidade, munição e HUD não mudaram.

## 1. A cabeça flutuando ao deitar: causa e correção

Achei **duas** coisas erradas no "deitar":

### a) Sistema antigo (sem esqueleto): a cabeça ia parar 1 m acima do corpo (os 10 personagens)

- **Quando aparece:** com "Animação nova com esqueleto" desligada, com `?anim=velha`, e também nos primeiros segundos da partida, enquanto o modelo com esqueleto ainda está baixando. No celular essa espera é maior, então é fácil ver.
- **Causa:** nesse sistema a cabeça é um pedaço separado, e ela girava em volta dos pés, não do pescoço. Deitado, a cabeça gira 0,9 para olhar para a frente. Com o centro do giro nos pés, ela subia mais de 1 m e ficava solta no ar.
- **Correção:** a cabeça agora gira em volta do pescoço. O pescoço é medido no próprio modelo: é o ponto mais baixo da cabeça.
- **De quebra:** mirar para cima fazia a cabeça olhar para baixo, e mirar para baixo, para cima. O sinal foi invertido.
- Foto: `1_cabeca_flutuando_sistema_antigo_antes_depois.jpg` (em cima antes, embaixo depois).

### b) Sistema com esqueleto: deitado, o corpo afundava no chão e o rosto ficava virado para o chão

Medi a pele de verdade de cada boneco deitado (todos os vértices, com a animação aplicada):

- **Antes:**
  - a cabeça entrava de 15 a 30 cm no chão (até 45 cm mirando para baixo);
  - o peito entrava de 6 a 31 cm;
  - o rosto ficava enfiado no chão, e de frente só se via o alto do capacete;
  - a arma ficava escondida embaixo do corpo.
- **Causa:** a altura do deitado era a mesma para todos (0,32 m). Os chibis têm cabeça e peito grandes, e cada um tem uma espessura. Além disso, o tronco usa a pose "segurando o fuzil em pé" deitada junto com o corpo, então o rosto apontava para o chão.
- **Correção:**
  - **Altura por personagem:** a altura é medida em cada um. O corpo inclina um pouco: os pés ficam no chão e o peito sobe. Depois sobe só o que faltar. Nada afunda mais de 5 cm.
  - **Cotovelos e cabeça:** deitado, o boneco apoia nos cotovelos. O peito sobe um pouco, o pescoço e a cabeça olham para a frente, e a arma aparece apontando para a frente.
  - **Cabeça que ainda iria para dentro do chão** (mirando muito para baixo, por exemplo): o pescoço levanta a cabeça.
  - **Entrar e sair do deitado:** a mudança é suave, sem estalo.
- Foto: `2_deitado_esqueleto_antes_depois_frente.jpg` (os 10 de frente; em cima antes, embaixo depois).

| Deitado (menor altura da pele, em metros; negativo = dentro do chão) | Cabeça antes → depois | Corpo antes → depois |
|---|---|---|
| Soldado 1 | −0,23 → +0,25 | −0,10 → +0,03 |
| Soldado 2 | −0,12 → +0,32 | −0,12 → +0,03 |
| Soldado 3 | −0,21 → +0,35 | −0,13 → +0,04 |
| Soldado 4 | −0,27 → +0,24 | −0,05 → +0,02 |
| Soldado 5 | −0,28 → +0,25 | capa −0,58 → −0,22 |
| Alien 1 | −0,18 → +0,40 | −0,18 → +0,02 |
| Alien 2 | −0,26 → +0,51 | −0,31 → +0,03 |
| Alien 3 | −0,17 → +0,46 | −0,25 → +0,07 |
| Alien 4 | −0,21 → +0,39 | −0,21 → +0,05 |
| Alien 5 | −0,21 → +0,27 | −0,08 → −0,03 |

Com a cabeça olhando para a frente, ela fica apoiada nos ombros, a 0,2–0,5 m do chão, e não solta no ar. Num chibi de cabeça enorme, olhar para a frente deitado só é possível assim.

## 2. Caixas de acerto (hitbox): agora seguem o corpo

### Como era

- Cada personagem tinha **3 esferas fixas** (cabeça, peito e pernas), presas na posição do jogador. Elas mudavam só pela postura (em pé, agachado, deitado).
- **Deslize, deslize de lado e pulinho para trás:**
  - o jogo usava as esferas de agachado;
  - no deslize o corpo deita para trás e a cabeça fica 50 cm atrás e abaixo, e a esfera da cabeça ficava no ar, onde não tinha nada;
  - no pulinho para trás o corpo sobe 40 cm, e a cabeça ficava acima da esfera.
- **Ao deitar:** as esferas pulavam na hora para a posição de deitado, enquanto o boneco ainda levava 0,3 s para deitar.

### Como ficou

- Nos 10 personagens com esqueleto, as 3 esferas seguem os ossos depois da pose final (animação, mira, Animação+):
  - **cabeça:** no centro real da cabeça de cada modelo, medido nos vértices presos ao osso da cabeça;
  - **peito:** no osso do peito;
  - **pernas:** entre os joelhos.
- **O tamanho das esferas não mudou** (o mesmo de em pé, agachado e deitado).
- **Em pé, quase igual:** o peito e as pernas ficam no mesmo lugar (peito a 0,90–0,91 m, antes 0,92 m). A esfera da cabeça fica 3 a 13 cm mais baixa (1,42–1,52 m, conforme o personagem; antes 1,55 m para todos), que é onde a cabeça de cada modelo realmente está. A esfera continua cobrindo a cabeça inteira, então em pé ninguém ficou mais fácil nem mais difícil de acertar, além de bater com o desenho.
- **Na 1ª pessoa:** o tronco fica escondido na sua tela. As esferas são medidas como os outros jogadores veem você.
- **Sem esqueleto** (sistema antigo ou modelo ainda baixando): continuam as esferas fixas. Agora o deslize e o pulinho para trás também têm a altura certa.
- **Deitado:** com a cabeça olhando para a frente, a esfera da cabeça fica onde a cabeça está (centro a ~0,8–0,9 m, antes 0,38 m). Isso é "igual ao desenho". Mas um jogador deitado atrás de uma caixa baixa mostra um pouco mais a cabeça do que antes.
- Fotos (em cima antes, embaixo depois; estados: deitando, deitado, deslize, deslize de lado, pulinho para trás, pulo): `3_caixas_de_acerto_<personagem>_antes_depois.jpg`, uma para cada um dos 10.

### Online (mesma caixa no anfitrião e no amigo)

- **Quem decide o acerto:** é quem atira, usando o boneco que aparece na tela dele. Por isso a caixa precisa bater com o desenho que o outro vê.
- **Problema encontrado:** o jogo mandava só "está deslizando" e não para onde.
  - Quem via de fora sempre via um deslize **para a frente**, mesmo quando o outro deslizava de lado ou dava o pulinho para trás.
  - Com isso, o desenho e a caixa ficavam diferentes dos de quem deslizava.
- **Correção:** agora vai junto a direção do deslize. Versões antigas do jogo que não mandam a direção continuam vendo o deslize para a frente, como antes.
- **Teste com 2 navegadores reais (X1):**
  - o amigo viu a direção certa nos três casos (frente 0, lado −1,57, trás −3,14);
  - as esferas do deitado ficaram iguais nos dois lados (diferença de 0 cm nas alturas);
  - no deslize, o amigo vê com o atraso normal da rede (~0,1–0,2 s).
- Foto: `5_online_amigo_ve_deslize_e_deitado.jpg` (tela do amigo: deslize para a frente, de lado, pulinho para trás e deitado).

## 3. Movimento do nível 1 (Soldado 1 e Alien 1)

Conferidos em 3ª pessoa (como os outros veem) e na 1ª pessoa, quadro a quadro. Folhas: `6_folha_sold1.jpg` e `6_folha_alien1.jpg`.
Ordem dos quadros:
- parado, andar, correr, para trás, de lado, diagonal, diagonal para trás, girar parado;
- agachar, andar agachado, agachado de lado, deitar, rastejar;
- pulo (subindo), pulo (no alto), deslize, deslize de lado, pulinho para trás;
- mirar para cima, mirar para baixo, atirar, recarregar, granada, morte.

| Estado | Soldado 1 | Alien 1 |
|---|---|---|
| Parado, andar e correr nas 8 direções, girar parado | ok | ok |
| Agachado parado | **corrigido** (o joelho entrava 12 cm no chão) | ok |
| Andar agachado / de lado | ok (o pé arrasta um pouco de lado*) | ok* |
| Deitar, rastejar, entrar e sair | **corrigido** (afundava; rosto no chão) | **corrigido** |
| Pulo e aterrissagem | ok | ok |
| Deslize, deslize de lado, pulinho para trás | ok no desenho; **corrigido** na caixa de acerto e online | idem |
| Mirar para cima e para baixo, atirar, recarregar, granada | ok | ok |
| Plantar/desarmar | ok (não mudou desde a fase 4) | ok |
| Morte | ok; **corrigido:** a arma que cai ficava no chão depois que o corpo sumia | idem |
| 1ª pessoa (parado, andando, agachado, deitado, deslize, pulo, recarga, granada) | ok | ok |

\* As animações de lado quase não levantam o pé (já anotado no pacote Animação+). Precisa de animação nova para ficar perfeito.

Outras coisas que medi e que estão ok:
- **Troca brusca de pose num quadro:** não há estalo nas transições. As maiores mudanças são:
  - a corrida, porque a corrida a 7 m/s faz a perna dar 3 passadas por segundo;
  - o início do arremesso da granada, que é rápido de propósito.
- **Mão de apoio na arma:** fica na arma em pé, andando, agachado e mirando. No deslize ela se afasta uns 15 cm (veja a lista abaixo).

## 4. Níveis 2 a 5: o que tinha de errado, o que corrigi e o que precisa de arte

Folhas de cada um: `6_folha_<personagem>.jpg`, na mesma ordem de quadros do item 3.

| Personagem | Corrigido agora | Ainda precisa (arte/animação) |
|---|---|---|
| Soldado 2 | Deitado (afundava 12 cm; rosto no chão). Caixas de acerto. | A arma colada no modelo da Tripo faz a mão esquerda ficar longe da arma (34–57 cm). Precisa do modelo novo em pose A, sem arma. Na 1ª pessoa usa os braços do Soldado 1. |
| Soldado 3 | Deitado (afundava 13 cm). Caixas de acerto. | Deitado, os pés ficam 13 cm acima do chão (a animação levanta as pernas). |
| Soldado 4 | Deitado. Agachado (o joelho entrava 14 cm no chão). Capa no chão. Caixas de acerto. | A capa balança por código, mas não tem pesos próprios. Na 1ª pessoa usa os braços do Soldado 1. |
| Soldado 5 | Deitado. Capa deitado (entrava 58 cm no chão → 22 cm). Caixas de acerto. | A capa ainda entra um pouco no chão deitado e agachado, porque a pele da capa entre os ossos não tem colisão. Um modelo com capa mais curta ou com ossos próprios resolve. |
| Alien 2 | Deitado (afundava 31 cm, o que mais afundava). Caixas de acerto. | Nada grave. |
| Alien 3 | Deitado (afundava 25 cm). Caixas de acerto. | Nada grave. |
| Alien 4 | Deitado (afundava 21 cm). Caixas de acerto. | Nada grave. |
| Alien 5 | Deitado. Agachado (joelho). Caixas de acerto. | O tentáculo do meio fica colado às costas na malha. Na 1ª pessoa usa os braços do Alien 1. |

Para todos (nível 1 também), precisa de animação nova:

1. **Deitado de verdade para chibi:** uma animação "prone" feita para cabeça grande, com os cotovelos no chão, a arma na frente e a cabeça baixa. Hoje é a pose de pé deitada e ajustada por código.
2. **Rastejar com os braços:** hoje só as pernas mexem ao rastejar. O tronco fica parado segurando a arma.
3. **Passos de lado e agachado de lado** que levantem o pé. Hoje o pé arrasta um pouco.
4. **Corrida própria para chibi:** a animação de corrida é de um humano de perna longa. A 7 m/s a perna do chibi tem que dar 3 passadas por segundo, o que parece apressado.
5. **Deslize com a mão de apoio na arma:** no deslize a mão esquerda sai da arma uns 15–20 cm. Dá para corrigir também por código, com IK do braço esquerdo, num próximo passo.

Texto para o ChatGPT/Tripo (Soldado 2, já pedido na fase 5 e ainda necessário): "Soldado chibi nível 2, mesmo visual atual, em pose A (braços abertos uns 45° para baixo, mãos abertas e vazias, sem arma), vistas frente, trás, esquerda, direita e 3/4, altura 1,9 m".

## 5. Testes

- **Regressão:**
  - `modes.js bomba vespera 12` e `modes.js bomba nacar 12`: "end shown false ERR []";
  - `modes_rig.js mmb lua 12`: "end shown false ERR []";
  - `campo3.js`: "ERROS []".
- **Bots:** `bots_v2/testes/quick.js bomba vespera impossivel 60`: `ERR []`.
- **X1 online:** `itens_online.js x1 nacar1 portal,sapatos`, com 2 navegadores e servidor PeerJS local: "ERROS A [] B []", "FALHAS 0".
- **Online com deslize e deitado (teste novo):** veja o item 2.
- **Desempenho:** mesma cena de 10 bonecos perto, CPU da animação por quadro:
  - antes 1,18–1,68 ms;
  - depois 1,24–1,55 ms.
  - As esferas novas custam uma leitura de 3 ossos por boneco. O FPS do Chromium sem placa de vídeo variou muito com a máquina ocupada (de 0,3 a 8 nos dois lados), por isso não serve para comparar.
- **Sem erros no console** em todos os testes.

## Arquivos

`js/game.js`:
- **Caixas de acerto:** `hitParts` (esferas pelos ossos), `rigHB` e `rigHeadC` (centro da cabeça), `HB_R`.
- **Deitado e ajoelhado:** `rigProneLift`, `rigProneHead`, `PRONE_EXT` (cotovelos e cabeça), `rigKneel` e a tabela por personagem `prL`/`knL`.
- **Sistema antigo:** cabeça girando no pescoço e sinal da mira.
- **Capas:** colidem com o chão também com o boneco vivo.
- **Arma que cai:** some junto com o corpo, e não fica no chão quando o personagem é trocado.
- **Online:** direção do deslize (`sa`).
