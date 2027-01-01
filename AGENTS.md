# Instruções para agentes de código (Codex e outros) — Mini War

Leia tudo antes de mexer. O dono do jogo não é programador: escreva resumos em português do Brasil simples.

## O que é
Jogo de tiro no navegador (Three.js r128). Arquivo principal `js/game.js` (muito grande, use busca), mais `index.html`, `style.css` e outros arquivos em `js/`. Site publicado pelo Cloudflare Pages a partir do branch `main`.

## Regras de trabalho (obrigatórias)
1. **Nunca faça push direto no `main`.** Trabalhe num branch `codex/<assunto>` e abra um Pull Request. O Claude revisa, testa e junta no `main`.
2. **Uma tarefa por PR, pequena.** Pegue as tarefas em `docs/colab/tarefas_codex.md`. Ao terminar, marque a tarefa como "PR aberto" nesse arquivo, no mesmo PR.
3. **O site NÃO publica as pastas `shared/` e `server/`.** O navegador só pode carregar arquivos de `js/`. Se mudar `shared/...`, rode `sh tools/copiar_shared.sh`.
4. **Não mude a jogabilidade** (dano, velocidade, tempos, economia) a não ser que a tarefa peça.
5. **Sem segredos:** nunca coloque chaves, senhas ou tokens em arquivos. Nada de dados pessoais.
6. **Confira antes do PR:** `node --check js/game.js`, nenhuma marca `<<<<<<<`/`>>>>>>>`, e `cd server && npm test` se mexeu em `shared/` ou `server/`.
7. **Arte 3D:** modelos `.glb` ficam em `models/`. Texturas grandes em `.jpg`/`.webp`. Fotos de relatório em `.jpg` (`relatorios/.gitignore` ignora `.png`).
8. **Não desfazer:** rig e animações dos personagens, modo X1/Todos contra todos, recuo, deslize, portal, contas de teste, efeitos de abate.

## Como a equipe trabalha
Veja `docs/colab/COMO_TRABALHAMOS.md`.
