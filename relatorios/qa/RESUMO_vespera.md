# Resumo do testador · mapa Véspera de Guerra (mata-mata e plante a bomba)

**Resumo: 5 falhas reais. Nenhuma grave (alta), 3 médias e 2 baixas.** O mapa está sem buracos, sem teto que dê para atravessar e sem nascimento ruim. As escadas sobem andando e não houve erro de JavaScript.

Testes feitos: o testador automático nos dois modos, uma varredura com 37 mil raios de bala comparando o que aparece na tela com a colisão, o teste das 37 caixas uma por uma, andar de lado nas escadas, teto baixo, alvos A/B, nascimentos e paredes de preparação. Tirei 19 fotos, que estão em `relatorios/qa/fotos/`.

Relatórios automáticos: `relatorio_vespera_dm.md` e `relatorio_vespera_bomba.md`. O `relatorio_vespera.md` sem sufixo é o da última rodada, a do modo bomba.

---

## Gravidade média

### 1. Corrimão das escadas não tem colisão, e o boneco cai pelo lado
- **O que acontece:** as escadas mostram postes de corrimão, mas eles não têm colisão. Andando de lado no meio da escada, o boneco passa pelo corrimão e cai de 2,5 a 3 m. A bala também atravessa os postes. Além disso, o corrimão parece quebrado: são postes em "T" e barrinhas soltas no ar, sem uma barra contínua ligando tudo.
- **Onde:** todas as 5 escadas:
  - E1: 1º→2º andar, Oeste/Filtros, x −36 a −28,6, z 24,3
  - E2: 1º→2º andar, Leste/Vapor, x 29,3 a 36,8, z 24,8
  - E2: 2º→3º andar, Vapor/Antena, x 26,3 a 33,8, z 27,3
  - E3: 2º→3º andar, Grua/Guincho, x −22,3 a −14,8, z 25,3
  - E4: 2º→3º andar, Gelo, x −14,3, z −24 a −16,5
  - E5: 2º→3º andar, Plasma, x 10 a 17,5, z −20
- **Como reproduzir:** suba até o meio da escada E1 (x −32, z 24,3) e ande para o lado (para z 21 ou z 27). Você cai no 1º andar. Fotos: `08_escada_E1_oeste.png`, `09_escada_E2_leste.png`, `06_escada_E5_2andar.png`, `17_escada_E1_corrimao_lado.png`.
- **O que precisa:** uma caixa de colisão fina, com 1 m de altura, em cada lado aberto da escada, seguindo a inclinação (pode ser em degraus). No visual, falta uma barra de corrimão contínua.

### 2. Grades em volta dos buracos das escadas param bala e granada como se fossem parede cheia
- **O que acontece:** a grade é vazada e dá para ver através dela, mas a colisão é um bloco cheio de 1,08 m. Quem atira pelos vãos acerta "o invisível", e a granada quica. Isso dá cerca de metade de todos os casos de "bala bate no invisível" (245 de 456 raios).
- **Onde (bordas dos buracos):**
  - 3º andar: Guincho (x −22 a −15,5, z 24 a 26,6), Gelo (x −15,6 e −13, z −24 a −16,5), Plasma (x 10 a 17,5, z −21 e −18,5), Antena (x 26,4 a 33,8, z 26 a 28,6)
  - 2º andar: Elevador X1 (x −2 a 1,5, z 22 a 24), Filtros (x −31 a −29, z 23 a 25,6), Vapor (x 30 a 37, z 23 a 26)
- **Como reproduzir:** no 3º andar, fique em (−17,5; −20,5) olhando para o leste, para a grade do Gelo, e atire na altura da cintura pelos vãos. A bala para na grade. Fotos: `03_grade_guincho_3andar.png`, `04_grade_gelo_3andar.png`, `19_grade_gelo_balas.png` (linhas verdes = colisão), `14_grade_plasma_colisao.png`, `15_grade_elevador_2andar_colisao.png`.
- **Para o dono decidir:** se a grade deve deixar a bala passar, a colisão de bala precisa ignorar esse bloco e só o boneco deve parar nele. Se deve parar a bala, o visual tinha que ser uma chapa fechada, não uma grade.

### 3. Fresta preta na borda da laje, vista de dentro da escada
- **O que acontece:** subindo a escada e olhando para a borda do buraco, aparece uma faixa preta (fresta) entre o teto do andar de baixo e o piso do andar de cima. A laje não tem a "parede" da borda, e o piso de cima parece flutuar. A bala bate ali normalmente (a colisão existe), mas parece que bateu no nada.
- **Onde:** nas bordas dos buracos de todas as escadas. Os casos mais visíveis são E1 (x −31,5, altura ~3 m, olhando para z 22) e E2 (x 32,3, altura ~3 m, olhando para z 28).
- **Como reproduzir:** fique no meio da escada E2 do 1º andar e olhe para a frente, na direção +z. Fotos: `17_escada_E1_corrimao_lado.png`, `18_escada_E2_borda_laje.png`.
- **O que precisa:** fechar a borda da laje (a espessura de 0,3 m entre y 4,7 e 5,0 e entre y 9,7 e 10,0) no Blender, em volta dos buracos de escada.

## Gravidade baixa

### 4. Caixas: a colisão está um pouco menor que o desenho nas bordas
- **O que acontece:** as 37 caixas estão retas e no lugar, e a colisão em fatias acompanha bem o formato (fotos `11_…`, `16_…`, `01_…`, `02_…`). Ficaram só dois detalhes:
  - a borda arredondada do desenho passa até **20 cm** da colisão, então uma bala de raspão atravessa a quina;
  - nas pilhas de 3 caixas, a colisão preenche o vão em "V" entre as caixas e os cantos de baixo, perto do chão.
- **Onde:** em todas, por exemplo na Triagem (−4; −3), no Escudo do 3º andar (7,8; −10,5) e em Sinais (14; 34).
- **Como reproduzir:** atire rente à quina de uma caixa. Às vezes a bala passa pelo desenho.

### 5. O minimapa e a planta mostram piso em cima dos buracos das escadas
- **O que acontece:** a planta (`walk` em `vespera_data.js`) marca como piso as células onde fica o buraco da escada. Por isso o minimapa desenha chão onde não tem, e o testador automático acusa "não condiz com a planta".
- **Onde:** 2º andar: Elevador (0,3; 22,3), Filtros (−31,8; 24,3), Vapor (32,3; 24,3). 3º andar: Gelo (−13,8; −19,8), Plasma (14,3; −19,8), Antena (32,3; 28,3).
- **Como reproduzir:** abra o minimapa no 3º andar perto do Gelo: o buraco da escada aparece como chão.

---

## O que foi conferido e está OK
- Teto e lajes: não dá para atravessar pulando nem escalando, e não há lugar com teto baixo (menos de 1,6 m).
- Nenhum buraco para fora do mapa e nenhuma área isolada.
- Todas as escadas E1–E5 sobem andando, sem pular.
- 14 nascimentos (7 aliens na Brecha, 7 soldados na Torre): todos com chão e fora de parede.
- Alvos de bomba: o A (2º andar, 0,2; −1,8) e o B (3º andar, 0,2; −6,8) têm chão e dá para chegar neles.
- Paredes de preparação (modo bomba): bloqueiam durante a preparação e somem, visual e colisão, quando ela acaba.
- Nenhum erro de JavaScript nos dois modos.

## Falsos alarmes descartados
- **Elevador X1 de caixas não sobe andando:** é de propósito, o jogador pula de caixa em caixa. A colisão das caixas do elevador bate com o desenho (foto `15_…`).
- **"Objeto sem colisão" flutuando a ~0,5 m do chão** (por exemplo Ponte (−5,1; −14,8), Gelo do 2º andar (−12,1; −24,8), Torre (6,9; −29,1)): são os kits de vida e munição para pegar (foto `07_…`). É normal não terem colisão.
- **"Bala bate no invisível" em vários pontos no modo bomba** (Torre, Filtros, Guincho, Curva, Arco…): são as paredes de preparação translúcidas, vermelha e verde. É de propósito, e elas somem quando a preparação acaba.
- **"Não condiz com a planta" (6 pontos):** são os buracos das escadas (veja o item 5). No jogo está certo, só a planta e o minimapa marcam piso ali.
- **Bala batendo "no nada" quando se está dentro da escada, na altura da laje:** é a espessura da laje, que existe. O problema é só o visual (item 3).
- **Diferenças entre a rodada dm e a rodada bomba:** o testador sorteia a inclinação dos raios, então cada rodada acha pontos um pouco diferentes. As causas são sempre as mesmas listadas acima.
