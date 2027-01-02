# Modos v2 — ranqueada com 4 filas, Batalha, Casual e mapas recortados

## Em poucas palavras

1. **Fim da partida ranqueada:** agora a ordem é **finalização (5 s) → tela de fim normal → resultado da ranqueada (PR)**.
   O resultado abre sozinho depois de 7 s na tela de fim, ou na hora se você tocar **Continuar**. Medido no teste com 2
   navegadores (Duelo 3ª pessoa): finalização de 0 a 5,4 s, tela de fim de 5,4 a 12,8 s, resultado em 12,8 s.
2. **Ranqueada com 4 filas, cada uma com o seu elo:**
   - **Plante a Bomba** — 1ª pessoa, **sempre 5x5** (tirei a redução para 4x4/3x3).
   - **Duelo 1ª pessoa** — X1 e Todos contra todos dividem o elo.
   - **Duelo 3ª pessoa** — elo separado; dentro da partida o botão do olho (ou a tecla da câmera) troca 3ª ↔ 1ª pessoa.
     Só nessa fila. No cartão do Duelo há os botões **1ª pessoa / 3ª pessoa** antes de Procurar.
   - **Batalha** (estilo Contra Squad) — 3ª pessoa, 4x4, rodadas curtas.
   - O **Mata-mata em equipe** saiu da ranqueada (agora é casual).
3. **Batalha (modo novo):** 4 contra 4 em **3ª pessoa**, rodadas de **75 s** com **12 s de compra**, sem renascer, compra de
   armas e **itens** a cada rodada (mesma loja/economia do Plante a Bomba), ganha a rodada quem eliminar o outro time (no fim do
   tempo: quem tiver mais gente viva, depois mais vida). **Vence quem fizer 4 rodadas** (no máximo 9). Joga contra bots e em
   sala online (P2P). Na fila ranqueada aparece, mas fica **"Em breve"** no servidor (ver "ficou de fora").
4. **Casual:** o antigo "Outros modos" virou **Casual**: Plante a Bomba, Duelo (X1), Todos contra todos, Batalha e
   Mata-mata em equipe, cada um com **Contra bots** e **Online**, e o botão "Outros modos contra bots" para o resto
   (zumbis, bandeira, domínio...). O botão **Casual** da tela do Plante a Bomba também abre essa tela.
   Na tela do X1 entrou o botão **Câmera do duelo: 1ª / 3ª pessoa** (vale contra bots e online) e **Ranqueada (Duelo)**.
5. **Mapas:**
   - **Plante a Bomba** só nos 4 mapas do modo: **Nácar** (nave alienígena), **Véspera** (soldados), **Kepler** e
     **Ruptura** (naves se chocando). (Na lista do modo ainda aparece "Meu mapa", do editor.)
   - **X1:** recortes de setores, **sorteados** ("Sorteio" é o padrão; dá para escolher um): Nácar 1 (bomb A), 2 (bomb B),
     3 (bomb C), 4 (corredor norte), 5 (corredor sul); Véspera 2 (3º andar), 3 (ala oeste), 4 (ala leste); Kepler 3 (bomb A),
     4 (bomb B), 5 (meio); Ruptura 1 (bomb A, andar de cima), 2 (bomb C), 3 (corredor da base). O resto do mapa fica fechado
     pelas barreiras azuis (as mesmas do X1 de antes).
   - **Todos contra todos (até 6):** 2 bombs e as ligações: Nácar A+B, Nácar B+C, Véspera 1 (andares 1 e 2), Kepler 1 e 2
     (metades), Ruptura B+C, Ruptura Sul (bomb A e o pátio).
   - **Batalha:** um bomb maior com passagens pelas laterais, um time em cada ponta: Nácar (bomb B + corredores norte e sul),
     Véspera (bomb A + alas), Kepler (bomb A + laterais), Ruptura (bomb C + passagens).
   - **Servidor:** mapas da ranqueada = só recortes do **Nácar** (montagem igual em todo celular e no servidor):
     X1 = Nácar 1–5, Todos contra todos = Nácar A+B e B+C, Batalha = Nácar · Batalha. Exportados para `shared/maps/`.
     Kepler continua fora por causa das barreiras que variam; Véspera e Ruptura ainda não foram conferidas no servidor.

## Testes

- `node --check` em todos os arquivos de `js/`, sem marcas de conflito.
- `cd server && npm test`: **80 de 80 passam** (depois de juntar com o trabalho dos outros agentes). Novos/ajustados:
  filas v2 (Bomba sempre 5x5 e Batalha sempre 4x4 mesmo esperando 10 min; Duelo 1ª e 3ª pessoa não se misturam e cada um usa
  a sua nota; relatórios de `duelo`/`equipe` antigos são recusados; Batalha precisa de 4 rodadas) e `mapas_v2.test.js`
  (os recortes do servidor existem, têm barreiras, nascimentos dentro e em cima do chão; X1 menor que Todos contra todos).
- **Banco** (Postgres local, `sh supabase/testes/rodar_filas_v2.sh`): 0011 aplicada **2 vezes** sem erro; o Duelo antigo virou
  Duelo 1ª pessoa com a mesma nota e o mesmo PR; grava Duelo 3ª e Batalha; recusa `duelo`/`equipe`; `mw_meu_ranque` mostra só
  as filas novas; o navegador continua sem gravar. Os testes antigos (`rodar.sh`, `rodar_ranqueada.sh`) continuam iguais.
- **Ranqueada com servidor local** (`RK_TESTE=1 RK_HORARIO=sempre`, `?rktest=1`, PC 1366x768 + Pixel 7, X1 até 1 abate com
  `RK_PLACAR_TESTE=1`, só de teste):
  - Duelo 1ª pessoa: vitória +20 PR / derrota −19 PR no Duelo 1ª; o Duelo 3ª não mudou. Sem erros no console.
  - Duelo 3ª pessoa: linha do tempo nos 2 navegadores = finalização 0–5 s → tela de fim 5–12,8 s → resultado. +20/−19 PR só no
    Duelo 3ª. Sem erros no console.
- **Batalha contra bots** (Nácar · Batalha, 4x4): rodadas completas, placar 0×1, 0×2, dinheiro subindo a cada rodada
  (800 → 1800 → 3300), compra de 12 s, sem erros.
- **Cada recorte** de X1, Todos contra todos e Batalha aberto contra bots: barreiras montadas, 16 pontos de nascer, bots
  andando, sem erros. Fotos de cima e em jogo (X1 em 3ª pessoa).
- **Telas** (PC e Pixel 7): menu com "Casual", tela Casual, Batalha contra bots, mapas do X1, painel do X1 com 1ª/3ª,
  ranqueada com as filas (1ª e 3ª) e "Como funciona": **sem erros no console**.
- **Regressão:** `modes.js bomba vespera 12` → "end shown false ERR []"; `modes_rig.js mmb lua 12` → "end shown false ERR []";
  `campo3.js` → "ERROS []".

## Fotos (pasta `relatorios/modos_v2/`)

- Telas: `pc_menu_casual`, `pc_casual`, `pc_casual_batalha_bots`, `pc_casual_x1_mapas`, `pc_x1_painel`, `pc_x1_painel_3p`,
  `pc_ranqueada_filas_1p`, `pc_ranqueada_filas_3p`, `pc_ranqueada_regras` (e as mesmas com `cel_`).
- Fim da ranqueada: `cel_x1_3p_finalizacao` (finalização), `cel_x1_3p_tela_fim` (tela de fim com **Continuar**),
  `*_x1_resultado_1` / `*_x1_resultado_3` (resultado do Duelo 1ª e 3ª pessoa), `*_x1_jogo_1` (X1 ranqueado 1ª pessoa).
- Mapas: `mapa_<recorte>.jpg` (de cima: verde = onde dá para andar, azul = barreira, quadrado branco = nascer; na Batalha,
  vermelho/azul = nascer de cada time) e `mapa_<recorte>_jogo.jpg` (em jogo).
- Batalha: `bat_compra.jpg`, `bat_jogo.jpg`.

## O que o dono precisa fazer

1. **Colar a 0011 no Supabase** (SQL Editor → New query → colar `supabase/migrations/0011_filas_v2.sql` → Run). Pode rodar de
   novo sem estragar nada. Precisa da 0009 antes. (Se a 0010 da loja ainda não foi colada, cole a 0010 antes.)
2. Nada mais. A Edge Function `relatar-partida` usa `supabase/functions/_shared/ranque.js`, que já foi atualizado: quando
   publicar a função de novo, ela já conhece as filas novas.

## O que ficou de fora

- **Batalha e Plante a Bomba pelo servidor:** as regras de rodada/compra/economia ainda não existem no servidor, então essas
  filas aparecem como "Em breve" na ranqueada. A Batalha funciona contra bots e em sala online (P2P).
- **Duelo 3ª pessoa no servidor:** funciona, mas o servidor confere o tiro a partir do olho do boneco; em 3ª pessoa a câmera
  fica atrás, então num canto muito fechado pode haver uma diferença pequena entre o que você vê e o que conta.
- **Kepler, Véspera e Ruptura no servidor:** os recortes existem no jogo (contra bots e P2P), mas no servidor só o Nácar.
- Os recortes da Véspera/Kepler/Ruptura foram desenhados por retângulos; podem precisar de ajuste fino depois que você jogar
  (ex.: se algum setor ficar grande demais). É só mudar os números em `SUBMAPS` no começo do `js/game.js`.
- Tamanho dos times na Batalha é fixo em 4x4 (no casual o jogo completa com bots).
