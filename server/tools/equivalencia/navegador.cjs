// Abre o jogo num Chromium sem tela (Playwright), monta mapas e roda as consultas de consultas.js contra as funções
// do PRÓPRIO jogo (as variáveis internas do game.js são expostas por um gancho injetado só na cópia servida ao navegador;
// o arquivo no disco não muda). Usado pelo teste de equivalência e pela ferramenta de exportação.
'use strict';
const fs = require('fs');
const path = require('path');
let chromium;
function pw() {
  if (chromium) return chromium;
  for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { ({ chromium } = require(m)); return chromium; } catch { } }
  return null;
}
const HOOK = `;window.__exp={get boxes(){return boxes},get BOUNDS(){return BOUNDS},get SPAWNS(){return SPAWNS},get TSPAWNS(){return TSPAWNS},get TERR(){return TERR},get CEIL(){return CEIL},get CEILDEF(){return typeof CEILDEF==='undefined'?undefined:CEILDEF},get WATER(){return WATER},get ICE(){return ICE},get GRAV(){return GRAV},get mapName(){return mapName},get G(){return G},get STEP(){return STEP},get HEIGHT(){return HEIGHT},get me(){return me},get INTER(){return INTER},get BARS(){return BARS},get RUP(){return typeof RUP==='undefined'?null:RUP},get AREA(){return AREA},
  get fighters(){return fighters},get CQ(){return typeof CQ==='undefined'?null:CQ},
  MAPS,MODEMAPS,FREEMAPS,MODES,SUBMAPS,WEAP,MELEE,THROW,PEN,MATRES,groundAt,ceilAt,blockedAt,pushOut,rayWorld,los,castPen,hitDamage,STANCE_SPR,shoot};\n`;

/** abre o navegador numa URL do jogo; devolve {b, p, errs} */
async function abrir(url) {
  const C = pw(); if (!C) throw new Error('sem playwright');
  const b = await C.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 } });
  await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  await ctx.route('**/js/game.js*', async route => {
    const resp = await route.fetch(); let src = await resp.text(); const i = src.lastIndexOf('}');
    src = src.slice(0, i) + HOOK + src.slice(i);
    await route.fulfill({ response: resp, body: src, headers: { ...resp.headers(), 'content-type': 'application/javascript' } });
  });
  const p = await ctx.newPage(); const errs = [];
  // pedidos em andamento (modelos .glb do mapa): o mapa só está pronto quando acabam
  p.__inflight = 0; p.__last = Date.now();
  p.on('request', () => { p.__inflight++; p.__last = Date.now(); });
  const done = () => { p.__inflight = Math.max(0, p.__inflight - 1); p.__last = Date.now(); };
  p.on('requestfinished', done); p.on('requestfailed', done);
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(url);
  await p.waitForFunction(() => window.__exp && window.__game, null, { timeout: 60000 });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'consultas.cjs'), 'utf8') });
  return { b, p, errs };
}
/** modo em que o mapa existe */
async function modoDe(p, map) {
  return p.evaluate(map => { const E = window.__exp; if (E.SUBMAPS[map]) return ({ tct: 'ffa6', bat: 'batalha' })[E.SUBMAPS[map].k] || 'x1'; return ['tdm', 'bomba', 'mmb', ...E.MODES].find(md => (E.MODEMAPS[md] || E.FREEMAPS).includes(map)) || 'tdm'; }, map);
}
/** monta o mapa e espera as caixas pararem de mudar (modelos .glb chegam aos poucos; no X1 as barreiras fecham depois) */
async function montar(p, map, mode, bots) {
  mode = mode || await modoDe(p, map);
  // sub-mapa do X1: monta antes o mapa inteiro uma vez, para os modelos já estarem guardados. No Kepler as barreiras do X1 saem
  // diferentes quando os modelos ainda estão chegando (13 ou 14-15 barreiras); assim o teste e a exportação usam sempre o caso
  // "modelos já guardados" (ver relatorios/servidor_etapa1/relatorio.md, pendências)
  const base = await p.evaluate(m => window.__exp.SUBMAPS[m] ? window.__exp.SUBMAPS[m].base : null, map);
  p.__bases = p.__bases || new Set();
  if (base && !p.__bases.has(base)) { p.__bases.add(base); await montar(p, base); }
  if (!base) p.__bases.add(map);
  await p.evaluate(({ map, mode, bots }) => { window.__game.startMatch('local', { mode, map, bots: bots || 0, size: 1 }); }, { map, mode, bots });
  // espera: nenhum pedido de arquivo há 3 s e o número de caixas parado há 4 s
  let last = -1, same = 0;
  for (let i = 0; i < 400; i++) {
    await p.waitForTimeout(500);
    // tela "carregando / começar": aperta para o jogo rodar (no X1 as barreiras terminam de fechar 1 s depois dos modelos)
    if (await p.isVisible('#loadGo').catch(() => false)) await p.click('#loadGo').catch(() => { });
    const [n, sealed] = await p.evaluate(() => [window.__exp.boxes.length, !window.__exp.AREA || !!window.__exp.AREA.sealed]);
    if (n === last) same++; else { same = 0; last = n; }
    if (same >= 8 && sealed && p.__inflight === 0 && Date.now() - p.__last > 3000) break;
  }
  return p.evaluate(() => { const E = window.__exp; return { map: E.mapName, mode: E.G.mode, n: E.boxes.length }; });
}
/** roda as consultas no jogo; devolve a lista de números */
async function consultar(p, seed, n) {
  return p.evaluate(({ seed, n }) => {
    const E = window.__exp, T = THREE, me = E.me;
    const A = { bounds: E.BOUNDS, ys: MW_CONSULTAS.alturas(E.boxes), groundAt: E.groundAt, ceilAt: E.ceilAt, blockedAt: E.blockedAt, pushOut: E.pushOut, rayWorld: E.rayWorld, los: E.los,
      pen: (o, d, minT, pen) => { const h = E.castPen(new T.Vector3(o.x, o.y, o.z), new T.Vector3(d.x, d.y, d.z), minT, me, pen); return [h.t, h.mul, h.holes.length]; } };
    // só o mapa: os bonecos (bots) não entram no raio da penetração (o lado do servidor aqui não tem bonecos)
    const vivos = E.fighters.filter(f => f.alive && f !== me); for (const f of vivos) f.alive = false;
    try { return MW_CONSULTAS.rodar(A, seed, n); } finally { for (const f of vivos) f.alive = true; }
  }, { seed, n });
}
/** tiros puros (shared/sim/tiro.js) contra a colisão AO VIVO do jogo */
async function tirosPuros(p, seed, n) {
  return p.evaluate(({ seed, n }) => { const E = window.__exp, Q = MW_CONSULTAS; return Q.rodarTiros({ bounds: E.BOUNDS, ys: Q.alturas(E.boxes), groundAt: E.groundAt }, seed, n, Q.armasDeBala(MW_ARMAS), MW_TIRO, MW_ARMAS, E.CQ); }, { seed, n });
}
/**
 * O shoot() DE VERDADE do jogo (com efeitos, recuo, som) dispara de um bot no jogador; mede o dano. Precisa de um mapa com
 * bots (montar(..., bots>=1)). semente: 'tiro' usa window.__shotRnd (sorteio igual ao do servidor); 'math' troca o Math.random
 * (serve também para o jogo antigo). Devolve por tiro [dano, colete] e, com 'tiro', também o que o tiro puro calculou.
 */
async function tirosReais(p, seed, n, semente) {
  return p.evaluate(({ seed, n, semente }) => {
    const E = window.__exp, Q = MW_CONSULTAS, me = E.me, bot = E.fighters.find(f => f !== me && f.kind === 'bot');
    if (!bot) return { err: 'sem bot' };
    const armas = Object.keys(E.WEAP).filter(k => !E.WEAP[k].proj && !E.WEAP[k].hidden), real = [], puro = [];
    const P0 = Q.paramsTiros({ bounds: E.BOUNDS, ys: Q.alturas(E.boxes), groundAt: E.groundAt }, seed, n, armas);
    const R0 = Math.random, T = THREE, ch0 = bot.char;
    for (const P of P0) {
      // alvo = o jogador, parado na pose sorteada (esferas da tabela por postura: desliga o esqueleto só neste instante)
      me.alive = true; me.hp = 1e6; me.armor = P.v.armor; me.helmet = P.v.helmet; me.protect = 0; me.shield = false; me.shieldItem = false;
      me.pos.set(P.tgt.pos.x, P.tgt.pos.y, P.tgt.pos.z); me.yaw = P.tgt.yaw; me.stance = P.tgt.stance; me.slide = P.tgt.sliding ? { t: 1, a: P.tgt.slideBack ? 3 : 0 } : null;
      if (me.model && me.model.hb) me.model.hb.t = -1e9;
      bot.char = P.seed % 2 ? 'alien1' : 'sold1';   // metade dos tiros de cada lado (armas por lado: shared/armas.js SIDE)
      bot.alive = true; bot.team = 1 - me.team; bot.prim = P.k; bot.mag = 99; bot.burstN = 0; bot.fx = null; bot.bot.err = 0;
      bot.pos.set(P.o.x, P.o.y - [1.6, 1.15, .55][P.f.stance], P.o.z); Object.assign(bot, P.f); bot.slide = null;
      for (const f of E.fighters) if (f !== me && f !== bot) { f.alive = false; f.pos.set(0, -500, 0); }
      let s = P.seed; const mr = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      if (semente === 'tiro') window.__shotRnd = MW_TIRO.rndSeed(P.seed); else Math.random = mr;
      try { E.shoot(bot, new T.Vector3(P.o.x, P.o.y, P.o.z), new T.Vector3(P.dir.x, P.dir.y, P.dir.z), P.minT); } finally { Math.random = R0; window.__shotRnd = null; }
      real.push(+(1e6 - me.hp).toFixed(6), +me.armor.toFixed(6));
      if (semente === 'tiro') {
        const W = MW_ARMAS.weap(P.k, MW_ARMAS.sideOfChar(bot.char)), f = Object.assign({}, P.f), sp = MW_TIRO.shotSpread(f, W, { bomb: false, time: 0 });
        const r = MW_TIRO.traceShot(E.CQ, W, MW_ARMAS.penOf(P.k), P.o, P.dir, [{ pos: P.tgt.pos, yaw: P.tgt.yaw, stance: P.tgt.stance, sliding: P.tgt.sliding, slideBack: P.tgt.slideBack }], { spread: sp.spread, climb: sp.climb, rnd: MW_TIRO.rndSeed(P.seed), minT: P.minT });
        let dmg = 0; const v = { hp: 1e6, armor: P.v.armor, helmet: P.v.helmet }; for (const h of r.hits) dmg += MW_ARMAS.hitDamageW(v, h.dmg, h.head, W, MW_TIRO.hitInfo(h));
        puro.push(+dmg.toFixed(6), +v.armor.toFixed(6));
      }
    }
    me.hp = 100; me.armor = 0; me.slide = null; bot.char = ch0;
    return { real, puro };
  }, { seed, n, semente });
}
/** lê o mapa montado no navegador (caixas fixas + elementos que mudam) no formato de shared/maps (versão 2) */
async function lerMapa(p) {
  return p.evaluate(() => {
    const E = window.__exp, C = window.MW_COLISAO;
    // caixas que entram e saem durante a partida, com um nome estável
    const dyn = new Map();
    E.INTER.forEach((it, i) => { if (it.col) dyn.set(it.col, 'porta:' + i); });
    E.BARS.forEach((B, i) => dyn.set(B.b, 'prep:' + i));
    if (E.mapName === 'ruptura' && E.RUP) { if (E.RUP.fieldB) dyn.set(E.RUP.fieldB, 'rup:campo'); if (E.RUP.board) dyn.set(E.RUP.board, 'rup:tabua'); }
    const live = new Set(E.boxes);
    const boxes = E.boxes.filter(b => !dyn.has(b)).map(C.packBox);
    const dl = [...dyn].map(([b, id]) => ({ id, on: live.has(b), ...C.packBox(b) }));
    const pt = s => ({ x: s.x, y: s.y || 0, z: s.z });
    const T = E.TERR;
    return { map: E.G.map, base: E.mapName, mode: E.G.mode, bounds: { x: E.BOUNDS.x, z: E.BOUNDS.z }, grav: E.GRAV, step: E.STEP, height: E.HEIGHT,
      spawns: E.SPAWNS.map(pt), tspawns: E.TSPAWNS.map(l => l.map(pt)), water: E.WATER, ice: E.ICE,
      terr: T ? { n: T.n, half: T.half, cell: T.cell, h: Array.from(T.h) } : null, ceil: E.CEILDEF || null,
      area: E.AREA ? { r: E.AREA.r, x: E.AREA.x } : null, boxes, dyn: dl };
  });
}
module.exports = { pw, abrir, modoDe, montar, consultar, tirosPuros, tirosReais, lerMapa, HOOK };
