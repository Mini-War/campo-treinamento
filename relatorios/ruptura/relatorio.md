# Ruptura: relatório

Mapa novo de **Plante a Bomba**, montado a partir da especificação do ChatGPT (`Ruptura_V8.json`, versão 8.1). Ele junta a Véspera (nave dos soldados) e o Nácar (nave alienígena), as duas destruídas, com fragmentos flutuando no vazio entre elas.

- **Ataque:** aliens, que nascem no Motor do Nácar.
- **Defesa:** soldados, que nascem na Brecha da Véspera.
- **Alvos:** A no Motor da Véspera (2º andar), B no fragmento central e C no Hangar do Nácar.

## Onde está

| O quê | Arquivo |
|---|---|
| Especificação usada | `tools/ruptura/Ruptura_V8.json` (cópia do Drive) |
| Gerador dos dados (rode de novo se o JSON mudar) | `python3 tools/ruptura/gerar_ruptura.py` |
| Dados gerados (não editar à mão) | `js/ruptura_data.js` |
| Texturas da Véspera tiradas do `vespera.glb` pelo gerador | `img/ruptura/Vesp_*.jpg` |
| Código do mapa | `js/game.js`: bloco "Ruptura" (`buildRuptura`, `rupTick`, `rupNav`, `rupFall`…) |
| Testes | `tools/ruptura/testes/` (colisão, funcional, fotos, partida acelerada) |
| Lista de arte para o ChatGPT | `relatorios/ruptura/pedidos_arte.md` |

Ele aparece em **Plante a bomba** e em **Treino (mata-mata estilo bomba)**, com o nome "Ruptura" (`MAPS`, `MODEMAPS.bomba`, `MODEMAPS.mmb`, `BIGMAP`).

## O que foi feito

### Construção a partir do JSON

**Pisos**
- São os polígonos de verdade, com furos.
- A colisão é uma grade de 0,25 m montada no sistema de cada camada.
- As camadas da Véspera (V1, V2, D1) estão giradas 45°. A grade delas é feita no eixo da própria planta e cada caixa vira uma caixa girada no jogo, então não aparecem degraus nas diagonais.
- Os fragmentos (B, K1, K2) e as rochas (R1–R4) são ilhas sobre o vazio, com espessura.

**Paredes**
- São os 523 trechos de `paredes_e_bordas`, cada um extrudado **para fora** do piso, com a espessura e a altura do JSON.
- Os tipos `rasgo`, `vazio`, `transicao`, `rampa`, `salto_*` e `varanda` ficam abertos.
- `sob_ceu` tem 4,22 m. O `escudo` (selo do Nácar) é uma parede de energia transparente.

**Tetos**
- Nácar a 9 m.
- Véspera: laje de 4,70 a 8 m entre os andares (como na Véspera original) e teto do 2º andar a 12,7 m.
- O teto não serve de chão para os bots e impede granada por cima das paredes.

**Coberturas**
- São as 63 do JSON, mais as 4 paredes internas do Plasma.
- Retângulos viram uma caixa exata. As outras formas (rochas, caixas octogonais) usam uma grade de 0,1 m.
- O desenho é o mesmo polígono extrudado.

**Céus do Nácar (HM, HH e HA)**
- Plataformas a 4,5 m e rampas em degraus de 0,15 m, com a superfície lisa por cima.
- Corrimão com colisão até 1,45 m, para não dar para pular. O vidro do corrimão vai até essa altura, então ele não é invisível.
- Ficam abertos a queda (2,2 m) e a escada.

**Escadas H1 e H3**
- 15 degraus de 0,30 m, do chão até a borda da plataforma.
- A H3 fica travada na preparação pela barreira NC1.

**Escada helicoidal E2**
- 2 voltas, 48 degraus de 0,167 m e mastro no centro.
- Furo de 1,95 m na laje. Perto do furo a laje usa uma grade mais fina, para a borda ficar igual ao desenho.

**Poço X1**
- Recorte de 6 × 6 m.
- 8 apoios nas alturas do JSON (1; 1,8; 2,5; 3,4; 4,3; 5,2; 6,1; 7,05), em volta do poço, sem um ficar em cima do outro. Do último apoio se sobe para o piso do 2º andar (8 m).

**Duto D1**
- Duto fechado a −3,1 m, com as duas grelhas de 1,5 m no piso da Véspera.
- Para descer, é só andar no buraco. Para subir, é só pular embaixo da grelha, do mesmo jeito que na Véspera.

### Regras de rodada

**Preparação**
- As 13 barreiras do JSON são transparentes (vermelha para os aliens, verde para os soldados).
- Elas seguram jogador, tiro e granada, mas não tapam a visão.
- Somem na largada, junto com o temporizador do jogo.

**Portais**
- **P1** (Leste → curva da Pista) é só de ida.
- **P2** (Long ↔ Plasma) vai e volta.
- Os dois são ovais na parede e funcionam por contato, sem botão.
- Na preparação, P1 é só da defesa e P2 só do ataque. Depois, os dois servem para todos.
- Depois de passar, o portal de chegada só volta a funcionar quando o jogador sai de perto dele, para não ter teletransporte em cadeia.

**Varanda**
- **Tábuas:** imunes na preparação. Depois da largada, 3 tiros quebram. O metal em volta continua.
- **Passagem:** tem 1,35 m de altura, então só passa agachado.
- **Abertura para o B:**
  - Mureta de 14 trechos com as alturas do JSON.
  - Grade de energia por cima, que segura a pessoa, mas deixa passar a mira e a bala.
- **Botão:**
  - Aparece "Ligar campo" para qualquer jogador vivo, depois da largada, a até 1,8 m e com visão direta do botão.
  - Liga o campo transparente na abertura, que segura tiro e granada nos dois sentidos, mas não tapa a visão.
  - Uma vez por rodada. Volta ao normal na rodada seguinte.
- **Online:** a quebra das tábuas e o campo vão para todos pela mensagem `rup`.

**Alvos**
- A, B e C com o raio do JSON (B e C com no mínimo 2,5 m, para dar para plantar).
- Se a bomba explodir no C, os 2 interceptores dos soldados viram destroços. Eles voltam inteiros na rodada seguinte.

**Queda no vazio**
- Abaixo de Y −5, na rodada, elimina o jogador.
- Se ele estava com a bomba, ela fica no último chão seguro.
- Na preparação, o soldado volta para a Oficina e o alien volta para o Motor.

**Nascimentos:** 5 aliens no Motor e 5 soldados na Brecha, do JSON.

### Bots

Tudo isto entra na navegação: rampas, escadas, caracol, grelhas do D1, saltos da travessia (N ↔ K1 ↔ B ↔ K2 ↔ V1), mirante R1–R4 e apoios do X1. O teste confirmou que A, B e C são alcançáveis a partir dos dois nascimentos.

- **Saltos:** nos saltos do caminho, o bot faz um pulo guiado até o outro lado.
- **Beira do vazio:** o bot não anda nem desvia para o vazio (nem atirando).
- **Ataque e defesa:** na partida acelerada, os bots atacaram, plantaram no C, os defensores foram até lá e desarmaram. Nas outras rodadas, eles atacaram pelo B (travessia) e pelo A.
- **Portais e varanda:** os bots não usam portais nem a varanda (só os jogadores).

## O que foi simplificado

**Construção**
- **Interceptores:** são feitos de caixas, com o desenho e a colisão iguais. O caça da folha do Nácar (A04) tinha muitas partes finas e a colisão medida nele deixava "paredes invisíveis" nas asas, então ficou o substituto até chegar o modelo M01.
- **Portas automáticas de correr:** ficam como passagem livre. O JSON pede "manter passagem livre".
- **Áreas por time na preparação:** quem limita são as 13 barreiras. Não há uma segunda checagem de "área" por cima.
- **Casco, blindagem e detritos distantes:** não foram desenhados, porque são só cenário. A maquete `Ruptura_V8.glb` não foi usada no jogo (a escala veio do próprio JSON).
- **Apoios do X1 e mirante:** na prática, sobe-se pulando e escalando a borda (o "subir na borda" do jogo, até 1,4 m).

**Regras e partida**
- **Passagem agachada da varanda:** o jogador precisa apertar agachar antes de entrar. Em pé, o batente segura.
- **Campo do botão online:** quem aperta liga na hora e avisa os outros. Não há trava "atômica" no servidor (o jogo não tem servidor; o anfitrião repassa).
- **Critérios de playtest da especificação:** cronometrar a chegada aos pontos, contar as entradas, tiro de R4 só no B etc. Precisam de partida de gente. Os bots e os testes automáticos só conferem que os caminhos existem.

## Relatório de colisão

O teste anda com a **cápsula real do jogador** (a função de movimento do próprio jogo).

**O que ele mede**
- Em cerca de 1.900 pontos andáveis do mapa, ele compara a colisão com o desenho em 8 direções, na altura do joelho e do peito.
- Isso dá uns 30 mil raios por rodada de teste.
- Também confere a altura do chão, lugares de ficar preso (a cápsula tenta sair em 8 direções), saltos, escadas, caracol, rampas, grelhas, queda, barreiras e portais.

### Rodadas de teste e correções

**1ª rodada**

| Problema | Quantos | Causa |
|---|---|---|
| Parede invisível | 142 | Caças do C (colisão maior que o desenho) e quinas de rochas |
| Desenho sem colisão | 25 | Botão da varanda sem colisão, tampo das plataformas cobrindo a rampa, anel dos portais (enfeite) |

Corrigido:
- Caças refeitos com desenho igual à colisão.
- Botão com colisão.
- Tampo das plataformas desenhado pelas próprias caixas.
- Rampa lisa 7 cm mais baixa.
- Grade da varanda mais visível.

**2ª rodada**
- 70 paredes invisíveis, todas nos caças (modelo da folha).
- Corrigido: troca pelo caça de caixas.

**3ª rodada**
- 1 chão diferente na borda do furo do caracol (era o nome "VAPOR" pintado em cima do furo).
- Corrigido: nome mudado de lugar e laje mais fina perto do furo.

**Funcionais**
- Bots caíam no vazio nos saltos da travessia.
- Corrigido: pulo guiado e trava de beira.

### Resultado final

| Item | Resultado |
|---|---|
| Paredes invisíveis | 0 |
| Paredes desenhadas sem colisão | 0 |
| Chão mais alto ou mais baixo que o desenho | 0 |
| Lugares de ficar preso | 0 (933 pontos testados) |
| Saltos da especificação (ida e volta) | 19 de 19. N↔K1, K1↔B, B↔K2 e K2↔V1 em ~0,6 s. N→R1→R2→R3→R4. Os 8 apoios do X1 até o 2º andar. |
| Escadas H1 e H3 | Sobem até 4,5 e descem até 0 |
| Rampas H1, H2 e H3 | Sobem até 4,5 |
| Caracol E2 | Sobe de 0 a 8 e desce de 8 a 0 |
| Grelhas do D1 | Descem até −3,1 e sobem de volta para 0 |
| Queda no vazio | O jogador morre ao passar de −5 na rodada |
| Barreiras na preparação | 14 trechos ativos. Ninguém atravessa, o tiro para nelas e a visão passa. Na largada: 0 ativas e 0 visíveis. |
| Portais | P1, P2 e P2 volta levam ao destino sem ficar preso. Na preparação, o ataque não passa pelo P1 e passa pelo P2. |
| Varanda | Fechada antes. Quebra com 3 tiros. Agachado passa. O botão liga o campo, o tiro para no campo e a visão passa. A mureta segura o pulo. O botão some depois de usado. |
| Caminhos dos bots | A, B e C alcançáveis do ataque e da defesa. As 19 ligações estão no mapa principal. |

O único "chão sem ligação" que sobra no teste é o topo de caixas, rochas e caças. Lá só se chega pulando ou escalando, e não é lugar de ficar preso.

### Testes dos outros modos

| Teste | Resultado |
|---|---|
| `modes.js bomba vespera 12` | end shown false ERR [] |
| `modes.js bomba nacar 12` | end shown false ERR [] |
| `modes_rig.js mmb lua 12` | end shown false ERR [] |
| `modes_rig.js mmb ruptura 12` | end shown false ERR [] |
| `campo3.js` | ERROS [] |

## Fotos

| Foto | O que mostra |
|---|---|
| `vista_de_cima.jpg` | O mapa inteiro, sem teto |
| `alvo_A.jpg`, `alvo_B.jpg`, `alvo_C.jpg` | Os três alvos |
| `varanda.jpg` | Tábuas inteiras |
| `varanda_quebrada.jpg` | Tábuas quebradas |
| `varanda_mira_B.jpg` | Mureta e grade, com o B lá embaixo |
| `portal_P1.jpg`, `portal_P2.jpg` | Os dois portais |
| `preparacao.jpg` | Barreira Long-Plasma |
| `preparacao_B.jpg` | Barreira BN |
| `travessia_B.jpg`, `mirante.jpg`, `poco_X1.jpg`, `caracol_E2.jpg` | Saltos e subidas |
