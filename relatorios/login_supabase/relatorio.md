# Login e banco de dados (Supabase) — parte 1

**Situação:** tudo pronto no código e testado. **Ainda desligado no site**, esperando o dono criar o projeto Supabase
(passo a passo em `supabase/LEIA-ME.md`). Enquanto `js/conta_config.js` estiver vazio, o jogo fica igual ao de hoje
(nem baixa a biblioteca do Supabase).

## O que foi feito
- **Banco de dados** (`supabase/migrations/`, para colar no SQL Editor):
  - `0001_base.sql`: perfis (nível, XP, ouro, diamante, partidas, vitórias, abates, equipado), inventário, configurações (teclas etc.),
    extrato de moedas, missões resgatadas. Regras RLS: **cada um só vê o seu**.
    **Ninguém grava moedas/XP/itens direto**: só pelas funções `mw_*`, que conferem tudo:
    - `mw_partida`: calcula a recompensa no servidor (mesma fórmula do jogo), no máximo 60 abates por partida,
      25 partidas por hora, 150 por dia, 40 mil XP e 15 mil de ouro por dia; a mesma partida não conta 2 vezes.
    - `mw_comprar`: preço vem da tabela `catalogo` (gerada do game.js por `tools/gerar_catalogo.js`); confere saldo e "já é seu".
    - `mw_missao`: só aceita as recompensas que existem no jogo e paga cada missão 1 vez por dia; bônus só com as 3 feitas.
    - `mw_equipar`, `mw_nome`: só deixa equipar o que tem; nome de 2 a 16 letras/números.
    - `mw_importar`: leva o progresso que já estava no aparelho para a conta, **uma vez só**, com teto (nível 60, 30 mil de ouro, 600 diamantes).
    - `mw_apagar_conta`: apaga tudo (a Play Store exige).
  - `0002_catalogo.sql`: 56 preços da loja.
  - `0003_ranking_amigos.sql`: ranking (sem convidados e sem contas suspeitas), amigos por código de 6 letras,
    e tabelas da ranqueada que **só o servidor de partidas** pode gravar (o navegador não tem permissão).
- **No jogo**:
  - `js/conta.js` (novo): entrar com Google, convidado (conta anônima que vira Google sem perder nada),
    fila de eventos que funciona **sem internet** e manda depois, sincroniza teclas/mira/configurações, e a caixinha da conta no **Perfil**
    (Entrar com Google / Sair / Apagar minha conta). `MWConta.token()` entrega o token para o servidor de partidas (`AUTH_MODE=jwt`).
  - `js/conta_config.js` (novo): onde vão o Project URL e a chave publishable.
  - `js/supabase.min.js`: biblioteca oficial (v2.121), guardada no site (não depende de outro servidor para carregar).
  - `js/game.js`: só 7 linhas (o jogo avisa partida, compra, missão e bônus; e expõe `window.__mw`).
  - Tela de início: com login ligado mostra "Entrar com Google" e "Jogar como convidado"; já conectado, mostra **"Jogar como Fulano"**.
- **Política e Play Store**: política nova pronta em `privacidade_com_login.html` (entra no ar no dia que ligar o login)
  e respostas novas de "Segurança dos dados" em `relatorios/play_store/loja.md` (item 7.1).

## Testes
1. **Regras do banco** (`sh supabase/testes/rodar.sh`, Postgres local): 27 verificações, todas certas. Exemplos:
   mudar o próprio ouro direto → **recusado**; dar item a si mesmo → **recusado**; 9999 abates → conta 60;
   comprar sem saldo → recusado; missão com recompensa inventada → recusada; B não vê nada de A; ninguém grava ranqueada pelo navegador.
2. **Jogo de ponta a ponta** (Chromium + um "Supabase de mentira" ligado ao mesmo banco, `supabase/testes/mock.js` e `teste.js`): **17 de 17 OK**
   - convidado leva o progresso do aparelho (nível 7, 5000 de ouro, itens, nome) para a nuvem;
   - ouro inventado no aparelho (999999) é **desfeito** pela nuvem na partida seguinte;
   - compra sem diamantes é recusada e some do aparelho; compra certa fica gravada;
   - sem internet a partida fica na fila; quando a internet volta, é enviada;
   - tecla mudada e asa equipada vão para a nuvem;
   - PC novo, já conectado: botão "Jogar como Kairo" e recebe nível, moedas, asa, teclas e nome;
   - "Apagar minha conta" apaga tudo; sem configuração, a tela é igual à de hoje.
   O login do Google em si só dá para testar com o projeto real (depende do Google).

Fotos: `1_inicio_login.jpg` (celular), `2_perfil_convidado.jpg`, `3_inicio_conectado_pc.jpg`, `4_perfil_google_pc.jpg`.

## Limites que ficam (honesto)
- Enquanto as partidas rodarem no aparelho (bots, P2P), o servidor **não sabe** se os abates aconteceram de verdade.
  Os limites acima impedem ganhos absurdos, mas quem trapacear ainda pode pegar o máximo do dia. A solução definitiva é o
  servidor de partidas (`server/`) relatar as **ranqueadas** (tabelas já prontas, só ele grava).
- O progresso das missões ainda é contado no aparelho (o servidor garante valor certo e 1 pagamento por dia).
- Missão resgatada sem internet e enviada mais de 1 dia depois é recusada (e desfeita no aparelho).

## Próximos passos
1. Dono: seguir `supabase/LEIA-ME.md` e mandar o Project URL + chave publishable.
2. Agente: pedir a liberação do endereço do projeto na rede desta sessão, preencher `js/conta_config.js`, trocar `privacidade.html`,
   publicar e testar o login de verdade no celular e no PC.
3. Depois: tela de ranking e amigos no menu; Edge Function `relatar-partida` para o servidor de partidas.

## Parte 2: contas de teste (no lugar dos botões "Nível (teste)")
- Os botões −10/−1/+1/+10/100 saíram para todo mundo (sem endereço secreto).
- Nova coluna **perfis.testador**, que só o dono liga pelo Table Editor do Supabase. Nenhuma função do jogo consegue mudar essa marca: teste 28 do `teste_regras.sql`, onde a conta tenta se marcar e é recusada.
- Função **mw_teste** (nível, +ouro, +diamantes, liberar tudo, zerar): confere a marca no servidor e recusa conta normal. Testadores ficam fora do ranking. Arquivo: `supabase/migrations/0004_testadores.sql`.
- No Perfil, o **Painel de teste** só aparece quando o servidor diz que a conta é testadora. Sem conta, aparece só **"Zerar meu progresso"** (com confirmação; mantém teclas e configurações).
- Sobre o nível 60 que o dono pegou com os botões antigos: se ele entrar com Google sem zerar antes, o `mw_importar` leva esse progresso para a nuvem como se fosse real (o teto é justamente nível 60, 30 mil de ouro, 600 diamantes). Para evitar: usar **"Zerar meu progresso"** antes de entrar; ou, se já entrou, marcar a conta como testadora e usar **Zerar progresso** no painel.
- Testes: 7 de 7 no navegador (`supabase/testes/teste_testador.js`) e as regras novas no Postgres. Foto: `5_painel_teste.jpg`.
