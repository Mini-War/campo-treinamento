# Servidor dedicado do Mini War — arquitetura técnica

Este documento é para quem programa. A versão simples para o dono está em `plano_simples.md`,
e o passo a passo para rodar no PC com Windows está em `rodar_no_pc.md`.

## 0. Resumo

- **Hoje:** o online é P2P (PeerJS/WebRTC). O navegador de quem cria a sala é o anfitrião e **cada cliente manda a própria posição e
  decide os próprios acertos** (`stateOf` a 15/s, `{t:'hit'}` enviado pelo atirador e aceito pela vítima em `onNet`). Por isso
  qualquer trapaça no cliente (atravessar parede, correr mais, acertar tudo, ver todo mundo) funciona.
- **Novo:** um servidor Node.js **autoritativo**. O cliente manda só **entradas** (analógico, botões, mira) com número de sequência;
  o servidor simula a 30 passos/s, decide tiro/dano/morte, e manda a cada jogador uma **foto (snapshot) só com o que ele pode ver**,
  comprimida pela diferença (delta) em relação à última foto que o cliente confirmou.
- **As salas P2P continuam** para jogar com amigos (casual). O servidor dedicado fica para procurar partida e ranqueada.
- **Fase 0:** o servidor roda no PC do dono em Docker, exposto por **Cloudflare Tunnel** (sem abrir porta no roteador, funciona
  atrás de CGNAT, não mostra o IP de casa) em `servidor.miniwar.com.br`. **Fase 1:** o mesmo contêiner vai para uma VPS em São Paulo.
- O esqueleto funcional já está em `server/` e `shared/` com testes e teste de carga (seção 9).
- **Etapa 1, passos 1–5 feitos:** colisão, armas e tiro são **um código só** em `shared/`, usado pelo jogo e pelo servidor, com teste
  de equivalência (seção 8.2).

## 1. Peças

```
navegador (Cloudflare Pages: jogar.miniwar.com.br)
  └─ WebSocket wss://servidor.miniwar.com.br/ws
       └─ Cloudflare (borda) ── túnel ── cloudflared (contêiner) ── servidor Node (contêiner, porta 8080)
                                                                     ├─ RoomManager: procurar partida, códigos, salas privadas
                                                                     ├─ Room × N: laço fixo 30 Hz, simulação, anti-cheat
                                                                     ├─ auth: JWT do provedor (Supabase/Firebase/próprio) ou visitante
                                                                     └─ /health, /metrics, logs JSON
banco (futuro: Supabase ou Postgres) ◄── o servidor grava resultado, XP, moedas (com chave só no .env do servidor)
```

Pastas:

| pasta | o que é |
|---|---|
| `shared/protocol.js` | formato das mensagens, versão, validação. Sem dependências (roda no navegador e no Node). |
| `shared/sim/colisao.js` | **fonte única da colisão** (AABB, OBB, relevo, teto, grade espacial, chão/teto/parede/empurrar, raio, linha de visão, paredes que a bala atravessa). O `js/game.js` e o servidor usam este arquivo (no navegador via a cópia `js/shared_colisao.js` → `window.MW_COLISAO`; no Node `require`/`import`). |
| `shared/armas.js` | **tabela única das armas** (dano, cabeça, braço/perna, cadência, rajada, pente, reserva, recarga, espalhamento, bagos, alcance, queda, penetração `PEN`, materiais `MATRES`, corpo a corpo, posturas) + `hitDamage`. O jogo junta nome/texto/modelo/preço. |
| `shared/sim/tiro.js` | **tiro puro** (espalhamento normal e do modo bomba, direção dos bagos, raio contra mapa e corpos, penetração, parte do corpo, dano por bago, soma dos bagos) e `traceShot()` para o servidor. O `shoot()` do jogo usa as mesmas funções e só desenha os efeitos. Caixas de acerto por postura (`hitPartsPose`). |
| `shared/sim/world.js` | mundo do servidor: lê `shared/maps/<mapa>.json` e liga as consultas de `colisao.js`; portas/barreiras por id (`setDyn`), caixas de itens (`add/remove`). |
| `shared/sim/player.js` | movimento (versão inicial, simplificada; etapa 1 passo 6) e esferas de acerto (as de `tiro.js`). |
| `shared/sim/damage.js` | atalhos de dano para o servidor (chamam `armas.js`/`tiro.js`, sem cópia). |
| `shared/maps/*.json` | colisão de cada mapa e sub-mapa do X1 **montada pelo próprio jogo** e gravada por `server/tools/exportar_mapas.cjs` (formato 2: números completos, portas/barreiras com id, teto do Kepler como descrição, área do X1). |
| `server/src/` | servidor (ws, salas, laço, auth, limites, logs). |
| `server/test/` | testes (`npm test`). |
| `server/tools/loadtest.js` | robôs de carga. |
| `server/Dockerfile`, `server/docker-compose.yml` | contêiner + túnel. |

Linguagem: **JavaScript moderno (ES modules) com `// @ts-check` e JSDoc**, sem etapa de compilação. Motivos: o jogo é JS puro sem
build; o mesmo arquivo de `shared/` precisa rodar no navegador (via `import()` dinâmico dentro do `game.js`, que é script clássico)
e no Node sem transpilar; o dono não programa, então menos ferramentas = menos coisa quebrando. O TypeScript continua disponível
como verificador (`tsc --noEmit` sobre os `@ts-check`) se quisermos apertar depois.

## 2. Simulação autoritativa

### 2.1 Laço

- Um único laço por processo, `setTimeout` com compensação de atraso (`server.js`), passo fixo `dt = 1/30 s`, todas as salas no mesmo
  laço. Se o processo ficar para trás mais de 5 passos (PC dormiu), ele reinicia o relógio em vez de tentar compensar.
- Por passo, em cada sala (`room.js: step`):
  1. consome até **2 entradas** por jogador (pôr em dia quem atrasou); se não chegou nada, repete a última sem tiro/pulo;
  2. move com `stepPlayer` (mesma função que o cliente vai usar para prever);
  3. trata tiro (cadência, munição, recarga, rajada e semi **do servidor**);
  4. grava o histórico de posições (32 passos ≈ 1 s) para voltar no tempo;
  5. atualiza visibilidade de 1/3 dos observadores (cada jogador é reavaliado a 10 Hz; a carga fica espalhada);
  6. manda fotos e eventos.

### 2.2 Entradas (cliente → servidor), 20 bytes binários

`u8 tipo | u16 seq | u32 ackTick | u32 viewTick | u16 botões | i8 mx | i8 mz | u16 yaw | i16 pitch | u8 arma`

- `seq` anda sempre para frente (com volta em 65535). Repetida ou velha é descartada. Fila de no máximo 8; enxurrada vira sinal
  `input_flood` (speed hack por relógio acelerado não adianta: o servidor gasta no máximo 2 entradas por passo).
- `ackTick` = última foto recebida → base da compressão delta.
- `viewTick` = o tick que o jogador está **vendo** dos outros (tempo de interpolação) → base da volta no tempo.
- O movimento é calculado pelo servidor a partir de `mx/mz` (−1..1) e do yaw; velocidade, pulo, gravidade e colisão são do servidor.
  Teleporte, noclip, correr mais e voar sem combustível ficam impossíveis por construção.

### 2.3 Fotos (servidor → cliente)

Cabeçalho 31 bytes: `tick, baseTick, lastSeq` + bloco "você" completo (posição em float32, vy, flags, vida, munição) para a
reconciliação; depois entidades `id u8 | máscara u8 | campos`. Campos: posição (3× i16, 1/32 m), ângulo (u16 + i8), vida, flags,
arma, ou `GONE`. Só vai o campo que mudou desde `baseTick`. Se o cliente ainda não confirmou nada (ou a base saiu das 32 guardadas),
vai completa. Medido: **61 bytes/foto com 4 por sala, 118 bytes com 10 por sala** (seção 9).

Como é TCP (WebSocket), não há perda nem troca de ordem: a delta contra a última confirmada é sempre decodificável. Em UDP (futuro)
o mesmo esquema já funciona porque a base é sempre uma foto confirmada.

### 2.4 Previsão e reconciliação (cliente — etapa 1)

- O cliente aplica a própria entrada na hora com `stepPlayer` (mesmo código do servidor), guarda as entradas ainda não confirmadas.
- Ao chegar a foto: põe o "você" na posição do servidor em `lastSeq` e **reaplica** as entradas pendentes com `seq > lastSeq`.
  Diferença pequena (< 5 cm) é suavizada em ~100 ms; grande (empurrão, morte, teleporte do servidor) é aplicada direto.
- Requisito: o jogador local passa a andar com **passo fixo de 1/30 s** (acumulador) no modo servidor. Hoje `moveFighter` usa o dt do
  quadro, o que dá resultado diferente do servidor.
- Seno/cosseno: `Math.sin/cos/atan2/exp` do Chromium e do Node podem mudar o último dígito (medido: ~3% dos valores). Tudo que o
  servidor repete igual usa `COL.sin/COL.cos` (só + − × ÷, iguais em qualquer motor). A previsão do movimento (passo 6) precisa usar
  esses também para não acumular diferença.

### 2.5 Interpolação dos outros

Os outros são desenhados **100 ms no passado** (3 ticks), entre as duas fotos que cercam esse instante. Esse instante é o `viewTick`
que o cliente manda. Substitui o `lerp` + extrapolação atual do `netTick`.

### 2.6 Volta no tempo (lag compensation) para tiro instantâneo

- O servidor guarda 32 passos de posições. No tiro, usa as posições dos alvos em `viewTick`, limitado a **250 ms** para trás
  (quem tem ping altíssimo perde um pouco, o alvo não é punido com "morri atrás da parede" exagerado).
- O raio sai do **olho do atirador na posição do servidor** na direção da mira da entrada, com **espalhamento sorteado pelo servidor**
  (no-spread no cliente não adianta). O tiro inteiro é o `traceShot()` de `shared/sim/tiro.js` (o mesmo cálculo do `shoot()` do jogo):
  espalhamento por movimento/postura/mira, bagos, penetração de parede com `PEN`/`MATRES`, esferas por postura, braço/perna, queda de
  dano, colete/capacete (`hitDamage`).
- `viewTick` no futuro é recusado (vira o tick atual) e soma ponto de suspeita.
- Testado em `room.test.js` (acerta na posição antiga com volta no tempo, erra sem ela).

### 2.7 Anti-wallhack: só manda o que dá para ver (interest management)

- A cada 100 ms por observador: para cada inimigo a até 160 m, testa linha de visão de **3 olhos** (o olho e ±0,6 m para os lados,
  para quem está prestes a aparecer numa quina já chegar antes — reduz a "vantagem de quem espia") até **5 pontos do corpo**
  (cabeça, peito, dois lados, pé). Sai no primeiro raio livre.
- Visto → continua sendo enviado por 0,5 s (não pisca). Nunca visto → **não vai na foto**. Colega de time sempre vai.
- Tiro de inimigo escondido: quem está a até 45 m recebe só `{k:'snd', dir}` (direção em 16 setores), não a posição.
- Resultado: wallhack/ESP/radar hack não têm o que mostrar. O minimapa e o "avistado" (`isSpotted`) terão de vir do servidor.
- Custo medido: é a maior parte do processamento (ver seção 9). O raio usa a grade de 4 m do jogo andando do mais perto para o
  mais longe, para no primeiro bloqueio, e corta caixas pela faixa de altura — ficou ~20× mais rápido que o `rayWorld` original no
  Véspera (5.635 caixas).

### 2.8 Outras verificações

| trapaça | como o servidor trata |
|---|---|
| wallhack, ESP, radar, "map hack" | não recebe quem não vê (2.7) |
| aimbot / seguir a cabeça / triggerbot | não dá para impedir 100%; `anticheat.js` mede: **virada > 50° em 1 passo seguida de acerto na cabeça em ≤ 3 passos** (`snap_head`), **% de cabeça > 75% depois de 40 acertos**, **precisão > 90% depois de 60 tiros**. Próximos: tempo de reação (o servidor sabe o tick em que o inimigo ficou visível), mira "grudada" (variação angular baixíssima rastreando alvo em movimento). Soma pontos por jogador, registra em log, não bane sozinho. |
| bala mágica / silent aim / atirar através de parede | raio do servidor a partir da posição do servidor, contra a colisão do mapa; volta no tempo limitada a 250 ms |
| no-spread | espalhamento sorteado no servidor |
| no-recoil | hoje o recuo é só visual no cliente → etapa 2: recuo aplicado pelo servidor na direção do tiro (padrão por arma, `sprayK`), e estatística de "compensação perfeita" |
| tiro rápido, munição infinita, dano alterado | cadência (`rate`, `burst`, `semi`), pente, recarga e dano vêm de `shared/armas.js` no servidor (a mesma tabela do jogo) |
| speed hack, teleporte, noclip, voar | movimento simulado no servidor; excesso de entradas descartado |
| lag switch | entradas velhas não voltam no tempo além de 250 ms; sem entrada o boneco para |
| mensagens forjadas | validação estrita de todo texto/binário (`parseClientText`, `decodeInput`), limite de tamanho, balde de fichas por conexão (10 textos/s, 90 binários/s), 30 infrações = desconectado |
| moedas, diamantes, XP | quem grava é o servidor, com a chave de serviço só no `.env`; o jogador só lê (regras do banco "cada um vê só o seu") |
| abuso de conexões | limite por IP (o IP real vem de `CF-Connecting-IP`), limite total, `Origin` permitido, tempo para mandar `hello`, desconexão por inatividade |

Relatórios: linhas `{"msg":"anticheat",...}` e `anticheat_summary` no log (`docker compose logs servidor | findstr anticheat`).
Etapa 3: gravar no banco e ter uma tela de revisão com replay (o jogo já tem replay: `REC`/`startReplay`).

## 3. Transporte

- **Agora: WebSocket** (`ws`, sem compressão por mensagem — os pacotes já são pequenos e a compressão custa CPU). Funciona em todo
  navegador (inclusive iPhone) e passa pelo Cloudflare Tunnel sem configuração. Defeito: TCP tem bloqueio de fila quando um pacote
  se perde (em 4G ruim, um engasgo atrasa as fotos seguintes). Com 30 fotos/s pequenas e delta por confirmação, o efeito é aceitável.
- **Depois (só em VPS com IP público e UDP aberto):**
  - **WebRTC DataChannel sem garantia de entrega** (`node-datachannel`/geckos.io): funciona no iPhone, mais trabalhoso (ICE/STUN).
  - **WebTransport** (HTTP/3, datagramas): mais simples que WebRTC; suporte no Safari/iOS ainda precisa ser conferido na época.
  - O Cloudflare Tunnel não repassa UDP/WebTransport para visitantes, então isso só vale fora do PC de casa.
  - O protocolo binário já foi pensado para isso (base = foto confirmada, entradas com `seq`). Dá para mandar as 3 últimas entradas
    em cada pacote UDP para cobrir perda.

## 4. Salas e procurar partida

`rooms.js`:
- `join {mode}` sem código: escolhe a sala daquele modo **com vaga e mais cheia** (enche rápido) ou cria outra com mapa sorteado de
  `MODE_MAPS[mode]` (apenas mapas exportados).
- `join {room:'ABCD'}`: entra pela sala do código (4 letras, como no P2P).
- `join {priv:true}`: cria sala privada (não aparece para o procurar partida).
- Vida da sala: `waiting` → (2+ jogadores) `countdown` 5 s → `playing` (limite de tempo `MATCH_SECONDS` ou de placar) → `ended`
  10 s → de volta para `countdown`/`waiting`. Sala vazia é apagada depois de `EMPTY_ROOM_TTL_MS` (30 s).
- Capacidade por modo: tdm 10, dm 8, bomba 10, mmb 10, x1 2, ffa6 6 (`MODE_RULES`).
- Ranqueada (etapa 3): fila com nota (Glicko-2) guardada no banco; o `RoomManager` só recebe "estes 10 jogadores, este mapa".

## 5. Escala

- **Um processo Node aguenta dezenas de salas** (seção 9). O gargalo é CPU da visibilidade e o envio de 30 mensagens/s por jogador.
- Crescer, em ordem:
  1. ajustar `SNAPSHOT_EVERY=2` (15 fotos/s) e `VIS_EVERY` em salas cheias;
  2. **vários processos/contêineres** (`servidor-1`, `servidor-2`…), cada um com suas salas, e um **matchmaker** (pequeno serviço HTTP
     ou tabela no banco) que diz ao cliente em qual endereço está a sala (`wss://servidor.miniwar.com.br/s1/ws`, `/s2/ws` pelas
     regras de entrada do túnel, ou subdomínios `s1.`, `s2.`). Salas não se movem entre processos; cada partida vive num só.
  3. `worker_threads` com salas dentro dos workers e o WebSocket no principal só vale se o processo principal não for o gargalo —
     mais complexo e com cópia de mensagens; preferimos processo por núcleo.
- Memória: ~130–185 MB RSS com 120–300 jogadores (mapas grandes carregados uma vez e divididos entre as salas).

## 6. Login e banco

- `auth.js`: `AUTH_MODE=guest | optional | jwt`. Com `jwt`, o `hello` leva o token do provedor e o servidor confere:
  HS256 com `AUTH_JWT_SECRET`, ou RS256/ES256 com `AUTH_JWKS_URL` (chaves públicas em cache por 10 min), `exp`, `nbf`, `iss`, `aud`.
  Recusa `alg:none`. Testado em `auth.test.js` com segredo gerado na hora.
- Supabase: JWKS em `https://<projeto>.supabase.co/auth/v1/.well-known/jwks.json` (projetos novos usam chaves assimétricas).
  Firebase: JWKS do Google (`securetoken`), `iss`/`aud` = id do projeto. Qualquer um serve; o servidor não depende do provedor.
- Gravação (etapa 3): no fim da partida o servidor grava resultado/XP/moedas com uma chave de serviço guardada **só no `.env`**
  (ou nos segredos do GitHub Actions, se um dia houver deploy automático). O cliente nunca escreve moedas.

## 7. Implantação

- `server/Dockerfile`: `node:22-alpine`, `npm ci --omit=dev`, roda como usuário `node`, `HEALTHCHECK` no `/health`, `SIGTERM` →
  desligamento educado (avisa `{t:'err',code:'restart'}`, fecha com 1012, sai em até 8 s). Imagem ~245 MB, conteúdo 1,8 MB.
  `server/Dockerfile.dockerignore` deixa só `server/` e `shared/` entrarem na imagem.
- `server/docker-compose.yml`: `servidor` (limite 2 CPUs / 1 GB, porta só em `127.0.0.1:8080` para teste local, `restart:
  unless-stopped`, logs com rotação) + `tunel` (`cloudflare/cloudflared`, `TUNNEL_TOKEN` vindo do `.env`, sobe só quando o servidor
  está saudável). No painel Zero Trust o hostname público `servidor.miniwar.com.br` aponta para `http://servidor:8080`.
- `.env` fica só no PC (ignorado pelo git); modelo em `server/.env.example`.
- `.github/workflows/servidor-imagem.yml`: só manual ("Run workflow"), roda os testes e publica a imagem em
  `ghcr.io/<dono>/miniwar-servidor` com o `GITHUB_TOKEN` automático. Nenhum segredo a configurar. Na VPS: `docker pull` + compose.
- Cloudflare Pages publica o repositório inteiro como site estático. `server/` fica baixável (não há segredo nele) e
  **o Pages não publica `shared/`** (responde o `index.html`): o jogo carrega cópias `js/shared_*.js` feitas por `sh tools/copiar_shared.sh` (conferidas por `server/test/copias_shared.test.js`). Não há build no Pages
  (não existe `package.json` na raiz), então o `server/package.json` não interfere.

## 8. Análise do `js/game.js` para a etapa 1 (extrair a simulação)

`js/game.js` tem ~7.800 linhas dentro de um bloco `'use strict'; { ... }`, tudo em variáveis do bloco, muito acoplado a Three.js
(`new T.Vector3` aparece ~200 vezes), ao DOM e ao áudio. Sistemas e onde estão (linhas aproximadas, mudam com o tempo):

| sistema | onde | depende de | vai para |
|---|---|---|---|
| caixas de colisão | `box()`, `obb/obbSeg` (agora de `colisao.js`), construtores de mapa `build*`, `NACAR_COL2`, `VCOL2`, `KCOL2`, `convexCol`, `slabBoxes` | cria malha e colisão juntos | **feito (etapa 1):** o jogo monta, `exportar_mapas.cjs` grava sem arredondar; o teste de equivalência falha se o JSON não for o mapa que o jogo monta hoje |
| grade espacial e consultas | `BG/bgSync/nearBoxes`, `fpHit/fpDist2/ptIn`, `groundAt/ceilAt/blockedAt/pushOut` | nada de Three | **feito:** `shared/sim/colisao.js`, o `game.js` só liga (`CQ=COL.criar({boxes,terr,ceil})`) |
| raio | `rayBox/rayBoxR/obbRay`, `boxesOnRay/rayWorld/rayCeil/rayTerr/los`, `raySphere` | `T.Vector3` só como {x,y,z} | **feito:** `colisao.js` (a versão acelerada agora vale também no jogo), `shotWalls` = paredes da penetração |
| relevo/teto | `TERR/terrH`, `CEIL` (Kepler) | dados | **feito:** `terrH/rayTerr` em `colisao.js`; o teto do Kepler virou a descrição `CEILDEF` (`COL.tetoDe`), a mesma conta nos dois lados |
| elementos que mudam a colisão | portas `INTER/useInter`, `secretDoor`, `trapdoor`, `vBreach`, barreira de item `itemBarrier`, barreiras da preparação `BARS`, campo/tábua da Ruptura, barreiras azuis do X1 `AREA` | alteram `boxes` em jogo | **feito:** no jogo as consultas leem a lista viva; no JSON cada uma tem id (`porta:N`, `prep:N`, `rup:campo`, `rup:tabua`) e `World.setDyn(id, on)`; X1 sai por sub-mapa já fechado; barreira de item = `COL.barreiraItem` + `World.add/remove`. Falta: o servidor mandar o estado (porta aberta) na foto |
| armas | `WEAP` + `ROSTER`, `MELEE`, `THROW/NADES`, `PEN`, `BPRICE`, `BOMB_OUT/SIDE_ONLY` | nomes/descrições (UI) misturados com números | **feito:** números em `shared/armas.js` (o `game.js` só tem nome, texto, modelo, som, preço); `weapons.json` apagado |
| dano | `hitDamage`, `partOf`, `PT_RANK`, queda `fall`, `limb`, `head`, colete/capacete | nada | **feito:** `armas.js` (`hitDamage`) e `tiro.js` (`partOf`, `pelletDamage`, `addHit`) |
| tiro | `shoot`, `cast/castPen`, `hitParts`, `spreadMul/bombSpread`, `recoilKick` | ponta do cano do modelo (`tips`, `FPV`), efeitos, som | **feito:** `tiro.js` (`shotSpread`, `pelletDir`, `castPure`, `traceShot`); no jogo ficam recuo da câmera, ponta do cano, rastro, furos, som, `objShot` (objetos de item), `rupShot` e escudo |
| caixas de acerto | `hitParts`: usa o **esqueleto animado** (`h.hb`) quando existe, senão tabelas por postura/deslize | animação | **feito:** tabela por postura em `tiro.js` (`hitPartsPose`: em pé, agachado, deitado, deslizando para frente/de costas; raios `HB_R`). Ver 8.1 |
| movimento | `moveFighter` 5076, velocidade em `updateLocal` 5466, `tryMantle` 5059, deslize, `dash`, gelo `ICE`, água `WATER`, `GRAV`, jato (`fly/fuel`), agachar sozinho em duto, `areaClamp` | efeitos (`burst`, `sfx`) no meio da física, dt variável | `shared/sim/player.js` (versão simples **feita**; falta escalar, deslize, gelo, água, jato, veículos) |
| granadas e projéteis | `stepGrenade/grenBounce/grenRay` 5006, `addProj/projTick` 4956, `explode` 5030, fogo `addFire`, fumaça `smokeBlock` | `T.Vector3`, `boxNormal` | `shared/sim/projectiles.js` |
| itens/habilidades | `ITEMS` 7296, `useItem` 7410, portais, drone, barreira, invisibilidade | muito visual | etapa 2, item por item |
| modos | bomba `bombTick` 4694, `objTick` 4777 (ctf/dom/rei), `zTick` 4579, infecção, X1 (`SUBMAPS`, `AREA`, `BARS`), `checkEnd` 4880 | HUD, anúncios | `shared/sim/modes/*.js` (regra pura) + eventos para o HUD |
| bots | `botTick` 5347 (~120 linhas), `PLAN/makePlan` 5282, `buildNav/astar` 2873–2907, `botAimPoint`, `botCover` | `T.Vector3`, nav usa `canWalk` nas caixas | etapa 3: bots no servidor para completar salas |
| rede P2P | `NET` 5632, `peerOpts`, `netHost/netJoin`, `onNet` 5748, `stateOf` 5746, `netTick` 5872, `roomLeave` 5909 | PeerJS | fica como está (salas com amigos); o modo servidor ganha um arquivo próprio `js/net_servidor.js` |

**Three.js no Node:** `three` (npm, mesma versão r128 = `three@0.128.0`) funciona no Node para matemática (`Vector3`, `Matrix4`,
`Quaternion`, `Box3`, `Ray`) sem WebGL nem DOM. Nos caminhos quentes (raio, movimento, visibilidade) `shared/` usa objetos `{x,y,z}`
simples, que são mais rápidos e não exigem Three. Para portar bots/granadas pode-se usar `three` como dependência do servidor
onde poupar trabalho; o ideal é que `shared/` não dependa dele.

### 8.1 Caixas de acerto: jogo x servidor

- O jogo (P2P e bots) continua usando o **esqueleto** quando o boneco tem esqueleto (`h.hb`, renovado a cada quadro): as 3 esferas
  seguem cabeça, peito e joelhos da animação (corrida balança, pulo para trás, deitar, escalar, inclinar). Sem esqueleto (ou com
  `h.hb` velho), usa a tabela por postura — agora a de `shared/sim/tiro.js`.
- O servidor não anima: usa **só a tabela por postura** (`hitPartsPose`), com o estado que ele tem: em pé / agachado / deitado
  (esferas para frente, na direção do olhar) / deslizando (para frente ou de costas). Pulo usa a de em pé na altura do corpo.
- Diferença: alguns centímetros (balanço da corrida, inclinação, meio do pulo, transição para deitar). O tamanho das esferas é o mesmo
  (`HB_R`). Perda de precisão visual aceita em troca de justiça. Quando o jogo estiver no modo servidor (passo 8), o jogo deve desenhar
  as esferas da tabela para quem quiser conferir e, se preferirmos, usar a tabela também no cliente (uma linha em `hitParts`).

### 8.2 Progresso da etapa 1 (passos 1 a 5 abaixo)

Feito e publicado (relatório: `relatorios/servidor_etapa1/relatorio.md`):
- Passos 1 a 5: colisão única (`shared/sim/colisao.js`), armas únicas (`shared/armas.js`), tiro puro (`shared/sim/tiro.js`), mapas
  exportados de novo (formato 2, 21 mapas/sub-mapas), servidor usando os três arquivos.
- **Teste de equivalência** `server/test/equivalencia.test.js`: abre o jogo de verdade no Chromium e compara, número por número, com o
  Node: consultas aleatórias (chão, teto, parede, empurrar, raio, raio da bala, linha de visão, penetração) e tiros aleatórios
  (todas as armas de bala, posturas, movimento, mira, colete/capacete). Também confere que o JSON é o mapa atual e que o `shoot()` do
  jogo (com efeitos) dá o mesmo dano do `traceShot()`. `npm test` roda 3 mapas; `EQ_TODOS=1 npm test` roda todos.
- Para os dois lados darem igual foi preciso:
  1. **Ordem fixa das caixas** na grade (pela geometria, `cmpBox`): empurrar para fora e paredes empatadas na penetração dependiam da
     ordem em que os modelos do mapa terminavam de carregar (era diferente a cada vez, até entre dois jogadores).
  2. **Sorteio com semente por mapa** na montagem (`seededBuild`): altura das árvores, pedras da Lua etc. eram sorteadas por celular;
     no online cada jogador tinha uma colisão diferente. Agora todos (e o servidor) têm o mesmo mapa.
  3. Números sem arredondar no JSON; teto do Kepler como descrição; seno/cosseno próprios (`COL.sin/cos`) no que o servidor repete.
  4. No X1 o exportador espera as barreiras terminarem de fechar (`AREA.sealed`).

Falta (próximos passos): 6 movimento com passo fixo igual ao do servidor e previsão; 7 (decidido em 8.1); 8 cliente de rede do
servidor e "Procurar partida (servidor)" para Mata-mata em equipe e Todos contra todos; 9 granadas, modos, itens e bots no servidor.
Mapa do editor (custom): o jogo funciona igual (consultas na lista viva); para o servidor, a sala teria de mandar os blocos e o servidor
montar com uma `buildCustom` só de colisão (a parte de colisão dela é pequena: blocos cheios em linha, meio-bloco, escada, árvore, barril).
Veículos (`VEH`) não têm caixa de colisão hoje.

### Plano da etapa 1 (começar só depois que os outros agentes terminarem o `game.js`)

Cada passo publica sozinho, com o jogo funcionando e as regressões do `regras_agentes.md` passando.

| # | passo | tamanho | risco |
|---|---|---|---|
| 1 ✔ | **Exportação dos mapas no fluxo**: rodar `exportar_mapas.js` quando um mapa mudar; teste que compara `shared/maps/<mapa>.json` com `__game.colBoxes` e falha se divergir. Incluir sub-mapas do X1 e o mapa do editor (o servidor recebe os blocos e monta com a mesma `buildCustom`, portada). | P (½ dia) | baixo |
| 2 ✔ | **`game.js` passa a carregar `shared/`** (feito com `<script>` comum, sem `import()`) (sem mudar comportamento): carregar `protocol.js`, `sim/world.js`, `sim/damage.js` e comparar resultados com as funções atuais num modo de teste (`?simcheck=1`) para provar que são iguais. | P | baixo |
| 3 ✔ | **Colisão única**: trocar `groundAt/ceilAt/blockedAt/pushOut/rayWorld/los/nearBoxes` do `game.js` pela `World` de `shared/` (~150 linhas a menos). `World` ganha `add/remove` para portas, brechas, barreiras e `AREA`. | M (1–2 dias) | médio: mapas com caixas dinâmicas (Véspera brecha, portas do prédio, X1) |
| 4 ✔ | **Armas em um só lugar**: números de `WEAP/ROSTER/PEN/MATRES/MELEE/THROW` em `shared/data/weapons.js`; nomes e textos continuam no jogo. | M (1 dia) | baixo, muitos lugares leem `WEAP` (manter o nome) |
| 5 ✔ | **Dano e tiro puros**: `hitDamage` de `shared/`; `shoot()` dividido em `traceShot` (puro, com `castPen` portado) + efeitos. | M (1–2 dias) | médio: penetração, escudo (`shieldBlocks`), objetos de item (`objShot`) |
| 6 | **Movimento com passo fixo e igual ao do servidor**: completar `shared/sim/player.js` com escalar borda, deslize, dash, gelo, água, jato, agachar em duto, `areaClamp`; efeitos viram eventos. No modo servidor o jogador local anda com acumulador de 1/30 s. | G (2–4 dias) | **alto**: sensação de controle; precisa de testes lado a lado (gravar entradas e comparar posições) |
| 7 | **Caixas de acerto**: decidir tabela por postura (servidor) e usar a mesma no cliente em partidas do servidor. | P | médio (design) |
| 8 | **Cliente de rede do servidor** `js/net_servidor.js`: conectar, `hello/join`, mandar entradas a 30/s, previsão + reconciliação, interpolação 100 ms, `viewTick`, eventos (abate, acerto, som), tela "procurar partida". Só TDM/DM primeiro. | G (3–5 dias) | médio |
| 9 | Granadas/projéteis no servidor; depois modos (bomba, ctf, dom, rei, infecção, X1); depois itens; depois bots no servidor. | G cada | médio |

Riscos gerais: (a) o `game.js` muda todo dia — por isso a colisão é exportada automaticamente em vez de copiada à mão;
(b) diferença de física entre cliente e servidor dá "puxões" (rubber-banding) — mitigado por código único em `shared/`;
(c) o esqueleto animado dá caixas de acerto melhores que as tabelas — perda de precisão visual aceita em troca de justiça;
(d) `import()` de módulo dentro do script clássico precisa do mesmo `?v=` do cache-bust (usar um mapa de importação ou passar a
versão para `import()`).

## 9. Teste de carga (medido)

Ambiente: VM de nuvem com **4 vCPU Intel Xeon 2,3 GHz** e 15 GB de RAM, Node 22, servidor e robôs **na mesma máquina**
(os robôs também gastam CPU e deixam o resultado pessimista). Mapas misturados (praia, prédio, navio, neve, shopping, fazenda,
Kepler, Véspera), modo TDM, 30 salas, 45 s medidos depois de 5 s de aquecimento, 30 entradas/s e 30 fotos/s por robô, robôs andando
para o meio, mirando e atirando em quem o servidor deixa ver.

```
cd server && npm i && PORT=8191 MAX_PER_IP=1000 node src/index.js &
node tools/loadtest.js --url ws://localhost:8191/ws --rooms 30 --per 4 --secs 45 --map praia,predio,navio,neve,shopping,fazenda,kepler,vespera
```

| cenário | jogadores | CPU do servidor (1 núcleo = 100%) | memória (RSS) | passo médio / máx | fotos/s por jogador | download por jogador | total que o servidor envia | bytes por foto | ping local p50/p99 |
|---|---|---|---|---|---|---|---|---|---|
| 30 salas × 4 | 120 | 16% (máx 21%) | 129 MB | 5,2 ms / 14 ms | 30,1 | 14,6 kbit/s | 1,75 Mbit/s | 61 | 5 / 35 ms |
| 30 salas × 6 | 180 | 24% (máx 27%) | 147 MB | 7,3 ms / 12 ms | 30,1 | 19,6 kbit/s | 3,5 Mbit/s | 81 | 6 / 26 ms |
| 30 salas × 10 | 300 | 44% (máx 48%) | 183 MB | 27 ms / 58 ms | 30,1 | 28,4 kbit/s | 8,5 Mbit/s | 118 | 16 / 43 ms |

Subida (cliente → servidor): 20 bytes × 30/s ≈ 5 kbit/s por jogador (+ cabeçalhos).
Sem erros de leitura, sem desconexões; houve abates/acertos em todos os cenários (a simulação de tiro estava ativa).

Leitura: o alvo de **~100 jogadores em ~30 partidas** (≈ 3–4 por sala) usa **~1/6 de um núcleo** e ~2 Mbit/s de envio.
Com 10 por sala (300 jogadores) um só processo já fica perto do limite do passo de 33 ms nesta VM (passo médio 27 ms, aqui
disputando CPU com os robôs) — acima de ~200 jogadores, usar 2 processos (seção 5). Um Ryzen 5 de desktop é mais rápido por
núcleo que esta VM.

Sobre a rede real: pelo túnel somam-se cabeçalhos WebSocket/TLS (~30–40 bytes por mensagem): estimar **~25–45 kbit/s por jogador
descendo**, ou seja, 100 jogadores ≈ 3–5 Mbit/s de **upload** da casa (uma fibra doméstica comum tem centenas de Mbit/s de envio: sobra muito). Tráfego mensal com
100 jogadores simultâneos por 8 h/dia: ~150–450 GB/mês.

## 10. Onde hospedar e quanto custa (preços aproximados — conferir antes de contratar)

Dimensionamento: para 100 jogadores/30 salas, **2 vCPU e 2–4 GB de RAM** sobram; o que importa é CPU rápida por núcleo e ficar
em São Paulo (ping baixo para o Brasil todo).

| opção | máquina sugerida | custo aproximado/mês | observações |
|---|---|---|---|
| **PC de casa (fase 0)** | Ryzen 5, muita RAM; limite de 2 CPUs/1 GB no compose | energia (~R$ 30–80 com o PC ligado 24 h, conforme consumo e tarifa) | grátis para começar; depende de luz, internet e do PC ligado; o ping é o da casa até cada jogador (via Cloudflare); longe de São Paulo soma alguns ms |
| **Oracle Cloud (São Paulo/Vinhedo)** | Ampere A1 (ARM) "Always Free": até 4 OCPU e 24 GB | US$ 0 (grátis) | ótimo para testar; vaga nem sempre disponível; conta gratuita pode ser recolhida se ficar ociosa; a imagem Node roda em ARM |
| **Vultr São Paulo** | 2 vCPU / 4 GB (Cloud Compute ou High Frequency) | ~US$ 20–24 | simples, tráfego incluso (~3–4 TB), cobrança em dólar |
| **AWS Lightsail São Paulo** | 2 vCPU / 4 GB | ~US$ 24–44 (São Paulo costuma ser mais caro que EUA) | tráfego incluso no plano; mais simples que EC2 |
| **AWS EC2 sa-east-1** | c7g.large / c6i.large (2 vCPU / 4 GB) | ~US$ 60–90 + tráfego de saída (~US$ 0,15/GB: 300 GB ≈ US$ 45) | mais caro; vale só se já usar AWS |
| **Magalu Cloud (São Paulo)** | VM 2 vCPU / 4 GB | ~R$ 100–200 | em reais, nota fiscal no Brasil; conferir a tabela atual e o preço de tráfego |

Sugestão: fase 0 no PC; quando tiver jogadores de verdade todo dia, **Oracle grátis** (se conseguir vaga) ou **Vultr/Lightsail
São Paulo** (~US$ 20–25). O mesmo `docker compose` serve em qualquer uma (o túnel pode continuar, ou abre-se a porta 443 direto).
