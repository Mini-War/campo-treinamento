# Pedidos de arte: Ruptura

O Ruptura já está jogável com o que o jogo tem. Esta lista é só para ele ficar bonito.

Peça **uma imagem por vez** no ChatGPT. Os nomes dos arquivos têm que ficar exatamente como estão aqui.

## O que já existe e foi reaproveitado (não precisa pedir)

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

## TEXTURAS (só ChatGPT)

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

## MODELOS 3D (ChatGPT faz a imagem, depois o Tripo transforma em 3D)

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

## Resumo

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
