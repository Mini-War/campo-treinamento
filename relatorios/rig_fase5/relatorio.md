# Rig fase 5: os 10 personagens com esqueleto e a animação de morrer nova

Com **"Animação nova com esqueleto"** ligada, os **10 personagens** (Soldado 1 a 5 e Alien 1 a 5) usam esqueleto e as animações das fases 1 a 4:
locomoção em 8 direções, pulo, deslize, jetpack, mira, braços próprios na 1ª pessoa, recargas, plantar/desarmar, troca de arma, arma nas costas e coldre.
Agora também a morte nova.
Com `?anim=velha` ou com a opção desligada, todos voltam ao sistema antigo (`kind:'parts'`), que continua como reserva.
Dano, tempos, munição, HUD e balanceamento não mudaram.

## 1. Morte nova (todos os personagens com esqueleto)

O jogo agora guarda, no momento do abate, de onde veio o tiro, se foi na cabeça e se foi explosão. A queda depende disso:

| Situação | Como cai |
|---|---|
| Tiro de frente | Para trás (captura de movimento, começando já no tranco) |
| Tiro pelas costas | Para frente: dobra os joelhos e cai de bruços |
| Tiro de lado | De lado, girando para o lado do tiro |
| Tiro na cabeça | Para trás, mais rápido (desaba) |
| Granada, foguete ou bomba | É jogado para longe e para cima (até 1,1 m, sem passar da parede) e cai |
| Encostado na parede | O jogo testa se há espaço para cair (1,4 m). Se não há, troca o lado da queda e, sem espaço em nenhum lado, o corpo desaba ajoelhado |

- **A arma solta da mão:** cai com um pouco de giro, quica uma vez e fica deitada no chão. Some junto com o corpo.
- O corpo fica no chão o tempo que o jogo já deixava.
- **Câmera de quem morre:** nos primeiros 1,6 s a câmera mostra o próprio corpo caindo, de fora. Depois vai para quem te pegou, como antes.
- Jogadores online sem a direção do tiro caem para um lado sorteado.

Quadros (0,15 / 0,35 / 0,6 / 1,0 s depois do tiro): `morte_soldado1_variacoes.jpg`, `morte_soldado2_variacoes.jpg`, `morte_soldado4_variacoes.jpg` e `morte_alien3_variacoes.jpg`.

## 2. Esqueleto nos outros 8 personagens

- **Medição automática das juntas:** script novo, `tools/rig/auto_joints.py`. Ele parte das medidas feitas à mão no Soldado 1 e no Alien 1 e ajusta:
  - a virilha e o quadril (onde as pernas se separam);
  - a posição das pernas e dos pés (ponta do pé mais à frente);
  - o **eixo dos braços por PCA**: vértices fora do tronco, sem a capa e os tentáculos das costas.
  No Soldado 1 e no Alien 1 o resultado ficou a 1–4 cm das medidas feitas à mão.
- **Soldado 4:** estava de lado no arquivo. Com `rotZ: -90` a frente ficou certa (ponta dos pés 0,39 m à frente × 0,13 m atrás).
- **Arquivos gerados** com os scripts de `tools/rig/` no Blender: `models/rig/<id>_rig.glb`, de 0,83 a 1,4 MB cada, com 8,3 a 8,8 mil triângulos (como os modelos otimizados). Só são carregados os personagens que estão na partida.
- **Braços da 1ª pessoa:**
  - Cada personagem usa os próprios braços, luvas ou garras.
  - O recorte agora também tira o que estiver longe do osso do braço, para capas e tentáculos não aparecerem esticados na tela.
  - **Três personagens usam os braços do nível 1 do mesmo lado:**
    - Soldado 2: segura a arma colada no peito, com os braços dobrados na frente do corpo.
    - Soldado 4: capa e ombreiras presas aos braços.
    - Alien 5: tentáculos dos ombros.
  - Em 3ª pessoa os três ficam normais.
- **Conferido no jogo:** cada um de frente, de lado e de costas, parado, andando, correndo, agachado e pulando (`folha_de_contato_10_personagens.jpg`), e na 1ª pessoa com fuzil, pistola e sniper mirando (`primeira_pessoa_8_personagens.jpg`).

## Pendências e pedidos de arte

- **Soldado 2:** o modelo da Tripo segura uma arma colada nas mãos. Os braços funcionam, mas a peça colada pode deformar em poses extremas. Para ficar perfeito: um modelo novo em pose A, sem arma.
  Texto para o ChatGPT/Tripo: "Soldado chibi nível 2, mesmo visual atual, em pose A (braços abertos uns 45° para baixo, mãos abertas e vazias, sem arma), vistas frente, trás, esquerda, direita e 3/4, altura 1,9 m".
- **Soldado 4 e Soldado 5:** as capas seguem o corpo (pesos automáticos) e não balançam sozinhas.
- **Alien 5:** os tentáculos também só seguem o corpo.
- Soldado 4 e Soldado 5 são muito parecidos entre si nos arquivos originais (`modelos_originais_tripo.jpg`).

## Desempenho

| Medida | Fases 1 a 4 | Fase 5 (10 personagens diferentes) |
|---|---|---|
| CPU da animação, 10 personagens perto (mesmo teste) | 0,37–0,57 ms/quadro | 0,37–0,51 ms/quadro |
| Idem, longe | 0,09–0,15 ms | 0,12–0,15 ms |
| Triângulos por personagem | 8,3–8,8 mil | 8,3–8,8 mil |
| Tamanho dos arquivos | 2 personagens (2 MB) | 10 personagens (11 MB no total; cada partida baixa só os que aparecem) |

- A morte nova não custa nada enquanto ninguém morre. O teste de parede é feito uma vez, no abate.
- A arma que cai é uma cópia da arma da mão, que some junto com o corpo.
- Na partida 5×5 com os 10 personagens diferentes, o tempo total do quadro no Chromium sem placa de vídeo não serve para medir: a máquina estava muito ocupada com outros testes.

## Testes

- **Regressão:**
  - `modes.js` bomba véspera 12 e bomba nácar 12: `end shown false ERR []`.
  - `modes_rig.js` mmb lua 12 e bomba véspera 12: `end shown false ERR []`.
  - `campo3.js`: `ERROS []`.
- **X1:** `sim.js x1 nacar1` com `totalOut 0 ERR []`, e `endx1.js` terminando com "Você venceu!" e `ERR []`.
- **Sistema antigo:** `?anim=velha` e a opção desligada conferidos com o Soldado 3 e o Alien 5 (voltam ao sistema antigo); ligada, usam o esqueleto. Sem erros.
- **Morte:** as 6 situações com 4 personagens (frente, costas, lado, cabeça, granada e encostado na parede); a escolha da queda saiu certa em todos.
- **Observação:** com vários agentes testando ao mesmo tempo, algumas rodadas travaram por falta de memória da máquina. A mesma coisa aconteceu com a versão do main, e as mesmas rodadas passaram quando a máquina ficou livre.

## Arquivos

- `js/game.js`:
  - Os 10 personagens com `rig`; `fpAlt` (braços emprestados).
  - Recorte dos braços com distância ao osso.
  - Morte: `rigDeathPick`, `rigDeathClipT`, `rigDropGun` e `dropGunsTick`.
  - Câmera do próprio corpo (`DEADV`) e direção do tiro no `killFighter` (`dieInfo`).
- `tools/rig/auto_joints.py` (novo), `tools/rig/chars.json` (8 personagens novos) e `tools/rig/viewer.html` (`norm=1`).
- `models/rig/sold2..5_rig.glb` e `alien2..5_rig.glb`.
