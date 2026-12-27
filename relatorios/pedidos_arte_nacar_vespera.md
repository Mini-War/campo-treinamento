# Pedidos de arte: Nácar e Véspera

Peça uma imagem por vez. Quando o pedido falar de "imagem anexa", anexe a tela holográfica que você já fez (`Nacar_T06_Tela_Holografica.png`), para manter o mesmo estilo.

## TEXTURAS (só ChatGPT)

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

## MODELOS 3D (ChatGPT faz a imagem, depois o Tripo transforma em 3D)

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

## Resumo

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
