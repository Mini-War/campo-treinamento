// CÓPIA de shared/sim/colisao.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// Colisão do mapa do Mini War: FONTE ÚNICA, usada pelo jogo (js/game.js, no navegador) e pelo servidor (Node).
// Sem Three.js e sem DOM: vetores são objetos {x,y,z} (um THREE.Vector3 também serve).
//
// Como carregar:
//   navegador: cópia js/shared_colisao.js (tools/copiar_shared.sh; o site não publica shared/) antes do js/game.js -> window.MW_COLISAO
//   Node:      import COL from '../../shared/sim/colisao.js'  (ou require)
//
// O estado do mapa fica num objeto "mundo" C com:
//   C.boxes  lista de caixas (AABB {minX..maxZ} ou parede girada {o:1,cx,cz,ux,uz,hl,ht,...}); pode ser um getter
//   C.terr   relevo {n,half,cell,h} ou null
//   C.ceil   função teto(x,z) -> altura|null, ou null
// criar(C) devolve as consultas (groundAt, blockedAt, rayWorld...) ligadas a esse mundo. Elas leem C.boxes a cada
// chamada, então portas, brechas, barreiras e itens que entram e saem da lista valem na hora (a grade espacial se refaz
// sozinha quando a lista muda de tamanho/identidade; quem troca uma caixa no meio sem mudar o tamanho chama dirty()).
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.MW_COLISAO = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STEP = .45, HEIGHT = 1.8, CS = 4;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // seno e cosseno com só + - * / (iguais em qualquer navegador e no Node; o Math.sin/cos de cada motor pode mudar o último
  // dígito). Redução por múltiplos de pi/2 e os polinômios do fdlibm; erro ~1e-16. Usado no que o servidor precisa repetir igual.
  const PIO2_1 = 1.57079632673412561417e+00, PIO2_1T = 6.07710050650619224932e-11, TWO_OVER_PI = 6.36619772367581382433e-01;
  function kSin(x) { const z = x * x, v = z * x, r = 8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))); return x + v * (-1.66666666666666324348e-01 + z * r); }
  function kCos(x) { const z = x * x, r = z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); return 1 - (.5 * z - z * r); }
  function sin(x) { const k = Math.round(x * TWO_OVER_PI), r = (x - k * PIO2_1) - k * PIO2_1T; switch (k & 3) { case 0: return kSin(r); case 1: return kCos(r); case 2: return -kSin(r); default: return -kCos(r); } }
  function cos(x) { const k = Math.round(x * TWO_OVER_PI), r = (x - k * PIO2_1) - k * PIO2_1T; switch (k & 3) { case 0: return kCos(r); case 1: return -kSin(r); case 2: return -kCos(r); default: return kSin(r); } }

  // parede girada (OBB): caixa em pé girada em Y (centro, eixo u ao longo do comprimento, meia-largura hl, meia-espessura ht).
  // minX..maxZ é a caixa alinhada que a envolve, só para a grade espacial.
  function obb(cx, cz, ang, hl, ht, y0, y1, mt, nb) {
    const ux = Math.cos(ang), uz = Math.sin(ang), ex = Math.abs(ux) * hl + Math.abs(uz) * ht, ez = Math.abs(uz) * hl + Math.abs(ux) * ht;
    const b = { o: 1, cx, cz, ux, uz, hl, ht, minX: cx - ex, maxX: cx + ex, minY: y0, maxY: y1, minZ: cz - ez, maxZ: cz + ez, mt: mt || 'wall' }; if (nb) b.nb = 1; return b;
  }
  // parede girada entre dois pontos do chão (a→b), espessura th para o lado (1 = esquerda, -1 = direita, 0 = centrada)
  function obbSeg(ax, az, bx, bz, th, side, y0, y1, mt, nb) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, o = th / 2 * (side || 0);
    return obb((ax + bx) / 2 - uz * o, (az + bz) / 2 + ux * o, Math.atan2(uz, ux), L / 2, th / 2, y0, y1, mt, nb);
  }
  // quadrado de lado 2r em volta do ponto encosta na planta da caixa?
  function fpHit(b, x, z, r) {
    if (!b.o) return x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ;
    const dx = x - b.cx, dz = z - b.cz; return Math.abs(dx * b.ux + dz * b.uz) < b.hl + r && Math.abs(dz * b.ux - dx * b.uz) < b.ht + r;
  }
  // distância² do ponto até a planta da caixa (0 dentro)
  function fpDist2(b, x, z) {
    if (!b.o) { const cx = clamp(x, b.minX, b.maxX), cz = clamp(z, b.minZ, b.maxZ); return (x - cx) ** 2 + (z - cz) ** 2; }
    const dx = x - b.cx, dz = z - b.cz, lx = dx * b.ux + dz * b.uz, lz = dz * b.ux - dx * b.uz, ex = Math.max(0, Math.abs(lx) - b.hl), ez = Math.max(0, Math.abs(lz) - b.ht); return ex * ex + ez * ez;
  }
  function ptIn(b, x, y, z) {
    if (y <= b.minY || y >= b.maxY) return false; if (!b.o) return x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ;
    const dx = x - b.cx, dz = z - b.cz; return Math.abs(dx * b.ux + dz * b.uz) < b.hl && Math.abs(dz * b.ux - dx * b.uz) < b.ht;
  }
  function ptIn2(b, x, z) {
    if (!b.o) return x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ;
    const dx = x - b.cx, dz = z - b.cz; return Math.abs(dx * b.ux + dz * b.uz) < b.hl && Math.abs(dz * b.ux - dx * b.uz) < b.ht;
  }

  // raio contra parede girada: leva o raio para o eixo local e testa como caixa alinhada (a rotação não muda o t)
  const _ro = { x: 0, y: 0, z: 0 }, _rd = { x: 0, y: 0, z: 0 }, _rb = { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 };
  function obbRay(o, d, b) {
    const dx = o.x - b.cx, dz = o.z - b.cz; _ro.x = dx * b.ux + dz * b.uz; _ro.y = o.y; _ro.z = dz * b.ux - dx * b.uz; _rd.x = d.x * b.ux + d.z * b.uz; _rd.y = d.y; _rd.z = d.z * b.ux - d.x * b.uz;
    _rb.minX = -b.hl; _rb.maxX = b.hl; _rb.minY = b.minY; _rb.maxY = b.maxY; _rb.minZ = -b.ht; _rb.maxZ = b.ht; return _rb;
  }
  /** raio contra caixa: distância de entrada (>0) ou -1 */
  function rayBox(o, d, b) {
    if (b.o) { b = obbRay(o, d, b); o = _ro; d = _rd; }
    let tmin = 0, tmax = 1e9, t1, t2, k;
    if (Math.abs(d.x) < 1e-8) { if (o.x < b.minX || o.x > b.maxX) return -1; } else { t1 = (b.minX - o.x) / d.x; t2 = (b.maxX - o.x) / d.x; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    if (Math.abs(d.y) < 1e-8) { if (o.y < b.minY || o.y > b.maxY) return -1; } else { t1 = (b.minY - o.y) / d.y; t2 = (b.maxY - o.y) / d.y; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    if (Math.abs(d.z) < 1e-8) { if (o.z < b.minZ || o.z > b.maxZ) return -1; } else { t1 = (b.minZ - o.z) / d.z; t2 = (b.maxZ - o.z) / d.z; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    return tmin > 0 ? tmin : -1;
  }
  /** raio contra caixa: [entrada, saída] (entrada pode ser negativa: começou dentro) ou null */
  function rayBoxR(o, d, b) {
    if (b.o) { b = obbRay(o, d, b); o = _ro; d = _rd; } let tmin = -1e9, tmax = 1e9, t1, t2, k;
    if (Math.abs(d.x) < 1e-8) { if (o.x < b.minX || o.x > b.maxX) return null; } else { t1 = (b.minX - o.x) / d.x; t2 = (b.maxX - o.x) / d.x; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return null; }
    if (Math.abs(d.y) < 1e-8) { if (o.y < b.minY || o.y > b.maxY) return null; } else { t1 = (b.minY - o.y) / d.y; t2 = (b.maxY - o.y) / d.y; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return null; }
    if (Math.abs(d.z) < 1e-8) { if (o.z < b.minZ || o.z > b.maxZ) return null; } else { t1 = (b.minZ - o.z) / d.z; t2 = (b.maxZ - o.z) / d.z; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return null; }
    return tmax > 0 ? [tmin, tmax] : null;
  }
  /** raio contra esfera: distância ou -1 */
  function raySphere(o, d, c, r) {
    const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z, b = ox * d.x + oy * d.y + oz * d.z, h = b * b - (ox * ox + oy * oy + oz * oz - r * r);
    return h < 0 ? -1 : -b - Math.sqrt(h);
  }
  /** normal da face da caixa mais perto do ponto p, escrita em out (qualquer objeto com x,y,z) */
  function boxNormalTo(b, p, out) {
    let m, nx = 0, ny = 0, nz = 0;
    if (b.o) {
      const dx = p.x - b.cx, dz = p.z - b.cz, lx = dx * b.ux + dz * b.uz, lz = dz * b.ux - dx * b.uz; let a = 0, c = 0; m = b.hl + lx; a = -1;
      if (b.hl - lx < m) { m = b.hl - lx; a = 1; } if (p.y - b.minY < m) { m = p.y - b.minY; a = 0; ny = -1; } if (b.maxY - p.y < m) { m = b.maxY - p.y; a = 0; ny = 1; }
      if (b.ht + lz < m) { m = b.ht + lz; a = 0; ny = 0; c = -1; } if (b.ht - lz < m) { m = b.ht - lz; a = 0; ny = 0; c = 1; }
      out.x = a * b.ux - c * b.uz; out.y = ny; out.z = a * b.uz + c * b.ux; return out;
    }
    m = p.x - b.minX; nx = -1; if (b.maxX - p.x < m) { m = b.maxX - p.x; nx = 1; } if (p.y - b.minY < m) { m = p.y - b.minY; nx = 0; ny = -1; } if (b.maxY - p.y < m) { m = b.maxY - p.y; nx = 0; ny = 1; }
    if (p.z - b.minZ < m) { m = p.z - b.minZ; nx = 0; ny = 0; nz = -1; } if (b.maxZ - p.z < m) { m = b.maxZ - p.z; nx = 0; ny = 0; nz = 1; }
    out.x = nx; out.y = ny; out.z = nz; return out;
  }

  // ----- relevo (TERR) -----
  function terrH(t, x, z) {
    const N = t.n; let fx = (x + t.half) / t.cell, fz = (z + t.half) / t.cell;
    fx = fx < 0 ? 0 : fx > N - 1.001 ? N - 1.001 : fx; fz = fz < 0 ? 0 : fz > N - 1.001 ? N - 1.001 : fz;
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, h = t.h, a = j * N + i;
    return (h[a] * (1 - u) + h[a + 1] * u) * (1 - v) + (h[a + N] * (1 - u) + h[a + N + 1] * u) * v;
  }
  function rayTerr(t, o, d, max) {
    let prev = 0;
    for (let s = .5; s <= max; s += 1) {
      const y = o.y + d.y * s;
      if (y < terrH(t, o.x + d.x * s, o.z + d.z * s)) {
        let a = prev, b = s;
        for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (o.y + d.y * m < terrH(t, o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
        return a;
      }
      prev = s;
    }
    return max;
  }
  // ----- teto (CEIL): descrição em dados -> função. Hoje só o Kepler: laje a wt metros acima do relevo onde o relevo é "andável"
  // (acima de gnd+.2), menos um círculo aberto no meio. O servidor recebe a mesma descrição no JSON do mapa.
  function tetoDe(def, terr) {
    if (!def) return null;
    if (def.k === 'terr') {
      const GND = def.gnd, WT = def.wt, op = def.open || null;
      const open = op ? (x, z) => Math.hypot(x - op[0], z - op[1]) < op[2] : () => false;
      return (x, z) => { const y = terrH(terr, x, z); return y > GND + .2 && !open(x, z) ? y + WT : null; };
    }
    if (def.k === 'grade') { // amostrado (formato antigo)
      return (x, z) => { const i = Math.round((x - def.x0) / def.cs), j = Math.round((z - def.z0) / def.cs); if (i < 0 || j < 0 || i >= def.nx || j >= def.nz) return null; return def.h[j * def.nx + i]; };
    }
    return null;
  }
  function rayCeil(CEIL, o, d, t) {
    const c0 = CEIL(o.x, o.z); if (c0 != null && o.y > c0) return t;
    for (let s = .25; s < t; s += .25) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s, c = CEIL(x, z); if (c != null && y >= c) return Math.max(0, s - .05); }
    return t;
  }

  // ordem fixa das caixas (pela geometria), para o resultado não depender da ordem em que os modelos do mapa terminaram de
  // carregar: empurrar para fora (pushOut) e atravessar paredes empatadas dependem da ordem. Assim o jogo de cada um e o
  // servidor sempre olham as caixas na mesma ordem.
  const KEYS = ['minX', 'minZ', 'minY', 'maxX', 'maxZ', 'maxY', 'cx', 'cz', 'ux', 'uz', 'hl', 'ht'];
  function cmpBox(a, b) {
    for (let i = 0; i < KEYS.length; i++) { const k = KEYS[i], x = a[k] || 0, y = b[k] || 0; if (x !== y) return x < y ? -1 : 1; }
    const ma = a.mt || '', mb = b.mt || ''; if (ma !== mb) return ma < mb ? -1 : 1;
    return (a.nb ? 1 : 0) - (b.nb ? 1 : 0) || (a.nv ? 1 : 0) - (b.nv ? 1 : 0);
  }
  const cmpWall = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || cmpBox(a[3], b[3]);

  /** consultas ligadas a um mundo C (ver topo do arquivo) */
  function criar(C) {
    // grade espacial: cada consulta olha só as caixas perto (mapas grandes e cheios de blocos)
    const BG = { arr: null, n: -1, last: null, map: new Map(), cs: CS, q: 0, out: [] };
    const RAYOUT = [];
    function dirty() { BG.arr = null; }
    function sync() {
      const boxes = C.boxes, L = boxes[boxes.length - 1]; if (BG.arr === boxes && BG.n === boxes.length && BG.last === L) return;
      BG.arr = boxes; BG.n = boxes.length; BG.last = L; BG.map.clear(); const cs = BG.cs;
      for (const b of boxes) {
        const x0 = Math.floor(b.minX / cs), x1 = Math.floor(b.maxX / cs), z0 = Math.floor(b.minZ / cs), z1 = Math.floor(b.maxZ / cs);
        for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i * 100003 + j; let l = BG.map.get(k); if (!l) { l = []; BG.map.set(k, l); } l.push(b); }
      }
      for (const l of BG.map.values()) if (l.length > 1) l.sort(cmpBox);
    }
    function nearBoxes(x, z, r) {
      sync(); const cs = BG.cs, out = BG.out; out.length = 0; const q = ++BG.q, x0 = Math.floor((x - r) / cs), x1 = Math.floor((x + r) / cs), z0 = Math.floor((z - r) / cs), z1 = Math.floor((z + r) / cs);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const l = BG.map.get(i * 100003 + j); if (!l) continue; for (const b of l) { if (b._q !== q) { b._q = q; out.push(b); } } }
      return out;
    }
    const tH = (x, z) => terrH(C.terr, x, z);
    function groundAt(x, z, y, r) {
      let h = -100; for (const b of nearBoxes(x, z, r)) { if (b.maxY <= y + STEP && b.maxY > h && fpHit(b, x, z, r)) h = b.maxY; }
      if (C.terr) { const t = terrH(C.terr, x, z); if (t <= y + STEP && t > h) h = t; } return h;
    }
    function ceilAt(x, z, y, r) { let h = 1e9; for (const b of nearBoxes(x, z, r)) { if (b.minY > y + 1.2 && b.minY < h && fpHit(b, x, z, r)) h = b.minY; } return h; }
    function blockedAt(x, z, y, r, hh) {
      hh = hh || 1.7; if (C.terr && terrH(C.terr, x, z) > y + STEP) return true;
      for (const b of nearBoxes(x, z, r)) { if (b.maxY > y + STEP && b.minY < y + hh && fpDist2(b, x, z) < r * r) return true; } return false;
    }
    // empurra o círculo para fora; na parede girada o empurrão é na normal dela, então o boneco desliza ao longo
    function pushOut(p, r, y, hh) {
      hh = hh || 1.75;
      for (const b of nearBoxes(p.x, p.z, r).slice()) {
        if (b.maxY <= y + STEP || b.minY >= y + hh) continue;
        if (b.o) {
          const dx = p.x - b.cx, dz = p.z - b.cz, lx = dx * b.ux + dz * b.uz, lz = dz * b.ux - dx * b.uz, cx = clamp(lx, -b.hl, b.hl), cz = clamp(lz, -b.ht, b.ht), ex = lx - cx, ez = lz - cz, d2 = ex * ex + ez * ez;
          if (d2 >= r * r) continue; let nx = lx, nz = lz;
          if (d2 > 1e-6) { const d = Math.sqrt(d2); nx = lx + ex / d * (r - d); nz = lz + ez / d * (r - d); }
          else { const o = [lx + b.hl, b.hl - lx, lz + b.ht, b.ht - lz], i = o.indexOf(Math.min(...o)); if (i === 0) nx = -b.hl - r; else if (i === 1) nx = b.hl + r; else if (i === 2) nz = -b.ht - r; else nz = b.ht + r; }
          p.x = b.cx + nx * b.ux - nz * b.uz; p.z = b.cz + nx * b.uz + nz * b.ux; continue;
        }
        const cx = clamp(p.x, b.minX, b.maxX), cz = clamp(p.z, b.minZ, b.maxZ), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        if (d2 > 1e-6) { const d = Math.sqrt(d2); p.x += dx / d * (r - d); p.z += dz / d * (r - d); }
        else { const o = [p.x - b.minX, b.maxX - p.x, p.z - b.minZ, b.maxZ - p.z], i = o.indexOf(Math.min(...o)); if (i === 0) p.x = b.minX - r; else if (i === 1) p.x = b.maxX + r; else if (i === 2) p.z = b.minZ - r; else p.z = b.maxZ + r; }
      }
    }
    // caixas que o raio atravessa, andando pela grade (lista reaproveitada: copie com slice() se for guardar)
    function boxesOnRay(o, d, max) {
      sync(); const cs = BG.cs, out = RAYOUT; out.length = 0; const q = ++BG.q; let i = Math.floor(o.x / cs), j = Math.floor(o.z / cs);
      const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ax = Math.abs(d.x), az = Math.abs(d.z);
      let tx = ax > 1e-9 ? ((si > 0 ? (i + 1) * cs - o.x : o.x - i * cs) / ax) : Infinity, tz = az > 1e-9 ? ((sj > 0 ? (j + 1) * cs - o.z : o.z - j * cs) / az) : Infinity;
      const dx = ax > 1e-9 ? cs / ax : Infinity, dz = az > 1e-9 ? cs / az : Infinity;
      for (let n = 0; n < 400; n++) {
        const l = BG.map.get(i * 100003 + j); if (l) for (const b of l) { if (b._q !== q) { b._q = q; out.push(b); } }
        if (tx < tz) { if (tx > max) break; i += si; tx += dx; } else { if (tz > max) break; j += sj; tz += dz; }
      }
      return out;
    }
    /**
     * distância até a primeira parede na direção d, até max. shot=1: conta as caixas "nv" (que só a bala vê).
     * Anda pela grade do mais perto para o mais longe e para cedo. stopBelow (opcional): para na primeira parede mais perto
     * que isso (linha de visão: só interessa saber se bloqueia).
     */
    function rayWorld(o, d, max, shot, stopBelow) {
      sync(); let t = max; const q = ++BG.q, cs = BG.cs, map = BG.map, sb = stopBelow || 0;
      let i = Math.floor(o.x / cs), j = Math.floor(o.z / cs);
      const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ax = Math.abs(d.x), az = Math.abs(d.z);
      let tx = ax > 1e-9 ? ((si > 0 ? (i + 1) * cs - o.x : o.x - i * cs) / ax) : Infinity, tz = az > 1e-9 ? ((sj > 0 ? (j + 1) * cs - o.z : o.z - j * cs) / az) : Infinity;
      const ddx = ax > 1e-9 ? cs / ax : Infinity, ddz = az > 1e-9 ? cs / az : Infinity;
      const y0 = o.y, dy = d.y;
      for (let n = 0; n < 400; n++) {
        const l = map.get(i * 100003 + j);
        if (l) for (let k = 0; k < l.length; k++) {
          const b = l[k];
          if (b._q === q) continue; b._q = q;
          if (b.nb || (b.nv && !shot)) continue;
          // corte rápido pela altura: até t o raio nunca passa pela faixa de altura da caixa
          const yb = y0 + dy * t;
          if ((y0 < b.minY && yb < b.minY) || (y0 > b.maxY && yb > b.maxY)) continue;
          const h = rayBox(o, d, b);
          if (h > 0 && h < t) { t = h; if (t < sb) return t; }
        }
        const exit = tx < tz ? tx : tz;
        if (exit >= t) break;   // a parede mais perto já achada fica antes da próxima célula
        if (tx < tz) { i += si; tx += ddx; } else { j += sj; tz += ddz; }
      }
      if (C.terr) t = rayTerr(C.terr, o, d, t);
      if (C.ceil && d.y > .01) t = rayCeil(C.ceil, o, d, t);
      return t;
    }
    /** linha de visão livre entre a e b? */
    function los(a, b) {
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.sqrt(dx * dx + dy * dy + dz * dz); if (L < .01) return true;
      _ld.x = dx / L; _ld.y = dy / L; _ld.z = dz / L; return rayWorld(a, _ld, L, 0, L - .05) >= L - .05;
    }
    const _ld = { x: 0, y: 0, z: 0 };
    /**
     * Paredes que a bala atravessa (penetração), em ordem. Devolve {stop, walls:[[entra, sai, resistência, caixa], ...]}.
     * stop = onde o relevo/teto param a bala (ou 170). MATRES = resistência por material.
     */
    function shotWalls(o, d, minT, MATRES) {
      let stop = C.terr ? rayTerr(C.terr, o, d, 170) : 170; if (C.ceil && d.y > .01) stop = rayCeil(C.ceil, o, d, stop);
      const walls = [], boxes = C.boxes;
      for (const b of (boxes.length > 500 ? boxesOnRay(o, d, stop).slice() : boxes)) {
        if (b.nb) continue; const r = rayBoxR(o, d, b); if (!r || r[1] <= minT || r[0] >= stop) continue;
        walls.push([Math.max(r[0], minT), Math.min(r[1], stop), MATRES[b.mt || 'wall'] || 1, b]);
      }
      walls.sort(cmpWall);
      return { stop, walls };
    }
    return { BG, dirty, sync, nearBoxes, groundAt, ceilAt, blockedAt, pushOut, boxesOnRay, rayWorld, los, shotWalls,
      terrH: tH, rayTerr: (o, d, max) => rayTerr(C.terr, o, d, max), rayCeil: (o, d, t) => rayCeil(C.ceil, o, d, t) };
  }

  /** caixa alinhada de meia-largura hx/hz e altura hy a partir de y0 (objetos colocados durante a partida) */
  function aabbOf(c, hx, hy, hz, y0) { return { minX: c.x - hx, maxX: c.x + hx, minY: y0, maxY: y0 + hy, minZ: c.z - hz, maxZ: c.z + hz }; }
  /** barreira de item (X1 / itens): 3 m x 2 m, virada para x (fx) ou para z; o servidor usa a mesma */
  function barreiraItem(p, fx) { const b = aabbOf(p, fx ? .12 : 1.5, 2, fx ? 1.5 : .12, p.y); b.mt = 'barreira'; return b; }

  /** formato compacto do JSON exportado -> caixa no formato do jogo (números completos, sem arredondar) */
  function unpackBox(e) {
    if (!e.g) return e;
    const g = e.g; let b;
    if (g[0] === 1) {
      const [, cx, cz, ux, uz, hl, ht, y0, y1, minX, maxX, minZ, maxZ] = g;
      b = { o: 1, cx, cz, ux, uz, hl, ht, minX, maxX, minY: y0, maxY: y1, minZ, maxZ };
      if (minX == null) { const ex = Math.abs(ux) * hl + Math.abs(uz) * ht, ez = Math.abs(uz) * hl + Math.abs(ux) * ht; b.minX = cx - ex; b.maxX = cx + ex; b.minZ = cz - ez; b.maxZ = cz + ez; }
    } else { const [, minX, minY, minZ, maxX, maxY, maxZ] = g; b = { minX, minY, minZ, maxX, maxY, maxZ }; }
    if (e.m) b.mt = e.m;
    if (e.f & 1) b.nb = 1;
    if (e.f & 2) b.nv = 1;
    if (e.d) b.dyn = e.d;
    return b;
  }
  /** caixa do jogo -> formato compacto (o inverso de unpackBox, sem perder precisão) */
  function packBox(b) {
    const g = b.o ? [1, b.cx, b.cz, b.ux, b.uz, b.hl, b.ht, b.minY, b.maxY, b.minX, b.maxX, b.minZ, b.maxZ] : [0, b.minX, b.minY, b.minZ, b.maxX, b.maxY, b.maxZ];
    let f = 0; if (b.nb) f |= 1; if (b.nv) f |= 2;
    const e = { g }; if (b.mt) e.m = b.mt; if (f) e.f = f; return e;
  }

  return { STEP, HEIGHT, CS, clamp, sin, cos, obb, obbSeg, fpHit, fpDist2, ptIn, ptIn2, obbRay, rayBox, rayBoxR, raySphere, boxNormalTo,
    terrH, rayTerr, tetoDe, rayCeil, criar, unpackBox, packBox, cmpBox, aabbOf, barreiraItem };
});
