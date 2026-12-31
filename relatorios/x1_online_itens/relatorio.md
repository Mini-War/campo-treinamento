# X1 online: itens sumindo e arma de portais falhando

O dono do jogo jogou o X1 online com um amigo. Em vários momentos as habilidades (itens) sumiram, principalmente depois de morrer usando uma. Numa hora a arma de portais não funcionou.

## Como testei
- **Dois navegadores de verdade**, sem bots: um é o anfitrião (cria a sala) e o outro é o amigo (entra pelo código).
- O servidor público do PeerJS é bloqueado aqui. Por isso usei um servidor PeerJS local (`teste/peer_srv.js`, porta 9000) e abri o jogo com `?peer=127.0.0.1:9000`.
- Testei **os 20 itens** que valem no X1, nos dois jogadores (anfitrião e amigo). Para cada item:
  - usa;
  - confere o efeito na tela de quem usou e na do outro;
  - morre no meio do uso (colocando, mirando, com o tablet aberto, com 1 portal aberto…);
  - renasce;
  - confere os botões, a recarga e se o item funciona de novo.
- Também testei efeitos de um jogador no outro:
  - a torreta do amigo machuca o anfitrião;
  - o anfitrião entra no portal do amigo e sai no outro;
  - o fio do anfitrião prende o amigo;
  - o escudo do amigo segura os tiros do anfitrião.
- Testei o **celular** (915×412, toque) e o **Todos contra todos online com bots**.
- Comparei com a versão antiga, rodando lado a lado, e com o treino contra bots. Assim deu para separar o que é bug de rede do que é bug geral.

## Bugs encontrados, causa e correção

### 1. Os botões dos itens sumiam depois de morrer usando um item (online e no treino)
- **O que acontecia:** quem morria com um item em uso renascia **sem os botões de item**. Isso valia para Sapatos ativos, arma de portais na mão, escudo, drone etc. O amigo às vezes já começava a partida sem os botões.
- **Causa:** a tela dos itens só era redesenhada em alguns momentos. Ao morrer com um item em uso, ela era redesenhada com o jogador morto, e os botões ficavam escondidos. Ao renascer, ninguém mandava redesenhar.
- **Correção:** a tela dos itens agora se redesenha sozinha sempre que muda alguma coisa: vivo/morto, itens ou item em uso (`itemsTick`, `_ihSig`).

### 2. Morrer colocando um item travava a tela do celular (online e no treino)
- **O que acontecia:** quem morria colocando a barreira, a torreta, a estação, a caixa ou o teletransportador renascia **preso no modo de colocar**. Ficava a silhueta verde no chão e o botão "Colocar" no lugar de "Atirar". No celular sumiam os botões Item 1–3, Recarregar, Granada, Mira e Trocar arma. Fotos: `01_celular_antes_morreu_colocando_barreira.jpg` (antes) e `02_celular_depois_morreu_colocando_barreira.jpg` (agora).
- **Causa:** ao morrer, o item era terminado sem tirar a silhueta nem o modo de colocar da tela (`body.placing`).
- **Correção:** o fim do item (`endUse`) e a nova limpeza de morte (`itemDeathClean`) tiram a silhueta, o modo de colocar e a dica da tela.

### 3. Arma de portais: morrer gastava a recarga de 75 s, mesmo sem portal pronto
- **O que acontecia:** quem morria com a arma de portais na mão, sem atirar ou com só 1 portal aberto, voltava com o item **em recarga de 75 s**. O meio portal ficava aberto à toa. Era o "a arma de portais não funcionou".
- **Correção:**
  - morreu sem atirar: não gasta a recarga;
  - morreu com só 1 portal: esse portal fecha e também não gasta.
  - Vale também para as outras armas de item (âncora, raio-X, flash de parede) e para os itens de tablet (fumaça, bombardeio, teletransporte) com o tablet aberto e nada marcado.

### 4. Itens que "grudavam" depois de morrer
- **Escudo:** morrer com o escudo deixava o boneco com escudo depois de renascer, com a arma escondida. Agora o escudo sai ao morrer.
- **Sentinela:** o robô sumia, mas ficava uma caixa invisível no ar que segurava as balas. Agora ela some junto.
- **Tablet (fumaça, bombardeio, teletransporte):** o tablet ficava aberto na tela de morte. Agora fecha.
- **Invisível, velocidade, fio e corda da âncora:** podiam continuar depois de renascer. Agora zeram ao morrer.

### 5. Online: o outro jogador não via (nem sentia) a maioria dos itens
Antes, online, só a barreira e a fumaça apareciam para o outro. Agora cada aparelho manda para os outros os itens dos seus bonecos (o jogador e, no anfitrião, os bots). Mensagem `itfx`:

| Item | Antes (online) | Agora |
|---|---|---|
| **Arma de portais** | só quem atirou via os portais; o outro não via nem passava por eles | os 2 portais aparecem para todos, e qualquer um passa (cada aparelho move o próprio boneco). Foto `03_portal_do_anfitriao_visto_pelo_amigo.jpg` |
| **Torreta** | o outro não via; a do **amigo não machucava ninguém** (só a do anfitrião dava dano) | aparece para todos e o dano sai do aparelho do dono. Teste: anfitrião perdeu vida na frente da torreta do amigo |
| **Fios** | o outro não via e não ficava preso | aparecem para todos e prendem o outro de verdade (fica lento e cego 1 s) |
| **Estação de cura, caixa de velocidade, teletransportador** | só o dono via | aparecem para todos. Se alguém quebrar a tiro, somem para todos (`objx`) |
| **Barreira** | aparecia, mas quebrar num aparelho não quebrava no outro | também some para todos ao quebrar |
| **Pulseira (invisível)** | o outro continuava **vendo** quem estava invisível | some da tela do outro (`iv` no estado) |
| **Escudo** | o outro não via o escudo de item | o escudo aparece, segura os tiros da frente e gasta a vida do escudo no aparelho do dono (`si` no estado) |
| **Flash de parede** | só cegava quem usou | cega também o outro jogador |
| **Bombardeio** | o outro não via o aviso nem as explosões (mas levava o dano) | vê o círculo vermelho e as explosões |

- **Portal fora da área:** a arma de portais não abre mais um portal cuja saída fica fora da área do X1. Antes, o jogador entrava e era puxado de volta.

### 6. Bots online (Todos contra todos com bots) não usavam itens
- Antes, os bots só usavam itens no treino. Agora os bots do anfitrião também usam itens online. A barreira, a torreta, os fios e a caixa deles aparecem para os outros jogadores.
- Teste: em 60 s, os bots puseram 2 caixas de velocidade, e o amigo viu as 2.

## O que não mudou
- **Drone, raio-X, sentinela, âncora, super salto, sapatos, marca de retorno e teletransporte** já funcionavam online. Ou mexem só no próprio jogador, que o outro vê se mexer, ou só na própria tela. A sentinela (o robozinho em cima de quem usou) continua aparecendo só para o dono.
- Treino contra bots, Plante a Bomba e os outros modos continuam iguais. A construção dos objetos virou uma função (`itemObjMake`), usada tanto por quem coloca quanto para mostrar o objeto de outro jogador.

## Rodada final de testes (versão nova)
- **X1 online, 20 itens × 2 jogadores** (`teste/run_all.sh`): **FALHAS 0** nos 5 lotes, ERROS [] nos dois navegadores. A versão antiga, no mesmo teste com 4 itens, teve 14 falhas: botões sumindo, tela de colocar presa, portal e escudo invisíveis para o outro.
- **Efeitos cruzados** (`teste/cruzado.js`): FALHAS 0. A versão antiga teve 5 falhas.
  - **Torreta do amigo:** o anfitrião caiu de 100 para 76 de vida.
  - **Portal do amigo:** o anfitrião entrou no laranja e saiu a 1 m do azul.
  - **Fio do anfitrião:** prendeu o amigo (preso 1 s, cego 2,5 s).
  - **Escudo do amigo:** o escudo foi de 490 para 322 com a vida em 100.
- **Celular online** (`teste/celular.js`): depois de morrer colocando a barreira e com a arma de portais na mão, os 12 botões voltaram, mais a Loja dos 10 s. FALHAS 0. A versão antiga tinha 2 falhas: sumiam 8 botões e a tela de colocar ficava presa.
- **Todos contra todos online** com 4 bots (Nácar 2), com portal, barreira, torreta, pulseira e fios: FALHAS 0, ERROS [].
- **Regressão:**
  - `modes.js bomba vespera 12` e `modes.js bomba nacar 12`: end shown false ERR [];
  - `modes_rig.js mmb lua 12`: end shown false ERR [];
  - `campo3.js`: ERROS [];
  - `items3.js`: ERROS [], resultado igual ao da versão antiga;
  - X1 com bot (`sim.js x1 nacar1`): ERR [] e 0 vezes fora da área;
  - Todos contra todos com 5 bots (`sim.js ffa6 vespera2`): "Bot Rex venceu", ERR [] e 0 vezes fora da área.

## Como rodar o teste de novo
1. Servidor do jogo: `python3 -m http.server 8101` na pasta do jogo.
2. Servidor PeerJS local: numa pasta qualquer, `npm i peer express` e `node peer_srv.js` (porta 9000).
3. Na pasta `teste/`, com Playwright instalado, rode:
   - `PORT=8101 ./run_all.sh`: todos os itens em 5 lotes, resultado em `new_all.log`;
   - `PORT=8101 node itens_online.js x1 nacar1 portal,barreira`: só alguns itens;
   - `FILL=1 node itens_online.js ffa6 nacar2 portal`: Todos contra todos com bots;
   - `node cruzado.js`: efeitos de um jogador no outro;
   - `node celular.js`: celular;
   - `FILL=1 node fotos_bots.js`: foto do portal e itens dos bots.
4. Cada script termina com `FALHAS 0 []` e `ERROS A [] B []` quando está tudo certo.

## O que não deu para testar aqui
- **Internet de verdade** (dois aparelhos em redes diferentes, com atraso): aqui os dois navegadores estavam na mesma máquina, com o PeerJS local. Com atraso grande, o portal e o fio podem pegar o outro jogador um pouquinho depois.
- **Celular de verdade:** usei o celular emulado no navegador (toque e tela deitada).
