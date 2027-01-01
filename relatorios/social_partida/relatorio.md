# Social na partida: nomes, chat, emojis e foto de perfil

O código novo fica quase todo em `js/social.js`. No `js/game.js` só entraram ganchos pequenos.

## 1. Nomes em cima dos bonecos (não entregam mais quem está escondido)
- **Inimigo:** o nome só aparece quando você põe a mira em cima dele e não tem parede no meio. Ele some meio segundo depois que a mira sai. É igual ao Valorant.
- **Inimigo atrás de parede ou de muro baixo:** o nome nunca aparece.
- **Aliado:** o nome aparece pequeno e pode ser visto através da parede. Isso vale só para aliado.
- **Todos contra todos e X1:** todo mundo é inimigo, então o nome só aparece com a mira em cima.
- **Assistindo depois de morrer:** vale a mesma regra, olhando pela câmera de quem você assiste. O nome do jogador que você está assistindo fica escondido.
- **Bonecos do Campo de treino:** continuam com a placa de vida deles, sem mudança.
- Fotos:
  - `tags_parede_antes.jpg`: versão antiga.
  - `tags_parede_depois.jpg`: o inimigo está atrás da parede e o nome não aparece. O nome do aliado "Bot Rex" aparece pequeno através da parede.
  - `tags_mira_depois.jpg`: com o inimigo na mira e sem parede no meio, o nome aparece.

## 2. Chat na partida ("Time" e "Todos")
- **No PC:**
  - **Enter** abre a caixa para escrever.
  - **Tab** troca entre Time e Todos.
  - **Enter** de novo envia. **Esc** fecha.
  - **V** abre as mensagens prontas. Aí as teclas **1 a 8** mandam a mensagem, e você continua andando.
  - No modo offline o V continua sendo "olhar em volta".
  - Todas essas teclas podem ser trocadas em Configurações → Teclas ("Chat escrito" e "Chat rápido").
- **No celular:** embaixo do minimapa tem um botão de balão. Ele abre a caixa com as abas Time/Todos, o campo de texto e 8 mensagens prontas: Vamos A, Vamos B, Preciso de ajuda, Boa!, Recuar, Obrigado, Cuidado!, Vem comigo!
- **Online:** a mensagem do "Time" só chega para o seu time. O anfitrião só repassa para quem é do mesmo time, e quem recebe confere de novo. Foi testado com 3 jogadores: o do outro time não recebeu a mensagem do Time.
- **Sem spam:** no máximo 4 mensagens a cada 6 segundos. Se passar disso, aparece "Calma! Espere um pouco…".
- **Filtro de palavrões em pt-BR:** lista curta. A palavra vira `*****` e o filtro também pega variações como "p0rra" e "porrá".
- **Configurações → "Chat na partida":** Time e Todos / Só do meu time / Desligado.
- **Bots:** de vez em quando, bem raro, mandam "Cuidado!" ou "Preciso de ajuda" para o time, ou um emoji depois de matar alguém.
- Fotos: `chat_pc.jpg` e `chat_cel.jpg`.

## 3. Emojis
- **No PC:** segure **U**, mova o mouse para o emoji e solte (ou clique). Um toque rápido no U manda o último emoji usado.
- **No celular:** o botão de carinha embaixo do minimapa abre a roda. É só tocar no emoji.
- O emoji aparece grande em cima do boneco por 2,5 segundos, com uma animação de "pulo", e todo mundo da sala vê. Também aparece uma linha pequena no chat.
- **Depois de um abate:** por 3 segundos aparece uma barrinha.
  - No celular ela mostra 3 emojis para tocar, e o botão de emoji pisca.
  - No PC ela avisa "Aperte U para mandar um emoji".
- **8 emojis grátis**, desenhados no próprio jogo em estilo cartoon, iguais em qualquer celular: Feliz, Risada, Estiloso, Bravo, Chorando, Coração, Caveira e GG.
- **Para a loja no futuro:** cada emoji é um item no mesmo formato do catálogo único da loja (`{id, tipo:'emote', nome, raridade, preco, moeda, gratis}`, moeda '' = grátis) e a lista está em `window.MW_EMOTES`. Um emoji pago é liberado quando o id dele entra em `P.own.emote`.
- O balão de emoji respeita as paredes: não aparece através delas.
- Fotos: `roda_pc.jpg`, `roda_cel.jpg` e `emoji_visto_pelo_outro.jpg` (o Caio mandou o emoji e a Ana vê o balão em cima dele).

## 4. Foto de perfil
- A foto de perfil (o personagem escolhido no Perfil) agora aparece pequena no placar (Tab), nos abates (quem matou e quem morreu) e nas mensagens do chat.
- Online, a foto de cada jogador vai junto com os dados do boneco.
- Também ficou pronto o campo para moldura comprável no futuro (`P.avf`). Por enquanto é só o dado. Quando ele existir, a foto ganha uma borda dourada.

## Testes
- **Online com 3 navegadores (servidor PeerJS local):**
  - Ana e Beto no Vermelho, Caio no Azul.
  - A mensagem do Time da Ana só apareceu para o Beto. A mensagem "Todos" apareceu para os dois.
  - O "Vamos B" do Caio no time dele não chegou na Ana nem no Beto.
  - O emoji do Caio apareceu para a Ana e o Beto.
  - O filtro trocou o palavrão por *****.
  - O anti-spam segurou 8 mensagens seguidas.
  - Nenhum erro.
- **Nomes:** inimigo atrás da parede ficou sem nome, aliado atrás da parede com nome, inimigo na mira com nome, fora da mira sem nome. No "Todos contra todos" não apareceu nenhum nome de longe, nem assistindo depois de morrer.
- **Regressão:**
  - `modes.js bomba vespera 12` → end shown false ERR [].
  - `modes.js bomba nacar 12` → end shown false ERR [].
  - `modes_rig.js mmb lua 12` → end shown false ERR [].
  - `campo3.js` → ERROS []. O script antigo usava as teclas N/U; troquei para H/J, que são as teclas padrão atuais do Campo.
- **Desempenho:** a checagem de nomes roda 10 vezes por segundo, não a cada quadro, e só olha a parede de quem está perto da mira. Nenhum objeto novo é criado por quadro.
- Os scripts de teste estão em `relatorios/social_partida/teste/`.

## O que não foi feito
- Emojis e molduras à venda na loja. O formato dos dados já está pronto, falta a loja mostrar.
- Chat no lobby (antes de começar) e na tela de renascer.
- Foto do caso "muro baixo" (antes e depois): não achei um lugar bom no mapa para fotografar. A regra funciona igual, porque o nome do inimigo só aparece se a mira enxergar o corpo dele.
