# Ranqueada — o que foi feito (parte 1)

Regras seguidas: `docs/ranqueada/pesquisa_e_projeto.md`, seção 6 (resumo em `docs/ranqueada/resumo.md`).

## Em poucas palavras

- **O "cérebro" da ranqueada está pronto e testado** (`shared/ranque.js`): nota escondida (Glicko-2) por fila, pontos visíveis (PR),
  elos Bronze → Lenda (I, II, III) + Ápice, posicionamento, proteção (imunidade, escudos, queda para 70), temporada, decaimento,
  abandono, recusa, honra, grupos, janela de procura, divisão de times e anti-abuso.
- **Banco de dados pronto para colar** (`supabase/migrations/0009_ranqueada_filas.sql`): o jogador só LÊ o que é dele; ninguém grava
  pelo navegador. Quem grava é a função `relatar-partida` do Supabase, chamada só pelo servidor de partidas.
- **Servidor** (`server/`): fila de ranqueada (várias filas ao mesmo tempo, aceitar em 15 s, punição por recusar, grupos, mesmo
  aparelho nunca em lados opostos, horário de ranqueada, aviso de casual depois de 180 s) e o relatório do resultado no fim da
  partida. **O resultado vem só da simulação do servidor**: o celular não tem como mandar "ganhei".
- **Tela da Ranqueada no jogo**: 3 cartões (Bomba, Equipe, Duelo) com ícone do elo, PR, barra, escudos e posicionamento;
  escolher várias filas; X1/Todos contra todos no Duelo; aba Temporada com prêmios; aba "Como funciona"; tela de procurando,
  tela "Partida encontrada — Aceitar" (15 s), fim de partida com a barra de PR andando e "Subiu para ...!"; 3 emblemas no Perfil.
  Continua bloqueada até o nível 10, como antes.
- **Sem servidor online ainda:** o botão Procurar mostra "Servidor da ranqueada em breve!".
- **Modo de teste local** (`?rktest=1` + servidor local): um X1 ranqueado de verdade, de ponta a ponta, com 2 navegadores, e o PR
  mudando (Ana 990 → 1010 "Subiu para Platina II!", Beto 990 → 971).

## Números das simulações (`node tools/sim_ranque.js`)

**Partidas para subir uma divisão (100 PR)** com a nota "no lugar" (pior caso, sem o empurrão da nota). Agora conta a proteção
(imunidade e escudos), por isso os números são um pouco diferentes da tabela do documento:

| Elo | 50% de vitórias | 55% | 60% | 70% |
|---|---|---|---|---|
| Bronze | ~18 | ~14 | ~11 | ~8 |
| Prata | ~22 | ~17 | ~13 | ~9 |
| Ouro | ~38 | ~24 | ~18 | ~11 |
| Platina | ~74 | ~38 | ~23 | ~13 |
| Cristal | ~97 | ~43 | ~23 | ~13 |
| Mestre | ~164 | ~74 | ~35 | ~16 |
| Lenda | não sobe | ~112 | ~46 | ~18 |

**Conta nova** (começa com nota 1400, posicionamento de 5 partidas) jogando contra gente do próprio PR:

| Força real (nota) | Lugar certo | Partidas até chegar perto (−100 PR) | PR depois de 100 partidas |
|---|---|---|---|
| 1200 | Bronze III (280) | ~8 | 357 (Prata I) |
| 1500 | Ouro II (700) | ~12 | 736 (Ouro II) |
| 1750 | Platina II (1050) | ~17 | 1055 (Platina II) |
| 2000 | Cristal III (1400) | ~29 | 1397 (Cristal II) |
| 2300 | Lenda I (1820) | ~49 | 1798 (Mestre III) |

Ou seja: um jogador bom chega no lugar certo em 10 a 50 partidas, e a nota escondida acerta a força real (erro menor que 15).

## Testes

- `cd server && npm test`: **todos passam** (antes eram 22; agora 62+), entre eles:
  - exemplo oficial do Glickman: **1464,06 / 151,52 / 0,05999** (igual);
  - todas as tabelas da seção 6 (PR alvo, ganho/perda por elo, tabela da Platina, bônus, Todos contra todos, proteção,
    posicionamento, decaimento, punições, grupos, janela, horário, as 126 divisões de times conferidas por força bruta);
  - fila com jogadores simulados e relógio de mentira (X1, janela abrindo, recusa e volta no mesmo lugar, mesmo aparelho,
    várias filas, Equipe 4x4 → 3x3 → 2x2 com grupo junto, Todos contra todos 6 → 4, horário, casual depois de 180 s);
  - servidor de verdade com 2 jogadores por WebSocket: fila → aceitar → X1 na arena → 5 a 0 decidido pelo servidor → PR muda;
    intruso não entra por código; recusar pune e o outro volta para a fila; o cliente não consegue mandar resultado;
  - a função `relatar-partida` rodando no Node com um banco de mentira: assinatura errada/velha recusada, relatório repetido não
    conta duas vezes, partida curta recusada, 5 partidas terminam o posicionamento, punição por recusa.
- **Banco** (`sh supabase/testes/rodar_ranqueada.sh`, Postgres local): 0009 aplicada **2 vezes** sem erro; uma partida gravada;
  o mesmo relatório de novo = "repetida"; o navegador lê só o próprio ranque, **não lê a nota escondida**, não grava nada
  (4 tentativas recusadas) e não chama as funções do servidor (3 recusadas). O teste antigo `rodar.sh` continua igual.
- **Navegador** (Playwright, `http://localhost:8170/?nosw`, PC 1366x768 e Pixel 7 deitado): nível 9 = bloqueado; nível 10 = abre;
  3 cartões; Procurar sem servidor = "em breve"; abas; perfil com 3 emblemas; **sem erros no console**.
- **Ponta a ponta com 2 navegadores** (`?rktest=1&rkauto=1`, servidor local com `RK_TESTE=1`): ver fotos `*_aceitar`, `*_arena`,
  `*_fim_vitoria`, `*_fim_derrota`.
- **Regressão**: `modes.js bomba vespera 12` e `campo3.js` (ver resposta do agente).

## Fotos (pasta `relatorios/ranqueada/`)

`pc_jogar`, `pc_filas`, `pc_filas_elos`, `pc_em_breve`, `pc_temporada`, `pc_regras`, `pc_perfil` (e as mesmas com `cel_`),
`pc_teste_filas`, `pc_procurando`, `pc_aceitar`, `pc_arena`, `pc_fim_vitoria`, `pc_fim_derrota`, `pc_depois` (e `cel_`).

## O que o dono precisa fazer

1. **Colar a 0009 no Supabase** (SQL Editor → New query → colar `supabase/migrations/0009_ranqueada_filas.sql` → Run). Pode rodar
   de novo sem estragar nada. Ela cria a "Temporada 0" (4 semanas a partir do dia em que colar).
2. **Só quando o servidor de partidas estiver no ar**: publicar a função `relatar-partida` e criar o segredo
   `MW_SERVIDOR_SEGREDO` (passo a passo em `supabase/LEIA-ME.md`, final). A senha você inventa e guarda no Bitwarden;
   **não mande no chat**. A mesma senha vai no `server/.env` como `RANQUE_SEGREDO` (veja `server/.env.example`).

## O que ficou de fora (próximas partes)

- **A partida ranqueada ainda não roda no jogo 3D.** O jogo do navegador ainda não conversa com o servidor dedicado (isso é a
  etapa 2 do servidor). Por isso o teste local usa uma "arena" simples (radar + botão atirar), mas quem decide tiro, dano, abate
  e vencedor já é o servidor de verdade. A trava de **primeira pessoa fixa** já está no `game.js` (`G.ranked`): quando a partida
  ranqueada entrar no jogo 3D, é só ligar essa marca (o botão/tecla de câmera avisa "Ranqueada: só primeira pessoa").
- **Bomba ranqueada**: a fila existe, mas fica "Em breve" porque as regras da bomba ainda não estão no servidor.
- **Grupos (party)**: as regras e a fila aceitam grupos, mas ainda não há tela para montar grupo nem mensagem no servidor.
- Votação de desistência da Bomba, AFK (60 s sem comando), revisão de X1 suspeito, placar "Top Ápice", elo da temporada
  anterior, "jogar casual enquanto espera" levando de volta para a ranqueada (hoje só avisa e deixa continuar esperando).
- Emblema de elo no placar da partida: aparece no placar da arena de teste e no fim de partida; no placar do jogo 3D entra junto
  com a partida ranqueada.
- Ícones dos elos: SVG próprios e simples; podem ser trocados quando a identidade visual nova ficar pronta.
