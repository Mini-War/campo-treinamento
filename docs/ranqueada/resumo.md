# Ranqueada do Mini War — resumo em 1 página

O documento completo, com as fontes e os números para o programador, está em `docs/ranqueada/pesquisa_e_projeto.md`.

## O que aprendi com os jogos grandes
- Quase todos guardam uma **nota escondida** (a força real) e mostram **pontos visíveis**. Quem é melhor do que o próprio elo
  ganha mais e perde menos, até chegar no lugar certo (Valorant, CS2, Standoff 2).
- Jogos de celular (Free Fire, Mobile Legends) **protegem quem jogou bem e perdeu**. Isso segura o jogador.
- O **Free Fire** venceu no Brasil porque **roda em celular fraco**, tem **partida curta**, **eventos todo mês**, **passe barato**,
  **influenciadores** e **visual chamativo**. A Garena faturou mais de US$ 700 milhões por trimestre em 2026.
- **Cuidado com a lei:** desde março de 2026 o **ECA Digital** proíbe "caixas de sorte" (loot box/roleta) em jogos que menores
  acessam. **No Mini War: nada de compra com sorte.** Só compra direta, passe e pacotes.

## Como vai ser a Ranqueada
- **3 filas com 3 elos separados:** **Bomba** (5x5), **Equipe** (mata-mata em time) e **Duelo** (X1 e Todos contra todos
  contam no mesmo elo).
- **Elos:** Bronze → Prata → Ouro → Platina → Cristal → Mestre → Lenda (cada um com I, II e III) → **Ápice** (o topo, com
  posição #1, #2...). Cada divisão tem 100 pontos.
- **Pontos:** mais ou menos **+20 na vitória e −20 na derrota**. Nos elos baixos ganha mais do que perde (Bronze +25/−12).
  Quem joga muito bem ganha até +5 extra (ou perde 5 a menos), de Bronze a Cristal.
- **Primeiras 5 partidas** de cada fila = posicionamento. Depois disso você recebe o elo (no máximo Platina III).
- **Proteção:** depois de subir, 3 partidas sem cair; 2 escudos na primeira divisão de cada elo; quem cai vai para 70 pontos,
  não para zero.
- **Temporada de 2 meses** (a primeira, de teste, com 1 mês). Prêmio pelo **maior elo que você alcançou**: emblema, skin da
  temporada, asas exclusivas para Lenda e Ápice. Tudo cosmético.
- **Quem sai no meio** perde o jogo, perde 15 pontos a mais e fica um tempo sem ranqueada (10 min, 30 min, 2 h, 24 h). O time que
  ficou com um a menos perde só metade.
- **Sem bots na ranqueada.** Com poucos jogadores: Duelo aberto o dia todo, Bomba e Equipe num **horário de ranqueada**
  (ex.: 19h–23h), times menores quando falta gente (4x4, 3x3) e você pode procurar em várias filas ao mesmo tempo.
- **Ranqueada em 1ª pessoa fixa** (é mais justo e combina com o servidor novo). A 3ª pessoa continua na casual, e as skins
  aparecem no lobby, na finalização e na tela de vitória.
- **Só o servidor decide o resultado.** O celular do jogador nunca diz "ganhei". Por isso a ranqueada só funciona no servidor
  novo, não nas salas P2P.

## O que fazer primeiro
1. O programador escreve o "cérebro" da ranqueada (cálculo dos pontos) com testes.
2. Banco de dados no Supabase (tabelas novas) e ícones dos elos junto com a identidade visual.
3. **Lançar primeiro o Duelo ranqueado (X1)** — precisa só de 2 jogadores.
4. Depois Equipe, depois Bomba, depois a Temporada 1 com prêmios.
5. Junto: recompensa de login de 7 dias, "primeira vitória do dia", botão de compartilhar o resultado no WhatsApp, convite de
   amigo com prêmio quando o amigo chegar ao nível 10.
