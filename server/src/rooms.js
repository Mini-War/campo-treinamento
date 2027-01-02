// @ts-check
// Gerente de salas e "procurar partida": junta jogadores em salas do mesmo modo, cria sala nova quando lota,
// e apaga sala vazia depois de um tempo. Um processo Node aguenta dezenas de salas num único laço de 30 passos/s.
import { Room, MODE_RULES } from './room.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
// mapas que cada modo aceita no servidor (subconjunto do MODEMAPS do jogo)
export const MODE_MAPS = {
  // o jogo 3D joga nestes pelo servidor (Kepler e Véspera ficam de fora até o teto/barreiras deles estarem iguais em todo celular)
  tdm: ['praia', 'predio', 'navio', 'neve', 'shopping', 'fazenda'],
  dm: ['praia', 'predio', 'navio', 'neve', 'shopping', 'fazenda'],
  bomba: ['kepler', 'vespera', 'nacar', 'ruptura', 'lua', 'represa', 'metro', 'castelo'],
  mmb: ['vespera', 'nacar', 'ruptura', 'lua'],
  x1: ['praia'], ffa6: ['praia'],
};

export class RoomManager {
  /**
   * @param {{getWorld:(name:string)=>any, maxRooms:number, emptyTtlMs:number, roomOpts?:any, allowedMaps?:string[], now?:()=>number, rng?:()=>number}} o
   */
  constructor(o) {
    this.o = o; this.now = o.now || Date.now; this.rng = o.rng || Math.random;
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
    this.byCode = new Map();
  }
  newCode() { for (;;) { const c = Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(this.rng() * CODE_CHARS.length)]).join(''); if (!this.byCode.has(c)) return c; } }

  create(mode, map, extra) {
    if (this.rooms.size >= this.o.maxRooms) return null;
    if (!MODE_RULES[mode]) mode = 'tdm';
    const ok = (extra && extra.maps ? extra.maps : (MODE_MAPS[mode] || MODE_MAPS.tdm)).filter(m => !this.o.allowedMaps || this.o.allowedMaps.includes(m) || (extra && extra.maps));
    if (!map || !ok.includes(map)) map = ok[Math.floor(this.rng() * ok.length)] || 'praia';
    const code = this.newCode();
    const r = new Room({ ...(this.o.roomOpts || {}), ...(extra || {}), mode, map, code, world: this.o.getWorld(map), rng: this.rng });
    if (r.rk) r.priv = true;   // ranqueada nunca aparece na procura de partida casual
    r.emptySince = this.now();
    this.rooms.set(r.id, r); this.byCode.set(code, r);
    return r;
  }

  /**
   * Entrar: com código vai para aquela sala; sem código procura uma sala do modo com vaga (a mais cheia primeiro,
   * para as partidas encherem rápido) ou cria outra.
   * @returns {{room:Room}|{err:string}}
   */
  join(p, { mode = 'tdm', map, room: code, priv } = {}) {
    if (code) {
      const r = this.byCode.get(String(code).toUpperCase());
      if (!r) return { err: 'not_found' };
      if (r.rk && !r.rk.time.has(p.userId)) return { err: 'ranqueada' };   // ranqueada: só quem está na lista do matchmaker
      if (!r.joinable) return { err: 'full' };
      if (!r.add(p)) return { err: r.rk ? 'ranqueada' : 'full' };
      return { room: r };
    }
    if (priv) { // sala privada: só entra quem tem o código; a procura de partida não usa
      const r = this.create(mode, map); if (!r) return { err: 'server_full' };
      r.priv = true; r.add(p); return { room: r };
    }
    let best = null;
    for (const r of this.rooms.values()) {
      if (r.priv || r.mode !== mode || !r.joinable || (map && r.map !== map) || r.state === 'ended') continue;
      if (!best || r.count > best.count) best = r;
    }
    if (!best) best = this.create(mode, map);
    if (!best) return { err: 'server_full' };
    if (!best.add(p)) return { err: 'full' };
    return { room: best };
  }

  leave(p) { const r = p.room; if (!r) return; r.remove(p); if (r.count === 0) r.emptySince = this.now(); }

  /** um passo em todas as salas; apaga as vazias há muito tempo */
  step() {
    const now = this.now();
    for (const r of this.rooms.values()) {
      if (r.count === 0 && !(r.rk && !r.rkFim)) { if (now - r.emptySince > this.o.emptyTtlMs) { this.rooms.delete(r.id); this.byCode.delete(r.code); r.state = 'closed'; } continue; }
      r.step();
    }
  }

  stats() {
    let players = 0; const modes = {};
    for (const r of this.rooms.values()) { players += r.count; modes[r.mode] = (modes[r.mode] || 0) + 1; }
    return { rooms: this.rooms.size, players, modes };
  }
}
