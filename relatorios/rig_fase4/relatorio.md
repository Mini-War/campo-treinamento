# Rig fase 4: plantar e desarmar com as mãos, troca de arma com tempo e engatilhar

Vale só para o **Soldado 1** e o **Alien 1** com **"Animação nova com esqueleto"** ligada.
Com `?anim=velha` ou com a opção desligada, tudo volta ao jeito antigo. Os outros 8 personagens não mudaram.
Os tempos de plantar (3 s) e de desarmar (7 s, ou 3,5 s com kit), o dano, a munição, o HUD e o modo X1 não mudaram.

## 1. Plantar e desarmar a bomba

- **1ª pessoa:**
  - A arma abaixa e sai da tela, e o aparelho aparece **embaixo, no canto direito**. O centro da tela fica livre para ver inimigos.
  - A mão esquerda segura a lateral do aparelho.
  - A direita fica com a **mão fechada e o indicador esticado**: como as luvas e garras do modelo são um punho sem ossos nos dedos, o indicador é uma peça própria presa à mão, com unha clara nas garras do alien.
- **Plantar:** o dedo aperta a sequência do código, cada tecla afunda e o visor enche. No fim aperta o botão verde ("go").
- **Desarmar com kit:** aparece o controle do kit (com antena e visor) e o dedo aperta os botões dele. O kit já era 2× mais rápido, e isso não mudou.
- **Desarmar sem kit:** um alicate na mão direita corta os três fios, um de cada vez, conforme o progresso.
- **O gesto só acompanha o progresso do jogo** (BOMB.pp e BOMB.dp). Soltar o botão no meio faz o aparelho descer e a arma voltar.
- **3ª pessoa** (outros jogadores, e o próprio jogador quando a câmera está em 3ª pessoa): agachado, a arma some da mão e as duas mãos vão ao aparelho no chão (plantar) ou à bomba (desarmar). A direita aperta as teclas, o kit aparece na mão esquerda e o alicate na direita.
- Funciona para os dois lados. Testei numa partida real com o Soldado 1 na Véspera e com o Alien 1 no Nácar: plantar, cancelar no meio (o progresso volta a 0 e a arma volta), plantar até o fim, e desarmar com e sem kit.

## 2. Troca de arma com tempo (tabela `SWAP_T` em `js/game.js`)

| Tempo | Principal | Pistola | Faca |
|---|---|---|---|
| Guardar | 0,20 s | 0,15 s | 0,10 s |
| Puxar (já com o engatilhar) | 0,30 s | 0,25 s | 0,15 s |

- Principal → pistola: 0,45 s. Medido no teste, o primeiro tiro só sai no quadro 13 (0,43 s), segurando Atirar o tempo todo.
- Durante a troca não dá para atirar, golpear nem começar a recarga.
- Trocar de novo no meio **inverte sem saltar**: a arma que estava descendo volta a subir do ponto em que estava.
- **1ª pessoa:** a arma atual abaixa e sai da tela, e a outra sobe, com as mãos acompanhando.
- **3ª pessoa:** a arma abaixa. A **principal fica visível nas costas**, na diagonal, e a **pistola no coldre da perna direita** quando não estão na mão (vale para quem vê de fora e para o próprio jogador em 3ª pessoa). A faca e os itens ficam como antes.
- Os bots com Soldado 1/Alien 1 usam a mesma regra, porque a troca passa pela mesma função.
- **Atenção:** como pedido, a espera só vale para Soldado 1/Alien 1 com a animação nova, então nos outros personagens a troca continua instantânea. Isso dá uma pequena desvantagem a quem usa os personagens novos. Sugiro ligar a mesma espera para todos quando os outros 8 ganharem esqueleto, ou já agora (é uma linha: `swapOn`).
- Jogadores online aparecem trocando na hora (a espera é calculada só no aparelho de quem joga).

## 3. Engatilhar

- **Ao puxar a arma:** no fim do tempo de puxar, a mão de apoio vai ao ferrolho ou ao slide e dá o primeiro puxão. Na escopeta de bombear é a bomba; nas armas de ferrolho, o ferrolho. Nas armas de energia do alien acende um **brilho verde de ativação** na arma.
- **Depois da recarga:** só quando a arma **estava vazia**. Escolhi pular quando ainda tinha bala, como nos jogos grandes. O puxão entra nos últimos 16% da recarga, então a duração não muda.
- Na 3ª pessoa a arma só abaixa e sobe; o puxão aparece só na 1ª pessoa (parcial).

## Imagens (nesta pasta)

- `plantar_desarmar_1p_soldado.jpg` e `plantar_desarmar_1p_alien.jpg`: plantar, desarmar com kit e sem kit, a 15%, 50% e 95%.
- `partida_real_plantar_cancelar_desarmar.jpg`: na partida (Véspera e Nácar): plantando, depois de cancelar, desarmando à mão e com kit.
- `plantar_desarmar_3p_agachado.jpg`: 3ª pessoa agachado, de frente e de lado.
- `arma_nas_costas_e_coldre_3p.jpg`: fuzil na mão (pistola no coldre), pistola na mão (fuzil nas costas), faca.
- `troca_de_arma_1p_e_inverter.jpg`: fuzil → pistola quadro a quadro e a inversão no meio.
- `troca_de_arma_3p.jpg`: a mesma troca vista de fora.
- `engatilhar_depois_da_recarga.jpg`: fim da recarga vazia, com o puxão no ferrolho (soldado e alien).

## Testes

- Partida real de Plante a Bomba com os dois personagens (plantar, cancelar, desarmar com e sem kit): progresso e tempos do jogo sem mudança.
- Troca: tempo medido (0,43 s até o primeiro tiro), tiro bloqueado durante a troca, inversão no meio e costas visíveis em 3ª pessoa.
- Munição sem mudança: a recarga continua somando uma vez no fim.
- Regressão:
  - `modes.js` e `modes_rig.js` em bomba véspera 15, bomba nácar 15 e mmb lua 12: todos `end shown false ERR []`.
  - `campo3.js`: `ERROS []`.
  - X1: `sim.js x1 nacar1` com `totalOut 0 ERR []`, e `endx1.js` terminando com "Você venceu!" e `ERR []`.
  - `?anim=velha` e a opção desligada conferidos: sistema antigo, sem erros.

## Desempenho

| Medida | Antes desta fase | Agora |
|---|---|---|
| Animação de 10 personagens, perto (mesmo teste das fases anteriores; a máquina estava mais carregada nesta rodada) | 0,37–0,55 ms/quadro | 0,40–0,57 ms/quadro |
| CPU da animação na partida 5×5 | 0,76–0,94 ms | 0,80–0,92 ms |
| Braços e arma da 1ª pessoa, por quadro | 0,19 ms | 0,21–0,32 ms |

Na prática ficou igual. Os aparelhos são peças pequenas (algumas dezenas de triângulos) e só existem enquanto se planta ou desarma. A arma das costas e a pistola do coldre são uma cópia de cada arma por personagem: o mesmo modelo da mão, sem animação própria.

## Arte que ajudaria (texto pronto para colar no ChatGPT e gerar na Tripo)

Hoje as peças são simples, feitas no próprio jogo. Para cada uma, peça as vistas **frente, trás, esquerda, direita e 3/4**, com as medidas em metros, como nas fichas.

1. **Aparelho da bomba (soldado):** "Aparelho de bomba de videogame estilo cartoon/chibi, caixa retangular de 0,32 m × 0,10 m × 0,22 m, teclado numérico 3×3 com teclas grandes cinza-claro, botão verde comprido 'GO' abaixo do teclado, visor pequeno verde à esquerda, três fios coloridos (vermelho, azul, amarelo) presos em cima, luz vermelha no canto. Cores azul-acinzentado e preto. Vistas frente, trás, esquerda, direita, 3/4 e de cima; medidas em metros."
2. **Aparelho da bomba (alien):** "Mesma função e medidas do anterior, em estilo alienígena orgânico roxo com detalhes verde-neon brilhantes, teclas arredondadas, visor verde. Vistas frente, trás, esquerda, direita, 3/4 e de cima."
3. **Kit de desarme (controle de mão):** "Controle portátil de desarme cartoon, 0,07 m × 0,03 m × 0,12 m, visor no topo, 4 botões grandes, antena curta, cabo enrolado saindo de trás. Versão soldado (cinza e azul) e versão alien (roxo com verde-neon). Vistas frente, trás, esquerda, direita e 3/4."
4. **Alicate cortador:** "Alicate de corte cartoon, 0,16 m de comprimento, cabos vermelhos emborrachados, ponta metálica. Vistas de cima, de lado e 3/4."
5. **Suporte das costas e coldre:** "Alça/suporte de costas para fuzil (faixa diagonal com duas presilhas) e coldre de perna para pistola, estilo cartoon militar (soldado: azul-acinzentado; alien: roxo orgânico). Coldre de 0,22 m × 0,12 m × 0,06 m. Vistas frente, trás, esquerda, direita e 3/4."
6. *(Opcional)* **Luvas com dedos separados** para o Soldado 1 e garras separadas para o Alien 1, para o gesto de apontar ficar perfeito: "mão em pose de punho fechado com indicador esticado, mesma luva do personagem".

## Arquivos

- `js/game.js`, bloco "Rig fase 4":
  - `SWAP_T`, `swapBegin`, `swVis` (troca de arma) e `bombActOf` (quem está plantando ou desarmando).
  - Peças procedurais: `bombDevice`, `kitDevice`, `pliers` e `fingerFor`.
  - 3ª pessoa: `rigBombIK`, `rigCarry` e `rigHang`.
  - 1ª pessoa: engatilhar e aparelho no `vmTick`; `fpvTick` agora mostra a arma que entra e a que sai.
- Ganchos de teste: `window.__bombAct` (força o gesto no Treino) e `__game.step`, que já existia.
