# Mini War • Movimentação, mira e recarga — Versão 4 · 27/12/2026 · Web mobile
(Enviado pelo dono, escrito com o ChatGPT. Itens a cumprir na fase 2 do rig.)

Pergunta do primeiro teste: consigo contornar uma caixa, levantar a arma, acompanhar um alvo e recarregar em movimento sem perder o controle ou ver as mãos se soltarem?

## Decisão de câmera
Em primeira pessoa, o jogador levanta a arma e olha pela mira que está nela. Em terceira pessoa, a câmera apenas aproxima a imagem e mantém o personagem visível. Em nenhuma das duas aparece a máscara preta com um ponto vermelho no centro.

## Piloto
Soldado 1 + Fúria. Confirmar qual modelo da arma o jogo carrega. Depois Alien 1 (braços/proporções diferentes). Se a Fúria não tiver carregador removível, usar o mecanismo próprio dela e validar a troca de carregador em outra arma.

## 1. Braços e arma em primeira pessoa
- P01 Enquadramento: arma abaixada mostra mãos e antebraços confortáveis; olhando para cima/baixo, capacete, pescoço e interior do corpo fora da imagem.
- P02 Mão dominante: luva fechada na empunhadura; girar câmera, correr e parar sem abrir espaço entre palma e arma nem torcer o pulso.
- P03 Mão de apoio: definir onde a segunda mão segura cada arma; a luva acompanha ao subir, baixar e disparar; só solta quando a ação pede.
- P04 Proporções: cotovelos dobram naturalmente; ombreiras, luvas e braços mantêm volume; braço não estica para alcançar empunhadura distante.
- P05 Movimento: arma oscila de leve ao caminhar; ao parar se acomoda sem saltar; ao mirar o balanço diminui.
- P06 Cobertura: perto de caixa/parede/quina o cano não atravessa a cobertura de forma visível e o disparo não atravessa obstáculo que deveria bloquear.

## 2. Mira em primeira e terceira pessoa
- M01 Levantar a arma: em 1ª pessoa, ao tocar Mira, a arma sai do descanso e sobe até a linha dos olhos; ao sair volta suave; testar toques rápidos no meio da transição.
- M02 Usar a mira da arma: alça e massa alinhadas; se óptica com ponto luminoso, o ponto aparece dentro da lente, preso à óptica; se faltar peça no modelo, registrar a arma.
- M03 Terceira pessoa: ao mirar, aproximar na mesma perspectiva por cima do ombro, preservando personagem, direção e a marca de mira normal. Sem troca para 1ª pessoa e sem círculo preto/lente/ponto sobreposto.
- M04 Conferir impactos: parede com marcas perto/médio/longe; com dispersão e recuo desligados só no teste, ponto visado = primeiro impacto, nas duas câmeras; repetir saindo de quina.
- M05 Acompanhar alvo andando para os lados, recuando e mudando de direção; animação das pernas não arrasta a mira e o tiro não sai atrasado pela pose.
- M06 Recuo e retorno previsíveis em tiro único e rajada; câmera e animação não aplicam o mesmo recuo duas vezes; balanceamento atual preservado.

## 3. Recarga
- R01 Preparação (1ª pessoa): inclinar a arma só o suficiente para mostrar a região da troca; mão dominante segura a empunhadura; alvo visível.
- R02 Retirada: mão de apoio alcança a peça antes de retirar; a peça acompanha a luva até ser guardada/solta.
- R03 Encaixe: mão traz a nova peça, alinha, encaixa e volta ao apoio; nunca duas peças ao mesmo tempo; dedos não atravessam a arma.
- R04 Terceira pessoa: outro jogador reconhece a recarga pelos braços e arma; pernas continuam andando, sem reiniciar corrida nem perder direção.
- R05 Munição: com munição restante, vazia e pouca reserva; contagem muda uma única vez no evento do jogo; soma arma+reserva se conserva.
- R06 Interrupções: mirar, atirar, trocar arma, pular, mudar câmera antes/depois do encaixe respeitam as regras atuais; trocar a câmera nunca reinicia contagem, duplica munição ou deixa mão solta.

## 4. Movimentação e jetpack
- V01 Oito direções com passadas acompanhando; tronco e arma orientados para o alvo.
- V02 Arranque e parada: meio analógico, máxima, frenagem, 5 inversões rápidas; pé de apoio firme; empurrando parede sem sair do lugar, para de correr.
- V03 Agachar e deslizar: uma perna avança e a outra dobra; base do corpo no piso; sob cobertura baixa só levanta com espaço.
- V04 Salto e pouso: impulso, pernas recolhidas na subida, preparação para a queda, flexão na chegada; aterrissar correndo sem travar o analógico.
- V05 Jetpack: diferenciar impulso, voo e queda pela postura; inclinar na direção do movimento; pernas acompanham; mira utilizável.
- V06 Controles simultâneos no celular: analógico + arrastar câmera + botões; soltar um dedo não cancela outro toque; nas duas câmeras.

## Orientação para o Claude
Versão de teste que permita voltar à atual. Confirmar cena, arquivos e encaixes da Fúria. Primeira pessoa: testar braços+arma próprios da câmera (mesmas luvas, arma, armadura) se o corpo inteiro causar cortes/pulsos torcidos; conferir em duas proporções de tela. Encaixes por arma: mão dominante, mão de apoio, linha de mira, saída do disparo e peça de recarga; separar a peça móvel numa cópia do modelo se fundida; a mira alinha a câmera à geometria da arma. Estado compartilhado: uma única fonte para munição, disparo e progresso da recarga, com poses por perspectiva; trocar câmera no meio da recarga mostra o mesmo instante. Corpo em 3ª pessoa: Soldado 1 e Alien 1; conferir pose de repouso e eixos dos ossos antes de compartilhar clipes; misturar tronco com passadas. Comparação: manter dano, dispersão, velocidade máxima, tempo de recarga e energia do jetpack constantes; documentar mudanças propostas separadamente.

## Roteiro de aprovação (vídeos antes/depois, mesmo aparelho)
A 1ª pessoa: andar de lado, mirar, disparar, recarregar, voltar a mirar. B 3ª pessoa: contornar caixa, mirar, recuar, inverter lado, recarregar. C Combinação: deslizar, pular, jetpack, pousar, trocar câmera durante a recarga. Depois, partida com 10 personagens medindo tempos de quadro.

## Revisão em 1ª pessoa • Fúria no Treino (gravação 09:13)
- 3,05 s: antebraço aparece como bloco lilás debaixo da arma; mão de apoio difícil de distinguir; botão Deitar cobre parte do braço → braços e luvas próprios da câmera, com a aparência do personagem; conferir pega das duas mãos com os controles visíveis; preservar posição dos botões. P01–P04.
- 24,56 s: o círculo aparece enquanto a Fúria ainda está à direita; até 24,74 a arma desce; aos 25,6 ainda há espaço entre a óptica e o círculo → conferir se a peça do modelo permite olhar através; se maciça, adaptar cópia para 1ª pessoa; marcar centro e direção da lente na arma; mover arma e mãos juntas até alinhar esse eixo ao centro da câmera; remover o círculo independente; ponto luminoso só dentro da lente. Em 3ª pessoa só zoom. M01–M04.
- 23,6 s e 24,8–25,2 s: clarão branco grande cobre a frente da arma → clarão curto e translúcido na ponta do cano; em rajada manter visíveis alvo, lente e silhueta. M06.
- Recarga 9,45–10,95 s: a Fúria inclina, o apoio some por baixo da tela e volta; 11→30; difícil ver qual peça foi trocada → identificar o mecanismo; se célula removível, mostrar a luva pegando, retirando, encaixando a nova e voltando; outra mão sustenta; manter duração. Para aprovar, esconder "Recarregando" e ver se alguém reconhece a ação.
- 26,9–28,9 s: munição a zero, granada no ar aos 28,57 com "Recarregando" ainda; aos 28,9 Fúria com 30 → verificar regra atual de uso simultâneo; se permitido, mostrar o lançamento sem ocupar a mesma mão em duas ações; se bloqueia/cancela, visual respeita; consumo único; repetir com reserva finita fora do Treino.
- 17,5–22,5 s: ao passar pelas caixas e inverter, arma muda pouco em relação à tela → leve transferência de peso nos braços ao arrancar, virar e frear; reduzir quando mirando; preservar resposta da câmera.

## Revisão em 3ª pessoa • Fúria na Onda 2 (gravação 1000488732.mp4)
Manter: V01/V03 pernas seguem o analógico com tronco nos alvos; agachado continua dando passos durante a recarga. R05 0/101 → 30/71 ok (falta parcial e pouca reserva).
Próxima rodada:
- M03 4,9–7,2 s: zoom por cima do ombro funciona; REMOVER aro preto, lente e ponto sobreposto em 3ª pessoa; manter marca de mira habitual; mira no mesmo ponto da parede ao entrar/sair do zoom.
- R04 16,4–17,6 s: recarga agachado reconhecível de lado/diagonal, pernas andando.
- V01/V02 18,2–18,7 s: botas sobem demais na passada lateral → passos laterais mais curtos e baixos, pé de apoio firme; comparar 5 inversões mirando numa caixa.
- Deitar e levantar 18,8–21,8 s: solas muito visíveis, apoio dos braços difícil de perceber → dobrar joelhos, apoiar antebraços, baixar quadril em sequência; na volta, empurrão dos braços e uma perna entrando sob o corpo; preservar tempo de resposta.
Teste de aprovação: mesmo soldado + Fúria: andar de lado, mirar, esvaziar a arma, recarregar agachado, deitar e levantar.
EOF
