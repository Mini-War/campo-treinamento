# Economia nova do Mini War

**Armas não mudaram** (dano, recuo, mira e tempos iguais). Mudaram os personagens, as habilidades, os cosméticos pagos e a ranqueada.

## O que mudou

### 1. Personagens agora são só visual
- Todos os personagens jogam igual: mesma vida (100), velocidade, recarga e dano.
- Os bônus dos personagens de nível alto ("+15 de vida", "corre 3% mais"...) saíram.
- Na tela Personagens, cada um agora tem uma descrição do visual. Exemplo: "Visual: comandante com capa vermelha".
- O texto do topo diz: "Personagem é só visual: todos jogam igual".
- Eles continuam liberando de graça nos níveis 15, 30, 60 e 100.
- **Novo:** dá para liberar antes com diamantes: nível 2 = ◆ 150, nível 3 = ◆ 300, nível 4 = ◆ 500, nível 5 = ◆ 800.
- Conferi o código inteiro: nada mais usava esses bônus. Os bots também não usavam.

### 2. Cosméticos pagos: nada de graça sem querer
- Espadas, asas, finalizações e estilos do anúncio de abates agora só se conseguem comprando na Loja.
- Continuam grátis: a espada Ciano, a finalização Padrão e o anúncio Padrão.
- A escolha de teste em Configurações mudou. Agora se chama **"Finalização"** e mostra **só as que você tem**. O mesmo vale para o "Estilo do anúncio de abates".
- Se antes você tinha escolhido de graça uma finalização que não comprou, o jogo volta para a Padrão. Quando você comprar, ela aparece na lista.
- Asa ou espada equipada sem ter sido comprada sai ao abrir o jogo.
- **O que você já comprou continua seu.**
- Os bots continuam mostrando finalizações variadas. Isso é só visual e não dá nada a você.
- A conta de teste continua liberando tudo pelo Painel de teste → "Liberar tudo da loja".

### 3. Habilidades só com ouro
- As habilidades agora se compram **só com ouro**. Antes, os níveis Épico e Lendário custavam diamantes.
- Os diamantes ficam para os cosméticos.
- Preços novos de cada habilidade:

| Nível | Antes | Agora |
|---|---|---|
| Comum | ● 600 | ● 600 |
| Raro | ● 1800 | ● 2000 |
| Épico | ◆ 30 | ● 4000 |
| Lendário | ◆ 80 | ● 7000 |
| **Uma habilidade completa** | ● 2400 + ◆ 110 | **● 13.600** |
| **As 7 completas** | ● 16.800 + ◆ 770 | **● 95.200** |

- **Novo bônus:** completar as 3 missões do dia agora dá ◆ 15 **+ ● 250 de ouro**. Antes dava só os ◆ 15.
- O ouro ganho por partida e por missão continua igual.

### 4. Ranqueada só a partir do nível 10
- Na tela "Plante a Bomba", o botão Ranqueada aparece com um cadeado e o texto "Libera no nível 10 · você está no nível X de 10". Embaixo tem uma barrinha de progresso.
- A partir do nível 10 aparece "Liberada para você! O modo chega em breve." A ranqueada em si ainda não existe no jogo.
- Solo, treino, jogar online e campo de treinamento continuam abertos para todo mundo.
- A conta de teste pode mudar de nível no Painel de teste.

## A conta do ouro

**Quanto se ganha** (as fórmulas não mudaram, só o bônus das missões):
- Por partida: 40 + 5 por abate + 60 se vencer. Numa partida normal (8 abates, vence metade das vezes), dá cerca de **● 110**.
- Por missão diária: ● 80, 140 ou 220 (média de ● 147). As 3 missões dão uns ● 440, mais o bônus de ● 250, então **cerca de ● 690 por dia**.
- Cada nível que você sobe dá mais ● 100 (e ◆ 5).

**Por dia:**

| Tipo de jogador | O que faz por dia | Ouro por dia (aprox.) |
|---|---|---|
| Casual | 3 partidas + 2 missões (sem o bônus) | ● 290 + ● 290 + níveis ≈ **● 650** |
| Regular | 5 partidas + as 3 missões + bônus | ● 550 + ● 440 + ● 250 + níveis ≈ **● 1.350** |
| Joga muito | 10 partidas + as 3 missões + bônus | ≈ **● 1.950** |

**Em quantos dias** (simulação dia a dia, contando o ouro de subir de nível; começa com ● 300, gastando só em habilidades):

| Meta | Casual | Regular | Joga muito |
|---|---|---|---|
| Primeira habilidade (Comum) | 1º dia | 1º dia | 1º dia |
| As 7 no Comum | 5 dias | 3 dias | 2 dias |
| As 7 no Raro | 26 dias | 13 dias | 9 dias |
| As 7 no Épico | 69 dias | 33 dias | 23 dias |
| **As 7 no Lendário (tudo)** | **~5 meses (149 dias)** | **~2,4 meses (71 dias)** | **~1,6 mês (49 dias)** |

- Você só usa 2 habilidades por vez (Mochila). Deixar as 2 favoritas no Lendário custa ● 27.200. Um jogador regular consegue isso em umas **3 semanas**.
- Quem também gasta ouro em cosméticos (skins, bonés, espadas) vai demorar um pouco mais. Isso é esperado.

## ⚠️ Precisa colar no Supabase (uma vez)

Arquivo: `supabase/migrations/0007_economia.sql`. Abra o Supabase, vá em SQL Editor → New query, cole e aperte Run. Pode rodar de novo sem problema.

O que ele faz:
1. Põe os preços novos das habilidades (só ouro) e os preços em diamante dos personagens de nível. O servidor só aceita compra por esses preços.
2. Faz o bônus das 3 missões pagar ● 250 de ouro também.
3. Na hora de levar o progresso do aparelho para a conta, aumenta o limite de valor dos itens. Assim quem tinha habilidades compradas não perde nenhuma.
4. Cria `mw_ranqueada_liberada()`, que diz se a conta pode jogar a ranqueada (nível 10 ou conta de teste). Fica pronto para quando a ranqueada existir.

Ele não apaga nem muda nada do que as contas já compraram.

**Enquanto não for colado:**
- Quem entrou na conta e comprar um Épico ou Lendário vai ter a compra cobrada pelo preço antigo, em diamantes. Sem diamantes, o servidor recusa e o jogo desfaz a compra.
- Comprar personagem com diamantes vai ser recusado.
- O bônus de ● 250 some depois que o jogo salvar na nuvem.
- Sem conta, tudo já funciona com os valores novos.

## Testes
- **Banco (Postgres local, com os arquivos 0001 a 0007):**
  - As 29 verificações antigas (`rodar.sh`) deram o mesmo resultado de antes.
  - Teste novo (`supabase/testes/rodar_economia.sh`): criei uma conta que já tinha o Corredor no Lendário (comprado com diamantes no preço antigo), a finalização Portal e as asas de fogo. Depois colei o 0007 **duas vezes**. Resultado:
    - os 3 itens continuaram dela;
    - Comum cobrou ● 600 e Raro cobrou ● 2000, sem tocar nos diamantes;
    - o Épico (● 4000) foi recusado por falta de ouro;
    - o personagem Alienígena Nível 2 (◆ 150) foi recusado por falta de diamante;
    - o bônus das 3 missões deu ◆ 15 + ● 250;
    - a ranqueada deu não no nível 1 e no 9, e sim no nível 10;
    - a conta de teste liberou tudo: personagens de nível, finalizações, anúncios e as habilidades no Lendário;
    - uma conta normal não conseguiu usar o painel de teste;
    - levar do aparelho as 7 habilidades no Lendário manteve as 7.
- **No navegador, sem conta (Playwright, `econ.js`), 22 de 22 OK:**
  - Personagens sem texto de bônus, com a compra por ◆ 150.
  - Habilidade comprada com ● 600 e depois ● 2000; sem ouro para o Épico, não comprou.
  - Ranqueada trancada no nível 5 (barra em 53%) e liberada no nível 10. Os outros modos continuaram abertos.
  - Seletor de finalização: sem compras, mostra só a Padrão. Uma finalização escolhida antes sem ter comprado não vale. Depois de comprar Robô e Gelo, os dois aparecem e funcionam.
  - Ao recarregar a página, as asas e a espada não compradas saíram e o que foi comprado continuou.
  - Numa partida com o Alienígena Nível 5 (nível 100): vida 100 e nenhum bônus.
  - Nenhum erro no console.
- **Regressão:**
  - `modes.js bomba vespera 12`: "end shown false ERR []".
  - `modes.js bomba nacar 12`: "end shown false ERR []".
  - `modes_rig.js mmb lua 12`: "end shown false ERR []".
  - `campo3.js` (teclas H/J): "ERROS []", com os bonecos de colete e capacete.

## Fotos
- `01_personagens_sem_bonus.jpg`: tela Personagens com as descrições do visual e a compra com diamantes.
- `02_habilidades_precos_novos.jpg`: loja de habilidades com os preços em ouro.
- `03_ranqueada_trancada.jpg`: Ranqueada com cadeado e barra de progresso (nível 5 de 10).
- `04_finalizacao_so_as_suas.jpg`: Configurações com a finalização e o anúncio mostrando só o que a conta tem (Padrão + Robô comprado).

## O que ficou para depois
- A ranqueada ainda não existe. O botão só tranca ou libera o acesso. Quando o modo existir, ele deve conferir `rankedOk()` no jogo e `mw_ranqueada_liberada()` no servidor.
- A finalização e o estilo do anúncio escolhidos ficam nas configurações do jogador. O jogo confere se são seus, mas o servidor não. Alguém que mexer no próprio aparelho poderia ver no **próprio** jogo uma finalização não comprada. Os outros jogadores não têm como saber se ela foi comprada (como hoje).
- O "Casual" continua "Em breve".

## Para quem for programar
- `js/game.js`:
  - `CHAR_INFO`: sem `fx`, com `lvl` e `dia`. `myFx()` só soma as habilidades.
  - `TIER_PRICE` (só `gold`), `MISS_BONUS_GOLD`, `RANK_LVL`, `rankedOk()` e `rankUi()` (chamado no `renderTop`).
  - Ao abrir o jogo, tira asas, cabeça ou espada que não sejam suas.
  - Passa `owns(tipo,id)` (= `lojaTem`) para o `EfAbate`.
- `js/efeitos_abate.js`: `ownFin`, `ownKbs`, `myFin`, `cfgFill()` (o seletor só com o que é seu, atualizado sozinho) e `EfAbate.refreshCfg()`.
- `js/menu_loja.js`: "Usando" considera só finalização ou anúncio que seja seu.
- `tools/gerar_catalogo.js` agora inclui os personagens de nível que têm preço. Se mudar um preço, rode o gerador ou mude o 0007 e cole de novo.
