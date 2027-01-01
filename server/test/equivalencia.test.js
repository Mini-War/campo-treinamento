// Equivalência jogo x servidor: as MESMAS consultas aleatórias (chão, teto, parede, empurrar, raio, raio da bala, linha de visão,
// penetração) e os MESMOS tiros aleatórios (espalhamento, bagos, paredes, esferas, parte do corpo, dano com colete/capacete)
// rodam no jogo de verdade (Chromium sem tela, js/game.js) e no Node (shared/ + shared/maps/<mapa>.json). Tem que dar igual,
// número por número. Também confere que o shared/maps/<mapa>.json é o mapa que o jogo monta hoje (se falhar: rode
// server/tools/exportar_mapas.cjs) e que o shoot() do jogo dá o mesmo dano que o tiro puro do servidor.
//
// Precisa do Playwright com Chromium. Sem ele o teste é pulado.
//   npm test                          -> mapas rápidos (praia, prédio, kepler1) com 3.000 consultas e 400 tiros cada
//   EQ_TODOS=1 npm test               -> todos os mapas e sub-mapas do X1
//   EQ_MAPAS=nacar,vespera EQ_N=20000 EQ_TIROS=3000 npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { World } from '../../shared/sim/world.js';
import TIRO from '../../shared/sim/tiro.js';
import ARMAS from '../../shared/armas.js';

const require = createRequire(import.meta.url);
const NAV = require('../tools/equivalencia/navegador.cjs');
const Q = require('../tools/equivalencia/consultas.cjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const mapsDir = path.join(root, 'shared', 'maps');

const todos = JSON.parse(fs.readFileSync(path.join(mapsDir, 'index.json'), 'utf8')).map(e => e.map);
const MAPAS = process.env.EQ_MAPAS ? process.env.EQ_MAPAS.split(',') : process.env.EQ_TODOS ? todos : ['praia', 'predio', 'kepler1'];
const N = +(process.env.EQ_N || 3000), NT = +(process.env.EQ_TIROS || 400);

/** servidor de arquivos estático da raiz do repositório (o jogo) numa porta livre */
function servidor() {
  const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.cjs': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const s = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname); let f = path.join(root, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}

/** o mundo do servidor com as portas/barreiras no mesmo estado que o jogo tem agora */
function mundoNode(json, live) {
  const w = new World(json);
  for (const d of live.dyn) w.setDyn(d.id, d.on);
  return w;
}
function apiNode(w) {
  return { bounds: w.bounds, ys: Q.alturas(w.boxes), groundAt: w.groundAt, ceilAt: w.ceilAt, blockedAt: w.blockedAt, pushOut: w.pushOut, rayWorld: w.rayWorld, los: w.los,
    pen: (o, d, minT, pen) => { const h = TIRO.castPure(w, o, d, minT, pen, [], ARMAS.MATRES); return [h.t, h.mul, h.holes ? h.holes.length : 0]; } };
}
const semDin = l => l.map(({ on, ...b }) => b);
const ord = l => l.map(b => JSON.stringify(b)).sort();

test('equivalência jogo (navegador) x servidor (Node): colisão, raios e tiros', { timeout: 60 * 60 * 1000, skip: NAV.pw() ? false : 'sem playwright' }, async t => {
  const srv = await servidor();
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  let { b, p, errs } = await NAV.abrir(url); const errs0 = errs; let k = 0;
  const resumo = [];
  try {
    for (const map of MAPAS) {
      // o Chromium sem placa de vídeo gasta muita memória: reabre a cada 4 mapas
      if (++k % 5 === 0) { if (errs !== errs0) errs0.push(...errs); await b.close(); ({ b, p, errs } = await NAV.abrir(url)); }
      await t.test(map, async () => {
        const t0 = Date.now();
        await NAV.montar(p, map);
        const live = await NAV.lerMapa(p);
        const json = JSON.parse(fs.readFileSync(path.join(mapsDir, map + '.json'), 'utf8'));
        // 1) o arquivo do servidor é o mapa que o jogo monta (mesmas caixas, números completos; a ordem não importa porque a
        //    grade espacial ordena as caixas pela geometria)
        assert.equal(json.boxes.length, live.boxes.length, map + ': número de caixas mudou; rode server/tools/exportar_mapas.cjs');
        assert.deepEqual(ord(json.boxes), ord(live.boxes), map + ': caixas diferentes; rode server/tools/exportar_mapas.cjs');
        assert.deepEqual(semDin(json.dyn), semDin(live.dyn), map + ': portas/barreiras diferentes');
        assert.deepEqual(json.terr, live.terr); assert.deepEqual(json.ceil, live.ceil);
        const w = mundoNode(json, live), A = apiNode(w);
        // 2) consultas de colisão
        const seed = 1000 + map.length * 7;
        const rb = await NAV.consultar(p, seed, N), rn = Q.rodar(A, seed, N);
        assert.equal(rb.length, rn.length);
        const d1 = Q.diff(rb, rn); assert.equal(d1, null, map + ': consulta diferente ' + JSON.stringify(d1));
        // 3) tiros puros: navegador (colisão ao vivo) x Node (JSON)
        const tb = await NAV.tirosPuros(p, seed + 1, NT), tn = Q.rodarTiros(A, seed + 1, NT, Q.armasDeBala(ARMAS), TIRO, ARMAS, w);
        const d2 = Q.diff(tb, tn); assert.equal(d2, null, map + ': tiro diferente ' + JSON.stringify(d2));
        resumo.push(`${map}: ${rb.length} resultados de ${N} consultas + ${NT} tiros (${tb.length} números) iguais em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      });
    }
    // 4) o shoot() de verdade do jogo (com efeitos) dá o mesmo dano que o tiro puro do servidor
    await t.test('shoot() do jogo = tiro puro', async () => {
      await NAV.montar(p, 'predio', 'tdm', 1);
      const r = await NAV.tirosReais(p, 77, NT, 'tiro');
      assert.ok(!r.err, r.err);
      const d = Q.diff(r.real, r.puro); assert.equal(d, null, 'shoot() diferente do tiro puro ' + JSON.stringify(d));
      const acertos = r.real.filter((x, i) => i % 2 === 0 && x > 0).length;
      assert.ok(acertos > NT * .1, 'poucos acertos: ' + acertos);
      resumo.push(`shoot() x tiro puro: ${NT} tiros, ${acertos} acertaram, dano igual em todos`);
    });
    if (errs !== errs0) errs0.push(...errs);
    assert.deepEqual(errs0.filter(e => !/ERR_FAILED|favicon/.test(e)), [], 'erros no console do jogo');
  } finally {
    await b.close(); srv.close();
    for (const l of resumo) t.diagnostic(l);
  }
});
