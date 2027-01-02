# Identidade visual do Mini War

Guia curto para quem mexer nas telas do jogo (pessoas ou agentes). Se seguir este guia, as telas ficam com a mesma cara.

**A ideia:** um "painel de batalha" de um jogo de tiro de ficção científica. O fundo é escuro (azul-petróleo, de noite). Os botões são âmbar, grossos e fáceis de apertar. O ciano é a cor da energia e da informação. Azul e vermelho marcam os dois times. Os personagens são cartoon chibi, então os cantos são arredondados e as bordas grossas. É jogo de celular: tudo precisa ser lido de relance.

A inspiração vem do "sentimento" de jogos mobile de sucesso: botões grossos como no Brawl Stars, barra de perfil e moedas como no Free Fire, e cartões de modo limpos como no Valorant e no Standoff 2. **Nada foi copiado:** os logos, as fontes, os ícones e a arte são nossos ou livres.

Onde fica no código:
- `style.css`, no bloco final `IDENTIDADE VISUAL "MINI WAR"`: as variáveis `--mw-*` e `--r-*` e os estilos.
- `js/ui_tema.js`: põe os ícones nos cartões de modo, a moldura de raridade nos itens e a cor da tela de fim.

## 1. Nome e logo
- **Logo principal:** `img/logo.png`. É a arte do jogo, com o capacete do soldado e a garra do alienígena. Aparece na tela de início e no menu.
- **Marca em texto (reserva):** `relatorios/identidade_visual/marca_texto.svg`. É "MINI WAR" em Chakra Petch itálico, com gradiente dourado, contorno escuro e uma faixa de energia que vai do âmbar ao ciano. Tem um ponto azul e um vermelho, um para cada time. Use quando não der para usar a imagem (documentos, ícone de texto).
- Escreva sempre **Mini War** (duas palavras, com maiúscula). No logo vai tudo em maiúsculas.

## 2. Cores
| Papel | Variável | Cor | Uso |
|---|---|---|---|
| Fundo | `--mw-bg` | `#071014` | fundo da página |
| Painel | `--mw-panel` / `--mw-panel2` | `#0f242a` / `#0a1518` | janelas e cartões (em gradiente) |
| **Primária (âmbar)** | `--mw-amb` | `#ffbf3c` | botões principais, títulos, seleção |
| Âmbar claro/escuro | `--mw-amb-hi` / `--mw-amb-lo` | `#ffd76a` / `#ffab1f` | gradiente do botão |
| Degrau do botão | `--mw-amb-lip` | `#9c6400` | "sombra sólida" embaixo do botão |
| **Secundária (ciano)** | `--mw-cy` | `#39e6ff` | informação, foco, item selecionado, XP |
| Perigo | `--mw-red` | `#ff4d4d` | pouca munição, derrota, avisos |
| Sucesso | `--mw-ok` | `#5dff9a` | recompensa, "comprado" |
| Texto / texto fraco | `--mw-txt` / `--mw-txt2` | `#eaf6f8` / `#bbccdd` | textos |
| Time azul (soldados) | `--mw-azul` | `#5bb8ff` | |
| Time vermelho (alienígenas) | `--mw-verm` | `#ff6b5b` | |

**Raridades** (as mesmas do `RARITY` do `js/game.js`; não invente outras):
| Raridade | Variável | Cor |
|---|---|---|
| Comum | `--r-comum` | `#b0bec5` (cinza) |
| Rara | `--r-rara` | `#4aa8ff` (azul) |
| Épica | `--r-epica` | `#b36bff` (roxo) |
| Lendária | `--r-lendaria` | `#ffc23a` (dourado) |
| Ápice | `--r-apice` | `#ff3b5c` (vermelho, com as cores girando na borda) |

Observação: há duas listas antigas quase iguais no game.js (`TIER_COL` e `RAR`, dos itens de classe). O tema usa as cores oficiais acima na moldura.

**Cores de destaque dos cartões de modo** (`--mc`):
- Ranqueada: `#ffd24a` dourado sobre roxo.
- Solo contra bots: âmbar.
- Treino e Ondas: verde `#5dff9a`.
- Online: ciano.
- Campo de treinamento: laranja `#ff9a4a`.
- Editor de mapas e Todos contra todos: roxo `#b36bff`.
- X1: vermelho `#ff6b5b`.

## 3. Tipografia
- **Chakra Petch** (fonte livre, licença OFL, do Google Fonts), nos pesos 500 e 700. Se não houver internet, o jogo usa `system-ui` (a fonte do aparelho), então tudo continua funcionando.
- Títulos de janela: em MAIÚSCULAS, com um pouco de espaço entre as letras (`letter-spacing:.04em`), em âmbar e com um traço âmbar→ciano embaixo.
- Nome de modo no cartão: em MAIÚSCULAS, tamanho 18 px (16 px em tela baixa).
- Texto de apoio: 13 a 15 px. Nada menor que 11 px no celular.
- Números (moedas, tempo, munição): `font-variant-numeric:tabular-nums`, para os dígitos não "pularem".

## 4. Botões
Todos os botões têm a forma de uma **pastilha com degrau**: cantos de 10 px, borda de 2 px e uma sombra sólida de 4 px embaixo, como se fosse um botão de verdade.
- **Principal** (`.btn`): gradiente âmbar `#ffd76a → #ffab1f`, texto escuro `#1d1400`, um brilho fino em cima e o degrau `#9c6400`.
- **Secundário** (`.btn.g`): fundo escuro, borda e texto âmbar, degrau preto.
- **Passar o mouse:** fica um pouco mais claro (`brightness(1.08)`).
- **Apertado:** desce 3 px e o degrau quase some, como se afundasse.
- **Desativado:** fica cinza, sem degrau, com 45% de opacidade.
- **Foco pelo teclado ou controle:** contorno ciano de 3 px.
- Pílulas e abas (`.seg button`, `.hubt`): quando escolhidas, ficam com o mesmo âmbar e o mesmo degrau. Ao apertar, encolhem para 95%.
- Botões redondos (`.hb`, `.arw`): âmbar sobre escuro, com degrau pequeno.
- Altura mínima para o dedo: **44 px**. O JOGAR tem 72 px (60 px em tela baixa).

**Botões do jogo no celular (`.ctl`):** continuam na mesma posição e no mesmo tamanho (quem manda é o editor de botões). Eles são anéis âmbar com fundo escuro translúcido. O **Atirar** é laranja-fogo (`#ff8a3d`), para o dedo achar sem olhar. Não têm nenhuma animação contínua.

## 5. Cartões e janelas
- **Janela** (`.card`): gradiente petróleo, borda âmbar, cantos de 14 px e uma faixa fina âmbar→ciano no topo.
- **Cartão de modo** (`.mode`): faixa colorida à esquerda, ícone num quadradinho no canto, nome em maiúsculas na cor do modo e leve subida ao passar o mouse. Para reutilizar:
  ```html
  <button class="mode" id="meuModo" style="--mc:#39e6ff"><b>Nome</b><span>Explicação curta.</span></button>
  ```
  O ícone entra sozinho quando o id está na lista `MODES` de `js/ui_tema.js`. Também dá para chamar `MWTema.decorate()` depois de criar cartões novos. Se quiser uma etiqueta, use `<em class="mtag">Novo</em>`.
- **Cartão da Ranqueada** (`#pbRank`, classe `.mode.rank`): fundo roxo com dourado, um escudo apagado ao fundo, a etiqueta "TEMPORADA" e a barra de progresso (`.rkbar`) em roxo→dourado. Enquanto estiver travada, aparece um cadeado pequeno no ícone. Quem for implementar a Ranqueada só precisa trocar o texto (`#pbRankT`) e tirar o `disabled`. O visual já está pronto.
- **Cartão de item** (`.ccard`): se tiver raridade, ganha a classe `.rar` e a variável `--rc`. Isso dá borda, brilho e faixa embaixo na cor da raridade, e a raridade vira uma etiqueta colorida. As skins de arma e os itens da loja nova já faziam isso (`.gskc`, `.mlc`).
- **Selecionado:** anel ciano.

## 6. Ícones
São SVG próprios, feitos à mão, com traço de 2,2 px, cantos redondos e `currentColor` (pegam a cor do texto). Ficam em `MWTema.icons`: `rank`, `casual`, `bot`, `mira`, `online`, `alvo`, `onda`, `bloco`, `x1` e `todos`. As moedas do menu agora são desenhadas em CSS: a moeda de ouro é um círculo dourado e o diamante é um losango ciano. Use sempre o mesmo ícone para a mesma coisa.

## 7. Espaços
A escala é 4, 6, 8, 10, 12 e 16 px.
- Entre botões: 10 px.
- Dentro dos cartões: 12 a 14 px.
- Dentro das janelas: 18 a 20 px (12 a 16 px em tela baixa, até 460 px de altura).
- Sempre respeite `env(safe-area-inset-*)`, por causa do entalhe do iPhone.

## 8. Animações (curtas e leves)
- Apertar ou passar o mouse: 80 a 120 ms.
- O JOGAR tem um **brilho que passa** a cada 3,2 s. É feito só com `transform`, que é barato no celular, e substituiu a sombra que pulsava.
- As janelas do menu deslizam 30 px ao abrir (isso já existia).
- **Proibido:** `backdrop-filter`/blur em telas grandes e animar `box-shadow` em loop durante a partida.
- Com `prefers-reduced-motion`, as animações de enfeite desligam.

## 9. Fim de partida
O título fica grande e centralizado, e a cor depende do resultado:
- **Vitória:** dourado brilhante.
- **Derrota:** vermelho.
- **Empate ou fim neutro:** ciano.

No placar, cada linha é uma pílula, e a sua linha fica destacada em âmbar. A recompensa aparece num selo verde.

## 10. Regras rápidas
1. Botão de ação principal: âmbar. Voltar ou cancelar: secundário (`.btn.g`).
2. Não crie cor nova. Use as variáveis.
3. Teste em celular deitado (altura de uns 390 px), em celular em pé e no PC.
4. Não mude id de elemento que o tutorial usa (`js/tutorial.js`): `#mPlay`, `#mHub`, `#gear`, `#tc`, `#tr`, `#mm`, `#slots`, `#hot` etc.
