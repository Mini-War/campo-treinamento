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
