# Rig fase 3: miras e carregadores por arma, recarga por unidade e pistolas (checklist versão 6)

Vale só para o **Soldado 1** e o **Alien 1** com **"Animação nova com esqueleto"** ligada, como na fase 2.
Com `?anim=velha` ou com a opção desligada, tudo volta ao jeito antigo. Os outros 8 personagens não mudaram.
Dano, dispersão, velocidade, tempo de recarga, munição, jetpack e HUD também não mudaram.
As mudanças feitas depois da fase 2 continuam: tela preta da luneta na sniper em 3ª pessoa, tubo da luneta novo, recuo, deslize, botão "Lado" e portal.

Os testes foram feitos principalmente com o Alien 1 (garras e armas roxas, como nos vídeos) e conferidos com o Soldado 1.

## Tabela de status

| Código | Situação | O que foi feito | Como conferir no celular |
|---|---|---|---|
| M07 Ceifadora | feito na 1ª pessoa; parcial na 3ª | Na 1ª pessoa a luneta já era o tubo fechado (sem vão lateral, inclinada ou de lado). A peça superior agora tem **dois pés e um trilho** que vão da carcaça até a parede do tubo, então não parece solta. Os pés terminam dentro da parede e não aparecem pela lente. No alien o tubo é roxo escuro, combinando com a arma. Na 3ª pessoa continua o modelo original, que tem vãos entre os aros por desenho (pendente de arte; a tela preta da sniper cobre a mira). | Treino, Alien, Ceifadora: girar e inclinar a arma (de lado, mirando). |
| M08 Pés das miras abertas | feito | Colmeia, Tríade, Veredito e as outras armas sem óptica no modelo: o jogo mede o topo da carcaça embaixo do aro e põe a mira assentada, com um pé até o corpo e uma base. Antes o aro pairava acima. A janela continua aberta e o eixo da mira foi recalculado (M01–M04 seguem iguais: o tiro sai da câmera). | Mirar e inclinar a Colmeia, a Tríade e a Veredito. |
| R07 Identidade da peça | feito | Tabela abaixo. Cada arma usa o próprio carregador do arquivo; não há peça genérica nem cópia fixa na carcaça. Teste de cores temporárias: Tríade e Veredito ficam com a mesma cor porque **usam o mesmo modelo e o mesmo carregador** (a Tríade reaproveita o modelo da Veredito). A Ceifadora usa o carregador da antiga Relâmpago (svd). Os carregadores do pacote têm todos o mesmo estilo de cápsula, e por isso parecem iguais nos vídeos. | Ver `r07_cores_triade_veredito_ceifadora.jpg`. |
| R08 Sem flutuação | feito | Em 11 armas o carregador encaixado ficava **suspenso embaixo da carcaça**, com vão de 5 a 14% da altura da arma: Fúria, Veredito/Tríade, Sombra, Tambor, Titã (alien), Ceifadora e outras (`r07_vaos_carregadores.json`). Agora ele entra 20% na carcaça. Nova ordem da troca: a mão chega, fecha e segura parada, puxa na direção do encaixe e guarda. Depois traz a nova, alinha e encaixa com um pequeno assentamento. Então a peça fica presa à arma, na mesma posição e giro, e só depois a mão solta e volta. A mão gira junto com a peça no trajeto. Na 3ª pessoa a peça segue a mão com o mesmo tempo e também fica assentada. | `r08_recarga_ceifadora_soltura.jpg` e `r08_recarga_veredito_soltura.jpg` (quadros parados antes, na soltura e depois). |
| R09 Uma carga por ciclo | feito na 1ª pessoa | Martelo e Falcão: um cartucho/bala visível entre os dedos por ciclo. A ponta chega à abertura, a mão empurra, a carga some dentro e a mão volta vazia; o último ciclo volta direto ao apoio. Contagem automática: Martelo 5/6 = 1 ciclo e 1 carga; 3/6 = 3 ciclos e 3 cargas; Falcão 1→5 = 4 ciclos e 4 balas. Um crédito por ciclo, como manda o jogo. **Coice**: escolhi **duas unidades** (dois cartuchos, dois encaixes no mesmo tempo de recarga). A contagem continua mudando uma vez só (0→2), como manda a regra atual. Martelo: abertura embaixo; Falcão: janela do lado esquerdo, embaixo da luneta. | Martelo com 3 de 6, Falcão com 1 de 5. |
| R10 Gesto pelo formato | feito | Colmeia: a célula sai **por cima** e volta por cima, com a mão pegando pelo lado esquerdo e a arma girada mostrando o topo. Tufão continua como referência (célula embaixo, com o assentamento novo antes de soltar). As armas sem carregador (Moedor, Trovão, Martelo, Falcão, Coice) usam gestos próprios. | `r10_recarga_colmeia_topo.jpg`. |
| v5-1 Faísca (garras) | feito | Pose de pistola compacta para Faísca, Sussurro, Vespa e Trovão: a palma direita fica na traseira do cabo, a esquerda baixa e atrás, apoiando a lateral e a base da mão direita, e a frente fica livre. A pistola fica mais baixa e mais longe. Na recarga, o carregador sai e entra pela base do cabo e a mão volta à mesma pose baixa de antes. A Vespa usa a mesma pose (preferimos duas mãos porque o cabo continua legível). | `faisca_repouso_lado_inclinada.jpg` e `faisca_recarga.jpg`. |
| v5-2 Moedor | feito (peça nova) | A arma não tinha peça móvel, então ganhou uma **caixa de munição** do lado esquerdo, só na 1ª pessoa. Na troca, a arma se afasta e gira mostrando o lado. A mão pega e tira a caixa, guarda, traz a nova, encaixa e solta. | `moedor_trovao_recarga.jpg`. |
| v5-2 Trovão | parcial | A arma gira mostrando o tambor (aberto), a mão entra pelo lado esquerdo com o cotovelo baixo trazendo um carregador rápido de 6 balas (recebendo) e a arma volta com um tranco (fechado). O tambor do modelo não é separado, então ele não abre de verdade. | Idem. |
| v5-4 Células | feito | Tufão: assentamento antes de soltar. Colmeia: solta a peça e só depois a mão vai ao apoio. Tríade/Veredito: o encaixe e a volta da esquerda ficaram separados (pausa de 6% presa à arma). Fúria: a luva já é um punho fechado no cabo (o modelo não tem dedos móveis). A Ceifadora ainda não tem um movimento de "peso" próprio. | Recarregar cada uma. |
| Fase 2 parciais | sem mudança | P03/M02 nas armas sem medida e R04 de frente continuam como na fase 2. | — |

## R07: carregador por arma

Ver "carregadores originais na posição" em `r07_carregadores_originais_na_posicao.jpg` (carregador em cor temporária).
Vão (medido no modelo) é a distância entre o topo do carregador encaixado e a carcaça; negativo quer dizer que entra na carcaça.

| Arma (chave) | Modelo do jogo | Arquivo e pedaço do carregador (soldado / alien) | Vão antes (soldado / alien) | Na mão |
|---|---|---|---|---|
| Faísca (pistol) | `pistola` | soldado1 `pistola_mag` / alien1 `w2` | entra (−0,016 / −0,018 m), escondido no cabo | a mesma peça |
| Sussurro (silenciosa) | `silenciosa` | soldado1 `silenciosa_mag` / alien1 `w5` | entra | a mesma peça |
| Vespa (mini) | `mini` | soldado1 `mini_mag` / alien1 `w8` | entra | a mesma peça |
| Trovão (revolver) | `revolver` | sem peça; carregador rápido feito no jogo (1ª pessoa) | — | carregador rápido |
| Coice (curta) | `pump` | sem peça; 2 cartuchos feitos no jogo | — | cartucho |
| Martelo (shotgun) | `pump` | sem peça; cartucho feito no jogo, um por ciclo | — | cartucho |
| Tufão (auto12) | `auto12` | soldado1 `auto12_mag` / alien1 `w3_mag` | entra | a mesma peça |
| Colmeia (p90) | `p90` | soldado1 `p90_mag` / alien1 `w13` (em cima) | entra | a mesma peça |
| Gêmeas (dualuzi) | `uzi` | soldado1 `uzi_mag` / alien1 `w10` | entra | 1ª pessoa antiga |
| Tambor (thompson) | `thompson` | soldado2 `w7_mag` / alien2 `w7_mag` | 0,008 / 0,008 m → **assentado** | a mesma peça |
| Moedor (minigun) | `minigun` | sem peça; caixa feita no jogo (1ª pessoa) | — | caixa |
| **Tríade (burst)** | **`semi` (o mesmo da Veredito)** | soldado2 `w0_mag` / alien2 `w0_mag` | 0,011 / 0,013 m → **assentado** | a mesma peça |
| **Veredito (semi)** | `semi` | soldado2 `w0_mag` / alien2 `w0_mag` | 0,011 / 0,013 m → **assentado** | a mesma peça |
| Fúria (rifle) | `fuzil2x` | soldado2 `w2_mag` / alien2 `w2_mag` | 0,006 / 0,008 m → **assentado** | a mesma peça |
| Sombra (m4) | `m4` | soldado2 `w4_mag` / alien2 `w4_mag` | 0,011 / 0,009 m → **assentado** | a mesma peça |
| Titã (lmg) | `lmg` | soldado2 `w6_mag` / alien2 `w6_mag` | 0,000 / 0,010 m → **assentado** | a mesma peça |
| Falcão (hunt) | `hunt` | sem peça; bala feita no jogo, uma por ciclo | — | bala |
| **Ceifadora (awm)** | **`svd` (modelo da antiga Relâmpago)** | soldado2 `w8_mag` / alien2 `w8_mag` | 0,018 / 0,019 m → **assentado** | a mesma peça |

**Associações pendentes (decisão de arte):**
- A Tríade usa o mesmo modelo da Veredito. Se ela precisar de identidade própria, falta um modelo.
- Os carregadores do pacote têm o mesmo desenho de cápsula. Se cada arma precisar de uma peça bem diferente, falta modelar.

## Imagens (nesta pasta)

- `ceifadora_lado_inclinada.jpg`: Ceifadora antes × depois, de lado, inclinada, normal e mirando (alien), mais o soldado depois.
- `pes_das_miras_colmeia_triade_veredito.jpg`: os pés das miras antes × depois, de lado e inclinados.
- `r07_cores_triade_veredito_ceifadora.jpg`: teste de identidade (Tríade → Veredito → Ceifadora) na arma, na retirada, na mão e depois do encaixe.
- `r08_recarga_ceifadora_soltura.jpg`, `r08_recarga_veredito_soltura.jpg` e `r10_recarga_colmeia_topo.jpg`: quadros parados antes, durante e depois da soltura, antes × depois.
- `r09_martelo_3_para_6.jpg`: a Martelo unidade por unidade (3→6, quadro a quadro), antes × depois. `r09_falcao_coice.jpg`: Falcão e Coice.
- `faisca_repouso_lado_inclinada.jpg` e `faisca_recarga.jpg`.
- `moedor_trovao_recarga.jpg`: antes × depois.
- `armas_1p_alien1.jpg` e `armas_1p_sold1.jpg`: todas as armas em descanso e mirando.
- `r07_carregadores_originais_na_posicao.jpg` e `r07_vaos_carregadores.json`.

Os quadros em tamanho cheio estão em `/tmp/claude-0/s/882502477861/scratchpad/rig3/`.

## Desempenho (igual ao da fase 2)

| Medida | Antes desta fase | Agora |
|---|---|---|
| Animação de 10 personagens, perto (média de 3) | 0,32 ms/quadro | 0,33 ms/quadro |
| Idem, longe | 0,08 ms | 0,09 ms |
| Braços e arma da 1ª pessoa, por quadro (partida 5×5) | 0,12 ms | 0,12 ms |
| CPU da animação na partida 5×5 | 0,48 ms | 0,47 ms |

As peças novas (cartucho, carregador rápido, caixa, pés e trilho) têm poucas dezenas de triângulos e só existem na 1ª pessoa.

## Testes

- `modes.js` e `modes_rig.js` (bomba véspera 15, bomba nácar 15, dm praia 12, mmb lua 12): todos `end shown false ERR []`.
- `campo3.js`: `ERROS []`.
- Sem erros no console em todos os scripts das imagens.

## Arquivos

- `js/game.js`:
  - `magSeat`: carregador assentado, só na 1ª pessoa nova e em personagens com esqueleto.
  - `bodyTop`: pés das miras abertas.
  - Pés e trilho do tubo da luneta.
  - `GSOCK`: portas de carga e `PIST_SM`.
  - Recarga por unidade (cartucho e bala), Coice com duas unidades e `vmRlPiece` (caixa do Moedor e carregador rápido do Trovão).
  - Nova ordem da troca de carregador (segura, assenta, solta) na 1ª e na 3ª pessoa.
  - Pose de pistola.
  - Gancho de teste `window.__magTint` (cores temporárias).
- `tools/rig/armas.html`: desenha o carregador na posição de encaixe, com cor temporária (`&mag=...&at=...&tint=1`).
