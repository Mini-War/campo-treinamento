# Como colocar o Mini War na Google Play (passo a passo)

Feito para fazer no **PC com Windows**, sem precisar programar.

**Como vai funcionar:** o app da Play Store é uma "casca" (chamada **TWA**) que abre o site do jogo
em tela cheia, sem a barra do navegador.

**Endereço do jogo (importante):** o ideal é o app já nascer usando o endereço definitivo do jogo,
por exemplo **https://jogar.miniwar.com.br** (o seu domínio). Hoje o jogo está em
https://campo-treinamento.pages.dev, que funciona, mas **trocar o endereço depois que o app está publicado dá trabalho**
(tem que gerar a casca de novo, mudar o `assetlinks.json` e mandar versão nova para a Google).
Por isso: **faça primeiro o Passo 0.5 (ligar o domínio)** e use o endereço novo em todos os passos.
Neste guia, onde estiver `https://jogar.miniwar.com.br`, use o endereço que você escolheu
(se ainda não ligou o domínio, use `https://campo-treinamento.pages.dev`).
Por isso, **toda vez que o jogo é atualizado no site, o app já recebe a novidade sozinho**.
Não precisa mandar versão nova para a Google a cada mudança no jogo.

O que já está pronto no site (o Claude fez):
- Manifesto do app, ícones e o "service worker" (faz o jogo abrir mais rápido e sempre com a versão nova).
- Arquivo `/.well-known/assetlinks.json` (falta só colar um código que a Google vai te dar, passo 7).
- Página de privacidade: `/privacidade.html` no endereço do jogo (ex.: https://jogar.miniwar.com.br/privacidade.html)
- Textos da loja e respostas dos formulários: `relatorios/play_store/loja.md`
- Imagens da loja: `relatorios/play_store/imagens/` e o ícone `store/icone_play_512.png`

> As regras e telas da Google mudam de vez em quando. Se algo estiver com outro nome, procure algo parecido
> ou mande um print para o Claude.

---

## Passo 0 — Antes de começar

1. Abra `privacidade.html` e troque `[NOME DO RESPONSÁVEL]` e `[SEU E-MAIL DE CONTATO]`
   pelo nome e e-mail que você quer mostrar ao público (pode ser um e-mail só para o jogo).
   Se preferir, mande para o Claude o que quer colocar e ele troca e publica.
2. Crie uma pasta no PC, por exemplo `Documentos\MiniWar-App`. Tudo do app vai ficar lá.
   **Faça uma cópia dessa pasta no Google Drive ou pendrive.** Ela vai ter a "chave" do app.

## Passo 0.5 — Ligar o seu domínio (miniwar.com.br) ao jogo

Sugestão de organização (pode mudar):
- **miniwar.com.br** → site de apresentação / download.
- **jogar.miniwar.com.br** → o jogo (é este endereço que o app da Play Store vai abrir).

O domínio está registrado no **Registro.br** e o jogo fica no **Cloudflare Pages**. Para ligar:

1. Entre em **https://dash.cloudflare.com** → **Workers e Pages** → projeto **campo-treinamento**
   → aba **Domínios personalizados** (*Custom domains*) → **Configurar domínio personalizado**.
2. Digite `jogar.miniwar.com.br` e continue.
3. O Cloudflare vai mostrar o registro de DNS que precisa criar. Normalmente é um **CNAME**:
   - Nome: `jogar`
   - Valor/Destino: `campo-treinamento.pages.dev`
4. Agora crie esse registro no lugar onde fica o DNS do domínio. Há dois jeitos:
   - **Jeito A (mais simples de entender):** no **https://registro.br** → entrar → clique no domínio
     `miniwar.com.br` → **DNS** → **Editar zona** (ou "Configurar zona DNS") → **Nova entrada**:
     tipo **CNAME**, nome `jogar`, dados `campo-treinamento.pages.dev` → **Salvar**.
     (Se o Registro.br não mostrar a opção de editar a zona, ative o **"modo avançado"** do DNS do Registro.br primeiro.)
   - **Jeito B (recomendado a longo prazo):** passar o DNS para o Cloudflare. No Cloudflare, **Adicionar um domínio**
     → `miniwar.com.br` → plano **Free**. Ele mostra **2 servidores DNS** (tipo `xxx.ns.cloudflare.com`).
     No Registro.br → domínio → **DNS** → **Alterar servidores DNS** → cole os dois → Salvar.
     Depois disso o Cloudflare cria o registro do `jogar` sozinho quando você liga o domínio no passo 1.
     **Para o site principal (miniwar.com.br sem o "jogar.") ficar no Cloudflare Pages, o jeito B é obrigatório.**
5. Espere (de minutos até algumas horas). Quando o Cloudflare mostrar **Ativo** e o cadeado (SSL),
   abra https://jogar.miniwar.com.br no celular e veja se o jogo abre.
6. Confira também se abre: https://jogar.miniwar.com.br/.well-known/assetlinks.json
   (deve mostrar um textinho que começa com `[`). Esse arquivo precisa ficar na raiz do endereço do jogo — já está.

> O jogo continua funcionando também no endereço antigo (campo-treinamento.pages.dev).
> Mas o app da Play Store deve usar **só um** endereço: o definitivo.
> Se quiser, o Claude pode depois fazer o endereço antigo redirecionar para o novo.

## Passo 1 — Criar a conta de desenvolvedor Google Play

1. Entre em **https://play.google.com/console** com a sua conta Google.
2. Escolha **conta pessoal** (ou "organização", se tiver empresa/CNPJ).
3. Pague a **taxa única** (hoje é **US$ 25**, uma vez só, no cartão).
4. Faça a **verificação de identidade**: a Google pede documento (RG/CNH), endereço e telefone.
   Pode levar alguns dias para aprovar.
5. Pode pedir também para confirmar que você tem um celular Android (pelo app Play Console).

## Passo 2 — Gerar o app (arquivo .aab) com o PWABuilder

1. Abra **https://www.pwabuilder.com** no Chrome.
2. Cole o endereço do jogo, **`https://jogar.miniwar.com.br`** (ou o que você escolheu), e clique em **Start**.
3. Ele vai dar uma nota para o site. Pode ignorar avisos amarelos. Clique em **Package For Stores**
   (ou "Generate Package").
4. Escolha **Android** → **Generate Package** (ou **Options** para abrir as opções).
5. Preencha as opções assim:
   - **Package ID:** `com.miniwar.jogo`
     (é o "nome interno" do app. **Depois de publicar, nunca mais muda.** Se quiser outro, tudo bem,
     mas avise o Claude para trocar também no `assetlinks.json`.)
   - **App name:** `Mini War`
   - **Launcher name:** `Mini War`
   - **App version:** `1.0.0` e **Version code:** `1`
   - **Display mode:** `Fullscreen`
   - **Orientation:** `Landscape` (o jogo é deitado)
   - **Status bar / Navigation bar color:** `#071014`
   - **Splash / Background color:** `#071014`
   - **Signing key:** **"Create new"** (deixe o PWABuilder criar uma chave nova).
     Ele pede nome, organização, país (BR) e **senhas**: anote as senhas num lugar seguro.
6. Clique em **Download**. Vem um arquivo **.zip**. Extraia dentro da pasta `MiniWar-App`.
7. Dentro dele tem:
   - `app-release-bundle.aab` → é **este** que vai para a Google Play.
   - `app-release-signed.apk` → serve para instalar direto no seu celular e testar.
   - `signing.keystore` e `signing-key-info.txt` → **a chave do app e as senhas.**
   - `assetlinks.json` → um modelo (o Claude já fez um no site, não precisa usar este).

> **MUITO IMPORTANTE:** guarde `signing.keystore` e `signing-key-info.txt` em 2 lugares seguros
> (PC + Drive/pendrive). **Nunca mande esses arquivos para ninguém, nem para o Claude, e não coloque no GitHub.**
> Sem eles você não consegue atualizar a "casca" do app no futuro.

**Alternativa (para quem sabe usar terminal):** o programa **Bubblewrap**
(`npm i -g @bubblewrap/cli`, depois `bubblewrap init --manifest https://jogar.miniwar.com.br/manifest.webmanifest`
e `bubblewrap build`) faz a mesma coisa. O PWABuilder é mais fácil.

## Passo 3 — Criar o app no Play Console

1. No Play Console: **Criar app**.
2. Nome: **Mini War** · Idioma padrão: **Português (Brasil)** · **Jogo** · **Gratuito**.
3. Marque as declarações (políticas e leis dos EUA sobre exportação) e clique em **Criar app**.

## Passo 4 — Preencher a ficha da loja e os formulários

Use o arquivo **`relatorios/play_store/loja.md`**: tem tudo pronto para copiar e colar.

1. **Crescimento → Presença na loja → Versão principal da página "Detalhes do app"**:
   nome, descrição curta, descrição completa, ícone (`store/icone_play_512.png`),
   recurso gráfico (`imagens/destaque_1024x500.jpg`) e capturas de tela
   (`imagens/celular_*.jpg`, `imagens/tablet7_*.jpg`, `imagens/tablet10_*.jpg`).
2. **Configurações da loja:** categoria **Ação**, e-mail de contato, site.
3. **Política e programas → Conteúdo do app** (ou "Painel" → "Configurar o app"):
   - **Política de privacidade:** `https://jogar.miniwar.com.br/privacidade.html`
   - **Acesso ao app:** tudo liberado, sem login.
   - **Anúncios:** não tem.
   - **Classificação de conteúdo:** responda o questionário (guia no `loja.md`, item 5).
   - **Público-alvo:** 13 anos ou mais (guia no `loja.md`, item 6).
   - **Segurança dos dados:** guia no `loja.md`, item 7.
   - Outras perguntas (governo, finanças, saúde, notícias): **não**.

## Passo 5 — Teste fechado (obrigatório para conta pessoal nova)

Hoje, **contas pessoais criadas recentemente** precisam fazer um **teste fechado com pelo menos
12 testadores por 14 dias seguidos** antes de poder publicar para todo mundo.
(Confira no Play Console: essa regra pode mudar. Contas de organização normalmente não precisam.)

1. **Testar e lançar → Teste → Teste fechado → Criar faixa** (ou usar a faixa "Alpha").
2. **Testadores:** crie uma lista de e-mails (contas Google) com **12 pessoas ou mais**:
   amigos, família, quem joga com você. Todos precisam ter Android.
3. **Criar versão → Enviar** o arquivo **`app-release-bundle.aab`**.
   - Na primeira vez, aceite o **"Assinatura de apps do Google Play"** (Play App Signing). É o recomendado.
   - Nome da versão: `1.0.0`. Notas: "Primeira versão do Mini War".
4. **Salvar → Revisar versão → Iniciar lançamento para teste fechado.**
5. Depois que a Google aprovar (pode levar de horas a alguns dias), copie o **link de participação**
   e mande para os testadores. Cada um precisa: abrir o link, aceitar ser testador e **instalar o app**.
6. Os testadores precisam **continuar com o app instalado (e abrir de vez em quando) durante 14 dias**.

## Passo 6 — Testar no seu celular

- Instale pelo link do teste fechado (ou passe o `app-release-signed.apk` para o celular e instale).
- No começo vai aparecer **uma barrinha com o endereço do site no topo**. Isso é normal até fazer o passo 7.

## Passo 7 — Pegar o código SHA-256 e mandar para o Claude (tira a barra do navegador)

Este código é a "impressão digital" da chave que a Google usa para assinar o app.
**Não é senha e não é segredo** — pode mandar para o Claude sem problema.

1. No Play Console, abra o app **Mini War**.
2. No menu da esquerda: **Testar e lançar → Configuração → Integridade do app**
   (em inglês: **Test and release → Setup → App integrity**; em versões antigas: **Versão → Configuração → Integridade do app**).
3. Clique na aba **Assinatura de apps** (**App signing**).
4. Na caixa **"Certificado da chave de assinatura do app"** (**App signing key certificate**),
   copie a linha **"Impressão digital do certificado SHA-256"**.
   Ela é parecida com isto: `AB:12:CD:34:...` (32 pares de letras/números separados por dois-pontos).
5. **Mande esse código para o Claude** e diga: "coloca no assetlinks.json".
   (Se quiser, mande também o SHA-256 da caixa **"Certificado da chave de upload"** — o Claude coloca os dois,
   assim funciona também com o APK que você instala direto.)
6. O Claude publica no site. Em alguns minutos, feche o app no celular e abra de novo:
   **a barra do navegador some** e o jogo fica em tela cheia de verdade.
   (Se não sumir na hora, limpe os dados do app "Mini War" nas configurações do Android ou reinstale.)

O arquivo fica em `https://jogar.miniwar.com.br/.well-known/assetlinks.json` (na raiz do endereço do jogo) e o nome do pacote
nele é `com.miniwar.jogo`. Se você escolheu outro Package ID no passo 2, avise o Claude.

## Passo 8 — Publicar para todo mundo (produção)

1. Depois dos 14 dias de teste, o Play Console libera o botão **"Solicitar acesso à produção"**
   (em **Painel**). Ele faz umas perguntas sobre o teste (quantas pessoas testaram, o que você mudou etc.).
   Responda com sinceridade.
2. Quando liberar: **Testar e lançar → Produção → Criar versão** → use o mesmo `.aab`
   (ou "Promover versão" do teste fechado) → escolha os países → **Iniciar lançamento**.
3. A análise da Google leva normalmente de algumas horas a alguns dias.
   Depois disso, o Mini War aparece na Play Store.

---

## E quando eu atualizar o jogo?

- **Mudanças no jogo (mapas, armas, personagens, correções):** **não precisa fazer nada na Google Play.**
  O app abre o site, e o site já tem a versão nova. O service worker garante que o código novo
  chega na próxima vez que o jogo for aberto.
- **Só precisa mandar um `.aab` novo** se mudar a "casca" do app: nome, ícone da tela inicial,
  Package ID, cor da barra, orientação, ou se a Google pedir (por exemplo, exigência de versão nova do Android).
  Nesse caso:
  1. No PWABuilder, gere de novo com **as mesmas opções**, mas em **Signing key** escolha
     **"Use mine" / "Usar a minha"** e envie o seu `signing.keystore` com as senhas do `signing-key-info.txt`.
  2. Aumente o **Version code** (2, 3, 4...) e a versão (`1.0.1`...).
  3. No Play Console, crie uma nova versão em Produção e envie o novo `.aab`.

## Jogar no PC (instalar como programa)

Não precisa de Play Store nem de arquivo para baixar:

1. No PC, abra o jogo no **Google Chrome** ou no **Microsoft Edge** (https://jogar.miniwar.com.br).
2. Na barra de endereço, do lado direito, aparece um ícone de **"Instalar app"** (um monitor com uma setinha),
   ou vá no menu **⋮ → Transmitir, salvar e compartilhar → Instalar página como app** (Chrome)
   / **⋯ → Aplicativos → Instalar este site como aplicativo** (Edge).
3. Pronto: o **Mini War** ganha ícone na área de trabalho e no Menu Iniciar e abre em janela própria,
   sem a barra do navegador. Ele também se atualiza sozinho, igual ao site.

No site de download (miniwar.com.br) dá para colocar um botão "Instalar no PC" que faz isso com um clique.

**Mais tarde (opcional): Microsoft Store.** O mesmo **PWABuilder** gera o pacote para a loja da Microsoft
(opção **Windows**). Precisa criar uma conta de desenvolvedor Microsoft (para pessoa física costuma ser grátis ou uma
taxa pequena; confira no site da Microsoft). Dá para fazer depois que o app da Google Play estiver no ar.

## Problemas comuns

- **A barra com o endereço não some:** o SHA-256 ainda não está no `assetlinks.json`, ou foi copiado da caixa errada,
  ou o Package ID é diferente de `com.miniwar.jogo`. Mande print da tela "Assinatura de apps" para o Claude.
- **O PWABuilder reclama do site:** mande print para o Claude.
- **Perdi o `signing.keystore`:** com o Play App Signing ativo, dá para pedir à Google para trocar a chave de upload
  (Integridade do app → Assinatura de apps → "Solicitar redefinição da chave de upload"). Mas é demorado: guarde bem o arquivo.
- **O jogo trava no celular:** nas Configurações do jogo, troque **Qualidade gráfica** para "Baixa" ou "Econômico".
