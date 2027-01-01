# Relatório de desempenho (antes × depois)

Máquina de teste: contêiner com 4 núcleos, **sem placa de vídeo** (Chromium desenhando com SwiftShader), com outros testes rodando ao mesmo tempo.
Por isso o FPS daqui não vale para o PC; os números que valem são o **tempo de JavaScript por quadro**, os **picos** (travadas),
os **triângulos / chamadas de desenho** e a **memória que cresce**. "Antes" = `origin/main` com os mesmos ganchos de medição; "depois" = este ramo.
Tudo na qualidade **Alta**, Plante a Bomba, Impossível, 12 bonecos.

PC do dono: Ryzen 5 + RTX 3060 Ti, Chrome 159, Windows 11, aceleração de vídeo ligada (D3D11). Com essa placa o desenho não é o gargalo:
o que trava é o processador (JavaScript) e as travadas pontuais — e foi isso que apareceu nas medições.

## 1. Travada a cada morte (o maior problema)

`testes/death.js`: mata os bots um por um e mede o maior quadro logo depois.

| Mapa | Antes (ms por morte) | Depois (ms por morte) |
|---|---|---|
| Véspera | 490, 349, 503, 400, 374, 535, 504, 546 (média **463**) | 29, 13, 15, 19, 12, 15, 98, 10 (média **26**) |
| Base Lunar | 351, 480, 412, 406, 319, 361, 405, 423 (média **395**) | 19, 18, 46, 17, 24, 15, 18, 12 (média **21**) |

Causa (perfil de CPU, `testes/hitch.js` + `testes/agg.js`): `rigDropGun` → `clone` → `copy` → `toJSON` → `getDataURL` → `toDataURL`
(8,9% de todo o tempo da partida só nisso). A arma da mão guarda no `userData` a referência às peças dela (`wrap`, `body`, `mag`);
o `Object3D.copy` do three.js faz `JSON.parse(JSON.stringify(userData))`, e isso serializava o objeto 3D inteiro, com as texturas virando PNG.
Conserto: `T.Object3D.prototype.copy` agora tira do JSON só as referências pesadas (Object3D, Material, Texture, BufferGeometry, ou listas delas).

## 2. Memória presa a cada partida

`testes/cycle.js`: menu → partida → sair → menu, 6 vezes (Véspera, Nácar, Kepler, Véspera, Nácar, Kepler). Valores no menu depois de cada partida:

| Depois da partida | Geometrias antes | Geometrias depois | Texturas antes | Texturas depois |
|---|---|---|---|---|
| início (menu) | 61 | 61 | 23 | 23 |
| 1 | 216 | 82 | 127 | 51 |
| 2 | 361 | 88 | 190 | 70 |
| 3 | 472 | 88 | 257 | 82 |
| 4 | 565 | 88 | 336 | 97 |
| 5 | 684 | 88 | 392 | 114 |
| 6 | 737 | 88 | 445 | 126 |

- `requestAnimationFrame` por quadro: 1 em todos os ciclos (não há laço duplicado).
- Shaders (programas): sobem até ~65 e param (são reaproveitados de propósito; não foram liberados).
- Ainda sobem ~15 texturas por partida (modelos .glb do mapa relidos a cada partida — item 7 da lista).

## 3. Triângulos desenhados (recorte das peças repetidas)

`testes/yaw.js`: mesma posição, 8 direções, média por quadro.

| Mapa | Antes: chamadas / triângulos | Depois: chamadas / triângulos |
|---|---|---|
| Kepler | 147 / 3.575.014 | 193 / 2.078.135 (**−42%**) |
| Véspera | 133 / 862.469 | 131 / 578.096 (**−33%**) |

Imagem igual: `testes/fixshot.js` com câmera parada na mesma posição → Véspera 0,01% dos pixels diferentes;
Kepler ~4% (só a animação parada da arma/estrelas). Fotos: `fotos/fixcmp_vespera.jpg`, `fotos/fixcmp_kepler.jpg`.

## 4. Tempo de JavaScript por quadro (ms)

`testes/prof.js`, janela pequena (320×180), 10 s de partida com os bots lutando (inclui mortes):

| Cenário | Antes: total / visuais / maior quadro | Depois: total / visuais / maior quadro |
|---|---|---|
| Véspera | 12,97 / 3,13 / 95 | 12,94 / 2,74 / 71 |
| Base Lunar | 11,56 / 3,99 / **328** | 7,75 / 1,65 / **28** |

Rodada com 640×360 (mais barulhenta por causa dos outros testes na máquina), maior quadro: Nácar 294 → 197, Kepler 104 → 49,
Ruptura 159 → 107, Base Lunar 419 → 164, X1 Nácar 1 230 → 21. Memória JS parecida (80–130 MB).

Sem mortes, o jogo gasta pouco JavaScript por quadro (~2–5 ms aqui; menos num Ryzen): animação dos bonecos (`poseHero`/`rigPose`) ~1 ms,
HUD ~0,5 ms, envio do desenho para o three.js o resto.

## 5. Outras medições

- Efeitos pela primeira vez (`testes/events.js`): explosão, fumaça, fogo, flash e granada não criam shader novo; picos de 12–67 ms (aqui).
- Troca de arma (`testes/swap.js`): 5–33 ms por troca, +1 textura por ciclo (item 9).
- Começo da partida: 17–30 shaders são montados no 1º segundo (0,5–3 s de quadro travado aqui; no D3D11 também é perceptível).
  Agora `renderer.compile` roda logo no começo e em 1,5 s e 4 s (pega os modelos que chegam depois).

## 6. Qualidade gráfica nova

Configurações → "Qualidade gráfica": **Automático** (padrão), Alta, Média, Baixa, Econômico; "Limite de FPS" (sem limite / 60 / 30); "Mostrar FPS na tela".

| Nível | Resolução | Antisserrilhado | Luzes pontuais | Outros |
|---|---|---|---|---|
| Alta | até 2× da tela | sim (definido ao abrir o jogo) | todas | — |
| Média | até 1,25× | — | todas | — |
| Baixa | 1× | — | desligadas | metade das partículas |
| Econômico | 0,6× | — | desligadas | 30 FPS, vista até 110 m, metade das partículas |

Automático: começa em Alta no computador e em Média no celular (toque). Na partida, depois de 4 s, mede janelas de 5 s;
abaixo de 40 FPS desce um nível (Alta → Média → Baixa). Se o navegador estiver sem placa de vídeo, começa em Baixa e mostra um aviso uma vez.
Quem tinha "Alta" salvo (era o padrão) passa para Automático uma vez; no PC isso continua sendo Alta.
O contador mostra "FPS · ms de JavaScript por quadro · nível do automático". Fotos: `fotos/ui_cfg.jpg`, `fotos/ui_fps.jpg`, `fotos/ui_tip.jpg`.

## 7. Regressão

- `modes.js bomba vespera 12` → end shown false ERR []
- `modes.js bomba nacar 12` → end shown false ERR []
- `modes_rig.js mmb lua 12` → end shown false ERR []
- `campo3.js` → ERROS []
- `x1_online_itens/teste/itens_online.js x1 nacar1 teleporte,portal,flashparede,raiox` → ERROS A [] B [], FALHAS 0
- `bots_v2/testes/quick.js bomba vespera impossivel 40` → ERR []
- Nenhum erro no console em todos os cenários medidos (só a falha de rede esperada do placar online).

## Como medir de novo

Servidor do jogo numa porta, depois (ex.): `node testes/death.js 8080 vespera`, `node testes/cycle.js 8080 6`,
`node testes/yaw.js 8080 bomba:kepler`, `CPU=1 node testes/hitch.js 8080 bomba:lua 40 && node testes/agg.js hitch.cpuprofile visuals`.
