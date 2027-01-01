# Campo de treino, solo contra bots, colete e capacete, trocar de lado

## 1. Colete e capacete sumiram (mata-mata, X1)

**O que estava errado:** o colete e o capacete só apareciam na loja quando o modo tinha dinheiro. Em dezembro o mata-mata ficou "sem preço" (armas grátis), e o X1 já nasceu sem dinheiro. Como o colete só aparecia "se tem loja com dinheiro", ele sumiu desses modos. Não estava quebrado, só escondido. Ninguém nascia com colete: nem você, nem os bots.

**No Plante a Bomba estava certo.** O colete ($ 650) e o colete + capacete ($ 1000, ou $ 350 se você já tem o colete) continuam na coluna Equipamento da loja da rodada. Testei a compra: o dinheiro desce $ 650 e a proteção vai para 100 (foto 01).

**O que mudou:** nos modos sem dinheiro (mata-mata, todos contra todos, mata-mata estilo bomba, X1, todos contra todos até 6, capturar a bandeira, domínio, caça ao rei e o Campo) aparece na tela de armas um grupo novo, **"Proteção (grátis)"**, com 3 opções: Sem proteção, Colete, Colete + capacete (foto 02).
- Vale toda vez que você nasce.
- Os bots usam a mesma escolha que você, para ficar justo.
- Online, cada jogador escolhe a sua.
- Começa em "Sem proteção", então o equilíbrio das partidas fica igual ao de antes até você mudar.
- Zumbis nunca ganham colete.

## 2. Trocar de lado no mata-mata

- Na tela "Solo contra bots", os modos Mata-mata em equipe, Todos contra todos e Mata-mata estilo bomba agora têm **"Seu lado: Alien (vermelho) / Soldado (azul)"** (foto 04).
- Durante a partida contra bots, na tela de armas, aparece o botão **"⇄ Trocar de lado"** (foto 02).
  - No mata-mata em equipe você muda de time, e os bots se reorganizam.
  - Nos modos cada um por si você troca de personagem (soldado ↔ alien).
- Assim dá para treinar com as armas dos dois lados.
- O Campo continua com o botão Lado, que agora fica em Opções do treino.

## 3. Solo contra bots em todos os modos

- O botão **"Solo contra bots"** aparece em 3 lugares:
  - na tela Jogar do Plante a Bomba (foto 03);
  - na tela do X1;
  - na tela Jogar de Outros modos.
- Ele abre uma tela só, com **todos os modos**, o mapa e os **5 níveis de dificuldade** (Ultra fácil, Fácil, Médio, Difícil e Impossível). Os modos são: Plante a Bomba, Mata-mata em equipe, Todos contra todos, Mata-mata estilo bomba, Zumbis, Capturar a bandeira, Domínio, Caça ao rei, Infecção, X1 e Todos contra todos até 6.
- Antes, o Plante a Bomba de verdade contra bots não aparecia em nenhuma tela.
- A Sobrevivência continua só com amigos. Para treinar contra ondas de inimigos, use o modo Treino.
- Testei cada modo começando sozinho com bots: todos rodaram sem erro.

## 4. Campo de treino

### a) Opções do treino (uma tela só)
- A barra de cima do Campo agora tem poucos botões: **Treino ▴**, **⚙ Opções do treino (tecla O)**, **Comprar (B)**, **Itens (I)** e **🎯 Estande de tiro**.
- Em Opções do treino ficam todos os outros botões, separados em Você, Bonecos e Estande de tiro (fotos 10 e 11).
- Os botões que mexem no mapa (colocar boneco, remover…) fecham a tela sozinhos.
- A barra some quando uma tela está aberta. Antes ela ficava por cima da loja.

### b) Loja com abas (B ou botão Loja no celular)
- No Campo, a tela de armas tem abas em cima: **Principais, Pistolas, Corpo a corpo, Granadas, Proteção e Itens**. Tudo é grátis (fotos 05 a 09).
- O botão redondo "Loja" agora aparece no Campo também no celular.

### c) Estande de tiro (sala nova à direita de onde você nasce)
- Passe pela porta "ESTANDE DE TIRO", ou toque no botão 🎯, que leva você direto para lá.
- Tem balcão, faixa amarela, marcas de 10 a 40 m e uma placa no fundo.
- **4 botões para atirar** (foto 12):
  - **PLAY** começa (e, se atirar de novo, para);
  - **MODO** troca o treino;
  - **VELOCIDADE**: devagar, rápido ou ultra rápido;
  - **MENU** abre a tela com tudo (foto 13).
- Em cima dos botões tem um painel com o modo, a velocidade, o recorde e o último resultado.
- **Modos**, cada um com as suas opções guardadas:
  - **30 segundos**: quantos você derruba no tempo (15, 30 ou 60 s).
  - **30 bots**: em quanto tempo derruba todos (10, 20, 30 ou 50).
  - **Aparece e some**: o bot some sozinho. Quanto mais rápido, antes ele some. Se sumir, conta como erro.
  - **Bolinhas**: bolinhas no ar (pequena, média ou grande), paradas ou flutuando, e podem sumir sozinhas (foto 16).
- **Opções no MENU:**
  - alvos ao mesmo tempo (1, 2, 3 ou 5);
  - bots parados, andando ou correndo (de um lado para o outro);
  - vida do bot: 1 acerto, ou 100 com o dano de verdade da arma;
  - só vale na cabeça;
  - distância: perto, médio, longe ou misturado;
  - botão "Padrão deste modo".
- Antes de começar tem uma contagem 3, 2, 1. No alto da tela aparecem o relógio, o contador e a precisão (foto 14).
- **No fim** (foto 15) aparecem:
  - derrubados, erros, precisão, reação média e tempo;
  - o **recorde**, guardado no aparelho para cada modo e cada combinação de opções, com o aviso "NOVO RECORDE!".
- Os tiros nos botões e nos alvos usam o tiro normal do jogo: parede segura a bala e o espalhamento e o recuo valem.

## 5. Armas
Nada mudou no dano, no recuo ou nos preços das armas.

## Testes (Playwright)
- Plante a Bomba Véspera e Nácar (`modes.js bomba vespera/nacar 12`): fim da partida não apareceu antes da hora, sem erros.
- Mata-mata estilo bomba com esqueleto (`modes_rig.js mmb lua 12`): sem erros.
- Campo (`campo3.js`, com as teclas H e J): sem erros. O resultado foi igual ao do jogo antes da mudança.
- Solo com bots em cada modo (tdm, dm, zombi, ctf, dom, rei, infec, mmb, x1, ffa6): todos rodaram sem erro.
- Estande de tiro:
  - o PLAY começa o treino, o MODO e a VELOCIDADE trocam, e o MENU abre;
  - 10 bots derrubados com 100% de precisão, com resultado e recorde;
  - nas Bolinhas, 6 de 6 acertos;
  - no Aparece e some sem atirar, os 10 sumiram e contaram 10 erros, e o recorde não foi marcado.
- Loja do Campo: as abas funcionam no PC e no celular, e a proteção escolhida vale na hora. Colete na loja do Plante a Bomba: $ 650, proteção 100.
- Mata-mata:
  - o lado Soldado começa no time azul com o soldado;
  - Trocar de lado leva para o time vermelho com o alien;
  - a proteção vale para você e para os bots.
- Desempenho no Campo (perto de onde você nasce):
  - o estande fica escondido quando a câmera está longe da porta, então só entram 7 peças a mais (chão e paredes da sala nova);
  - o tempo por quadro ficou igual ao de antes (a medida varia muito neste computador de teste).
  - Os alvos vêm de uma reserva: nada novo é criado a cada quadro.
- Nenhum erro no console em todos os testes.
- Os scripts estão em `relatorios/campo_solo/testes/` (porta 8116).

## O que ficou para depois
- Os botões do estande ficam à esquerda do balcão. No celular é preciso virar um pouco para mirar neles, mas dá para usar o MENU e o botão 🎯 pela barra.
- Os bots-alvo são bonecos-robô simples, feitos de caixas. Dá para trocar por um modelo da Tripo depois.
- Ainda não há ranking online do estande: o recorde fica só no aparelho.
