# Bots v2: 5 níveis, táticas, plano do Plante a Bomba e granada com força

## 1. Os 5 níveis

Na tela "Partida contra bots" (é a mesma tela para Plante a Bomba, treino, X1 contra bot e os outros modos, no PC e no celular), a linha **Dificuldade dos bots** agora tem 5 botões: **Ultra fácil, Fácil, Médio, Difícil, Impossível**. Embaixo aparece uma frase explicando o nível escolhido.

![tela](tela_dificuldade.jpg)

Quem já tinha escolhido Fácil, Médio ou Difícil continua com o mesmo nível. Uma escolha antiga que não valha mais vira Médio.

| | Ultra fácil | Fácil | Médio | Difícil | Impossível |
|---|---|---|---|---|---|
| Tempo para reagir | 0,95 a 1,5 s | 0,6 a 1 s | 0,35 a 0,7 s | 0,16 a 0,32 s | 0,12 a 0,2 s |
| Erro da mira | muito grande | grande | médio | pequeno | muito pequeno |
| Mira atrasada em quem anda | 0,38 s | 0,26 s | 0,15 s | 0,07 s | 0,03 s |
| Velocidade para virar | lenta | lenta | normal | rápida | rápida (sem virar 180° na hora) |
| Controle de rajada | ruim, atira um pouco e para | ruim, atira e para | médio | bom | muito bom |
| Andar | 22% mais devagar | 10% mais devagar | normal | normal | normal |
| Esconder (cobertura) | não | às vezes | metade das vezes | quase sempre | sempre |
| Espiar da cobertura | não | não | às vezes | sim | sim |
| Abaixado depois de bala perto | 2,4 s | 1,7 s | 1,1 s | 0,7 s | 0,4 s |
| Lembra onde viu o inimigo | 3 s | 5 s | 8 s | 10 s | 12 s |
| Quantos atiram no mesmo alvo | 1 | 1 | 2 | 2 | 2 |
| Flanco (um dá a volta) | não | não | às vezes | quase sempre | sempre que dá |
| Avisa o time onde está o inimigo | não | não | não | sim | sim |
| Plante a Bomba | antigo | antigo | mesmo bombe e posições | plano com flash/fumaça | plano completo (com espreita, raio-X, rotação de quase todos) |

Nenhum nível enxerga através da parede. O bot só sabe onde você está quando: te vê, ouve seu tiro ou seus passos (correndo perto), um colega avisa (Difícil e Impossível), ou um item do time mostra (raio-X, sentinela, drone). Esses itens são os mesmos que o jogador pode usar.

## 2. As táticas (as 6 ideias do vídeo)

1. **Cobertura**: com pouca vida, recarregando, abaixado por bala perto, ou contra 2 ou mais inimigos, o bot procura um lugar perto que o inimigo não enxerga e corre para lá.
2. **Espiar**: escondido, ele espera um pouco, volta para onde estava, atira por menos de 1 segundo e se esconde de novo (até 3 vezes). Como ele já vem mirando, reage um pouco mais rápido nessa hora.
3. **Supressão**: quando uma bala passa a menos de 1,8 m dele, ele se abaixa, para de avançar e erra mais por um tempo (menos tempo nos níveis altos). Vale também para tiros de jogador online, porque o anfitrião calcula.
4. **Última posição vista**: se você some, ele vai até onde te viu por último, chega mirando para esse lugar e procura em volta por 3 a 5 s. Ele não sabe onde você está de verdade. Nos níveis baixos, sem pista, ele só vai para a sua região "por alto" (±14 m). Antes, os níveis baixos iam direto onde você estava.
5. **Fichas de ataque**: num grupo, só 1 ou 2 bots atiram no mesmo alvo ao mesmo tempo. Os outros esperam, andam devagar ou dão a volta. Se alguém atira nele ou chega muito perto (menos de 7 m), ele se defende.
6. **Flanco**: quem está sem ficha pode escolher um ponto do lado do alvo (8 a 13 m) e ir por um caminho que evita a linha de tiro dos colegas (o caminho ganha um custo extra perto dessa linha). No caminho ele não fica atirando de longe.

Medido em 90 s de mata-mata em equipe na Neve, com 9 bots (contagem de vezes):

| | cobertura | espiar | flanco | esperou a ficha | supressão | foi à última posição | procura | aviso ao time |
|---|---|---|---|---|---|---|---|---|
| Ultra fácil | 0 | 0 | 0 | 122 | 77 | 13 | 0 | 0 |
| Fácil | 1 | 0 | 0 | 126 | 85 | 50 | 0 | 0 |
| Médio | 49 | 8 | 19 | 27 | 127 | 105 | 0 | 0 |
| Difícil | 42 | 8 | 12 | 13 | 104 | 148 | 8 | 37 |
| Impossível | 55 | 11 | 13 | 19 | 195 | 160 | 4 | 41 |

### Duelo 1 contra 1 (bot do nível contra um bot Médio, 5 minutos no Prédio)

| Nível testado | abates | mortes | acerto dos tiros | dano por segundo |
|---|---|---|---|---|
| Ultra fácil | 1 | 17 | 5% | 3,5 |
| Fácil | 3 | 22 | 18% | 5,9 |
| Médio | 14 | 14 | 53% | 16 |
| Difícil | 25 | 7 | 46% | 19,5 |
| Impossível | 30 | 5 | 73% | 31,7 |

O Ultra fácil quase não acerta. Um iniciante consegue ganhar dele. O Impossível ganha do Médio com folga, mas ainda erra, demora 0,12 a 0,2 s para reagir e não vira 180° na hora.

## 3. Plante a Bomba: estratégia do time

![Kepler](estrategia_kepler.jpg)

*Kepler, Impossível. Vermelho é o ataque, azul é a defesa. O ataque foi junto para o A e jogou flash (bolinha branca) antes de entrar. A defesa que estava no B rodou para o A depois que alguém chamou.*

**Pontos táticos de cada mapa**: o jogo calcula sozinho, pelos caminhos do mapa, as entradas de cada bombe. Para cada entrada ele marca 3 pontos:
- **S**: ponto de espera, 19 m antes do bombe.
- **E**: a entrada, 11 m antes.
- **H**: onde a defesa segura, 4,5 m dentro, olhando para a entrada.

Isso vale para Véspera, Nácar, Kepler, Ruptura, Base Lunar, Represa, Metrô, Castelo e para o "Meu mapa". Também existe uma tabela `TACT` por mapa. Com ela dá para ignorar uma entrada ruim ou escolher à mão o lugar exato do flash e da fumaça em cada bombe. Hoje ela está vazia: todos os mapas usam os pontos calculados.

**Ataque (o plano da rodada)**: no começo de cada rodada o time combina:
- **Qual bombe**: no Difícil e no Impossível, se perderam a rodada anterior nesse bombe, 75% das vezes trocam de bombe.
- **Qual rota**: com 4 ou mais atacantes e 2 ou mais entradas, o time se divide em duas rotas.
- **Quem faz o quê**: quem tem flash joga flash, quem tem fumaça joga fumaça, quem tem raio-X ou flash pela parede usa o item, e o resto entra. No Impossível, um bot fica de **espreita** perto do outro bombe.

A rodada segue assim:
1. Todos vão para o ponto de espera (S) da sua rota e ficam ali olhando para a entrada.
2. Quando todos chegam (ou 8 a 10 s depois do primeiro chegar, ou 45 s depois do começo da rodada), começa a **execução**:
   - o flash vai no ponto onde a defesa segura;
   - a fumaça vai na outra entrada, para cortar quem vem de lá;
   - o raio-X é disparado na direção do bombe.
3. Quem entra espera o flash estourar (cerca de 2,4 s) e só então todos correm juntos. Quem está com a bomba vai direto plantar.
4. Com a bomba plantada, cada atacante vai para um ponto perto do bombe e fica olhando para as entradas por onde a defesa volta (pós-plantio).

**Defesa**:
- Cada bot segura um ponto (H) de uma entrada, com os bots divididos entre os bombes (isso já existia).
- **Chamada**: quando um defensor vê o ataque perto de um bombe (com a bomba, ou 2 vezes), ele avisa o time.
- **Rotação**: no Difícil, metade do time roda para o bombe chamado. No Impossível, fica só 1 em cada outro bombe.
- **Retomada** (Difícil e Impossível): com a bomba plantada, eles se juntam na entrada mais perto e entram juntos quando há 2 bots ali (ou quando o tempo aperta). Ao chegar a 20 m da bomba, jogam flash nela.

**Compras**: no Difícil e no Impossível os bots compram primeiro o que o plano usa. No ataque é flash, depois fumaça, depois explosiva. Na defesa é flash, depois explosiva. Os itens preferidos são raio-X e flash pela parede no ataque, e fios e torreta na defesa. Os preços e limites são os mesmos do jogador, e o bot não ganha nada que você não possa ter.

Registro de uma rodada no Nácar (Impossível):
```
PLANO bombe C · 2 entradas · Rex:flash/rota0 Luna:fumaca+raiox/rota0 Tanque:flash/rota1 Zeca:espreita/rota0
EXECUÇÃO no bombe C (2/2 prontos)
Bot Rex | granada flash força 0.30 · flash antes de entrar (bombe C)
Bot Luna | raio-X antes de entrar
```

Fotos de cima (as letras mostram onde cada coisa aconteceu: C = cobertura, P = espiou, F = flanco, R = rotação):

![Véspera](estrategia_vespera.jpg)
![Nácar](estrategia_nacar.jpg)
![Ruptura](estrategia_ruptura.jpg)

Os outros modos (mata-mata, todos contra todos, Mata-mata estilo bomba, zumbis, X1 contra bot, bandeira, dominação) usam as táticas gerais da parte 2. O plano de rodada só existe no Plante a Bomba.

## 4. Granada

### Toque e segurar
- **Só um toque** no botão da granada: ela cai perto, a uns 9 m mirando um pouco para cima (bem menos se mirar reto).
- **Segurando**: aparece uma **barrinha de força** embaixo da mira (verde, amarelo, laranja), junto com a linha do caminho que já existia. Ela enche em cerca de 1 s. Quanto mais cheia, mais longe a granada vai.
- Funciona igual no celular (botão da granada), no teclado (G) e no controle (LB).

![barra](barra_forca_granada.jpg)

Distância máxima medida (mirando 25° para cima, na direção mais aberta do mapa):

| | toque | metade | cheio | cheio + Lançador | antes |
|---|---|---|---|---|---|
| Praia / Nácar (aberto) | 9 m | 22,6 m | **50,7 m** | **61,8 m** | 19,1 m (com Lançador 40,5 m) |
| Véspera (fechado) | 9 m | 14,9 m | 19,6 m | 18,7 m | 12,7 m |

A granada que vai longe tem o pavio um pouco maior (até cerca de 0,8 s a mais) para não explodir no ar. Os bots também escolhem a força: perto usam pouca força, longe seguram até encher.

### "O lançador de granada da pistola sumiu?"
Sumiu mesmo. A antiga "Pistola de granada" (`granadeira`) saiu da loja quando entraram as armas novas e virou o equipamento **Lançador**. O Lançador está na loja do Plante a Bomba, coluna 5 "Equipamento", por $ 250, e aparece com o ícone da pistola de granada. Ele agora funciona assim: quando você segura a granada até encher a barra, ela sai pelo lançador (com o som dele) e vai **cerca de 50% mais longe**. A descrição na loja foi atualizada. Deixei assim porque a granada segurada já vai muito mais longe que antes. Voltar com a arma separada deixaria duas coisas fazendo o mesmo.

### Quique na parede (o problema dos flashes "voltando")
Antes, quando a granada batia numa parede reta, ela **voltava pelo mesmo caminho**. Em parede fina e rápida, ela às vezes **atravessava**. E no chão ela **parava de repente**.

Agora:
- a granada anda pelo segmento do movimento com um raio e não atravessa mais parede fina;
- na batida ela **reflete no plano da parede** (o ângulo de entrada é igual ao de saída), perdendo parte da força. Isso vale para parede reta, parede girada (usa a direção da face girada), chão, rampa, teto e terreno;
- no chão, quando quase não quica mais, ela **rola e para aos poucos**.

Teste: duas salas A e B com uma parede no meio e um vão. A granada é jogada na parede de lado:

| | parede reta | parede girada 45° | parede fina, granada a 45 m/s | rolar no chão |
|---|---|---|---|---|
| Antes | voltou para a sala A | ficou na sala A | **atravessou** | parou |
| Agora | **entrou na sala B** | **entrou na sala B** | quicou de volta | rolou e parou |

![quique novo](granada_quique_novo.jpg)

## 5. Desempenho e segurança
- As contas novas só rodam quando algo dispara e têm tempo de espera: a busca de cobertura no máximo a cada 3 s por bot, o flanco a cada 6 a 18 s, o aviso ao time a cada 1,5 s. A conta da granada do bot só roda quando ele vai jogar.
- Com 9 bots: cerca de 0,28 ms por quadro de jogo, contra 0,25 ms antes (medido com o jogo rodando sem desenhar, a 30 quadros por segundo).
- Online: só o anfitrião roda os bots e o plano, igual antes. A força da granada vai junto com o arremesso na rede. Uma versão antiga do jogo do outro lado também funciona: ela só usa o pavio padrão. Os jogadores online não mudam em nada.
- Os testes de sempre passaram sem erros: `modes.js bomba vespera 12`, `modes.js bomba nacar 12`, `modes_rig.js mmb lua 12` e `campo3.js`. Também testei mata-mata, todos contra todos, X1, zumbis, Mata-mata estilo bomba, bandeira e dominação em todos os níveis, sem erro no console.

## 6. O que ficou simples
- Os pontos táticos são calculados pelos caminhos. Em mapas de vários andares (Véspera) ou com bombes no caminho de outro (Ruptura), alguns pontos de espera podem ficar estranhos. A tabela `TACT` existe para corrigir isso à mão, mas ainda está vazia.
- O bot ouve passos de forma simples: quem está correndo em pé a menos de 16 m (o valor muda com o nível), com erro de ±1,5 m.
- O flanco escolhe um ponto ao lado e um caminho que evita a linha de tiro, mas não sabe se o ponto em si é visível.
- O plano usa flash, fumaça, raio-X e flash pela parede. Drone, fumaça por mapa e bombardeio ainda não são usados pelos bots.
- O espreita fica no ponto de espera do outro bombe e só volta depois que a bomba é plantada.

## 7. Testes (pasta `testes/`)
- `bank.js`: granada quicando (parede reta, parede girada, parede fina, rolar) e a foto de cima.
- `dist.js`: distância do toque, da metade, do cheio e do Lançador.
- `duel.js`: duelo de cada nível contra o Médio.
- `quick.js`: partida rápida de bots contra bots com a contagem das táticas.
- `tview.js`: foto de cima da estratégia no Plante a Bomba.
- `raiox.js`: confere o plano com raio-X, flash e fumaça.
- `perf.js`: custo por quadro.
