# Mini War — Pesquisa de ranqueada, mercado mobile e projeto da Ranqueada

Versão 1 — janeiro de 2027. Escrito para o dono (partes 1 a 5 e 7, em linguagem simples) e para quem vai programar
(parte 6, com fórmulas, números e tabelas prontas).

**Como ler as fontes:** cada seção tem links no fim. Muitas regras de jogos grandes mudam a cada temporada e as empresas
não publicam tudo. Quando um número veio de site de fãs/guia e não da empresa, está marcado como **(não oficial)**.
Alguns sites oficiais (Riot, Activision, Critical Ops) não abriram direto daqui; as informações deles vieram do resumo das
buscas, e isso está indicado.

---

## Sumário

1. Como funciona a ranqueada nos jogos grandes
2. Por que o Free Fire vende tanto (e o que serve para o Mini War)
3. FPS de sucesso: o que prende e o que dá lucro
4. Ideias para chamar atenção do público mobile
5. 1ª pessoa x 3ª pessoa
6. **Projeto da Ranqueada do Mini War** (a parte para programar)
7. Lista do que fazer agora e depois

---

## 1. Como funciona a ranqueada nos jogos grandes

### 1.1 Resumo em uma tabela

| Jogo | Elos (do menor ao maior) | Como sobe | Proteção | Temporada / reinício | Observação |
|---|---|---|---|---|---|
| **Free Fire — BR Ranqueado** | Bronze, Prata, Ouro, Platina, Diamante, Heroico, (Elite Heroico/Mestre), Grão-Mestre | Pontos (RP) por colocação, abates e tempo vivo | Cartão de proteção e pontos de proteção por bom desempenho | ~2 meses, pontos voltam bem para baixo | Grão-Mestre = só os 300 melhores da região (não oficial) |
| **Free Fire — Contra Squad (CS) Ranqueado** | mesma escada | **Estrelas**: ganha estrela ao vencer, perde ao perder | Pontos de proteção dados a quem joga bem (abates, dano, MVP, sequência de vitórias); cartão de proteção de estrela | por temporada | Melhor de 7 rodadas (vence quem fizer 4). A Garena diz oficialmente que dá mais pontos de proteção para quem jogou bem |
| **PUBG Mobile** | Bronze, Prata, Ouro, Platina, Diamante, Coroa, Ás (Ás Mestre, Ás Dominador), Conquistador | RP por colocação, abates, tempo vivo; ganha menos quanto mais alto | — | Reinício "suave": quem estava no topo volta para Platina (não oficial) | Conquistador = top 500 do servidor; divisões de 100 RP; desde 2026 partida de promoção nos Ás (não oficial) |
| **COD Mobile** | Novato, Veterano, Elite, Profissional, Mestre, Grão-Mestre, Lendário | Pontos por vitória e desempenho | — | por temporada, reinício parcial | Lendário a partir de ~8.001 pontos e "Top 5000" (não oficial; números mudaram várias vezes) |
| **Standoff 2** (o mais parecido com o Mini War) | Bronze I–IV, Prata I–IV, Ouro I–IV, Fênix, Ranger, Campeão, Mestre, Elite, A Lenda (oficial) | MMR visível: ganha na vitória, perde na derrota, pesa desempenho | — | — | Conta nova só recebe elo (Bronze 1) depois de 10 partidas (não oficial); Lenda acima de ~2120 MMR (não oficial) |
| **Valorant** | Ferro, Bronze, Prata, Ouro, Platina, Diamante, Ascendente, Imortal, Radiante (3 divisões cada até Imortal) | **RR** (pontos visíveis, 100 por divisão) + **MMR escondido** | 2 "escudos" na 1ª divisão de cada elo (desde jan/2025); perder com 0 RR consome escudo | 5 partidas de posicionamento no início de cada episódio | Grupos de 2–3 só com diferença pequena de elo; grupo de 4 proibido; grupo de 5 livre (ganha/perde menos RR) |
| **CS2 Premier** | Número "CS Rating" com cores (cinza → dourado) | Vitória sobe, derrota desce, mais contra mais fortes | — | Precisa **vencer 10 partidas** para aparecer a nota; reinício suave a cada temporada (não oficial) | Nota some se ficar ~1 mês sem jogar (não oficial; a Valve não publica) |
| **Mobile Legends** | Guerreiro → Elite → Mestre → Grão-Mestre → Épico → Lenda → Mítico (+ Honra/Glória/Imortal) | **Estrelas** | Pontos de proteção de estrela (encheu 100%, a próxima derrota não tira estrela); pontos de subida de estrela (encheu 100%, a próxima vitória dá estrela extra); cartões de proteção | por temporada | No Mítico vira pontos e a "estrela extra" some |
| **Clash Royale** | Troféus (casual, sem perder) + modo **Ranqueado** com 7 ligas (2025) | Vitória sobe degraus | Degraus de "piso" | Ranqueado reinicia a cada temporada; a Estrada de Troféus não reinicia | Separar "progresso que nunca cai" de "competitivo que reinicia" |
| **Brawl Stars** | Bronze, Prata, Ouro, Diamante, Mítico, Lendário, Mestres (3 divisões cada) e Pro | Pontos por vitória, perde na derrota | Piso de proteção foi tirado do Mítico+ em 2025 | Reinício cai 6 divisões para Diamante I+ | Cada temporada tem seus mapas e modos; "Passe Pro" de ranqueada paralelo |

### 1.2 O que quase todos fazem (padrões)

1. **Nota escondida (MMR) + pontos visíveis.** O jogo guarda a força real do jogador (MMR, escondido) e mostra outra coisa
   (pontos/estrelas). Se o MMR diz que você é melhor do que o seu elo, você ganha mais e perde menos até "alcançar" o lugar certo.
   A Riot chama isso de convergência. Isso deixa a subida rápida para quem é bom e sem "montanha-russa" para o resto.
2. **Partidas de posicionamento.** As primeiras 5 a 10 partidas não mostram elo. Depois o jogo coloca você num elo, com um teto
   (Valorant limita o posicionamento; Standoff 2 dá Bronze 1 depois de 10 partidas).
3. **Proteção contra cair.** Escudos/estrelas de proteção logo depois de subir, e queda que deixa você no meio da divisão de baixo,
   não no fundo. Jogos mobile dão proteção **por desempenho** (jogou bem e perdeu = perde menos). Isso reduz a raiva e o abandono.
4. **Temporadas de 1 a 3 meses** com reinício suave (não volta tudo a zero) e **recompensa pelo elo**.
5. **Topo limitado por posição** (Top 300, Top 500, Top 5000): cria o "sonho" de estar entre os melhores.
6. **Regras de grupo** para impedir que alguém forte carregue um fraco (Valorant limita a diferença de elo em duplas/trios).
7. **Penalidade para quem abandona**: derrota + tempo sem poder jogar, crescendo a cada repetição (a FACEIT começa com 30 min e
   aumenta conforme as quedas nos últimos 30 dias).
8. **Decaimento só no topo**: quem está no topo e para de jogar perde pontos ou some do placar; nos elos baixos quase não há.

### 1.3 Sistemas de nota (MMR) usados

- **Elo:** simples, um número. Bom para 1x1, fraco para contas novas (demora a achar o lugar certo).
- **Glicko-2:** número + "incerteza" (RD) + "volatilidade". Conta nova tem incerteza alta e anda rápido; conta antiga anda devagar.
  Padrão: nota 1500, RD 350, volatilidade 0,06; constante τ entre 0,3 e 1,2. É aberto e bem documentado.
- **TrueSkill (Microsoft) / OpenSkill (Weng-Lin):** pensados para times e "todos contra todos". TrueSkill é da Microsoft (patente/licença);
  OpenSkill é livre, tem biblioteca em JavaScript (`openskill` no npm) e dá resultados parecidos com TrueSkill.

**Fontes da seção 1:**
[Garena — Ranked Game (suporte)](https://ffsupport.garena.com/hc/en-us/articles/4412928333594-Ranked-Game) ·
[Garena — artigo oficial de atualização de ranqueada](https://ff.garena.com/en/article/950/) ·
[Garena — problemas de elo Grão-Mestre](https://ffsupport.garena.com/hc/en-us/articles/10170304640922-Rank-Issues) ·
[TheClick — elos BR e CS](https://www.theclick.gg/free-fire-max-rank-system/) ·
[TheClick — cartão de proteção CS](https://www.theclick.gg/free-fire-cs-star-protection-card/) ·
[Insider Gaming — elos Free Fire](https://insider-gaming.com/all-free-fire-ranks-how-to-hit-grandmaster/) ·
[GamingNation — lista de elos FF](https://gamingnation.in/free-fire-rank-list/) ·
[esports.net — PUBG Mobile](https://www.esports.net/wiki/guides/pubg-mobile-ranks/) ·
[igitems — PUBG Mobile RP e reinício](https://igitems.com/post/pubg-mobile-ranks-every-tier-rp-points-and-season-resets) ·
[PocketGamer — COD Mobile](https://www.pocketgamer.com/call-of-duty-mobile/ranks) ·
[esports.gg — COD Mobile](https://esports.gg/news/mobile/cod-mobile-ranked-system-explained/) ·
[Standoff 2 — ajuda oficial: elos](https://help.standoff2.com/en/articles/5324079-what-ranks-are-available-in-competitive-mode-and-clan-battle) ·
[Metaratings — MMR Standoff 2 (russo)](https://cybersport.metaratings.ru/wiki/zvaniya-i-rangi-standoff-2/) ·
[BlueStacks — Standoff 2](https://www.bluestacks.com/blog/game-guides/standoff-2/so2-rank-guide-en.html) ·
[Riot — como o RR é calculado](https://support.riotgames.com/en-us/valorant/gameplay/how-rank-rating-rr-is-calculated) ·
[Riot — RR de Ferro a Ascendente](https://support.riotgames.com/en-us/valorant/gameplay/rank-rating-rr-for-iron-through-ascendant-ranks) ·
[Riot — FAQ do competitivo (grupos)](https://support.riotgames.com/en-us/valorant/gameplay/valorant-competitive-mode-faq) ·
[Riot — Ask VALORANT: RR](https://playvalorant.com/en-us/news/dev/ask-valorant-rank-rating-edition/) ·
[PCGamesN — escudos de elo (patch 10.1)](https://www.pcgamesn.com/valorant/patch-10-1-ranked-shields) ·
[Dexerto — CS2 Premier](https://dexerto.com/counter-strike-2/cs2-ratings-explained-premier-ranks-cs-rating-in-counter-strike-2-2279328) ·
[ProSettings — CS2 Premier](https://prosettings.net/blog/cs2-premier-mode-explained) ·
[Metabot — posicionamento e temporadas CS2](https://metabot.gg/en/cs2/guides/cs2-premier-rating-explained) ·
[FACEIT — punição por abandono](https://support.faceit.com/hc/en-us/articles/20413035342108-AFK-Leaver-noShow-Bans-Elo-FAQ) ·
[Codashop — proteção de estrela MLBB](https://news.codashop.com/my/?p=24799) ·
[esports.gg — elos MLBB](https://esports.gg/guides/mobile/mobile-legends-ranks-all-medals-and-tiers-in-mlbb) ·
[Supercell — Clash Royale Ranked (suporte)](https://support.clashroyale.com/hc/en-us/articles/49484907381019-Ranked) ·
[Supercell — atualização de junho 2025](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/) ·
[Supercell — Brawl Stars "Ranked is back"](https://supercell.com/en/games/brawlstars/blog/news/ranked-is-dead-and-ranked-is-back/) ·
[MobileMatters — mudanças Brawl Stars 2025](https://mobilematters.gg/news/brawl-stars/brawl-stars-ranked-rework-2025-explained) ·
[Wikipedia — Glicko](https://en.wikipedia.org/wiki/Glicko_rating_system) ·
[R PlayerRatings — glicko2 (τ)](https://www.rdocumentation.org/packages/PlayerRatings/versions/1.1-0/topics/glicko2) ·
[skillratings (Rust) — padrões Glicko-2](https://docs.rs/crate/skillratings/0.29.0/source/src/glicko2.rs) ·
[openskill (npm)](https://npmjs.com/package/openskill) ·
[Artigo OpenSkill (arXiv)](https://arxiv.org/abs/2401.05451)

---

## 2. Por que o Free Fire vende tanto e por que as pessoas gostam

### 2.1 Números

- A Garena (dona do Free Fire, quase toda a receita dela vem dele) faturou **US$ 696,6 milhões no 1º tri de 2026 (+40,6%)** e
  **US$ 746,6 milhões no 2º tri de 2026 (+33,5%)**. A Sea (empresa-mãe) não separa por jogo.
- Um parceiro da Garena noticiou **~US$ 2,4 bilhões em 2025** (manchete; não conferido na fonte primária).
- O Free Fire chegou a 80 milhões de jogadores por dia (GamesBeat) e tem em torno de 100 milhões de downloads no Brasil
  (Hardware.com.br, não oficial). A Garena trata o Brasil como prioridade global.

### 2.2 Por que as pessoas gostam (o que os artigos e criadores dizem)

1. **Roda em celular fraco.** Foi decisão de propósito. No Brasil muita gente tem celular barato, e o Free Fire roda nele.
   O streamer Bruno PlayHard disse ao Meio & Mensagem que o jogo "não trouxe nada revolucionário", e que o diferencial foi a
   **acessibilidade**.
2. **Partida curta** (~10 min no BR, menos no Contra Squad): cabe no intervalo, no ônibus.
3. **Personagens com habilidade** e colaborações (Ben 10, Devil May Cry, marcas), que viram assunto.
4. **Visual chamativo**: skins exageradas, emotes, efeitos de abate — a pessoa quer ser vista.
5. **Influenciadores e e-sports brasileiros** (Nobru campeão mundial em 2019, LOUD, Fluxo, campanhas com vários criadores ao mesmo tempo).
6. **Eventos o tempo todo**: todo mês tem coisa nova, recompensa por login, missões.
7. **Social**: jogar com os amigos, guilda, esquadrão de 4.

### 2.3 Como ganha dinheiro

- **Diamantes** (moeda paga) comprados no jogo ou em lojas parceiras, com **bônus de primeira recarga** (dobro na primeira compra,
  não oficial/antigo) e eventos "recarregue X, ganhe Y".
- **Passe Booyah** (antigo Passe de Elite), **mensal**, versão premium ~499 diamantes (não oficial). Dá muita coisa por pouco.
- **Assinatura** (semanal/mensal): diamantes todo dia que você entra.
- **Roletas/"Incubadora"/"Royale"** (gacha): o jogador gasta diamantes para sortear itens. É uma das maiores fontes de receita, mas é
  exatamente o que a lei nova do Brasil proíbe para menores (ver 2.5).
- **Pacotes com desconto por tempo limitado** e loja que muda todo dia.

### 2.4 O que o Mini War pode copiar (do jeito certo)

| Ideia do Free Fire | Como fazer no Mini War |
|---|---|
| Roda em celular fraco | Manter "modo leve" (sombra desligada, resolução menor, 30 fps). Medir FPS num Android de 2–3 GB de RAM. |
| Partida curta | Ranqueada Bomba mais curta que a casual (ver 6.2). X1 de 5 min já é ótimo. |
| Passe mensal barato | Passe de temporada com trilha grátis + premium (sugestão R$ 9,90 a R$ 14,90 — estimativa). |
| Bônus de primeira compra | "Primeira recarga: dobro de diamantes" uma vez por conta. |
| Assinatura | "Pacote mensal": X diamantes na hora + Y por dia de login por 30 dias. |
| Loja que gira | Já existe (pacote semanal + 4 ofertas diárias estilo Valorant). |
| Roleta | **Não vender sorte.** Usar compra direta (você vê o que leva). Se quiser "surpresa", só com ouro ganho jogando e com chances mostradas — e mesmo assim verificar com advogado por causa do ECA Digital. |
| Influenciadores | Código de criador (ver 4). |
| Eventos | Um evento novo a cada 2 semanas, mesmo que simples (ver 4). |

### 2.5 Leis e regras das lojas (importante)

- **Brasil — ECA Digital (Lei 15.211/2025), em vigor desde 17/03/2026**, regulamentado pelo Decreto 12.880/2026: proíbe
  **caixas de recompensa (loot box)** em jogos para crianças/adolescentes ou que eles provavelmente acessem. Jogos grátis para todas
  as idades entram nessa conta se não tiverem verificação de idade. O Ministério da Justiça pediu à ANPD para fiscalizar jogos com
  caixas sem verificação de idade. Um artigo da UFJF acha que só exige transparência, mas é a leitura minoritária.
  **Conclusão para o Mini War: não ter nenhuma compra com resultado aleatório.** Consulte um advogado antes de lançar qualquer coisa com sorte.
- **Apple (regra 3.1.1)** e **Google Play**: se tiver item aleatório comprado, precisam mostrar as chances **antes** da compra.
- Comprar direto (skin X por Y diamantes), passe e assinatura são permitidos e são o caminho ético.

**Fontes da seção 2:**
[Free Fire Mania — Garena US$ 746 mi](https://www.freefiremania.com.br/noticia/garena-faturamento-free-fire-segundo-trimestre-2026.html) ·
[Free Fire Mania — cresce 40%](https://www.freefiremania.com.br/news/free-fire-grows-40-and-brings-garena-to-its-best-results-since-2021.html) ·
[Free Fire Mania — US$ 2,4 bi em 2025](https://www.freefiremania.com.br/noticia/faturamento-free-fire-garena-2025.html) ·
[Free Fire Mania — Brasil prioridade](https://www.freefiremania.com.br/noticia/free-fire-brasil-prioridade-global-garena-2026.html) ·
[Nasdaq — dependência do Free Fire](https://www.nasdaq.com/articles/does-ses-heavy-free-fire-dependence-pose-risk-garenas-growth) ·
[GamesBeat — 80 milhões por dia](https://gamesbeat.com/free-fire-free-to-play-mobile-battle-royale-hits-80-million-daily-users/) ·
[Meio & Mensagem — o que está por trás do case](https://www.meioemensagem.com.br/midia/o-que-esta-por-tras-do-game-que-virou-case-no-brasil) ·
[Free Fire Mania — como foi criado](https://www.freefiremania.com.br/noticia/criacao-do-free-fire-veja-como-foi-desenvolvido-o-maior-sucesso-da-garena.html) ·
[Hardware.com.br — curiosidades](https://www.hardware.com.br/?p=180945) ·
[Tupi — domínio nos celulares](https://www.tupi.fm/?p=2206932) ·
[Sportskeeda — Passe Booyah](https://sportskeeda.com/free-fire/is-free-fire-booyah-pass-worth-buying) ·
[Sportskeeda — bônus de primeira recarga](https://www.sportskeeda.com/free-fire/how-get-top-up-bonus-free-fire-first-purchase-benefits-explained) ·
[Free Fire Mania — Nobru](https://www.freefiremania.com.br/free-fire/nobru.html) ·
[Itatiaia — collab Ben 10](https://www.itatiaia.com.br/games/free-fire-anuncia-colaboracao-com-ben-10-veja-os-itens-e-personagens-do-evento/) ·
[Congresso em Foco — ECA Digital em vigor](https://www.congressoemfoco.com.br/noticia/117235/eca-digital-entra-em-vigor-o-que-muda-com-a-nova-lei) ·
[TecMundo — loot boxes proibidas](https://www.tecmundo.com.br/voxel/502437-loot-boxes-serao-proibidas-no-brasil-apos-sancao-de-lula-entenda-impacto-da-lei-felca-nos-games.htm) ·
[MJSP — Nota Técnica 55](https://www.gov.br/mj/pt-br/assuntos/noticias-1/mjsp-pede-a-anpd-que-monitore-jogos-eletronicos-com-caixas-de-recompensa-que-nao-implementaram-verificacao-de-idade/NotaTcnican55.pdf) ·
[Mattos Filho — ECA Digital na prática](https://www.mattosfilho.com.br/unico/eca-digital-na-pratica/) ·
[Conjur — impactos nos jogos](https://www.conjur.com.br/2025-out-22/impactos-do-eca-digital-no-segmento-de-jogos-eletronicos//?print=1) ·
[UFJF Inovagames (leitura divergente)](https://www2.ufjf.br/inovagames/?p=2760) ·
[Fenwick — Apple exige chances](https://www.fenwick.com/insights/publications/apple-now-requires-disclosure-of-loot-box-odds) ·
[Fenwick — Google Play exige chances](https://fenwick.com/insights/publications/google-play-now-requires-disclosure-of-loot-box-odds)

---

## 3. FPS de sucesso: o que prende e o que dá lucro

### 3.1 O que prende (o "laço" de volta ao jogo)

| Camada | Tempo | Exemplos | No Mini War |
|---|---|---|---|
| Partida | 3–20 min | tiro gostoso, finalização, anúncio de abate, "MVP" | já tem |
| Dia | 1 dia | missões diárias, loja diária, recompensa de login, "primeira vitória do dia em dobro" | tem missões e loja; falta login e 1ª vitória |
| Semana | 7 dias | desafios semanais, pacote semanal, torneio de fim de semana | pacote semanal existe |
| Temporada | 1–2 meses | **passe de batalha**, **ranqueada**, mapa/modo novo | falta |
| Sempre | — | nível da conta, coleção de skins, amigos, clã, placar | nível e amigos já existem |

- **Passe de batalha** funciona mais para **segurar o jogador** do que para lucro puro: dá um motivo para voltar a temporada
  toda, e tira um pouco de dinheiro de muita gente em vez de muito de poucos (Deconstructor of Fun). Como o jogador vê o que vai
  ganhar, parece justo (esforço, não sorte). O Google relata que no Brawl Stars quem comprou o passe voltava com mais
  regularidade (dado da empresa).
- **Social** é o maior multiplicador: jogadores que chegam por convite/indicação ficam mais (GetSocial diz até +67% de retenção,
  dado de empresa do setor). Clãs aumentam a retenção, mas quem se sente excluído sai.
- **Ranqueada** dá objetivo de longo prazo e vontade de "só mais uma".

### 3.2 O que dá lucro (FPS free-to-play)

1. **Skins de arma** (Valorant, CS, Standoff 2, CODM) — a maior parte. Versões que evoluem, com efeito de abate e animação.
2. **Passe de temporada** (R$ 10–50 nos grandes).
3. **Oferta de primeira compra** (preço baixíssimo, valor altíssimo) — transforma quem nunca pagou em pagante.
4. **Pacotes iniciais** para contas novas (só 7 dias).
5. **Assinatura mensal** (diamante por dia de login).
6. **Colaborações e eventos limitados** (sensação de "agora ou nunca" — use com moderação).

### 3.3 Retenção: números de referência

GameAnalytics 2025 (11.600 jogos, todas as categorias juntas):

| | D1 (volta no dia seguinte) | D7 | D30 |
|---|---|---|---|
| Metade dos jogos (mediana) | ~22% | ~4% | ~0,7% |
| 10% melhores | ~40% | ~12% | ~4% |

Metas razoáveis para o Mini War com ~100 jogadores vindos de amigos/comunidade (estimativa minha): **D1 ≥ 35%, D7 ≥ 12%, D30 ≥ 5%**.
Medir com o Supabase: dia do cadastro × dias com partida.

**Fontes da seção 3:**
[Deconstructor of Fun — análise de passes](https://deconstructoroffun.com/blog/2022/6/4/battle-passes-analysis) ·
[GameAnalytics — passes no mobile](https://www.gameanalytics.com/blog/battle-passes-mobile-gaming) ·
[Dot Esports — por que passes funcionam](https://dotesports.com/general/guides/why-battle-passes-are-so-successful) ·
[Wikipedia — Battle pass](https://en.wikipedia.org/wiki/Battle_pass) ·
[GameDevReports — GameAnalytics 2025](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks) ·
[GameAnalytics 2025 (PDF)](https://investgame.net/wp-content/uploads/2025/02/2025-GameAnalytics-Mobile-Gaming-Benchmarks.pdf) ·
[PocketGamer.biz — convite social +67% de retenção](https://www.pocketgamer.biz/mobile-gamers-referred-through-social-recommendation-have-up-to-67-higher-retention) ·
[GameRefinery — programa de indicação](https://www.gamerefinery.com/power-up-ua-with-a-friend-referral-program/) ·
[Análise de clãs no Clash of Clans](https://ambranava.github.io/Projects/Research-projects/Appendices/Player-behaviour-engagement-and-marketing-insights-in-Clash-of-Clans/Clan-dynamics.html)

---

## 4. Ideias para chamar atenção do público mobile

Ordem = custo baixo e efeito alto primeiro.

1. **Convite de amigo com recompensa em etapas**: o amigo entra (nada), chega ao nível 5 (os dois ganham ouro), chega ao nível 10
   (os dois ganham um cosmético exclusivo "Parceiro"). Recompensa só quando o convidado joga de verdade, para não virar conta falsa.
   O perfil já tem código de amigo.
2. **Calendário de login de 7 dias** (dia 7 = item bonito). Perdeu um dia, não zera, só pausa.
3. **"Primeira vitória do dia" em dobro de ouro/XP**.
4. **Cartão de resultado para compartilhar**: no fim da partida, botão "Compartilhar" gera uma imagem (canvas) com placar, elo,
   arma/skin e o nome do jogo/site — bom para WhatsApp e Instagram. Depois: **clipe de 10 s** do melhor abate (o jogo já tem
   finalizações; gravar o canvas com `MediaRecorder`).
5. **Modos de evento que giram (fim de semana)**: "Só Sniper", "Só Faca", "Cabeçada (só tiro na cabeça conta)", "Bomba Relâmpago"
   (rodadas de 60 s, dinheiro infinito), "Zumbis à noite", "X1 Torneio". Reaproveita o que já existe.
6. **Torneio semanal de X1** (chave de 8 ou 16, domingo à noite), prêmio cosmético + destaque no menu. Com 100 jogadores isso une a comunidade.
7. **Código de criador**: o criador de conteúdo tem um código; quem digita o código ganha um brinde e o criador ganha uma parte
   (ex. 5%) do que aquela pessoa gastar em diamantes. Começar com 3–5 criadores pequenos de Free Fire/Standoff.
8. **Comunidade no Discord/WhatsApp** com aviso de "ranqueada aberta agora" — com poucos jogadores, juntar todos no mesmo horário é essencial.
9. **Loja e ícones visuais**: foto grande da skin girando, selo de raridade com cor, contador de tempo, preço "de/por" só quando verdadeiro.
10. **Elo visível em todo lugar**: no lobby, no placar, no cartão de perfil, no anúncio de abate. Elo é vitrine (o que o Free Fire faz com o Grão-Mestre).
11. **Ícone do app/PWA** e página do site com vídeo curto de gameplay.

---

## 5. 1ª pessoa x 3ª pessoa

| | 1ª pessoa (FPP) | 3ª pessoa (TPP) |
|---|---|---|
| Popularidade no mobile | menor (no PUBG Mobile a fila FPP é mais longa) | maior (Free Fire, PUBG Mobile TPP) |
| Justiça | **alta**: só vê o que a cabeça vê | baixa: dá para **espiar pela quina** sem se mostrar; mais gente acampando |
| Mira | mais precisa, premia habilidade | mais fácil para iniciante |
| Skins do personagem | aparecem pouco | aparecem o tempo todo |
| Desempenho no celular | melhor (desenha menos o próprio boneco) | um pouco pior |
| Servidor autoritativo | **combina**: o servidor manda só os inimigos que a cabeça vê | **problema**: se o servidor cortar quem a cabeça não vê, inimigos "aparecem do nada" na câmera de 3ª pessoa; se não cortar, facilita o "wallhack" |

**Recomendação para o Mini War:**
- **Ranqueada inteira em 1ª pessoa fixa** (Bomba, Equipe e Duelo). É o padrão de CS2, Valorant, Standoff 2 e do modo competitivo
  de PUBG, e resolve o problema do servidor autoritativo ("só manda o que você vê").
- **Casual, treino e eventos**: o jogador escolhe (como hoje).
- Para as skins continuarem valendo, mostrar o personagem em 3ª pessoa **no lobby, na tela de compra, na finalização, na câmera de
  morte, na tela de vitória e na "inspeção" de arma** (tecla/botão para admirar a skin em 1ª pessoa).

**Fontes:**
[Red Bull — FPP ou TPP mais competitivo](https://www.redbull.com/in-en/pubg-whats-more-competitive-fpp-or-tpp) ·
[BlueStacks — TPP x FPP no PUBG Mobile](https://www.bluestacks.com/blog/game-guides/pubg-mobile/pm-tpp-vs-fpp-en.html) ·
[Sportskeeda — TPP x FPP](https://sportskeeda.com/esports/tpp-vs-fpp-which-better-mode-pubg-mobile) ·
[Inven Global — TPP x FPP](https://www.invenglobal.com/pubg/articles/19247/tpp-vs-fpp-in-pubg-which-is-better)

---

## 6. PROJETO DA RANQUEADA DO MINI WAR

> Tudo aqui é proposta inicial. Os números foram pensados para ~100 jogadores e podem ser ajustados sem mudar o código,
> se ficarem numa tabela de configuração (`shared/ranque.js` + tabela `config_ranque`).

### 6.0 Decisões principais (resumo)

| Tema | Decisão |
|---|---|
| Filas | 3 filas, 3 elos separados: **Bomba** (5x5), **Equipe** (mata-mata em equipe), **Duelo** (X1 **e** Todos contra todos, mesmo elo) |
| Nota escondida | **Glicko-2**, uma nota por jogador **por fila**; partida = 1 período; τ = 0,5 |
| Pontos visíveis | **PR (Pontos de Ranque)**, 100 PR por divisão |
| Elos | Bronze, Prata, Ouro, Platina, Cristal, Mestre, Lenda (I, II, III cada) + **Ápice** (topo, sem divisão) = 22 degraus |
| Convergência | ganho/perda de PR puxados para o "PR alvo" do MMR (fator 0,05) |
| Posicionamento | 5 partidas na 1ª vez; 3 nas temporadas seguintes; teto Platina III |
| Proteção | 3 partidas de imunidade depois de subir de divisão + 2 escudos na divisão I de cada elo; queda deixa em 70 PR |
| Desempenho | bônus de até +5 (ou perda 5 menor) de Bronze a Cristal, nos modos de time; Duelo só vitória/derrota |
| Temporada | 8 semanas (a primeira, "Temporada 0", 4 semanas) |
| Decaimento | só Mestre+ depois de 14 dias parado: −25 PR/dia até Mestre I |
| Abandono | derrota + 15 PR extra + espera crescente (10 min → 30 min → 2 h → 24 h) + honra |
| Bots | **nunca** em ranqueada |
| Câmera | ranqueada em 1ª pessoa fixa |
| Quem calcula | **só o servidor**. O navegador nunca envia resultado |

### 6.1 Filas e formatos

| Fila | Modos | Formato ideal | Formato com pouca gente | Tamanho do grupo (party) |
|---|---|---|---|---|
| **Bomba** | Plante a Bomba ranqueado | 5x5 | 4x4 depois de 120 s, 3x3 depois de 180 s | 1, 2, 3 ou 5 (4 não) |
| **Equipe** | Mata-mata em equipe | 4x4 | 3x3 depois de 90 s, 2x2 depois de 150 s | 1, 2 ou time completo |
| **Duelo** | X1 (1x1) e Todos contra todos (até 6) | X1 = 2 jogadores; TcT = 6 | TcT começa com 4 depois de 60 s | só solo |

- Na fila Duelo o jogador marca "X1", "Todos contra todos" ou os dois; a nota e o PR são os mesmos.
- O jogador pode **entrar em várias filas ao mesmo tempo** (ex.: Duelo + Equipe). A primeira partida que fechar leva, as outras
  buscas são canceladas. Isso é o mais importante com poucos jogadores.
- **Regras das partidas ranqueadas** (sugestão, ajustar ao que o modo já usa):
  - **Bomba ranqueada:** mais curta que a casual: 12 rodadas no total, **vence quem fizer 7**, troca de lado depois da 6ª.
    Em 6 a 6: prorrogação de 2 rodadas (1 de cada lado); se ainda empatar, mais 2; depois disso, **empate**.
    (A casual continua com 13 de 24.) Motivo: partida de ~15–20 min cabe no celular.
  - **Equipe ranqueada:** 4x4, vence quem fizer 40 abates ou quem tiver mais em 8 min; empate possível.
  - **X1 ranqueado:** como já é (5 abates ou mais abates em 5 min); empatado no tempo → "próximo abate vence" por 60 s → empate.
  - **Todos contra todos ranqueado:** como já é (10 abates ou mais abates em 5 min); resultado = colocação.
- **Mapas:** lista fixa de mapas ranqueados por fila (os mais equilibrados). Sorteio sem repetir o último mapa do jogador.
- **Câmera:** 1ª pessoa fixa. **Itens/classes/habilidades:** os mesmos da casual (já são comprados com ouro dentro da partida).
  Cosméticos não dão vantagem.
- **Requisitos:** nível 10 (já existe `rankedOk()`), conta logada (não visitante), honra ≥ 50 (6.9).

### 6.2 Elos, divisões e ícones

| Índice | Elo | Divisões | PR | Ícone sugerido (estilo do jogo) | Cor |
|---|---|---|---|---|---|
| 0–2 | **Bronze** | I, II, III | 0–299 | escudo redondo de bronze com 1/2/3 marcas | #b0703c |
| 3–5 | **Prata** | I, II, III | 300–599 | escudo de prata com estrela | #c8d0d8 |
| 6–8 | **Ouro** | I, II, III | 600–899 | escudo de ouro com asinhas pequenas | #f2c230 |
| 9–11 | **Platina** | I, II, III | 900–1199 | escudo verde-água com asas abertas | #3fd1c1 |
| 12–14 | **Cristal** | I, II, III | 1200–1499 | cristal azul facetado com asas | #4aa3ff |
| 15–17 | **Mestre** | I, II, III | 1500–1799 | cristal roxo com coroa pequena e espadas cruzadas | #a25cff |
| 18–20 | **Lenda** | I, II, III | 1800–2099 | escudo vermelho com fogo e asas grandes | #ff4d4d |
| 21 | **Ápice** | sem divisão, mostra PR e posição (#1, #2...) | 2100+ | coroa com asas de luz e brilho animado | gradiente da raridade Ápice |

- **Não usar "Diamante"** como nome de elo, porque diamante já é a moeda paga do jogo (confunde).
- O nome "Ápice" repete a raridade mais alta das skins: passa a ideia de "o máximo". As cores dos elos altos podem seguir as cores
  das raridades (Rara azul, Épica roxa, Lendária vermelha/dourada, Ápice) para tudo parecer uma coisa só.
- Dentro da divisão: **I é a mais baixa, III a mais alta** (como o Valorant). Mostrar barra 0–100.
- **Ápice:** a partir de 2100 PR. No placar "Top Ápice" mostrar a posição. Quando o jogo crescer (milhares de jogadores), pode virar
  "só os 100 melhores", como Grão-Mestre/Conquistador.
- Funções: `divisao(pr) = min(21, floor(pr/100))`; `elo(idx) = floor(idx/3)`; `sub(idx) = idx%3 + 1` (Ápice: idx 21).

### 6.3 Nota escondida (MMR): Glicko-2

**Por que Glicko-2 e não Elo:** a incerteza (RD) faz conta nova (e smurf) achar o lugar certo em poucas partidas, e deixa a conta
antiga estável. É aberto, com exemplo oficial para testar. OpenSkill seria bom para times, mas Glicko-2 é mais fácil de entender e
testar; a adaptação para times e Todos contra todos está abaixo.

**Constantes**

| Nome | Valor | O que é |
|---|---|---|
| `R0` | 1500 | nota padrão |
| `RD0` | 350 | incerteza máxima |
| `RD_MIN` | 50 | incerteza mínima (a nota nunca "congela") |
| `SIG0` | 0,06 | volatilidade inicial |
| `TAU` | 0,5 | quanto a volatilidade pode mudar |
| `ESCALA` | 173,7178 | conversão para a escala interna |
| `EPS` | 0,000001 | precisão do cálculo da volatilidade |

**Conta nova numa fila:**
- se tiver nota da casual online com ≥ 20 partidas: `r = r_casual`, `RD = max(RD_casual, 200)`;
- senão: `r = 1400`, `RD = 300` (começa um pouco abaixo da média para não premiar contas novas).
- Recomendação: o servidor também guarda uma nota Glicko-2 **escondida da casual online** (uma só para todos os modos casuais),
  para usar no matchmaking casual e como semente da ranqueada.

**Fórmulas (uma partida = um período)** — para o jogador com `r, RD, σ` contra oponentes `j` com `r_j, RD_j`, resultado `s_j`
(1 vitória, 0,5 empate, 0 derrota) e peso `w_j`:

```
μ  = (r − 1500) / 173.7178          φ  = RD / 173.7178
μj = (rj − 1500) / 173.7178         φj = RDj / 173.7178
g(φ)        = 1 / sqrt(1 + 3φ² / π²)
E(μ, μj, φj) = 1 / (1 + exp(−g(φj)·(μ − μj)))
v  = 1 / Σ wj · g(φj)² · Ej · (1 − Ej)
Δ  = v · Σ wj · g(φj) · (sj − Ej)

Volatilidade nova σ' (algoritmo de Illinois):
  a = ln(σ²)
  f(x) = eˣ(Δ² − φ² − v − eˣ) / (2(φ² + v + eˣ)²) − (x − a)/τ²
  A = a
  se Δ² > φ² + v:  B = ln(Δ² − φ² − v)
  senão: k = 1; enquanto f(a − kτ) < 0: k++ ;  B = a − kτ
  fA = f(A); fB = f(B)
  enquanto |B − A| > EPS:
     C = A + (A − B)·fA / (fB − fA);  fC = f(C)
     se fC·fB ≤ 0: A = B; fA = fB   senão: fA = fA/2
     B = C; fB = fC
  σ' = exp(A/2)

φ*  = sqrt(φ² + σ'²)
φ'  = 1 / sqrt(1/φ*² + 1/v)
μ'  = μ + φ'² · Σ wj · g(φj) · (sj − Ej)

r'  = 173.7178·μ' + 1500
RD' = clamp(173.7178·φ', RD_MIN, RD0)
```

**Teste obrigatório (exemplo oficial do Glickman):** jogador 1500/200/0,06 contra 1400/30 (venceu), 1550/100 (perdeu),
1700/300 (perdeu), todos com `w = 1` → **r' = 1464,06, RD' = 151,52, σ' ≈ 0,05999**. (Conferido com um script de teste.)

**Como aplicar em cada fila**

| Fila | Oponentes na fórmula | `s` | `w` |
|---|---|---|---|
| **Duelo X1** | o adversário | 1 / 0,5 / 0 | 1 |
| **Duelo Todos contra todos** (N jogadores) | cada um dos outros N−1 | 1 se terminou acima dele, 0,5 se empatou em pontos, 0 se abaixo | `min(1, 1,5/(N−1))` (N=6 → 0,3) |
| **Bomba e Equipe** (times) | **um oponente "composto"**: `r_op = média das notas do time inimigo`, `RD_op = sqrt(média dos RD² do time inimigo)` | resultado do time | 1 |

Para times, o **E** usa a média do **próprio time** no lugar de `μ` (para todos do time subirem/descerem na mesma direção), mas a
atualização de `φ`, `σ` e `μ'` usa os valores **de cada jogador**. Ou seja: `Ej = E(μ_média_meu_time, μ_op, φ_op)`, e
`μ'_i = μ_i + φ'_i² · g(φ_op) · (s − Ej)`.

**Exemplos (resultado do script de teste):**

| Situação | Antes | Depois |
|---|---|---|
| Conta nova 1400/300 vence um 1500/80 | 1400 / RD 300 | **1594** / RD 234 |
| Conta nova 1400/300 perde para um 1500/80 | 1400 / RD 300 | **1289** / RD 234 |
| Veterano 1500/80 vence um igual | 1500 / RD 80 | 1517 / RD 79 |
| Veterano 1500/80 perde para um igual | 1500 / RD 80 | 1483 / RD 79 |
| Veterano 1500/80 vence um 1700/80 | 1500 | 1526 |
| 1º lugar num Todos contra todos de 6, todos 1500/80 | 1500 | 1525 |

**Sem jogar:** a cada dia sem partida naquela fila, `φ = sqrt(φ² + σ²)` (limite RD0). De RD 60, 30 dias parado → RD ≈ 83.

**Casos especiais da nota:**
- Abandono: quem saiu conta como derrota (s = 0) normalmente.
- Colegas de quem abandonou: se perderam, a atualização deles usa metade do efeito: `μ' = μ + 0,5·(μ' − μ)`.
- Partida anulada (servidor caiu, menos de 2 minutos de jogo por problema técnico): nada muda.

### 6.4 Pontos visíveis (PR)

**1) PR alvo (onde o MMR acha que você deveria estar):**

```
r_exibe  = r − max(0, RD − 80)           // nota "segura" (conta incerta mostra um pouco menos)
PR_alvo  = clamp(1.4 · (r_exibe − 1000), 0, 2600)
dif      = PR_alvo − PR_atual
```

Referência: r 1000 → Bronze I; r 1500 → 700 (Ouro II); r 1750 → 1050 (Platina II); r 2000 → 1400 (Cristal III);
r 2500 → 2100 (Ápice).

**2) Ganho e perda base por elo (quando dif = 0):**

| Elo | Vitória | Derrota | Onde o PR "estaciona" em relação ao alvo (explicação abaixo) |
|---|---|---|---|
| Bronze | +25 | −12 | +130 PR acima do alvo |
| Prata | +24 | −14 | +100 |
| Ouro | +22 | −17 | +50 |
| Platina | +20 | −19 | +10 |
| Cristal | +20 | −20 | 0 |
| Mestre | +19 | −21 | −20 |
| Lenda | +18 | −22 | −40 |
| Ápice | +16 | −22 | −60 |

Nos elos baixos ganha-se mais do que se perde, de propósito: o iniciante sente que está subindo (estilo mobile). Como a
convergência puxa de volta, o PR para um pouco acima do alvo em Bronze e um pouco abaixo no topo (o topo fica mais difícil).
Conta: o PR para onde `ganho = perda`, ou seja `dif = −(base_vitória − base_derrota) / (2·0,05)`.

**3) Fórmula final:**

```
C = 0.05                                  // fator de convergência
vitória:  ΔPR = clamp(round(base_v + C·dif + bônus), 8, 40)
derrota:  ΔPR = −clamp(round(base_d − C·dif − bônus), 5, 40)
empate:   ΔPR = clamp(round(C·dif), −5, +5)
```

- O elo usado para `base_v/base_d` é o **atual** do jogador antes da partida.
- **Todos contra todos (N jogadores, colocação p, 1 = melhor):** `fração = (N + 1 − 2p)/(N − 1)` (1º = +1, último = −1,
  meio = 0). Se fração > 0: `ΔPR = round(fração · ganho_vitória_calculado)`; se < 0: `ΔPR = round(fração · perda_calculada)`
  (negativo). Empate de pontos = mesma colocação média.
- **Grupo de 5 com diferença grande** (mais de 6 divisões entre o maior e o menor): ΔPR × 0,75.

**4) Tabela pronta: quanto ganha/perde conforme a diferença (Platina, sem bônus):**

| Seu MMR em relação ao seu elo | dif | Vitória | Derrota |
|---|---|---|---|
| Muito acima (você é bem melhor do que o elo) | +400 | +40 | −5 |
| Acima | +200 | +30 | −9 |
| Certo | 0 | +20 | −19 |
| Abaixo | −200 | +10 | −29 |
| Muito abaixo | −400 | +8 | −39 |

**5) Bônus por desempenho** (só **Bomba** e **Equipe**, só de **Bronze a Cristal**; Mestre+ e Duelo = só vitória/derrota).
O servidor calcula a "nota de impacto" de cada jogador:

```
Bomba:  impacto = abates + 0,5·assistências + 0,01·dano + 1·plantou + 1,5·desarmou + 0,5·abriu_a_rodada(primeiro abate)
Equipe: impacto = abates + 0,5·assistências + 0,01·dano − 0,3·mortes
razão   = impacto / média do impacto dos 2 times   (se média ≤ 0, razão = 1)
bônus   = 0 se razão < 1,2 ; 2 se ≥ 1,2 ; 4 se ≥ 1,5 ; 5 se ≥ 2,0      (máximo 5)
```

Na vitória soma ao ganho; na derrota diminui a perda (ex.: perdeu sendo o melhor da partida: −19 vira −14). Mostrar na tela de fim:
"+4 Desempenho". **O bônus mexe só no PR, nunca no MMR** (para ninguém "caçar estatística" em vez de jogar para vencer).

**6) Quantas partidas para subir uma divisão (100 PR), sem convergência (dif = 0):**

| Elo | 50% de vitórias | 55% | 60% | 70% |
|---|---|---|---|---|
| Bronze | ~15 | ~12 | ~10 | ~7 |
| Prata | ~20 | ~14 | ~11 | ~8 |
| Ouro | ~40 | ~22 | ~16 | ~10 |
| Platina | ~200 | ~41 | ~23 | ~12 |
| Cristal | não sobe | ~50 | ~25 | ~13 |
| Mestre | não sobe | ~100 | ~33 | ~14 |
| Lenda | não sobe | não sobe* | ~50 | ~17 |

\* Na prática o MMR de quem vence 55–60% sobe, `dif` fica positivo e o ganho aumenta; estes números são o "pior caso".
Um jogador bom de verdade (MMR 300 pontos acima do elo, dif ≈ +420) ganha ~+40 e perde ~−5: **sobe uma divisão a cada
~4–6 partidas** até chegar no lugar certo.

### 6.5 Partidas de posicionamento

- **Primeira vez na fila:** 5 partidas. O elo aparece como "?" e a tela mostra "Posicionamento 3/5". O MMR muda normalmente
  (com RD alto, anda rápido).
- Depois da 5ª: `PR = clamp(PR_alvo, 0, 1100)` → **teto Platina III** no posicionamento. Arredondar para baixo, para o início
  da divisão + 50 (ex.: alvo 763 → Ouro II com 50 PR).
- **Temporadas seguintes:** 3 partidas de posicionamento, depois `PR = clamp(PR_alvo, 0, 1100)`, mas nunca mais do que 2 elos
  abaixo do maior elo da temporada anterior se o MMR estiver alto (evita o veterano começar em Bronze).
- Proteção e bônus de desempenho não se aplicam durante o posicionamento.

### 6.6 Proteção de rebaixamento

1. **Imunidade de promoção:** ao subir de divisão, as **3 próximas partidas** não podem fazer você cair dessa divisão (PR para em 0).
2. **Escudos:** ao entrar na **divisão I** de um elo (Prata I, Ouro I, ...), ganha **2 escudos**. Perder com 0 PR gasta 1 escudo
   e você fica. Sem escudo, cai. Os escudos **não voltam** se você ganhar pontos de novo na mesma divisão (igual ao Valorant).
3. **Queda:** quem cai vai para **70 PR da divisão de baixo** (não para 99, nem para 0).
4. Bronze I tem piso 0. Ápice → Lenda III quando cair abaixo de 2100 (sem escudo, sem imunidade no Ápice).
5. **Nada de proteção à venda.** No máximo um "cartão de proteção" como prêmio de missão (1 por semana, não vale Mestre+).

### 6.7 Temporadas e recompensas

- **Duração:** 8 semanas. Primeira ("Temporada 0 — Pré-temporada"): 4 semanas, para testar números; pode zerar tudo no fim.
- **Reinício do MMR:** `r' = 1500 + 0,8·(r − 1500)`, `RD' = max(RD, 130)`. PR volta pelo posicionamento (3 partidas).
- **Recompensa pelo MAIOR elo alcançado na temporada** (em cada fila; não pelo final — assim ninguém tem medo de jogar no último dia):

| Maior elo | Recompensa (cosmética, sem vantagem) |
|---|---|
| Qualquer (5 vitórias) | Emblema da temporada + 500 ouro |
| Prata | Borda de perfil prata |
| Ouro | Skin de arma "Temporada N" versão dourada + chaveiro |
| Platina | + anúncio de abate da temporada |
| Cristal | + efeito de finalização da temporada |
| Mestre | + título "Mestre da Temporada N" |
| Lenda | + asas "Lenda N" (exclusivas, nunca mais vendidas) |
| Ápice | + asas "Ápice N" animadas + nome no Hall da Fama do site/menu |

- **Trilha de vitórias ranqueadas** (grátis): a cada 5 vitórias ranqueadas (qualquer fila) a skin da temporada ganha uma melhoria.
  Dá motivo para jogar mesmo quem não sobe.
- Elo da temporada anterior aparece como selo pequeno no perfil.

### 6.8 Decaimento

- **Bronze a Lenda (abaixo de Mestre):** sem perda de PR. Só a incerteza (RD) do MMR cresce.
- **Mestre, Lenda e Ápice:** depois de **14 dias** sem partida naquela fila, **−25 PR por dia**, até no máximo Mestre I (1500).
  Uma partida jogada zera a contagem.
- **Ápice parado 7 dias** some do placar "Top Ápice" até voltar a jogar.

### 6.9 Abandono, AFK, desistência e honra

**Definições (o servidor decide):**
- **Desconectou:** tem 90 s para voltar (o servidor guarda a vaga). Na Bomba pode voltar até o fim da partida, mas se somar
  mais de 3 rodadas fora conta como abandono.
- **AFK:** nenhum comando de movimento/tiro por 60 s de tempo de jogo ativo (Bomba: 2 rodadas seguidas sem se mover).
- **Recusou partida:** não apertou "Aceitar" em 15 s na tela de partida encontrada.

**Punições:**

| Caso | PR | Tempo sem ranqueada | Honra |
|---|---|---|---|
| Recusou/não aceitou a partida | 0 | 2 min, depois 5, depois 15 (em 24 h) | −2 |
| Abandono/AFK (1º em 7 dias) | derrota normal **−15 extra** | 10 min | −10 |
| 2º em 7 dias | derrota −15 | 30 min | −10 |
| 3º em 7 dias | derrota −15 | 2 h | −15 |
| 4º ou mais | derrota −15 | 24 h | −20 |

- **Honra:** 0–100, começa em 100. +1 a cada partida completa (máximo 100). **Abaixo de 70:** não pode jogar em grupo na ranqueada.
  **Abaixo de 50:** sem ranqueada até voltar a 50 (jogando casual completa). Mostrar a honra no perfil.
- **Colegas de quem abandonou:** se o abandono foi antes da metade da partida e o time perdeu, **perdem só 50% do PR** (e 50% do
  efeito no MMR). O time com menos jogadores na Bomba recebe +500 de dinheiro por rodada por jogador faltando.
- **Desistência (votação):** só na Bomba, a partir da 6ª rodada; precisa de 4 de 5 votos (ou todos menos 1). Conta como derrota
  normal, sem punição extra. Equipe: sem votação. **X1:** botão "Desistir" liberado após 60 s = derrota normal sem punição; antes de 60 s = abandono.
- **Empate:** `s = 0,5` no MMR e `ΔPR = clamp(C·dif, −5, +5)`.

### 6.10 Grupos (party)

| Fila | Tamanhos | Diferença máxima entre o maior e o menor do grupo |
|---|---|---|
| Bomba | 1, 2, 3 ou 5 | Bronze–Platina: até 6 divisões (2 elos). Se alguém é Cristal+: até 3 divisões. Lenda/Ápice: só solo ou dupla. Grupo de 5: livre, mas ΔPR × 0,75 se passar de 6 divisões |
| Equipe | 1, 2 ou time completo | mesmas regras |
| Duelo | só solo | — |

- Para o matchmaking, a nota do grupo é puxada para o mais forte (evita "carregar" um amigo fraco):
  `r_grupo = média + 0,5·(máximo − média)`.
- Vantagem de jogar junto: ao comparar um grupo com jogadores solo, some **+15 por membro extra** na nota do grupo
  (dupla +15, trio +30, grupo de 5 +60).
- Regra calcula com o elo da **fila** (o elo de Bomba vale para a fila Bomba). Sem elo ainda (posicionamento): usa o PR alvo.

### 6.11 Procurar partida (matchmaking)

**Bilhete na fila:** `{ filas[], jogadores[], r_grupo, rd_médio, tamanho, região, ping_ms, entrou_em }`.

**A cada 2 segundos**, para cada fila:

1. **Janela de nota** que abre com a espera (t = segundos na fila):
   `janela(t) = min(75 + 10·t, 350)`; depois de 90 s pode ir até **500** ("busca ampla").
   Na busca, duas pessoas/grupos combinam se `|r_A − r_B| ≤ min(janela_A, janela_B)`.
2. **Duelo X1:** pega o bilhete mais antigo e procura o mais próximo em nota dentro da janela. Bloqueios: mesmo aparelho;
   já se enfrentaram 5+ vezes nas últimas 24 h (ver 6.12).
3. **Todos contra todos:** junta até 6 dentro da janela; começa com 6, ou com 4–5 depois de 60 s.
4. **Bomba / Equipe:** junta bilhetes até fechar 2 × tamanho (5x5 = 10) sem quebrar grupos, todos dentro da janela do mais antigo.
   Com poucos jogadores, reduz o formato (6.1).
5. **Dividir os times:** com 10 jogadores há só 126 divisões possíveis (252/2) — **testar todas** e pegar a melhor:
   ```
   custo = |soma_notas_A − soma_notas_B|  +  0,5·|maior_A − maior_B|
   (grupos ficam sempre juntos; se houver empate de custo, escolha a que deixa grupos de tamanho parecido em lados opostos)
   ```
   Depois, calcular a chance do time A vencer com as médias: `E = 1/(1 + 10^((média_B − média_A)/400))`.
   **Só começa se 0,35 ≤ E ≤ 0,65** (ideal 0,42–0,58). Depois de 120 s na fila, aceita 0,30–0,70.
6. **Tela "Partida encontrada — Aceitar"** (15 s). Se alguém recusar, os outros voltam para a fila **no mesmo lugar** (mantêm o tempo).
7. **Ping:** por enquanto um servidor só (São Paulo). Medir ping na entrada da fila; com ping > 180 ms mostrar aviso; > 250 ms
   não entra na ranqueada. Quando houver mais servidores, a região é escolhida pelo menor ping.
8. **Tempo máximo:** depois de **180 s** sem partida, mostrar: "Poucos jogadores na ranqueada agora. Continuar esperando / Jogar
   casual enquanto espera". No casual, o bilhete da ranqueada continua; se achar, avisa e leva ao terminar a partida casual (ou
   em até 30 s, se for no treino).

**Com ~100 jogadores no total (o caso real do começo):**
- Espere **5 a 15 pessoas online** ao mesmo tempo no horário de pico. Bomba 5x5 ranqueada **raramente vai fechar** sozinha.
- Por isso:
  1. **Duelo ranqueado aberto o dia todo** (precisa só de 2).
  2. **Equipe e Bomba ranqueadas em "horário de ranqueada"**: ex. 19h–23h em dias úteis e 14h–23h no fim de semana (hora de
     Brasília), avisado no menu e no Discord/WhatsApp. Fora do horário, o botão mostra o próximo horário.
  3. Formatos menores automáticos (4x4, 3x3 / 3x3, 2x2).
  4. Várias filas ao mesmo tempo (6.1).
  5. Mostrar "N jogadores procurando agora" em cada fila (incentiva entrar).
  6. **Nunca usar bots na ranqueada.** Bots só na casual/treino.
- Quando passar de ~500 jogadores por dia, abrir as filas o dia todo e apertar a janela (ex. 50 + 8·t até 300).

### 6.12 Balanceamento e anti-abuso

| Problema | Regra |
|---|---|
| **Smurf (conta nova de jogador bom)** | Nível 10 + conta logada. RD alto faz subir rápido (3–5 partidas por divisão). Se nas 10 primeiras partidas tiver razão de impacto média ≥ 1,6 ou 80%+ de vitórias, o RD não baixa de 150 até a 20ª partida (continua andando rápido) |
| **Duas contas no mesmo aparelho** | O jogo guarda um identificador do aparelho (um número aleatório salvo no navegador, **sem dado pessoal**, enviado como hash). O matchmaking não coloca dois bilhetes com o mesmo identificador em times opostos, nem no mesmo X1 |
| **Combinar resultado (win trading) no Duelo** | Mesmo adversário: a partir da 4ª partida em 24 h, ΔPR × 0,5; a partir da 6ª, ΔPR = 0 e o MMR não muda. Partida de X1 que termina em menos de 60 s com 0 de dano de um lado → marcada para revisão |
| **Boosting (forte sobe conta de fraco)** | Regras de grupo (6.10), `r_grupo` puxado para o forte, Lenda/Ápice só solo/dupla |
| **Perder de propósito para cair (smurf reverso)** | AFK detectado = abandono. Muitas derrotas com dano quase zero → `perfis.suspeito = true` para revisão |
| **Lado mais forte do mapa** (Bomba) | Troca de lado na metade já equilibra. O servidor grava vitória por lado por mapa; se um lado passar de 55% em 200 rodadas, ajustar o mapa ou tirar da lista ranqueada |
| **Empate** | Permitido (MMR 0,5; PR ±5 no máximo). Bomba só empata depois de 2 prorrogações |
| **Trapaça (wallhack, aimbot)** | Servidor autoritativo (já em construção). Ranqueada **só** no servidor dedicado, nunca P2P |
| **Resultado falso** | Resultado vem **só** do servidor (6.14) |
| **Pico de "sorte" de conta nova** | `r_exibe = r − max(0, RD − 80)`: conta incerta aparece um pouco mais baixa |

### 6.13 Dados no Supabase (proposta)

Já existem (migração `0003_ranking_amigos.sql`): `temporadas`, `ranqueadas`, `ranqueada_jogadores`, `pontos_ranqueada` e a
função `mw_ranking_ranqueada`. Elas **não têm fila** nem MMR. Proposta de migração nova `0009_ranqueada_filas.sql`
(escrever com `if not exists`, como as outras):

```sql
-- nota escondida por fila (não reinicia por temporada; só comprime)
create table if not exists public.mmr (
  usuario uuid not null references public.perfis(id) on delete cascade,
  fila text not null check (fila in ('casual','bomba','equipe','duelo')),
  r real not null default 1400, rd real not null default 300, sigma real not null default 0.06,
  partidas int not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (usuario, fila)
);

-- elo visível por temporada e fila (substitui pontos_ranqueada, que não tem fila)
create table if not exists public.ranque (
  usuario uuid not null references public.perfis(id) on delete cascade,
  temporada int not null references public.temporadas(id),
  fila text not null check (fila in ('bomba','equipe','duelo')),
  pr int not null default 0 check (pr >= 0),
  pr_max int not null default 0,                 -- maior PR da temporada (recompensa)
  posicionamento_restante smallint not null default 5,
  escudos smallint not null default 0,
  imunidade smallint not null default 0,         -- partidas restantes de imunidade de promoção
  partidas int not null default 0, vitorias int not null default 0,
  derrotas int not null default 0, empates int not null default 0,
  ultima_partida_em timestamptz,
  primary key (usuario, temporada, fila)
);

-- colunas novas nas tabelas que já existem
alter table public.ranqueadas
  add column if not exists fila text,
  add column if not exists formato text,         -- '5x5','4x4','1x1','ffa6'...
  add column if not exists placar jsonb,         -- {"a":7,"b":5} ou colocações do TcT
  add column if not exists resultado text,       -- 'a','b','empate','anulada'
  add column if not exists duracao_s int,
  add column if not exists versao_regras int not null default 1,
  add column if not exists encerrada_em timestamptz;

alter table public.ranqueada_jogadores
  add column if not exists grupo smallint,              -- id do grupo dentro da partida
  add column if not exists colocacao smallint,          -- TcT
  add column if not exists assistencias int not null default 0,
  add column if not exists dano int not null default 0,
  add column if not exists impacto real,
  add column if not exists bonus smallint not null default 0,
  add column if not exists pr_antes int, add column if not exists pr_depois int,
  add column if not exists r_antes real, add column if not exists r_depois real,
  add column if not exists rd_antes real, add column if not exists rd_depois real,
  add column if not exists abandonou boolean not null default false,
  add column if not exists afk boolean not null default false,
  add column if not exists aparelho_hash text;          -- só para anti-abuso, sem dado pessoal

-- punições e honra
alter table public.perfis add column if not exists honra smallint not null default 100 check (honra between 0 and 100);
create table if not exists public.punicoes_ranqueada (
  id bigserial primary key,
  usuario uuid not null references public.perfis(id) on delete cascade,
  tipo text not null check (tipo in ('recusou','abandono','afk','revisao')),
  partida uuid references public.ranqueadas(id) on delete set null,
  inicio timestamptz not null default now(),
  fim timestamptz not null
);

-- números ajustáveis sem mexer no código
create table if not exists public.config_ranque (chave text primary key, valor jsonb not null);
```

- **RLS:** igual às outras tabelas de ranqueada: o jogador **só lê** as próprias linhas de `mmr` (melhor ainda: nem ler `mmr`,
  ela é escondida — só o servidor usa), `ranque`, `punicoes_ranqueada`. **Nenhum insert/update pelo navegador.**
- **Escrita:** só a Edge Function `relatar-partida` (chave service_role, que fica só nos segredos do Supabase e do servidor),
  chamada pelo servidor de partidas, numa **transação**: grava `ranqueadas` + `ranqueada_jogadores` + atualiza `mmr` e `ranque`
  + punições. Chave única `ranqueadas.id` gerada pelo servidor → reenviar o mesmo relatório não conta duas vezes.
- Funções de leitura públicas: `mw_ranking_ranqueada(temporada, fila, quanto)` (placar, só nome/avatar/elo/PR) e
  `mw_meu_ranque()` (os 3 elos do jogador, escudos, posicionamento, punição ativa).
- A fila de matchmaking **não** fica no Supabase: fica na memória do servidor Node (é rápida e muda a cada 2 s).

### 6.14 O que o servidor autoritativo precisa garantir

1. **A partida é criada pelo matchmaker do servidor**, com a lista de jogadores fechada. Ninguém entra por código em partida ranqueada.
2. **Login obrigatório:** JWT do Supabase validado no servidor; conta com nível ≥ 10 e sem punição ativa (o servidor consulta).
3. **Tudo é decidido pela simulação do servidor:** abates, dano, plantar/desarmar, rodadas, placar, tempo. O cliente manda só
   comandos. **Nenhuma mensagem do cliente tipo "ganhei", "matei", "placar" é aceita.**
4. O servidor calcula impacto, AFK (sem comandos), desconexão e abandono.
5. O servidor (ou a Edge Function, com o mesmo código de `shared/ranque.js`) calcula MMR e PR e envia o relatório assinado.
6. **Verificações antes de relatar:** partida durou pelo menos o mínimo (X1 60 s, Bomba 5 rodadas, Equipe 3 min) ou terminou por
   abandono; todos os jogadores do relatório estavam na lista inicial; números possíveis (dano ≤ máximo teórico etc.).
7. **Queda do servidor** no meio: partida anulada, ninguém ganha nem perde (e ninguém recebe punição).
8. Guardar um **registro resumido** da partida (eventos principais) por 14 dias para revisão de denúncia.
9. **Versão de regras** (`versao_regras`) em cada relatório, para poder recalcular se os números mudarem.
10. A ranqueada **não** roda no P2P (PeerJS). No P2P o anfitrião decide tudo e dá para trapacear.

**Onde colocar o código:** `shared/ranque.js` com funções puras e testes em `server/test/`:
`glicko2(jogador, oponentes)`, `prAlvo(r, rd)`, `deltaPR({elo, dif, resultado, bonus, fila, colocacao, N})`,
`divisao(pr)`, `aplicarProtecao(estado, delta)`, `impacto(stats, fila)`, `dividirTimes(bilhetes, tamanho)`,
`janela(t)`, `podeAgrupar(membros, fila)`. O navegador recebe uma cópia em `js/` só para **mostrar** (ícone, barra, previsão),
nunca para calcular o resultado oficial.

### 6.15 Telas necessárias (para quem vai fazer a interface)

1. **Botão Ranqueada** no menu (já existe com cadeado até nível 10) → tela com 3 cartões (Bomba / Equipe / Duelo), cada um com
   ícone do elo, barra de PR, "posicionamento 2/5" ou "Lenda II — 63 PR", escudos, "N procurando agora", horário da fila.
2. **Procurando partida**: tempo, janela, botão cancelar, "jogar casual enquanto espera".
3. **Partida encontrada — Aceitar** (15 s, som forte, vibração).
4. **Fim de partida**: animação da barra de PR (+22, "+4 Desempenho", "Escudo usado", "Subiu para Ouro I!"), botão Compartilhar.
5. **Placar da temporada** por fila (Top Ápice e amigos).
6. **Perfil**: 3 elos, maior elo da temporada, honra, selos de temporadas anteriores.

---

## 7. Lista priorizada

### Agora (pode começar já)

1. Escrever `shared/ranque.js` (Glicko-2, PR, divisões, proteção, janela, divisão de times) **com testes**, incluindo o exemplo
   oficial do Glickman (1464,06 / 151,52) e as tabelas da seção 6.4. Não depende de nada.
2. Migração `0009_ranqueada_filas.sql` (seção 6.13) + Edge Function `relatar-partida` atualizada.
3. Ícones dos 8 elos (SVG, junto com a identidade visual nova) e a tela de Ranqueada com os 3 cartões (mesmo antes das filas
   funcionarem, mostrando "em breve" / Temporada 0).
4. **Duelo ranqueado (X1) primeiro** no servidor dedicado: é o mais fácil (2 jogadores, sem times) e o que mais vai fechar com
   poucos jogadores. Regras 6.9 e 6.12 de X1.
5. Ranqueada em 1ª pessoa fixa.
6. Recompensa de login de 7 dias, "primeira vitória do dia", cartão de resultado para compartilhar.
7. Garantir que não existe nenhuma compra aleatória (ECA Digital).

### Depois (quando o servidor aguentar partidas de time)

8. Equipe ranqueada (4x4 → 3x3 → 2x2) em horário de ranqueada.
9. Bomba ranqueada (12 rodadas, primeiro a 7) em horário de ranqueada, com votação de desistência.
10. Todos contra todos ranqueado dentro do Duelo.
11. Temporada 0 (4 semanas) → ajustar números com os dados → Temporada 1 (8 semanas) com recompensas.
12. Passe de temporada (grátis + premium), oferta de primeira compra, pacote mensal.
13. Convite de amigo em etapas, código de criador, torneio semanal de X1, modos de evento de fim de semana.
14. Nota escondida da casual online, clãs, clipe de 10 s do melhor abate.
15. Com mais jogadores: filas o dia todo, janela mais apertada, Ápice só Top 100, mais servidores/regiões.
