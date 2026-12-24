# Arena Mini

Jogo de tiro em terceira pessoa para navegador (Three.js), com controles de toque para celular.

Jogue em: https://miti-test.github.io/campo-treinamento/

## Modos
- **Plante a bomba**: ataque leva a bomba ao local A ou B; defesa impede ou desarma. Compra de armas a cada rodada, sem renascer, troca de lado no meio. 5 rodadas vencem.
- **Mata-mata em equipe** e **Todos contra todos**: com loja de armas.
- **Zumbis 3×3**, **Capturar a bandeira**, **Domínio**, **Caça ao rei**, **Infecção**.
- **Treinamento** e **Sobrevivência com amigos** (ondas de zumbis).
- Bots com dificuldade fácil, médio ou difícil.

## Multiplayer
Sala com código ou link de convite (WhatsApp). Mostra o ping, reconecta sozinho se a internet cair, e se o anfitrião sair outro jogador assume.

Salas **privadas** (só com código ou link) ou **públicas** (aparecem na lista, com botão Jogar rápido). O anfitrião escolhe o nome e o máximo de jogadores; se ele sair, a sala passa para quem entrou há mais tempo.

A lista de salas públicas usa `functions/api/rooms.js` e um banco D1 da Cloudflare. Para ligar: crie um banco D1, adicione no projeto do Pages um binding D1 com o nome `DB` e faça um novo deploy. Sem isso (ou no GitHub Pages), o jogo funciona normalmente só com código.

## Mapas
Praia, Prédio, Navio, Neve, Shopping, Base Lunar (gravidade baixa), Represa, Fazenda, Metrô e Castelo. Vários têm eventos (nevasca, apagão, tempestade, meteoros, comporta) e veículos (jipe, jipe lunar, bote).
**Editor de mapas**: desenhe seu mapa numa grade e jogue nele, também com amigos.

## Armas e equipamento
Três armas: principal (ou escudo), pistola e corpo a corpo. Categorias: pistolas, fuzis, snipers, 12, explosivos e especiais (arco, besta, lança-chamas). Granadas: explosiva, fogo, fumaça, flash e adesiva.
Mira personalizável (até desenhar a sua), red dot nos fuzis, primeira pessoa, mira assistida opcional, escalar bordas, deslizar, radar e ataque aéreo por sequência de abates, replay da melhor jogada.

## Arquivos
- `index.html`, `style.css`: telas e interface
- `js/game.js`: o jogo
- `js/three.min.js` (r128) e `js/peerjs.min.js` (1.5.4): bibliotecas
