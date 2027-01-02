# Loja v2 — itens, skins por arma, coleções, finalização do Dragão

Tudo já está no site (branch main). **Antes de tudo, cole o SQL no Supabase** (veja "O que você precisa fazer").

## O que mudou (em palavras simples)

1. **Itens com setinha ▼** — nos cartões de item (aba Itens, Mochila, escolha de itens na partida, Campo) aparece só o ícone, o nome, a raridade e o preço. A setinha ▼ abre e fecha o texto grande. Na Loja → Itens é igual.
2. **Visual → Cores** — saiu a "Cor da arma". Quem usava uma volta para a Original, sem erro. O visual da arma agora é só pelas skins de arma.
3. **Vitrine na Loja** — no lado esquerdo o boneco aparece de corpo inteiro vestindo o que você tocou (asas, cabeça, espada, skin de arma). Em skin de arma aparece o botão **Segurando / Só a arma** (a arma girando sozinha). Funciona no PC e no celular.
4. **Skins por arma + coleções** — cada skin vale para UMA arma. Na Loja → Skins de arma há filtro por **arma** e por **coleção**. Nova aba **Coleções** mostra cada evento com as skins, a finalização e o pacote com 20% de desconto. "Dragão — parte 2" já aparece como "Em breve" (a estrutura está pronta: é só cadastrar a parte 2 com o mesmo evento).
5. **Finalização da skin** — a finalização agora vem da skin da arma que fez o último abate. Coleção nova **Dragão — parte 1**: skin do Fuzil (Dragão, Épica ◆60), skin da Sniper (Dragão, Lendária ◆90) e a finalização **Sopro do Dragão**: um dragão low-poly feito em código chega voando, para no ar, cospe fogo no corpo uns 2 s e vai embora (5 s no total, com som). Aparece para todos online (vai no mesmo recado da finalização de antes).
   - Árvore da Vida → Coleção **Selva** (skins Selva e Tigre)
   - Robô Exterminador → Coleção **Tecnologia** (Circuito neon, Pixel glitch, Cromado, Fibra de carbono)
   - Portal Alienígena → Coleção **Cosmos** (Galáxia)
   - Vulcão (Magma, Pôr do sol) ficou sem finalização própria.
   - Sem skin (ou skin sem coleção): toca a **Padrão**. Quem comprou Árvore/Robô/Portal avulsas antes continua usando (vale quando a arma não tem finalização de coleção).
   - Finalizações não se vendem mais sozinhas: vêm no pacote da coleção.
6. **Evolução da skin** — cada skin tem 3 níveis: **1** = a cor; **2** = brilho (com 10 abates com ela); **3** = libera a finalização da coleção (25 abates). Quem compra o **pacote** da coleção já recebe o nível 3. O contador aparece nos cartões (bolinhas + "x/25 abates") e avisa quando sobe. O brilho do nível 2/3 também aparece para os outros jogadores online.
7. **Habilidades → Itens** — a aba Habilidades da Loja virou **Itens**: os itens do Plante a Bomba que você ainda não liberou se compram com ouro (Comum 600, Raro 2000, Épico 4000, Lendário 7000), com sub-abas por classe (Suporte, General, Atacante, Auxiliador, Defensor) e pesquisa. Na aba Itens e na escolha da partida só aparecem os liberados (com um aviso "Mais N itens para liberar na Loja").

## Decisões (para você saber)

- **Itens grátis para todos (8):** Arma de cura, Caixa de velocidade, Sapatos, Flash pela parede, Fios (os 5 Comuns) + Barreira protetora, Drone e Arma de portais (o kit padrão). Assim ninguém fica travado (o kit precisa de 1 item de cada raridade).
- **Quem já tinha outro item no kit** antes da atualização continua com ele liberado (fica guardado na configuração da conta).
- **Campo de treino** continua mostrando todos os itens: serve para provar antes de comprar.
- **Bots** continuam usando qualquer item.
- **Habilidades antigas:** continuam funcionando para quem comprou (Mochila mostra e deixa equipar), mas não se vendem mais. O ouro gasto NÃO foi convertido.
- **Skins que valiam para todas as armas** continuam de quem comprou, agora na arma abaixo (a "Usar em todas" saiu):

| Skin | Arma | Skin | Arma |
|---|---|---|---|
| Selva | Metralhadora (lmg) | Cristal de gelo | Pistola silenciosa |
| Deserto | Fuzil semiautomático | Pixel glitch | Thompson |
| Urbana | Uzi | Dragão | Fuzil AK (rifle) |
| Neve | SVD (dmr) | Dragão (nova) | Sniper |
| Oceano | Pistolas duplas | Rubi | Revólver |
| Pôr do sol | 12 automática | Ouro 24K | AWM |
| Fibra de carbono | Submetralhadora | Magma | Escopeta 12 |
| Tigre | Sniper de caça | Holograma | Minigun |
| Cromado | Pistola | Galáxia | M4 |
| Circuito neon | P90 | Energia pulsante | Fuzil AK (rifle) |
| | | Prisma Ápice | AWM |

(Os nomes das armas na tela seguem os novos nomes por lado do outro agente.)

## O que você precisa fazer

1. **Colar no Supabase** (SQL Editor → New query → colar → Run) o arquivo `supabase/migrations/0010_itens_loja.sql`. Pode rodar de novo sem problema. Sem ele, quem está com conta e liberar um item na loja recebe o ouro de volta (o servidor não conhece o item) e não consegue comprar a skin/pacote do Dragão.
2. Opcional: o `0002_catalogo.sql` foi gerado de novo (tem tudo junto); não precisa colar se colar o 0010.

## Testes feitos
- `node --check` em todos os arquivos mexidos, sem marcas de conflito.
- PC 1366×768 e celular (915×412): Itens, Mochila, Visual, Loja (Destaque, Skins, Coleções, Itens, Asas), compras de item/skin/pacote, vitrine Segurando/Só a arma — sem erros no console.
- Partida com finalização da skin Dragão (Sniper, nível 3 no 25º abate): o dragão aparece (fotos 20_* e 21_*).
- Regressão: `modes.js bomba vespera 12` → "end shown false ERR []"; `campo3.js` → "ERROS []"; tutorial (?tut=1, flows.js) → tudo OK.

## Ficou de fora / próximos passos
- Comprar nível da skin separado (hoje: abates ou pacote).
- Prévia da finalização na loja (hoje só o nome e o ícone).
- Dragão — parte 2 (só a vaga "Em breve").
- O problema do X1 mostrar o ranque antes da finalização é da tela de ranqueada (outro agente).
- O contador de abates da skin fica na configuração da conta (cosmético; não é conferido pelo servidor).
