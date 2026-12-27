# Rig fase 2: mira, braços da primeira pessoa, recarga e movimentação (Soldado 1 e Alien 1)

Este relatório responde ao checklist do dono (`checklist_chatgpt_v4.md`).
Vale só para o **Soldado 1** e o **Alien 1** com a opção **"Animação nova com esqueleto"** ligada (Configurações), que já vem ligada.
Para voltar ao jeito antigo, desligue essa opção ou abra o jogo com `?anim=velha`. Os outros 8 personagens não mudaram.
Dano, dispersão, velocidade, tempo de recarga, regras de munição e jetpack também não mudaram.

## Qual arma é a Fúria

- No jogo ela é `WEAP.rifle`, com o nome "Fúria" (ROSTER), e usa o modelo `sm:'fuzil2x'`.
- **Soldado**: pedaço `w2` de `models/armas/soldado2.glb`. **Alien**: pedaço `w2` de `models/armas/alien2.glb` (chave `a_fuzil2x`; o jogo troca pelo lado do personagem com `smKey`).
- Peça de recarga: **célula de energia** (`w2_mag`), um pedaço separado que encaixa embaixo do corpo da arma. Ela já era separada no arquivo, então não foi preciso cortar o modelo. A Fúria tem célula removível, por isso a troca foi feita nela mesma.
- Óptica: a luneta em cima da arma é **maciça** no modelo (a lente é uma tampa). Para a primeira pessoa o jogo faz uma **cópia da arma com a luneta vazada**, coloca uma lente transparente e prende o ponto vermelho dentro da lente. A arma da terceira pessoa continua igual.

## O que mudou, em poucas palavras

1. **Mira em 1ª pessoa.** Ao tocar em Mira, a arma e as mãos sobem juntas até o eixo da luneta ficar no centro da câmera. Você olha **através da luneta da arma**. O ponto vermelho fica dentro da lente. Não aparece mais o círculo preto por cima da tela.
2. **Mira em 3ª pessoa.** A câmera só se aproxima pela mesma linha de visão, por cima do ombro. O personagem continua visível e a marca de mira de sempre continua na tela. Não aparecem aro preto, lente nem ponto. A mira fica **exatamente no mesmo ponto da parede** ao entrar e ao sair do zoom (antes ela andava 0,35 m).
3. **Braços próprios da câmera em 1ª pessoa.** São os braços e luvas do próprio modelo do personagem, com a mesma textura e a mesma cor de roupa. O jogo usa só os triângulos dos braços, sem cabeça, capacete nem corpo. Cada mão é posicionada por IK de dois ossos: a mão dominante fica na empunhadura e a de apoio no lado esquerdo do guarda-mão. Se a mão não alcança, o ombro vai junto, então **a mão nunca se solta** e o braço nunca estica.
4. **A arma da 1ª pessoa é desenhada por cima do cenário**, numa segunda passada. O cano não entra na parede. Encostado na parede, a arma recolhe e levanta.
5. **Clarão do tiro** pequeno e translúcido na ponta do cano. O clarão branco grande saiu.
6. **Recuo** sem duplicar. A câmera sobe pelo recuo do jogo (igual a antes) e a arma só vai para trás, sem girar de novo para cima. Mirando, a luneta continua alinhada.
7. **Recarga com peça visível.** A arma inclina mostrando a parte de baixo. A mão de apoio pega a célula, puxa, leva para baixo e guarda. Depois traz a nova, alinha, encaixa, dá um toque e volta ao guarda-mão. Existe **uma peça só**: a velha some antes de a nova aparecer.
8. **Uma fonte só para a recarga.** O progresso vem de `f.reload` e a munição de `f.mag`/`f.res`. A 1ª e a 3ª pessoa só leem esses valores, por isso trocar de câmera no meio mostra o mesmo instante.
9. **3ª pessoa na recarga.** A arma gira mostrando o lado de baixo e a célula vai na mão de apoio até o cinto e volta. As pernas continuam na camada delas, andando.
10. **Passada lateral** mais curta e baixa: as botas sobem menos.
11. **Deitar** em sequência: primeiro dobra os joelhos, depois inclina o corpo e o quadril desce. **Levantar** também em sequência: o peito sobe com o empurrão dos braços, uma perna entra sob o corpo (pose agachada) e o personagem fica de pé. O comando continua instantâneo, só o desenho mudou.
12. **Granada durante a recarga** (o jogo permite): em 1ª pessoa a mão de apoio solta a arma, lança e volta, e a célula fica encaixada nesse meio-tempo. Em 3ª pessoa o lançamento aparece. A recarga continua por baixo e a granada é gasta uma vez só.

## Tabela do checklist

| Código | Situação | O que foi feito | Como testar no celular |
|---|---|---|---|
| P01 Enquadramento | feito | Arma abaixada mostra luvas e antebraços. Só os braços são desenhados, então olhando para cima ou para baixo não aparece capacete, pescoço nem interior do corpo. Conferido em 19,5:9 e 16:9 com os botões na posição padrão (a posição da arma acompanha a largura da tela). | Treino, 1ª pessoa, olhar para cima e para baixo. |
| P02 Mão dominante | feito | A luva (o modelo já tem punho fechado) fica presa na empunhadura por IK em todos os quadros: correndo, girando, parando e atirando. | Girar a câmera rápido e correr/parar: a mão não se separa da arma. |
| P03 Mão de apoio | feito na Fúria; parcial nas outras | Ponto de apoio por arma (`GSOCK.sup`). Na Fúria fica no lado esquerdo do guarda-mão, com o dorso da luva à vista. A mão só solta na recarga e na granada. As outras armas usam um ponto padrão (lista abaixo). | Mirar, baixar e atirar: a mão de apoio acompanha. |
| P04 Proporções | parcial | Braços com a proporção do próprio modelo (escala uniforme 0,95, sem esticar). O cotovelo dobra pelo IK e, se faltar alcance, o ombro acompanha. Os antebraços do chibi são grandes por desenho. | Ver se cotovelo e luva parecem naturais. |
| P05 Movimento | feito | Balanço leve ao andar, que fica 80% menor mirando. Molas amortecidas: ao parar a arma se acomoda sem saltar. A arma muda de posição ao arrancar, frear, ir para o lado e virar (transferência de peso). A câmera continua respondendo ao dedo como antes. | Andar, parar, inverter a direção rápido. |
| P06 Cobertura | feito | A arma é desenhada por cima do cenário (não atravessa visualmente) e encostada na parede recolhe e levanta. O tiro continua saindo da câmera e para na parede. A regra de atravessar parede fina (`PEN`) não mudou. | Encostar numa caixa e numa parede. |
| M01 Levantar a arma | feito | Transição suave de ~0,2 s. Toques rápidos invertem no meio sem saltar (quadros em `m01_*.png`). | Tocar Mira várias vezes rápido. |
| M02 Usar a mira da arma | feito na Fúria; parcial nas outras | Fúria: luneta vazada, lente transparente e ponto vermelho preso dentro da lente, no eixo da câmera. Lunetas medidas também para Titã (lmg), Falcão (hunt), Ceifadora (svd) e sniper (boltsn), nos dois lados. Armas que miram mas não têm óptica no modelo ganham uma mira red dot simples em cima. | Mirar com a Fúria: o ponto vermelho fica dentro da lente. |
| M03 Terceira pessoa | feito | Só zoom pela mesma linha de visão, por cima do ombro. Personagem visível e marca de mira normal. Sem aro, lente nem ponto. | 3ª pessoa, Mira. |
| M04 Conferir impactos | feito na parede; quina pendente | Teste automático com dispersão e recuo desligados só no teste: ponto visado = primeiro impacto (erro 0,00 m) a 4, 12 e 26 m, nas duas câmeras, com e sem mira. Entrar/sair do zoom: 0,00 m (antes 0,35 m). A repetição saindo de quina não foi feita à parte. | Atirar numa parede parado, com a mira por cima de uma marca. |
| M05 Acompanhar alvo | feito por construção | O tiro sai do centro da câmera e a pose das pernas não mexe na mira (camadas separadas). | Andar de lado mirando num boneco. |
| M06 Recuo e clarão | feito | Clarão curto e translúcido na ponta do cano (1ª pessoa), menor e mais curto na 3ª. Recuo da câmera igual a antes. A arma só vai para trás, sem girar de novo. Na rajada, alvo e lente continuam visíveis. | Rajada mirando num boneco. |
| R01 Preparação | feito | A arma inclina e vem um pouco para o centro mostrando a parte de baixo. A mão dominante continua na empunhadura e o centro da tela fica livre. | Recarregar em 1ª pessoa. |
| R02 Retirada | feito | A mão de apoio vai até a célula, pega, puxa e leva para baixo. A célula acompanha a luva. | Idem. |
| R03 Encaixe | feito | A mão traz a nova célula, alinha, encaixa, dá um toque e volta. Uma peça só. A luva é um punho fechado (sem dedos móveis), então não há dedos atravessando. | Idem. |
| R04 Terceira pessoa | parcial | A arma gira mostrando a parte de baixo e a célula vai na mão de apoio até o cinto e volta. As pernas continuam andando (camada separada). De frente a troca aparece menos. | Pedir para outra pessoa olhar de lado enquanto você recarrega andando agachado. |
| R05 Munição | feito | Teste automático: 12/40 → 30/22, 0/101 → 30/71, 5/10 → 15/0. A soma se conserva e a contagem muda **uma vez**, no fim (evento do jogo). | Recarregar com sobra, vazia e com pouca reserva fora do Treino. |
| R06 Interrupções | feito | Trocar a câmera no meio não reinicia (1,10 → 1,07 s no quadro seguinte). Mirar é recusado durante a recarga (regra atual). Pular não interrompe. Granada não interrompe e gasta 1. Trocar de arma cancela (regra atual). A mão nunca fica solta. | Trocar câmera, pular e lançar granada no meio da recarga. |
| V01 Oito direções | feito (fase 1) + ajuste | As passadas seguem o analógico e o tronco fica no alvo. A passada lateral ficou mais curta e baixa. | Andar de lado mirando numa caixa. |
| V02 Arranque e parada | feito | Arranque e freada da fase 1, pé de apoio mais firme na lateral. Empurrando a parede o personagem para de correr, porque a animação usa a velocidade real (deslocamento). Em velocidade máxima ainda há um pouco de deslize do pé (perna curta × 7 m/s). | 5 inversões rápidas. |
| V03 Agachar e deslizar | feito (fase 1), conferido | Sem mudança nesta fase. | Sequência C. |
| V04 Salto e pouso | feito (fase 1), conferido | Sem mudança nesta fase. | Sequência C. |
| V05 Jetpack | feito (fase 1), conferido | Sem mudança nesta fase. | Sequência C. |
| V06 Controles simultâneos | feito | Teste automático com 3 dedos (analógico + arrastar câmera + Atirar) nas duas câmeras: soltar a câmera não para o tiro nem o movimento, soltar o tiro não para o movimento. | Jogar com 3 dedos. |
| Deitar/levantar | feito | Joelhos → corpo → quadril. Ao levantar: empurrão dos braços → perna sob o corpo → de pé. Transições de ~0,3 s (antes ~0,3 s, comando instantâneo). | Treino: Deitar e levantar olhando de lado (botão de câmera livre). |

## Imagens principais (nesta pasta)

- `m03_m04_comparacao.jpg`: 3ª e 1ª pessoa, antes × depois, sem e com mira (o aro preto saiu).
- `m01_levantar_arma_sold1.jpg`, `m01_levantar_arma_alien1.jpg`, `m01_levantar_arma_16x9.jpg` e `m01_antes.jpg`: quadros parados antes, durante e depois de levantar a arma, e o toque rápido no meio.
- `recarga_1p.jpg` e `recarga_1p_alien1.jpg`: recarga da Fúria em 12 quadros parados (1ª pessoa).
- `recarga_3p_lado.jpg`: recarga em 3ª pessoa, de lado e na diagonal.
- `clarao_parede.jpg`: clarão antes × depois, e a arma encostada na parede. `granada_1p.jpg`: lançamento com a mão de apoio.
- `passada_lateral.jpg` e `deitar_levantar.jpg`: antes × depois, quadro a quadro (15 por segundo).
- `armas_1p_sold1.jpg` e `armas_1p_alien1.jpg`: todas as armas na 1ª pessoa nova, em descanso e mirando. `alien1_e_16x9.jpg`: Alien 1 e a tela 16:9.
- `seq_A_*.gif`, `seq_B_*.gif` e `seq_C_*.gif`: sequências de aprovação A (1ª pessoa), B (3ª pessoa) e C (deslizar, pular, jetpack, pousar e trocar de câmera na recarga), antes e depois, em 1280×590 (19,5:9). Também há a A em 1280×720 (16:9) e a A com o Alien 1. `seq_*_folha.jpg` mostra 15 quadros de cada uma.
- Dados dos testes: `m04_impactos_*.json`, `r05_r06.json` e `v06.json`.

Todos os quadros, em tamanho cheio e também em 1280×720, estão em `/tmp/claude-0/s/882502477861/scratchpad/rig2/` (pastas `seq_*`). Foram gravados com Playwright, deviceScaleFactor 1 e tempo virtual de 30 quadros por segundo.

## Armas: encaixes e o que ainda precisa de ajuste fino

Tabela `GSOCK` em `js/game.js`. A mão dominante usa o `SMD.grip`, já existente, e a saída do tiro usa o `SMD.tip`.
A peça de recarga é o `SMD.mag` (pedaço separado nos arquivos). Quando uma arma não tem medida, o jogo usa valores padrão.

| Arma | Situação |
|---|---|
| Fúria (soldado e alien) | medida: apoio, luneta e célula |
| Titã (lmg), Falcão (hunt), Ceifadora (svd), sniper (boltsn) | luneta medida; **ajustar** o ponto de apoio e o corte da lente (sobram pedaços na borda) |
| Sombra (m4), Veredito (semi), Tríade (semi), Colmeia (p90), Tambor (thompson) | sem óptica no modelo: red dot simples; **ajustar** apoio e altura da mira |
| Martelo e Coice (pump), Tufão (auto12), Moedor (minigun) | apoio padrão; a mão de apoio não acompanha a bomba da escopeta; **ajustar** |
| Faísca, Sussurro, Vespa, Trovão (pistolas) | duas mãos na empunhadura; sem mira (a regra delas é sem mira); conferir a recarga (pente escondido no cabo) |
| Gêmeas (duas armas) | **pendente**: continua com a 1ª pessoa antiga |
| Faca, granada na mão, escudo, itens | continuam com a 1ª pessoa antiga |

## Desempenho

| Medida | Fase 1 | Fase 2 |
|---|---|---|
| CPU da animação, 10 personagens perto (mesmo teste da fase 1, média de 3) | 0,37 ms/quadro | 0,37 ms/quadro |
| Idem, todos a mais de 25 m | 0,09 ms | 0,11 ms |
| CPU da animação numa partida 5×5 com os 10 lutadores em Soldado 1/Alien 1 (`RIG.stat`) | 0,51–0,72 ms/quadro | 0,55–0,86 ms/quadro |
| Braços e arma da 1ª pessoa (IK + poses), por quadro | — | 0,16–0,37 ms |
| Triângulos a mais na 1ª pessoa | — | braços: 2 522 (Soldado 1) / 2 408 (Alien 1); a arma (6 983 / 7 108) já era desenhada antes |
| Passadas de desenho | 1 | 2 em 1ª pessoa (a segunda só tem braços, arma e 3 luzes; limpa só a profundidade) |

- Estimativa para um celular médio (CPU 4–6× mais lenta): cerca de 2,5–5 ms por quadro somando animação e braços, com orçamento de 16,6 ms a 60 fps.
- O tempo total do quadro medido no Chromium sem placa de vídeo (swiftshader) variou de 98 a 346 ms com as duas versões. A GPU é simulada no processador, então esse número não serve para comparar. Os números de CPU acima são os que valem.

## Propostas (não aplicadas)

- Mudar a contagem de munição no instante do encaixe da peça (≈72% da recarga) em vez do fim. Hoje a contagem só muda no fim, como manda a regra atual.
- Mão de apoio acompanhando a bomba das escopetas (Martelo, Coice).
- Dedos móveis nas luvas (hoje o modelo é um punho fechado, sem ossos nos dedos).
- Recarga em 3ª pessoa mais visível de frente (girar o tronco para o lado durante a troca).

## Arquivos

- `js/game.js`: bloco "Rig fase 2" (GSOCK, hollowSight, gsockBuild, FP2, vmArmsBuild, ikBasis/vmArm, vmBuild/vmTick, rigMagFollow), mudanças em smBuild, fpvTick, shoot (clarão), câmera da 3ª pessoa, rigPose (passada lateral, deitar/levantar, granada na recarga) e rigSockets (inclinação na recarga).
- `style.css`: esconde a marca de mira quando se olha pela luneta em 1ª pessoa (`body.adsfp`).
- `tools/rig/armas.html`: visualizador das armas com grade em frações e medida de regiões (para medir pega, apoio, luneta e peça).
- Ganchos só para testes: `window.__freeze`, `window.__fpDbg` e `window.__camOv` (já existia).
