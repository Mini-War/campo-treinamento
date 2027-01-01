# Rodar o servidor do Mini War no seu PC (Windows 11)

Tempo: uns 40 minutos na primeira vez. Depois ele liga sozinho.

No fim você vai ter:
- o servidor rodando no seu PC, dentro do **Docker**;
- um **túnel da Cloudflare** levando os jogadores até ele pelo endereço **https://servidor.miniwar.com.br**;
- nenhuma porta aberta no roteador e o IP da sua casa escondido.

> **Regra de ouro:** o "token do túnel" é como a chave da sua casa. Ele vai **só** num arquivo chamado `.env` no seu PC.
> Não mande em chat, WhatsApp, print, e-mail, nem para o GitHub. Nem para mim.

---

## Parte 1 — Instalar o Docker

1. **Veja se a virtualização está ligada.** Aperte `Ctrl + Shift + Esc` (Gerenciador de Tarefas) → **Desempenho** → **CPU**.
   Embaixo à direita deve estar **Virtualização: Habilitado**. Se estiver desabilitado, precisa ligar "SVM" na BIOS da placa-mãe
   (me pergunte que eu explico para a sua placa).
2. **Instale o WSL** (o "Linux dentro do Windows" que o Docker usa): clique com o botão direito no menu Iniciar → **Terminal (Admin)**
   e digite:
   ```
   wsl --install
   ```
   Quando terminar, **reinicie o PC**.
3. **Instale o Docker Desktop:** baixe em https://www.docker.com/products/docker-desktop/ (Windows, AMD64). Na instalação deixe
   marcado **Use WSL 2 instead of Hyper-V**. Reinicie se pedir.
4. Abra o **Docker Desktop**, aceite os termos (pode pular o login da conta Docker).
5. Nas configurações do Docker (engrenagem ⚙) → **General** → marque **Start Docker Desktop when you sign in to your computer**.
   Assim ele liga sozinho quando você entra no Windows.

## Parte 2 — Baixar o código do servidor

1. Instale o **Git**: https://git-scm.com/download/win (pode ir só clicando em "Next").
2. Abra o **Terminal** (normal, não precisa ser Admin) e digite (troque pelo endereço do repositório do jogo no GitHub, o mesmo
   que você usa hoje — botão verde **Code** → HTTPS):
   ```
   git clone https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git C:\miniwar
   ```
   Se o repositório for privado, ele vai abrir uma janela para você entrar na sua conta do GitHub.

## Parte 3 — Colocar o domínio na Cloudflare (só se ainda não estiver)

O túnel precisa que o **miniwar.com.br** use a Cloudflare para o DNS. Se você já vê o domínio na lista do painel da Cloudflare
com o status **Active**, pule para a Parte 4.

1. Entre em https://dash.cloudflare.com (a mesma conta onde está o site do jogo no Pages).
2. **Add a domain** (ou "Adicionar site") → digite `miniwar.com.br` → plano **Free**.
3. A Cloudflare mostra **2 servidores de nomes** (algo como `xxxx.ns.cloudflare.com`). Copie os dois.
4. Entre no **Registro.br** → seu domínio **miniwar.com.br** → **DNS** → **Alterar servidores DNS** → cole os dois → salve.
   > Se você usa e-mail com @miniwar.com.br, antes confira na Cloudflare (aba DNS) se os registros "MX" foram copiados.
5. Espere o e-mail da Cloudflare dizendo que o domínio está ativo (pode levar de minutos até algumas horas).

## Parte 4 — Criar o túnel e pegar o token

1. No painel da Cloudflare, abra **Zero Trust** (menu da esquerda). Se for a primeira vez, ele pede para escolher um nome de equipe
   e o plano **Free** (pode pedir cartão só para confirmar, mas é grátis até 50 usuários — e jogadores não contam como usuários).
2. Vá em **Networks** → **Tunnels** → **Create a tunnel** → escolha **Cloudflared** → nome: `miniwar-pc` → **Save tunnel**.
3. Na tela "Install and run a connector", escolha **Docker**. Vai aparecer um comando assim:
   `docker run cloudflare/cloudflared:latest tunnel --no-autoupdate run --token eyJhIjoi...`
   **Copie só o texto grande depois de `--token `** (começa com `eyJ`). **Não rode esse comando** — o nosso arquivo já faz isso.
4. Clique em **Next**. Na parte **Public Hostname** (em algumas versões chama **Published application routes**):
   - **Subdomain:** `servidor`
   - **Domain:** `miniwar.com.br`
   - **Service → Type:** `HTTP`
   - **URL:** `servidor:8080`
   - Salve (**Save tunnel** / **Complete setup**).

## Parte 5 — Guardar o token no seu PC (arquivo .env)

No Terminal:
```
cd C:\miniwar\server
copy .env.example .env
notepad .env
```
No Bloco de Notas, na linha `TUNNEL_TOKEN=`, cole o token **logo depois do sinal de igual**, sem espaço e sem aspas:
```
TUNNEL_TOKEN=eyJhIjoi...(o seu token inteiro)
```
Salve (`Ctrl + S`) e feche. O arquivo `.env` **não vai para o GitHub** (ele está na lista de ignorados).

## Parte 6 — Ligar o servidor

Ainda no Terminal, na pasta `C:\miniwar\server`:
```
docker compose up -d --build
```
Na primeira vez demora 1–3 minutos (baixa as peças). Quando terminar, confira:

1. **No próprio PC:** abra no navegador http://localhost:8080/health — deve aparecer algo como `{"ok":true,...}`.
2. **Pela internet:** abra https://servidor.miniwar.com.br/health (pode testar no celular com o Wi-Fi desligado) — deve aparecer
   o mesmo `{"ok":true,...}`.
3. No painel **Zero Trust → Networks → Tunnels**, o túnel `miniwar-pc` deve estar **HEALTHY** (verde).

Pronto. O Docker religa o servidor sozinho se ele cair ou se o PC reiniciar (desde que você entre no Windows).

## Parte 7 — Deixar o PC acordado

1. **Configurações** → **Sistema** → **Energia e bateria** (ou "Energia") → **Tela, suspensão e hibernação**:
   - "Quando conectado, colocar o dispositivo em **suspensão** após": **Nunca**.
   - A tela pode desligar (isso não atrapalha).
2. **Configurações** → **Windows Update** → **Opções avançadas** → **Horário ativo**: coloque o horário em que mais gente joga,
   para o Windows não reiniciar nessa hora.
3. Depois de uma reinicialização, **entre no Windows** (faça login) para o Docker Desktop abrir. Sem login ele não liga.

Gasto de energia: um PC assim ligado 24 h com o servidor leve fica em torno de R$ 30–80 por mês, dependendo do consumo e da tarifa.

## Comandos do dia a dia

Sempre na pasta `C:\miniwar\server` (`cd C:\miniwar\server`):

| quero… | comando |
|---|---|
| ver se está rodando | `docker compose ps` |
| ver o que o servidor está dizendo | `docker compose logs -f servidor` (sair: `Ctrl + C`) |
| ver suspeitas de trapaça | `docker compose logs servidor \| findstr anticheat` |
| **atualizar** para a versão nova | `cd C:\miniwar` → `git pull` → `cd server` → `docker compose up -d --build` |
| **parar** tudo | `docker compose down` |
| ligar de novo | `docker compose up -d` |
| reiniciar só o servidor | `docker compose restart servidor` |

Quando atualiza, quem estiver jogando recebe o aviso de reinício e cai da partida (leva uns segundos). Prefira atualizar em horário
vazio.

## Se der problema

- **`localhost:8080/health` não abre:** o Docker Desktop está aberto? Rode `docker compose ps` e `docker compose logs servidor`.
- **localhost funciona mas `servidor.miniwar.com.br` não:**
  - erro **1033** ou o túnel aparece **DOWN**: veja `docker compose logs tunel`. Geralmente é token colado errado no `.env`
    (com espaço, aspas ou faltando pedaço). Corrija e rode `docker compose up -d`.
  - erro **502**: a URL do hostname público no túnel deve ser exatamente `servidor:8080` com tipo `HTTP`.
  - o domínio ainda não está **Active** na Cloudflare (Parte 3).
- **"preencha TUNNEL_TOKEN no arquivo .env"**: o arquivo `.env` não existe ou ficou como `.env.txt`. No Bloco de Notas, use
  "Salvar como" → Tipo: **Todos os arquivos** → nome `.env`.
- **Acho que o token vazou:** no Zero Trust → Tunnels → seu túnel → apague o túnel e crie outro (Parte 4), cole o token novo no `.env`
  e rode `docker compose up -d`. O antigo para de funcionar.

## Segurança — o que este arranjo garante

- Nenhuma porta do roteador é aberta. O servidor só escuta em `127.0.0.1` (o próprio PC) e o túnel sai de dentro para fora.
- Quem acessa `servidor.miniwar.com.br` vê a Cloudflare, não o IP da sua casa.
- O servidor roda isolado no Docker, sem poder de administrador, com limite de 2 núcleos e 1 GB de memória — o resto do PC
  continua livre para você jogar e trabalhar.
- Senhas e chaves (token do túnel; no futuro a chave do banco) ficam só no `.env` deste PC.
