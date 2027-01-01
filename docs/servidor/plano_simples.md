# Servidor próprio do Mini War — explicado de um jeito simples

## O problema de hoje

Hoje, quando você joga online, **o celular de cada jogador diz ao outro onde está e em quem acertou**. Quem cria a sala é o "chefe".
Isso é bom para jogar com amigos, mas quem quiser trapacear consegue: mudar o próprio jogo para atravessar parede, correr mais,
acertar todo mundo ou ver os inimigos através das paredes.

## A solução: um servidor que é o juiz

Um programa (o **servidor**) fica ligado o tempo todo e é o **juiz** da partida:

1. O celular do jogador só manda **o que o dedo fez**: "andei para frente, virei a mira para cá, apertei atirar".
2. O servidor calcula tudo: onde cada um está, se a bala bateu na parede ou na cabeça, quanto de vida tirou, quem morreu.
3. O servidor manda para cada jogador **só o que ele pode ver**. Quem está atrás da parede **não é enviado**. Então o "hack de ver
   através da parede" não tem nada para mostrar.

Assim:
- **Atravessar parede, correr mais, voar, se teletransportar** → não funciona, porque quem move o boneco é o servidor.
- **Munição infinita, atirar mais rápido, dano maior, bala sem espalhar** → não funciona, as regras das armas ficam no servidor.
- **Ver através da parede / radar / mapa** → não funciona, o inimigo escondido não chega no seu celular.
- **Mira automática (grudar na cabeça)** → não dá para impedir 100% em nenhum jogo do mundo, mas o servidor **mede**: quem vira a
  mira muito rápido e acerta a cabeça logo em seguida, quem acerta cabeça demais, quem quase nunca erra. Ele anota uma "nota de
  suspeita" para cada jogador. Depois você pode olhar e banir.

Para ninguém sentir atraso, o jogo do celular **adivinha** o próprio movimento na hora e o servidor só corrige se errar. E na hora
do tiro o servidor **volta um pouquinho no tempo** para ver o inimigo onde você estava vendo ele na sua tela.

## Salas

- **Procurar partida**: o servidor junta as pessoas em salas do mesmo modo e abre outra quando enche.
- **Sala com código**: continua existindo, agora também no servidor.
- **Salas com amigos pelo jeito antigo (P2P)** continuam funcionando, para jogar de brincadeira sem gastar servidor.

## Onde o servidor vai rodar

**Agora (fase 0): no seu PC.** Ele roda dentro do **Docker** (uma "caixinha" que isola o programa). Para a internet chegar nele,
usamos o **Túnel da Cloudflare**: o seu PC abre uma ligação para a Cloudflare e os jogadores entram por
`servidor.miniwar.com.br`. Vantagens:
- não precisa mexer no roteador nem abrir porta;
- funciona mesmo se a operadora usa CGNAT;
- **ninguém vê o IP da sua casa**;
- é grátis.

O passo a passo está em `rodar_no_pc.md`.

**Depois (fase 1): num servidor alugado em São Paulo** (chamado VPS), para não depender do seu PC ligado e ficar com ping menor
para o Brasil todo. É o mesmo programa, sem mudar nada. Custa mais ou menos **US$ 20–25 por mês** (Vultr ou Lightsail em São Paulo),
ou **grátis** na Oracle Cloud se conseguir vaga. Os preços mudam; confira antes.

## Quanto aguenta (testamos)

Colocamos robôs jogando de verdade (andando, mirando e atirando) em 30 partidas ao mesmo tempo:

| teste | jogadores | quanto do computador usou | internet que o servidor gastou |
|---|---|---|---|
| 30 partidas com 4 cada | 120 | 1/6 de um núcleo do processador | ~2 Mbit/s |
| 30 partidas com 6 cada | 180 | 1/4 de um núcleo | ~3,5 Mbit/s |
| 30 partidas com 10 cada | 300 | metade de um núcleo (aqui chegou perto do limite de 1 programa) | ~8,5 Mbit/s |

**Para os seus 100 jogadores em 30 partidas, sobra muito.** Seu PC (Ryzen 5) e a sua fibra aguentam com
folga: 100 jogadores gastam uns 3–5 Mbit/s do seu envio, e o servidor usa uns 150 MB de memória.
Cada jogador gasta uns 30–45 kbit/s (bem menos que um vídeo).

## Login, moedas e ranking (próximo)

O servidor já está preparado para conferir o "crachá" do jogador (login com Google pelo Supabase ou Firebase, tanto faz). Enquanto
não tem login, todo mundo entra como **visitante**. Quando tiver:
- o servidor é quem **grava** XP, moedas e diamantes no banco no fim da partida (o celular nunca consegue mudar isso sozinho);
- cada jogador só **vê** os dados dele;
- ranking, amigos e ranqueada vêm em seguida.

A senha/chave do banco vai ficar **só num arquivo `.env` no computador do servidor**, nunca no GitHub e nunca no chat.

## O que já está pronto

- O servidor (o juiz): salas, procurar partida, código de sala, laço de 30 vezes por segundo, movimento, tiro com volta no tempo,
  esconder quem está atrás da parede, contas de suspeita de mira automática, limites contra mensagens falsas ou em excesso,
  página de saúde (`/health`).
- As **paredes de todos os mapas** (e dos 7 pedaços do X1) copiadas automaticamente do jogo.
- Testes automáticos e o teste com robôs.
- O pacote para rodar no seu PC (Docker + Túnel).

## Etapa 1, primeira parte: FEITA

- **Paredes, chão e tiro agora são um código só.** Antes o servidor tinha uma cópia das contas do jogo; agora o jogo e o servidor
  usam **os mesmos arquivos** (pasta `shared/`): um para as paredes e o chão, um para a tabela das armas (dano, cadência, pente,
  espalhamento, quanto atravessa parede...) e um para a conta do tiro. Mudou uma arma? Muda nos dois ao mesmo tempo.
- **O jogo continua igual** para quem joga: testamos milhares de tiros com o jogo antigo e o novo, com o mesmo sorteio, e o dano foi
  o mesmo em todos. As contas de parede ficaram **2 a 5 vezes mais rápidas**.
- **Teste de "os dois dão igual":** um robô abre o jogo de verdade e faz dezenas de milhares de perguntas aleatórias (onde é o chão,
  tem parede aqui, até onde vai esta bala, este tiro acerta a cabeça?) no jogo e no servidor, em todos os mapas. Tem que dar
  exatamente o mesmo número, até a última casa. Deu igual.
- Duas correções que apareceram no caminho: as **árvores e pedras** eram sorteadas em cada celular (no online, a árvore de um
  jogador podia ter outra altura no celular do outro) — agora todo mundo tem o mesmo mapa; e a ordem das paredes dependia de qual
  desenho terminava de carregar primeiro — agora é sempre a mesma.
- Como o servidor não anima o boneco, a "caixa de acerto" dele é por postura (em pé, agachado, deitado, deslizando). No jogo ela
  segue o desenho animado. A diferença é de poucos centímetros.

## O que falta (próxima etapa)

**Etapa 1 — segunda parte.** Falta o **andar** igual nos dois lados (o celular adivinha o próprio movimento e o servidor confere) e criar
no jogo a opção "Procurar partida (servidor)". Primeiro só **Mata-mata em equipe** e **Todos contra todos**; depois granadas, bomba,
bandeira, itens e bots.
