// Exporta a colisão de cada mapa do jogo para shared/maps/<mapa>.json, para o servidor conferir tiros, visão e movimento.
//
// A colisão é montada pelo PRÓPRIO jogo (js/game.js) num Chromium sem tela (Playwright) e as consultas (chão, parede, raio)
// são as mesmas dos dois lados (shared/sim/colisao.js). Os números saem sem arredondar, então o servidor dá exatamente o
// mesmo resultado que o jogo (o teste server/test/equivalencia.test.js confere isso). Rode de novo sempre que um mapa mudar.
//
// Uso (na raiz do repositório, com um servidor estático rodando):
//   python3 -m http.server 8095 &
//   node server/tools/exportar_mapas.cjs http://localhost:8095/ [mapa ...]
// Sem nomes: todos os mapas e os sub-mapas do X1. A tabela de armas NÃO sai daqui: ela mora em shared/armas.js.
'use strict';
const fs = require('fs');
const path = require('path');
const NAV = require('./equivalencia/navegador.cjs');

const URL = process.argv[2] || 'http://localhost:8095/';
const ONLY = process.argv.slice(3);
const OUT = path.join(__dirname, '..', '..', 'shared', 'maps');

function resumo(map, data) {
  const kb = Math.round(fs.statSync(path.join(OUT, map + '.json')).size / 1024);
  return { map, base: data.base, boxes: data.boxes.length, obb: data.boxes.filter(x => x.g[0] === 1).length, dyn: data.dyn.length, terr: !!data.terr, ceil: !!data.ceil, area: !!data.area, kb };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let { b, p, errs } = await NAV.abrir(URL); const errs0 = errs; let k = 0;
  const info = await p.evaluate(() => ({ maps: window.__exp.MAPS.filter(m => m !== 'custom' && m !== 'sorteio'), sub: Object.keys(window.__exp.SUBMAPS) }));
  const maps = ONLY.length ? ONLY : info.maps;
  const index = [];
  for (const map of maps) {
    // o Chromium sem placa de vídeo gasta muita memória: reabre a cada 5 mapas
    if (++k % 6 === 0) { if (errs !== errs0) errs0.push(...errs); await b.close(); ({ b, p, errs } = await NAV.abrir(URL)); }
    const t0 = Date.now();
    const m = await NAV.montar(p, map);
    if (m.map !== (info.sub.includes(map) ? (await p.evaluate(m => window.__exp.SUBMAPS[m].base, map)) : map)) { console.log(map, 'ERRO mapa montado:', m.map); continue; }
    const data = await NAV.lerMapa(p);
    data.version = 2; data.source = 'js/game.js (server/tools/exportar_mapas.cjs)';
    const file = path.join(OUT, map + '.json');
    fs.writeFileSync(file, JSON.stringify(data));
    const kb = Math.round(fs.statSync(file).size / 1024);
    index.push(resumo(map, data));
    console.log(map, 'modo', data.mode, 'caixas', data.boxes.length, 'dinâmicas', data.dyn.length, 'kb', kb, 's', ((Date.now() - t0) / 1000).toFixed(0));
  }
  // índice de todos os mapas exportados (os de agora e os que já estavam na pasta), na ordem do jogo
  const all = info.maps.filter(m => fs.existsSync(path.join(OUT, m + '.json'))).map(m => index.find(e => e.map === m) || resumo(m, JSON.parse(fs.readFileSync(path.join(OUT, m + '.json'), 'utf8'))));
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(all, null, 1));
  console.log('ERR', errs0.concat(errs === errs0 ? [] : errs).filter(e => !/ERR_FAILED/.test(e)).slice(0, 5));
  await b.close();
})();
