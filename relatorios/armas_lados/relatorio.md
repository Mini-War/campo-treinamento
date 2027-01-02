# Armas dos soldados x armas dos alienígenas

Agora a mesma arma funciona diferente dependendo do lado do personagem:
- **Soldado (azul):** silêncio, mira e precisão.
- **Alienígena (vermelho):** força bruta, barulho e menos precisão.

O lado vem do personagem (alien1 a alien5 = alienígena; o resto = soldado). Vale no jogo offline, no online P2P e no servidor dedicado. A tabela fica em um lugar só, `shared/armas.js` (parte `SIDE`). O jogo e o servidor leem essa tabela, então o dano dá igual nos dois.

## Tabela antes / depois

"—" quer dizer igual ao antes.

### Ceifadora (a sniper mais forte)
| | Antes (os dois lados) | Soldado | Alien |
|---|---|---|---|
| Dano no corpo | 120 | 95 | — (120) |
| Sem colete e sem capacete | 1 tiro mata em qualquer parte | 1 tiro mata em qualquer parte | 1 tiro mata em qualquer parte |
| Com colete + capacete, no corpo | mata | **não mata**: tira 71 (o colete segura só 25%, contra 50% das outras armas) | mata |
| Com colete + capacete, na cabeça | mata | mata | mata |
| Só capacete, no corpo | mata | 95 (não mata) | mata |
| Zoom | 2 níveis (28 e 11) | 2 níveis (28 e 11) | **1 nível só, médio (17)** |
| Espalhamento com a luneta | 0,001 | — | 0,0018 |
| Som | alto, ouvido até 95 m | **silenciada**, som grave baixinho (até 16 m) | alto |
| Aparece no minimapa do inimigo | não tinha marca de tiro | **não** | **sim** |
| Recuo | 1 | 0,8 | — |

### Trovão (a pistola mais forte)
| | Antes (os dois lados) | Soldado | Alien |
|---|---|---|---|
| Dano | 55 (cabeça ×2) | — | — |
| Cabeça sem capacete | mata | mata | mata |
| Cabeça com capacete | mata até 20 m | **não mata** (tira 55) | **mata a qualquer distância** |
| Espalhamento | 0,007 | 0,005 | — |
| Espalhamento andando | ×3 | ×2,2 | — |
| Recuo | 1 | 0,6 | 1,2 |
| Mira volta ao centro (modo bomba) | 0,12 | 0,07 (mais rápido) | 0,20 (mais devagar) |
| Câmera desce depois do recuo | 1 | 1,6 (mais rápido) | 0,6 (mais devagar) |
| Som / minimapa | alto | silencioso, não aparece | alto, aparece |

### Outras armas
| Arma | Antes | Soldado | Alien |
|---|---|---|---|
| Falcão (sniper) | dano 75, luneta 0,002, alta | silenciada, luneta 0,0012 | dano 85, luneta 0,0028 |
| Colmeia (P90) | dano 12, espalha 0,016, abertura 0,3, alta | silenciada, espalha 0,014, abertura 0,26 | dano 13,5, espalha 0,019 |
| Veredito (fuzil semi) | dano 38, espalha 0,008, recuo 1 | espalha 0,007, recuo 0,8 | dano 42, recuo 1,2 |

Não mudaram: as armas de um lado só, que já seguiam a ideia (Sussurro e Sombra são do soldado e silenciosas; Faísca e Fúria são do alien), e todas as outras.

## O que é novo no jogo
- **Marca de tiro no minimapa:** quando um inimigo atira com arma barulhenta, aparece um círculo laranja no minimapa, no lugar do tiro, por 1,6 s. Antes não existia. Arma silenciada não marca nada. Vale contra bots, no P2P e no servidor. O servidor avisa com `q:1` quando o tiro é silenciado, e quem não vê o atirador só escuta o tiro silenciado a até 12 m (o tiro normal continua 45 m).
- **Som silenciado:** estalo baixo que só se escuta de perto. Os bots também só escutam de perto.
- **Zoom:** o botão de mira (mouse, tecla ou botão do celular) faz sem zoom → zoom 1 → zoom 2 → sem zoom. A Ceifadora do alien tem um zoom só (sem zoom → zoom → sem zoom). Nenhuma tecla nova.
- **Marcas da arma:** etiquetas como "Silenciada", "2 zooms", "1 tiro sem armadura", "Cabeça fura capacete", "Precisa" e "Coice forte" aparecem na estante de armas do menu (Armas azul / Armas vermelho, cada uma do seu lado) e ao inspecionar a arma na partida.
- As descrições da Ceifadora e do Trovão na compra explicam os dois lados.

## Fotos (Campo de treino e menu)
- `soldado_ceifadora_corpo.jpg`: soldado, tiro no corpo de boneco com colete + capacete = 71 (não mata).
- `soldado_ceifadora_cabeca.jpg`: o mesmo boneco na cabeça = 999 (mata).
- `alien_ceifadora_corpo.jpg` / `alien_ceifadora_cabeca.jpg`: alien, 999 no corpo e na cabeça, com ou sem armadura.
- `soldado_trovao_corpo.jpg` / `soldado_trovao_cabeca.jpg`: cabeça com capacete = 55.
- `alien_trovao_corpo.jpg` / `alien_trovao_cabeca.jpg`: cabeça com capacete = 999.
- `soldado_ceifadora_zoom1.jpg` (campo de visão 28) e `soldado_ceifadora_zoom2.jpg` (11); `alien_ceifadora_zoom.jpg` (zoom único, 17).
- `minimapa_tiro_soldado_silenciado.jpg` (sem marca) e `minimapa_tiro_alien_barulhento.jpg` (círculo laranja).
- `soldado_ceifadora_inspecao.jpg`: marcas na inspeção.
- `estante_*.jpg` (PC) e `cel_estante_*.jpg` (Pixel 7): marcas na estante de armas.

Números medidos no Campo, com o jogo real:
| Arma / lado | Sem armadura, corpo | Colete + capacete, corpo | Colete + capacete, cabeça |
|---|---|---|---|
| Ceifadora soldado | 999 | 71 | 999 |
| Ceifadora alien | 999 | 999 | 999 |
| Trovão soldado | 55 | 28 | 55 |
| Trovão alien | 55 | 28 | 999 |

## Testes
- `cd server && npm test`: 76 testes, todos passaram. Tem um arquivo novo, `server/test/armas_lados.test.js`, com dano com e sem colete/capacete, cabeça, corpo e perna, por lado. O teste de equivalência (jogo x servidor) agora atira metade dos tiros como soldado e metade como alien.
- Playwright no PC (1366x768) e no Pixel 7: nenhum erro de página.
- Regressão: `modes.js bomba vespera 12` → "end shown false ERR []"; `campo3.js` → "ERROS []".

## O que ficou de fora
- O servidor dedicado ainda não tem colete nem capacete (todos jogam sem armadura lá, como antes). A regra já está pronta para quando ele tiver.
- O aviso de tiro "fora da vista" do servidor (`snd`) continua sem desenho no minimapa. O jogo recebe, mas não mostra a direção.
- No controle (gamepad), segurar o gatilho da mira numa sniper de 2 zooms continua como era: ao soltar, ele passa para o zoom 2 em vez de sair. Já era assim antes.
