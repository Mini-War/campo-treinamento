# Lista de desempenho (o que deixa o jogo travando)

Ordem: primeiro o que dá mais ganho com menos trabalho. ✅ = já arrumado (rodada 1 ou 2; números da rodada 2 no `relatorio.md`, seção "Rodada 2").

Medido em Chromium sem placa de vídeo (desenho por software), com 12 bonecos no Plante a Bomba, dificuldade Impossível.
O processador daqui é mais lento que um Ryzen 5, então no PC os tempos são menores, mas a proporção é a mesma.
Detalhes e números: `relatorio.md`.

| # | Problema (simples) | Onde | Custo medido | Conserto | Ganho | Risco | Esforço |
|---|---|---|---|---|---|---|---|
| 1 ✅ | **Travada de meio segundo a cada morte.** Quando um boneco morre, a arma cai da mão (é uma cópia da arma). O three.js copiava os "dados extras" da arma por JSON. Esses dados tinham um objeto 3D dentro, então ele transformava todas as texturas em imagem PNG. | `rigDropGun` → `Object3D.clone` → `userData` → `toJSON` → `canvas.toDataURL` | **400 a 460 ms por morte** (Véspera e Base Lunar). Numa partida com 12 bonecos isso acontece dezenas de vezes | A cópia agora pula essas referências pesadas (objeto 3D, material, textura, geometria). Números, textos e vetores continuam copiados | Morte agora custa **~20 ms** (20 vezes menos) | Baixo (antes essas referências viravam um objeto sem uso) | Pequeno |
| 2 ✅ | **Memória que não volta ao sair da partida.** Cada mapa deixava as geometrias e texturas presas na placa de vídeo. Quanto mais partidas, mais pesado | `clearWorld` | Depois de 6 partidas: 737 geometrias e 445 texturas presas (começa com 61 e 23) | Ao trocar de mapa, libera geometrias e texturas do mapa antigo; etiquetas de nome antigas também | 6 partidas: **88 geometrias** (estável) e 126 texturas | Baixo (se algo for usado de novo, o three.js manda de novo sozinho) | Pequeno |
| 3 ✅ | **Peças do mapa desenhadas mesmo atrás da câmera.** As peças repetidas (Kepler, Véspera) eram desenhadas todas juntas, sem recorte | `InstancedMesh` com `frustumCulled=false` | Kepler: 3,6 milhões de triângulos por quadro; Véspera: 0,86 milhão | Divide as peças pesadas em blocos de 40 m com esfera de recorte certa | Média em 8 direções: **Kepler −42%** (2,1 mi), **Véspera −33%** (0,58 mi). Imagem igual | Baixo | Pequeno |
| 4 ✅ | **Sem opção de qualidade automática / sem contador de FPS** | Configurações | — | "Qualidade gráfica: Automático / Alta / Média / Baixa / Econômico", "Limite de FPS" e "Mostrar FPS na tela". O automático começa em Alta no PC e Média no celular e desce um nível se ficar abaixo de 40 FPS | No celular: resolução limitada (1,25×) e luzes desligadas em Baixa | Baixo | Médio |
| 5 ✅ | **Navegador sem placa de vídeo não avisava** | início | — | Detecta SwiftShader/llvmpipe/"Basic Render Driver" e mostra uma vez um aviso de como ligar a aceleração; o automático vai para Baixa | — | Baixo | Pequeno |
| 6 ✅ (parcial) | **Shaders montados no meio do jogo** (no Windows o Chrome usa D3D11 e cada shader novo pode travar 50–300 ms) | começo da partida | 17 a 30 shaders no primeiro segundo; 1 a 3 chegam depois (modelos que carregam depois) | `renderer.compile` no começo e de novo em 1,5 s e 4 s | Tira parte das travadas do começo da rodada | Baixo | Pequeno |
| 7 ✅ (rodada 2) | **Mapa recarregado do zero a cada partida.** Os modelos .glb do mapa são lidos e montados de novo (e as texturas ficam presas, ~15 por partida) | `gltfLoader.load` em `buildVespera`, `buildNacar`, `buildKepler`, `opcGlb` | Tempo de carregar + ~15 texturas presas por partida | Guardar o modelo já lido (cache por endereço) e entregar uma cópia | Partida começa mais rápido, memória estável | Médio (alguns ajustes mexem na geometria) | Médio |
| 8 ✅ (rodada 2) | **Peças de parede da Kepler com triângulos demais.** Cada painel (chapa de 6 cm) tem 7.000 triângulos e aparece ~180 vezes | `models/mapas/kepler9.glb` (nós w0–w5) | 2,5 milhões de triângulos só nesses painéis | Simplificar no Blender para ~800 triângulos | −2 milhões de triângulos na Kepler (grande no celular) | Médio (conferir a aparência) | Médio |
| 9 ✅ (rodada 2) | **Troca de arma monta a primeira pessoa de novo** (copia o boneco inteiro) | `fpvTick0` → `vmBuild` → `vmArmsBuild` | 10–30 ms por troca aqui | Guardar os braços e a arma já montados por arma | Troca sem engasgo | Médio | Médio |
| 10 ✅ (Base Lunar, rodada 2) | **Muitas chamadas de desenho** (cada peça pequena é um desenho separado) | Base Lunar (1.100 por quadro), Kepler (~350) | No PC, o gargalo é o processador mandar os desenhos | Juntar peças paradas iguais (InstancedMesh / juntar geometrias) | Menos tempo de CPU por quadro | Médio | Médio |
| 11 ✅ (rodada 2) | **Bonecos sem recorte** (desenhados mesmo atrás da câmera) | `SkinnedMesh.frustumCulled=false` | ~100 mil triângulos (12 bonecos) | Esfera de recorte maior em volta de cada boneco | Pequeno | Baixo | Pequeno |
| 12 ✅ (rodada 2, parcial) | **Lixo de memória por quadro** (vetores novos a cada quadro na animação) | `poseHero`, `rigPose`, `rigSockets` | A memória sobe e desce ~50 MB a cada 5 s | Reaproveitar vetores | Menos pausas de limpeza | Baixo | Médio |
| 13 | **12 a 21 luzes pontuais em cada mapa** (cada pixel calcula todas) | `PointLight` nos mapas | No celular pesa; no PC com placa boa não | Já desligadas em Baixa/Econômico; dá para "assar" a luz na textura | Celular | Baixo | Grande |
| 14 | **Primeiro tiro mais lento** | primeiro disparo | ~50–60 ms (depois ~20 ms) | Preparar o som/efeito na carga | Pequeno | Baixo | Pequeno |

O que **não** é problema (conferido):
- Só existe um laço de desenho (1 `requestAnimationFrame` por quadro, mesmo depois de entrar e sair de partidas várias vezes).
- O cenário do menu não é desenhado durante a partida.
- Não há mapa de sombras (sombras são manchas simples).
- Explosão, fumaça, fogo, flash e granada não criam shaders novos (os efeitos já existem prontos).
