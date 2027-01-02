# Servidor dedicado — etapa 2: o jogo 3D joga de verdade no servidor

## Em poucas palavras

- **O X1 ranqueado agora é jogado no jogo 3D de verdade**, no mapa real do X1 (**Nácar 1, 2 e 3**), em **primeira pessoa fixa**,
  conectado ao servidor (pasta `server/`). Antes era uma "arena" 2D de teste.
- O celular/PC **só manda comandos** (andar, mirar, pular, agachar, atirar, trocar de arma), 30 por segundo, cada um com número e
  com o "momento que eu estava vendo". **Quem decide** movimento final, tiro, dano, abate, placar e vencedor é **o servidor**.
  O jogo nunca manda resultado.
- **Sem "teleporte":** o jogo adivinha o próprio movimento na hora (usando **o mesmo código** do servidor) e, quando a resposta do
  servidor chega, confere e corrige. Nas medições a correção foi **zero** (fora o momento em que o servidor põe cada um no seu canto
  no começo da partida).
- **Tiro justo com atraso:** o servidor "volta no tempo" para ver onde o outro estava na sua tela. Com ping de 80 ms, **96%** dos
  tiros que pegaram na tela (em alvo vivo) contaram no servidor; com 150 ms, **92%**; sem atraso, **100%**.
- **Caiu a internet?** Tem **90 segundos** para voltar. O jogo tenta sozinho e volta no **mesmo lugar, com a mesma vida**
  (medido: voltou em ~1 s).
- No fim, a tela de fim do jogo normal (com a finalização) e depois a **tela da ranqueada com o PR mudando**
  (vitória +20 PR "Subiu para Platina II!", derrota −19 PR).
- **Extra:** "Procurar partida (servidor)" casual de **Mata-mata em equipe** e **Todos contra todos** (sem ranque), na tela
  *Jogar online*. Aparece só quando há servidor configurado (por enquanto só no teste).
- **Nada mudou para quem joga hoje:** solo, online entre celulares (PeerJS), tutorial, menu, loja e teclas continuam iguais.
  Sem servidor no ar, a ranqueada continua mostrando "em breve".

## Como funciona (simples)

1. Você aperta **Procurar** na Ranqueada → o servidor acha o adversário → **Aceitar** → o jogo carrega o mapa 3D.
2. A cada 1/30 s o jogo manda um comando pequeno (20 bytes). O servidor roda 30 passos por segundo e manda **20 fotos por
   segundo** de volta (só com quem você pode ver — quem está atrás da parede não é enviado).
3. **O seu boneco** anda na hora (previsão). Quando a foto chega, o jogo volta para a posição do servidor e refaz os comandos que
   ainda não foram confirmados. Se sobrar diferença, ela some em ~0,1 s (não pula).
4. **O outro jogador** aparece 100 ms "no passado", deslizando entre duas fotos (interpolação) — por isso ele não treme.
5. **Tiro:** o jogo desenha o tiro na hora (som, rastro, recuo), mas o número de dano, o sangue e o "acertou" vêm do servidor.
   O servidor confere o tiro onde o alvo estava no que você via, voltando no máximo **350 ms** (100 ms da interpolação + até
   ~200 ms de ping + folga). Quem tem ping muito alto leva a desvantagem, não quem leva o tiro.
6. **Trapaça não adianta:** mandar comandos mais rápido não faz andar mais rápido (o servidor libera ~1 comando por passo);
   cadência, pente e recarga são do servidor; o resultado da ranqueada sai só da simulação do servidor.

## O que mudou

### Código que é o mesmo no jogo e no servidor
- `shared/sim/player.js` virou "de dois lados" (como o `tiro.js`): o servidor e o navegador usam o **mesmo** passo de movimento.
  Cópia para o site: `js/shared_player.js` (`sh tools/copiar_shared.sh`; o teste `copias_shared` confere). Ganhou: agachar sozinho
  embaixo de teto baixo e o pulo um pouco mais baixo dos modos com o tiro do Plante a Bomba (igual ao jogo).
- `shared/protocol.js`: mensagem nova `rk_voltar` (voltar para a partida com o bilhete) e o campo `ch` no `hello` (personagem, só
  para desenhar). Versão do protocolo continua 1.

### Servidor (`server/`)
- Cada comando do jogador = **um passo de movimento** (antes o servidor repetia o último comando quando não chegava nada, e isso
  fazia o servidor e o jogo discordarem). Fila pequena (1-2 comandos), "crédito" contra acelerar.
- A foto diz qual foi o **último comando já aplicado** (antes dizia o último recebido) — é isso que deixa a correção exata.
- **Espalhamento do tiro do Plante a Bomba** no X1 / Todos contra todos (o mesmo `bombStyle()` do jogo, com a rajada
  abrindo a cada tiro), pulo igual ao do jogo.
- **Troca de arma** pelo comando: qualquer arma de bala (no X1 as armas são grátis); cada arma guarda o seu pente. Foguete,
  lança-granadas, arco, lança-chamas e faca ainda não existem no servidor (o jogo troca por fuzil / bloqueia a faca).
- **Nascer no X1:** o mesmo critério do jogo (longe do inimigo e fora da vista dele).
- **20 fotos por segundo** (antes 30) — menos internet, mesma suavidade.
- **Voltar em 90 s:** cada jogador recebe um bilhete secreto no começo; com ele, uma conexão nova entra no lugar da antiga
  (mesmo sendo visitante no teste). Volta no mesmo lugar e com a mesma vida (sair não cura nem teletransporta).
- Mapas da ranqueada X1 / Todos contra todos: **Nácar 1, 2 e 3** (montagem igual em todo celular e no servidor).
  **Kepler fica de fora** por causa das barreiras azuis que variam (problema conhecido); Véspera também, por precaução.
- Casual: mapas do servidor para Mata-mata em equipe e Todos contra todos = praia, prédio, navio, neve, shopping, fazenda.

### Jogo (`js/game.js`, `js/ranqueada.js`, `index.html`)
- Bloco novo "partida no SERVIDOR DEDICADO" no `game.js` (`srvStart`, `srvStep`, `srvReconcile`, `srvRemotes`...): previsão,
  correção, interpolação, HUD, abates, killfeed, vida, fim de partida.
- Na partida pelo servidor ficam desligados: dano local, faca, granadas, itens, loja no meio, deslize, escalar borda, portas.
  Todo o resto (HUD, barra de armas 1-4, mira, recuo, recarga, killfeed, finalizações, placar) é o do jogo normal.
- `js/ranqueada.js`: quando a partida é encontrada entra no 3D (a arena 2D só continua para o mapa de teste `arena`),
  reconecta sozinho se a conexão cair, e mostra o resultado (PR) no fim. Botões "Procurar partida (servidor)" na tela Jogar online
  (só aparecem com servidor configurado).

## Testes

### `cd server && npm test`
**Todos passam: 67 testes** (eram 61). Novos (`server/test/servidor_etapa2.test.js` e `protocol.test.js`):
- **previsão do jogo = servidor** no mapa real do Nácar 1, 30 s de comandos aleatórios (andar, virar, pular, agachar) chegando
  com atraso variável e em rajadas: **nenhuma correção maior que 1 cm**; no fim, mesma posição (diferença < 1 mm);
- mandar comandos 2x mais rápido **não** faz andar 2x mais rápido;
- troca de arma pelo comando (foguete recusado, cada arma com o seu pente);
- servidor de verdade: X1 ranqueado no Nácar, ~20 fotos/s, queda da conexão, **bilhete errado recusado**, volta com o bilhete
  **no mesmo lugar e com a mesma vida**, e o resultado continua vindo só do servidor;
- casual: Mata-mata em equipe e Todos contra todos por WebSocket, times equilibrados, mapas certos, ~20 fotos/s;
- os bits dos botões do `player.js` são os mesmos do protocolo.

### Ponta a ponta: 2 navegadores jogando um X1 3D no servidor local
PC 1366x768 (Ana) contra Pixel 7 deitado (Beto), servidor local (`RK_TESTE=1`), com um "proxy" que atrasa cada mensagem
(metade do ping para cada lado). Cada navegador anda sozinho pelo mapa até achar o outro e atira quando tem linha de tiro.
Partida inteira até alguém fazer 5 abates (ou 5 min), resultado e PR no fim.

| Ping | Fotos/s | Correção da previsão (mediana / máx. fora o começo) | "Teleportes" do próprio boneco | Tiros que pegaram na tela (alvo vivo) e contaram no servidor | Resultado |
|---|---|---|---|---|---|
| 0 (local) | 20 | 0 cm / 0 cm | 0 | **100%** (20 de 20) | Beto 5 × 0, +20 / −19 PR |
| 80 ms | 20 | 0 cm / 0 cm | 0 | **96%** (22 de 23) | Beto 5 × 0, +20 / −19 PR |
| 150 ms + queda e volta | 20 | 0 cm / ~1 m só na volta da queda | 0 | **92%** (23 de 25) | Beto 5 × 1, +20 / −19 PR |

- "Teleporte" = o boneco pular mais de 15 m/s num quadro. O próprio boneco: **nenhum** nas 3 rodadas.
- O outro jogador, visto do celular: 0 a 7 quadros por partida "correram" a 16–19 m/s (o normal é 7 m/s) — **não é teleporte**:
  é o PC do teste, que rodou a só **4-7 quadros por segundo** (esta máquina não tem placa de vídeo) e manda os comandos em
  rajadas; o servidor põe em dia e o boneco anda um pouquinho mais rápido por um instante. Num celular normal (30-60 quadros)
  isso não acontece.
- Os tiros que não contaram: a maioria saiu **depois do abate**, enquanto a notícia da morte ainda vinha pela internet
  (2, 4 e 7 tiros nas 3 rodadas — esses não entram na porcentagem acima). Contando tudo: 100%, 81%, 72%.
- Queda da conexão (fechei o WebSocket do celular no meio da partida): **voltou sozinho em ~1,0–1,2 s** e continuou.
- **Sem erros no console** nos dois navegadores, em todas as rodadas.
- Casual "Mata-mata em equipe (servidor)" com os 2 navegadores: entraram na mesma sala (Prédio), times opostos, placar 2 × 0
  contado pelo servidor, sem erros.

### Regressão
- `modes.js bomba vespera 12` → "end shown false ERR []"; `modes_rig.js mmb lua 12` → "end shown false ERR []"; `campo3.js` → "ERROS []".
- `node --check` em todos os arquivos de `js/`, sem marcas de conflito.

## Fotos (pasta `relatorios/servidor_etapa2/`)
- `pc_x1_3d.jpg`, `cel_x1_3d.jpg` — X1 ranqueado 3D no Nácar, primeira pessoa, HUD do jogo.
- `pc_x1_3d_tiro.jpg`, `cel_x1_3d_tiro.jpg` — trocando tiros (o número de dano veio do servidor).
- `pc_x1_3d_fim.jpg`, `cel_x1_3d_fim.jpg` — fim da partida (finalização do jogo normal).
- `pc_x1_3d_resultado.jpg`, `cel_x1_3d_resultado.jpg` — tela da ranqueada: DERROTA −19 PR / VITÓRIA +20 PR "Subiu para Platina II!".
- `pc_tdm_servidor.jpg`, `cel_tdm_servidor.jpg`, `*_tdm_servidor_tiro.jpg` — Mata-mata em equipe casual pelo servidor (Prédio).

## Como testar no seu PC (sem senha nenhuma)

Precisa do **Node 20 ou mais novo** (https://nodejs.org → versão LTS) e do **Python** (ou qualquer servidor de arquivos).
Abra dois Terminais na pasta do jogo (`C:\miniwar`):

1. **Terminal 1 — o servidor de partidas (modo de teste):**
   ```
   cd server
   npm ci
   $env:RK_TESTE="1"; $env:RK_HORARIO="sempre"; $env:PORT="8171"; $env:ALLOWED_ORIGINS=""; node src/index.js
   ```
   (no Linux/Mac: `RK_TESTE=1 RK_HORARIO=sempre PORT=8171 ALLOWED_ORIGINS= node src/index.js`)
2. **Terminal 2 — o site:** na pasta do jogo, `python -m http.server 8080`.
3. Abra **duas janelas** do navegador (uma normal e uma anônima) em `http://localhost:8080/?rktest=1`
   → Jogar → **Ranqueada** → Duelo → **Procurar partida** nas duas → **Aceitar** → vocês caem no X1 3D.
4. Para jogar do **celular na mesma rede Wi-Fi**: descubra o IP do PC (`ipconfig`, algo como 192.168.0.10) e abra no celular
   `http://192.168.0.10:8080/?rktest=1&rkws=ws://192.168.0.10:8171/ws` (o Windows pode pedir para liberar o Node no firewall:
   marque "Redes privadas").
5. Casual: na tela **Jogar online** aparecem "Mata-mata em equipe / Todos contra todos — procurar partida no servidor (teste)".

O modo `RK_TESTE=1` guarda tudo na memória (some quando desliga) e **nunca** deve ser usado no servidor de verdade.
Para ligar no site de verdade falta: o servidor no ar (guia `docs/servidor/rodar_no_pc.md`), a Edge Function `relatar-partida`
e o segredo no `.env` (passo a passo no relatório da ranqueada parte 1), e colocar o endereço do servidor no jogo
(`window.MW_RANQUE_WS`). Nenhuma senha vai no chat.

## O que ficou de fora (próximos passos)
- **Faca, granadas, foguete/lança-granadas/arco, lança-chamas e itens** no servidor (hoje desligados na partida pelo servidor).
- **Deslize, escalar borda, gelo, água, mochila a jato** no movimento do servidor (`shared/sim/player.js`).
- **Kepler e Véspera** pelo servidor: fazer a rede dos bots e o fechamento das barreiras esperarem os modelos (o problema das
  barreiras do Kepler) e conferir o teto do Kepler na previsão.
- **Plante a Bomba** no servidor (regras da bomba, rodadas, economia).
- Caixas de acerto: o servidor usa a tabela por postura; o jogo, o esqueleto animado (diferença de poucos centímetros).
- Colete/capacete na partida pelo servidor (hoje todos sem; é igual para os dois lados).
- Tela de "procurando" para o casual com cancelar, escolha de mapa e lista de salas do servidor.
- A **Bomba ranqueada** e os grupos (party) continuam como na parte 1.
