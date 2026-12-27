# QA: vista para fora nos mapas do Plante a Bomba (Véspera e Lua)

## Atualização — nave alienígena na Brecha da Véspera

- **Nave alienígena encostada lá fora**, com a rampa de desembarque aberta até o rombo (os aliens atacam a Véspera por ali):
  - É procedural: casco roxo-escuro arredondado, garras dos lados, luzes verde-limão, cristal verde no topo, interior e rampa acesos em verde.
  - Fica no centro x 0, z ≈ 56,6, a 6,6 m da parede do rombo (z 49,98).
  - Aparece pelo furo, com paralaxe.
- **Como não quebra o furo:** a nave é desenhada antes da máscara do rombo (`renderOrder −11`). Por isso ela aparece pelo furo, e o casco que fica atrás continua escondido pela máscara.
  - Partes da nave que seriam transparentes viraram opacas, para não sumirem atrás da máscara.
  - `VBREACH_HOLE`, a detecção do furo no modelo e a colisão não mudaram.
  - Quando o `vespera.glb` tiver o furo de verdade, a nave continua no mesmo lugar, do lado de fora.
- **Rachaduras** em volta do rombo: textura procedural com o meio vazado e bordas laranja de metal derretido, por cima da borda rasgada.

**Arquivos que entram sozinhos** (mesmo nome; depois rode `python3 tools/opcionais.py`):

| Arquivo | O que troca |
|---|---|
| `models/vespera/Vespera_N02_Nave_Alien.glb` | a nave alienígena procedural (comprimento ao longo do casco; giro em `ARTE_GIRO.vesN02`) |
| `img/vespera/Vespera_T05_Rachaduras.png` (fundo transparente) | as rachaduras procedurais |

Fotos: `/tmp/claude-0/s/882502477861/scratchpad/casco/10_vespera_brecha.png` e `11_vespera_fora.png`.

## Correções feitas (27/12, só no código: `js/game.js`)

Fotos "antes em cima, depois embaixo" em `relatorios/fotos_vista/fix_*.png`. As fotos soltas de antes e depois estão em `/tmp/claude-0/s/882502477861/scratchpad/vista_fix/`.

**Véspera**
- **V2, céu:** nova função `spaceSky()` com 1.400 estrelas coloridas, 3 nebulosas, um planeta laranja com anel atrás da popa (aparece pela Brecha) e um planeta azul do lado da proa. Tudo usa `fog:false` e é desenhado antes de tudo, como fundo. O céu acompanha a câmera num raio de 95 m, então cabe no `camera.far` atual (260, ou 110 no modo eco) sem aumentar o far e sem pesar no celular. O fundo e a neblina da nave continuam iguais.
- **V1, Brecha:**
  - Antes, o raio que posiciona a Brecha batia na caixa da peça C01. Agora o raio olha só as paredes do casco (`mt:'wall'`) e pega o ponto mais perto na largura da Brecha (z≈49,98).
  - Uma parede reta com 0,3 m de espessura tapa o bolsão do V. O rombo foi aberto nela, e a borda rasgada e as lascas ficam encostadas nela.
  - A figura parada saiu. No lugar dela há uma "máscara" de profundidade no rombo (`colorWrite:false`, desenhada antes do resto): o casco que fica atrás não é desenhado e aparece o céu de verdade, que muda com o ângulo como numa abertura real (paralaxe).
- **V3, cantinhos:** o escudo passou para z≈49,0 e ficou com 13,2 m de largura. A colisão nova vai de x −6,6 a 6,6 e de z 49,05 a 50,6. Há duas laterais de metal entre o escudo e a parede. Andando para +z, o boneco para em z=48,63 nos dois cantos (antes parava em 49,58 e 50,08) e não fica mais atrás do plano.
- **Para o casco novo do Blender:**
  - Em `vBreachModel()`, quando o `vespera.glb` carrega, 15 raios testam a região x −3,5..3,5, y 1,2..3,5, a partir de z≈48 para +z.
  - Se pelo menos 80% passarem, quer dizer que o modelo tem o furo: a parede reta e a máscara somem, e fica o furo de verdade. A borda, as lascas, o escudo e a colisão continuam.
  - A constante `VBREACH_HOLE` (null = detectar, true/false = forçar) escolhe à mão.
  - Com a popa reta em z=50, a borda já fica rente, porque o raio do casco acha z=50.
  - Lembrete: o casco precisa ter faces dos dois lados ou espessura (V4).

**Lua**
- **L1, cúpula:** a laje do habitat agora é `slab` com furo de 6×6 (x 36..42, z −3..3). A cúpula usa um material próprio (`DoubleSide`, `depthWrite:false`) e ganhou um aro. De dentro do habitat se vêem a cúpula e as estrelas. No furo ficou uma tampa invisível (caixa `glass` na mesma altura da laje antiga), então quem está no teto anda igual a antes e não cai.
- **L2, borda:**
  - As 80 pedras ficaram assentadas no chão, com a base calculada pelo próprio modelo e enterrada 25 a 45% do raio. Agora são 0 flutuando (antes eram 73, com vão de até 2,35 m).
  - O paredão virou uma mureta de rocha irregular, em trechos de 3,5 a 6,5 m com altura de 1,5 a 2,9 m e dois tons.
  - A colisão continua invisível e subiu para 7 m (antes eram 5 m), então ninguém sai do mapa.
  - Lá fora há 22 montes baixos (cones achatados, de 75 a 150 m de distância, com uma geometria só) e 10 crateras (disco e aro) no plano.
- Não mexi nas outras colisões do `qa_colisoes_mapas.md` nem no mapa Nácar.

**Testes:** `modes.js bomba vespera 15`, `bomba lua 15`, `bomba nacar 15` e `mmb lua 12` terminaram com "end shown false ERR []".

---


Data: 27/12. Testador automático: Playwright com Chromium, 1280x720, primeira pessoa e olho a 1,65 m do chão.
Fotos e scripts estão em `/tmp/claude-0/s/882502477861/scratchpad/qa_vista/` (abaixo escrevo só o nome do arquivo).
Neste QA nenhum código foi alterado.

Como ler as coordenadas: x é leste(+)/oeste(−), z é sul(+)/norte(−) e y é a altura do chão do andar (Véspera: 1º andar y=0, 2º andar y=8, 3º andar y=16).
"Olhando +z" quer dizer olhando para a popa (lado da Brecha). "Olhando −z" quer dizer olhando para a proa (lado da Torre).

O que foi feito:
- leitura de `buildVespera`, `vPieces`, `vBreach` e `buildMoon` em `js/game.js`, e do modelo `models/mapas/vespera.glb`;
- varredura com 13.216 raios horizontais saindo de 826 pontos jogáveis da Véspera, para achar buracos e para achar as paredes que são casco (paredes sem nada atrás);
- 45 fotos de dentro olhando para fora;
- teste de andar (moveFighter/blockedAt) em volta da Brecha.

---

## Resumo

| # | Mapa | Gravidade | Problema |
|---|------|-----------|----------|
| V1 | Véspera | **ALTA** | A Brecha é uma placa reta e pintada que flutua de 1 a 4 m na frente do casco. O casco continua inteiro atrás dela e não existe abertura de verdade |
| V2 | Véspera | **ALTA** | A nave não tem nenhuma janela e não tem céu: fundo quase preto, sem estrelas e sem planeta. Mesmo abrindo um furo, não haveria nada para ver |
| V3 | Véspera | MÉDIA | Ao lado do escudo da Brecha há dois cantinhos onde o jogador entra. Dali se vê o "papelão" de lado e a borda da Brecha solta no ar |
| V4 | Véspera | MÉDIA | O casco só tem as faces de dentro. Visto de fora ou por uma janela, ele fica invisível e dá para ver o interior das salas |
| V5 | Véspera | BAIXA | O casco da popa (atrás da Brecha) e o bico da Torre são feitos em "escadinha" de 0,5 m, com serrilhado e zigue-zague |
| L1 | Lua | **ALTA** | A cúpula de vidro do habitat (base da defesa) fica em cima de um teto sólido. De dentro não se vê a cúpula nem o céu |
| L2 | Lua | MÉDIA | A borda do mapa é um paredão cinza liso de 5 m que tapa toda a superfície lunar. Atrás dele só há um chão liso e sem relevo, e há pedras flutuando |
| L3 | Lua | BAIXA (sugestão) | O corredor central e a garagem não têm janela |
| S | Véspera | sugestão | Os melhores lugares para pôr janelas: bico da Torre, Antena, Reta, Oeste/Leste/Filtros/Vapor e Azul |

Buracos de verdade (lugares por onde se vê o vazio): **nenhum.** Os 5 raios que "escaparam" passaram rentes à quina exata entre dois painéis. Nas fotos não aparece fresta (esc_1.png a esc_5.png e o resumo esc_all.png).

---

## Mapa Véspera (nave)

### V1. A Brecha (entrada dos atacantes) não é um buraco e não está encostada na parede. ALTA
- **Onde:** sala BRECHA, 1º andar, x −6 a 6, y 0 a 4,7, z 48,6 a 53. Fotografei de (0, 0, 42) olhando +z.
- **O que aparece:** um desenho de espaço (degradê roxo com estrelinhas e um planeta laranja) pintado numa placa reta, com uma borda cinza serrilhada e espinhos. Tudo isso fica atrás do escudo vermelho.
  - A imagem não muda quando o jogador se move: é uma figura parada, não uma janela.
  - Pelo escudo, nos dois lados da placa, aparece o casco inteiro.
  - Fotos: v01_brecha_frente.png, v02_brecha_perto.png, v11_brecha_alto_vista_geral.png.
- **Medidas:**
  - Desenho do buraco (ShapeGeometry): z = 49,04. Borda (Extrude, 0,35 m de espessura): z 48,69 a 49,04. Escudo: z = 48,62, com 11,76 m de largura.
  - Colisão da peça C01 ("selo"): x −5,4 a 5,4, z 49,05 a 49,95, altura 4,7.
  - Casco de verdade atrás da placa, medido com raio na altura de 2,2 m: x=0 → z 53,0; x=±1 → 52; x=±2 → 51 a 51,5; x=±3 → 51 a 51,5; x=±4 → 51,5 a 52; x=±5/6 → 50,0 a 50,5; x=−9 → 50,5; x=−10 → 48; x=±12 → 48 a 48,5.
  - A popa tem forma de **V** (ponta em z=53). Cada metade fica a uns **27 a 28°** da placa, que é reta (giro 180°).
  - A placa fica a **1,0 m do casco nas pontas (x=±6) e a 4,0 m no meio (x=0)**. Atrás dela sobra um bolsão em triângulo, com chão, onde ninguém entra.
- **Atrás da placa a parede está inteira.** Fotografei de dentro do bolsão (0, 0, 50,3) olhando +z: o casco é sólido e não tem furo (v05_atras_escudo_casco.png). Olhando de lá para dentro, a placa é só um plano pintado (v06_atras_escudo_olhando_dentro.png).
- **Causa no código:**
  1. Em `vBreach(D)`, `wz` sai de `rayWorld(new Vector3(cx,2.2,cz0-4), +z)`. Esse raio bate na **própria caixa de colisão da peça C01** (frente em z=49,05), e não no casco. Por isso a placa fica sempre em z≈49,02, esteja o casco onde estiver.
  2. A peça C01 (`["C01-001","C01",0,0,0,49.5,180,12,1,4.7,0,"selo",0]` em `vespera_pieces.js`) é reta, mas está posta sobre uma popa em V.
  3. O "espaço" é uma `CanvasTexture` parada num `ShapeGeometry`, e a parede do GLB (`v_parede`) não tem furo.
- **Correção sugerida (escolher uma):**
  - **A, no Blender (a melhor):** deixar reta a parte do meio da popa, com uma parede plana em **z = 50,0 de x −6,5 a x 6,0** (é onde o V já passa por z=50) e apagar o bico do V que fica atrás. Abrir nessa parede um **furo de verdade em x −5 a 5, y 0,4 a 4,3**. No jogo, pôr C01 em z=50,0, a borda (rim) de 50,0 a 50,35 para fora, o escudo em z≈49,6 e a colisão "selo" atrás do escudo. Do lado de fora do furo, montar o céu do item V2 e, se quiserem, a nave ou o tubo de abordagem dos atacantes encostado na Brecha.
  - **B, só no código (paliativo):**
    1. Tapar o bolsão com uma parede reta (`box` com o material da parede, de x −6,5 a 6,0, z 50,0 a 50,3, y 0 a 4,7).
    2. Em `vBreach`, ignorar a colisão da C01 no raio (ou fixar `wz = 49.98`), para a borda e o buraco ficarem encostados nessa parede.
    3. Trocar a textura parada por uma "janela falsa com profundidade": `MeshBasicMaterial({envMap: CubeTexture de estrelas e planeta, mapping CubeRefractionMapping, refractionRatio: 1})`. Assim, o que se vê pelo buraco muda com o ângulo, como numa abertura real.
    4. Alargar o escudo e a colisão até x=±6,3 (ver V3).

### V2. Nenhuma janela e nenhum céu na nave inteira. ALTA
- **Onde:** o mapa todo.
  - O modelo `vespera.glb` tem só 10 materiais: piso_a, piso_s, piso_n, parede, teto, perigo, degrau, caixa, metal e duto. **Nenhum é vidro.**
  - Na varredura, todos os 4.809 raios que bateram no casco pararam numa parede opaca.
  - Não existe nenhum vidro nem abertura no teto.
- **O que aparece se o jogador for para fora:** só preto. Em `buildVespera` o fundo é `scene.background = 0x05080f` e a neblina vai de 30 a 90 m. Não há estrelas, planeta nem Terra (a Kepler e a Lua têm). Fotos tiradas fora da nave: x01_fora_da_nave_vista_lateral.png (tudo preto) e h06_azul_casco_leste.png (câmera passando do casco: preto).
- **Correção sugerida:** colocar em `buildVespera` o mesmo céu da Lua e da Kepler. São `Points` com cerca de 1.200 estrelas num raio de 600 e um planeta grande com anel. **Tudo com `fog:false`**, senão a neblina de 30 a 90 m apaga o céu. Planeta sugerido: um grande ao lado da proa, por exemplo em (−220, 60, −420), e outro visível pela Brecha, por exemplo em (120, 40, 400). `camera.far` precisa ser maior que o raio do céu (hoje é 260; use 700, como na Kepler). Sem esse céu, nenhuma janela nova vai mostrar nada.

### V3. Dá para entrar ao lado do escudo e ver a Brecha de lado. MÉDIA
- **Onde:** cantinho oeste em (−6,1; 0; 49,6) e cantinho leste em (6,0; 0; 50,1). Andando para +z a partir de z=47,6, o boneco para em z=49,58 (oeste) e em z=50,08 (leste). Isso é **atrás do plano do escudo** (z=48,62), porque o escudo só cobre x ±5,88 e a colisão C01 só cobre x ±5,4.
- **O que aparece:** a borda cinza da Brecha flutuando, sem estar presa a nada, e o "espaço" pintado visto de lado, como um cartão. Fotos: v08_canto_esq_olhando_dentro.png, v09_canto_dir_olhando_dentro.png, v10_canto_dir_olhando_casco.png e a montagem v08_11.png.
- **Causa:** a colisão "selo" da C01 tem 90% da largura da peça (10,8 m). A borda vai até cerca de ±6,3 m e o casco nas pontas está em z 50 a 50,5, então sobra um vão.
- **Correção:** com a opção A ou B do V1 isso some. Se não, alargar a colisão da C01 para x −6,5 a 6,5 e ligar a caixa até a parede (z 48,6 a 50,5).

### V4. O casco não tem as faces de fora. MÉDIA (importante antes de abrir janelas)
- **Onde:** casco inteiro. Fotografei de fora da popa, em (0, 3, 75) olhando −z: o casco fica invisível e aparecem os corredores lá dentro (x02_fora_da_nave_popa_brecha.png).
- **Por que importa:** uma janela que aponte para outra parte da nave vai mostrar o interior das salas, e não a lataria. Isso acontece, por exemplo, na sala da Brecha olhando para os lados (x=±19,5, z 36 a 46), porque ali se vê o fundo do bloco Oeste/Leste (z=34).
- **Correção:** no Blender, dar uma "casca" externa simples ao casco (faces para fora, sem textura cara) pelo menos nos trechos que aparecem pelas janelas. Ou só abrir janelas onde a vista vai direto para o espaço (lista S).

### V5. Popa e bico em "escadinha". BAIXA
- **Onde:**
  - popa (1º andar, z 46,5 a 53,3, x −13 a 13): as diagonais foram feitas em degraus de 0,5 m e há zigue-zague, por exemplo x=−9 → z 50,5 e x=−10 → z 48;
  - bico da Torre (3º andar, z −48 a −40).
- **O que aparece:** quinas serrilhadas, colunas de painel desencontradas e faixas amarelas quebradas. Fotos: v03_brecha_lado_esq.png, v04_brecha_lado_dir.png, h11_torre_ponta_proa.png, h12_torre_ponta_diag.png.
- **Causa:** as paredes `D.walls` e `v_parede` seguem a grade de 0,5 m da planta.
- **Correção:** no Blender, trocar os degraus por paredes inclinadas lisas (as duas metades do V a cerca de 27° na popa, e o bico da Torre). A colisão pode continuar em degraus.

### S. Onde faz sentido ter vista para fora (sugestões, não são defeitos)
Pela varredura, estas são as paredes de casco que têm espaço livre atrás, em ordem de prioridade:
1. **Bico da TORRE**, 3º andar (nascimento dos soldados): x −6 a 6, z −48 a −40, janela em y 17,2 a 19,5. É a "ponte de comando" da nave, e a janela de frente mostra só espaço, sem nenhuma parte da nave na frente. Fotos de hoje: h01_torre_proa.png, h11_torre_ponta_proa.png.
2. **ANTENA**, 3º andar (32, 16, 31,8): casco em z≈34 a 35 e x≈38. Janela olhando para a popa e para o lado. Foto: h05_antena_casco.png.
3. **RETA**, 2º andar (corredor em diagonal no lado oeste, de (−24, 8, −10) até (−36, 8, 20)): uma fileira de escotilhas redondas olhando para −x. Foto: h02_reta_casco_oeste.png.
4. **OESTE/LESTE** no 1º andar (x=±38, z 22 a 32) e **FILTROS/VAPOR** no 2º andar (mesmo lugar): escotilhas laterais. Fotos: h03_oeste_casco.png, h04_leste_casco.png, h07_filtros_casco.png.
5. **AZUL**, 3º andar (lado leste, x≈36, z −6 a 20): janela lateral. Foto: h06_azul_casco_leste.png.
- Para a jogabilidade: janelas acima de 2,2 m do chão (como na Kepler) não criam linhas de tiro novas. Abaixo disso, usar a colisão `mt:'glass'` e decidir se a bala passa.
- Pré-requisitos: o céu do V2 e, nos itens 3 a 5, a casca externa do V4.

---

## Mapa Lua

O mapa é aberto, então quase todo ele já mostra céu preto com estrelas e a Terra (l01_centro_norte.png, l03_centro_oeste_terra.png). Os problemas estão nas construções e na borda.

### L1. A cúpula de vidro do habitat fica em cima de um teto sólido. ALTA
- **Onde:** habitat da defesa (leste), base dos azuis: x 34 a 44, z −9 a 9, teto em y 4 a 4,4. Fotografei de dentro em (39, 0, 0) olhando para cima.
- **O que aparece:** de dentro só se vê o teto cinza liso, sem cúpula e sem céu (l05_habitat_dentro_teto.png). De fora, a cúpula aparece em cima das paredes (l13_habitat_fora_cupula.png). Subindo no teto, dentro da cúpula há só a laje (l17_habitat_teto_de_cima.png).
- **Causa (`buildMoon`):** `box(39,4,0,10.4,.4,18.4,hullD)` é uma laje cheia, e a cúpula `SphereGeometry(4.5,…)` com material `glass` fica em y 4,4, por cima dela. Além disso, o material `glass` só mostra a face de fora (FrontSide): mesmo abrindo um furo, de dentro a cúpula ficaria invisível.
- **Correção:** trocar a laje por `slab(34,44,-9,9,4,.4,hullD,[{x1:36,x2:42,z1:-3,z2:3}])`, igual ao que já existe no laboratório. Um furo de 6x6 cabe dentro do círculo da cúpula, de raio 4,5. Na cúpula, usar `side: THREE.DoubleSide` e `depthWrite:false`. Se quiserem uma claraboia redonda, o furo pode ser um círculo de raio 4,3 (Shape com furo).

### L2. A borda do mapa tapa a superfície lunar. MÉDIA
- **Onde:** perímetro todo: z=±32,4 (de x −46,5 a 46,5) e x=±46,4. Os paredões têm 5 m de altura. Fotos: l04_borda_leste.png, l14_borda_sul_canto.png e l15_borda_norte.png, todas olhando para a borda.
- **O que aparece:**
  - do chão: um paredão cinza liso, com a mesma cor em toda a altura, sem textura de rocha. Não aparecem horizonte, montanhas nem crateras, só a ponta de algumas pedras por cima do paredão;
  - de lugares altos, como a torre de lançamento em (27, 11, 22,5): atrás do paredão só há um chão plano e cinza (um plano de 600 m em y −0,06) até o horizonte (l18_alto_lancador_borda.png);
  - **65 das 80 pedras de enfeite da borda flutuam**. O vão entre a pedra e o chão chega a 2,17 m, por exemplo na pedra em (−45, 3,2, 34,5) com raio 1,68.
- **Causa:** `box(0,0,±32.4,93,5,.8,reg2)` e `box(±46.4,0,0,.8,5,65,reg2)`. As pedras são `DodecahedronGeometry` de raio 1,5 a 2,4, postas em y = rnd(2,4).
- **Correção:**
  - pôr cada pedra em `y = raio*0,6`, para afundar no chão;
  - trocar o visual do paredão por uma encosta de cratera, com pedras emendadas ou uma faixa inclinada com textura de rocha. A colisão de 5 m pode ficar igual;
  - pôr um anel de montanhas baixas ao longe (cones ou dodecaedros achatados, a 120 a 200 m, com `fog:false` ou dentro da neblina, que vai de 90 a 260 m) e uma ou duas crateras grandes no plano de fora, para existir uma "superfície lunar" acima do paredão.

### L3. Construções sem janela (sugestão). BAIXA
- **Corredor central** (x −8 a 14, z −3,5 a 3,5): paredes de 3,6 m sem janela; a única vista para fora é pelas portas (l09_corredor_dentro.png, l10_corredor_dentro_lado.png).
- **Garagem do jipe** (x −16 a −4, z 12 a 24): fechada, com teto sólido (l11_garagem_dentro.png, l12_garagem_teto.png).
- **Sugestão:** faixas de janela entre 2,2 e 3,2 m de altura nas paredes compridas do corredor (z=±3,5), ou uma claraboia de vidro como a do laboratório.
- **O que já funciona:** a claraboia do laboratório, local A em (25, 4,3, −23), mostra as estrelas direitinho (l07_lab_dentro_claraboia.png).

---

## Scripts usados (pasta do scratchpad)
- `run.js`: abre a partida, espera o mapa carregar e tira fotos (`node run.js <mapa> <tarefa.js>`).
- `t_sweep.js`: varredura de raios contra os meshes; resultado em `sweep_vespera.json`.
- `t_brecha1.js` a `t_brecha4.js`: medidas e fotos da Brecha e teste de andar nos cantinhos.
- `t_esc.js`, `t_hull*.js`: raios que escaparam e fotos do casco.
- `t_lua1.js`, `t_lua2.js`: fotos da Lua e contagem das pedras flutuando.
