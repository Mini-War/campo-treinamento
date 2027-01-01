// @ts-check
// Colisão do mapa sem Three.js: caixas alinhadas (AABB), paredes giradas (OBB, o:1), relevo (TERR) e teto (CEIL).
// Cópia fiel das funções de js/game.js (nearBoxes, fpHit, fpDist2, groundAt, ceilAt, blockedAt, pushOut,
// rayBox, rayWorld, rayTerr, rayCeil, los). Enquanto a etapa 1 não terminar, o game.js continua sendo a
// fonte original; qualquer mudança lá precisa ser repetida aqui (ou o game.js passa a importar este arquivo).
//
// Os dados vêm de shared/maps/<mapa>.json, gerados por server/tools/exportar_mapas.js.

export const STEP = 0.45;
export const HEIGHT = 1.8;
const CS = 4; // tamanho da célula da grade espacial (igual ao BG.cs do jogo)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/** @typedef {{o?:1,minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number,cx?:number,cz?:number,ux?:number,uz?:number,hl?:number,ht?:number,mt?:string|null,nb?:1,nv?:1,_q?:number}} Box */

export class World {
  /** @param {any} data conteúdo de shared/maps/<mapa>.json (ou {boxes:[...]} já no formato do jogo) */
  constructor(data) {
    this.name = data.map || 'teste';
    this.bounds = data.bounds || { x: 30.8, z: 30.8 };
    this.grav = data.grav || 1;
    this.spawns = data.spawns || [{ x: 0, y: 0, z: 0 }];
    this.tspawns = data.tspawns || [[], []];
    this.terr = data.terr || null;
    this.ceil = data.ceil || null;
    /** @type {Box[]} */
    this.boxes = (data.boxes || []).map(unpackBox);
    this.grid = new Map();
    this.q = 0;
    for (const b of this.boxes) {
      const x0 = Math.floor(b.minX / CS), x1 = Math.floor(b.maxX / CS), z0 = Math.floor(b.minZ / CS), z1 = Math.floor(b.maxZ / CS);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
        const k = i * 100003 + j; let l = this.grid.get(k); if (!l) { l = []; this.grid.set(k, l); } l.push(b);
      }
    }
    this._out = []; this._ray = [];
  }

  nearBoxes(x, z, r) {
    const out = this._out; out.length = 0; const q = ++this.q;
    const x0 = Math.floor((x - r) / CS), x1 = Math.floor((x + r) / CS), z0 = Math.floor((z - r) / CS), z1 = Math.floor((z + r) / CS);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
      const l = this.grid.get(i * 100003 + j); if (!l) continue;
      for (const b of l) if (b._q !== q) { b._q = q; out.push(b); }
    }
    return out;
  }

  terrH(x, z) {
    const t = this.terr, N = t.n; let fx = (x + t.half) / t.cell, fz = (z + t.half) / t.cell;
    fx = fx < 0 ? 0 : fx > N - 1.001 ? N - 1.001 : fx; fz = fz < 0 ? 0 : fz > N - 1.001 ? N - 1.001 : fz;
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, h = t.h, a = j * N + i;
    return (h[a] * (1 - u) + h[a + 1] * u) * (1 - v) + (h[a + N] * (1 - u) + h[a + N + 1] * u) * v;
  }

  /** teto amostrado (só Kepler): altura ou null */
  ceilH(x, z) {
    const c = this.ceil; if (!c) return null;
    const i = Math.round((x - c.x0) / c.cs), j = Math.round((z - c.z0) / c.cs);
    if (i < 0 || j < 0 || i >= c.nx || j >= c.nz) return null;
    return c.h[j * c.nx + i];
  }

  groundAt(x, z, y, r) {
    let h = -100;
    for (const b of this.nearBoxes(x, z, r)) if (b.maxY <= y + STEP && b.maxY > h && fpHit(b, x, z, r)) h = b.maxY;
    if (this.terr) { const t = this.terrH(x, z); if (t <= y + STEP && t > h) h = t; }
    return h;
  }

  ceilAt(x, z, y, r) {
    let h = 1e9;
    for (const b of this.nearBoxes(x, z, r)) if (b.minY > y + 1.2 && b.minY < h && fpHit(b, x, z, r)) h = b.minY;
    return h;
  }

  blockedAt(x, z, y, r, hh = 1.7) {
    if (this.terr && this.terrH(x, z) > y + STEP) return true;
    for (const b of this.nearBoxes(x, z, r)) if (b.maxY > y + STEP && b.minY < y + hh && fpDist2(b, x, z) < r * r) return true;
    return false;
  }

  /** empurra o círculo (p.x,p.z, raio r) para fora das caixas na altura y..y+hh */
  pushOut(p, r, y, hh = 1.75) {
    for (const b of this.nearBoxes(p.x, p.z, r).slice()) {
      if (b.maxY <= y + STEP || b.minY >= y + hh) continue;
      if (b.o) {
        const dx = p.x - b.cx, dz = p.z - b.cz, lx = dx * b.ux + dz * b.uz, lz = dz * b.ux - dx * b.uz;
        const cx = clamp(lx, -b.hl, b.hl), cz = clamp(lz, -b.ht, b.ht), ex = lx - cx, ez = lz - cz, d2 = ex * ex + ez * ez;
        if (d2 >= r * r) continue;
        let nx = lx, nz = lz;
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

  boxesOnRay(o, d, max) {
    const out = this._ray; out.length = 0; const q = ++this.q;
    let i = Math.floor(o.x / CS), j = Math.floor(o.z / CS);
    const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ax = Math.abs(d.x), az = Math.abs(d.z);
    let tx = ax > 1e-9 ? ((si > 0 ? (i + 1) * CS - o.x : o.x - i * CS) / ax) : Infinity, tz = az > 1e-9 ? ((sj > 0 ? (j + 1) * CS - o.z : o.z - j * CS) / az) : Infinity;
    const dx = ax > 1e-9 ? CS / ax : Infinity, dz = az > 1e-9 ? CS / az : Infinity;
    for (let n = 0; n < 400; n++) {
      const l = this.grid.get(i * 100003 + j);
      if (l) for (const b of l) if (b._q !== q) { b._q = q; out.push(b); }
      if (tx < tz) { if (tx > max) break; i += si; tx += dx; } else { if (tz > max) break; j += sj; tz += dz; }
    }
    return out;
  }

  rayTerr(o, d, max) {
    let prev = 0;
    for (let s = .5; s <= max; s += 1) {
      const y = o.y + d.y * s;
      if (y < this.terrH(o.x + d.x * s, o.z + d.z * s)) {
        let a = prev, b = s;
        for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (o.y + d.y * m < this.terrH(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
        return a;
      }
      prev = s;
    }
    return max;
  }

  rayCeil(o, d, t) {
    const c0 = this.ceilH(o.x, o.z); if (c0 != null && o.y > c0) return t;
    for (let s = .25; s < t; s += .25) { const c = this.ceilH(o.x + d.x * s, o.z + d.z * s); if (c != null && o.y + d.y * s >= c) return Math.max(0, s - .05); }
    return t;
  }

  /**
   * distância até a primeira parede na direção d (unitária), até max. shot=1: conta caixas "nv" (só visual para bala).
   * Anda pela grade do mais perto para o mais longe e para cedo (any=true: para na primeira parede, serve para linha de visão).
   * Mesmo resultado do rayWorld do jogo, só que mais rápido em mapa grande.
   */
  rayWorld(o, d, max, shot = 0, any = false) {
    let t = max;
    const q = ++this.q;
    let i = Math.floor(o.x / CS), j = Math.floor(o.z / CS);
    const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ax = Math.abs(d.x), az = Math.abs(d.z);
    let tx = ax > 1e-9 ? ((si > 0 ? (i + 1) * CS - o.x : o.x - i * CS) / ax) : Infinity, tz = az > 1e-9 ? ((sj > 0 ? (j + 1) * CS - o.z : o.z - j * CS) / az) : Infinity;
    const dx = ax > 1e-9 ? CS / ax : Infinity, dz = az > 1e-9 ? CS / az : Infinity;
    const y0 = o.y, dy = d.y;
    for (let n = 0; n < 400; n++) {
      const l = this.grid.get(i * 100003 + j);
      if (l) for (let k = 0; k < l.length; k++) {
        const b = l[k];
        if (b._q === q) continue; b._q = q;
        if (b.nb || (b.nv && !shot)) continue;
        // corte rápido pela altura: o raio até t nunca passa pela faixa de altura da caixa
        const ya = y0, yb = y0 + dy * t;
        if ((ya < b.minY && yb < b.minY) || (ya > b.maxY && yb > b.maxY)) continue;
        const h = rayBox(o, d, b);
        if (h > 0 && h < t) { t = h; if (any) return t; }
      }
      const exit = tx < tz ? tx : tz;
      if (exit >= t) break;   // a parede mais perto já achada fica antes da próxima célula
      if (tx < tz) { i += si; tx += dx; } else { j += sj; tz += dz; }
    }
    if (this.terr) t = this.rayTerr(o, d, t);
    if (this.ceil && d.y > .01) t = this.rayCeil(o, d, t);
    return t;
  }

  /** linha de visão livre entre a e b? */
  los(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz);
    if (L < .01) return true;
    const d = { x: dx / L, y: dy / L, z: dz / L };
    return this.rayWorld(a, d, L, 0, true) >= L - .05;
  }
}

export function fpHit(b, x, z, r) {
  if (!b.o) return x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ;
  const dx = x - b.cx, dz = z - b.cz;
  return Math.abs(dx * b.ux + dz * b.uz) < b.hl + r && Math.abs(dz * b.ux - dx * b.uz) < b.ht + r;
}

export function fpDist2(b, x, z) {
  if (!b.o) { const cx = clamp(x, b.minX, b.maxX), cz = clamp(z, b.minZ, b.maxZ); return (x - cx) ** 2 + (z - cz) ** 2; }
  const dx = x - b.cx, dz = z - b.cz, lx = dx * b.ux + dz * b.uz, lz = dz * b.ux - dx * b.uz, ex = Math.max(0, Math.abs(lx) - b.hl), ez = Math.max(0, Math.abs(lz) - b.ht);
  return ex * ex + ez * ez;
}

const _ro = { x: 0, y: 0, z: 0 }, _rd = { x: 0, y: 0, z: 0 }, _rb = { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 };
/** raio contra caixa: distância de entrada ou -1 (parede girada: leva o raio para o eixo local dela) */
export function rayBox(o, d, b) {
  if (b.o) {
    const dx = o.x - b.cx, dz = o.z - b.cz;
    _ro.x = dx * b.ux + dz * b.uz; _ro.y = o.y; _ro.z = dz * b.ux - dx * b.uz;
    _rd.x = d.x * b.ux + d.z * b.uz; _rd.y = d.y; _rd.z = d.z * b.ux - d.x * b.uz;
    _rb.minX = -b.hl; _rb.maxX = b.hl; _rb.minY = b.minY; _rb.maxY = b.maxY; _rb.minZ = -b.ht; _rb.maxZ = b.ht;
    b = _rb; o = _ro; d = _rd;
  }
  let tmin = 0, tmax = 1e9, t1, t2, k;
  if (Math.abs(d.x) < 1e-8) { if (o.x < b.minX || o.x > b.maxX) return -1; }
  else { t1 = (b.minX - o.x) / d.x; t2 = (b.maxX - o.x) / d.x; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
  if (Math.abs(d.y) < 1e-8) { if (o.y < b.minY || o.y > b.maxY) return -1; }
  else { t1 = (b.minY - o.y) / d.y; t2 = (b.maxY - o.y) / d.y; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
  if (Math.abs(d.z) < 1e-8) { if (o.z < b.minZ || o.z > b.maxZ) return -1; }
  else { t1 = (b.minZ - o.z) / d.z; t2 = (b.maxZ - o.z) / d.z; if (t1 > t2) { k = t1; t1 = t2; t2 = k; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
  return tmin > 0 ? tmin : -1;
}

/** raio contra esfera: distância ou -1 */
export function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z, b = ox * d.x + oy * d.y + oz * d.z, h = b * b - (ox * ox + oy * oy + oz * oz - r * r);
  return h < 0 ? -1 : -b - Math.sqrt(h);
}

/** formato compacto do JSON -> caixa do jogo */
function unpackBox(e) {
  if (!e.g) return e; // já no formato do jogo
  const g = e.g; let b;
  if (g[0] === 1) {
    const [, cx, cz, ux, uz, hl, ht, y0, y1] = g, ex = Math.abs(ux) * hl + Math.abs(uz) * ht, ez = Math.abs(uz) * hl + Math.abs(ux) * ht;
    b = { o: 1, cx, cz, ux, uz, hl, ht, minX: cx - ex, maxX: cx + ex, minY: y0, maxY: y1, minZ: cz - ez, maxZ: cz + ez };
  } else {
    const [, minX, minY, minZ, maxX, maxY, maxZ] = g;
    b = { minX, minY, minZ, maxX, maxY, maxZ };
  }
  b.mt = e.m || 'wall';
  if (e.f & 1) b.nb = 1;
  if (e.f & 2) b.nv = 1;
  return b;
}
