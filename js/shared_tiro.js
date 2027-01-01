// CÓPIA de shared/sim/tiro.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// Cálculo PURO do tiro do Mini War (sem Three.js, sem efeitos): espalhamento, direção de cada bago, raio contra paredes e
// corpos, penetração de parede, parte do corpo e dano. O jogo (js/game.js: shoot/cast/castPen) usa estas funções e
// depois desenha os efeitos (rastro, furo, sangue, som); o servidor chama traceShot() direto.
//
// Navegador: cópia js/shared_tiro.js (tools/copiar_shared.sh), depois das de colisão e armas -> window.MW_TIRO.
// Node:      import TIRO from '../../shared/sim/tiro.js'
//
// Caixas de acerto: o jogo usa o esqueleto animado quando existe (hitParts com h.hb: esferas seguem cabeça/peito/joelhos).
// Aqui fica a versão por POSTURA (hitPartsPose): em pé, agachado, deitado, deslizando (para frente ou de costas). O servidor
// usa só esta (ele não anima esqueleto). Diferença: a pose animada mexe as esferas uns centímetros (balanço da corrida,
// inclinação, pulo); o raio de cada esfera é o mesmo nas duas. Ver docs/servidor/arquitetura.md (seção 8).
(function (root, factory) {
  let COL, ARMAS;
  if (typeof module === 'object' && module.exports) { COL = require('./colisao.js'); ARMAS = require('../armas.js'); module.exports = factory(COL, ARMAS); }
  else root.MW_TIRO = factory(root.MW_COLISAO, root.MW_ARMAS);
})(typeof self !== 'undefined' ? self : this, function (COL, ARMAS) {
  'use strict';
  const clamp = COL.clamp, sin = COL.sin, cos = COL.cos, raySphere = COL.raySphere, HB_R = ARMAS.HB_R, STANCE_SPR = ARMAS.STANCE_SPR, PT_RANK = ARMAS.PT_RANK;

  /** esferas [x,y,z,raio,éCabeça] por postura. p = posição dos pés; slideBack = deslizando de costas */
  function hitPartsPose(p, stance, yaw, sliding, slideBack) {
    const st = stance || 0;
    if (sliding && st !== 2) return slideBack ? [[p.x, p.y + 1.4, p.z, .43, true], [p.x, p.y + .85, p.z, .48, false], [p.x, p.y + .36, p.z, .34, false]] : [[p.x, p.y + .95, p.z, .43, true], [p.x, p.y + .58, p.z, .48, false], [p.x, p.y + .24, p.z, .34, false]];
    if (st === 2) { const fx = -sin(yaw), fz = -cos(yaw); return [[p.x + fx * 1.45, p.y + .38, p.z + fz * 1.45, .4, true], [p.x + fx * .85, p.y + .3, p.z + fz * .85, .42, false], [p.x + fx * .25, p.y + .25, p.z + fz * .25, .32, false]]; }
    if (st === 1) return [[p.x, p.y + 1.18, p.z, .43, true], [p.x, p.y + .7, p.z, .48, false], [p.x, p.y + .28, p.z, .34, false]];
    return [[p.x, p.y + 1.55, p.z, .45, true], [p.x, p.y + .92, p.z, .5, false], [p.x, p.y + .36, p.z, .36, false]];
  }
  /** raios das esferas para a postura (o esqueleto do jogo usa estes mesmos tamanhos) */
  const hbRadii = (stance, sliding) => stance === 2 ? HB_R[2] : stance === 1 || sliding ? HB_R[1] : HB_R[0];

  /** espalhamento normal: f = {moveAmt, flying, ground, stance, zoom, fx:{spr}} */
  function spreadMul(f, W) {
    let m = .45 + 1.75 * Math.min(1, f.moveAmt || 0); if (f.flying) m = 2.6; else if (!f.ground) m = 3;
    m *= STANCE_SPR[f.stance || 0]; if (f.zoom && W.ads) m *= .5; return m * ((f.fx && f.fx.spr) || 1);
  }
  /** modo bomba (ranqueada): parado é certeiro, andando espalha muito, pulando mais ainda; rajada abre a cada tiro. Muda f._airAt */
  function bombSpread(f, W_, time) {
    const mv = Math.min(1, f.moveAmt || 0), air = (!f.ground || f.flying), st = f.stance || 0, still = mv < .15;
    if (!f.ground || f.flying) f._airAt = time; const dash = f.dashT > 0 || f.slide || time - (f._airAt || -9) < .35;
    const MV = .3; // valores de movimento reduzidos 70% em relação à versão anterior
    if (W_.scope) {
      if (f.zoom) { if (air || dash) return .45 * MV; if (still) return 0; return (.12 + .38 * mv) * MV; }
      let s_ = .08 * [1, .7, .5][st]; if (air || dash) return Math.max(s_, .6 * MV); if (!still) s_ *= 1 + MV * (4 + 3 * mv); return s_;
    }
    if (W_.pellets > 1) return W_.spread * (air ? 1 + MV * 1.6 : 1 + MV * 1.2 * mv);
    const fz = W_.cat === 'fuzil' ? 2.3 : 1.5;
    const m0 = W_.stillM || .18; let m = air || dash ? 26 * fz : still ? m0 : (3.5 + 13 * mv) * fz * (W_.moveM || 1); if (air && W_.moveM) m *= W_.moveM * .6;
    if (!still || air || dash) m = m0 + (m - m0) * MV; if (!air) m *= [1, .75, .55][st]; if (f.zoom && W_.ads && !air) m *= .75;
    if (!f.zoom && W_.hipM && still && !air && !dash) m *= W_.hipM;   // armas de precisão: sem mirar, espalham mais (parado também)
    let k = W_.sprayK || (W_.rate < .16 ? .42 : .5); if (W_.x2 && f.zoom && still) k *= .5; m += Math.min(f.spray || 0, 9) * k * (still ? .9 : .5);
    return W_.spread * m * ((f.fx && f.fx.spr) || 1);
  }
  /**
   * espalhamento e subida do tiro (o que o shoot() do jogo fazia antes de sortear os bagos). Muda f.spray/f.lastShot no modo bomba.
   * o = {bomb: modo bomba, time, climbOk: aplica a subida (o jogo não aplica no próprio jogador, que tem recuo na câmera), botErr}
   */
  function shotSpread(f, W_, o) {
    let spread = W_.spread * spreadMul(f, W_); if (W_.scope && f.zoom) spread = W_.zoomSpread * (f.ground && !f.flying ? 1 + Math.min(1, f.moveAmt || 0) * 30 : 45);
    let climb = 0;
    if (o.bomb) {
      const time = o.time, el = time - (f.lastShot || -9); f.spray = Math.max(0, (f.spray || 0) - Math.max(0, el - W_.rate) / (W_.rec || .12)); spread = bombSpread(f, W_, time);
      if (W_.rate < .16 && W_.pellets === 1 && o.climbOk) climb = Math.min(f.spray, 10) * W_.spread * .45; f.spray += 1; f.lastShot = time;
    }
    if (o.botErr) spread += o.botErr;
    return { spread, climb };
  }
  /** direção de um bago: dir + sorteio em cubo * spread, sobe climb, normaliza. rnd(a,b) = sorteio (o do jogo ou um com semente) */
  function pelletDir(dir, spread, climb, rnd, out) {
    const rx = rnd(-1, 1), ry = rnd(-1, 1), rz = rnd(-1, 1);
    let x = dir.x + rx * spread, y = dir.y + ry * spread, z = dir.z + rz * spread; y += climb;
    const k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); out.x = x * k; out.y = y * k; out.z = z * k; return out;
  }

  /**
   * raio do tiro contra o mapa e os alvos. targets = [{parts:[[x,y,z,r,cabeça],...], en?:1 (zumbi: 1 esfera)}].
   * pen = força de penetração (0 = para na primeira parede). Devolve
   * {t, ti (índice do alvo ou -1), head, pi (esfera), mul (dano que sobra depois das paredes), holes:[{t,b,exit}], wall (caixa que parou), stop, atStop}
   */
  function castPure(Q, o, d, minT, pen, targets, MATRES) {
    if (!(pen > 0)) {
      let t = Q.rayWorld(o, d, 170, 1), ti = -1, head = false, pt = 0;
      for (let i = 0; i < targets.length; i++) { const g = targets[i]; if (!g.en) continue; const s = g.parts[0], k = raySphere(o, d, { x: s[0], y: s[1], z: s[2] }, s[3]); if (k > minT && k < t) { t = k; ti = i; } }
      for (let i = 0; i < targets.length; i++) {
        const g = targets[i]; if (g.en) continue; const P = g.parts;
        for (let pi = 0; pi < P.length; pi++) { const s = P[pi], k = raySphere(o, d, { x: s[0], y: s[1], z: s[2] }, s[3]); if (k > minT && k < t) { t = k; ti = i; head = s[4]; pt = pi; } }
      }
      return { t, ti, head, pi: pt, mul: 1, holes: null, wall: null };
    }
    const SW = Q.shotWalls(o, d, minT, MATRES), stop = SW.stop, walls = SW.walls, tg = [];
    for (let i = 0; i < targets.length; i++) { const g = targets[i]; if (!g.en) continue; const s = g.parts[0], k = raySphere(o, d, { x: s[0], y: s[1], z: s[2] }, s[3]); if (k > minT && k < stop) tg.push({ t: k, ti: i, head: false }); }
    for (let i = 0; i < targets.length; i++) {
      const g = targets[i]; if (g.en) continue; let best = null; const P = g.parts;
      for (let pi = 0; pi < P.length; pi++) { const s = P[pi], k = raySphere(o, d, { x: s[0], y: s[1], z: s[2] }, s[3]); if (k > minT && k < stop && (!best || k < best.t)) best = { t: k, ti: i, head: s[4], pi }; }
      if (best) tg.push(best);
    }
    tg.sort((a, b) => a.t - b.t);
    let power = pen, mul = 1, wi = 0, ti = 0, cur = minT; const holes = [];
    for (;;) {
      const w = walls[wi], g = tg[ti];
      if (g && (!w || g.t < w[0])) return { t: g.t, ti: g.ti, head: g.head, pi: g.pi, mul, holes, wall: null };
      if (!w) return { t: stop, ti: -1, head: false, mul, holes, wall: null, atStop: true, stop };
      // pula alvos escondidos atrás de paredes já atravessadas
      const a = Math.max(w[0], cur), b = w[1]; if (b <= cur) { wi++; continue; }
      const cost = (b - a) * w[2];
      if (power < cost) return { t: a, ti: -1, head: false, mul, holes, wall: w[3] };
      power -= cost; mul *= Math.max(.15, 1 - cost / pen) * .8; holes.push({ t: a, b: w[3] }, { t: b, b: w[3], exit: true }); cur = b; wi++;
      while (tg[ti] && tg[ti].t < cur) ti++;
    }
  }

  /** qual parte do corpo a bala pegou: cabeça, peito, braço ou perna. v = {pos, yaw, stance}; h = {head, pi, p} */
  function partOf(v, h) {
    if (h.head) return 'head'; if (h.pi === 2) return 'leg';
    if (v.stance !== 2 && h.p) { const lat = Math.abs((h.p.x - v.pos.x) * cos(v.yaw) - (h.p.z - v.pos.z) * sin(v.yaw)); if (lat > .3) return 'arm'; }
    return 'body';
  }
  /** dano de um bago antes de colete/capacete (sem a parte do corpo). fxDmg = bônus de dano do atirador */
  function pelletDamage(W_, fxDmg, mul, dist) {
    let dmg = W_.dmg * (fxDmg || 1) * (mul || 1);
    if (W_.fall) dmg *= clamp(1 - (dist - W_.fall[0]) / (W_.fall[1] - W_.fall[0]), .15, 1);
    return dmg;
  }
  /** soma um bago no alvo (vários bagos da escopeta viram um acerto só; vale a parte mais forte) */
  function addHit(hitsBy, key, W_, pt, dmg, head, p, ds, wb) {
    const prev = hitsBy.get(key) || { dmg: 0, head: false, p, pt: 'leg', ds, wb: false };
    prev.dmg += dmg * (pt === 'head' ? W_.head : pt === 'body' ? 1 : (W_.limb || .8)); prev.head = prev.head || head;
    if (PT_RANK[pt] > PT_RANK[prev.pt]) prev.pt = pt; prev.wb = prev.wb || !!wb; hitsBy.set(key, prev); return prev;
  }
  /** informação do acerto para o hitDamage (distância arredondada a 10 cm, como vai pela rede) */
  const hitInfo = h => ({ pt: h.pt, ds: +h.ds.toFixed(1), wb: h.wb ? 1 : 0 });
  /** regra final do acerto: arma com head >= 99 mata com tiro na cabeça */
  function finishHit(W_, h) { if (W_.head >= 99 && h.head) h.dmg = 999; return h; }

  /**
   * Tiro completo e puro (o que o servidor usa). Sem efeitos.
   *   Q       consultas do mundo (COL.criar(...) ou World do servidor)
   *   W_      arma (ARMAS.WEAP[k]); pen = ARMAS.penOf(k)
   *   origin  olho do atirador; dir = direção da mira (unitária)
   *   targets [{pos:{x,y,z}, yaw, stance, sliding?, slideBack?, parts?}] (parts: esferas prontas; sem elas usa a postura)
   *   o       {spread, climb, rnd(a,b), minT, fxDmg, MATRES}
   * Devolve {pellets:[{d, t, p, ti, pt, head, mul, holes, wall}], hits:[{ti, dmg, head, pt, ds, wb, p}]}
   */
  function traceShot(Q, W_, pen, origin, dir, targets, o) {
    const T = targets.map(g => ({ parts: g.parts || hitPartsPose(g.pos, g.stance, g.yaw, g.sliding, g.slideBack), en: g.en }));
    const pellets = [], hitsBy = new Map(), minT = o.minT || 0, MATRES = o.MATRES || ARMAS.MATRES;
    for (let i = 0; i < (W_.pellets || 1); i++) {
      const d = pelletDir(dir, o.spread, o.climb || 0, o.rnd, { x: 0, y: 0, z: 0 });
      const h = castPure(Q, origin, d, minT, W_.flame ? 0 : pen, T, MATRES);
      const p = { x: origin.x + d.x * h.t, y: origin.y + d.y * h.t, z: origin.z + d.z * h.t };
      const ex = p.x - origin.x, ey = p.y - origin.y, ez = p.z - origin.z, ds = Math.sqrt(ex * ex + ey * ey + ez * ez);
      const rec = { d, t: h.t, p, ti: h.ti, pt: null, head: h.head, mul: h.mul, holes: h.holes, wall: h.wall };
      pellets.push(rec);
      if (W_.flame && h.t > W_.range) continue;
      if (h.ti >= 0 && !T[h.ti].en) {
        const g = targets[h.ti]; rec.pt = partOf({ pos: g.pos, yaw: g.yaw, stance: g.stance }, { head: h.head, pi: h.pi, p });
        addHit(hitsBy, h.ti, W_, rec.pt, pelletDamage(W_, o.fxDmg, h.mul, ds), h.head, p, ds, h.holes && h.holes.length);
      }
    }
    const hits = [];
    for (const [ti, h] of hitsBy) { finishHit(W_, h); hits.push({ ti, dmg: h.dmg, head: h.head, pt: h.pt, ds: h.ds, wb: h.wb, p: h.p }); }
    return { pellets, hits };
  }

  /** sorteio com semente (mulberry32), no formato rnd(a,b) do jogo */
  function rndSeed(seed) { let a = seed | 0; return (lo, hi) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return lo + (((t ^ t >>> 14) >>> 0) / 4294967296) * (hi - lo); }; }

  return { hitPartsPose, hbRadii, spreadMul, bombSpread, shotSpread, pelletDir, castPure, partOf, pelletDamage, addHit, finishHit, hitInfo, traceShot, rndSeed };
});
