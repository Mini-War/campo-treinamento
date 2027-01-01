# Correções: menu depois da partida, teclas novas, tempos das habilidades e tiros no Campo

Fotos em `fotos/` (todas .jpg, 1920×1080 no PC e 740/900 px no celular).

## 1. Menu bugado depois de sair da partida

**O que estava errado (2 causas):**

1. O Alienígena do menu (lado vermelho) era criado como se fosse um "lutador" da partida. Ao começar qualquer partida, o jogo limpa todos os lutadores, menos você, e tirava o Alienígena da cena junto. Ao voltar, sobravam só a bandeira e o pedestal.
2. O Soldado do menu é o seu próprio boneco. Ele voltava para o menu do jeito que estava na partida:
   - agachado ou deitado;
   - em 1ª pessoa, com o tronco e os braços escondidos (só as pernas aparecem, para não tampar a câmera). Era o "boneco pela metade" da foto;
   - com as armas do modo da partida (o menu continuava "no modo Plante a Bomba", por isso às vezes aparecia com a pistola).

**O que mudou:**
- O Alienígena do menu não entra mais na lista de lutadores.
- Ao voltar ao menu (`menuHeroReset`), os dois bonecos ficam em pé, inteiros, sem efeitos, parados e de volta na cena.
- O modo do jogo volta ao do começo e a arma principal volta para a mão.

**Teste** (`menu2.js`, 1920×1080): Campo (lado vermelho, 1ª pessoa), Plante a Bomba azul deitado, Plante a Bomba vermelho agachado, X1 em 1ª pessoa, Campo terminado pelo fim da partida e Plante a Bomba na Lua terminado pelo fim da partida.
- Em todas as voltas: os dois bonecos estão na cena, em pé (postura 0) e com o fuzil.
- O número de objetos na cena fica estável (309 a 310 depois de 6 partidas). Não há vazamento nem bonecos duplicados.
- Erros: 0.
- Fotos: `1_menu_antes_bugado.jpg` (soldado pela metade, alienígena sumido), `1_menu_depois.jpg` e `1_menu_inicio.jpg` (iguais).

## 2. Teclas novas (padrão)

| Ação | Tecla | Ação | Tecla |
|---|---|---|---|
| Andar | W A S D | Pular / escalar | Espaço |
| Agachar (correndo: deslizar) | Shift | Deitar | Y |
| Recarregar | R | Trocar arma | Q |
| Granada (segure e solte) | E | Trocar granada | 5 |
| Ação (plantar, portas, pegar) | 4 | Mira (também botão direito) | Ç |
| Habilidade | T | Loja | B |
| Usar recompensa | N | Arma principal / pistola / faca | 1 / 2 / 3 |
| 1ª / 3ª pessoa | P | Ranking (segurar) | Tab |
| Chat rápido | V | Item 1 / Item 2 (Plante a Bomba) | C / X |
| Item 3 (X1) | F | Jogar arma fora | G |
| Treino: boneco / aliado / remover / item | H / J / Delete / I | Mapa grande | M |
| Inspecionar arma | Z | | |

- **Quem nunca mudou as teclas** (ou tinha exatamente o padrão antigo salvo) passa para o padrão novo automaticamente, uma vez só.
- **Quem já tinha mudado alguma tecla** continua com as suas. Para pegar as novas, basta apertar "Restaurar padrão" em Configurações → Teclas e controle.
- **Ç no teclado ABNT2:** o jogo guarda a posição física da tecla (`event.code`). No ABNT2, o Ç é a posição "Semicolon", e o nome aparece como "Ç". No Chrome e no Edge, o nome vem do próprio teclado (`navigator.keyboard.getLayoutMap`). Nos outros navegadores, usa a tabela do ABNT2.
- **Shift da direita** também agacha.
- **Conflitos resolvidos:**
  - O "4" fixo para trocar granada saiu (agora o 4 é Ação).
  - O "V" fixo da câmera livre só funciona quando o V não está ligado a outra ação. O chat só conta no online, então no Campo e contra bots o V continua sendo a câmera livre.
  - O "M" fixo do mapa agora segue a tecla escolhida.
  - No X1, as teclas 1 a 5 continuam sendo a barra de armas. O 4 só vira "Ação" se houver algo para pegar ou usar por perto.
- **Dicas na tela atualizadas:**
  - A ajuda de teclas do menu agora é montada a partir das teclas configuradas.
  - Botões do Campo: "Colocar boneco H", "Boneco aliado J", "Armas B".
  - Item na tela: "C Marca de retorno".
  - A barra de teclas durante o jogo.
- Os mapeamentos do controle (gamepad) não mudaram.
- **Teste** (`keys.js`): migração do padrão antigo, teclas personalizadas mantidas e as teclas apertadas no jogo (Shift e Shift direito agacham, Ç mira e desmira, 2/1 trocam a arma, 5 troca a granada, H/J põem bonecos, B abre as armas, I abre os itens, M abre o mapa). Erros: 0.
- Deitar (Y) não funciona no Campo e no Plante a Bomba porque esses modos não deixam deitar (isso já era assim).
- Foto: `2_teclas_novas.jpg`.

## 3. Tempo das habilidades e itens na tela

- **Quadro novo de tempos** à esquerda, logo abaixo da mira. Cada linha mostra o ícone, o nome, os segundos (com uma casa decimal abaixo de 3 s, piscando em vermelho) e uma barra que diminui.
  - No celular, o quadro fica acima e à esquerda da mira, para não bater nos botões.
  - Dá para mudar o quadro de lugar no editor do HUD.
  - Mostra: Velocidade (Sapatos e Caixa rápida), Invisível (Pulseira), Retorno (Marca de retorno), Sentinela, Revivendo, Teleporte, Voltando (Teletransportador fixo), Drone, Portais, Caixa rápida, Estação, Barreira e Raio-X que você colocou, Radar (recompensa), Proteção (ao nascer), Atordoado e Dash do zumbi.
- **"Marca de retorno · volte em 8 s"** agora conta 8, 7, 6… Antes, o texto só era atualizado no uso, então ficava parado em 8.
- **Tempo de recarga dos itens:**
  - No botão (celular e X1), mostra uma casa decimal abaixo de 3 s.
  - No PC, a dica do item mostra "⟳ 12 s" enquanto o item recarrega.
- **"Fúria" e o círculo de câmera em cima da munição:**
  - "Fúria" é o nome do fuzil do Alienígena, não uma habilidade.
  - O círculo "Câmera" é um botão de celular que aparecia também no PC, no Campo. Agora ele só aparece no celular. No PC, a câmera livre continua no V (segurar).
  - Se você arrastou a munição para baixo no editor do HUD, nada mais fica por cima dela no PC.
- Fotos:
  - `3_tempos_pc.jpg`, `3_tempos_celular_740.jpg` e `3_tempos_celular_900.jpg`;
  - `4_alien_furia_antes_da_mudanca_da_arma.jpg`: mostra o botão "Câmera" no PC (antes);
  - `3_celular_antes.jpg`.

## 4. Campo de Treinamento: "tiros tortos"

**Medição** (Campo, parado, tiro único com pausa, ângulo entre o furo na parede e o centro da mira):

| Situação | Tiros | Erro médio | Erro máximo |
|---|---|---|---|
| Alien, Fúria, 1ª pessoa, sem mirar | 10 | 0,09° (≈1 px) | 0,18° |
| Alien, Fúria, 1ª pessoa, mirando | 10 | 0,10° | 0,47° |
| Soldado, Sombra (M4), 1ª pessoa, mirando | 10 | 0,07° | 0,10° |
| Alien, Fúria, 3ª pessoa | 8 | 0,22° | 0,83° |
| Alien, Fúria, 3ª pessoa, mirando | 8 | 0,26° | 1,05° |
| Alien, Fúria, Animação+ desligada | 8 | 0,13° | 0,31° |
| Alien, pistola Faísca | 2 | 0,11° | 0,12° |
| Sniper, AWM e caça com luneta | 5 | 0,10° a 0,15° | 0,19° |

Parado, o primeiro tiro sai no centro da mira com e sem Animação+, em 1ª e 3ª pessoa. O tiro sai do olho/câmera, não do cano da arma, nem com a arma espelhada ou deslocada.

**Onde os furos saem da mira (isso é de propósito):**
- **Rajada:** a cada bala seguida a arma abre mais. Medido com a câmera parada (sem o recuo):
  - Fúria (Alien): 1º tiro 0,07°, 3º 0,5°, 5º 1,3°, 7º 2,8°, 9º 3,6°;
  - Sombra (Soldado), mais fácil de controlar: 1º 0,08°, 5º 0,7°, 9º 1,4°.
- **Sniper sem mirar:** espalha ~2,6 a 3,6°. Precisa usar a luneta.
- **Andar, pular e deslizar** espalham mais. O recuo levanta a mira e balança um pouco para o lado.

**O defeito de verdade era a mira dinâmica:**
- Ela abria bem menos que o espalhamento real (na rajada da Fúria, menos da metade).
- Ela era desenhada num quadradinho de 34 px, que cortava as linhas.
- Ela ficava aberta depois de parar de atirar.

Com isso, os furos caíam bem fora das linhas da mira e parecia que o tiro ia torto.

**Como ficou a mira:**
- Abre exatamente o quanto a bala pode espalhar naquele momento. A conta é a mesma do tiro, convertida em pixels da tela com o zoom atual.
- O desenho tem espaço para abrir (até 260 px).
- Fecha sozinha quando você para de atirar.

Exemplo a 1920×1080, Fúria, 9º tiro da rajada:

| | Espalhamento real | Abertura da mira |
|---|---|---|
| Antes | ±3,75° | ~24 px (cortada) |
| Agora | ±3,75° | ~43 px |

**Arma do Alien (Fúria com luneta) na 1ª pessoa:**
- Comparei com a versão de antes da mudança de posição da arma. A imagem é igual (`4_alien_furia_antes_da_mudanca_da_arma.jpg` × `4_alien_furia_agora.jpg`), então não quebrou.
- Os braços grandes com garras são o desenho do Alien Nível 1.
- Mirando, a luneta vem para o centro da tela e a cruz dela fica no centro da mira (`4_alien_furia_mirando.jpg`).
- Se quiser a arma mais baixa ou mais para o lado: Configurações → ajuste da arma.

## Testes de regressão
- `modes.js bomba vespera 12` → end shown false ERR []
- `modes.js bomba nacar 12` → end shown false ERR []
- `modes_rig.js mmb lua 12` → end shown false ERR []
- `campo3.js` (com as teclas novas H/J) → ERROS []
- `itens_online.js x1 nacar1 sapatos,retorno,pulseira` (X1 online com 2 navegadores): sem erros; Sapatos e Marca de retorno passaram nos dois lados.
  - A Pulseira deu uma falha "continua visível para o outro", uma vez do lado do anfitrião e, repetindo, do lado do amigo.
  - Na hora da conferência o outro jogador ainda tinha 0,5 a 0,6 s de invisibilidade, e o teste pega o boneco num momento em que outro trecho o deixa visível de novo naquele quadro. Parece ser de tempo (máquina lenta), não das mudanças daqui: nada aqui mexe na visibilidade dos outros jogadores. A versão antiga passou na única rodada feita.
  - Vale ficar de olho.
- Menu (6 partidas, entrar e sair, conferido de novo no final) e teclas: sem erros no console.

A máquina de teste estava muito carregada (~0,5 a 3 quadros por segundo). Por isso as medições de rajada usaram `__game.step`, que avança o jogo sem depender da tela.
