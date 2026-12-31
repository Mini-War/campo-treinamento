# Inspecionar arma, posição da pistola e ajuste da arma na tela

## 1. Inspecionar arma (como no CS)

- **Teclado:** tecla **L** (o F já é a Loja, G é Granada e I é Itens do treino). Dá para trocar em Configurações → Teclas e controle → "Inspecionar arma".
- **Celular:** botão novo **"Ver arma"** (lupa com arma), à esquerda do botão Mira. Só aparece em primeira pessoa. Dá para mover e mudar o tamanho em "Mover botões e placar", como os outros.
- O que acontece: a arma vem para a frente, mostra o lado esquerdo, vira e mostra o lado direito e no fim é engatilhada (pistola: puxa o ferrolho; fuzil/submetralhadora/sniper: puxa a alavanca; escopeta: bombeia). Depois volta ao normal (uns 4 segundos).
- Faca e espada: vem para o centro, mostra um lado, vira a lâmina, gira na mão e volta.
- **Apertar de novo** volta suave. **Atirar** cancela na hora, e o tiro sai normal. Recarregar, trocar de arma, mirar, granada, usar item, deslizar, plantar/desarmar e morrer também cancelam.
- Funciona na animação nova (esqueleto) e na velha (`?anim=velha`). É só visual e só para você (não muda nada no online).

| Fuzil | | | |
|---|---|---|---|
| ![](fuzil_0_normal.jpg) | ![](fuzil_1_lado_esquerdo.jpg) | ![](fuzil_2_lado_direito.jpg) | ![](fuzil_3_engatilhando.jpg) |

| Pistola | | |
|---|---|---|
| ![](pistola_1_lado_esquerdo.jpg) | ![](pistola_2_lado_direito.jpg) | ![](pistola_3_puxando_ferrolho.jpg) |

| Faca | | | |
|---|---|---|---|
| ![](faca_0_normal.jpg) | ![](faca_1_lado_a.jpg) | ![](faca_2_lado_b.jpg) | ![](faca_3_girando.jpg) |

Animação velha: ![](animacao_velha_inspecionar.jpg)

Teste de cancelamento (automático): apertar de novo → para; atirar → para na hora; recarregar, trocar arma, mirar, granada e morrer → param. Sem erros no console.

## 2. Pistola mais baixa e mais para a direita

Todas as pistolas (pistola, silenciosa, revólver, mini, granadeira) ficam agora mais baixas e mais para o canto direito. A mira (onde tem), o recuo e a recarga continuam iguais.

| Antes | Depois |
|---|---|
| ![](pistola_antes.jpg) | ![](pistola_depois.jpg) |
| ![](revolver_antes.jpg) | ![](revolver_depois.jpg) |

## 3. Arma na tela (Configurações)

Em **Configurações**, logo abaixo de "Animação nova", tem o bloco **"Arma na tela (primeira pessoa)"**:

- **Altura** (baixo ↔ cima), **Lado** (centro ↔ canto) e **Distância** (perto ↔ longe). Muda na hora, em todas as armas. Ao mirar, o ajuste some para a mira ficar no centro.
- **Arma na mão esquerda (espelho):** a imagem da primeira pessoa inteira (mãos e arma) vira como num espelho. Recarga, inspecionar, granada e plantar continuam certos. O tiro sai do lado da arma. Letras na arma aparecem espelhadas.
- **Restaurar posição da arma** volta tudo ao normal.
- Fica salvo junto com as outras configurações.

![](configuracoes_arma_na_tela.jpg)
![](ajuste_mais_baixo_e_canto.jpg)

| Mão esquerda | |
|---|---|
| ![](esquerda_fuzil.jpg) | ![](esquerda_fuzil_recarga.jpg) |
| ![](esquerda_pistola.jpg) | ![](esquerda_pistola_recarga.jpg) |
| ![](esquerda_pistola_inspecionando.jpg) | |

## Celular

O botão "Ver arma" não fica em cima de nenhum outro (testado em 740 e 900 de largura e em pé).

| 740 | 740 inspecionando | 900 |
|---|---|---|
| ![](celular_740_botao.jpg) | ![](celular_740_inspecionando.jpg) | ![](celular_900_botao.jpg) |

## Testes de regressão

- `modes.js bomba vespera 12` → end shown false ERR []
- `modes.js bomba nacar 12` → end shown false ERR []
- `modes_rig.js mmb lua 12` → end shown false ERR []
- `campo3.js` → ERROS []

## Como funciona (técnico)

- `INSP` + `inspTick` (em `fpvTick`): linha do tempo com quadros-chave (`INSK_G` armas, `INSK_M` faca/espada). No rig novo a pose entra no `piv` de `vmTick` (as mãos seguem a arma pelo IK) e o engatilhar usa o bloco "ENGATILHAR" já existente. Sem o rig novo, gira o `FPV.g`.
- Ajuste: `S.vmo={x,y,z}` aplicado em `FPV.g.position` (braços e arma juntos), multiplicado por (1 − mira).
- Espelho: `S.vmL`. No rig novo, `fp2Render` inverte o x da projeção só na passada da primeira pessoa e troca a face da frente dos triângulos; o ponto de saída do tiro é espelhado também. Na animação velha usa `scale.x=-1` no `FPV.g`.
- Pistola: `VM.pist=[.19,-.245,-.52]` (antes `.14,-.2,-.52`).
