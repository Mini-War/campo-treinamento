# Mini War — Tudo o que você tem (inventário)

Atualizado em 01/01/2027. **Nenhuma senha aqui.** As senhas ficam só no Bitwarden.

## 1. Contas e serviços (guardar cada um no Bitwarden, pasta "Mini War")

| Serviço | Para que serve | Situação | O que guardar no Bitwarden |
|---|---|---|---|
| **Google (sua conta)** | Drive com as artes, Gmail, futura conta do Google Play | Em uso | Senha + códigos de recuperação |
| **GitHub** (organização Mini-War) | Onde fica o código do jogo (repositório `campo-treinamento`) | Em uso | Senha + códigos de recuperação da verificação em 2 etapas |
| **Cloudflare** | Hospeda o jogo (Cloudflare Pages), a lista de salas online (banco D1) e, no futuro, o túnel do servidor | Em uso | Senha + códigos de recuperação |
| **Registro.br** | Dono do domínio **miniwar.com.br** | Registrado agora | Senha + data de renovação do domínio |
| **Tripo** (tripo3d.ai) | Gera os modelos 3D a partir das imagens | Sem crédito na parte de API | Senha. A chave da API já está guardada no ambiente, não no jogo |
| **ChatGPT** | Gera as imagens e texturas (as artes ficam no Drive) | Em uso | Senha |
| **Google Play Console** | Publicar o app Android | **A criar** (taxa única de uns 25 dólares) | Senha + a **chave de assinatura do app** (arquivo + senha, guardar em 2 lugares) |
| **Supabase** (projeto "miniwar", São Paulo) | Login, nível, moedas, skins, ranking, conferência no servidor | **Código pronto e testado; falta o dono criar o projeto** (ver `supabase/LEIA-ME.md` e `relatorios/login_supabase/relatorio.md`) | Senha da conta + senha do banco que ele pedir |
| **Servidor de partidas** | Partidas no servidor (anti-hack) | Começa no seu PC (Docker + Cloudflare Tunnel) | Chave do túnel: só num arquivo `.env` no PC |
| **Bitwarden** | Guarda tudo isso | Criado (no celular) | Senha mestra anotada **no papel** |

## 2. Endereços

| O quê | Endereço |
|---|---|
| Jogo (principal) | https://campo-treinamento.pages.dev |
| Jogo (cópia no GitHub) | https://mini-war.github.io/campo-treinamento |
| Seu domínio | https://miniwar.com.br (plano: site na raiz, jogo em **jogar.miniwar.com.br**, servidor em **servidor.miniwar.com.br**) |
| Site de divulgação (em construção) | https://campo-treinamento.pages.dev/site/ e depois miniwar.com.br |
| Código | https://github.com/Mini-War/campo-treinamento |

## 3. Pastas no Google Drive

- **Mini War** (pasta principal) — tem o documento "Mini War - Pedidos de arte (ChatGPT e Tripo)"
  - Relatórios
  - Ruptura → Texturas, Referências 3D
  - Nácar → texturas, referências 3D
  - Véspera → pastas de arte e Referências 3D

## 4. O jogo hoje

- **Tecnologia:** jogo de navegador em 3D (Three.js). Roda no PC, no Android e no iPhone sem instalar nada.
- **Tamanho:** cerca de 100 MB de modelos 3D, 9 MB de imagens e 178 versões publicadas desde 11/12/2026.
- **Personagens jogáveis:** 10, todos com esqueleto e animações:
  - **Lado azul:** Soldado Nível 1 a 5 (o Nível 1 é grátis).
  - **Lado vermelho:** Alienígena Nível 1 a 5 (o Nível 1 é grátis).
- **12 modos:**
  - Mata-mata em equipe e Todos contra todos;
  - Plante a Bomba e Mata-mata estilo bomba;
  - Zumbis 3×3 e Infecção;
  - Capturar a bandeira, Domínio e Caça ao rei;
  - Sobrevivência;
  - X1 (1 contra 1) e Todos contra todos (até 6).
- **Mapas grandes:** Véspera, Nácar, Kepler, Ruptura, Base Lunar, Navio, Neve, Shopping, Represa, Fazenda, Metrô e Castelo.
  - Também tem Praia, Prédio, mapa personalizado (editor 3D) e os sub-mapas do X1.
- **Armas e itens:**
  - cerca de 30 armas (fuzis, submetralhadoras, pistolas, escopetas, snipers, especiais);
  - granadas (normal, fogo, flash, fumaça) e equipamentos (colete, capacete, kit, lançador);
  - 20 itens de classe no Plante a Bomba e itens com recarga no X1.
- **Online:**
  - salas com código, jogando direto entre os aparelhos (PeerJS);
  - lista de salas públicas, num banco pequeno no Cloudflare;
  - trocar anfitrião e reconectar.
- **Bots:** 5 níveis (Ultra fácil até Impossível), com estratégia de time no Plante a Bomba.
- **Menu:**
  - hangar 3D e perfil com nível e XP;
  - moedas e diamantes, loja e missões diárias;
  - Campo de Treinamento e editor 3D.
- **Extras recentes:**
  - Animação+ (pé no chão, reação ao tiro, capas balançando);
  - inspecionar arma (tecla Z) e posição da arma na tela ajustável, inclusive mão esquerda;
  - granada com força (segurar) e quique certo;
  - caixas de acerto que seguem o corpo.

## 5. Em andamento agora

1. Por que o jogo trava no PC, com lista de melhorias e opção de qualidade gráfica.
2. Preparar para a Play Store: ícone, política de privacidade, textos, prints e passo a passo.
3. Correções:
   - menu bugado depois da partida;
   - suas teclas como padrão;
   - tempo das habilidades na tela;
   - tiros tortos no Campo.
4. Tela de início do jogo e site de divulgação e download.
5. Servidor próprio: plano, esqueleto e pacote para rodar no seu PC.

## 6. Esperando você

- Colocar crédito na **API da Tripo**, para os modelos 3D dos mapas (cerca de 20 modelos).
- Links dos arquivos do ChatGPT que não achei: "30 peças para o Tripo", "Equipamentos e acessórios" e "Personagens e mãos".
- Artes dos personagens:
  - bomba, kit de desarme, alicate e coldre;
  - Soldado 2 sem a arma colada;
  - capa do Soldado 5;
  - tentáculo do Alien 5;
  - animações de deitar, rastejar, passo de lado e corrida para perna curta.
- Terminar o **Supabase** e me mandar só o endereço do projeto (o que termina em .supabase.co).
- Criar a conta do **Google Play Console**.

## 7. Custos

| Item | Valor |
|---|---|
| Domínio miniwar.com.br | anual, no Registro.br |
| Cloudflare (jogo, site, salas) | grátis hoje |
| Google Play | cerca de 25 dólares, uma vez |
| Servidor | grátis no seu PC (só a luz, uns R$ 30 a 60 por mês). Num servidor contratado em São Paulo, uns R$ 100 a 250 por mês |
| Banco de dados | grátis no começo |
| Tripo e ChatGPT | conforme você usa |
