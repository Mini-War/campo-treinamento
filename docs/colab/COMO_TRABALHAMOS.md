# Como Claude, Codex, ChatGPT e Tripo trabalham juntos no Mini War

## Quem faz o quê
| Quem | Faz | Onde entrega |
|---|---|---|
| **Você (dono)** | Decide o que quer, aprova, põe crédito, leva pedidos de um para o outro | — |
| **ChatGPT (imagens)** | Desenha as folhas de referência (vários itens numa imagem só) | Pasta do Drive **Mini War / Arte para Tripo** |
| **Claude** | Planeja, escreve os pedidos, manda as imagens para a Tripo, recorta, encaixa no jogo, anima, testa e publica | GitHub `main` + site |
| **Tripo (3D)** | Transforma as imagens em modelos 3D (usa os créditos da API) | Claude baixa direto |
| **Codex** | Tarefas de código separadas, em branch próprio, com Pull Request | GitHub (PR `codex/...`) |

## O caminho de uma arte nova
1. Claude escreve o pedido de imagem em `docs/colab/pedidos_imagem.md` (vários itens juntos numa folha, para gastar menos créditos).
2. Você cola no ChatGPT e salva as imagens na pasta **Arte para Tripo** do Drive, com o nome do pedido (ex.: `P03_karambit_espada.png`).
3. Você avisa o Claude ("coloquei o P03").
4. Claude gera **um** modelo na Tripo por folha, recorta as peças, encaixa, anima e testa.
5. Claude publica e te manda fotos.

## O caminho de uma tarefa do Codex
1. Claude escreve a tarefa em `docs/colab/tarefas_codex.md`.
2. Você abre o Codex e diz: "Faça a tarefa C01 de docs/colab/tarefas_codex.md".
3. O Codex abre um Pull Request.
4. Você avisa o Claude ("o Codex abriu o PR da C01"); Claude revisa, testa e junta.

## Economia de créditos da Tripo
- Sempre juntar vários itens numa imagem/modelo e recortar depois.
- Testar primeiro com 1 folha antes de gerar muitas.
- Conferir o saldo antes de começar um lote.
