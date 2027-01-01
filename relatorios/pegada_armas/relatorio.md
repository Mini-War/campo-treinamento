# Pegada nas armas, faca estilo karambit e espada com bainha

Tudo aqui é **só visual**. Dano, tempos, munição, alcance da faca/espada, caixas de acerto e o que vai pela rede não mudaram.
Vale com a **"Animação nova com esqueleto"** ligada. Com `?anim=velha` ou com a opção desligada, tudo volta ao jeito antigo.

## 1. Mãos encaixadas na arma (primeira pessoa)

**Antes:** a mão direita ficava atrás do cabo. De lado dava para ver o cabo inteiro e o espaço vazio entre a mão e a arma.
A mão esquerda ficava "encostada" do lado do guarda-mão, no mesmo ponto para quase todas as armas.

**Agora:**
- **Mão que atira:** o cabo passa por **dentro da mão fechada**. O jogo mede o tamanho da mão de cada personagem (luva, garra de alien) e mede o cabo de cada arma (inclinação, grossura).
  Assim a mão fecha no cabo em todas as armas, nos dois lados (soldado e alien) e nos 10 personagens.
- **Mão de apoio,** conforme o tipo de arma:

| Tipo | Onde fica a mão de apoio |
|---|---|
| Fuzis (Fuzil, M4, Semi, Tríade), snipers (Sniper, AWM, Caça, SVD), Metralhadora, 12 automática, Uzi, P90 | Embaixo do guarda-mão, com a palma para cima e os dedos fechando pelo lado. O ponto é medido em cada modelo (na Metralhadora e na AWM, atrás do bipé) |
| Escopeta e Coice | Na bomba (embaixo do cano). **A mão puxa a bomba** a cada tiro (antes a arma inteira andava) |
| Thompson | Fecha na empunhadura da frente (o cabo vertical) |
| Pistolas (Faísca, Sussurro, Vespa, Trovão, pistola de granada) | Com as duas mãos: a esquerda fecha por fora da direita, por baixo |
| Minigun | Continua como estava (o modelo não tem cabo nem alça para a mão) |

- **Continua preso** ao andar, correr, mirar, no recuo e no inspecionar.
  - **Recarga:** a mão sai para o pente e volta.
  - **Granada:** a mão esquerda solta e volta.
  - **Mão esquerda (espelho):** funciona igual.
- **Armas por dentro:** a cópia da arma da primeira pessoa agora desenha os dois lados das faces. Uma face virada ou um furo no modelo não deixa mais ver através.

Fotos (cada linha mostra o jogador e a vista de lado, antes e depois):
- `fuzis_antes_depois.jpg`
- `pistolas_antes_depois.jpg`
- `escopetas_subs_antes_depois.jpg`
- `snipers_antes_depois.jpg`
- `alien_antes_depois.jpg`
- `outros_personagens.jpg` (Soldado 2, 4 e 5; Alien 2, 3 e 5)
- `recarga_mira_inspecionar.jpg`
- `mao_esquerda_espelho.jpg`

### Modelos das armas ("dá para ver através")
Script novo: `tools/armas/checar_malhas.py`. Ele lê os 6 arquivos de armas e procura buracos, faces viradas e malhas do avesso.
Resultado: **nenhum buraco fechado e nenhuma malha do avesso** nas 81 peças. As poucas "bordas abertas" são arestas soltas, que não abrem furo visível.
Por isso os arquivos das armas **não foram mudados**. O "vão" que aparecia era o espaço entre a mão e a arma, e isso foi corrigido acima.

## 2. Terceira pessoa

- **Mão de apoio na arma (3ª pessoa):** foi ligado um ajuste que leva a mão esquerda até o apoio da arma. Ele só age quando o braço alcança:
  - **Alcança:** pistola com o Soldado 3, o Alien 3 e o Alien 4.
  - **Não alcança** (fuzis e a maioria dos bonecos): os bonecos são pequenos e seguram a arma do lado direito do corpo, então o braço esquerdo é curto demais (36 cm de braço para 48 a 66 cm de distância).
    Nesses casos fica a animação de antes, porque o braço esticado no ar ficava pior.
  - Para resolver de vez, é preciso uma pose nova de segurar, com a arma no meio do peito (veja "Pendências").
    Mudar a posição da arma em 3ª pessoa agora mudaria de onde saem as granadas da pistola de granada, e isso mexeria no jogo.
- **Espada na bainha (3ª pessoa):** quem usa a espada leva a bainha no quadril esquerdo. Parado, a espada fica guardada. No golpe ela aparece na mão e, depois de 1,4 s sem golpe, volta para a bainha.
  Os outros jogadores também veem isso, porque o "está golpeando" já ia pela rede. Nada novo foi mandado.
  Foto: `espada_terceira_pessoa.jpg`.

## 3. Faca, karambit e espada (primeira pessoa)

**Antes:** na primeira pessoa aparecia só a faca "boiando", sem mão, e a espada era uma barra azul (`faca_espada_antes_depois.jpg`).

**Agora:** os braços do próprio personagem seguram a faca ou a espada.

**Faca (jeito de karambit):**
- golpes rápidos alternados, da direita para a esquerda e de volta;
- inspecionar: vem para a frente, **gira 2 vezes no dedo**, mostra um lado, vira, mostra o outro, joga para cima e pega.
- Foto: `karambit_faca.jpg`.
- Não existe modelo de karambit no jogo. A animação usa a faca atual e já está pronta para trocar pelo modelo (veja os pedidos de arte).

**Facão e pá:** pegada normal; no inspecionar mostra os dois lados e dá uma volta no ar.

**Espada (bainha feita no código):**
- **Parado:** a espada fica **na bainha**. A mão esquerda segura a bainha e a direita fica no cabo.
- **Golpe = saca e corta no mesmo movimento:** a lâmina sai pela boca da bainha e atravessa a tela.
  Com ela na mão, os próximos golpes alternam os lados. **Parado por 1,4 s, ela volta para a bainha.**
- **Inspecionar:** saca devagar, levanta a lâmina, mostra um lado, vira, mostra o outro e guarda de novo.
- A cor da lâmina segue a cor de espada escolhida na loja (ciano, vermelha etc.).
- Fotos: `espada_sacar_golpe.jpg` e `espada_inspecionar.jpg`.

**O tempo do golpe visual é o mesmo do golpe de verdade** (`me.swing`). Dano, alcance e velocidade do golpe não mudaram.
Os tempos de inspecionar são: faca 3,4 s, facão 3,3 s e espada 4,3 s. Atirar/golpear cancela na hora, como antes.

## 4. Testes

- **Regressão:**
  - `modes.js bomba vespera 12` e `modes.js bomba nacar 12`: end shown false ERR [].
  - `modes_rig.js mmb lua 12`: end shown false ERR [].
  - `campo3.js` (teclas H/J): ERROS [].
  - `relatorios/bots_v2/testes/quick.js bomba vespera`: ERR [].
  - `relatorios/desempenho/testes/swap.js` (8 trocas): ERR [].
  - `relatorios/desempenho/testes/death.js`: pico na morte de 11 ms, ERR [].
  - `mov/hands.js` (mão de apoio em 3ª pessoa): ERR [].
  - X1 itens online (1º lote: sapatos, supersalto, retorno, teleporte): ERROS A [] B [], FALHAS 0.
- **Conferido nas fotos, sem erros no console:**
  - todas as armas em 1ª pessoa, antes e depois (vista do jogador e de lado);
  - recarga, mira, inspecionar, granada e mão esquerda;
  - 8 personagens além do nível 1;
  - faca, facão e espada (parado, golpe e inspecionar).
- **Animação velha** (`?anim=velha`): abre e funciona como antes.
- **Desempenho:** CPU da arma da 1ª pessoa entre 0,15 e 0,28 ms por quadro, antes e depois (dentro da variação da medida).
  - As medidas da arma e da mão são feitas uma vez só e guardadas.
  - O ajuste da 3ª pessoa só roda para bonecos perto da câmera.

## Pendências e pedidos de arte

Para ficar perfeito:

### 1. Mãos com dedos (luvas prontas para animar)
Os bonecos têm a mão inteira como um bloco (sem ossos nos dedos). Por isso o dedo não vai ao gatilho e os dedos não abraçam o cabo; a mão só fecha em volta dele.

- **Texto para o ChatGPT (imagem):**
  > "Mão de luva tática estilo chibi/cartoon, combinando com um soldado azul e branco de jogo mobile. Mão direita e esquerda, palma aberta e dedos separados (polegar, indicador, médio, anelar, mínimo), vistas de frente, de costas e de lado, fundo branco, sem sombras."
- **Versão alien:**
  > "Garra alienígena roxa com 4 dedos e unhas verdes, mesmo estilo chibi, dedos abertos e separados, vistas de frente, de costas e de lado, fundo branco."
- **Tripo:** gerar em **pose A com as mãos abertas** e os dedos afastados (não fechados em punho). Assim o esqueleto ganha ossos nos dedos e dá para fechar os dedos no cabo e pôr o indicador no gatilho.

### 2. Karambit
- **Texto para o ChatGPT:**
  > "Faca karambit estilizada para jogo de tiro cartoon: lâmina curva em forma de garra, cabo curto com anel no final para o dedo, acabamento azul e branco com detalhe ciano brilhando; vista de lado, de frente e de cima, fundo branco."
- **Versão alien:**
  > "Karambit alienígena roxo com lâmina verde translúcida e espinhos."
- **Tripo:** um objeto só, com o anel vazado de verdade (furo passando), ~20 cm. Depois é trocar o modelo da faca. A animação de girar no dedo já está pronta.

### 3. Espada com bainha
- **Texto para o ChatGPT:**
  > "Katana de energia estilo cartoon para jogo mobile, lâmina reta brilhando ciano, guarda redonda dourada, cabo trançado escuro; e a bainha separada, escura com anéis dourados; vista de lado, fundo branco, as duas peças lado a lado."
- **Tripo:** gerar **espada e bainha como duas peças separadas**, com a lâmina cabendo dentro da bainha. Hoje as duas são feitas no código e já funcionam; o modelo só deixa mais bonito.

### 4. Pose de segurar em 3ª pessoa
Precisa de uma animação nova de "segurar fuzil", com a arma no meio do peito e os dois braços nela (do tipo das animações de captura de movimento já usadas no jogo, ajustada para braço curto).
Com ela, dá para ligar a mão de apoio em 3ª pessoa para todas as armas. **Não é arte de imagem, é uma animação.**

### 5. Armas com peças separadas
Para a mão puxar a bomba da escopeta ou o ferrolho como peça de verdade, e para skins animadas (o dragão que come ou sopra fogo), os modelos precisam vir com essas peças separadas: bomba, ferrolho, gatilho e alça.

- **Na Tripo,** pedir assim:
  > "… com a bomba (guarda-mão deslizante) como peça separada."
- **No Blender:** separar as peças em objetos com nome, como já foi feito com os pentes (`_mag`).

## Como funciona (técnico)

- **`fistMeasure`**
  - Mede a caixa dos vértices presos ao osso da mão, no espaço (ao longo, palma, lado) da mão.
  - Fica guardado em `C.fpFist` (1ª pessoa) e em `rigRestOf(C).fist` (3ª pessoa).
  - `fistWrist` calcula onde o pulso precisa ficar para o ponto certo da mão cair no cabo.
- **`GRIP`**
  - Jeito da mão de apoio por arma (`guard`, `pump`, `fore`, `cup`, `old`) e o ponto `lu`.
  - `gripGeo` mede o cabo em fatias (centro e inclinação) e o apoio, a partir dos vértices do modelo, e guarda em `SMF.gg`.
  - `gripTargets` devolve os alvos das duas mãos no mundo; `vmTick` usa esses alvos no IK de dois ossos que já existia (`vmArm`).
- **`rigGripIK`** (3ª pessoa):
  - roda depois da animação, só para quem está perto;
  - escorrega o apoio para trás até onde o braço alcança;
  - só aplica se alcançar;
  - some suave na recarga, granada, troca, bomba, faca e morte.
- **`vmMelBuild` / `vmMelTick`:** faca/espada em 1ª pessoa com braços.
  - `MELV`: configuração por arma.
  - Golpes: `MSW_A`, `MSW_B`, `SSW_*`.
  - Inspecionar: `MIN_K`, `MIN_KS`, `MIN_N`, `MIN_NS`.
  - Espada e bainha: `swordMesh` e `sheathMesh`.
  - `rigSheath`: bainha em 3ª pessoa.
- **Só para testes:**
  - `window.__gripOld` volta ao jeito antigo de segurar (fotos de antes);
  - `window.__melOld` volta à faca antiga;
  - `window.__melSw` congela o golpe numa fração.

## 5. Pistola com uma mão (pedido novo)

- **Inspecionar pistola com uma mão** (como no CS e no Valorant):
  - Vale para a Faísca, o Sussurro, a Vespa, o Trovão e a pistola de granada; as pistolas duplas continuam como estavam.
  - Ao inspecionar, a mão de apoio sai da arma e desce para fora da tela. A mão que atira vira a pistola e mostra os dois lados.
  - No fim a mão de apoio volta para puxar o ferrolho e segurar de novo.
  - Se cancelar (atirar ou apertar de novo), ela volta suave na hora.
  - Funciona com a mão esquerda (espelho).
  - Foto: `pistola_inspecionar_uma_mao.jpg`.
- **Configuração nova "Pistola com uma mão"**, em Configurações → Arma na tela. Vem **desligada** (duas mãos, como antes).
  - Ligada, as pistolas ficam com uma mão só na primeira pessoa: a arma fica um pouco mais para o centro, levemente inclinada, e o recuo levanta mais o cano.
  - Na recarga a mão de apoio aparece para trocar o pente e depois sai.
  - Mirando, a mira continua no centro.
  - Fica salva junto com as outras configurações, e "Restaurar posição da arma" desliga.
  - Só visual: o tiro, a precisão e o dano não mudam.
  - Fotos: `pistola_uma_mao_desligado_ligado.jpg` e `pistola_uma_mao_espelho.jpg` (mão esquerda).
- **Testes:**
  - `modes.js bomba vespera 12` e `nacar 12`: end shown false ERR [].
  - `modes_rig.js mmb lua 12`: end shown false ERR [].
  - `campo3.js`: ERROS [].
  - Sem erros no console nas fotos.
- **Técnico:**
  - `FPV.p1` (0 = duas mãos, 1 = uma mão, suave) em `vmTick` leva a mão de apoio para uma pose abaixada.
  - Fica em 1 com `S.vm1`, ou durante o inspecionar da pistola antes do ferrolho (`INSP.t < 2.8`).
  - Fica em 0 na recarga.
