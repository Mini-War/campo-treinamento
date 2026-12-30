# Modo X1 e Todos contra todos (até 6)

## Atualização 4: recarga só depois do uso, recargas mais longas e Nácar 1 maior

### A recarga começava cedo demais
- **Antes:** a recarga começava no momento em que o item era puxado, por exemplo ao tirar a pistola de flash. Quando o jogador atirava, ela já estava quase pronta de novo.
- **Agora** cada carga tem 3 estados:
  - **pronta**;
  - **em uso**: a recarga ainda não começou;
  - **recarregando**.
- A recarga começa **quando o uso termina**.
- Se o jogador guardar a arma do item sem atirar, ou o tiro não pegar (por exemplo "Mire numa parede"), **não gasta** nada.
- Itens com cargas: cada carga começa a recarregar quando ela é efetivamente usada.
- Teste (`icd.js`):
  - Flash pela parede na mão por 3 s: a carga fica "em uso" e a recarga ainda não começou.
  - Guardou sem atirar: a carga volta a 0 (pronta).
  - Atirou: a recarga começa nesse momento (15 s).
  - Âncora: a carga usada vai para 50 s e a outra continua pronta.
  - Pulseira: fica "em uso" enquanto a pessoa está invisível e começa a contar quando a invisibilidade acaba.

| Item | Quando a recarga começa |
|---|---|
| Sapatos | quando acaba o efeito de velocidade (5 s) |
| Super salto | na hora do salto |
| Pulseira da invisibilidade | quando a invisibilidade acaba (4 s, ou antes se andar ou atirar) |
| Robô sentinela | quando o robô vai embora (10 s, 3 marcações ou destruído) |
| Marca de retorno | quando volta para a marca ou a marca expira (8 s) |
| Caixa de velocidade, Estação de cura | quando o objeto é colocado |
| Barreira protetora, Torreta | quando o objeto é colocado (confirmar no modo colocar; cancelar não gasta) |
| Teletransportador fixo | quando volta até a máquina ou ela é destruída |
| Fios | quando o fio é colocado (cada carga = 1 fio) |
| Drone | quando o drone acaba (7 s ou sair) |
| Fumaça por mapa, Bombardeio | quando confirma a marca no mapa (cada carga = 1 marca); fechar sem marcar não gasta |
| Teletransporte | quando chega no lugar escolhido |
| Arma de portais | no último tiro (2º portal); guardar sem atirar não gasta |
| Flash pela parede, Janela de raio-X | no tiro que pega a parede; guardar sem atirar não gasta |
| Arma de âncora | no tiro que puxa (cada carga = 1 tiro) |
| Escudo | quando o escudo é guardado ou quebra |
| Arma de cura, Reviver | não vão para o X1 (só ajudam aliado) |

- Morrer com um item em uso conta como usado. A exceção é a arma de item que não chegou a atirar: essa não gasta.

### Recargas mais longas (`ITEM_CD`, no começo do `js/game.js`)

| Raridade | Antes | Agora |
|---|---|---|
| Comum (cinza) | 5 s | **15 s** |
| Raro | 12 s | **30 s** |
| Épico | 25 s | **50 s** |
| Lendário | 40 s | **75 s** |

### Nácar 1 (Bomb A, na frente da nave) maior
- A área passou de x −60…−26, z −33…20 para **x −60…−19, z −33…28**.
- Entraram o **Nexo** (sala do meio a leste da cabine) e o resto do **Long A** até a frente da Brecha.
- As barreiras azuis foram para as novas bordas: 7 trechos.
- Não mexi nas caixas de colisão dos objetos do Nácar.
- **16 nascimentos**, escolhidos de novo na área nova: longe e sem visão. No X1 começam nos 2 mais longe que não se veem.
- **Bordas:** 28 tentativas nas barreiras (andar, pulo, jetpack, supersalto) e 120 tentativas sorteadas, com **0 saídas**.
- Os portais P2 e P3 ficam dentro da área nova, mas levam para fora, então ficam desligados.

### Testes desta atualização
- **Bordas do Nácar 1:** 0 saídas.
- **Recarga dos itens** (`icd.js`): ERR [].
- **Regressão leve, pela simulação** (Plante a Bomba Véspera e Nácar, mata-mata estilo bomba na Lua, 30 s cada): ERR [].
- **Compra e uso de item no Plante a Bomba:** continua igual. O item é comprado, some quando usado e o efeito acontece.
- `campo3.js`: ERROS [].
- **Não consegui rodar** `modes.js` e `modes_rig.js` pela tela. A máquina estava sobrecarregada pelos outros agentes (carga 12–19), e o clique em "Começar" passou do tempo de 30 s. O mesmo teste falhou do mesmo jeito na versão publicada antes desta mudança, então é a máquina, não o código. Vale rodar de novo quando a máquina estiver mais livre.

---

## Atualização 3: os 3 itens sempre aparecem na partida

### Causa
- **Causa 1 (online):** na versão anterior, online só valiam alguns itens. Os outros eram tirados da lista, então podia sobrar só 1 botão.
- **Causa 2 (tela do JOGAR):** a escolha funcionava como liga/desliga. Os 3 primeiros já vinham marcados, então quem tocava nos itens para "escolher" acabava **desmarcando**, e ficava 1 item só.

### Correções
- **Tela do JOGAR:** agora **sempre vão 3 dos 4 itens**. Tocar num item deixa **esse** de fora (aparece "fica de fora"), e os outros 3 vão. Quem tinha só 1 marcado de antes volta a ter 3 sozinho.
- **Online:** os 3 itens escolhidos funcionam.
  - A **barreira** e a **fumaça** aparecem para todo mundo (mensagem `itfx`). Testado com 2 navegadores: A colocou a barreira e B passou a ver 1 barreira.
  - Torreta, fios, portal, bombardeio etc. funcionam para quem usou, mas os outros ainda não veem o objeto.
  - Torreta, fios, caixa de velocidade e estação agora reconhecem inimigo e dono também online.
- **Layout salvo antigo:** se dois botões de item estiverem um em cima do outro (ou minúsculos), o que está ruim volta para o lugar padrão no começo da partida (`itemLayoutFix`). Não precisei criar botões novos.
- O aviso "Preparação: 10 segundos" no começo virou "30 segundos".

### Testes
- **Celular emulado** (915×412, toque, `pointer: coarse`) com dados salvos antigos: só 1 item marcado e o 2º botão em cima do 1º.
  - Resultado: 3 itens marcados, 3 botões (Sapatos, Barreira, Drone) em lugares separados e os 3 respondem ao toque.
  - Fotos: `16_play_3itens.jpg` e `17_hud_3itens.jpg`.
- **Online:** os dois jogadores com `["sapatos","barreira","drone"]` e a barreira sincronizada.
- **Regressão:**
  - `modes.js bomba vespera 12` e `modes.js bomba nacar 12`: ERR [];
  - `modes_rig.js mmb lua 12`: ERR [];
  - `campo3.js`: ERROS [];
  - X1 até 5 abates: "Você venceu!".

---

## Atualização 2: correções do teste no celular

### Itens que não apareciam para usar
- **Causa provável:** o usuário jogou **online**. Na 1ª versão, os itens com recarga eram desligados online (`itemsOn()` só valia no treino local). Assim, não aparecia botão nenhum.
- No treino local, testei no celular (viewport 915×412 deitado, toque, `pointer: coarse`): os 3 botões aparecem e os toques funcionam. Por exemplo, Sapatos ficou em [4,8 s], Barreira entrou em modo colocar e Drone abriu. Fotos: `13_hud_celular.png` e `14_barra_e_itens.png`.
- **Agora online também tem itens.** Valem os que mexem só no próprio jogador ou só na própria tela: Sapatos, Super salto, Âncora, Marca de retorno, Teletransporte, Drone, Raio-X e Sentinela (`ONLINE_ITEMS`).
- Os que criam coisa no mapa (barreira, torreta, fumaça, portal, fios, estação, invisibilidade, escudo…) aparecem como "Só no treino". O efeito deles ainda não passa pela rede.
- Os itens são os escolhidos na tela do JOGAR, sem precisar escolher de novo. A loja dos 30 s só mostra "Seus itens nesta partida", para lembrar, com o número do botão e a recarga.
- Bug de quem não usa itens: o Drone, o Raio-X e a Sentinela agora reconhecem inimigo também online.

### Preparação de 30 s (`ARENA_PREP`)
- A loja abre sozinha, com contagem grande ("Preparação · 29").
- Ninguém anda, atira nem se machuca, e cada um fica no seu nascimento.
- **"Pronto"** fecha a loja. No treino a partida começa na hora. Online, começa quando todos apertam "Pronto": o anfitrião junta os "prontos" e avisa todo mundo.
- Testado com 2 navegadores: com 1 pronto, o tempo continuou (28,9 s); com os 2 prontos, foi para 0 nos dois.
- Os bots escolhem na hora.
- Depois de renascer, o botão Loja reabre a troca rápida por 10 s (`ARENA_SHOP_AFTER`).
- Foto: `12_preparacao_30s.png`.

### Renascer
- Quem morre fica fora do mapa até **RESPAWN_MAX = 15 s**, com a loja aberta: barra de armas, granada e lembrete dos itens.
- Contagem grande ("Renascer em 12") e botão **"Pronto · volta em N s"**. O botão só funciona depois de **RESPAWN_MIN = 3 s**.
- Volta quando aperta Pronto ou quando o tempo acaba, no ponto mais longe e fora da visão dos inimigos vivos.
- Enquanto espera, fica a câmera de quem o eliminou e depois a de espectador. Online, os outros veem o jogador sumir e aparecer de novo.
- **Bots:** voltam num tempo sorteado entre 5 e 15 s (`BOT_RESPAWN`).
- Se alguém chegar aos 5 ou 10 abates enquanto outro está na tela de renascer, a partida termina normalmente: testado, aparece "Você venceu!".
- Foto: `15_renascer.png`.

### Barra de armas (estilo Minecraft)
- Embaixo da tela, 5 quadrados: **3 principais, 1 pistola e a faca**.
- A barra se monta na loja (30 s ou renascer): toca num quadrado (1–3 = principais, 4 = pistola) e depois na arma. A faca já vem. Fica guardada em `S.x1Hot`.
- Na partida, tocar num quadrado troca a arma com a espera de troca (SWAP_T). O selecionado fica com borda clara, e cada quadrado mostra o ícone, o número e a munição.
- Cada arma guarda a sua munição: trocar não recarrega.
- **PC:** teclas 1–5 e a rodinha do mouse. O botão "Trocar arma" passa para a próxima.
- Em 3ª pessoa, a principal das costas é a última principal usada. A lista antiga de armas (canto de cima) some nesses modos.
- A barra fica centralizada embaixo e **não encosta em nenhum botão do layout padrão**: medi em 915×412, 900×415 (2340×1080 ÷ 2,6) e 740×360. Ela pode ser arrastada na edição de HUD, como os outros elementos (`data-hid="hot"`).
- Só nesses modos: o Plante a Bomba continua com principal, pistola e faca. Os bots escolhem sozinhos.

### Troca de arma com espera para todos
- `swapOn` vale para **todos os personagens e modos**, inclusive bots e `?anim=velha`.
- Nos personagens sem esqueleto, a arma abaixa e sobe no tempo da troca, tanto em 3ª pessoa quanto na arma da 1ª pessoa.
- Durante a troca não dá para atirar, como na fase 4.

### Nascimentos e espaço
- **16 nascimentos** por sub-mapa (eram 8), espalhados ao máximo, no chão e longe das barreiras.
- **Começo do X1:** os 2 pontos mais longe entre si e sem se ver.
- **Começo do Todos contra todos:** cada um no ponto mais longe dos já usados, evitando quem se vê.
- **Renascer:** o ponto mais longe dos inimigos vivos e fora da visão deles.
- Ao nascer, o jogador fica virado para o lado mais aberto que não seja o do inimigo. Antes, todos olhavam para o meio da área e por isso davam de cara um com o outro.
- **Nácar 1 ficou maior:** agora vai do corredor norte (z −33) até o começo do Long A (z 20). Ganhou a sala e o corredor ao norte e o pedaço do Long A. As outras áreas já eram grandes.

Medição (10 começos de X1 e 3 de Todos contra todos com 6, por sub-mapa):

| Sub-mapa | Nascimentos (antes → depois) | X1: distância no começo, mediana (antes → depois) | X1: se vendo no começo | Todos contra todos: menor distância (antes → depois) | Todos contra todos: pares se vendo de 15 (antes → depois) |
|---|---|---|---|---|---|
| nacar1 | 8 → 16 | 19.2 m → 46.8 m | 0/10 → 0/10 | 10.7 m → 10.3 m | 6.0/15 → 0.0/15 |
| nacar2 | 8 → 16 | 25.8 m → 44 m | 0/10 → 0/10 | 13.2 m → 8.6 m | 3.3/15 → 1.0/15 |
| nacar3 | 8 → 16 | 19 m → 51.9 m | 0/10 → 0/10 | 14.5 m → 11.7 m | 3.7/15 → 2.0/15 |
| vespera1 | 8 → 16 | 54 m → 76.2 m | 0/10 → 0/10 | 24.2 m → 25 m | 0.0/15 → 0.0/15 |
| vespera2 | 8 → 16 | 43 m → 85.5 m | 0/10 → 0/10 | 25.2 m → 25.5 m | 0.0/15 → 0.0/15 |
| kepler1 | 8 → 16 | 74.9 m → 105.4 m | 0/10 → 0/10 | 28.9 m → 33.5 m | 0.0/15 → 0.0/15 |
| kepler2 | 8 → 16 | 42.2 m → 118.3 m | 0/10 → 0/10 | 29.5 m → 32.1 m | 0.0/15 → 0.0/15 |

O "antes" foi medido na versão anterior, rodando ao lado. No X1 a distância no começo dobrou ou mais. No Nácar, o Todos contra todos ficou com bem menos gente se vendo ao nascer. Vistas de cima novas: `07_topo_*.png`.

### Testes desta atualização
- **Celular (915×412, 900×415 e 740×360):**
  - preparação com a barra;
  - barra trocando: principal 3 com espera (sw ativo, depois some), pistola e faca;
  - item 1 com recarga;
  - morte com "Pronto (espere 1)" desabilitado e, depois de 3 s, liberado;
  - renascer pelo Pronto.
  - ERR [].
- **Online (2 navegadores + PeerJS local):**
  - listas separadas;
  - sala de Todos contra todos;
  - "Pronto" dos dois encerra a preparação;
  - itens online: o kit padrão leva Sapatos e Drone;
  - barra ativa nos dois.
- **Bordas:** Nácar 1 (maior), Nácar 2 e Véspera 2 com 0 saídas.
- **Partidas:**
  - Todos contra todos com 6 e `?anim=velha`: 0 vezes fora da área, ERR [];
  - X1 até 5 abates: "Você venceu!".
- **Regressão:**
  - `modes.js bomba vespera 12`, `modes.js bomba nacar 12` e `modes_rig.js mmb lua 12`: ERR [];
  - `items3.js`: ERROS [];
  - `campo3.js`: ERROS []. O "reviveu" saiu falso, mas sai falso também na versão de antes desta atualização (o boneco que atira interrompe o reviver), então não é efeito daqui.

---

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
| Comum (cinza) | 15 s (era 5 s) |
| Raro | 30 s (era 12 s) |
| Épico | 50 s (era 25 s) |
| Lendário | 75 s (era 40 s) |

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
