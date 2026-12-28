# Modo X1 e Todos contra todos (até 6)

## Como funciona
- **Menu:** o botão **Modo** agora passa por 3 opções: **Plante a Bomba → X1 → Outros modos**. No X1 o cenário mostra **um personagem só, no centro**, e as setinhas embaixo passam por **todos** os personagens liberados, soldados e aliens juntos, com o mesmo bloqueio por nível de antes. A escolha fica guardada à parte (`S.charX1`), sem mexer no soldado nem no alien dos outros modos. Fotos: `01_menu_x1.png` e `01b_menu_x1_alien.png`.
- **JOGAR no X1** abre a tela com as 2 opções (`02_play_x1.png`):
  - **X1 (1 contra 1)**: vence quem fizer **5 abates**.
  - **Todos contra todos (até 6)**: vence quem fizer **10 abates**.
  - Nos dois, se o tempo de **5 min** acabar, vence quem tiver mais abates.
  - Cada opção tem **Treino contra bots** e **Jogar online**.
  - Na mesma tela o jogador marca **até 3 dos seus 4 itens**. O botão "Trocar os 4 itens" abre os Equipamentos.
- **Tiro:** é igual ao do Plante a Bomba (`bombStyle()` ligado): primeira pessoa, espalhamento, recuo, sem deitar e faca de bomba. É cada um por si (não é por times), e não tem bomba, rodadas nem dinheiro. O jetpack fica desligado, como no modo competitivo.
- **Armas:** todas grátis, na mesma tela de escolha, sem preço. Continua valendo a regra do lado do personagem: a pistola base e as armas só de soldado ou só de alien seguem o personagem escolhido.
- **Morrer:** a tela de armas abre e o jogador **volta sozinho em ~3 s**, num nascimento livre e longe dos inimigos. Dá para trocar a arma ou os itens enquanto espera.
- **Bots:** no X1 é 1 bot. No Todos contra todos, de 1 a 5 bots. A dificuldade é a mesma de sempre. Os bots misturam soldados e aliens, também usam itens com recarga e ficam só dentro da área.

## Itens com recarga (sem dinheiro)
- Vão para a partida os itens marcados (até 3 dos 4 do kit), e cada um ocupa um botão. Neste modo aparece um **3º botão de item** (`item3`, tecla **O**), na posição padrão (0,72 × 0,18). Ele pode ser movido no editor de controles como os outros, e o layout já salvo do usuário não muda.
- Cada item fica sempre disponível, mas depois de usado espera o tempo da raridade.
- **Recarga no botão:** quando não sobra carga, o botão fica escuro, com contagem regressiva e um preenchimento em círculo. Quando o item tem mais de uma carga e ainda sobra uma, aparece em cima do botão um **anel pequeno** com o número de cargas prontas, enchendo enquanto a carga usada volta. Foto: `06_botoes_recarga.png` (Fumaça com 2 de 3 prontas e o anel enchendo; Âncora sem carga, mostrando 15 s; Sapatos recarregando).
- A tabela fica em `js/game.js`: `ITEM_CD` e `ITEM_CHARGES`.

| Raridade | Recarga |
|---|---|
| Comum (cinza) | 5 s |
| Raro | 12 s |
| Épico | 25 s |
| Lendário | 40 s |

| Item com cargas | Cargas (cada uma volta no tempo da raridade) |
|---|---|
| Fumaça por mapa (Raro) | 3 (cada uso marca 1 fumaça) |
| Bombardeio (Épico) | 2 |
| Fios (Comum) | 2 |
| Arma de âncora (Épico) | 2 |

- A **Arma de portais** é 1 uso de 2 tiros, porque precisa dos 2 tiros para ligar os portais.
- A **Torreta** troca a anterior: só fica 1 no mapa por jogador.
- **Arma de cura** e **Reviver** só ajudam aliados, então ficam marcados como "não serve no X1" e não dá para levar.
- A Caixa de velocidade e a Estação de cura só valem para quem colocou.
- A marcação do Raio-X, da Sentinela e do Drone só aparece para quem usou.
- O Plante a Bomba continua igual: compra com dinheiro e o item some quando é usado.
- Teste (`items.js`):
  - Sapatos: depois de usar, a carga fica em [5] e o 2º toque é recusado. Depois de 5 s, volta a [0].
  - Âncora: 1º tiro deixa [25,0]; o 2º tiro usa a outra carga e deixa [23,25]; o 3º é recusado.
  - Fumaça: usar 1 deixa [12,0,0], ou seja, ainda sobram 2.

## Sub-mapas, barreiras e nascimentos
- Cada sub-mapa carrega o mapa inteiro e fecha um pedaço com **barreiras de energia azul** com hexágonos, no mesmo visual das barreiras da preparação do Plante a Bomba, pulsando.
- As barreiras **seguram gente, bala e granada** (material `barreira`). A da preparação do Plante a Bomba deixa a bala passar (`glass`). Aqui escolhi bloquear, para ninguém atirar de fora nem de dentro para fora.
- **Onde ficam as barreiras:** o jogo acha sozinho cada passagem para fora da área, ou seja, cada ligação da rede de caminhos dos bots que sai dela:
  - porta, corredor ou rampa: barreira reta na borda da área;
  - escada ou caracol para o andar proibido: barreira atravessada no caminho;
  - beirada com queda para fora: barreira na beirada.
- **Proteção extra:** mesmo que alguém passe por cima de uma barreira (supersalto, jetpack, portal, âncora, teletransporte, escalada), o jogo não deixa sair da área. A pessoa desliza pela borda ou volta ao último ponto seguro, com o aviso "Limite da área".
  - O teletransporte não aceita ponto fora da área, porque fica escuro no mapa.
  - A âncora não puxa para fora.
  - Os portais do Nácar que levam para fora ficam desligados.
- **Nascimentos:** 8 por sub-mapa (o mínimo pedido era 6). São escolhidos só no chão de verdade dentro da área, longe das barreiras (mais de 3 m) e espalhados ao máximo. Cada um olha para o meio da área.
- **Bots:** a rede de caminhos é cortada na área, então eles só andam lá dentro.
- Vistas de cima: `07_topo_<mapa>_<andar>.png`. Azul = barreira, quadrado branco = nascimento, verde = onde dá para andar. Fotos dentro do jogo: `10_barreira_<mapa>.png`.

| Sub-mapa | Área | Barreiras | Nascimentos |
|---|---|---|---|
| Nácar 1 | Bomb A (Cabine), sala ao norte e corredor leste | 5: corredor norte (z −21), 2 saídas para o corredor diagonal (x −26), saída do Nexo (x −26, z 0,5–7), Long A (z 10) | 8, térreo |
| Nácar 2 | Bomb B (Motor), sala de Estratégia, corredores e varanda/rampa da defesa | 7: 2 saídas a oeste da Estratégia, 1 a leste, saída sudoeste, corredor do Meio (z 16, 2 trechos), saída leste (x 9) | 8 (1 na varanda) |
| Nácar 3 | Bomb C (Hangar), Pista C, varandas do C e a rampa de ataque | 6: corredor norte (z −22, 2 trechos), pé da rampa de ataque (z 17), corredor leste (z 17), corredor da pista (z 14, 2 trechos) | 8 (1 na varanda da defesa) |
| Véspera 1 | 1º e 2º andar juntos (inclui os dutos) | 4: entrada dos caracóis que sobem para o 3º andar (E2, E3, E4, E5) | 8 (térreo e 2º andar) |
| Véspera 2 | 3º andar | 4: saída dos 4 caracóis que descem (E2, E3, E4, E5) | 8 |
| Kepler 1 | Metade de cima (z < 0) | 9 trechos na linha do meio | 8 |
| Kepler 2 | Metade de baixo (z > 0) | 9 trechos na linha do meio | 8 |
| Base Lunar | Mapa inteiro, sem barreira | — | os do mapa |

**Teste das bordas** (`bound.js`):
- Em cada barreira, o jogador chega por dentro e tenta passar andando, pulando, de jetpack ligado à força e de supersalto (9 m). Nácar: 20/24/16 tentativas; Véspera: 12/16; Kepler: 32/32. **0 saídas** em todos.
- Mais 120 tentativas por sub-mapa, de pontos sorteados, correndo para longe com pulo, jetpack e supersalto: **0 saídas**.
- Altura máxima alcançada na Véspera 1: 11,5 m. O 3º andar fica em 16 m, então ninguém sobe.

## Partidas testadas
- **X1:** com 5 abates aparece "Você venceu!", com placar 5 × 0 (`09_fim_x1.png`). Com `bots:3`, o X1 continua com 1 bot só.
- **Todos contra todos com 6** (eu + 5 bots, Nácar 2, 60 s de jogo): os bots lutam, morrem e voltam. Placar no fim: 7, 5, 5, 3, 2 abates. **0 vezes** alguém fora da área. Eu renasci sozinho.
- Fotos: `05_partida_x1_nacar1.png`, `11_partida_x1.png` e `11_partida_ffa6.png`.

## Online (salas)
- Funciona com o mesmo sistema de salas (PeerJS, código de 4 letras e link de convite).
- **X1:** sala de 2.
- **Todos contra todos:** sala de até 6. O anfitrião começa quando quiser, até sozinho se **Completar com bots** estiver ligado. Os bots completam até 2 (X1) ou 6 (Todos contra todos) **só se o anfitrião ligar** essa opção.
- **Listas separadas:**
  - quem está no X1 vê só salas de X1 e Todos contra todos;
  - quem está no Plante a Bomba vê só as do Plante a Bomba (inclusive o aquecimento);
  - "Outros modos" vê o resto, menos as do X1.
  - Teste com uma lista misturada: a pessoa no X1 viu "Sala X1" e "Sala FFA"; a do Plante a Bomba viu "Sala bomba" e "Aquecimento" (`08_salas_x1.png`).
- Teste com 2 navegadores e servidor PeerJS local: o anfitrião criou Todos contra todos no Nácar 2 com bots e o amigo entrou pelo código. O saguão mostrou "Tudo pronto!". Na partida ficaram 2 pessoas e 4 bots, com as barreiras montadas nos dois aparelhos (`08b_sala_lobby.png`, `08c_online_ffa.png`).
- O servidor da lista de salas (`functions/api/rooms.js`) passou a aceitar os modos `x1` e `ffa6`. **Ele precisa ser publicado junto.** Sem isso, a sala funciona pelo código, mas não aparece na lista pública.

## O que ficou só no treino local
- **Os itens com recarga só valem no treino contra bots.** É o mesmo que acontece hoje no Plante a Bomba online, onde não tem itens, porque o efeito dos itens ainda não passa pela rede. Online, o X1 e o Todos contra todos são com armas e granadas.

## Não mudou
Testes que continuam passando:
- `modes.js bomba vespera 12` e `modes.js bomba nacar 12`: end shown false, ERR [].
- `modes_rig.js mmb lua 12`: ERR [].
- `campo3.js` e `items3.js`: ERROS [].

O menu do Plante a Bomba continua com os 2 personagens. Personagens, rig e layout salvo não foram mexidos.

## Pendências e ideias
- Na Nácar 3, a varanda de ataque do C só é ligada ao resto pela escada do hangar, e essa escada não está na rede dos bots. Então os bots não sobem lá, mas o jogador sobe.
- O Kepler é grande para um X1, já que cada metade tem uns 120 × 50 m. Se quiser, dá para cortar em 4 pedaços.
- Os tempos de recarga e as cargas são fáceis de ajustar em `ITEM_CD` e `ITEM_CHARGES`, no começo do `js/game.js`.
