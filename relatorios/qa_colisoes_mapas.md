# QA: colisão x modelo visual nos mapas da bomba (Véspera e Lua)

## Correções feitas (26/12/2026)

Medição refeita com os mesmos scripts do QA (mesmos raios, mesmos filtros). "Raios" = raios de tiro com problema; "caixas/malhas" = itens com 5 ou mais pontos de pé.

| Mapa | Parede invisível (raios) | Bala atravessa o visual (raios) | Caixas com parede invisível | Malhas sem colisão |
|---|---|---|---|---|
| Véspera antes | 4 108 | 2 084 | 34 | 43 |
| Véspera depois | 1 094 | 709 | 22 | 18 |
| Lua antes | 1 461 | 14 946 | 27 | 95 |
| Lua depois | **0** | 193 | **0** | 2 |

O que mudou no código (`js/game.js`), sempre na função que cria as caixas:
- **Véspera, peças da Tripo** (`vPieces` + tabela nova `VCOLFIX`): caixas por tipo de peça, em coordenadas da peça (valem para todas as cópias e giros). Núcleos A01/B01 viraram octógonos por faixa de altura medidos no próprio modelo (antes: um cubo de 4,5 m). B05, B03, B04, E02 (base + miolo), E06, E03, E01, E07, E08, C02, D08, D07, D06, D01, D02, A07, A02, A03 (base + parte de cima mais fina) e A08 com as medidas do relatório.
- **Véspera, portas F01 e vãos A05** (ramo `vão`): postes de 0,85 m e viga de cima sempre criada (y +3,3 até o topo). Passagem continua com 3,3 × 3,3 m.
- **Lua, pedras** (`rock()`): giro só em y e colisão em camadas (octógono do corte do modelo em cada faixa, função nova `convexCol`). As camadas de baixo começam no chão, então a pedra não virou escada.
- **Lua, crateras**: blocos girados em múltiplos de 90° (o visual agora bate com a caixa reta).
- **Lua, painéis solares**: 4 caixas em degrau seguindo o painel inclinado.
- **Lua, jipes lunares**: no modo bomba (onde não andam) ganham caixa do corpo (metal) + cabine de vidro.
- **Lua, foguete**: corpo em octógono + cone em 3 degraus; aletas e o telhado do módulo central passaram a ter colisão.
- **Lua, pedras da borda**: afastadas 1 m e no máximo 2,4 de raio (não entram mais no mapa).
- **Cilindros** (`cylCol`, todos os mapas): cruz + quadrado (octógono por dentro do círculo) no lugar do quadrado de 0,85·r.

O que sobrou e por quê:
- **Véspera**: a maior parte são sobras de 0,34 a 0,4 m (pouco acima do limite de 0,3 m) em peças de formato irregular (C02, D08, E06, A07, A04 giradas, D05), e o núcleo B, que é assimétrico (sobram ~45 pontos com 0,4 m de parede e ~50 com 0,4 m de modelo para fora). De propósito ficaram: o escudo vermelho da Brecha (C01), a janela de vidro B06 da Torre (bala passa), as peças de cenário pequenas D04/C06/C07/B08 sem colisão (V17, opcional) e os degraus das escadas caracol (V18). Os itens "sem visual" no chão são as lajes nos vãos onde ninguém chega.
- **Lua**: sem parede invisível. Os 193 raios restantes são o anel azul decorativo do tanque do alvo A e a cúpula de vidro do habitat (no alto). No chão, em cima das pedras o pé afunda 0,3 a 0,45 m na rampa da pedra entre uma camada e outra (antes flutuava até 1,15 m).

Testes: `modes.js bomba vespera 15`, `bomba lua 15`, `mmb lua 12` e `bomba represa 8` sem erro. Rede dos bots: todos os nascimentos e os dois alvos continuam ligados nos dois mapas.

---

Data: 26/12/2026. Feito com testes automáticos (Playwright + Chromium). Nenhum código do jogo foi alterado.

Scripts, mapas do chão e fotos estão em `/tmp/claude-0/s/882502477861/scratchpad/qa_colisao/`.
Nas fotos, a caixa vermelha é a caixa de colisão com problema. A laranja é uma caixa vizinha, para comparar. A verde é a caixa que eu sugiro criar.

## Resumo

| Mapa | Problemas | Graves | Médios | Leves |
|---|---|---|---|---|
| Véspera | 19 itens (cerca de 75 caixas) | 3 | 8 | 8 |
| Lua | 8 itens (cerca de 55 caixas) | 3 | 2 | 3 |

**Chão:** nos dois mapas o chão principal está certo. Em todo o chão onde dá para andar, a colisão está na mesma altura do visual, com 0 cm de diferença (Véspera: 1º, 2º e 3º andar; Lua: solo e plataforma B). O "chão mais alto que o chão" que o jogador sente vem de **objetos cuja colisão é mais alta ou mais larga que o modelo**. Nesses lugares o boneco fica "flutuando":
- **Lua:** nas quinas das pedras e dos blocos das crateras, o boneco fica de 1,0 a 1,15 m acima do chão visível. Esse é o caso mais forte. A pedra 40 fica do lado da plataforma do alvo B.
- **Véspera:** em cima de peças da Tripo, o boneco fica de 0,3 a 0,7 m acima do topo do modelo. Os piores são E02 na Sucata, E03 na Carga e na Sucata, E07, e B03 na Torre.

**"Parede invisível":** quase todos os casos estão em **peças e objetos com caixa maior que o modelo**. Os piores são os núcleos dos alvos A e B na Véspera, e as pedras e blocos das crateras na Lua. Também achei o contrário: **partes visíveis sem colisão** (a bala atravessa). Os casos são os batentes das portas F01/A05 na Véspera, e os painéis solares e os jipes na Lua.

### Os 10 piores (os dois mapas)
1. **Véspera, núcleo do alvo B** (caixa 3817): parede invisível em volta do núcleo, de 0,6 m em média e até 1,9 m nas quinas.
2. **Véspera, núcleo do alvo A** (caixa 3808): o mesmo problema, de 0,6 m em média e até 1,1 m.
3. **Véspera, batentes das portas F01** (12 portas, caixas 3821 a 3844) e **vãos A05** (17): a bala atravessa os pilares de dentro e a viga de cima, que aparecem na tela.
4. **Lua, as 17 pedras** (caixas 32 a 48): quinas invisíveis de 0,35 a 0,7 m, o topo da pedra não tem colisão e o boneco flutua 1,1 m nas quinas.
5. **Lua, os 4 painéis solares**: o painel inclinado não tem colisão, e a bala passa pelo "escudo".
6. **Lua, os 27 blocos das crateras** (caixas 5 a 31): o visual está girado mas a colisão não. As quinas ficam invisíveis e, ao mesmo tempo, as quinas do modelo atravessam a bala.
7. **Lua, os 2 jipes lunares** (um no alvo A): não têm colisão de bala.
8. **Véspera, peças da Torre** (nascimento dos soldados): B05 (caixa 3818) e B03 ×2 (caixas 3791 e 3792). A caixa é mais alta e mais larga que o modelo.
9. **Véspera, E02 na Sucata** (caixa 3773): a caixa tem 1,40 m, mas o monte de sucata tem cerca de 0,75 m. Isso dá parede invisível e chão alto.
10. **Véspera, E03 ×3** (caixas 3766, 3767 e 3774), **E06** (3764) e **C02 ×2 na Brecha** (3761 e 3762): a caixa está de 0,3 a 0,9 m maior que o modelo.

---

## Como foi medido

1. Abri a partida no modo bomba com cada mapa e esperei os modelos .glb e as peças da Tripo carregarem (169 malhas na Véspera, 371 na Lua). Usei `__game.colBoxes`, que é a lista que a bala usa.
2. Juntei todos os triângulos visíveis do mapa (710 mil na Véspera, 14 mil na Lua). Ficaram de fora textos no chão, anéis dos alvos, buracos de bala e paredes de preparação. Montei uma grade para lançar raios rápido.
3. **Chão:** numa grade de 0,5 m, comparei a altura do chão de colisão com a superfície visual mais próxima. Usei só os lugares aonde o jogador chega, contando a partir dos nascimentos pela rede de navegação dos bots.
4. **Paredes:** de cerca de 2 mil pontos de pé, na altura do olho (1,5 m) e agachado (1,05 m), lancei 24 direções na horizontal, 10 % para cima e 12 % para baixo. Isso deu 178 mil raios na Véspera e 295 mil na Lua. Também lancei 155 mil raios bem inclinados para baixo, para achar chão invisível sobre buracos. Não achei nenhum.
   - Parede invisível: a bala bate numa caixa e o ponto de batida fica a mais de 0,3 m de qualquer superfície visível.
   - Sem colisão: o raio bate no visual e a caixa mais próxima está a mais de 0,3 m.
5. Para cada caixa com problema, medi o perfil do modelo dentro dela, com raios de fora para dentro em 5 alturas e de cima para baixo. É daí que saem as medidas sugeridas.

**O que NÃO é defeito** (tirei da lista):
- Paredes de preparação: 193 caixas finas de 0,44 m, de vidro. Só valem durante a preparação.
- Escudo vermelho da Brecha: C01, caixa 3760. É sólido de propósito e o visual é transparente.
- Grades e corrimãos marcados `nb`: a bala já passa por eles.
- O banco E04-006 na sala Escudo (caixa 3798, foto `v04_...`): conferi na foto e está certo.

Mapas do chão: cinza = certo; laranja ou vermelho = colisão acima do visual; azul = colisão abaixo; escuro = área aonde não se chega.
- `/tmp/claude-0/s/882502477861/scratchpad/qa_colisao/chao_vespera_y0.png`, `chao_vespera_y8.png`, `chao_vespera_y16.png`
- `/tmp/claude-0/s/882502477861/scratchpad/qa_colisao/chao_lua_y0.png`

O marrom escuro nos mapas da Véspera são lajes de colisão nos vãos entre as salas, onde não existe chão visual (só se vê o teto do andar de baixo). Ninguém chega lá: estão cercadas por paredes, e nenhum raio para baixo bateu nelas. Por isso não entram como defeito.

---

## Mapa VÉSPERA

Lembrete: a bala atravessa caixa de material "crate" com perda (0,45 por metro) e para em "metal" (1,35 por metro). Uma sobra de 0,5 m em "metal" segura qualquer arma. Em "crate", segura pistola e SMG e enfraquece fuzil.

### Graves

**V1. Núcleo do alvo B (sala ESCUDO, 3º andar): parede invisível**
- Caixa **3817**: x −2,25→2,25, y 16,00→20,00, z −6,25→−1,75 (material crate). Visual: peça B01-001 (núcleo).
- Encontrada de 141 pontos de pé, com 1 079 raios. A colisão sobra em média 0,64 m além do modelo, e até 1,86 m nas quinas, porque o modelo é arredondado. Acima da base (y > 16,7), o modelo ocupa só x −1,75→2,0 e z −5,25→−2,3. A face de trás (minZ) sobra 0,95 a 1,0 m em toda a altura.
- Foto: `v01_nucleo_B_caixa3817.png`
- **Correção:** dividir em duas caixas:
  - base: x −2,25→2,25, z −6,25→−1,75, y 16,0→16,75;
  - corpo: x −1,8→1,95, z −5,3→−2,3, y 16,75→20,0.
  - Em `vPieces`, no ramo `col==='núcleo'`, isso vale para B01 e A01. Para tirar as quinas, dá para trocar o corpo por duas caixas em cruz, por exemplo x ±1,8 com z −4,9→−2,6, e x ±1,4 com z −5,3→−2,2.

**V2. Núcleo do alvo A (sala MOTOR, 2º andar): parede invisível**
- Caixa **3808**: x −2,25→2,25, y 8,00→12,70, z −0,25→4,25 (metal). Visual: peça A01-001.
- Encontrada de 110 pontos de pé, com 888 raios. Sobra em média 0,58 m e até 1,14 m. Acima de y 8,75, o modelo ocupa x −1,75→2,0 e z 0,25→3,75. No alto (y 10,6), o modelo entra de 0,45 a 0,6 m em cada lado.
- Foto: `v02_nucleo_A_caixa3808.png`
- **Correção:** base de y 8,0 a 8,75 com o tamanho atual, e corpo x −1,75→1,95, z 0,25→3,75, y 8,75→12,7.

**V3. Batentes das portas F01 (12 portas) e vãos A05 (17): sem colisão nas partes que aparecem**
- Cada F01 tem L 5, P 0,8, A 4,7. Em `vPieces`, no ramo `col==='vão'`, os postes ficam com `t=min(.45,L*.12)`, ou seja 0,45 m. A viga só existe se `A_<4.6`, e com A 4,7 ela não é criada.
- O modelo tem um pilar interno que vai até ±1,7 m do centro, mas a colisão só cobre de ±2,05 a ±2,5. A viga de cima (y +3,3 a +4,7) não tem colisão nenhuma. A bala atravessa o pilar e a viga visíveis: o raio passa cerca de 0,5 a 1,0 m por dentro do modelo antes de achar colisão.
- Caixas dos postes (F01-001 a F01-012, em pares): 3821/3822 (Carga), 3823/3824 (Sucata), 3825/3826 (Gelo), 3827/3828 (Plasma), 3829/3830 (Filtros), 3831/3832 (Elevador), 3833/3834 (Eclusa), 3835/3836 (Ponte, z −16), 3837/3838 (Ponte, x −10), 3839/3840 (Ponte, x 10), 3841/3842 (Guincho), 3843/3844 (Antena). A05 tem o mesmo problema (por exemplo, A05-004 na Reta, com 14 pontos).
- Fotos: `v08_porta_F01-002_sucata.png` e `v09_porta_F01-009_ponte.png`
- **Correção:** em `vPieces`, no ramo `vão`, para F01 e A05:
  - usar `t=Math.min(.85,L*.17)`, o que dá postes de ±1,65 a ±2,5;
  - criar sempre a viga: `rect(-L/2,L/2,-P_/2,P_/2,y+3.3,y+A_)`.
  - A passagem continua com 3,3 m de largura e 3,3 m de altura.

### Médios

**V4. B05 no centro da Torre (nascimento dos soldados, 3º andar)**
- Caixa **3818**: x −0,90→0,90, y 16,00→17,60, z −33,20→−31,40.
- 82 pontos. Sobra em média 0,38 m e até 0,6 m. Na altura de 16,9, o modelo entra 0,55 a 0,6 m em todos os lados. O topo do modelo fica em média em 17,37.
- Foto: `v07_B05_torre_caixa3818.png`
- **Correção:** encolher para x −0,6→0,6, z −32,9→−31,7 e baixar maxY de 17,60 para 17,4.

**V5. B03 ×2 na Torre: parede invisível e chão alto**
- Caixa **3791**: x −8,45→−7,55, y 16→17,20, z −33,35→−30,65.
- Caixa **3792**: x 7,55→8,45, mesmas alturas e mesmo z.
- 19 e 15 pontos. O modelo ocupa só 65 % da área. O topo fica em média em 16,78, e o boneco em cima flutua de 0,4 a 1,2 m.
- Foto: `v05_B03_torre_caixa3791.png`
- **Correção:** baixar maxY de 17,20 para 16,85. Na 3791, subir minX de −8,45 para −8,1; na 3792, baixar maxX de 8,45 para 8,1. Isso tira a faixa de cima, que sobra 0,35 a 0,45 m.

**V6. E02 na Sucata (1º andar): parede invisível e chão alto**
- Caixa **3773**: x 13,65→16,35, y 0→1,40, z 30,88→33,12.
- 46 pontos. O topo do monte de sucata fica em média em 0,74 m. Acima de 0,8 m, a caixa sobra 0,6 a 0,7 m de cada lado. Em cima, o boneco flutua 0,66 m.
- Foto: `v03_E02_sucata_caixa3773.png`
- **Correção:** baixar maxY de 1,40 para 0,85 e, se quiser, criar uma segunda caixa no meio: x 14,3→15,7, z 31,5→32,5, y 0,85→1,2.

**V7. E06 na Carga**
- Caixa **3764**: x −22,68→−21,32, y 0→2,00, z 29,40→31,20.
- 38 pontos. Sobra em média 0,5 m. A face minZ sobra 0,47 a 0,53 m em toda a altura.
- **Correção:** subir minZ de 29,40 para 29,9.

**V8. D08 na Antena (3º andar)**
- Caixa **3806**: x 34,10→35,90, y 16→19,00, z 24,10→25,90.
- 39 pontos. Sobra em média 0,47 m. Em y 16,5 a 17,1, as faces minX e maxZ sobram 0,35 a 0,8 m.
- **Correção:** encolher para x 34,45→35,9, z 24,1→25,5.

**V9. C02 ×2 na Brecha (nascimento dos aliens)**
- Caixa **3761**: x −8,85→−6,15, y 0→2,50, z 47,55→48,45.
- Caixa **3762**: x 6,15→8,85, mesmas alturas e mesmo z.
- 45 e 23 pontos. Sobra em média 0,4 m. O topo do modelo fica em média em 1,7. As pontas em x sobram 0,5 a 1,1 m embaixo e até 1,5 m no alto.
- **Correção:** baixar maxY de 2,50 para 1,9. Na 3761, encolher x para −8,3→−6,7; na 3762, para 6,7→8,3.

**V10. E03 ×3: caixa 0,3 m alta demais**
- Caixa **3766**: x 11,70→13,50, z 24,70→26,50 (Sucata).
- Caixa **3767**: x −21,90→−20,10, z 24,10→25,90 (Carga).
- Caixa **3774**: x 19,10→20,90, z 24,10→25,90 (Sucata).
- Todas com y 0→1,30. São 28, 27 e 33 pontos. O topo do modelo fica em 1,01. Acima de 0,72 m, dois lados sobram 0,3 a 0,6 m.
- Foto: `v06_E03_carga_caixa3767.png`
- **Correção:** baixar maxY de 1,30 para 1,0 nas três.

**V11. E01 na Carga**
- Caixa **3763**: x −13,57→−11,32, y 0→2,60, z 24,20→29,60.
- 29 pontos. Na face minX, a colisão vai de z 24,2 a 26,6, mas lá não tem modelo.
- **Correção:** subir minZ para 26,5, ou dividir: um pedaço baixo x −13,0→−11,32, z 24,2→26,5, y 0→1,2.

### Leves

**V12. A07 ×2 no Motor (perto do alvo A)**
- Caixas **3777** (x −11,12→−8,88) e **3780** (x 6,88→9,12), com y 8→11,50 e z −2,12→0,12.
- 27 e 17 pontos. O topo do modelo fica em média em 10,9. Acima de 10,6, a caixa sobra 0,26 a 0,73 m.
- **Correção:** baixar maxY de 11,50 para 10,9.

**V13. A04 ×4 na Reta (2º andar)**
- Caixa **3810**: x −27,23→−25,55, z 1,39→3,06.
- Caixa **3811**: x −26,19→−24,51, z 1,81→3,49.
- Caixa **3812**: x −24,64→−22,96, z 2,45→4,12.
- Caixa **3813**: x −23,60→−21,92, z 2,88→4,55.
- Todas com y 8→10,60. Um lado sobra 0,25 a 0,37 m.
- **Correção:** nas caixas 3810 e 3812, baixar maxX em 0,3. Nas caixas 3811 e 3813, subir minX em 0,3.

**V14. D07 em Sinais**
- Caixa **3805**: x 13,10→14,90, y 16→17,60, z 36,55→37,45.
- 33 pontos. O topo do modelo fica em média em 17,14. A face minZ sobra 0,3 a 0,5 m no alto.
- **Correção:** baixar maxY para 17,2 e subir minZ para 36,85.

**V15. E07 na Carga: chão alto**
- Caixa **3765**: x −18,62→−16,38, y 0→1,40, z 22,46→23,54.
- O topo do modelo fica em média em 0,92, e o boneco em cima flutua cerca de 0,5 m.
- **Correção:** baixar maxY para 1,0.

**V16. Sobras pequenas (0,3 a 0,5 m) em outras peças**
- A02 caixa 3809 (Motor): baixar maxY de 9,10 para 8,9.
- A03 caixa 3814 (Elevador): encolher 0,25 m de cada lado acima de 9,5.
- D05 caixa 3816 (Eclusa): ok na largura; o topo do modelo em 12,2.
- A08 caixas 3787 (Vapor) e 3815 (Tubos): baixar maxY de 9,80 para 9,3.
- D01 caixas 3783 e 3795 (Gelo): encolher 0,15 m de cada lado.
- D02 caixas 3784 e 3796 (Plasma): encolher 0,15 m de cada lado.
- D06 caixa 3801 (Guincho): baixar maxY de 17,80 para 17,5.
- B04 caixas 3793 e 3794 (Torre): baixar maxY de 17,40 para 17,0.
- E08 caixas 3769 e 3771 (Oeste e Leste): baixar maxY de 1,20 para 1,05.

**V17. Cenário visível sem colisão (a bala atravessa)**
- Peça D04-001 (cenário) na Grua, 2º andar: x −22,2→−21,9, y 9,7→10,5, z 24,8→25,6.
- Peças C06-001 e C07-001 (cenário) no Poço: no 3º andar x 0,5→0,8, y 17,4→19,6, z 26,1→26,4; no 1º andar x 2,6→3,0, y 1,4→1,9, z 23,7→24,3.
- Viga do casco na Ponte: x −1,7→1,3, y 19,2→19,6, z −16,35→−15,65. Fica no alto e quase ninguém atira ali.
- **Correção:** se essas peças devem servir de cobertura, criar uma caixa com as medidas acima. Se não, pode deixar.

**V18. Escadas caracol (E1 a E5): degrau 1 passo alto em cerca de 9 % da superfície**
- Em cerca de 9 % da área dos degraus, a colisão fica 0,16 m acima do visual, que é a altura de um degrau. Isso acontece porque cada degrau em cunha virou uma caixa reta.
- Nas escadas E4 (x −14, z −17) e E5 (x 14, z −17), entre os andares 2 e 3, há 15 pontos em que a colisão fica 3,85 m acima do visual.
- **Correção:** não é urgente. Se quiser, diminuir 10 % o raio das caixinhas dos degraus. O ponto de 3,85 m vale uma olhada no topo das escadas E4 e E5.

**V19. B06, janela no fundo da Torre**
- Caixa **3819**: x −4,5→4,5, y 16,35→20,35, z −42,52→−42,08, vidro.
- A caixa sobra de 0,3 a 0,45 m do modelo. É vidro, e a bala passa quase sem perder força. Não muda o jogo.

---

## Mapa LUA

### Graves

**L1. As 17 pedras (função `rock()`): quinas invisíveis, topo sem colisão e chão alto**
- A colisão é um quadrado de 1,5·s de lado e 1,05·s de altura. O visual é um dodecaedro de raio s com **giro aleatório em todos os eixos**, achatado (y ×0,75) e com centro em 0,55·s. Ele vai de −0,2·s até cerca de 1,3·s de altura.
- **Quinas invisíveis:** as quinas da caixa ficam a 1,06·s do centro e saem para fora da pedra. Medi de 0,35 a 0,47 m de sobra em média, e até 0,68 m.
- **Topo sem colisão:** a parte de cima da pedra, de 0,25 a 0,55 m, não tem colisão. A bala que acerta o topo da pedra passa direto.
- **Chão alto:** em cima das quinas, o boneco fica de 1,0 a 1,15 m acima do chão.
- Como o giro muda a cada partida, o erro muda de lugar a cada vez.
- Caixas, em ordem e com os pontos de pé que acharam o problema:
  - 32 (−30, −24), 28 pontos;
  - 33 (−22, −12), 66;
  - 34 (−4, −14), 68;
  - 35 (8, −14), 52;
  - 36 (14, −26), 43;
  - 37 (−34, 22), 43;
  - 38 (−6, 26), 48;
  - 39 (6, 14), 102;
  - **40 (12, 26), ao lado da plataforma do alvo B, 97;**
  - 41 (−20, 0), 105;
  - 42 (16, 8), 52;
  - 43 (16, −8), 25;
  - 44 (30, −4), 40;
  - 45 (30, 4), 26;
  - 46 (−36, −18), 77;
  - 47 (40, −26), 17;
  - 48 (40, 26), 54.
- Fotos: `l02_pedra40_alvoB.png` e `l06_pedra32_cratera.png`
- **Correção** em `rock()`:
  - girar só no eixo y: `m.rotation.set(0,rnd(0,6.28),0)`;
  - na caixa, usar `minX:x-s*.62, maxX:x+s*.62, minZ:z-s*.62, maxZ:z+s*.62, maxY:(y||0)+s*1.2`.
  - Assim as quinas ficam dentro da pedra e o topo passa a ter colisão.

**L2. Os 27 blocos das crateras (função `crater()`): o visual gira, a colisão não**
- Cada bloco é girado em `ry=a` (passos de 22,5°). Mas `box()` cria uma caixa reta de 1,9×1,9 e só troca largura por fundura quando `|sin|>.7`.
- A 22,5° e 67,5°, as quinas da caixa saem cerca de 0,3 m para fora do bloco (parede invisível), e as quinas do bloco saem 0,4 m para fora da caixa (a bala atravessa). A 45°, as quinas do bloco saem 0,39 m.
- Em cima das quinas, o boneco flutua 1,0 m.
- Caixas 5 a 31:
  - cratera grande (−14, −20): 5 a 11;
  - cratera pequena (4, −24): 12 a 21;
  - cratera oeste (−26, 6): 22 a 31.
- Foto: `l03_bloco_cratera_caixa6.png`
- **Correção** em `crater()`: arredondar o giro do bloco para múltiplos de 90°, com `{ry:Math.round(a/(Math.PI/2))*(Math.PI/2)}`, para o visual ficar igual à caixa. Outra opção: girar só o visual e deixar a caixa com 1,35×1,35, que fica sempre dentro do bloco.

**L3. Os 4 painéis solares (sudoeste): o painel não tem colisão**
- O painel inclinado mede 7×1,8 m, fica de y 1,13 a 2,07 e tem z ±0,9 em volta de z = 13, 17,5, 22 e 26,5. Ele não tem colisão nenhuma. Só a base tem caixa: caixas 184 a 187, x −30,5→−23,5, y 0→1,1, z ±0,25.
- Quem se esconde atrás do painel toma tiro através dele. Um só painel foi achado de 372 pontos de pé.
- Foto: `l01_painel_solar_caixa184.png`
- **Correção:** para cada painel, criar `box(-27,1.1,z,7,.97,1.6,null,{nomesh:true})`, que vai de y 1,1 a 2,07 e z ±0,8.

### Médios

**L4. Os 2 jipes lunares: sem colisão de bala**
- O jipe só empurra o boneco (círculo de 1,7 m) e a bala passa por ele. No modo bomba o jipe nem pode ser dirigido (`nearVeh` devolve null). Um fica na garagem (−10, 17,5) e o outro **do lado do alvo A**, em (30, −11).
- Foto: `l04_jipe_lunar_alvoA.png` (verde = caixa sugerida)
- **Correção:** no modo bomba, criar caixas fixas:
  - jipe do alvo A: x 28,95→31,05, y 0→1,85, z −12,9→−9,1;
  - jipe da garagem (girado 90°): x −11,9→−8,1, y 0→1,85, z 16,45→18,55.
  - Para a bala passar pela cabine, dá para usar uma caixa de y 0 a 1,25 e outra de vidro (`mt:'glass'`) de y 1,25 a 1,85.

**L5. Foguete da plataforma B**
- Caixa **146**: x 25,8→28,2, y 0,9→12,9, z 21,3→23,7.
- O corpo é um cilindro de raio 1,3 até y 9,9, com um cone até 12,9. As quinas da caixa saem 0,4 m (36 pontos, no alvo B). Acima de 9,9, a caixa continua cheia enquanto o cone afina. As aletas (raio 1,6) não têm colisão.
- Foto: `l05_foguete_caixa146.png`
- **Correção:** trocar por duas caixas:
  - corpo: x 26,0→28,0, z 21,5→23,5, y 0,9→9,9;
  - cone: x 26,6→27,4, z 22,1→22,9, y 9,9→12,0.

### Leves

**L6. Cilindros com caixa de 0,85·r** (`cylCol`)
- Caixas: 92 (tanque no centro do alvo A, x 23,98→26,02), 148 e 149 (tanques da plataforma B).
- As quinas saem cerca de 0,2 m e as faces ficam 0,15 m para dentro.
- **Correção:** em `cylCol`, usar 0,75·r.

**L7. Pedras da borda entram no mapa**
- Os dodecaedros atrás dos paredões (z ±33,5 e x ±47,5) entram de 0,1 a 1,3 m no mapa, sem colisão. A bala entra na pedra e para no paredão logo atrás.
- **Correção:** afastar 1 m (usar 34,5 e 48,5) ou diminuir o raio para no máximo 2.

**L8. Cúpula de vidro do habitat da defesa**
- A cúpula fica em y 4,4 a 8,9, em cima do teto, e não tem colisão. É vidro e fica no alto. Não muda o jogo.

---

## Arquivos

Na pasta `/tmp/claude-0/s/882502477861/scratchpad/qa_colisao/`:
- `run.js`: abre a partida e roda um script na página.
- `analyze.js`: varredura do chão e das paredes. Saída em `v_res.json` e `l_res.json`.
- `agg.py`: agrupa os resultados por caixa e por modelo. Saída em `vespera_agg.json` e `lua_agg.json`.
- `floormap_body.js` e `fmimg.py`: mapas do chão (`chao_*.png`).
- `prof_body.js` e `fixbody.js`: perfil do modelo dentro de cada caixa. Saída em `v_prof.json`, `l_prof.json`, `v_fix.json` e `l_fix.json`.
- `down_body.js`: raios bem inclinados para baixo, para procurar chão invisível. Saída em `v_dn.json` e `l_dn.json`.
- `shots.js` mais `shots_*.json`: fotos com as caixas desenhadas.
- Fotos: `v01` a `v09` (Véspera) e `l01` a `l06` (Lua).
