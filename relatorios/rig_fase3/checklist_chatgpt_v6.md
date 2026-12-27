# Mini War • Movimentação, mira e recarga — Versão 6 (ChatGPT, 27/12/2026)

Checklist enviado pelo usuário. Base da Rig fase 3. Itens P01–P06, M01–M06, R01–R06 e V01–V06 são os mesmos da versão 4 (ver ../rig_fase2/checklist_chatgpt_v4.md e ../rig_fase2/relatorio.md). Abaixo, o que é novo nas versões 5 e 6.

**Decisão do usuário que vale por cima do documento:** em 3ª pessoa, só as snipers (scope) mostram a tela preta da luneta. As outras armas em 3ª pessoa só aproximam (M03).

## Revisão 6 • Modelagem das miras e carregadores por arma (prioridade alta)

Começar pela Ceifadora. Depois comparar Tríade e Veredito e testar a recarga por unidade da Martelo.

Decisão de arte: aproveitar os carregadores individuais já criados. Antes de refazer uma peça, comparar o modelo original, a arma montada no jogo e o objeto na mão. Corrigir a geometria onde faltar carcaça, espessura ou suporte. Quando a peça estiver íntegra no original, conferir primeiro a montagem e a animação.

Tempos dos vídeos (1000488757.mp4; Fúria em 1000488754.mp4) — os vídeos não estão no projeto:

| Arma e tempo | O que se vê | O que conferir primeiro |
|---|---|---|
| Ceifadora 03:30,15 e 03:55,44 | Ao mirar, alvo dentro do aro. De lado, vê-se o cenário entre os dois aros roxos. A peça superior parece solta acima dos apoios verdes. | Carcaça que une os aros e apoio da peça superior. Manter a visão livre pelas lentes. |
| Fúria 00:50,65–00:51,32 e Falcão 03:20,16–03:20,83 | Ao inclinar a arma, aberturas no perfil da mira. Na Falcão, o aviso cobre parte. | Inspecionar os perfis. Peças superiores ligadas à base? |
| Colmeia 00:06,22, Tríade 02:14,78, Veredito 02:35,63 | Aro cinza com base pequena que parece pairar sobre o corpo roxo, mais claro com a arma inclinada. | Distância entre o pé da mira e a arma. Preservar a janela aberta. |
| Tríade 02:15,44, Veredito 02:36,30, Ceifadora 03:56,24 | A mão traz uma peça verde de ponta roxa muito parecida nas três. | Comparar os três carregadores originais com o objeto na mão. |
| Ceifadora 03:56,24–03:56,90 e Veredito 02:36,30–02:36,58 | A mão sobe para o apoio enquanto a ponta roxa fica abaixo da arma; carregador parece suspenso. | Primeiro quadro em que os dedos soltam. Vão entre peça e encaixe? |
| Martelo 00:46,42–00:46,92 e Falcão 03:20,16–03:20,83 | Mão sobe aberta e volta sem carga visível. Martelo 4→5, Falcão 1→3. | Cada unidade aparece na mão, os dedos seguram e chega à abertura antes de sumir? |

- **M07** · Corrigir a lateral da luneta (Ceifadora girada por completo, luz uniforme). Se a parede some só de um lado: faces/material. Se falta geometria: reconstruir parede lateral com espessura e ligar aros aos suportes. Se a abertura é do desenho alienígena: travessa ou arco que sustente. Eixo câmera→alvo livre.
- **M08** · Assentar as miras abertas: altura, inclinação e largura do suporte por arma; a base acompanha a carcaça ao mirar, disparar e recarregar. Se mudar a altura, repetir M01–M04.
- **R07** · Conferir a peça por arma: identificador, arquivo original do carregador, modelo montado e objeto na mão. Peça genérica? Carregador da arma anterior? Cópia fixa junto da carcaça? Registrar associações pendentes.
- **R08** · Eliminar a flutuação: onde os dedos seguram, direção de entrada, fim do encaixe; escala, rotação, pivô. Retirada: mão fecha antes de puxar. Volta: peça acompanha os dedos até assentar; nesse instante prender à arma mantendo posição/rotação no mundo; só então abrir os dedos. Uma única peça no encaixe.
- **R09** · Mostrar cada carga (Martelo, Falcão): unidade visível entre os dedos, ponta na abertura, empurrar, mão vazia. Um ciclo por unidade creditada. Coice: duas unidades ou bloco duplo?
- **R10** · Adaptar o gesto ao formato: Tufão (abertura vazia e preenchida) como referência; Colmeia (célula chega ao topo). Reaproveitar o movimento só onde o mecanismo for compatível.

Como aprovar: (1) Identidade — cores temporárias distintas nos carregadores originais, alternar Tríade → Veredito → Ceifadora → Tríade e conferir a cor na arma, na retirada, na mão e depois do encaixe. (2) Contato — a 0,25×, pausar antes, na soltura e depois: sem salto, duplicação, vão ou mudança de tamanho. (3) Leitura no celular em velocidade normal com contador e aviso ocultos; garras e luvas; duas câmeras; interrupções R06. Preservar tempo de recarga, munição e HUD.

## Versão 5 • Pistolas e recargas em primeira pessoa

1. **Faísca (mãos do alien) — pegada antes da troca.** Hoje: uma garra sobe ao detalhe verde da frente, outra cruza o cabo; mãos se confundem com a carcaça. Pose de pistola compacta: palma direita na traseira do cabo com dedos curvados; esquerda baixa e atrás, apoiada na lateral e na base da mão direita; frente livre. De lado, manter o contato palma–cabo (testar com a esquerda oculta). Recarga: base do cabo um pouco mais acima, peça terminando de entrar, dedos soltando, mão voltando ao apoio baixo; mesma pose de descanso antes e depois. Comparar com a Vespa (uma mão). Testar Faísca só com a direita fechada e depois com a esquerda apoiada por baixo; preferir duas mãos se o cabo continuar legível. Aprovar: repouso, meio da troca e volta; troca Colmeia → Faísca → Colmeia.
2. **Recargas escondidas.** Moedor (alta): o corpo volumoso cobre a troca, quadros iguais por 2 s. Afastar o modelo, girar o lado da troca para o jogador, mostrar a peça móvel (módulo lateral verde?) saindo e a nova assentando. Trovão (alta): antebraço esquerdo cruza e esconde o mecanismo. Baixar o cotovelo, mão entrando pela lateral, mecanismo em três estados (aberto, recebendo, fechado); direita fica no cabo.
3. **Recargas por unidade.** Coice (0→2: duas peças = dois encaixes; bloco duplo = gesto único). Martelo (primeiro teste: carga entre os dedos, aproximar, encaixar, soltar, mão vazia; último ciclo volta direto ao apoio; testar 5/6 = 1 encaixe e 3/6 = 3). Falcão (virar a abertura para a câmera, separar carga e dedos, retomar a mira após a última unidade).
4. **Troca de células.** Tufão = melhor referência (manter; pequeno assentamento antes de soltar). Colmeia: soltar a peça antes de deslizar a mão ao apoio; borda do encaixe visível. Fúria: fechar os dedos direitos no cabo. Tríade: separar encaixe do retorno da esquerda. Veredito: ponta verde visível até entrar. Ceifadora: peso da arma longa, frente baixa levemente até a esquerda reassumir.
5. **Ordem:** Faísca e Vespa → Moedor e Trovão → Martelo, Coice, Falcão → demais armas. Salvar por arma: palma direita, apoio esquerdo e peça móvel; curvatura de dedos separada para garras e luvas; poses próprias se os dedos forem rígidos (fechada, apoio, transporte). Peça presa à mão no trajeto e à arma depois do encaixe, sem salto. Preservar duração das recargas, câmera, balanceamento e HUD.

## Itens da versão 4 (iguais)

P01–P06, M01–M06, R01–R06, V01–V06, roteiro A/B/C, revisões da 1ª pessoa (Fúria no Treino) e da 3ª pessoa (Fúria na Onda 2): ver ../rig_fase2/checklist_chatgpt_v4.md.
