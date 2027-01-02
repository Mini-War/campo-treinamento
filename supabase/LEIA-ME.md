# Supabase do Mini War — passo a passo para o dono

Tudo aqui é feito no navegador do PC. Leva uns 20 minutos. **Nunca mande senha, chave "secret"/"service_role" ou segredo do Google no chat.**

## 1. Criar o projeto
1. Entre em **supabase.com** → *Start your project* → crie a conta com o **Gmail do jogo** (e-mail e senha; guarde no Bitwarden).
2. Crie a organização **Mini War** (plano **Free**).
3. **New project** → nome **miniwar** → clique em *Generate a password* para a senha do banco e **guarde no Bitwarden** (não mande para ninguém) → região **South America (São Paulo)** → *Create*.
4. Espere uns 2 minutos até ficar verde.
5. Vá em **Project Settings → API** (ou *Data API* / *API Keys*) e copie **só**:
   - **Project URL** (termina em `.supabase.co`)
   - a chave **publishable** (`sb_publishable_...`) ou **anon public**
   Mande essas duas no chat. Elas são públicas de propósito (vão dentro do jogo).

## 2. Colar o banco de dados (um arquivo de cada vez, na ordem)
No painel: **SQL Editor → New query**. Para cada arquivo abaixo, abra no GitHub, copie tudo, cole e clique **Run** (na ordem):
1. `supabase/migrations/0001_base.sql` — tabelas, regras "cada um vê só o seu" e funções seguras.
2. `supabase/migrations/0002_catalogo.sql` — preços da loja (sempre que mudar um preço no jogo, rode `node tools/gerar_catalogo.js` e cole de novo).
3. `supabase/migrations/0003_ranking_amigos.sql` — ranking, amigos e ranqueada (preparado).
4. `supabase/migrations/0004_testadores.sql` — contas de teste (veja o item 6).
5. `supabase/migrations/0005_skins_arma.sql` — skins de arma.
6. `supabase/migrations/0006_pacotes.sql` — pacotes da loja.
7. `supabase/migrations/0007_economia.sql` — economia nova: habilidades só com ouro, personagens de nível também com diamantes, bônus de ouro nas missões, ranqueada no nível 10.
8. `supabase/migrations/0008_boas_vindas.sql` — presente de boas-vindas do questionário (4 itens, uma vez por conta) e prêmio do tutorial.
9. `supabase/migrations/0009_ranqueada_filas.sql` — ranqueada com 3 filas (Bomba, Equipe, Duelo), elos, honra e punições. Cria a "Temporada 0" (4 semanas a partir do dia em que você colar).

Deve aparecer "Success. No rows returned". Se aparecer erro, mande a foto do erro.

## 3. Ligar os jeitos de entrar
**Authentication → Sign In / Providers** (ou *Providers*):
- **Allow anonymous sign-ins**: **ligar** (é o "Jogar como convidado" com nuvem).
- **Allow manual linking**: **ligar** (deixa o convidado virar conta Google sem perder o progresso).
- **Confirm email** pode ficar como está (não usamos login por e-mail).

**Authentication → URL Configuration**:
- **Site URL**: `https://campo-treinamento.pages.dev`
- **Redirect URLs** (adicione as duas; depois a terceira quando o domínio estiver ligado):
  - `https://campo-treinamento.pages.dev/**`
  - `http://localhost:8080/**` (testes no PC)
  - `https://jogar.miniwar.com.br/**`

## 4. Google (login com um toque)
1. Entre em **console.cloud.google.com** com o Gmail do jogo → crie o projeto **Mini War**.
2. **APIs e serviços → Tela de permissão OAuth** (*OAuth consent screen* / *Google Auth Platform*):
   tipo **Externo**, nome do app **Mini War**, e-mail de suporte = Gmail do jogo, logo (opcional),
   domínio autorizado **supabase.co** e depois **miniwar.com.br**, link da política: `https://campo-treinamento.pages.dev/privacidade.html`.
   Escopos: só os básicos (**email**, **profile**, **openid**). Publique o app (*Publicar*) para qualquer pessoa conseguir entrar.
3. **Credenciais → Criar credenciais → ID do cliente OAuth** → tipo **Aplicativo da Web** → nome "Mini War Supabase":
   - **Origens JavaScript autorizadas**: `https://campo-treinamento.pages.dev` (e depois `https://jogar.miniwar.com.br`)
   - **URIs de redirecionamento autorizados**: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (o endereço exato aparece no Supabase em *Authentication → Providers → Google → Callback URL*; copie de lá).
4. O Google mostra o **Client ID** e o **Client secret**. **Não mande no chat.**
   Cole os dois direto no Supabase: **Authentication → Providers → Google** → ligar → colar → *Save*.
   Guarde uma cópia no Bitwarden.

> App Android (TWA/Play Store): o login abre no Chrome do próprio celular e volta para o jogo, então funciona sem configuração extra.

## 5. Avisar
Depois dos passos 1 a 4, mande no chat: **"Supabase pronto"** + o Project URL + a chave publishable.
O agente coloca os dois em `js/conta_config.js`, troca a política de privacidade e publica. A partir daí aparecem na tela de início
os botões **Entrar com Google** e **Jogar como convidado**.

## 6. Marcar a sua conta como conta de teste
Os antigos botões "Nível (teste)" saíram do jogo. Agora só uma **conta de teste** vê o **Painel de teste** no Perfil
(mudar nível, ganhar ouro e diamantes, liberar tudo da loja, zerar o progresso). Só você consegue marcar uma conta assim, pelo painel do Supabase:
1. Entre no jogo uma vez com a conta Google que vai testar (assim ela aparece no banco).
2. No Supabase: **Table Editor** (ícone de tabela, no menu da esquerda) → tabela **perfis**.
3. Ache a linha da sua conta (coluna **nome** = seu apelido no jogo; se tiver dúvida, a coluna **criado_em** mostra quando entrou).
4. Na coluna **testador**, dê dois cliques, troque para **TRUE** e salve (*Save* ou Enter).
5. No jogo, abra o Perfil de novo (ou recarregue a página): aparece o **Painel de teste**.
Para tirar: troque de volta para **FALSE**. Contas de teste não aparecem no ranking.

## Perguntas
- **Preciso pagar?** Não no começo. O plano Free aguenta bem (até 50 mil jogadores ativos por mês). O projeto Free "dorme" se ficar 7 dias sem ninguém usar; é só entrar no painel e clicar em *Restore*.
- **E se alguém pegar a chave publishable?** Não tem problema: ela só deixa fazer o que as regras permitem (cada um vê só o seu e moedas só mudam pelas funções que conferem tudo).
- **Backup:** o Free não tem backup automático que você possa baixar. Quando tiver jogadores de verdade, vale o plano Pro (backup diário).

## Ranqueada: função "relatar-partida" (só quando o servidor de partidas estiver no ar)
O resultado da ranqueada é gravado por uma função do Supabase (`supabase/functions/relatar-partida`), chamada **só** pelo
servidor de partidas. O jogo no celular nunca grava resultado.
1. No painel: **Edge Functions → Deploy a new function → Via Editor**, nome **relatar-partida**. Cole o `index.ts` da pasta e
   crie também o arquivo `../_shared/ranque.js` (ou, no PC com o Supabase CLI: `supabase functions deploy relatar-partida --no-verify-jwt`).
   Desligue a opção **Verify JWT** dessa função (quem chama é o servidor, com assinatura própria).
2. **Edge Functions → Secrets → Add new secret**: nome `MW_SERVIDOR_SEGREDO`, valor = uma senha comprida que você inventa
   (ex.: gere no Bitwarden, 40 letras). **Não mande no chat.** Guarde no Bitwarden.
3. No PC do servidor, no arquivo `server/.env` (nunca no git): `RANQUE_URL=https://SEU-PROJETO.supabase.co/functions/v1/relatar-partida`
   e `RANQUE_SEGREDO=` a mesma senha do passo 2. Reinicie o servidor.
