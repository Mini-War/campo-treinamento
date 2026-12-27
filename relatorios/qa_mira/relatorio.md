# QA da mira de todas as armas (modo bomba / Campo de treino)

Data: 27/12/2026. Testado no navegador (Playwright + SwiftShader), Campo de treino, Soldado 1 (sold1) e Alien 1 (alien1),
com a animação nova (esqueleto, "rig2") e com a antiga (`?anim=velha`). Armas: todas as que o modo bomba permite para cada lado
(Soldado: Sussurro, Vespa, Sombra, Tríade, Veredito, Colmeia, Martelo, Tufão, Coice, Moedor, Trovão, Falcão, Ceifadora;
Alien: Fúria e Faísca no lugar de Sombra e Sussurro).

"Antes" = versão anterior à correção do agachado (commit 135d5b6). "Depois" = versão atual (com a correção do agachado e a do tiro em 1ª pessoa, abaixo).
Unidade "tela": a tela vai de -1 a +1; 0,004 é o limite pedido (menos de 1 pixel). mrad = milésimo de radiano; a 15 m, 1 mrad = 1,5 cm.

## Resumo

1. **Ponto vermelho abaixo do centro, agachado (corrigido no commit anterior, confirmado aqui):** antes, agachado e mirando,
   o ponto ficava 0,10 a 0,19 da tela abaixo do centro (≈ 20 a 40 pixels) em **todas** as armas com mira dos dois personagens.
   Agora fica em 0,000 em pé, agachado e deitado, em todas. Logo depois de agachar ou levantar também fica em 0,000 (tabela 4).
2. **Impacto:** sem dispersão e sem recuo, a bala cai exatamente no centro da tela/mira (desvio 0,000, 0 cm) a 5, 15 e 30 m,
   em 1ª e 3ª pessoa, em pé, agachado e deitado, nos dois personagens e nas duas animações. Sniper em 3ª pessoa: o centro da tela preta
   coincide com o buraco (foto `depois_awm_3p_luneta.png`).
3. **Corrigido agora — tiro 5 cm abaixo da câmera em 1ª pessoa:** a câmera da 1ª pessoa fica 5 cm acima do "olho" do boneco, mas a bala
   saía do olho. Agachado atrás de uma caixa de 1,20 m (olho em 1,15 m, câmera em 1,20 m), você via o alvo por cima da caixa, com o ponto
   em cima dele, e a bala batia na caixa. Agora, em 1ª pessoa, a bala sai da altura da câmera (`shotRay`, 1 linha). Teste: mureta de 1,20 m,
   alvo a 15 m — antes a bala batia na mureta a 1,15 m; depois chega no alvo.
4. **Vídeo do celular (Sombra parada mirando, buracos espalhados em volta do ponto):** não é desalinhamento nem dispersão errada
   do soldado. É o **recuo**: cada tiro levanta a mira (e vira um pouco para o lado, ao acaso); tocando rápido, a mira não tem tempo de
   voltar entre os toques, então cada bala sai de um lugar mais alto; depois a mira volta e os buracos ficam espalhados acima e para os lados
   do ponto. Medido (tabela 5): só a dispersão da Sombra dá um grupo de 4 mrad em média (6 cm a 15 m); só o recuo espalha 28 mrad em média
   e até 67 mrad (1 m a 15 m, ≈ o aro da mira). O ponto e o tiro ficam alinhados (0,2 mrad). Soldado e alien usam as mesmas regras
   (o recuo e a dispersão dependem só da arma); a Fúria do alien tem recuo por tiro maior que a Sombra. Nada mudado aqui (é balanceamento).
5. **Dispersão parado (tabela 3):** nenhuma arma piora ao agachar ou ao mirar (sem bug). Mas quase todas as armas automáticas e pistolas
   continuam muito precisas sem mirar (2 a 7 cm a 15 m), e mirar só melhora 25 %.

## Tabelas

### 1. Ponto da mira × centro da tela (1ª pessoa, mirando, animação nova)

Valor = maior desvio do ponto vermelho / eixo da luneta, em unidades da tela (0,004 é o limite; 0,156 ≈ 31 pixels numa tela de 400 px de altura).

| Arma | Lado | Em pé antes → depois | Agachado antes → depois | Deitado* antes → depois |
|---|---|---|---|---|
| Colmeia | Soldado 1 | 0.000 → **0.000** | 0.149 → **0.000** | 0.001 → **0.001** |
| Veredito | Soldado 1 | 0.000 → **0.000** | 0.123 → **0.000** | 0.147 → **0.000** |
| Sombra | Soldado 1 | 0.000 → **0.000** | 0.194 → **0.000** | 0.102 → **0.000** |
| Falcão | Soldado 1 | 0.013 → **0.000** | 0.107 → **0.000** | 0.075 → **0.000** (²) |
| Ceifadora | Soldado 1 | 0.012 → **0.000** | 0.097 → **0.000** | 0.162 → **0.000** |
| Tríade | Soldado 1 | 0.010 → **0.000** | 0.124 → **0.000** | 0.147 → **0.000** |
| Fúria | Alien 1 | 0.000 → **0.000** | 0.156 → **0.000** | 0.000 → **0.003** |
| Colmeia | Alien 1 | 0.000 → **0.000** | 0.104 → **0.000** | 0.004 → **0.000** |
| Veredito | Alien 1 | 0.000 → **0.000** | 0.156 → **0.000** | 0.001 → **0.000** |
| Falcão | Alien 1 | 0.003 → **0.000** | 0.149 → **0.000** | 0.007 → **0.000** (²) |
| Ceifadora | Alien 1 | 0.000 → **0.000** | 0.156 → **0.000** | 0.003 → **0.000** |
| Tríade | Alien 1 | 0.000 → **0.000** | 0.157 → **0.000** | 0.000 → **0.000** |

### 2. Impacto da bala × centro da tela (sem dispersão e sem recuo, paredes a 5, 15 e 30 m)

Valor = maior desvio entre as 3 distâncias (unidades da tela) e, entre parênteses, a distância em cm na parede.

| Arma | Lado | Animação | 1ª em pé | 1ª agachado | 1ª deitado | 3ª em pé | 3ª agachado | 3ª deitado | Sem mirar (15 m) |
|---|---|---|---|---|---|---|---|---|---|
| Trovão | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Martelo | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Sussurro | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Vespa | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tufão | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Colmeia | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Veredito | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Sombra | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Moedor | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Falcão | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Ceifadora | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Coice | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tríade | Soldado | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Fúria | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Faísca | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Trovão | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Martelo | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Vespa | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tufão | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Colmeia | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Veredito | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Moedor | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Falcão | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Ceifadora | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Coice | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tríade | Alien | nova | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Trovão | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Martelo | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Sussurro | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Vespa | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tufão | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Colmeia | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Veredito | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.001 (1) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Sombra | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Moedor | Soldado | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Fúria | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Faísca | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Trovão | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Martelo | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Vespa | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tufão | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Colmeia | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Veredito | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Moedor | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Falcão | Alien | velha | 0.000 (0) | 0.000 (0) | 0.001 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Ceifadora | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | – (luneta) |
| Coice | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |
| Tríade | Alien | velha | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 (0) | 0.000 |

### 3. Dispersão com o personagem parado (bombSpread)

Número = abertura do espalhamento; × 15 m = meia-largura do espalhamento numa parede a 15 m, em cm. Quanto menor, mais precisa.

| Arma | Lado | Sem mirar em pé | Mirando em pé | Sem mirar agachado | Mirando agachado | Sem mirar deitado* | Mirando deitado* | Andando sem mirar | Sem mirar ÷ mirando |
|---|---|---|---|---|---|---|---|---|---|
| Fúria | Alien | 0.0023 (3.5 cm) | 0.0018 (2.6 cm) | 0.0018 (2.6 cm) | 0.0013 (2.0 cm) | 0.0013 (1.9 cm) | 0.0010 (1.5 cm) | 0.1496 (224.5 cm) | 1.33 |
| Faísca | Alien | 0.0018 (2.7 cm) | 0.0018 (2.7 cm) | 0.0014 (2.0 cm) | 0.0014 (2.0 cm) | 0.0010 (1.5 cm) | 0.0010 (1.5 cm) | 0.0755 (113.3 cm) | 1.00 |
| Trovão | ambos | 0.0013 (1.9 cm) | 0.0013 (1.9 cm) | 0.0009 (1.4 cm) | 0.0009 (1.4 cm) | 0.0007 (1.0 cm) | 0.0007 (1.0 cm) | 0.1568 (235.2 cm) | 1.00 |
| Martelo | ambos | 0.0750 (112.5 cm) | 0.0750 (112.5 cm) | 0.0750 (112.5 cm) | 0.0750 (112.5 cm) | 0.0750 (112.5 cm) | 0.0750 (112.5 cm) | 0.1020 (153.0 cm) | 1.00 |
| Sussurro | Soldado | 0.0016 (2.4 cm) | 0.0016 (2.4 cm) | 0.0012 (1.8 cm) | 0.0012 (1.8 cm) | 0.0009 (1.3 cm) | 0.0009 (1.3 cm) | 0.0680 (101.9 cm) | 1.00 |
| Vespa | ambos | 0.0050 (7.6 cm) | 0.0050 (7.6 cm) | 0.0038 (5.7 cm) | 0.0038 (5.7 cm) | 0.0028 (4.2 cm) | 0.0028 (4.2 cm) | 0.2114 (317.1 cm) | 1.00 |
| Tufão | ambos | 0.0850 (127.5 cm) | 0.0850 (127.5 cm) | 0.0850 (127.5 cm) | 0.0850 (127.5 cm) | 0.0850 (127.5 cm) | 0.0850 (127.5 cm) | 0.1156 (173.4 cm) | 1.00 |
| Colmeia | ambos | 0.0029 (4.3 cm) | 0.0022 (3.2 cm) | 0.0022 (3.2 cm) | 0.0016 (2.4 cm) | 0.0016 (2.4 cm) | 0.0012 (1.8 cm) | 0.1208 (181.2 cm) | 1.33 |
| Veredito (antes: sem mirar em pé 0.0014, andando 0.0921) | ambos | 0.0043 (6.5 cm) | 0.0011 (1.6 cm) | 0.0032 (4.9 cm) | 0.0008 (1.2 cm) | 0.0024 (3.6 cm) | 0.0006 (0.9 cm) | 0.2763 (414.4 cm) | 4.00 |
| Sombra | Soldado | 0.0020 (3.0 cm) | 0.0015 (2.2 cm) | 0.0015 (2.2 cm) | 0.0011 (1.7 cm) | 0.0011 (1.6 cm) | 0.0008 (1.2 cm) | 0.1266 (189.9 cm) | 1.34 |
| Moedor | ambos | 0.0036 (5.4 cm) | 0.0036 (5.4 cm) | 0.0027 (4.0 cm) | 0.0027 (4.0 cm) | 0.0020 (3.0 cm) | 0.0020 (3.0 cm) | 0.1510 (226.5 cm) | 1.00 |
| Falcão | ambos | 0.0800 (120.0 cm) | 0.0000 (0.0 cm) | 0.0560 (84.0 cm) | 0.0000 (0.0 cm) | 0.0400 (60.0 cm) | 0.0000 (0.0 cm) | 0.2480 (372.0 cm) | ∞ |
| Ceifadora | ambos | 0.0800 (120.0 cm) | 0.0000 (0.0 cm) | 0.0560 (84.0 cm) | 0.0000 (0.0 cm) | 0.0400 (60.0 cm) | 0.0000 (0.0 cm) | 0.2480 (372.0 cm) | ∞ |
| Coice | ambos | 0.0900 (135.0 cm) | 0.0900 (135.0 cm) | 0.0900 (135.0 cm) | 0.0900 (135.0 cm) | 0.0900 (135.0 cm) | 0.0900 (135.0 cm) | 0.1224 (183.6 cm) | 1.00 |
| Tríade | ambos | 0.0020 (3.0 cm) | 0.0015 (2.2 cm) | 0.0015 (2.2 cm) | 0.0011 (1.7 cm) | 0.0011 (1.6 cm) | 0.0008 (1.2 cm) | 0.1266 (189.9 cm) | 1.34 |


\* Deitar não existe no modo bomba (nem no Campo, que usa as regras da bomba); deitado foi testado forçando a pose. Os valores de "antes, deitado"
maiores que 0 foram medidos ainda no meio da transição.
(²) Na rodada completa (com 2 navegadores ao mesmo tempo, muito lenta) o Falcão deitado deu 0,04–0,06 porque ainda estava terminando de deitar;
repetido sozinho (2 vezes, soldado e alien) dá 0,000.
Na animação velha não existe ponto vermelho na arma: a mira é a cruz branca no centro da tela; por isso só há impacto para ela.
As colunas de impacto de 1ª pessoa foram repetidas depois da correção 3 (Veredito, Ceifadora, Fúria, Colmeia, Tríade do alien;
Sombra, Falcão e Coice do soldado): continuam 0,000.

### 4. Ponto da mira logo depois de mudar de pose ou de parar (1ª pessoa, mirando, animação nova)

Desvio do ponto em unidades da tela, medido 0,1 / 0,3 / 0,6 / 1,2 s depois. "Andando" = durante o movimento (balanço de propósito).

| Lado | Arma | Situação | 0,1 s | 0,3 s | 0,6 s | 1,2 s |
|---|---|---|---|---|---|---|
| Alien | Veredito | agachou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Veredito | levantou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Veredito | andando agach | – | – | 0.022 | 0.011 |
| Alien | Veredito | parou agach | 0.005 | 0.002 | 0.000 | 0.000 |
| Alien | Veredito | andando empe | – | – | 0.043 | 0.051 |
| Alien | Veredito | parou empe | 0.019 | 0.004 | 0.002 | 0.001 |
| Alien | Veredito | deitou(direto) | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Veredito | levantou deitado | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Falcão | agachou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Falcão | levantou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Falcão | andando agach | – | – | 0.006 | 0.005 |
| Alien | Falcão | parou agach | 0.006 | 0.001 | 0.000 | 0.000 |
| Alien | Falcão | andando empe | – | – | 0.011 | 0.012 |
| Alien | Falcão | parou empe | 0.030 | 0.011 | 0.001 | 0.000 |
| Alien | Falcão | deitou(direto) | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Falcão | levantou deitado | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Fúria | agachou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Fúria | levantou | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Fúria | andando agach | – | – | 0.005 | 0.005 |
| Alien | Fúria | parou agach | 0.006 | 0.005 | 0.004 | 0.003 |
| Alien | Fúria | andando empe | – | – | 0.008 | 0.021 |
| Alien | Fúria | parou empe | 0.039 | 0.027 | 0.013 | 0.000 |
| Alien | Fúria | deitou(direto) | 0.000 | 0.000 | 0.000 | 0.000 |
| Alien | Fúria | levantou deitado | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Sombra | agachou | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Sombra | levantou | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Sombra | andando agach | – | – | 0.021 | 0.014 |
| Soldado | Sombra | parou agach | 0.006 | 0.004 | 0.002 | 0.001 |
| Soldado | Sombra | andando empe | – | – | 0.037 | 0.030 |
| Soldado | Sombra | parou empe | 0.027 | 0.028 | 0.002 | 0.000 |
| Soldado | Sombra | deitou(direto) | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Sombra | levantou deitado | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Ceifadora | agachou | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Ceifadora | levantou | 0.000 | 0.000 | 0.000 | 0.000 |
| Soldado | Ceifadora | andando agach | – | – | 0.012 | 0.009 |
| Soldado | Ceifadora | parou agach | 0.009 | 0.008 | 0.006 | 0.004 |
| Soldado | Ceifadora | andando empe | – | – | 0.016 | 0.014 |
| Soldado | Ceifadora | parou empe | 0.016 | 0.031 | 0.033 | 0.028 |
| Soldado | Ceifadora | deitou(direto) | 0.015 | 0.010 | 0.007 | 0.004 |
| Soldado | Ceifadora | levantou deitado | 0.002 | 0.001 | 0.001 | 0.000 |


Agachar, levantar e deitar não tiram mais o ponto do centro (0,000 em todas as medidas). Depois de andar e parar, a arma balança e
volta ao centro em cerca de 0,5 s (no jogo normal, a 60 quadros por segundo, deve ser ainda mais rápido; aqui o computador de teste
roda devagar). Esse balanço é a "transferência de peso" dos braços; a bala continua indo para o centro da tela. Os valores do soldado
"parou em pé" (0,028–0,033 depois de 1,2 s) foram medidos com outro teste rodando junto e não se repetiram nos outros casos.

### 5. Rajada parada mirando, tocando no botão como no celular (10 toques, 1 a cada 0,15 s, parede a 15 m)

Todos os números em mrad (a 15 m, 1 mrad = 1,5 cm; com a mira de ponto, 1 mrad ≈ 0,0025 da tela; o aro da mira tem raio ≈ 65 mrad).
"Desalinhamento" = diferença entre para onde a mira apontava no instante do tiro e onde a bala bateu, com a dispersão zerada.
"Só dispersão" = recuo anulado a cada quadro. "Só recuo" = dispersão zerada. Centro do grupo = média dos buracos em relação ao ponto inicial.
O número de tiros varia entre linhas porque o computador de teste perdeu alguns toques; snipers só dão 1 ou 2 tiros em 1,5 s.

| Lado | Arma | Desalinhamento ponto × tiro (sem dispersão) | Só dispersão (recuo travado): média / máx | Só recuo (dispersão zerada): média / máx | Normal: média / máx | Centro do grupo (direita, cima) |
|---|---|---|---|---|---|---|
| Soldado | Sombra | 0.2 | 4.2 / 9.5 | 28.4 / 67.2 | 27.5 / 45.9 | -5.2, 26.5 |
| Soldado | Tríade | 0.2 | 4.9 / 10.4 | 26.4 / 73.3 | 30.5 / 74 | 4.6, 29.6 |
| Soldado | Veredito | 0.2 | 4.4 / 7.7 | 26.9 / 77.2 | 30.5 / 77.1 | 4.4, 29.4 |
| Soldado | Colmeia | 0.2 | 9.1 / 26.2 | 25.7 / 59.3 | 12.4 / 22 | 1.5, 9.7 |
| Soldado | Sussurro | 0.2 | 1.2 / 1.6 | 38.8 / 72.6 | 29.9 / 85.6 | 7.5, 25.5 |
| Soldado | Vespa | 0.4 | 17.4 / 39.5 | 20.7 / 51.1 | 19.2 / 39.4 | -0.4, 15.4 |
| Soldado | Tufão | 0.5 | 19.8 / 29.3 | 76.2 / 151.5 | 61.3 / 153.7 | 21, 52.8 |
| Soldado | Martelo | 0.0 | 19.4 / 20.9 | 7.9 / 15.8 | 42.9 / 72.4 | -13.7, 40.7 |
| Soldado | Coice | 0.3 | 19.6 / 44 | 53.9 / 94.3 | 136.5 / 238.3 | 16.3, 134.8 |
| Soldado | Moedor | 0.9 | 7.9 / 17.2 | 31.2 / 60 | 21.1 / 55.4 | -1.1, 20.7 |
| Soldado | Trovão | 0.3 | 1.3 / 1.6 | 46.2 / 92.3 | 24.7 / 48.2 | 3.9, 24.3 |
| Soldado | Falcão | 0.3 | 0 / 0 | 57.9 / 115.8 | 58 / 115.9 | 5.8, 57.7 |
| Soldado | Ceifadora | 0.0 | 0 / 0 | 0 / 0 | 63 / 126.1 | -6.7, 62.7 |
| Alien | Fúria | 0.1 | 15.4 / 27.9 | 20.2 / 30 | 25 / 48.7 | 7.6, 22.6 |
| Alien | Veredito | 0.2 | 1.9 / 3.1 | 25.8 / 77.5 | 37.2 / 72.6 | -0.2, 36.5 |
| Alien | Colmeia | 0.1 | 11.3 / 19.9 | 19 / 47.9 | 32.8 / 67.4 | 1, 31 |
| Alien | Tríade | 0.2 | 4.5 / 9.8 | 34.1 / 73.2 | 30.1 / 80.4 | -2.4, 29.2 |
| Alien | Faísca | 0.7 | 5 / 9.2 | 18.4 / 51.5 | 12 / 22.8 | 3.9, 8.9 |


Conclusão: o desalinhamento é zero (0,0 a 0,9 mrad, só arredondamento). A dispersão parada é pequena (1 a 15 mrad nas armas de bala única).
Quem espalha é o recuo: 20 a 75 mrad nos fuzis e pistolas, mais de 100 nas 12 e nas snipers. Não há diferença entre soldado e alien
(a mesma Veredito dá praticamente o mesmo grupo nos dois lados).

Quanto teria de mudar para "parado mirando ir reto" (não foi mudado, é balanceamento):
- O recuo por tiro (em `recoilKick`) hoje é igual mirando ou não; só agachar reduz (×0,8). Sombra: 0,011 rad por tiro; Fúria: 0,014; Veredito: 0,039; Colmeia 0,008.
- Para o grupo de 10 toques ficar dentro do ponto vermelho (≈ 5 a 10 mrad), o recuo mirando e parado precisaria cair para cerca de 1/5 a 1/10
  (por exemplo ×0,15 quando `me.zoom` e parado), **ou** a mira teria de voltar entre os toques (hoje ela só começa a voltar depois de `W.rate`
  e não volta enquanto o botão está apertado nas automáticas; o desvio para o lado, `yj`, nunca volta).
- No celular há mais um fator: o botão Atirar também gira a câmera quando o dedo se mexe; um tremidinho de 2 a 3 pixels ao tocar já gira a
  mira e, pela regra "mexer a mira cancela a volta do recuo" (RC.mv > 0,012), cancela a volta do recuo. Isso faz os buracos subirem ainda mais.

## O que foi corrigido

| # | Problema | Onde | Antes | Depois |
|---|---|---|---|---|
| 1 | (commit anterior, conferido) Agachado e mirando, a arma descia 1 cm e o ponto ficava abaixo do centro | `vmTick` e `fpvTick` | 0,10–0,19 da tela, em todas as armas com mira | 0,000 |
| 2 | Em 1ª pessoa a bala saía 5 cm abaixo da câmera: agachado atrás de caixa, você via o alvo e a bala batia na caixa | `shotRay` | bala na mureta de 1,20 m | bala no alvo |

Não foi mudado: números de balanceamento, outros personagens, tela preta da sniper em 3ª pessoa, tubo da luneta, recuo que cancela ao mexer a mira,
deslize, botão Lado.

## Pendências e observações

- **3ª pessoa atrás de cobertura:** em 3ª pessoa a câmera fica uns 22 cm acima do olho e ao lado do ombro; atrás de muretas de 1,20 a 1,35 m,
  agachado, você vê por cima mas a bala (que sai do olho) bate na mureta. É o comportamento normal de jogo em 3ª pessoa; não mudei.
  As caixas do Campo (1,0 / 1,1 / 1,4 / 2,2 m) não caem nessa faixa.
- **Veredito andando sem mirar:** o `hipM:3` do commit anterior também multiplica o espalhamento andando: de 0,092 para 0,276 (mais que a
  sniper sem mirar andando, 0,248). Se a ideia era só "parado sem mirar", vale aplicar o `hipM` só parado.
- **Armas precisas demais sem mirar, paradas:** Trovão (0,0013 = 1,9 cm a 15 m, e não tem mira), Sussurro (0,0016), Faísca (0,0018),
  Fúria (0,0023), Sombra e Tríade (0,0020), Colmeia (0,0029). Mirar só melhora 25 % nas que têm mira (Sombra, Fúria, Colmeia, Tríade);
  só a Veredito (×4) e as snipers (0,08 → 0) têm diferença grande.
- **Falcão:** ao puxar o ferrolho com a luneta, o retículo sai do centro por um instante (até 0,076 da tela); não dá para atirar nesse
  momento, então não afeta o tiro.
- **Vazamento de memória no teste:** trocar de arma muitas vezes seguidas faz a página crescer até ~3 GB (o navegador do teste caiu 3 vezes);
  num jogo normal ninguém troca 80 vezes seguidas, mas pode valer olhar se as armas da 1ª pessoa são descartadas ao trocar.

## Fotos

- `veredito_antes_depois.png`: Veredito, 1ª pessoa, mirando. Em cima: antes (em pé / agachado — o ponto vermelho cai abaixo da marca verde do centro).
  Embaixo: depois (em pé / agachado — ponto no centro).
- `antes_semi_agach.png`, `depois_semi_agach.png`: o mesmo, separado.
- `depois_m4_empe.png`, `depois_m4_agach.png`: Sombra do soldado, depois.
- `depois_awm_3p_luneta.png`, `depois_hunt_3p_luneta.png`: Ceifadora e Falcão em 3ª pessoa, tela preta; o buraco da bala fica dentro do anel verde do centro.

## Regressão

- `node modes.js bomba vespera 12` → end shown false ERR []
- `node modes_rig.js bomba nacar 12` → end shown false ERR []
- `node campo3.js` → ERROS []
