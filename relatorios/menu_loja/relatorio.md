# Menu interativo e loja nova

**A jogabilidade não mudou.** Só mudaram o menu e a loja.

## O que entrou

### Objetos do cenário viraram botões
Os botões do canto de baixo à esquerda (Visual, Mochila, Loja, Personagens, Equipamentos) saíram. Agora você toca (ou clica) nos objetos do cenário:

| Objeto | Abre |
|---|---|
| Estante de armas (lado azul) | **Armas azul**: armas dos soldados e as skins delas |
| Cristal rosa grande (lado vermelho) | **Armas vermelho**: armas dos alienígenas e as skins delas |
| Drones voando (os dois) | **Itens** (o antigo Equipamentos) |
| Caixas azuis e cápsulas roxas | **Mochila** |
| Estandartes (bandeiras azul e vermelha) | **Visual** (asas, cabeças, espada, cores) |
| Os bonecos nos pedestais | **Personagens** |
| Terminal novo no meio, com o diamante girando e a placa LOJA | **Loja** |

- Com o mouse: passar por cima acende o objeto e mostra o nome dele numa etiqueta pequena.
- Cada objeto tem um pontinho brilhando de leve. De tempos em tempos um objeto acende sozinho e mostra o nome (uma dica).
- No celular, os nomes aparecem nos primeiros segundos no menu. Depois ficam só os pontinhos e a dica.
- **Menu ☰**: botão pequeno ao lado de "Missões diárias". Ele lista as mesmas telas, para quem não achar os objetos.
- A foto do perfil (canto de cima) continua abrindo o Perfil para trocar a foto. Ganhou um lápis pequeno para ficar claro.

### Telas com abas
- Dentro de qualquer tela aparecem **abas no topo**: Armas azul, Armas vermelho, Itens, Mochila, Visual, Personagens e Loja. Dá para trocar sem voltar ao menu.
- O botão **‹** volta ao menu. No computador, a tecla Esc também volta.
- A **câmera vai até o objeto** que você tocou e volta quando a tela fecha.
- O painel fica do lado direito (celular deitado e PC) ou embaixo (celular em pé). O cenário continua aparecendo, e dá para tocar em outro objeto com a tela aberta.
- **Tela Armas**: em cima, a lista das armas do lado. Embaixo, a prévia grande girando e as skins com a cor da raridade. O boneco do cenário segura a arma escolhida.
  - Na tela vermelha, as armas aparecem no modelo alienígena.
  - Uma skin vale para aquela arma nos dois lados.

### Modo X1
- No X1 aparece **um altar só, no meio**, com o seu personagem do X1. Ele tem anéis e cristais girando.
- O altar é azul quando você escolhe um soldado (soldado contra soldado) e rosa quando escolhe um alienígena (alienígena contra alienígena).
- Nos outros modos voltam os dois pedestais.

### Loja estilo Valorant
- **Pacote em destaque** em cima: nome da coleção, a skin girando em 3D e os 4 itens com foto.
  - O preço cheio aparece riscado, e o preço do pacote tem **20% de desconto**.
  - Um relógio mostra quanto falta para trocar. O pacote muda toda segunda-feira à meia-noite (horário de Brasília: domingo às 21h).
  - Se você já tem algum item, o pacote fica mais barato: só cobra o que falta.
- **4 ofertas do dia**: skins de arma sorteadas pela data. São iguais para todo mundo e trocam à meia-noite UTC (21h em Brasília). Um relógio mostra quanto falta.
- **Abas do catálogo**: Destaque, Skins de arma, Asas, Cabeças, Espadas, Finalizações, Anúncio de abates e Habilidades.
  - Os cartões têm a cor da raridade.
  - **As letras (B, A, C, O, M...) saíram.** Agora cada item tem a foto dele: asas e cabeças desenhadas em 3D, espadas, finalizações e anúncios desenhados, e skins na arma.
  - As fotos são feitas uma vez e guardadas.
- **Finalizações e estilos do anúncio agora se compram na loja.** Depois de comprar, o botão "Usar" escolhe o item. A escolha de teste em Configurações continua lá.
- Sem entrar na conta, a compra funciona e fica guardada no aparelho (testado).

## ⚠️ Precisa colar no Supabase (uma vez)
Arquivo: `supabase/migrations/0006_pacotes.sql`. Abra o Supabase, vá em SQL Editor → New query, cole e aperte Run. Pode rodar de novo sem problema.

- O arquivo cria a compra do **pacote com desconto** no servidor. O servidor confere o preço sozinho: soma o que falta na conta e tira 20%.
- **Enquanto o arquivo não for colado**, nada quebra. Quem entrou na conta e comprar um pacote recebe os itens, mas o servidor cobra o preço cheio de cada item, e o saldo do jogo é corrigido para o valor do servidor.
- As ofertas do dia não precisam de nada novo: usam a compra normal.

Testei o arquivo num Postgres local, com os arquivos 0001 a 0005 antes:
- Pacote Vulcão com a espada vermelha já comprada: cobrou só ◆ 248. Isso são 20% a menos que ◆ 310, e nada de ouro, porque a espada era a única coisa paga com ouro.
- Comprar de novo: o servidor recusou ("já é seu").
- Sem diamante suficiente: recusou.
- Pacote Cosmos: cobrou ◆ 384 e ● 960.
- Nome de pacote errado: recusou.

## Testes
- Sem erros no console em nenhum teste.
- **PC (1920×1080)**, **Pixel 7 em pé** e **iPhone 14 deitado**. Em cada um:
  - toquei nos objetos e passei por todas as abas;
  - no PC, conferi a etiqueta ao passar o mouse;
  - comprei sem conta o pacote (pagou ● 640 + ◆ 248 e os 4 itens ficaram seus) e uma oferta do dia (pagou ◆ 45);
  - recarreguei a página e a compra continuou lá;
  - abri a Loja pelo menu ☰;
  - conferi o altar do X1 com soldado e com alienígena, e a volta aos dois pedestais.
- **Regressão:**
  - `modes.js bomba vespera 12` e `bomba nacar 12` deram "end shown false ERR []";
  - `modes_rig.js mmb lua 12` deu "end shown false ERR []";
  - `campo3.js` (teclas H/J) deu "ERROS []", com os bonecos de colete e capacete.
  - No `campo3.js`, o reviver não terminou dentro dos 12 s do teste. Na versão sem as minhas mudanças aconteceu igual, porque o computador de teste estava lento. Não tem relação com o menu.
- **Desempenho no menu** (ms por quadro, 14 medidas, mediana):

  | | antes | depois |
  |---|---|---|
  | PC | 2,2 | 2,4 |
  | Pixel 7 em pé | 1,95 | 2,4 |

  - O celular em pé agora vê o cenário inteiro (a câmera recua), e por isso desenha mais objetos.
  - O raio que descobre o objeto tocado só roda quando o dedo ou o mouse mexe.
  - As fotos ficam guardadas e nada é criado por quadro.

## Fotos
`01_menu_etiqueta_pc.jpg` (etiqueta ao passar o mouse), `02` a `07` (cada tela com as abas), `08_loja_pacote_e_ofertas_pc.jpg`, `09` a `12` (fotos dos itens no lugar das letras), `13_menu_hamburguer_pc.jpg`, `14`/`15` (altar do X1), `16` a `18` (celular em pé), `19` a `21` (iPhone deitado).

## O que ficou para depois
- Bonecos sem brilho próprio ao passar o mouse: quem acende é o pedestal.
- A prévia de uma skin que você ainda não tem aparece só no quadro grande, não na mão do boneco do cenário.
- A loja ainda não lista os emojis e as molduras de foto do js/social.js. Eles já usam o mesmo formato, então dá para pôr numa aba depois.
- No celular em pé o cenário fica pequeno: ele foi feito para a tela deitada.

## Para quem for programar
- Arquivo novo: `js/menu_loja.js` (objeto `MenuLoja`). O `game.js` chama:
  - `MenuLoja.init(api)`, `build()` (no fim do `buildMenuScene`), `cam()` (câmera do menu) e `onShow()` (dentro de `show`);
  - `shopTab()` (abas Destaque, Asas, Cabeças, Espadas, Finalizações e Anúncio) e `thumbInto()` (fotos).
- Objetos clicáveis: tabela `TDEF`. As peças do cenário ficam guardadas em `MENU.props`.
- Tela nova `pArms` no `index.html`. Abas: `#hubBar`.
- Pacote: evento `mwEv('pacote', {pacote, itens, ouro, diamante})`. O `js/conta.js` chama `mw_comprar_pacote` e, se ela não existir, compra item por item.
- O desconto (20) está em `DESC` no `menu_loja.js` e na tabela `pacotes` do 0006. Se mudar um, mude o outro.
- Para os testes: `MenuLoja.screenPos(id)`, `targets()`, `offers()`, `bundle()` e `tab`.
