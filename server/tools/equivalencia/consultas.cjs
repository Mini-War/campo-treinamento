// Consultas aleatórias (com semente) de colisão e tiro, para provar que o jogo (navegador) e o servidor (Node)
// dão exatamente o mesmo resultado. Roda igual nos dois lados: recebe um objeto A com as funções do mundo.
//   A.bounds {x,z}; A.ys lista de alturas "interessantes" (topos de caixas); A.groundAt, ceilAt, blockedAt, pushOut,
//   rayWorld, los; opcional A.pen(o,d,minT,pen) -> [t, mul, nFuros]; opcional A.shot(i, rng) -> lista de números
(function (root, factory) { const M = factory(); if (typeof module === 'object' && module.exports) module.exports = M; else root.MW_CONSULTAS = M; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const RS = [.1, .22, .28, .3, .42, .65];
  function rodar(A, seed, n) {
    const rng = mulberry32(seed), out = [], bx = A.bounds.x, bz = A.bounds.z, ys = A.ys;
    const R = (a, b) => a + rng() * (b - a), pick = l => l[Math.floor(rng() * l.length)];
    const pt = () => { const x = R(-bx, bx), z = R(-bz, bz), y = rng() < .7 ? pick(ys) + R(-.3, 1.2) : R(-1, 20); return { x, y, z }; };
    // sem seno/cosseno: Math.sin/cos/atan2/exp do Chromium e do Node podem diferir no último dígito; raiz quadrada é exata nos dois
    const dir = () => { for (;;) { const x = R(-1, 1), y = R(-.9, .9), z = R(-1, 1), l = Math.sqrt(x * x + y * y + z * z); if (l > .2 && l <= 1) return { x: x / l, y: y / l, z: z / l }; } };
    for (let i = 0; i < n; i++) {
      const k = i % 8, p = pt(), r = pick(RS);
      if (k === 0) out.push(A.groundAt(p.x, p.z, p.y, r));
      else if (k === 1) out.push(A.ceilAt(p.x, p.z, p.y, r));
      else if (k === 2) out.push(A.blockedAt(p.x, p.z, p.y, r, pick([undefined, 1.2, 1.6, 1.75])) ? 1 : 0);
      else if (k === 3) { const q = { x: p.x, z: p.z }; A.pushOut(q, pick([.3, .42, .5]), p.y, pick([undefined, .6, 1.2, 1.75])); out.push(q.x, q.z); }
      else if (k === 4 || k === 5) { const d = dir(); out.push(A.rayWorld(p, d, pick([1.5, 10, 25, 90, 170]), k === 5 ? 1 : 0)); }
      else if (k === 6) { const q = pt(); out.push(A.los(p, q) ? 1 : 0); }
      else if (A.pen) { const d = dir(); const r2 = A.pen(p, d, pick([0, .2, .5]), pick([0.12, .25, .55, .7, 1.1, 2.2])); out.push(...r2); }
      else { rng(); rng(); rng(); rng(); out.push(0); }
    }
    return out;
  }
  /**
   * Tiros aleatórios: atirador num ponto do mapa, alvo de 2 a 45 m (em pé, agachado, deitado, deslizando), arma sorteada
   * (todas as de bala), movimento/mira/pulo sorteados, colete e capacete sorteados. A.tiro(P) devolve uma lista de números.
   */
  function paramsTiros(A, seed, n, armas) {
    const rng = mulberry32(seed), bx = A.bounds.x, bz = A.bounds.z, ys = A.ys, out = [];
    const R = (a, b) => a + rng() * (b - a), pick = l => l[Math.floor(rng() * l.length)];
    for (let i = 0; i < n; i++) {
      const x = R(-bx, bx), z = R(-bz, bz), y0 = pick(ys) + R(0, .8), g = A.groundAt(x, z, y0, .3), st = pick([0, 0, 0, 1, 2]);
      const o = { x, y: (g > -50 ? g : 0) + [1.6, 1.15, .55][st], z };
      let ux, uz, ul; do { ux = R(-1, 1); uz = R(-1, 1); ul = Math.sqrt(ux * ux + uz * uz); } while (ul < .2 || ul > 1);
      const L = R(2, 45), tx = x + ux / ul * L, tz = z + uz / ul * L, tg = A.groundAt(tx, tz, o.y + R(-1, 3), .3);
      const tst = pick([0, 0, 1, 2, 0]), sl = rng() < .15, tp = { x: tx, y: tg > -50 ? tg : o.y - 1.6, z: tz };
      const aimY = tp.y + (tst === 2 ? .3 : tst === 1 ? .8 : R(.3, 1.6)), dx = tx - o.x, dy = aimY - o.y, dz = tz - o.z, dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const j = R(0, .04);
      const dir = { x: dx / dl + R(-j, j), y: dy / dl + R(-j, j), z: dz / dl + R(-j, j) }, k2 = Math.sqrt(dir.x * dir.x + dir.y * dir.y + dir.z * dir.z); dir.x /= k2; dir.y /= k2; dir.z /= k2;
      out.push({ k: pick(armas), o, dir, minT: pick([0, .3]), seed: Math.floor(rng() * 1e9), bomb: rng() < .3, time: R(0, 100),
        f: { moveAmt: rng() < .5 ? 0 : R(0, 1), ground: rng() < .85, flying: false, stance: st, zoom: rng() < .4, spray: rng() < .5 ? 0 : R(0, 8), lastShot: R(-9, 100), dashT: 0 },
        tgt: { pos: tp, yaw: R(-Math.PI, Math.PI), stance: tst, sliding: sl && tst !== 2, slideBack: sl && rng() < .5 },
        v: { hp: 100, armor: rng() < .5 ? 100 : 0, helmet: rng() < .5 } });
    }
    return out;
  }
  /** o tiro puro (shared/sim/tiro.js) contra o mundo Q; devolve números para comparar */
  function tiroPuro(TIRO, ARMAS, Q, P) {
    // lado do atirador pela semente (metade soldado, metade alienígena): as armas mudam por lado (shared/armas.js SIDE)
    const W = ARMAS.weap ? ARMAS.weap(P.k, P.seed % 2 ? 'r' : 'b') : ARMAS.WEAP[P.k], f = Object.assign({}, P.f), sp = TIRO.shotSpread(f, W, { bomb: P.bomb, time: P.time });
    const r = TIRO.traceShot(Q, W, ARMAS.penOf(P.k), P.o, P.dir, [P.tgt], { spread: sp.spread, climb: sp.climb, rnd: TIRO.rndSeed(P.seed), minT: P.minT });
    const out = [sp.spread, r.pellets.length];
    for (const q of r.pellets) out.push(q.t, q.ti, q.holes ? q.holes.length : -1, q.mul);
    for (const h of r.hits) { const v = Object.assign({}, P.v); out.push(ARMAS.hitDamageW(v, h.dmg, h.head, W, TIRO.hitInfo(h)), v.armor, h.head ? 1 : 0, ['leg', 'arm', 'body', 'head'].indexOf(h.pt)); }
    return out;
  }
  function rodarTiros(A, seed, n, armas, TIRO, ARMAS, Q) { const out = []; for (const P of paramsTiros(A, seed, n, armas)) out.push(...tiroPuro(TIRO, ARMAS, Q, P)); return out; }
  /** armas de bala (sem projétil) da tabela */
  const armasDeBala = ARMAS => Object.keys(ARMAS.WEAP).filter(k => !ARMAS.WEAP[k].proj);
  /** alturas de topo das caixas (para sortear pontos em cima de chão e andares) */
  function alturas(boxes) { const s = new Set(); for (const b of boxes) if (b.maxY > -2 && b.maxY < 60) s.add(Math.round(b.maxY * 100) / 100); const l = [...s].sort((a, b) => a - b); return l.length ? l : [0]; }
  /** primeira diferença entre duas listas de resultados (ou -1) */
  function diff(a, b) { if (a.length !== b.length) return { i: Math.min(a.length, b.length), len: [a.length, b.length] }; for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return { i, a: a[i], b: b[i] }; return null; }
  return { mulberry32, rodar, alturas, diff, paramsTiros, tiroPuro, rodarTiros, armasDeBala };
});
