# Relatório de QA: itens no Campo de treino e no Plante a Bomba

# Teste 3: itens sem classe, 2 botões (26/12/2026)

Testei as regras novas: 4 itens escolhidos em Equipamentos, até 2 ao mesmo tempo, botão do item 1 (H) e do item 2 (Y), e portais separados por jogador. Testei no Campo de treino e numa partida de Plante a Bomba contra bots no mapa Véspera. As armas de item foram usadas como o jogador faz: 3ª pessoa, mira na parede e clique de tiro. **Nenhum erro de JavaScript apareceu em nenhum teste.**

## Resumo
- **Os 20 itens funcionam pelo botão do item 1 e também pelo botão do item 2.** Em cada teste o outro botão tinha um segundo item.
- **A Arma de portais funciona.** Testei pelo botão Y, atirando como jogador nas duas paredes. Depois andei com a tecla W até o portal A e saí no B, e voltei andando do B para o A. Um boneco também passou. Na partida contra bots, eu e um bot do meu time tivemos cada um o seu par de portais ao mesmo tempo, e cada par levou ao seu próprio destino.
- **Problema novo encontrado:** enquanto um item está "em andamento", o **outro botão não usa o outro item**. Ele mexe no item que está ativo (detalhes abaixo).
- Observações menores: dá para comprar pelo código um item que não está nos 4 escolhidos, e dá para ter 2 do mesmo item (veja o fim da seção).

## Campo de treino: os 20 itens pelo item 1 e pelo item 2

| Classe | Item | Item 1 (H) | Item 2 (Y) | Números (item 2) |
|---|---|---|---|---|
| Suporte | Arma de cura | OK | OK | aliado 40 → 50 → 60 → 70 em 3 cliques, mirando em 3ª pessoa |
| Suporte | Barreira | OK | OK | tiro de AWM: 0 acertos no boneco atrás, barreira 600 → 480 |
| Suporte | Estação de cura | OK | OK | aliado 40 → 64,5 em 3 s |
| Suporte | Reviver | OK | OK | "Derrubar aliados" e depois reviver: volta em 4,03 s com 50 de vida |
| General | Caixa de velocidade | OK | OK | bônus de 3 s |
| General | Fumaça por mapa | OK | OK | 2 marcas = 2 fumaças; as Configurações não abriram |
| General | Bombardeio | OK | OK | 275 de dano no boneco na marca |
| General | Arma de portais | OK | OK | portal A (−0,24; 1,45; −3,92), portal B (−0,84; 1,43; 13,02); você e o boneco saíram no B |
| Atacante | Sapatos | OK | OK | 5 s, +35% |
| Atacante | Super salto | OK | OK | 8,8 m de altura |
| Atacante | Marca de retorno | OK | OK | voltou para (−20; 0) |
| Atacante | Teletransporte | OK | OK | apareceu em (−8; 4) |
| Auxiliador | Flash pela parede | OK | OK | inimigo atrás da parede cego por 2,6 s |
| Auxiliador | Janela de raio-X | OK | OK | inimigo marcado e o vermelho aparece |
| Auxiliador | Drone | OK | OK | 1 tiro marcou o boneco (vermelho aparece); o mesmo botão desliga o drone |
| Auxiliador | Robô sentinela | OK | OK | marcas aos 1,1 s, 4,1 s e 7,1 s; acabou com os 3 tiros |
| Defensor | Fios | OK | OK | inimigo cego por 2,6 s, o fio some, a 2ª carga funciona |
| Defensor | Torreta | OK | OK | 6 acertos em 2 s no boneco a 8 m |
| Defensor | Teletransportador fixo | OK | OK | voltou até a máquina e ela sumiu |
| Defensor | Pulseira | OK | OK | 4 s invisível; andar acaba |

No Campo os itens continuam sem ser gastos. Pelo menu **Itens (I)**: escolhi Arma de portais e depois Janela de raio-X, e ficou "H Raio-X · Y Portais" (o escolhido vai para o item 1). Ao escolher um 3º item (Sapatos), saiu a Arma de portais e ficou "H Sapatos · Y Raio-X". Isso está certo.

## Problema: um item em andamento "rouba" o outro botão
Com dois itens, enquanto o item 1 está ativo, apertar o botão do item 2 **não usa o item 2**. Testei com Sapatos no item 2:

| Item 1 ativo | O que aconteceu ao apertar o item 2 |
|---|---|
| Marca de retorno marcada | **você volta para a marca** (como se fosse o 2º toque do retorno); os Sapatos não ativam |
| Teletransportador fixo colocado | **você é teletransportado até a máquina**; os Sapatos não ativam |
| Drone voando | **o drone desliga**; os Sapatos não ativam |
| Arma de cura na mão | a arma de cura é guardada; os Sapatos não ativam (precisa apertar de novo) |
| Robô sentinela ativo (até 10 s) | **nada acontece**; não dá para usar o item 2 até o robô acabar |

O mesmo acontece com Fios (2ª carga), Arma de portais, Flash, Raio-X, Fumaça, Bombardeio e Teletransporte, porque o jogo só guarda "um item em uso" por jogador. Para o jogador isso parece que o botão 2 está quebrado, ou faz algo inesperado: voltar para a marca, teletransportar. Sugestão: cada botão cuidar só do seu próprio item.

## Partida de Plante a Bomba contra bots (Véspera)
- Em Equipamentos escolhi Arma de portais, Drone, Sapatos e Torreta. S.kit4 ficou exatamente esses 4, e na partida o me.kit também (iguais). A classe do jogador fica vazia e a tela de escolher classe não aparece.
- Loja da preparação: a coluna **"Itens (0/2)"** mostra só os 4: Arma de portais $1500, Drone $1000, Sapatos $300, Torreta $500. Screenshot: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/b_loja.png`
- Comprei a Arma de portais ("Itens 1/2") e o Drone ("2/2"). **O 3º item (Sapatos) foi recusado** com "Você já tem 2 itens: use um antes" e o dinheiro não mudou. Vender a Arma de portais na preparação devolveu $1500, e recomprar funcionou.
- Na preparação, os botões H e Y não usam Drone nem Sapatos (só itens de montar podem ser usados nessa hora). Certo.
- **Depois da preparação**, a tecla **Y** (item 2) ligou o Drone e o Drone saiu do inventário (ficou só Sapatos). O botão do item 2 na tela se esconde quando só sobra 1 item.
- **Portais de dois jogadores do mesmo time:** eu (atirando como jogador) e o Bot Rex abrimos cada um um par. Ficaram 2 pares no mapa ao mesmo tempo. Eu entrei no meu A e saí a 1,7 m do meu B. O bot entrou no A dele e saiu a 1,7 m do B dele. Os pares não se misturaram.
- **Item que cai quando alguém morre:** quem já tinha 2 itens passou por cima e não pegou (o item ficou no chão). Um bot do **outro time**, sem itens, pegou na hora (inventário: Arma de portais).
- Os bots recebem 4 itens aleatórios cada um e compram alguns.

## Observações menores
- `buyItem` aceita um item que **não** está nos 4 escolhidos: pelo código comprei Janela de raio-X sem ela estar no kit. Pela loja isso não acontece, porque só aparecem os 4. Só importa se outra parte do jogo (por exemplo, a rede) chamar essa compra.
- Dá para comprar **2 do mesmo item** (por exemplo Sapatos + Sapatos). Pela regra nova ("compra à vontade") deve estar certo; só confirmando.

Scripts do teste 3: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/t_new.js`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/t_new2.js`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/pre2.js`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/bomb2.js`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/bomb3.js`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/bomb4.js`. Screenshots: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/b_equip.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/b_loja.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/b_portais.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/n_portal_andando.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/n_chip.png`.

---

# Reteste depois das correções (24/12/2026)

Repeti os testes de todos os itens depois das correções em js/game.js, index.html e style.css. Desta vez o tiro foi feito como o jogador faz: em **3ª pessoa**, com a mira apontada e o clique de tiro simulado. **As 9 correções funcionaram e os 9 itens que já estavam OK continuam OK.** Nenhum erro de JavaScript apareceu.

| # | Correção | Resultado | Números |
|---|---|---|---|
| 1 | Marca vermelha no Campo | **Confirmado** | Raio-X: o vermelho ficou ligado uns 5,5 s seguidos, sem forçar nada. Drone: o vermelho apareceu depois do tiro. Torreta: vermelho ligado o tempo todo com o inimigo à vista. Sentinela: o vermelho pisca a cada marcação. |
| 2 | Armas de item em 3ª pessoa | **Confirmado** | Cura a 6 m: +10, +10, +10 (3 de 3). Cura a 15 m: 3 de 3. Portal: mirei em (−0,2; 1,5; −2) e saiu em (−0,24; 1,41; −1,92), menos de 0,15 m de diferença. Raio-X: saiu a 0,2 m da mira e marcou o inimigo. Flash mirado perto da ponta da parede: funcionou. |
| 3 | Tablet | **Confirmado** | Com o mouse preso, apertei H: as Configurações **não** abriram e o jogo **não** pausou (1,02 s de jogo a cada 1 s real). O mapa ficou dentro da caixinha. Depois de Confirmar, o menu continuou fechado e a fumaça caiu. Screenshot: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/re_tablet.png` |
| 4 | Estação no boneco aliado | **Confirmado** | Vida: 40 → 48,8 → 58 → 66 → 75 → 84 → 92 → 100 (cerca de 8,6/s). A última cura foi por volta dos 7 s e o aliado voltou para 40 uns 5 s depois. A Arma de cura também volta para 40 uns 5 s depois do último tiro. |
| 5 | Sentinela | **Confirmado** | Marcou aos 1,2 s, 4,1 s e cerca de 7,1 s (a cada uns 3 s) e acabou com os 3 tiros. Sem inimigo à vista durou 10,0 s. Não marca quem está atrás da parede. |
| 6 | Bombardeio machuca todos | **Confirmado** | O aliado levou 245 de dano, o inimigo 106 e eu, no meio das bombas, morri (vida 0). Atenção: no Campo dá para morrer com o próprio bombardeio. |
| 7 | Portal | **Confirmado** | Tiro no chão: não cria o portal, aparece "O portal só abre em parede" e o tiro não é gasto (2 tiros sobrando). Usar o item de novo apaga os portais antigos e começa um par novo. |
| 8 | Reviver com "Derrubar aliados" | **Confirmado** | O botão #cbDown derruba o aliado (ele fica deitado). Perto e parado: voltou em 4,07 s com **50** de vida. Longe (4 m) o item não começa. Andar cancela e o aliado continua caído. |
| 9 | Placar do topo | **Confirmado** | O #tc fica escondido (display: none) no Campo. |

**Itens que já estavam OK (teste de regressão):**
- Barreira: a AWM continua sem passar (0 acertos no boneco, −120 de vida por tiro). Só depois que a barreira quebra (600 de vida) as balas passam, e isso é o esperado.
- Caixa de velocidade: +30% por 3 s, só em aliados, área dura 15 s.
- Sapatos: 9,45 m/s contra 7,0 m/s normal (+35%), 5 s.
- Super salto: 8,6 m de altura.
- Marca de retorno: volta para a marca e acaba em 8 s.
- Teletransporte: chega em 1 s e recusa parede, ponto longe e outro andar.
- Fios, Torreta (cerca de 3 tiros/s, cone e alcance certos), Teletransportador fixo e Pulseira: iguais ao primeiro teste.

Observação: um tiro de AWM sem mirar costuma errar objetos pequenos, como fio, torreta e estação. É imprecisão normal da arma sem mira, não problema dos itens. Com a M4 eles são destruídos normalmente.

Screenshots novos: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/re_tablet.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/re_cura_3p.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/re_reviver.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/re_raiox.png`. Script do reteste: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/t_re.js`.

---

# Primeiro teste (antes das correções)


Data: 24/12/2026 · Testado por: QA (testes automáticos no navegador Chromium)

Como testei: entrei em **Jogar → Plante a Bomba → Campo de treino**, coloquei bonecos inimigos e aliados e usei cada um dos 20 itens. Alguns testes usaram o caminho normal do jogador (tecla **I** para escolher o item, **H** para usar, clique para atirar). Outros chamaram o item direto pelo código, para medir números exatos. As durações foram medidas no **tempo do jogo**: no computador de teste o jogo roda devagar (5 a 20 quadros por segundo).

Nenhum erro de JavaScript apareceu no console em nenhum teste.

## Resumo

| Classe | Item | Resultado |
|---|---|---|
| Suporte | Arma de cura | **Com problema** (o tiro de verdade não acerta em 3ª pessoa) |
| Suporte | Barreira protetora | OK |
| Suporte | Estação de cura | **Com problema** (não cura o boneco aliado do Campo) |
| Suporte | Reviver | OK no teste forçado, mas **não dá para testar no Campo** como jogador |
| General | Caixa de velocidade | OK |
| General | Fumaça por mapa | **Com problema** (o tablet abre o menu de Configurações e pausa o jogo; o mapa fica fora do lugar) |
| General | Bombardeio | **Com problema** (mesmo problema do tablet; não machuca você nem os aliados, mas o texto diz "machuca todo mundo") |
| General | Arma de portais | **Com problema** (o portal sai longe da mira em 3ª pessoa; portal no chão não funciona) |
| Atacante | Sapatos | OK |
| Atacante | Super salto | OK |
| Atacante | Marca de retorno | OK |
| Atacante | Teletransporte | **Com problema** (mesmo problema do tablet); o teletransporte em si funciona |
| Auxiliador | Flash pela parede | **Com problema** leve (o tiro sai deslocado da mira em 3ª pessoa) |
| Auxiliador | Janela de raio-X | **Com problema** (a marca vermelha não aparece no Campo; o tiro sai deslocado em 3ª pessoa) |
| Auxiliador | Drone | **Com problema** (marca o inimigo, mas a marca vermelha não aparece no Campo) |
| Auxiliador | Robô sentinela | **Com problema** (marca a cada 1,5 s em vez de 3 s e acaba em cerca de 3,6 s; a marca não aparece no Campo) |
| Defensor | Fios | OK |
| Defensor | Torreta | OK (atira certo; a marca vermelha dela também não aparece no Campo) |
| Defensor | Teletransportador fixo | OK |
| Defensor | Pulseira da invisibilidade | OK |

Total: 9 itens OK, 10 com problema, e 1 que funciona mas não dá para o jogador testar no Campo (Reviver).

---

## Problemas gerais (afetam vários itens)

### G1. As marcas vermelhas nunca aparecem no Campo de treino (raio-X, drone, sentinela, torreta)
- **O que fiz:** atirei o raio-X numa parede com um boneco inimigo 3 m atrás.
- **O que esperava:** o boneco aparecer em vermelho através da parede por uns 6 s.
- **O que aconteceu:** o jogo registrou a marca (3 marcações no boneco), mas o vermelho **nunca apareceu**. Conferi a cada 0,5 s durante 7 s e ele não apareceu nenhuma vez.
- **Causa provável:** o sinal "está invisível" (`invis`) dos bonecos começa **vazio** (sem número). A regra que mostra o vermelho exige "invisível ≤ 0", e um valor vazio não conta como 0. No Plante a Bomba esse valor é zerado a cada rodada, então lá deve funcionar. No Campo ele nunca é zerado. Para confirmar, coloquei `invis = 0` no boneco à mão e o vermelho apareceu na hora.
- **Itens afetados:** Janela de raio-X, Drone, Robô sentinela e Torreta (o aviso de "inimigo à vista").

### G2. As armas de item atiram deslocadas da mira em 3ª pessoa (cura, portais, flash, raio-X)
- **O que fiz:** com a câmera em 3ª pessoa (o padrão), pus a mira bem em cima do boneco aliado e cliquei para atirar com a Arma de cura. Repeti 3 vezes a 6 m e 3 vezes a 15 m.
- **O que esperava:** +10 de vida a cada tiro.
- **O que aconteceu:** **errou os 6 tiros** (o aliado ficou com 40 de vida e os tiros foram gastos). Em **1ª pessoa** (tecla P), os mesmos 6 tiros **acertaram todos**.
- Com as outras armas de item acontece o mesmo: mirei a Arma de portais em (x −0,2; altura 1,5; z −2) e o portal saiu em (altura 2,05; z −0,5), ou seja, **1,5 m para o lado e 0,5 m mais alto**. A janela de raio-X saiu 1,5 m ao lado da mira e por isso não pegou o inimigo que estava atrás. O Flash pela parede, mirado perto da ponta da parede, não pegou a parede.
- **Causa provável:** o tiro do item sai da posição da **câmera**, mas usa a direção que vem do **olho do personagem**. Em 3ª pessoa a câmera fica uns 4 m atrás e 1,3 m ao lado do personagem, então a linha do tiro passa ao lado do alvo.
- Screenshot: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_cura_3p.png` (a mira está em cima do aliado, a vida dele continua "40 / 100" e restam só 2 tiros).

### G3. O tablet (fumaça, bombardeio, teletransporte) abre o menu de Configurações e pausa o jogo (no PC)
- **O que fiz:** escolhi "Fumaça por mapa" (tecla I) e apertei H.
- **O que esperava:** só o mapa do tablet aparecer.
- **O que aconteceu:** junto com o tablet abre também a tela **Configurações**, e o jogo **fica pausado**. Depois de marcar e apertar Confirmar, a tela de Configurações continua aberta e o jogo continua pausado até a pessoa fechar o menu.
- **Causa provável:** o tablet solta o mouse preso (pointer lock). Quando o mouse é solto, o jogo entende que a pessoa quer pausar e abre as Configurações. O tablet não está na lista de telas que o jogo reconhece como abertas.
- Efeito extra: as bombas do bombardeio e as fumaças usam o relógio real, não o do jogo, então caem **mesmo com o jogo pausado**.
- Screenshots: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_tablet_pausa.png` e `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_apos_confirmar.png`.

### G4. O mapa do tablet aparece fora do lugar
- No mesmo screenshot (`ui_tablet_pausa.png`), o desenho do mapa fica grudado no **canto superior esquerdo da tela**, fora da caixinha "Fumaça por mapa / Confirmar / Fechar", que fica sozinha no meio.
- **Causa provável:** uma regra geral do style.css prende todo `canvas` na tela inteira (`canvas{position:fixed;inset:0}`), e o canvas do tablet não tem exceção para ela, como já têm o minimapa e o editor.
- Os cliques no mapa ainda caem no lugar certo, mas fica estranho e pode confundir.

### G5. Outros detalhes
- No topo da tela do Campo aparece o placar "Vermelho 0 × 0 · sem tempo · Você 0", que não faz sentido no treino.
- Os bonecos do Campo nunca morrem, então o item **Reviver** não tem como ser testado pelo jogador (veja o item 4).

---

## Detalhes por item

### Suporte

**1. Arma de cura: com problema (G2)**
- Pelo código: 5 tiros, cada tiro +10 no aliado (40 → 50 → 60 → 70 → 80 → 90). O 6º tiro não acontece porque a arma acaba. Um inimigo com 50 de vida continuou com 50 (não cura inimigo). OK.
- Pelo jeito normal (clique do mouse) em 3ª pessoa: **não acerta nunca** (G2).

**2. Barreira protetora: OK**
- Tamanho 3 m × 2 m, 600 de vida, 25 s de duração.
- Sem barreira, a AWM fez 999 de dano no boneco. Com a barreira na frente, a AWM foi bloqueada nos 4 disparos (0 acertos no boneco) e a barreira perdeu 120 por tiro (600 → 480 → 360 → 240), ou seja, cai com 5 tiros, como diz o texto. Uma rajada de 2,5 s de M4 também não passou (0 acertos) e a barreira caiu para 84. Ela sumiu sozinha no tempo certo.

**3. Estação de cura: com problema**
- Em você e num aliado "de verdade": cura certinho, uns 8 de vida por segundo, só dentro de 3 m, por 10 s. Não cura inimigo. Com um tiro de M4 ela é destruída (100 de vida).
- **Problema:** no **boneco aliado** do Campo ela **não cura**. Coloquei a estação a 1,3 m do aliado (40 de vida) e ele ficou com **40 durante os 10 s inteiros**. Só funciona se o aliado tiver levado um tiro de cura logo antes (aí foi 50 → 68 → 86 → 100), ou nos primeiros 5 s depois de entrar no Campo.
- **Causa provável:** o boneco aliado "volta" para a vida inicial (40) quando não está sendo curado. Ele só percebe que está sendo curado quando a vida sobe 1 ponto inteiro de uma vez, mas a estação cura aos pouquinhos (uns 0,3 por quadro). Então o boneco desfaz a cura a cada quadro. Isso combina com a reclamação "o boneco aliado sempre fica com metade da vida".

**4. Reviver: OK no teste forçado; não dá para testar no Campo**
- Os bonecos não morrem (o jogo os mantém vivos a cada quadro). Por isso, para testar, transformei um aliado em personagem normal e o matei.
- Perto do corpo (menos de 1,8 m), parado: ele voltou depois de **4,07 s** com **50** de vida. OK.
- Andar 1 m cancela. Levar 20 de dano cancela. Longe do corpo, o item nem começa. No Campo o item continua no inventário depois de cancelar. Tudo OK.
- **Problema de uso:** o jogador comum não tem como testar o Reviver no Campo. Sugestão: um botão de "boneco aliado morto" ou deixar o aliado morrer.

### General

**5. Caixa de velocidade: OK**
- A área de 3 m saiu 2,5 m à frente e durou 15 s. Você e o aliado dentro da área ganharam 3 s de bônus. O inimigo e o aliado longe não ganharam.
- Velocidade andando: normal 7,0 m/s, com a caixa 9,1 m/s (+30%). Certo.

**6. Fumaça por mapa: com problema (G3, G4)**
- O efeito funciona: 3 marcas viraram 3 fumaças nos lugares certos. Com só 1 marca, sobram 2 para depois. OK.
- Problemas: o menu de Configurações abre e pausa o jogo (G3) e o mapa aparece fora do lugar (G4).

**7. Bombardeio: com problema (G3, G4 e regra de dano)**
- Pelo tablet, clicando 3 vezes, ficam só 2 marcas. Certo.
- Aviso vermelho e depois 5 bombas em cada marca. O boneco inimigo na marca levou até 288 de dano somado (cada bomba dá até 70). OK.
- **Problema:** o texto diz "Machuca todo mundo", mas o **boneco aliado** na marca levou **0** de dano, e **você mesmo** no meio do bombardeio ficou com **100 de vida**. Ou o texto está errado, ou o fogo amigo do bombardeio não está ligado.
- O aviso de 3 s e as bombas usam o relógio real, não o do jogo (veja G3).

**8. Arma de portais: com problema (G2 e portal no chão)**
- Pelo código: o portal 1 na parede fina e o portal 2 na parede grossa ligaram. Você, o boneco inimigo e o boneco aliado passaram de A para B, e você também passou de B para A. Os portais fecharam em **59,6 s** (60 s). OK.
- **Problema 1:** em 3ª pessoa o portal sai uns 1,5 m ao lado da mira (G2).
- **Problema 2:** dá para criar portal no **chão**, mas ninguém consegue entrar nele: fiquei em cima e nada aconteceu. Ou o jogo não deixa pôr portal no chão, ou o portal no chão precisa funcionar.
- Detalhe: usar a arma de novo com os portais ainda abertos não cria um par novo. O 1º tiro novo só troca o 2º portal. No Campo isso confunde, porque o item não acaba.

### Atacante

**9. Sapatos: OK.** 5 s de bônus. Andando: normal 7,0 m/s, com os sapatos 9,45 m/s (+35%). A tecla H funciona.

**10. Super salto: OK.** Altura máxima de 8,5 m (o texto diz "até 9 m"). No ar o item não funciona ("Precisa estar no chão"). Pulando ao lado da plataforma de 8 m e andando para frente, subi nela (altura final 8,0).

**11. Marca de retorno: OK.** Marquei, andei 9 m e usei de novo: voltei para a marca. Sem usar de novo, a marca acaba em 8,0 s.

**12. Teletransporte: com problema (G3, G4); o efeito funciona**
- Escolhi um ponto a 12,6 m: depois de 1 s apareci lá. Ponto dentro da parede, ponto a 40 m e ponto em cima da plataforma de 8 m (outro andar) foram recusados com aviso, e o tablet abriu de novo. Certo.
- O problema é só o tablet (G3, G4).

### Auxiliador

**13. Flash pela parede: com problema leve (G2)**
- Tiro na parede fina: o boneco do outro lado **olhando** para a parede ficou cego por 2,6 s, e o boneco **de costas** não ficou cego. Você não ficou cego. OK.
- Na parede grossa (1,6 m) aparece "Parede grossa demais" e o item não é gasto. Tiro para o céu: o item não é gasto. OK.
- Em 3ª pessoa o tiro sai deslocado: mirando perto da ponta da parede, o tiro não pega a parede (G2).

**14. Janela de raio-X: com problema (G1, G2)**
- A detecção funciona: marcou o inimigo a 3 m atrás da parede e não marcou o inimigo a 15 m, o aliado, nem o inimigo fora do cone. A janela durou 6 s.
- Mas a marca vermelha **não aparece na tela** no Campo (G1). Em 3ª pessoa a janela sai 1,5 m ao lado da mira e pode errar o inimigo (G2).

**15. Drone: com problema (G1)**
- Começa com 7 s e 5 tiros. A câmera vai para o drone e seu corpo fica parado. A altura máxima é 5 m acima do chão (certo). Acabou sozinho depois dos 7 s. Atirei 7 vezes e só saíram 5 tiros. Apertar H de novo desliga. Tudo OK.
- O tiro do drone marcou o boneco inimigo, mas o vermelho não aparece no Campo (G1).

**16. Robô sentinela: com problema**
- **O que esperava:** marcar um inimigo a cada 3 s, até 3 marcas ou 10 s.
- **O que aconteceu:** marcou aos **0,6 s e aos 2,1 s**, ou seja, **a cada 1,5 s**, e acabou em **3,6 s** com as 3 marcas gastas. Sem inimigo à vista, durou os 10 s certos. Ele marca o inimigo mais perto que ele vê, inclusive atrás de você, e não marca quem está atrás da parede. Isso está certo.
- **Causa provável:** a espera entre as marcas é descontada **duas vezes** por quadro (uma na regra geral dos itens e outra na regra do robô), por isso anda no dobro da velocidade.
- A marca vermelha também não aparece no Campo (G1).

### Defensor

**17. Fios: OK**
- O 1º fio ficou à frente, com 6 m (3 m para cada lado, ou até a parede). O aliado passou e nada aconteceu. O inimigo passou, ficou cego por 2,6 s e o fio sumiu. A 2ª carga funcionou. Uma rajada de M4 no fio destruiu ele.
- Perto da parede fina, o fio parou na parede, como esperado.

**18. Torreta: OK**
- No chão, virada para frente, com 150 de vida. Inimigo a 8 m na frente: **2,9 tiros/s**, 12 de dano cada.
- Inimigo a 90° do lado: não atira. A 14,6 m atira, a 20,6 m não. Com você a 28 m da torreta, ela desliga (luz cinza). Não atira em aliado. Uma rajada de M4 destrói.
- O aviso vermelho dela não aparece no Campo (G1).

**19. Teletransportador fixo: OK.** Coloquei a máquina, andei uns 14 m e usei de novo: em 1,1 s voltei até ela e ela sumiu. A 55 m não deixa e a máquina continua lá.

**20. Pulseira da invisibilidade: OK.** Durou 4,1 s parado. Andar acaba, atirar acaba e só olhar em volta não acaba.

---

## Screenshots
- `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_cura_3p.png`: a mira em cima do aliado e a cura não acerta (G2).
- `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_tablet_pausa.png`: o tablet abre junto com as Configurações e o mapa fica fora do lugar (G3, G4).
- `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_apos_confirmar.png`: depois de confirmar, as Configurações continuam abertas e o jogo pausado (G3).
- `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/ui_itens.png`: a tela de escolher itens do Campo (tecla I).
- `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/sup_barreira.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/gen_fumacas.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/aux_drone_voando.png`, `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/atk_plataforma.png`: outras telas dos testes.

Scripts dos testes: `/tmp/claude-0/s/882502477861/scratchpad/qa_itens/` (t_sup2.js, t_gen2.js, t_atk.js, t_atk2.js, t_aux.js, t_def.js, t_extra.js, t_ui3.js, t_ui4.js; rodar com `node run2.js <arquivo> [passo]`).
