# Tutorial da primeira vez e presente de boas-vindas

**A jogabilidade não mudou.** Armas, dano, velocidade e economia continuam iguais. Só entraram o tutorial, o questionário com o presente e o guia do menu.

## Como fica a primeira vez

Depois da tela de início ("Toque para começar" / "Jogar como convidado"), nesta ordem:

1. **Questionário de boas-vindas** (antes do tutorial, porque é rápido e divertido e o jogador já entra no tutorial com os presentes equipados). São 4 perguntas com cartões grandes, fáceis de tocar:
   - "Como você gosta de jogar?": Chegar atirando / Estratégia e tática / De longe, sniper / Com o time, ajudando.
   - "Qual é o seu lado preferido?": Soldados / Alienígenas.
   - "Qual estilo visual é a sua cara?": Brilhante/neon / Escuro/discreto / Fogo / Gelo/cósmico.
   - "Como você comemora um abate?": Exibindo a arma / Com visual chamativo / Finalização épica / Anúncio bem alto.
2. **Presente**: 4 cartas viram uma de cada vez (dá para tocar para virar antes), com a cor e o brilho da raridade:
   - 1 **Comum**, 1 **Rara**, 1 **Épica** e 1 **Lendária**. **Ápice nunca** entra.
   - Os itens combinam com as respostas. Exemplo: sniper + gelo + finalização = skin Neve na sniper, Asas de anjo, finalização Árvore da Vida e skin Galáxia.
   - Skin de arma só sai se servir na arma sugerida.
   - Tudo já fica **equipado**. A resposta da 1ª pergunta escolhe a **arma principal sugerida**: Chegar atirando = P90, Estratégia = M4, Sniper = Sniper, Com o time = Metralhadora. A 2ª escolhe o lado no Campo e no modo solo.
   - Só acontece **uma vez por jogador**.
3. **Convite**: "Quer aprender a jogar?" com os botões **Começar tutorial** e **Pular tutorial**.
4. **Tutorial** no Campo de treino (veja abaixo).
5. **Prêmio**: ● 500 de ouro + 300 XP (só na primeira vez que termina). Com isso dá para comprar a primeira habilidade.
6. **Guia do menu**: um círculo amarelo aponta, um por vez, a Loja (terminal), a estante de armas, as caixas (Mochila), as bandeiras (Visual), o boneco (Personagens), o ☰ e o **JOGAR**.

Quem pular o tutorial vê só a dica do ☰ ("o Tutorial fica aqui").

## O tutorial (16 passos, no Campo de treino)

Cada passo tem uma frase curta em cima da tela e termina sozinho quando o jogador faz a ação. O texto é diferente no PC e no celular. Por exemplo, no PC aparece "aperte Espaço" e no celular aparece "toque em Pular".

No chão aparece uma **seta amarela grande** com um anel. Quando ela sai da tela, uma seta na borda mostra para onde ir. O botão ou a parte da tela de cada passo fica **piscando em amarelo**.

1. Olhar em volta (mouse / arrastar o dedo).
2. Andar até a seta (WASD / joystick).
3. Correr até a próxima seta (no celular, joystick até a borda).
4. Pular em cima da caixa.
5. Agachar. No Campo não existe deitar: o texto avisa que nos modos de mata-mata dá para deitar.
6. Deslizar (correr e agachar).
7. Atirar nos 2 bonecos (3 acertos).
8. Mirar com a arma.
9. Recarregar.
10. Trocar para a pistola.
11. Usar a faca.
12. Jogar granada: segurar para a barra encher e soltar.
13. **O que tem na tela** (7 janelas com "Próximo", o jogo pausa): vida e colete, munição, minimapa, abates e tempo, relógio de itens e habilidades, chat e emojis, engrenagem.
14. **Habilidades**: explica a Mochila (2 habilidades) e a Loja. O jogador escolhe 1 das 7 para **testar durante o tutorial** (nível Comum, não fica com ela depois).
15. **Itens**: abre a tela de itens do Campo e o jogador pega um.
16. **Luta final**: 3 bots fáceis. Eles não renascem. Se o jogador cair, volta na hora com uma dica. O placar mostra "X de 3 abates".

O botão **Pular tutorial** fica na caixa de cima. No PC, com o mouse preso, o Esc abre as Configurações, e lá o botão vira **Pular tutorial**.

## Refazer

- Menu **☰ → Tutorial**.
- **Configurações → Refazer tutorial**.
- Refazer começa do começo e não dá o prêmio de novo. Aparece: "O prêmio do tutorial você já ganhou antes."

## O que fica guardado

- No aparelho, dentro das configurações:
  - `S.bv` guarda o presente: respostas, itens e se já recebeu.
  - `S.tut` guarda o tutorial: terminou, pulou, até que passo chegou e se já ganhou o prêmio.
- Essas configurações vão para a nuvem pelo js/conta.js, como as teclas. Então quem entra na conta em outro aparelho não vê o questionário de novo.

## ⚠️ Precisa colar no Supabase (uma vez)

Arquivo: `supabase/migrations/0008_boas_vindas.sql`. Abra o Supabase, vá em SQL Editor → New query, cole e aperte Run. Pode rodar de novo sem problema.

O que ele faz:
1. O servidor passa a anotar quando cada conta recebeu o presente e o prêmio do tutorial.
2. Cria a lista dos **41 itens** que podem sair no presente. São os itens pagos das raridades Comum, Rara, Épica e Lendária. Ápice não entra.
3. `mw_boas_vindas`: o servidor confere o presente:
   - no máximo 4 itens;
   - todos da lista;
   - um de cada raridade;
   - **uma vez só por conta**. A segunda vez é recusada, e o jogo tira o item pedido a mais.
4. `mw_tutorial`: paga o prêmio (● 500 + 300 XP) **uma vez só por conta**.
5. Quem jogou sem conta e depois entrou: a importação (mw_importar) leva os itens do presente. Eles custam pouco perto do limite da importação (120 mil de ouro e 2000 diamantes). Depois o jogo avisa o servidor que aquela conta já recebeu o presente.

**Enquanto o arquivo não for colado:**
- **Sem conta**, tudo funciona, guardado no aparelho.
- **Com conta**, a pessoa vê os presentes e o prêmio na hora, mas a nuvem tira esses itens e o ouro na próxima vez que salvar.
- O pedido fica guardado na fila e não trava o resto (partidas, compras, missões). Quando o arquivo for colado, o pedido passa e os itens voltam sozinhos.

## Testes

- **Banco (Postgres local, com os arquivos 0001 a 0008; o 0008 foi colado 2 vezes)**: `sh supabase/testes/rodar_boas_vindas.sh`
  - A lista tem 41 itens e nenhum Ápice.
  - O presente certo deu os 4 itens e não mexeu no ouro nem nos diamantes.
  - Pedir de novo foi recusado ("já recebido").
  - Foram recusados: item Ápice, 2 Lendárias, 5 itens e personagem pago.
  - Uma conta que já tinha a asa recebeu o presente sem erro.
  - Tutorial: pagou ● 500 + 300 XP. Com os 300 XP a conta subiu para o nível 2 e ganhou mais ● 100, igual ao jogo. Na segunda vez não pagou nada.
  - Quem vem de "só anotar" (importação) não recebe nada pago.
  - A importação continua funcionando depois do presente.
  - Quem não entrou na conta não consegue chamar as funções.
- **Com conta de verdade simulada** ("Supabase de mentira" + Postgres, 13 de 13 OK):
  - Jogou como convidado e respondeu o questionário: os 4 itens foram para o servidor.
  - Um segundo pedido foi recusado e o item saiu do jogo. O extrato mostra 1 só presente.
  - Outro aparelho na mesma conta não mostrou o questionário.
  - Quem jogou sem conta e depois entrou levou os 4 itens, e o servidor anotou o presente.
- **Tutorial inteiro com comandos automáticos** (Playwright):
  - **PC (1280×720)**: teclado, mouse e clique. Os 16 passos terminaram, depois o prêmio (● 300 → 900, nível 2) e o guia do menu. Nenhum erro.
  - **Celular (Pixel 7 deitado)**: toque no joystick, nos botões e arrastando na tela. Os 16 passos, o prêmio e o guia. Nenhum erro.
  - Na luta final o teste atira de verdade nos bots. No celular os 3 caíram com tiros. No PC, o tiro automático derrubou 1 e o script terminou os outros 2 depois de 30 s, porque o computador de teste é lento (poucos quadros por segundo).
- **Pular e refazer** (13 de 13 OK):
  - Questionário aparece na 1ª vez e dá 4 itens, um de cada raridade.
  - Pular guarda a escolha. Ao recarregar a página não aparece nada, e o presente não repete.
  - ☰ → Tutorial começa do início. "Pular tutorial" no meio volta ao menu.
  - Configurações → Refazer tutorial funciona.
  - Prêmio só na primeira vez que termina.
- **Regressão**:
  - `modes.js bomba vespera 12` → "end shown false ERR []".
  - `modes.js bomba nacar 12` → "end shown false ERR []".
  - `modes_rig.js mmb lua 12` → "end shown false ERR []".
  - `campo3.js` (teclas H/J) → "ERROS []".
- **Desempenho**: o tutorial só roda enquanto está ligado. Fora dele, o jogo só confere uma variável por quadro. Durante o tutorial:
  - a seta e o anel são 4 peças criadas uma vez só;
  - os destaques da tela são recalculados 4 vezes por segundo;
  - nada é criado por quadro.
- Nos testes automáticos (navigator.webdriver) o tutorial só abre com `?tut=1`. Por isso os scripts antigos continuam iguais.

## Fotos
- `01_questionario_pc.jpg`: 1ª pergunta.
- `02_presente_4_itens_pc.jpg`: as 4 cartas viradas.
- `03_questionario_cel.jpg` e `04_presente_cel.jpg`: o mesmo no celular.
- `05_convite_pc.jpg`: começar ou pular.
- `06_andar_cel.jpg`, `07_atirar_pc.jpg`, `08_granada_cel.jpg`, `09_agachar_pc.jpg`: passos com a seta e os botões acesos.
- `10_hud_vida_pc.jpg` e `11_hud_chat_cel.jpg`: o que tem na tela.
- `12_habilidades_pc.jpg`, `13_itens_cel.jpg`, `14_luta_final_pc.jpg`, `15_premio_pc.jpg`.
- `16_menu_loja_pc.jpg`, `17_menu_jogar_cel.jpg`: guia do menu.
- `18_menu_hub_tutorial_pc.jpg`: ☰ com o botão Tutorial.

## O que ficou para depois
- O tutorial usa o Campo de treino. Nele não existe deitar, por isso esse passo virou só um aviso.
- O chat e os emojis são explicados, mas não há um passo para mandar um emoji.
- Os textos são só em português.
- Sem conta, o presente fica guardado só no aparelho. Se alguém apagar os dados do navegador, perde os itens e o questionário volta (como qualquer compra sem conta).
- Quem já jogava antes também vê o questionário uma vez (ganha o presente) e o convite do tutorial, que pode pular.

## Para quem for programar
- Arquivo novo: `js/tutorial.js` (objeto `MWTut`). O estilo fica dentro dele.
- Ganchos no `js/game.js`:
  - `MWTut.tick(dt)` no `loop`, `MWTut.act(a,down)` no começo do `act`, `MWTut.onMenu()` no `toMenu`;
  - `MWTut.perk` no `myFx` (habilidade de teste);
  - `MWTut.busy` na pausa do pointer lock;
  - `startCampo(tut)` não abre a tela de armas;
  - `dummyAdd(ally, at)` coloca boneco num ponto;
  - a ponte é `window.__tut`.
- `js/conta.js`:
  - eventos `boasvindas` (`mw_boas_vindas`) e `tutorial` (`mw_tutorial`);
  - se a função não existir no servidor, o evento espera na fila sem travar os outros;
  - depois da importação, anota o presente e o prêmio;
  - `aplicar()` liga `S.bv.ok` e `S.tut.premio` quando o servidor diz que a conta já recebeu.
- A lista do presente está em dois lugares, que precisam ficar iguais:
  - no jogo: `MWTut.pool()`, que sai do catálogo (`lojaItens()`);
  - no servidor: tabela `boas_vindas_itens` do 0008.
  - Se um item novo entrar na loja e puder sair no presente, coloque-o também no 0008.
- Para testes: `?tut=1`, `MWTut.step`, `MWTut.st`, `MWTut._go(n)`, `MWTut.openQuiz()`, `MWTut.start()`.
- Scripts de teste: `relatorios/tutorial/testes/` (porta 8150).
