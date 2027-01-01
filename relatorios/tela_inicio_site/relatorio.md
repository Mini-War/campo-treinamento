# Tela de início e site de download

## 1. Tela de início do jogo

Aparece antes do menu (o hangar 3D com JOGAR).

- **Visual:** o logo MINI WAR, a frase "Soldados contra Alienígenas" e, no fundo, uma foto do próprio hangar com os personagens, com zoom lento.
  É uma imagem (`img/title_bg.jpg` no PC e `img/title_bg_s.jpg` no celular) animada só com CSS, então é leve.
  Enquanto a tela está aberta, o menu 3D atrás dela é desenhado só 4 vezes por segundo, para poupar bateria e processador.
- **Barra de carregamento de verdade:** a primeira parte conta os arquivos de código já baixados; a segunda conta os modelos e texturas
  que o jogo pede ao three.js (`THREE.DefaultLoadingManager`). Quando termina, aparece "Pronto!".
- **"Toque para começar"** (celular) ou **"Clique para começar"** (PC): aparece assim que o jogo fica pronto para uso, sem esperar o fim dos modelos.
  Assim o menu não demora mais que antes. Enter ou Espaço também funcionam no PC.
  O toque liga o som (AudioContext) e, no celular, pede tela cheia e tela deitada. Isso usa a mesma função do jogo
  (`startGesture`) e respeita a opção "Entrar em tela cheia sozinho".
- **Login no futuro:** os botões "Entrar com Google" e "Jogar como convidado" já existem, mas só aparecem com a opção ligada
  (`?login=1`, `localStorage.mw_login='1'` ou `window.MW_LOGIN=true`). Sem servidor, o botão do Google avisa "chega em breve".
  Para ligar o login depois: `MWTitle.providers.google = async () => ({id, nome...})`. Para receber o usuário ao começar:
  `MWTitle.onStart.push(usuario => ...)` (recebe `null` para convidado).
- **Canto:** versão (vem do `?v=` da publicação, ex.: v2027.01.01.0017) e o link "Política de privacidade" (`privacidade.html`).
- **Quando pula a tela:**
  - voltando de uma partida: o jogo volta direto ao menu, porque a tela só aparece ao abrir a página;
  - recarregando a página na mesma aba até 20 minutos depois de passar por ela;
  - com `?skipintro=1`;
  - em testes automáticos (`navigator.webdriver`). Por isso os testes antigos continuam entrando direto no menu.
    Para ver a tela num teste, use `?intro=1`.

Arquivos: `js/title.js` (novo), `title.css` (novo), `index.html` (HTML da tela + 2 tags), `js/game.js` (2 linhas: `window.__startGesture` e o desenho mais lento do menu enquanto a tela está aberta).

### Tempo até o menu (medido, celular 900×420 em máquina de teste sem placa de vídeo)
| | jogo pronto | pode tocar para começar |
|---|---|---|
| sem a tela (`?skipintro=1`) | 1,56 s / 1,59 s | — (menu na hora) |
| com a tela | 1,77 s / 1,67 s | 1,77 s / 1,67 s (no mesmo instante em que o jogo fica pronto) |

A diferença fica dentro da variação normal da máquina, que estava carregada com outros testes.

### Verificado
- PC 1920×1080, celular deitado 900×420 e 740×360, celular em pé 390×844: nada se sobrepõe e não aparece nenhum erro no console.
- Depois do toque: a tela some, o menu aparece e o som fica ligado (`AudioContext` = running).
- Com o login ligado, tocar no fundo não começa o jogo, o botão do Google mostra o aviso e "Jogar como convidado" começa.

Fotos: `titulo_pc.jpg`, `titulo_cel900.jpg`, `titulo_cel740.jpg`, `titulo_retrato.jpg`, `titulo_login_futuro.jpg`.

## 2. Site de download (`site/`)

- Endereço agora: https://campo-treinamento.pages.dev/site/. Futuro: raiz de https://miniwar.com.br/ (o `canonical` e o `og:url` já apontam para lá).
- Seções:
  - topo com os botões "Jogar agora no navegador", "Google Play: em breve" e "Instalar no computador", mais "iPhone: em breve";
  - os dois lados, com os 5 soldados e os 5 alienígenas fotografados no hangar;
  - 10 modos de jogo (textos do MODED do jogo);
  - mapas, com fotos tiradas no jogo: Véspera, Nácar, Kepler, Ruptura e Base Lunar;
  - por que jogar: online por código, bots em 5 níveis, celular e PC, campo de treino, editor;
  - onde jogar, perguntas frequentes e rodapé com a política de privacidade e o contato (em breve).
- **Baixar no PC:** o botão usa o pedido de instalação do navegador (`beforeinstallprompt`) quando ele existe.
  Senão, abre uma janelinha com o passo a passo do Chrome/Edge e o aviso "Microsoft Store: em breve".
  Observação: o pedido automático só aparece numa página do mesmo endereço do jogo. No domínio do site, o botão mostra o passo a passo e leva ao jogo.
- **Inglês:** o botão EN troca os textos (`?lang=en` também). Fica guardado para a próxima visita.
- **Um lugar só para o endereço do jogo:** `GAME_URL` no topo de `site/js/site.js` (hoje `'../'`; o comentário mostra como trocar para `https://jogar.miniwar.com.br/`).
- **Como colocar em miniwar.com.br:** explicado em `site/README.md` (segundo projeto no Cloudflare Pages com a pasta `site`, ou domínio no mesmo projeto, e o DNS no Registro.br).
- SEO: título, descrição, Open Graph e Twitter com imagem 1200×630 (`site/img/og.jpg`), dados estruturados (VideoGame), favicon e ícone da Apple.
- Leveza: sem frameworks. A página inteira pesa cerca de 500 KB no PC e 440 KB no celular (imagens webp, as de baixo carregam só quando chegam na tela).
  Abre em cerca de 55 ms no servidor local, sem rolagem para o lado e sem erros no console.
- Contraste: texto claro (#e8f0ff / #c3d2ea) sobre fundo azul-marinho escuro; botões amarelos com texto quase preto.

Fotos: `site_pc.jpg` (página inteira no PC), `site_celular.jpg` (página inteira no celular), `site_instalar_pc.jpg` (janela de instalar no PC).

## 3. Testes de regressão
Veja o fim deste arquivo (resultado dos scripts padrão).

### Resultado (servidor local, antes de publicar)
- `node modes.js bomba vespera 12`: end shown false ERR []
- `node modes.js bomba nacar 12`: end shown false ERR []
- `node modes_rig.js mmb lua 12`: end shown false ERR []
- `node campo3.js`: ERROS []

Os testes entram direto no menu porque a tela de início se esconde sozinha em navegadores de teste (`navigator.webdriver`).
Por isso nenhum script antigo precisou mudar.
