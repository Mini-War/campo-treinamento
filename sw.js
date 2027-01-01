/* Service worker do Mini War (app instalado / Google Play).
   Regras:
   - Código do jogo (páginas, .js, .css, .json, manifesto): SEMPRE da rede primeiro.
     Assim cada publicação chega na hora. O cache só é usado se estiver sem internet.
   - Arte pesada (modelos .glb/.gltf, imagens): sai do cache na hora (rápido) e é
     conferida com o servidor em segundo plano; se mudou, a versão nova entra no cache
     e aparece na próxima vez que abrir.
   - Outros sites (fontes, servidor do online), /api/ e pedidos que não são GET: não mexe.
   Para apagar todo o cache de arte de uma vez, aumente ASSET_V. */
const CODE_CACHE = 'mw-code-v1';
const ASSET_V = 1;
const ASSET_CACHE = 'mw-assets-v' + ASSET_V;
const KEEP = [CODE_CACHE, ASSET_CACHE];
const ASSET_RE = /\.(glb|gltf|bin|png|jpe?g|gif|webp|ktx2|mp3|ogg|wav|m4a)$/i;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('mw-') && !KEEP.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// código: a chave do cache ignora o ?v= (guarda só a última versão de cada arquivo)
const codeKey = url => url.origin + url.pathname;

async function networkFirst(req, url) {
  const cache = await caches.open(CODE_CACHE);
  try {
    // (pedido de navegação não aceita opções extras; o servidor já manda revalidar o HTML)
    const res = req.mode === 'navigate' ? await fetch(req) : await fetch(req, { cache: 'no-cache' });
    if (res.ok && res.type === 'basic') cache.put(codeKey(url), res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await cache.match(codeKey(url)) || (req.mode === 'navigate' && await cache.match(self.registration.scope));
    if (hit) return hit;
    throw err;
  }
}

async function assetCacheFirst(req, e) {
  const cache = await caches.open(ASSET_CACHE);
  const hit = await cache.match(req);
  const refresh = fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok && res.type === 'basic' && res.status === 200) return cache.put(req, res.clone()).then(() => res);
    return res;
  });
  if (hit) {
    e.waitUntil(refresh.catch(() => {}));
    return hit;
  }
  return refresh;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/sw.js')) return;
  if (ASSET_RE.test(url.pathname)) { e.respondWith(assetCacheFirst(req, e)); return; }
  e.respondWith(networkFirst(req, url));
});
