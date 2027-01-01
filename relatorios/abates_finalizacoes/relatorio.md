# Abates na tela, anúncios e finalizações

Tudo aqui é só visual e som. A jogabilidade não mudou: dano, tempo de renascer, dinheiro, pontos e vitória continuam iguais.

## O que entrou

### 1. Contador de abates na tela
- **Celular e tablet** (telas de toque de 740 e 900 de largura, e também em pé): fica em cima, no meio, logo abaixo do placar. Nos modos com objetivo (Plante a Bomba etc.) desce um pouco para não cobrir a linha da bomba. Com o celular em pé, desce mais para não cobrir as armas.
- **PC e console**: fica embaixo, no meio, logo acima das dicas de teclas. A altura segue o tamanho das dicas. No X1 e no Todos contra todos fica acima da barra de armas.
- Cada abate acende uma caveira com animação. Tiro na cabeça fica vermelha. Passando de 6 aparece "×7", "×8"...
- O que ele conta:
  - Plante a Bomba, Rei e modos com rodadas: os abates da rodada. Zera na rodada seguinte.
  - Outros modos: os abates desde a última vez que você morreu.
- Some quando você está morto ou com algum menu aberto.

### 2. Anúncios de abates seguidos
| Anúncio | Quando aparece |
|---|---|
| DOUBLE KILL | 2 abates com no máximo 4 s entre um e outro |
| TRIPLE KILL | 3 abates nesse ritmo |
| QUADRA KILL | 4 abates nesse ritmo |
| ACE | Você eliminou o time inimigo inteiro (precisa ter pelo menos 3 inimigos). Nos modos com rodadas vale na mesma rodada. Nos modos em que todo mundo renasce, vale quando todos os inimigos estão mortos ao mesmo tempo e você matou todos eles na mesma vida. Não conta nos modos de zumbi. |
| LENDÁRIO ("The Legendary") | 5 abates nesse ritmo, ou ACE com você sozinho vivo no seu time, ou 10 abates sem morrer nos modos em que todo mundo renasce (também vale em 20, 30...) |

- Cada anúncio tem letra grande com animação de batida, uma linha que brilha, faíscas, um brilho leve nas bordas da tela e um som feito pelo próprio jogo (notas subindo, e um estrondo a partir do QUADRA). O narrador fala o nome.
- Quando outro jogador faz ACE ou LENDÁRIO, aparece uma linha na lista de abates.
- **Online**: cada jogador calcula tudo a partir dos avisos de abate, que já dizem quem matou quem.

### 3. Estilos do anúncio (raridade, para vender depois)
Já existem 5 estilos: **Padrão** (dourado, comum), **Gelo** (azul, raro), **Plasma** (roxo, épico), **Inferno** (laranja, lendário) e **Ápice** (arco-íris animado com mais faíscas, ápice). O estilo muda a cor do texto, o brilho, as caveiras do contador e o som. Pacotes novos entram com `EfAbate.registerBanner(id, {...})`.

### 4. Finalizações
- **Quando acontecem**: no último abate da rodada (Plante a Bomba, Rei, zumbis) ou no abate que termina a partida (Mata-mata, X1, Todos contra todos). O abate precisa ter acontecido no máximo 3,5 s antes do fim.
- **Duração**: 5 s no corpo da vítima. Todos os jogadores veem:
  - faixas pretas de cinema em cima e embaixo;
  - uma câmera que gira devagar em volta do corpo. Ela procura o lado sem parede e não entra no próprio boneco;
  - o nome da finalização e quem finalizou quem, embaixo, logo acima da faixa preta.
- **O tempo do jogo continua certo**:
  - Nos modos com rodadas, a espera entre uma rodada e outra passa de 4 s para 5,4 s só quando há finalização. Quem controla isso é o anfitrião, e os outros seguem o aviso de rodada nova dele, como antes.
  - No fim da partida, a tela de resultado aparece 5 s depois, quando a finalização termina.
- **Qual finalização aparece**: a que o matador tem equipada. Por enquanto se escolhe em **Configurações → "Finalização (teste de cosmético)"**. Depois isso vai para a loja. Os bots usam uma finalização fixa cada um, para o jogador ver as outras em ação. Isso pode ser desligado com `S.finBots=false`.
- **Online**: cada jogador avisa a finalização equipada junto com os dados de posição, e o aviso de abate leva o número da finalização. Assim todos veem a mesma. Um número desconhecido vira a Padrão.
- As 4 finalizações, todas feitas no código, sem arte de fora (só o Robô usa o modelo que já existe no jogo):
  1. **Padrão** (comum): um anel dourado se abre no chão, sobe uma coluna de luz fraca e faíscas.
  2. **Árvore da Vida** (épica): cipós sobem enrolando o corpo, nasce um tronco em partes, galhos e uma copa rosa e verde. Aparecem flores no chão, pétalas caem e o corpo afunda devagar.
  3. **Robô Exterminador** (lendária): o robô (models/robot.glb) desce do céu com jatos e levanta poeira. Varre o corpo com um laser vermelho, carrega a energia e dá um soco com raio. O corpo explode em cubinhos com a cor do time, que quicam no chão. Depois ele faz joinha ou dança e vai embora voando. Se o modelo ainda não tiver carregado, aparece um drone feito no código. O modelo é baixado antes, quando alguém na partida tem essa finalização.
  4. **Portal Alienígena** (ápice): um portal roxo em espiral abre embaixo do corpo. Tentáculos sobem, agarram a vítima, o corpo gira e é engolido. Partículas roxas e azuis sobem em espiral.
- **Celular**: partículas limitadas (cerca de 60% no celular e na qualidade baixa), no máximo 90 cubinhos e tentáculos numa malha só. Tudo é apagado no fim, e nenhuma luz nova é criada.

## Arquivos
- `js/efeitos_abate.js` (novo): todo o sistema.
- `js/game.js`: só ganchos pequenos:
  - `onKill`/`killFighter`/mensagem `kill`: levam o número da finalização (`fz`);
  - `stateOf`/mensagem `st`: finalização equipada;
  - `endRound`: espera de 5,4 s quando há finalização;
  - `newRound`/`startMatch`/`restartMatch`/`toMenu`: limpam tudo;
  - `endMatch`: tela final depois da finalização;
  - o corpo não some durante a finalização (`finHold`);
  - câmera no laço principal.
  
  O aviso antigo "Abate duplo!/triplo!" do narrador foi trocado pelos anúncios novos.
- `index.html`: carrega o arquivo novo antes do game.js.
- Para a loja no futuro: `EfAbate.registerFinisher(id, def)`, `EfAbate.registerBanner(id, def)`, `S.fin` (finalização), `S.kbs` (estilo do anúncio) e `S.finCam` (liga ou desliga a câmera).

## Testes (pasta `teste/`)
- `fotos_anuncios.js pc|cel|tab|celp`: contador e os 5 anúncios em PC 1280×720, celular 740×360, tablet 900×500 e celular em pé 390×844.
- `anuncios_reais.js`: abates de verdade em sequência.
- `finalizacao.js pc|cel <padrao|arvore|robo|portal>`: Plante a Bomba na Véspera. Mata o time inimigo inteiro, confere que a finalização começa no fim da rodada e tira fotos em 0,6 / 1,5 / 2,4 / 3,1 / 3,6 / 4,4 s. Nessa hora o jogo fica congelado e o efeito avança passo a passo.
- `online.js`: 2 navegadores (anfitrião no PC e amigo no celular) com servidor PeerJS local. Confere quatro coisas:
  - o amigo recebe a finalização equipada do anfitrião;
  - os dois registram o abate;
  - os dois mostram a mesma finalização (Portal) no abate que termina o X1;
  - a tela final só aparece depois.

### Resultados
Feitos depois de juntar com o main mais novo (pegada nas armas, colisão em shared/, login):

| Teste | Resultado |
|---|---|
| Fotos de contador e anúncios (PC, celular 740, tablet 900, celular em pé) | ok, sem erros no console |
| Finalizações Padrão, Árvore, Robô e Portal no fim da rodada (PC) e Portal no celular | ok. A espera da rodada passou a 5,4 s e a rodada seguinte veio normal. Sem erros |
| Online com 2 navegadores (X1, PC + celular) | **tudo certo**: finalização equipada chegou ao outro jogador, os dois mostraram o Portal no mesmo corpo e a tela final só apareceu depois. Sem erros |
| `modes.js bomba vespera 12` | end shown false ERR [] |
| `modes.js bomba nacar 12` | end shown false ERR [] |
| `modes_rig.js mmb lua 12` | end shown false ERR [] |
| `campo3.js` (com as teclas H/J) | ERROS [] |
| `bots_v2/testes/quick.js bomba vespera impossivel 60` (várias rodadas com finalização) | ERR [] |
| `anim/t_death.js` (morte com Animação+) | ERR [] |
| Desempenho `desempenho/testes/death.js` (pico de JS no quadro da morte, média de 8 mortes) | main sem as mudanças: 25 ms · com as mudanças: 26 ms (igual dentro da oscilação) |

Fotos em `fotos/`:
- `pc_contador.jpg`, `cel_contador.jpg`, `tab_contador.jpg`, `celp_contador.jpg`
- `*_anuncio_<tipo>_<estilo>.jpg`
- `pc_fin_<finalização>_<segundo>.jpg`, `cel_fin_portal_<segundo>.jpg`
- `online_A.jpg` (anfitrião), `online_B.jpg` (amigo no celular) e `online_A_fim.jpg` (tela final depois)

## Observações
- A máquina de testes estava muito carregada (outros agentes rodando navegadores ao mesmo tempo). Algumas vezes o sistema fechou o navegador de teste por falta de memória. Essas baterias foram repetidas. A comparação de memória com o main sem as mudanças deu valores parecidos, só com muita oscilação.
- Se o último abate acontecer nos primeiros 3 s da rodada, a rodada só termina depois disso (regra antiga do jogo). Aí a finalização pode não aparecer, porque o abate precisa ter no máximo 3,5 s.
- Ideias para depois: escolher na loja e guardar na conta, som próprio por pacote e finalização com faca e espada.
