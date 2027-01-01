# Site do Mini War (página de download)

Site estático, sem frameworks: `index.html`, `css/site.css`, `js/site.js` e as imagens em `img/`.
Todos os links internos são relativos, então funciona em qualquer endereço.

- Hoje: https://campo-treinamento.pages.dev/site/ (o jogo fica em `../`).
- Futuro: site na raiz de **https://miniwar.com.br/** e jogo em **https://jogar.miniwar.com.br/** (ainda não confirmado).

## Trocar o endereço do botão "Jogar"

Em `js/site.js`, no topo:

```js
const GAME_URL='../';                          // hoje
// const GAME_URL='https://jogar.miniwar.com.br/';  // quando o jogo estiver no subdomínio
```

Todos os botões com `data-game` (Jogar, Instalar) e o link da política de privacidade (`data-privacy`, que vira `GAME_URL + 'privacidade.html'`) usam esse valor.
Se quiser que o link funcione também sem JavaScript, troque o `href="../"` no `index.html` pelo mesmo endereço.

## Publicar o site na raiz de miniwar.com.br

O domínio é registrado no Registro.br. Há duas formas no Cloudflare Pages:

### Opção A (recomendada): um segundo projeto no Cloudflare Pages só para o site
1. Cloudflare → Workers & Pages → Create → Pages → conectar ao mesmo repositório do GitHub.
2. Build command: (vazio). **Build output directory: `site`**.
3. Depois do primeiro deploy: aba **Custom domains** → adicionar `miniwar.com.br` (e `www.miniwar.com.br`, se quiser).
4. O projeto atual do jogo (`campo-treinamento`) recebe o domínio personalizado `jogar.miniwar.com.br`.
5. Troque `GAME_URL` em `js/site.js` para `https://jogar.miniwar.com.br/`.

### Opção B: o mesmo projeto, com o domínio personalizado
Adicione `miniwar.com.br` como Custom domain do projeto atual. O site fica em `https://miniwar.com.br/site/`
e o jogo em `https://miniwar.com.br/`. (Funciona sem mudar nada, mas o site não fica na raiz.)

### DNS no Registro.br
- **Jeito mais fácil:** no Registro.br, trocar os servidores DNS do domínio para os do Cloudflare
  (o Cloudflare mostra os dois nomes ao adicionar o site em "Add a domain"). Aí o Cloudflare cria os registros sozinho
  quando você adiciona o Custom domain no Pages. Necessário para usar o domínio raiz (`miniwar.com.br`) no Pages.
- **Mantendo o DNS no Registro.br:** só dá para subdomínios. Crie um registro **CNAME** `jogar` → `campo-treinamento.pages.dev`
  (e `www` → `<projeto-do-site>.pages.dev`). O domínio raiz sem `www` precisa do DNS no Cloudflare.

## Outras coisas
- Idioma: português por padrão; botão EN troca para inglês (textos em `js/site.js`, objeto `EN`). `?lang=en` abre já em inglês.
- "Instalar no computador": usa o pedido de instalação do navegador quando ele existir (mesmo endereço do jogo);
  senão mostra o passo a passo do Chrome/Edge.
- Meta tags (`canonical`, `og:url`, `og:image`) já apontam para `https://miniwar.com.br/`.
- Imagens: `.webp` com `.jpg` de reserva onde importa. `img/og.jpg` tem 1200×630 (prévia em WhatsApp/redes).
- Para testar no computador: `python3 -m http.server 8000` na pasta do repositório e abrir `http://localhost:8000/site/`.
