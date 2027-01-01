// @ts-check
// Mundo do servidor: o mapa exportado do jogo (shared/maps/<mapa>.json) + as MESMAS consultas de colisão do jogo
// (shared/sim/colisao.js, que o js/game.js também usa). Não há cópia de código: se a colisão mudar, muda para os dois.
import COL from './colisao.js';

export const STEP = COL.STEP;
export const HEIGHT = COL.HEIGHT;
export const { fpHit, fpDist2, rayBox, rayBoxR, raySphere } = COL;

/** @typedef {{o?:1,minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number,cx?:number,cz?:number,ux?:number,uz?:number,hl?:number,ht?:number,mt?:string|null,nb?:1,nv?:1,dyn?:string,_q?:number}} Box */

export class World {
  /** @param {any} data conteúdo de shared/maps/<mapa>.json (ou {boxes:[...]} já no formato do jogo) */
  constructor(data) {
    this.name = data.map || 'teste';
    this.bounds = data.bounds || { x: 30.8, z: 30.8 };
    this.grav = data.grav || 1;
    this.spawns = data.spawns || [{ x: 0, y: 0, z: 0 }];
    this.tspawns = data.tspawns || [[], []];
    this.area = data.area || null;
    this.terr = data.terr || null;
    // teto: descrição (formato 2) ou grade amostrada (formato 1)
    const cd = data.ceil && data.ceil.k ? data.ceil : data.ceil && data.ceil.h ? Object.assign({ k: 'grade' }, data.ceil) : null;
    this.ceil = COL.tetoDe(cd, this.terr);
    /** @type {Box[]} */
    this.boxes = (data.boxes || []).map(COL.unpackBox);
    // caixas que entram e saem (portas, barreiras da preparação, campo da Ruptura...): id -> caixa
    /** @type {Map<string, Box>} */
    this.dyn = new Map();
    for (const e of data.dyn || []) { const b = COL.unpackBox(e); b.dyn = e.id; this.dyn.set(e.id, b); if (e.on) this.boxes.push(b); }
    this.q = COL.criar(this);
    const Q = this.q;
    this.nearBoxes = Q.nearBoxes; this.groundAt = Q.groundAt; this.ceilAt = Q.ceilAt; this.blockedAt = Q.blockedAt; this.pushOut = Q.pushOut;
    this.boxesOnRay = Q.boxesOnRay; this.rayWorld = Q.rayWorld; this.los = Q.los; this.shotWalls = Q.shotWalls;
  }
  /** altura do relevo */
  terrH(x, z) { return COL.terrH(this.terr, x, z); }
  /** liga/desliga uma caixa dinâmica pelo id do JSON (ex.: 'porta:3' aberta = false) */
  setDyn(id, on) { const b = this.dyn.get(id); if (!b) return false; const has = this.boxes.includes(b); if (on && !has) this.boxes.push(b); else if (!on && has) this.boxes = this.boxes.filter(x => x !== b); return true; }
  /** estado atual das caixas dinâmicas */
  dynState() { const o = {}; for (const [id, b] of this.dyn) o[id] = this.boxes.includes(b); return o; }
  /** caixa colocada durante a partida (barreira de item...) */
  add(b) { this.boxes.push(b); return b; }
  remove(b) { this.boxes = this.boxes.filter(x => x !== b); }
}
