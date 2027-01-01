# Servidor dedicado — etapa 1, passos 1 e 2 (colisão, armas e tiro em um código só)

## Em poucas palavras

- **Antes:** o servidor tinha uma **cópia** das contas do jogo (paredes, chão, armas, tiro). Cópia sempre acaba ficando diferente.
- **Agora:** o jogo e o servidor usam **os mesmos três arquivos** da pasta `shared/`:
  - `shared/sim/colisao.js` — paredes, chão, teto, empurrar o boneco para fora da parede, raio da bala, linha de visão, quanto a
    bala atravessa cada parede;
  - `shared/armas.js` — a tabela das armas (dano, cabeça, braço/perna, cadência, rajada, pente, reserva, recarga, espalhamento,
    bagos, alcance, queda de dano, penetração, materiais, facas) e a regra de colete/capacete;
  - `shared/sim/tiro.js` — a conta do tiro (espalhamento, direção de cada bago, raio contra paredes e corpos, parte do corpo, dano).
- **O jogo continua igual** (medido, ver abaixo). As contas de parede ficaram **2 a 5 vezes mais rápidas** no jogo.
- **Teste novo** que prova que o jogo e o servidor dão **o mesmo número, até a última casa**, em todos os mapas.

## O que mudou no jogo (`js/game.js`)

- As funções de colisão (`groundAt`, `ceilAt`, `blockedAt`, `pushOut`, `rayWorld`, `los`, `nearBoxes`, `rayBox`, `obb`...) agora são
  só atalhos para `shared/sim/colisao.js`, ligados à lista viva de caixas do mapa. Portas, brechas, barreiras da preparação, barreiras
  azuis do X1, campo/tábua da Ruptura, barreira de item e mapas do editor continuam funcionando igual: as consultas leem a lista
  atual a cada chamada.
- Os números das armas saíram do `game.js`: lá ficaram nome, texto, modelo, som e preço. A lista final (`WEAP` depois da lista
  oficial) foi comparada campo por campo com a antiga: **igual** nas 31 armas, 5 corpo a corpo, penetração e materiais.
- O `shoot()` usa as funções puras de `tiro.js` e só cuida do que é visual: ponta do cano, rastro, furo, clarão, som, recuo da câmera,
  objetos de item (`objShot`), tábua da Ruptura (`rupShot`), escudo.
- Caixas de acerto: com esqueleto, continuam seguindo o desenho (`h.hb`); sem esqueleto, a tabela por postura agora é a de
  `tiro.js` (`hitPartsPose`), a mesma do servidor.
- No navegador os três vão como **cópias em `js/`** (`js/shared_armas.js`, `js/shared_colisao.js`, `js/shared_tiro.js`), feitas por
  `sh tools/copiar_shared.sh`, porque o Cloudflare Pages não publica a pasta `shared/`. O teste `server/test/copias_shared.test.js`
  falha se uma cópia ficar diferente do original ou se o `index.html` tentar carregar algo de `shared/`.

### Três correções pequenas que apareceram (e que o servidor exige)

1. **Árvores e pedras iguais para todos.** A altura das árvores (Fazenda, Represa, Castelo) e o tamanho das pedras da Lua eram
   sorteados em cada celular, **com colisão**. No online, cada jogador tinha um mapa um pouco diferente. Agora a montagem do mapa usa
   sorteio com semente fixa por mapa (`seededBuild`): todo mundo e o servidor têm o mesmo mapa.
2. **Ordem das paredes sempre a mesma.** Nos mapas com modelos que chegam aos poucos (Kepler, Véspera, Nácar, Ruptura, Represa...), a
   ordem das caixas dependia de qual modelo terminava de carregar primeiro. Isso mudava, em cantos onde duas caixas se encostam,
   para que lado o boneco era empurrado e, com duas paredes exatamente empatadas, qual a bala atravessava primeiro. Agora a grade
   espacial ordena as caixas pela posição (`cmpBox`). Efeito: igual em qualquer celular e no servidor.
3. **Seno e cosseno próprios** (`COL.sin/cos`, só soma e multiplicação) no que o servidor repete: o `Math.sin` do Chrome e o do Node
   diferem no último dígito em ~3% dos valores (medido). Diferença de posição: 0,0000000000000001 m.

## O que mudou no servidor

- `shared/sim/world.js` não tem mais cópia: lê o mapa e usa `colisao.js`. Ganhou `setDyn(id, ligado)` (porta aberta/fechada,
  barreira da preparação, campo da Ruptura) e `add/remove` (barreira de item, `COL.barreiraItem`).
- `server/src/room.js` atira com `TIRO.traceShot()` + `ARMAS.hitDamageW()`: agora o servidor tem espalhamento por
  movimento/postura/mira **igual ao jogo**, penetração de parede, braço/perna, capacete. Antes não tinha penetração nem braço.
- `shared/weapons.json` foi apagado; `server/src/data.js` usa `shared/armas.js`.
- Mapas exportados de novo (`server/tools/exportar_mapas.cjs`, formato 2): 14 mapas + 7 sub-mapas do X1 (Nácar 1-3, Véspera 1-2,
  Kepler 1-2, com as barreiras azuis já fechadas); números completos (sem arredondar); portas e barreiras com nome
  (`porta:N`, `prep:N`, `rup:campo`, `rup:tabua`); teto do Kepler como descrição (a mesma conta do jogo, não mais uma grade
  aproximada); área do X1 (`area`). 5,8 MB no total.

## Caixas de acerto: jogo x servidor

| | jogo | servidor |
|---|---|---|
| em pé / agachado / deitado / deslizando | esqueleto animado (3 esferas seguem cabeça, peito, joelhos) | tabela por postura (`hitPartsPose`) |
| tamanho das esferas | `HB_R` por postura | o mesmo `HB_R` |
| diferença | — | poucos centímetros no balanço da corrida, inclinação, meio do pulo, transição para deitar |

O servidor não anima esqueleto; a tabela é a mesma que o jogo já usava quando o boneco não tem esqueleto. Detalhes em
`docs/servidor/arquitetura.md`, seção 8.1.

## Testes

### Equivalência jogo x servidor (`server/test/equivalencia.test.js`, entra no `npm test`)

O teste abre o jogo de verdade (Chromium sem tela), monta cada mapa e faz as mesmas perguntas aleatórias no jogo e no Node:
chão, teto, parede, empurrar para fora, raio, raio da bala, linha de visão, penetração (8 tipos), e tiros aleatórios com todas as
armas de bala (postura, movimento, pulo, mira, rajada do modo bomba, colete, capacete, alvo em pé/agachado/deitado/deslizando).
Também confere que o `shared/maps/<mapa>.json` é o mapa que o jogo monta hoje e que o `shoot()` do jogo (com todos os efeitos) dá
o mesmo dano que o `traceShot()` do servidor.

Rodada completa (`EQ_TODOS=1 EQ_N=20000 EQ_TIROS=3000`): **21 mapas** (14 mapas + 7 sub-mapas do X1), 20.000 consultas e 3.000
tiros em cada um = **420.000 consultas (577.500 resultados) e 63.000 tiros: todos iguais, número por número**. O `shoot()` de
verdade do jogo contra o tiro puro do servidor: **3.000 tiros, 845 acertos, dano igual em todos**. O `npm test` normal roda a versão
curta (praia, prédio, Kepler 1; ~2 min).

### Jogo antigo x jogo novo (mesmo sorteio)

O jogo de antes (versão do main antes desta mudança) e o novo, lado a lado, com o mesmo sorteio:
- **Tiros de verdade (`shoot()` de um bot no jogador, todas as armas):** prédio 800/800 iguais, praia 300/300, Nácar 800/800;
  shopping 797/800 iguais — os 3 diferentes são balas que atravessam **duas paredes sobrepostas que começam exatamente no mesmo
  ponto** (antes a ordem dependia da ordem de montagem; agora é fixa): dano 2,5 → 6,7, 14,740 → 14,740 e 4,5146 → 4,5145.
- **Tabela de armas:** igual campo por campo (31 armas, 5 de corpo a corpo, penetração, materiais, posturas).
- **Consultas de colisão** (chão, teto, parede, raio, linha de visão): iguais. Empurrar para fora em cantos com caixas sobrepostas
  e penetração com paredes empatadas mudam só onde a ordem das caixas decidia (ver correção 2).
- **Andar** (`mov/probe.js`, Campo): saída idêntica byte a byte. **Pés no chão** (`mov/ground.js`): idêntica.
- **Granada** (`bots_v2/testes/dist.js`, toque/meio/cheio/lançador em praia e Nácar): distâncias idênticas.

### Regressão

- `modes.js bomba vespera 12`, `modes.js bomba nacar 12`, `modes_rig.js mmb lua 12`: "end shown false ERR []" (também depois de
  juntar com o login do Supabase).
- `campo3.js` (Campo, teclas H/J para os bonecos): "ERROS []", mesmo resultado da versão antiga. (O script antigo usava N/U; com N/U
  ele falha igual na versão antiga e na nova.)
- `bots_v2/testes/quick.js bomba nacar impossivel 40`: ERR []. `anim/t_walk.js`, `anim/t_slide.js`: ERR [].
- X1 online com 2 navegadores (`x1_online_itens/teste/itens_online.js x1 nacar1 portal,barreira`, PeerJS local): **FALHAS 0**, ERROS A [] B [] (as barreiras de item, portal e tiros entre os dois jogadores funcionam)
- Site como no Cloudflare (pedidos a `shared/` respondendo página HTML): o jogo carrega, monta o Prédio com bots, ERR [].
- `npm test` no `server/`: 22 testes passam (incluindo a equivalência curta e a conferência das cópias em `js/`).

### Desempenho

`relatorios/desempenho/testes/prof.js PORTA bomba:vespera 10` (9 bots, modo impossível), duas rodadas alternadas, mesma máquina:

| | atualização do jogo por quadro (`upd`) | JS total por quadro |
|---|---|---|
| antes | 1,23 / 1,10 ms | 10,9 / 8,6 ms |
| depois | 1,07 / 0,92 ms | 8,2 / 8,1 ms |

Consultas de colisão isoladas (mesmas 12.000 consultas): 2 a 5 vezes mais rápidas (ex.: prédio 41 → 16 ms, Represa 117 → 28 ms),
porque o raio agora anda pela grade também nos mapas pequenos e corta pela altura.

## Pendências e avisos

- **Kepler 1 e 2 no X1:** as barreiras azuis saem um pouco diferentes (13 ou 14–15 barreiras no Kepler 1) conforme o celular já tinha
  ou não os modelos do Kepler guardados, porque a rede dos bots e o primeiro fechamento da área são feitos antes dos modelos
  chegarem. Já era assim antes. O servidor usa o caso "modelos guardados". Corrigir antes de ligar Todos contra todos no Kepler
  pelo servidor: fazer a rede dos bots e o fechamento esperarem os modelos.
- **Mapa do editor:** no jogo funciona igual; para o servidor a sala terá de mandar os blocos e o servidor montar só a colisão
  (parte pequena da `buildCustom`).
- **Recuo:** continua só na câmera do jogador (o servidor recebe a mira já com o recuo). Recuo pelo servidor fica para a etapa 2.
- **Projéteis e granadas** (lança-granadas, foguete, arco, granadas): ainda não estão no servidor (passo 9).

## Próximos passos

- **Passos 3 e 4 (movimento):** o boneco anda com passo fixo de 1/30 s e o mesmo código nos dois lados (`shared/sim/player.js`
  completo: escalar borda, deslize, gelo, água, jato, agachar em duto, limite da área do X1); o celular adivinha o próprio movimento
  e o servidor confere (previsão e correção).
- **"Procurar partida (servidor)"** no jogo para **Mata-mata em equipe** e **Todos contra todos**.

## Como rodar

```
cd server && npm ci && npm test                         # inclui a equivalência em 3 mapas (precisa do Playwright)
EQ_TODOS=1 EQ_N=20000 EQ_TIROS=3000 npm test            # todos os mapas
python3 -m http.server 8095 &                           # na raiz do repositório
node server/tools/exportar_mapas.cjs http://localhost:8095/   # depois de mudar um mapa
sh tools/copiar_shared.sh                               # depois de mudar shared/armas.js, shared/sim/colisao.js ou tiro.js
```
