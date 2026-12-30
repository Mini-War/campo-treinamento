# Mini War: tudo que falta pedir ao ChatGPT e à Tripo

Nada desta lista chegou ainda; o jogo funciona sem ela, com peças simples no lugar. Tudo aqui é só para ficar mais bonito.

**Como fazer:**
1. Peça uma imagem por vez no ChatGPT.
2. Use exatamente os nomes de arquivo daqui.
3. **Texturas:** são só do ChatGPT. Ponha na pasta indicada; as da Ruptura entram sozinhas no jogo.
4. **Modelos 3D:** primeiro o ChatGPT faz a imagem com as vistas. Depois a Tripo, em Image to 3D, cartoon, com 5 a 10 mil polígonos, exporta em GLB. Ponha na pasta Modelos do mapa. Eu meço cada um e faço a colisão igual ao desenho.

**Por onde começar (o que mais muda o visual):** Ruptura T01, Ruptura T02, Ruptura M01 (caça), Nácar T07 e T08 (telão), Nácar N01 (nave dos soldados).

---

## Pedidos de arte: Ruptura

O Ruptura já está jogável com o que o jogo tem. Esta lista é só para ele ficar bonito.

Peça **uma imagem por vez** no ChatGPT. Os nomes dos arquivos têm que ficar exatamente como estão aqui.

### O que já existe e foi reaproveitado (não precisa pedir)

| Parte do mapa | De onde veio |
|---|---|
| Chão, paredes, teto e rampas do lado alienígena | Texturas do Nácar (`Nacar_T01` a `T05`) |
| Chão, paredes, teto, degraus, faixa de perigo, caixas e metal do lado dos soldados | Texturas da Véspera, tiradas do `vespera.glb` |
| Barreiras da preparação (vermelha e verde) e campo de energia | Desenho de hexágonos que o jogo já usa |
| Céu com nebulosas e planetas | Céu do jogo (`spaceSky`) |
| Portais P1 e P2 | Anel brilhante que o jogo desenha |
| Escadas H1 e H3 e caracol E2 | Degraus da Véspera |
| Caixas de carga e pilhas de carga | Textura de caixa da Véspera |
| Bomba, alvos A/B/C e letras no chão | Iguais aos outros mapas |

### TEXTURAS (só ChatGPT)

Coloque na pasta **Ruptura → Texturas**. Elas entram sozinhas no jogo quando o arquivo chegar na pasta `img/ruptura/`.

**T01. `Ruptura_T01_Destrocos.jpg`** (1024 × 1024, repete a cada 4 m): chão dos fragmentos K1, B e K2
> Textura quadrada que se repete sem emenda (seamless), vista de cima, de chão de casco de nave espacial destruído, estilo cartoon 3D de jogo mobile. Mistura de placas de metal roxo-lavanda da nave alienígena com placas cinza-azuladas da nave militar humana, amassadas e encaixadas, com rachaduras finas, marcas de queimado escuro, rebites soltos e alguns fios cortados. Cores médias, sem sombras fortes, sem objetos em cima, sem texto. Imagem plana, ocupando tudo.

**T02. `Ruptura_T02_Rocha.jpg`** (1024 × 1024, repete a cada 3 m): rochas do mirante (R1 a R4) e rochas da Porta Arrombada
> Textura quadrada que se repete sem emenda (seamless) de rocha espacial roxo-acinzentada, estilo cartoon 3D de jogo mobile, com veios de cristal lilás claro e pedaços de sucata de metal cinza presos na pedra. Superfície irregular mas sem buracos fundos, cores médias, sem sombras fortes, sem texto. Imagem plana, de frente, ocupando tudo.

**T03. `Ruptura_T03_Madeira.jpg`** (512 × 512, uma repetição a cada 1,4 m): tábuas da varanda
> Textura quadrada de 4 tábuas de madeira horizontais pregadas, estilo cartoon 3D de jogo mobile, madeira marrom-média com veios claros, pregos escuros nas pontas, bordas um pouco lascadas e uma faixa de fita amarela e preta de perigo na diagonal. Imagem plana, de frente, ocupando tudo, sem fundo.

**T04. `Ruptura_T04_Campo.png`** (512 × 512, FUNDO TRANSPARENTE, repete a cada 1,2 m): campo transparente do portão da varanda
> Textura quadrada com fundo transparente de campo de força de ficção científica, que se repete sem emenda: grade de hexágonos de linhas azul-ciano brilhantes e finas, com o meio dos hexágonos quase transparente, alguns hexágonos um pouco mais acesos e um brilho suave nas linhas. Estilo cartoon 3D de jogo mobile. Imagem plana, de frente.

**T05. `Ruptura_T05_Borda_Rasgada.jpg`** (1024 × 512, repete na horizontal a cada 4 m): laterais dos fragmentos que flutuam no vazio
> Textura retangular que se repete na horizontal sem emenda, vista de lado, da borda grossa de um pedaço de casco de nave arrancado: camadas de metal roxo e cinza empilhadas como um sanduíche, vigas aparecendo, metal dobrado e rasgado em baixo, pontas queimadas em laranja-escuro e fios soltos pendurados. Estilo cartoon 3D de jogo mobile, sem fundo, sem texto. Imagem plana, de frente, ocupando tudo.

### MODELOS 3D (ChatGPT faz a imagem, depois o Tripo transforma em 3D)

Para todos, cole este texto antes da ficha:
> Crie a imagem de UM objeto de videogame, sozinho, centralizado, fundo branco liso, sem sombra no chão, sem texto, sem personagens. Estilo cartoon 3D estilizado de jogo mobile de tiro, formas simples e grossas, cantos arredondados, cores fortes. Silhueta clara, sem partes finas soltas, fácil de transformar em modelo 3D. Mostre o objeto em 5 vistas lado a lado na mesma imagem, todas na mesma escala: FRENTE, TRÁS, ESQUERDA, DIREITA e 3/4 levemente de cima.

No Tripo, use **Image to 3D**, estilo cartoon, com **5.000 a 10.000 polígonos**, e exporte em **GLB**. Coloque na pasta **Ruptura → Modelos**.

Os modelos **não entram sozinhos**: quando chegarem, eu meço cada um e faço a colisão igual ao desenho (para não ter parede invisível). Até lá fica a peça simples que já está no mapa.

**M01. `Ruptura_M01_Interceptor.glb`**: os 2 caças dos soldados no Hangar (bomb C)
> **Ficha**
> - **O que é:** caça interceptor militar humano estacionado no chão do hangar, pronto para decolar.
> - **Medidas:** 6,8 m de comprimento (do bico à cauda), 6,0 m de envergadura (ponta a ponta das asas), 2,45 m de altura (do chão ao topo da cauda).
> - **Frente:** bico pontudo cinza-claro, cabine de vidro ciano no alto, duas entradas de ar dos lados.
> - **Trás:** dois motores redondos lado a lado com brilho azul-claro, cauda vertical azul.
> - **Esquerda e direita:** asas retas e grossas em azul com faixa branca, trem de pouso curto (3 rodas), asas pequenas na cauda.
> - **3/4:** mostra tudo junto, com o caça apoiado no chão.
> - **Cores e materiais:** corpo branco-acinzentado de metal pintado, asas e cauda azul-forte, detalhes amarelos de perigo, vidro ciano brilhante, motores cinza-escuro.

**M02. `Ruptura_M02_Rochas.glb`** (folha com 4 rochas): mirante R1 a R4 e rochas da Porta Arrombada
> **Ficha**
> - **O que é:** 4 rochas espaciais diferentes, lado a lado, cada uma com sucata de metal cravada.
> - **Medidas:** cada rocha com cerca de 3 m de largura, 3 m de profundidade e 4 m de altura, com o topo quase plano (dá para ficar em pé em cima).
> - **Frente, trás, esquerda e direita:** lados irregulares, sem buracos onde o personagem possa entrar.
> - **3/4:** as 4 rochas juntas, separadas por um pequeno espaço.
> - **Cores e materiais:** pedra roxo-acinzentada com veios de cristal lilás, pedaços de chapa cinza e vigas amarelas presos na pedra.

**M03. `Ruptura_M03_Lajes_Quebradas.glb`** (folha com 3 peças): destroços da Porta Arrombada
> **Ficha**
> - **O que é:** 3 pedaços grandes de laje e chapa de nave arrancados e inclinados, como se tivessem caído lá dentro.
> - **Medidas:** cada peça com cerca de 4 m de comprimento, 2,5 m de largura e 2 a 4 m de altura (apoiada no chão).
> - **Frente e trás:** chapas grossas com o lado de cima plano e o de baixo com vigas aparecendo.
> - **Esquerda e direita:** bordas rasgadas, metal dobrado, fios soltos curtos (sem pontas finas compridas).
> - **3/4:** as 3 peças juntas.
> - **Cores e materiais:** uma roxa com nervuras verde-limão (nave alienígena), uma cinza-azulada com placa branca e faixa amarela (nave humana), uma misturando as duas, todas com marcas de queimado.

**M04. `Ruptura_M04_Console_Botao.glb`**: botão que liga o campo transparente da varanda
> **Ficha**
> - **O que é:** pequeno console de parede em pé, com um botão grande redondo.
> - **Medidas:** 0,5 m de largura, 0,5 m de profundidade e 1,55 m de altura.
> - **Frente:** botão redondo verde de 0,26 m no alto, com um anel brilhante em volta e um símbolo de escudo.
> - **Trás:** liso, com cabos curtos indo para o chão.
> - **Esquerda e direita:** laterais de metal com faixa amarela e preta.
> - **3/4:** o console inteiro em pé.
> - **Cores e materiais:** metal cinza-azulado da nave humana, botão verde brilhante, detalhes amarelos.

**M05. `Ruptura_M05_Moldura_Varanda.glb`**: moldura de metal das tábuas (passagem agachada)
> **Ficha**
> - **O que é:** batente de metal grosso em volta de uma abertura baixa e larga, onde vão as tábuas.
> - **Medidas:** 4,44 m de largura, 4,70 m de altura e 0,24 m de espessura. A abertura é de 2,40 m de largura e 1,35 m de altura, encostada no chão e centralizada.
> - **Frente e trás:** iguais, com a abertura VAZADA (sem as tábuas) e faixas de perigo amarelas em volta dela.
> - **Esquerda e direita:** mostram a espessura de 0,24 m, com rebites.
> - **3/4:** a moldura inteira em pé.
> - **Cores e materiais:** metal cinza-azulado com placas brancas e faixas amarelas, como as paredes da Véspera.

**M06. `Ruptura_M06_Carga_Suspensa.glb`**: as 2 cargas penduradas no fragmento do B
> **Ficha**
> - **O que é:** container de carga preso por correntes grossas a uma viga, balançando um pouco acima do chão.
> - **Medidas:** container com 1,7 m de largura, 1,9 m de profundidade e 2,1 m de altura; correntes até 3 m acima dele.
> - **Frente e trás:** porta com trava, faixa amarela, número pintado como símbolo (sem letras).
> - **Esquerda e direita:** reforços de metal nos cantos.
> - **3/4:** container com as correntes.
> - **Cores e materiais:** container laranja-escuro gasto, metal cinza nos cantos, correntes cinza-escuro.

**M07. `Ruptura_M07_Pedaco_Casco.glb`**: enfeite das bordas do vazio (sem colisão, fica longe)
> **Ficha**
> - **O que é:** pedaço grande de casco de nave arrancado, flutuando no espaço.
> - **Medidas:** cerca de 10 m de comprimento, 6 m de largura e 1 m de espessura.
> - **Frente e trás:** de um lado casco roxo com nervuras (alienígena), do outro casco cinza com janelas apagadas (humano).
> - **Esquerda e direita:** bordas rasgadas e queimadas.
> - **3/4:** a peça inteira inclinada.
> - **Cores e materiais:** roxo-escuro, cinza-azulado, bordas laranja-queimado.

### Resumo

| # | Arquivo | Onde | Ferramenta | Entra sozinho? |
|---|---|---|---|---|
| T01 | Ruptura_T01_Destrocos.jpg | Ruptura / Texturas | ChatGPT | Sim |
| T02 | Ruptura_T02_Rocha.jpg | Ruptura / Texturas | ChatGPT | Sim |
| T03 | Ruptura_T03_Madeira.jpg | Ruptura / Texturas | ChatGPT | Sim |
| T04 | Ruptura_T04_Campo.png | Ruptura / Texturas | ChatGPT (transparente) | Sim |
| T05 | Ruptura_T05_Borda_Rasgada.jpg | Ruptura / Texturas | ChatGPT | Sim |
| M01 | Ruptura_M01_Interceptor.glb | Ruptura / Modelos | ChatGPT + Tripo | Não (eu meço e encaixo) |
| M02 | Ruptura_M02_Rochas.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |
| M03 | Ruptura_M03_Lajes_Quebradas.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |
| M04 | Ruptura_M04_Console_Botao.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |
| M05 | Ruptura_M05_Moldura_Varanda.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |
| M06 | Ruptura_M06_Carga_Suspensa.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |
| M07 | Ruptura_M07_Pedaco_Casco.glb | Ruptura / Modelos | ChatGPT + Tripo | Não |

Se quiser começar por pouco: T01, T02 e M01 são as que mais mudam o visual.


---

## Pedidos de arte: Nácar e Véspera

Peça uma imagem por vez. Quando o pedido falar de "imagem anexa", anexe a tela holográfica que você já fez (`Nacar_T06_Tela_Holografica.png`), para manter o mesmo estilo.

### TEXTURAS (só ChatGPT)

Coloque na pasta **Nácar → Texturas**.

**1. `Nacar_T07_Navegacao.png`** (1920 × 1080): tela do meio do telão
> Usando o mesmo estilo da imagem anexa (tela holográfica de nave alienígena, fundo azul-escuro, linhas ciano, detalhes verde-limão e roxo, cartoon 3D de jogo mobile, símbolos alienígenas sem texto legível), crie a tela central de NAVEGAÇÃO, formato 16:9. No centro, a Lua grande, cinza com crateras, com uma linha de rota pontilhada verde-limão saindo de um ícone da nave-mãe roxa em forma de flecha e chegando até ela. À volta: pequenos ícones de naves aliadas roxas em formação, um anel de órbita, a distância até a Lua em números alienígenas, uma barra de velocidade, uma bússola circular, uma grade de coordenadas ao fundo e uma setinha de direção. Mesmos cantos arredondados, moldura brilhante e scanlines leves da imagem anexa. Imagem plana, de frente, ocupando tudo.

**2. `Nacar_T08_Armas_Frota.png`** (1920 × 1080): tela da esquerda do telão
> Usando o mesmo estilo da imagem anexa, crie a tela da esquerda de ARMAS E FROTA, formato 16:9.
> - **Em cima:** o painel de armas da nave-mãe, com 4 canhões alienígenas vistos de lado, cada um com uma barra de carga verde-limão (dois cheios, um carregando e um vermelho, sem energia), e um contador de mísseis com ícones.
> - **No meio:** o hangar, com a silhueta de 6 caças alienígenas roxos, 2 acesos ("prontos") e 4 apagados ("fora").
> - **Embaixo:** um radar largo com pontos verdes para as naves aliadas em volta e pontos vermelhos para as naves inimigas se aproximando, com setas e um alerta de mira vermelho.
>
> Símbolos alienígenas, sem texto legível. Mesmos cantos arredondados, brilho e scanlines da imagem anexa. Imagem plana, de frente, ocupando tudo.

**3. `Nacar_T09_Rachaduras.png`** (1024 × 1024, FUNDO TRANSPARENTE): bordas da brecha dos soldados
> Textura com fundo transparente de rachaduras e rasgos em casco de metal roxo de nave alienígena, estilo cartoon 3D de jogo mobile, roxo-escuro, com as bordas do rasgo brilhando em laranja-quente como metal derretido e rachaduras finas se espalhando para fora. O centro da imagem é um buraco vazio e transparente (onde fica a abertura), e as rachaduras formam uma moldura irregular em volta. Imagem plana, de frente, quadrada.

**4. `Nacar_T10_Janela_Vidro.png`** (1024 × 1024, FUNDO TRANSPARENTE): vidro das janelas
> Textura com fundo transparente de vidro de janela de nave espacial, estilo cartoon 3D de jogo mobile: vidro quase totalmente transparente, com leves reflexos diagonais brancos e ciano nos cantos, um brilho suave nas bordas e alguns riscos finos. O centro deve ficar bem transparente para enxergar o espaço do outro lado. Imagem plana, de frente, quadrada.

**5. `Vespera_T05_Rachaduras.png`** (1024 × 1024, FUNDO TRANSPARENTE): bordas da brecha dos aliens na Véspera
> Textura com fundo transparente de rachaduras e rasgos em casco de metal cinza-azulado de nave militar humana, com placas brancas e faixas amarelas de perigo, estilo cartoon 3D de jogo mobile, bordas do rasgo brilhando em laranja como metal derretido, fios soltos e rachaduras finas se espalhando. O centro é um buraco transparente e as rachaduras formam uma moldura irregular. Imagem plana, de frente, quadrada.

(Coloque esta na pasta da Véspera.)

### MODELOS 3D (ChatGPT faz a imagem, depois o Tripo transforma em 3D)

Para todos, cole este texto antes do pedido:
> Crie a imagem de UM objeto de videogame, sozinho, centralizado, em vista 3/4 levemente de cima, fundo branco liso, sem sombra no chão, sem texto, sem personagens. Estilo cartoon 3D estilizado de jogo mobile de tiro, formas simples e grossas, cantos arredondados, cores fortes. Silhueta clara, sem partes finas soltas, fácil de transformar em modelo 3D.

No Tripo, use **Image to 3D**, estilo cartoon, com **5.000 a 10.000 polígonos** (a nave e o bico podem ir até 15.000), e exporte em **GLB**. Coloque os arquivos na pasta **Modelos** do mapa correspondente.

**6. `Nacar_N01_Nave_Soldados.glb`** (cerca de 14 m de comprimento, rampa de 4 m)
> Nave de desembarque militar humana de ficção científica, cinza-azulado e branco com faixas amarelas e luzes azuis, formato robusto e quadrado, dois motores grandes atrás, cabine com vidro na frente, e uma grande rampa de desembarque ABERTA na lateral, descendo, com o interior iluminado.

**7. `Vespera_N02_Nave_Alien.glb`** (cerca de 14 m de comprimento, rampa de 4 m)
> Nave de desembarque alienígena, casco roxo-escuro com curvas orgânicas em forma de garras, nervuras e luzes verde-limão, cristal verde no topo, formato largo e arredondado, com uma grande rampa de desembarque ABERTA na lateral, descendo, com o interior iluminado em verde.

**8. `Nacar_J01_Janela.glb`** (moldura de 3 m de largura × 2 m de altura)
> Moldura de janela de nave alienígena, roxa com nervuras curvas e grossas, um cristal verde-limão no topo e pequenas luzes verde-limão na base, com o MEIO VAZADO (sem vidro), retangular com cantos arredondados, vista de frente levemente de lado.

**9. `Nacar_J02_Bico.glb`** (cerca de 18 m de largura × 9 m de altura × 12 m de comprimento)
> Ponta do bico de uma nave-mãe alienígena, em forma de ponta de flecha curvada, roxo-escuro com nervuras e luzes verde-limão, com uma grande abertura frontal VAZADA para uma janela panorâmica (sem vidro), vista 3/4 de frente.

**10. `Nacar_J03_Telao.glb`** (suporte do telão, cerca de 6 m de largura)
> Suporte flutuante de telão holográfico alienígena: três molduras finas roxas lado a lado, levemente curvadas como um painel panorâmico, com o MEIO VAZADO (sem tela), presas a uma base flutuante com cristais verde-limão e luzes ciano embaixo, sem cabos no chão.

**11. `Nacar_J04_Barreira.glb`** (emissor da barreira de energia da brecha, cerca de 10 m de largura)
> Par de colunas emissoras de campo de força alienígenas, roxas com anéis e luzes ciano brilhantes, ligadas por uma barra no topo e outra no chão, formando um portal retangular VAZADO no meio (sem o campo de energia, só a estrutura).

### Resumo

| # | Arquivo | Onde | Ferramenta |
|---|---|---|---|
| 1 | Nacar_T07_Navegacao.png | Nácar / Texturas | ChatGPT |
| 2 | Nacar_T08_Armas_Frota.png | Nácar / Texturas | ChatGPT |
| 3 | Nacar_T09_Rachaduras.png | Nácar / Texturas | ChatGPT (transparente) |
| 4 | Nacar_T10_Janela_Vidro.png | Nácar / Texturas | ChatGPT (transparente) |
| 5 | Vespera_T05_Rachaduras.png | Véspera | ChatGPT (transparente) |
| 6 | Nacar_N01_Nave_Soldados.glb | Nácar / Modelos | ChatGPT + Tripo |
| 7 | Vespera_N02_Nave_Alien.glb | Véspera / Modelos | ChatGPT + Tripo |
| 8 | Nacar_J01_Janela.glb | Nácar / Modelos | ChatGPT + Tripo |
| 9 | Nacar_J02_Bico.glb | Nácar / Modelos | ChatGPT + Tripo |
| 10 | Nacar_J03_Telao.glb | Nácar / Modelos | ChatGPT + Tripo |
| 11 | Nacar_J04_Barreira.glb | Nácar / Modelos | ChatGPT + Tripo |

Se preferir economizar créditos no Tripo, os itens 8, 10 e 11 podem ir numa folha só (3 objetos lado a lado). Nesse caso, mande na ordem: janela, telão e barreira.


---

# Personagens e animações (bomba, kit, coldre)

### Arte que ajudaria (texto pronto para colar no ChatGPT e gerar na Tripo)

Hoje as peças são simples, feitas no próprio jogo. Para cada uma, peça as vistas **frente, trás, esquerda, direita e 3/4**, com as medidas em metros, como nas fichas.

1. **Aparelho da bomba (soldado):** "Aparelho de bomba de videogame estilo cartoon/chibi, caixa retangular de 0,32 m × 0,10 m × 0,22 m, teclado numérico 3×3 com teclas grandes cinza-claro, botão verde comprido 'GO' abaixo do teclado, visor pequeno verde à esquerda, três fios coloridos (vermelho, azul, amarelo) presos em cima, luz vermelha no canto. Cores azul-acinzentado e preto. Vistas frente, trás, esquerda, direita, 3/4 e de cima; medidas em metros."
2. **Aparelho da bomba (alien):** "Mesma função e medidas do anterior, em estilo alienígena orgânico roxo com detalhes verde-neon brilhantes, teclas arredondadas, visor verde. Vistas frente, trás, esquerda, direita, 3/4 e de cima."
3. **Kit de desarme (controle de mão):** "Controle portátil de desarme cartoon, 0,07 m × 0,03 m × 0,12 m, visor no topo, 4 botões grandes, antena curta, cabo enrolado saindo de trás. Versão soldado (cinza e azul) e versão alien (roxo com verde-neon). Vistas frente, trás, esquerda, direita e 3/4."
4. **Alicate cortador:** "Alicate de corte cartoon, 0,16 m de comprimento, cabos vermelhos emborrachados, ponta metálica. Vistas de cima, de lado e 3/4."
5. **Suporte das costas e coldre:** "Alça/suporte de costas para fuzil (faixa diagonal com duas presilhas) e coldre de perna para pistola, estilo cartoon militar (soldado: azul-acinzentado; alien: roxo orgânico). Coldre de 0,22 m × 0,12 m × 0,06 m. Vistas frente, trás, esquerda, direita e 3/4."
6. *(Opcional)* **Luvas com dedos separados** para o Soldado 1 e garras separadas para o Alien 1, para o gesto de apontar ficar perfeito: "mão em pose de punho fechado com indicador esticado, mesma luva do personagem".


### Pendências e pedidos de arte

- **Soldado 2:** o modelo da Tripo segura uma arma colada nas mãos. Os braços funcionam, mas a peça colada pode deformar em poses extremas. Para ficar perfeito: um modelo novo em pose A, sem arma.
  Texto para o ChatGPT/Tripo: "Soldado chibi nível 2, mesmo visual atual, em pose A (braços abertos uns 45° para baixo, mãos abertas e vazias, sem arma), vistas frente, trás, esquerda, direita e 3/4, altura 1,9 m".
- **Soldado 4 e Soldado 5:** as capas seguem o corpo (pesos automáticos) e não balançam sozinhas.
- **Alien 5:** os tentáculos também só seguem o corpo.
- Soldado 4 e Soldado 5 são muito parecidos entre si nos arquivos originais (`modelos_originais_tripo.jpg`).

