# Tarefas para o Codex

Regras: leia `AGENTS.md`. Uma tarefa por Pull Request, branch `codex/<id>-<assunto>`. Marque o status aqui no mesmo PR.

## C01 — Ferramenta para recortar um modelo da Tripo em peças  (status: aberta)
**Por quê:** para economizar créditos, geramos vários itens num único modelo 3D e depois separamos.
**O que fazer:** criar `tools/tripo/recortar.py` (Python 3, usar `trimesh` e `numpy`; listar dependências em `tools/tripo/requirements.txt`).
- Entrada: um `.glb`. Saída: um `.glb` por peça, numa pasta escolhida.
- Separar por partes conectadas da malha, juntando pedaços muito pequenos à peça mais próxima (limite configurável).
- Cada peça sai centralizada na origem, com a base em y=0, e mantém material/textura.
- Opção `--nomes a,b,c` para nomear as peças da esquerda para a direita (eixo X).
- Gerar também `preview.png` com as peças numeradas vistas de frente.
- Escrever `tools/tripo/LEIA-ME.md` em português simples e um teste pequeno com um `.glb` gerado pelo próprio script (duas caixas separadas → duas peças).
**Não mexer** em `js/`, `index.html`, `style.css`.

## C02 — Conjunto de ícones SVG do Mini War  (status: aberta)
**Por quê:** estamos criando a identidade visual do jogo; os botões precisam de ícones próprios e consistentes.
**O que fazer:** criar a pasta `assets/ui/icones/` com ícones SVG originais (não copiar de outros jogos nem de pacotes com licença restrita), traço/preenchimento no mesmo estilo (cartoon, cantos arredondados, contorno grosso, 1 cor `currentColor` para poderem ser recoloridos por CSS), viewBox 0 0 24 24, otimizados (sem metadados). Ícones: jogar, loja, mochila, personagens, visual/aparência, configurações, amigos, chat, emoji, missões, ranqueada (troféu/escudo), ouro (moeda), diamante, XP/nível, cadeado, fechar, voltar, menu (☰), tiro, mirar, pular, agachar, deitar, recarregar, granada, faca, trocar arma, item, habilidade, bomba, desarmar, mapa, som ligado/desligado, tela cheia.
- Criar `assets/ui/icones/LEIA-ME.md` em português simples com a lista e uma página `assets/ui/icones/vitrine.html` que mostra todos lado a lado (em fundo claro e escuro).
- Um teste pequeno (Node, sem dependências) em `server/test/icones.test.js` que confere que cada SVG é válido (tem `<svg`, viewBox, não tem `<script`).
**Não mexer** em `js/`, `index.html`, `style.css` (outro agente vai usar os ícones depois).
