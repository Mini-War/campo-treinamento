// Exporta a colisão de cada mapa do jogo (js/game.js) para shared/maps/<mapa>.json,
// para o servidor conferir tiros, visão e movimento sem precisar do navegador.
//
// Como funciona: abre o jogo num Chromium sem tela (Playwright), injeta UM getter
// só na cópia servida ao navegador (o arquivo js/game.js no disco NÃO é alterado),
// monta cada mapa com startMatch e grava as caixas de colisão.
//
// Uso (na raiz do repositório, com um servidor estático rodando):
//   python3 -m http.server 8095 &
//   node server/tools/exportar_mapas.js http://localhost:8095/ [mapa ...]
// Precisa do pacote playwright (instalado globalmente ou com npm i playwright).
'use strict';
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const URL = process.argv[2] || 'http://localhost:8095/';
const ONLY = process.argv.slice(3);
const OUT = path.join(__dirname, '..', '..', 'shared', 'maps');

// injetado antes do "}" final do bloco do game.js: dá acesso às variáveis internas do mapa
const HOOK = `;window.__exp={get boxes(){return boxes},get BOUNDS(){return BOUNDS},get SPAWNS(){return SPAWNS},get TSPAWNS(){return TSPAWNS},get TERR(){return TERR},get CEIL(){return CEIL},get WATER(){return WATER},get ICE(){return ICE},get GRAV(){return GRAV},get mapName(){return mapName},get G(){return G},get STEP(){return STEP},get HEIGHT(){return HEIGHT},MAPS,MODEMAPS,FREEMAPS,MODES,WEAP,MELEE,THROW,PEN,MATRES};\n`;

const r3 = v => Math.round(v * 1000) / 1000;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 } });
  await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.route('**/js/game.js*', async route => {
    const resp = await route.fetch();
    let src = await resp.text();
    const i = src.lastIndexOf('}');
    src = src.slice(0, i) + HOOK + src.slice(i);
    await route.fulfill({ response: resp, body: src, headers: { ...resp.headers(), 'content-type': 'application/javascript' } });
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL);
  await p.waitForFunction(() => window.__exp && window.__game, null, { timeout: 30000 });
  const info = await p.evaluate(() => ({ maps: window.__exp.MAPS.filter(m => m !== 'custom' && !m.includes('_')), modemaps: window.__exp.MODEMAPS, free: window.__exp.FREEMAPS, modes: window.__exp.MODES }));
  const maps = ONLY.length ? ONLY : info.maps.filter(m => !/\d$/.test(m)); // sem os sub-mapas do X1
  const index = [];
  for (const map of maps) {
    // escolhe um modo em que o mapa existe
    const mode = ['tdm', 'bomba', 'mmb', ...info.modes].find(md => (info.modemaps[md] || info.free).includes(map)) || 'tdm';
    const t0 = Date.now();
    const data = await p.evaluate(async ({ map, mode }) => {
      const E = window.__exp, g = window.__game;
      g.startMatch('local', { mode, map, bots: 0, size: 1 });
      // mapas com modelos .glb carregam aos poucos: espera o número de caixas parar de mudar
      let last = -1, same = 0;
      for (let i = 0; i < 60 && same < 4; i++) { await new Promise(r => setTimeout(r, 500)); const n = E.boxes.length; if (n === last) same++; else { same = 0; last = n; } }
      if (E.mapName !== map) return { err: 'mapa montado: ' + E.mapName };
      const r = v => Math.round(v * 1000) / 1000;
      const boxes = E.boxes.map(b => {
        const o = b.o ? [1, r(b.cx), r(b.cz), r(b.ux), r(b.uz), r(b.hl), r(b.ht), r(b.minY), r(b.maxY)] : [0, r(b.minX), r(b.minY), r(b.minZ), r(b.maxX), r(b.maxY), r(b.maxZ)];
        let fl = 0; if (b.nb) fl |= 1; if (b.nv) fl |= 2;
        return { g: o, m: b.mt || null, f: fl };
      });
      let terr = null;
      if (E.TERR) terr = { n: E.TERR.n, half: E.TERR.half, cell: E.TERR.cell, h: Array.from(E.TERR.h, v => r(v)) };
      let ceil = null;
      if (E.CEIL) { // teto em função: amostra numa grade de 0,5 m
        const cs = .5, bx = E.BOUNDS.x, bz = E.BOUNDS.z, nx = Math.ceil(2 * bx / cs) + 1, nz = Math.ceil(2 * bz / cs) + 1, h = [];
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = E.CEIL(-bx + i * cs, -bz + j * cs); h.push(c == null ? null : r(c)); }
        ceil = { x0: -bx, z0: -bz, cs, nx, nz, h };
      }
      const pt = s => ({ x: r(s.x), y: r(s.y || 0), z: r(s.z) });
      return { map: E.mapName, mode: E.G.mode, bounds: { x: E.BOUNDS.x, z: E.BOUNDS.z }, grav: E.GRAV, step: E.STEP, height: E.HEIGHT,
        spawns: E.SPAWNS.map(pt), tspawns: E.TSPAWNS.map(l => l.map(pt)), water: E.WATER, ice: E.ICE, terr, ceil, boxes };
    }, { map, mode });
    if (data.err) { console.log(map, 'ERRO', data.err); continue; }
    data.version = 1; data.source = 'js/game.js (exportar_mapas.js)';
    const file = path.join(OUT, map + '.json');
    fs.writeFileSync(file, JSON.stringify(data));
    const kb = (fs.statSync(file).size / 1024).toFixed(0);
    index.push({ map, boxes: data.boxes.length, obb: data.boxes.filter(b => b.g[0] === 1).length, terr: !!data.terr, ceil: !!data.ceil, kb: +kb });
    console.log(map, 'modo', data.mode, 'caixas', data.boxes.length, 'kb', kb, 'ms', Date.now() - t0);
  }
  // tabela de armas (só números), usada pelo servidor para conferir cadência, munição e dano
  const weap = await p.evaluate(() => {
    const E = window.__exp, out = {};
    for (const [k, w] of Object.entries(E.WEAP)) {
      const o = {};
      for (const [f, v] of Object.entries(w)) if (typeof v === 'number' || typeof v === 'boolean' || (Array.isArray(v) && v.every(x => typeof x === 'number'))) o[f] = v;
      if (typeof w.proj === 'string') o.proj = w.proj;
      if (typeof w.cat === 'string') o.cat = w.cat;
      o.pen = E.PEN[k] || 0; out[k] = o;
    }
    return { weapons: out, matres: E.MATRES };
  });
  fs.writeFileSync(path.join(OUT, '..', 'weapons.json'), JSON.stringify(weap, null, 0));
  if (!ONLY.length) fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
  console.log('armas', Object.keys(weap.weapons).length, 'ERR', errs.slice(0, 5));
  await b.close();
})();
