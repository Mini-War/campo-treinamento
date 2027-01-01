# Skins de arma — fase 1

**Só muda o visual.** Dano, recuo, mira e velocidade continuam iguais, com ou sem skin.

## O que entrou

- **5 raridades**, cada uma com sua cor: Comum (cinza), Rara (azul), Épica (roxa), Lendária (dourada) e Ápice (vermelha, com a borda trocando de cor).
- **26 skins de arma.** Nenhuma usa arquivo novo: o desenho é calculado pela placa de vídeo, por cima da arma que já existe.
  - Comum (grátis): Dourada simples, Camuflada simples, Neon simples, Gelo simples, Rosa e Noite. São as antigas "Cor da arma": quem já tinha escolhido uma continua com ela em todas as armas.
  - Comum (paga): Selva, Deserto, Urbana, Neve.
  - Rara: Oceano, Pôr do sol, Fibra de carbono e Tigre (só nas snipers).
  - Épica: Cromado, Circuito neon (animada), Cristal de gelo, Pixel glitch (animada), Dragão (só nos fuzis) e Rubi (só nas pistolas).
  - Lendária: Ouro 24K, Magma (animada), Holograma (animada), Galáxia (estrelas piscando).
  - Ápice: Energia pulsante e Prisma Ápice (arco-íris animado).
- **Aba nova "Skins de arma" na Loja.**
  - Você escolhe a arma e vê cada skin desenhada nela, num cartão com a cor da raridade.
  - Em cima, uma prévia grande da skin escolhida, girando.
  - O botão compra com ouro ou diamante. Com a skin já comprada, "Usar" põe nessa arma e "Usar em todas" põe em todas as armas.
  - A loja funciona mesmo sem entrar na conta: a compra fica guardada no aparelho.
- **A skin aparece em todo lugar**: na primeira pessoa, no boneco em terceira pessoa (na mão, nas costas e no coldre), nos bonecos do menu e **para os outros jogadores online**. A mensagem da rede ganhou só o nome curto da skin.
- **Ao inspecionar a arma** (tecla Z ou o botão "Ver arma"), aparece em cima uma etiqueta discreta com a raridade, o nome da skin e o nome da arma.
- **"Visual → Cores → Cor da arma"** continua lá. Agora ela escolhe a skin de todas as armas, entre as grátis e as que você comprou.

## Preparado para depois

- **Pacotes premium** (recarga, inspeção, tiro ou mira próprios de uma skin): cada skin pode ganhar um campo `fx`.
  - O jogo já chama esse campo ao atirar, ao começar a recarregar, ao inspecionar e na mira.
  - Sem o campo, nada acontece. Hoje nenhuma skin tem.
- **Loja nova (estilo Valorant)**: existe um catálogo único com todos os cosméticos no mesmo formato: id, tipo, nome, raridade, preço, moeda e coleção.
  - Ele reúne skins de arma, asas, cabeças, espadas, finalizações e estilos do anúncio de abates.
  - Também já tem 2 coleções de exemplo para o pacote em destaque: **Coleção Vulcão** (Magma, espada vermelha, finalização Robô, anúncio Inferno) e **Coleção Cosmos** (Galáxia, espada roxa, finalização Portal, anúncio Ápice).
  - Finalizações e estilos do anúncio já têm preço na tabela, mas **ainda não são cobrados no jogo**: a escolha de teste em Configurações continua funcionando como antes.

## ⚠️ Precisa colar no Supabase (uma vez)

Arquivo: `supabase/migrations/0005_skins_arma.sql`. Abra o Supabase, vá em SQL Editor → New query, cole e aperte Run. Pode rodar de novo sem problema.

Ele faz 3 coisas:
1. Põe os preços das skins na tabela do servidor, junto com os das finalizações e dos estilos do anúncio. Sem isso, quem entrou na conta não consegue comprar skin: o servidor recusa.
2. Faz o servidor guardar qual skin está equipada em cada arma. Enquanto o arquivo não for colado, a escolha de skin de quem entrou na conta volta para o padrão. A "Cor da arma" antiga continua funcionando.
3. O botão "Liberar tudo da loja" da conta de teste passa a liberar as skins, as finalizações e os estilos do anúncio, sem mudar mais nada.

Testei o arquivo num banco Postgres local com os arquivos 0001 a 0004 antes. Compra certa passou; sem diamante, ele recusa; skin grátis não se compra; skin paga que a conta não tem não fica equipada; "Liberar tudo" liberou as 20 skins pagas mais as finalizações e os estilos.

## Testes

- Sem erros no console em todos os testes.
- Regressão: `modes.js bomba vespera 12` e `bomba nacar 12` deram "end shown false ERR []". `modes_rig.js mmb lua 12` também deu "end shown false ERR []".
- Campo de treino: o script antigo `campo3.js` ainda usava as teclas N/U. Troquei para **H/J** e o resultado ficou igual ao da versão sem as skins: bonecos com colete e capacete, reviver funcionando, "ERROS []".
- Online: num X1 com PeerJS local, o jogador B viu a skin Galáxia nas armas do jogador A (fuzil e M4), sem erros.
- Compra sem conta: o ouro desceu, a skin ficou sua e equipada, e continuou depois de recarregar a página. Sem diamante suficiente, não compra.
- Desempenho (ms por quadro numa partida de bomba, média de 6 medidas; o computador de teste estava carregado, então há variação):
  - antes: cerca de 4,0 ms
  - depois, sem skin: cerca de 3,9 ms
  - depois, com Magma (animada): cerca de 3,9 ms, sem contar 1 medida fora da curva
  - trocar a skin de uma arma: 0,004 ms
- Os materiais das skins ficam guardados: nada é criado por quadro nem a cada troca de arma. Cada desenho novo usado pela primeira vez prepara 1 efeito na placa de vídeo (pode dar uma travadinha bem curta uma única vez).

## Limites desta fase

- Online, cada jogador manda só a skin da arma que está na mão. A arma nas costas ou no coldre de outro jogador só mostra a skin depois que ele usar essa arma.
- Bots não usam skin.
- As armas antigas (que não são dos modelos novos) recebem a skin, mas o desenho pode ficar menos bonito nelas.

## Fotos

- `01_loja_skins_de_arma.jpg`: aba da loja com a prévia grande (Prisma Ápice) e os cartões com as cores das raridades.
- `02_fuzil_8_skins_primeira_pessoa.jpg`: 8 skins no mesmo fuzil, em primeira pessoa, inspecionando (Selva, Carbono, Cromado, Circuito, Glitch, Ouro 24K, Galáxia, Prisma).
- `03_terceira_pessoa_boneco_com_skin.jpg`: os bonecos do menu segurando a arma com Galáxia.
- `04_inspecionar_nome_da_skin.jpg`: etiqueta ao inspecionar (Épica · Circuito neon · Fúria).
- `05_online_B_ve_skin_de_A.jpg`: online, o jogador B vendo o jogador A com a skin Galáxia.
- `06_todas_as_skins.jpg`: as 26 skins no fuzil, lado a lado.

## Para quem for programar

- Tudo está em `js/game.js`: `RARITY`, `GSK` (as skins), `COSX` (finalizações e anúncios), `COLECOES` e `lojaItens()` (o catálogo único).
- Shader: `gskMat()` (guarda o material pronto por skin, material original e tamanho), `gskApply()`, `gskTickF()` (por boneco, só quando algo muda) e `gskFpv()`.
- Loja: `renderGsk()`, com as prévias em `gpvDraw()` (usa o mesmo renderer do jogo, numa textura fora da tela).
- Perfil: `P.own.gsk` (compradas), `P.eq.gsk` (`{arma: skin, '*': todas}`), `P.own.fin` e `P.own.anun`. `js/conta.js` já manda e recebe esses dados.
- `tools/gerar_catalogo.js` agora também inclui as skins, as finalizações e os anúncios. Se alguém gerar e colar o 0002 de novo, esses itens não ficam desativados.
