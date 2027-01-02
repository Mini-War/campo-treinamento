// @ts-check
// Uma sala (partida). O servidor é a autoridade: ele move os jogadores a partir das entradas,
// decide tiros/acertos/dano, e manda a cada jogador só o que ele pode ver.
import { BTN, EFLAG, quantize, diffMask, encodeSnapshot } from '../../shared/protocol.js';
import PLAYER from '../../shared/sim/player.js';
import ARMAS from '../../shared/armas.js';
import TIRO from '../../shared/sim/tiro.js';
import { WEAP, WEAPON_IDS, weaponIndex, penOf } from './data.js';

const { stepPlayer, newPlayerState, eyeOf, aimDir, visPoints, MOVE } = PLAYER;
import { AntiCheat } from './anticheat.js';

export const MODE_RULES = Object.freeze({
  tdm: { max: 10, teams: true, min: 2, scoreLimit: 50 },
  dm: { max: 8, teams: false, min: 2, scoreLimit: 25 },
  bomba: { max: 10, teams: true, min: 2, scoreLimit: 50 },   // regras da bomba ainda não foram para o servidor (etapa 2)
  mmb: { max: 10, teams: true, min: 2, scoreLimit: 50 },
  x1: { max: 2, teams: false, min: 2, scoreLimit: 10 },
  ffa6: { max: 6, teams: false, min: 2, scoreLimit: 20 },
});

const HISTORY = 32;          // passos guardados para voltar no tempo (~1 s a 30/s)
const MAX_REWIND_MS = 350;   // no máximo volta 350 ms = 100 ms de interpolação do jogo + até ~200 ms de ping + folga da fila (ping maior leva desvantagem, não o alvo)
const VIS_GRACE_S = .5;      // continua mandando o inimigo por 0,5 s depois de sumir da vista (evita piscar)
const VIS_MAX_DIST = 160;
const MAX_QUEUE = 12;        // entradas guardadas por jogador
const CREDIT_TICK = 1.02;    // cada passo libera ~1 entrada (2% de folga para o relógio do celular); acelerar o jogo não adianta
const CREDIT_MAX = 4;
const STARVE_TICKS = 6;      // sem entrada por 0,2 s (travou/caiu): o servidor segue a gravidade sozinho
const SWAP_S = .2;           // trocar de arma (o jogo leva 0,35-0,5 s; o servidor é um pouco mais tolerante)
// modos com o "tiro do Plante a Bomba" (o mesmo bombStyle() do jogo): espalhamento e pulo diferentes
const BOMB_STYLE = ['bomba', 'mmb', 'x1', 'ffa6'];
const RESPAWN_S = 3;
const COUNTDOWN_S = 5;
const RESULTS_S = 10;
const HEAR_DIST = 45;        // quem está perto escuta o tiro (recebe só a direção aproximada)
const HEAR_QUIET = 12;       // arma silenciada: só escuta quem está bem perto

let roomSeq = 0;

export class Room {
  /**
   * @param {{id?:string, code?:string, mode:string, map:string, world:import('../../shared/sim/world.js').World, tickRate?:number, matchSeconds?:number, snapshotEvery?:number, visEvery?:number, rng?:()=>number}} o
   */
  constructor(o) {
    this.id = o.id || 'r' + (++roomSeq);
    this.code = o.code || '';
    this.mode = o.mode; this.map = o.map; this.world = o.world;
    this.rules = MODE_RULES[o.mode] || MODE_RULES.tdm;
    // RANQUEADA: lista de jogadores fechada pelo matchmaker (ninguém entra por código), regras próprias e relatório no fim
    /** @type {null|{fila:string, modo:string, id:string, time:Map<string,number>, scoreLimit:number, seconds:number, graceS?:number, startS?:number, onEnd:(rel:any)=>void, onClose?:(room:Room)=>void, servidor?:string, mesmoAdv?:number, aparelho?:Map<string,string>}} */
    this.rk = o.ranked || null;
    if (this.rk) this.rules = { ...this.rules, max: this.rk.time.size, min: this.rk.time.size, scoreLimit: this.rk.scoreLimit, teams: this.rk.modo === 'time' };
    this.max = this.rules.max;
    this.tickRate = o.tickRate || 30; this.dt = 1 / this.tickRate;
    this.matchSeconds = this.rk ? this.rk.seconds : (o.matchSeconds ?? 600);
    this.rkStats = new Map(); this.rkFora = new Map(); this.rkAband = new Map(); this.rkFim = null; this.rkProrrog = 0; this.rkJogou = 0;
    this.snapshotEvery = o.snapshotEvery || 1; this.visEvery = o.visEvery || 3;
    // fotos por segundo (ex.: 20 com 30 passos/s): manda quando muda o "quadro" de 1/snapRate s
    this.snapRate = o.snapRate || 0;
    this.bombStyle = BOMB_STYLE.includes(o.mode);
    this.moveOpt = { jumpMul: this.bombStyle ? MOVE.bombJump : 1 };
    this.freeWeapons = o.freeWeapons ?? true;   // X1/Todos contra todos e as salas do servidor: qualquer arma de bala, grátis
    this.rng = o.rng || Math.random;
    this.tick = 0; this.time = 0;
    this.state = 'waiting'; this.stateT = 0; this.timeLeft = 0;
    /** @type {Map<number, any>} */
    this.players = new Map();
    this.score = [0, 0];
    this.history = new Array(HISTORY);
    this.emptySince = Date.now();
    this.events = [];
    this.stats = { rays: 0, shots: 0 };
  }

  get count() { return this.players.size; }
  get full() { return this.players.size >= this.max; }
  get joinable() { return !this.full && this.state !== 'closed'; }

  freeId() { for (let i = 1; i < 255; i++) if (!this.players.has(i)) return i; return -1; }

  /** põe um jogador na sala. p precisa ter send(data) e userId, name. */
  add(p) {
    if (this.full) return false;
    if (this.rk && (!this.rk.time.has(p.userId) || this.rkAband.has(p.userId) || this.rkFim || [...this.players.values()].some(q => q.userId === p.userId))) return false;
    const id = this.freeId(); if (id < 0) return false;
    let team = 0;
    if (this.rk && this.rules.teams) team = /** @type {number} */ (this.rk.time.get(p.userId));
    else if (this.rules.teams) { const n = [0, 0]; for (const q of this.players.values()) n[q.team]++; team = n[0] <= n[1] ? 0 : 1; } else team = id;
    Object.assign(p, {
      id, team, room: this, st: newPlayerState(), inputs: [], lastInput: null, lastSeq: -1, doneSeq: -1, lastButtons: 0,
      hp: 100, armor: 0, helmet: false, weapon: p.weapon && WEAP[p.weapon] ? p.weapon : 'rifle', mag: 0, reloadT: 0, fireCd: 0, burstN: 0,
      deadT: 0, kills: 0, deaths: 0, dano: 0, baselines: new Map(), ackTick: 0, visUntil: new Map(), visible: new Set(),
      ac: p.ac || new AntiCheat(p), floodT: 0, credit: 2, starve: 0, mags: new Map(), sf: { spray: 0, lastShot: -9 },
    });
    p.mag = WEAP[p.weapon].mag || 30;
    if (this.rk) { const v = this.rkStats.get(p.userId); if (v) { p.kills = v.kills; p.deaths = v.deaths; p.dano = v.dano; } this.rkFora.delete(p.userId); p.rkTime = this.rk.time.get(p.userId); }
    this.players.set(id, p);
    this.spawn(p);
    // voltou depois de cair (ranqueada, até 90 s): continua onde estava, com a vida que tinha (sair não cura nem teletransporta)
    if (this.rk) { const v = this.rkStats.get(p.userId); if (v && v.st && v.st.alive && this.state === 'playing') { Object.assign(p.st, v.st); p.hp = v.hp; if (WEAP[v.weapon]) { p.weapon = v.weapon; p.mag = v.mag; } } }
    p.send(JSON.stringify({ t: 'joined', room: this.id, code: this.code, mode: this.mode, map: this.map, you: id, team, tick: this.tick, tickRate: this.tickRate, st: this.state }));
    this.broadcast({ t: 'roster', l: this.roster() });
    if (this.state === 'waiting' && this.players.size >= this.rules.min) this.setState('countdown');
    return true;
  }

  remove(p) {
    if (!this.players.delete(p.id)) return;
    p.room = null;
    if (this.rk) { this.rkStats.set(p.userId, { kills: p.kills, deaths: p.deaths, dano: p.dano, name: p.name, st: { ...p.st }, hp: p.hp, weapon: p.weapon, mag: p.mag }); if (!this.rkFim) this.rkFora.set(p.userId, this.time); }
    this.broadcast({ t: 'roster', l: this.roster() });
    if (this.rk) { if (this.players.size === 0) this.emptySince = Date.now(); return; }
    if (this.players.size === 0) { this.emptySince = Date.now(); this.setState('waiting'); }
    else if (this.players.size < this.rules.min && this.state === 'countdown') this.setState('waiting');
  }

  roster() { return [...this.players.values()].map(p => ({ id: p.id, n: p.name, tm: p.team, k: p.kills, d: p.deaths, g: p.guest ? 1 : 0, ...(p.ch ? { ch: p.ch } : {}) })); }

  spawn(p) {
    const w = this.world, tm = this.rk ? p.rkTime : p.team;   // ranqueada: cada lado nasce sempre no seu canto
    let s, jit = 1.5;
    if (!this.rules.teams && w.area && w.spawns.length > 1) { s = this.arenaSpawn(p); jit = 0; }   // X1 / Todos contra todos: longe e fora da vista
    else {
      const list = (this.rules.teams || this.rk) && w.tspawns[tm] && w.tspawns[tm].length ? w.tspawns[tm] : w.spawns;
      s = list[Math.floor(this.rng() * list.length)] || { x: 0, y: 0, z: 0 };
    }
    const st = p.st; st.x = s.x + (this.rng() - .5) * jit; st.y = s.y || 0; st.z = s.z + (this.rng() - .5) * jit; st.vy = 0; st.alive = true; st.ground = false;
    p.credit = 2; p.starve = 0; p.sf.spray = 0;
    st.y = Math.max(st.y, w.groundAt(st.x, st.z, st.y + 2, MOVE.footR));
    p.hp = 100; p.reloadT = 0; p.fireCd = 0; p.mag = (WEAP[p.weapon] || WEAP.rifle).mag || 30; p.deadT = 0; p.mags.clear();
  }

  /** o mesmo pickSpawn() do jogo no X1: o ponto mais longe dos inimigos vivos, e nunca à vista deles (sorteia entre os 2 melhores) */
  arenaSpawn(p) {
    const w = this.world, others = [...this.players.values()].filter(o => o !== p && o.st.alive && this.enemies(p, o));
    if (!others.length) return w.spawns[Math.floor(this.rng() * w.spawns.length)];
    const sc = w.spawns.map(sp => {
      const e = { x: sp.x, y: (sp.y || 0) + 1.5, z: sp.z }; let md = 1e9, seen = false;
      for (const o of others) { const d = Math.hypot(sp.x - o.st.x, ((sp.y || 0) - o.st.y) * 1.5, sp.z - o.st.z); md = Math.min(md, d); if (!seen && w.los(e, { x: o.st.x, y: o.st.y + 1.5, z: o.st.z })) seen = true; }
      return { sp, s: Math.min(md, 70) - (seen ? 100 : 0) };
    }).sort((a, b) => b.s - a.s);
    return sc[Math.floor(this.rng() * Math.min(2, sc.length))].sp;
  }

  setState(s) {
    this.state = s; this.stateT = 0;
    if (s === 'playing') { this.timeLeft = this.matchSeconds; this.score = [0, 0]; for (const p of this.players.values()) { p.kills = 0; p.deaths = 0; this.spawn(p); } }
    this.broadcast({ t: 'room', st: s, tl: Math.round(this.timeLeft), sc: this.score });
  }

  /** entrada já decodificada (protocol.decodeInput) de um jogador */
  queueInput(p, inp) {
    // número de sequência precisa andar para frente (com volta em 65535)
    if (p.lastSeq >= 0) { const d = (inp.seq - p.lastSeq + 65536) & 0xffff; if (d === 0 || d > 30000) return false; }
    p.lastSeq = inp.seq;
    if (inp.ackTick && p.baselines.has(inp.ackTick)) p.ackTick = inp.ackTick;
    if (p.inputs.length >= MAX_QUEUE) { p.inputs.shift(); p.ac.flag('input_flood', .2); }
    p.inputs.push(inp);
    return true;
  }

  step() {
    this.tick++; this.time += this.dt; this.stateT += this.dt;
    this.lifecycle();
    const hist = new Map();
    for (const p of this.players.values()) {
      // cada entrada do jogador é UM passo de movimento, igual à previsão do jogo (assim os dois chegam no mesmo lugar).
      // "crédito": ~1 entrada por passo (até 3 de uma vez para pôr em dia quem atrasou); mandar mais rápido não acelera ninguém.
      p.credit = Math.min(CREDIT_MAX, p.credit + CREDIT_TICK);
      // fila curta: 1 por passo (movimento liso mesmo se o celular manda em rajadas); fila maior: 2 ou 3 para pôr em dia
      // (a fila fica em 1-2 entradas: no máximo ~33 ms a mais de atraso)
      const q = p.inputs.length;
      let n = Math.min(q >= 6 ? 3 : q >= 3 ? 2 : q ? 1 : 0, Math.floor(p.credit));
      if (n === 0) {
        // sem entrada por um tempo (conexão travou): fica parado, mas a gravidade continua (ninguém fica pendurado no ar)
        if (++p.starve > STARVE_TICKS && p.lastInput) this.apply(p, { ...p.lastInput, mx: 0, mz: 0, buttons: p.lastInput.buttons & (BTN.CROUCH | BTN.PRONE) }, false);
      } else { p.starve = 0; p.credit -= n; while (n--) this.apply(p, p.inputs.shift(), true); }
      if (!p.st.alive) { p.deadT += this.dt; if (p.deadT >= RESPAWN_S && this.state !== 'ended') this.spawn(p); }
      const s = p.st; hist.set(p.id, { x: s.x, y: s.y, z: s.z, yaw: s.yaw, stance: s.stance, alive: s.alive });
    }
    this.history[this.tick % HISTORY] = { tick: this.tick, pos: hist };
    this.updateVisibility(this.tick % this.visEvery);   // cada passo confere 1/visEvery dos jogadores (carga espalhada)
    if (this.snapRate ? Math.floor(this.tick * this.snapRate / this.tickRate) !== Math.floor((this.tick - 1) * this.snapRate / this.tickRate) : this.tick % this.snapshotEvery === 0) this.sendSnapshots();
    if (this.events.length) this.flushEvents();
  }

  lifecycle() {
    if (this.rk) return this.rkLifecycle();
    if (this.state === 'countdown' && this.stateT >= COUNTDOWN_S) this.setState('playing');
    else if (this.state === 'playing') {
      this.timeLeft -= this.dt;
      const top = this.rules.teams ? Math.max(...this.score) : Math.max(0, ...[...this.players.values()].map(p => p.kills));
      if (this.timeLeft <= 0 || top >= this.rules.scoreLimit) this.setState('ended');
      else if (this.tick % (this.tickRate * 5) === 0) this.broadcast({ t: 'room', st: 'playing', tl: Math.round(this.timeLeft), sc: this.score });
    } else if (this.state === 'ended' && this.stateT >= RESULTS_S) this.setState(this.players.size >= this.rules.min ? 'countdown' : 'waiting');
  }

  apply(p, inp, fresh) {
    p.lastInput = inp;
    if (fresh) { p.doneSeq = inp.seq; p.ac.onAim(this.tick, inp.yaw, inp.pitch); this.trocaArma(p, inp.weapon); }
    // a arma com as diferenças do lado do personagem (soldado x alienígena: shared/armas.js SIDE), igual no jogo
    const W = ARMAS.weapFor(WEAP[p.weapon] || WEAP.rifle, WEAP[p.weapon] ? p.weapon : 'rifle', ARMAS.sideOfChar(p.ch));
    stepPlayer(p.st, inp, this.dt, this.world, W, this.moveOpt);
    if (p.fireCd > 0) p.fireCd -= this.dt;
    if (p.reloadT > 0) { p.reloadT -= this.dt; if (p.reloadT <= 0) p.mag = W.mag || 30; }
    if (!p.st.alive) return;
    if (inp.buttons & BTN.RELOAD && p.reloadT <= 0 && p.mag < (W.mag || 30)) p.reloadT = W.reload || 1.5;
    const edge = (inp.buttons & BTN.FIRE) && !(p.lastButtons & BTN.FIRE);
    if (fresh && inp.buttons & BTN.FIRE && this.state !== 'ended') {
      if (p.mag <= 0) { if (p.reloadT <= 0) p.reloadT = W.reload || 1.5; }
      // tolerância de 1 passo (o jogo atira no quadro, o servidor no passo); a média de tiros por segundo continua a da arma
      else if (p.reloadT <= 0 && p.fireCd <= this.dt && (!W.semi || edge || p.burstN > 0)) this.fire(p, inp, W);
    }
    if (p.fireCd < -this.dt) p.fireCd = -this.dt;
    p.lastButtons = inp.buttons;
  }

  /** troca de arma pelo número que vem na entrada (só armas de bala; projéteis e corpo a corpo ainda não estão no servidor) */
  trocaArma(p, idx) {
    if (!this.freeWeapons || idx == null || idx >= WEAPON_IDS.length) return;
    const k = WEAPON_IDS[idx];
    if (k === p.weapon || !WEAP[k] || WEAP[k].proj || WEAP[k].flame) return;
    p.mags.set(p.weapon, p.mag);
    p.weapon = k; const W = WEAP[k];
    p.mag = p.mags.has(k) ? p.mags.get(k) : (W.mag || 30);
    p.reloadT = 0; p.burstN = 0; p.fireCd = Math.max(p.fireCd, SWAP_S); p.sf.spray = 0;
  }

  /** tiro instantâneo (hitscan) com volta no tempo: confere onde os alvos estavam no que o atirador VIA */
  fire(p, inp, W) {
    p.mag--; p.fireCd = Math.max(p.fireCd, -this.dt) + (W.rate || .1); p.ac.onShot(); this.stats.shots++;
    if (W.burst) { if (p.burstN <= 0) p.burstN = W.burst; p.burstN--; if (p.burstN <= 0) p.fireCd = W.burstCd || .3; }
    const maxBack = Math.round(MAX_REWIND_MS / 1000 * this.tickRate);
    let vt = inp.viewTick;
    if (vt > this.tick) { p.ac.flag('future_view', .5); vt = this.tick; }
    if (vt < this.tick - maxBack) vt = this.tick - maxBack;
    const h = this.history[vt % HISTORY];
    const past = h && h.tick === vt ? h.pos : null;
    const o = eyeOf(p.st), base = aimDir(inp.yaw, inp.pitch);
    // o servidor sorteia o espalhamento ("sem recuo/sem espalhar" no cliente não adianta). A conta é a MESMA do jogo
    // (shared/sim/tiro.js): espalhamento por movimento/postura/mira, bagos, penetração de parede, parte do corpo e dano.
    const sf = p.sf; sf.moveAmt = p.st.moveAmt; sf.ground = p.st.ground; sf.stance = p.st.stance; sf.zoom = !!(inp.buttons & BTN.ADS);
    const sp = TIRO.shotSpread(sf, W, { bomb: this.bombStyle, time: this.tick * this.dt });
    const targets = [], refs = [];
    for (const v of this.players.values()) {
      if (v === p || !this.enemies(p, v)) continue;
      const s = past ? past.get(v.id) : null; const at = s || v.st;
      if (!at.alive) continue;
      targets.push({ pos: at, yaw: at.yaw, stance: at.stance }); refs.push(v);
    }
    const rnd = (a, b) => a + this.rng() * (b - a);
    const res = TIRO.traceShot(this.world, W, penOf(p.weapon), o, base, targets, { spread: sp.spread, climb: sp.climb, rnd, minT: 0 });
    this.stats.rays += res.pellets.length;
    for (const h of res.hits) {
      const v = refs[h.ti];
      const dmg = ARMAS.hitDamageW(v, h.dmg, h.head, W, TIRO.hitInfo(h));
      p.ac.onHit(this.tick, h.head);
      this.damage(v, dmg, p, h.head);
    }
    this.events.push({ k: 'shot', a: p.id, w: weaponIndex(p.weapon), ...(W.quiet ? { q: 1 } : {}) });   // q = silenciada (não vai para o mapa)
  }

  // ---------------- RANQUEADA ----------------
  rkLifecycle() {
    const rk = this.rk;
    if (this.state === 'waiting') {
      if (this.players.size >= this.rules.min) this.setState('countdown');
      else if (this.stateT >= (rk.startS ?? 60)) this.rkEncerrar('anulada', 'nao_vieram');   // alguém aceitou e não entrou: ninguém ganha nem perde
      return;
    }
    if (this.state === 'countdown') { if (this.stateT >= COUNTDOWN_S) { this.setState('playing'); this.rkJogou = 0; } return; }
    if (this.state === 'ended') { if (this.stateT >= RESULTS_S && this.state !== 'closed') { this.state = 'closed'; rk.onClose?.(this); } return; }
    if (this.state !== 'playing') return;
    this.rkJogou += this.dt; this.timeLeft -= this.dt;
    // desconectou: 90 s para voltar; depois é abandono
    for (const [uid, t] of this.rkFora) if (this.time - t >= (rk.graceS ?? 90)) { this.rkFora.delete(uid); this.rkAband.set(uid, { cedo: this.rkJogou < this.matchSeconds / 2 }); }
    const vivos = uid => !this.rkAband.has(uid);
    const uids = [...rk.time.keys()];
    if (rk.modo === 'x1' || rk.modo === 'tct') {
      const ficaram = uids.filter(vivos);
      if (ficaram.length <= 1 && this.rkAband.size) return this.rkEncerrar(rk.modo === 'x1' ? (rk.time.get(ficaram[0]) === 0 ? 'a' : 'b') : 'tct', 'abandono');
    } else {
      for (const tm of [0, 1]) if (!uids.some(u => rk.time.get(u) === tm && vivos(u))) return this.rkEncerrar(tm === 0 ? 'b' : 'a', 'abandono');
    }
    if (this.rkProrrog > 0) {   // X1 empatado no tempo: próximo abate vence (60 s), senão empate
      this.rkProrrog -= this.dt;
      if (this.rkProrrogAbate) return this.rkEncerrar(this.rkProrrogAbate.rkTime === 0 ? 'a' : 'b', 'prorrogacao');
      if (this.rkProrrog <= 0) return this.rkEncerrar('empate', 'tempo');
      return;
    }
    const pts = this.rkPontos();
    if (rk.modo === 'x1') {
      const [a, b] = [0, 1].map(tm => pts.filter(x => x.time === tm).reduce((s, x) => s + x.kills, 0));
      if (a >= this.rules.scoreLimit || b >= this.rules.scoreLimit) return this.rkEncerrar(a > b ? 'a' : 'b', 'placar');
      if (this.timeLeft <= 0) { if (a !== b) return this.rkEncerrar(a > b ? 'a' : 'b', 'tempo'); this.rkProrrog = 60; this.rkProrrogAbate = null; this.broadcast({ t: 'rk_prorrogacao', s: 60 }); }
    } else if (rk.modo === 'tct') {
      if (pts.some(x => x.kills >= this.rules.scoreLimit) || this.timeLeft <= 0) return this.rkEncerrar('tct', this.timeLeft <= 0 ? 'tempo' : 'placar');
    } else {
      if (this.score[0] >= this.rules.scoreLimit || this.score[1] >= this.rules.scoreLimit || this.timeLeft <= 0)
        return this.rkEncerrar(this.score[0] > this.score[1] ? 'a' : this.score[1] > this.score[0] ? 'b' : 'empate', 'placar');
    }
    if (this.tick % (this.tickRate * 5) === 0) this.broadcast({ t: 'room', st: 'playing', tl: Math.round(this.timeLeft), sc: this.score });
  }

  /** abates/mortes/dano de todos da lista (quem está na sala e quem saiu) */
  rkPontos() {
    const out = [];
    for (const uid of this.rk.time.keys()) {
      const p = [...this.players.values()].find(q => q.userId === uid);
      const v = p ? { kills: p.kills, deaths: p.deaths, dano: p.dano } : (this.rkStats.get(uid) || { kills: 0, deaths: 0, dano: 0 });
      out.push({ uid, time: this.rk.time.get(uid), ...v });
    }
    return out;
  }

  /** X1: desistir depois de 60 s = derrota normal; antes = abandono */
  rkDesistir(p) {
    if (!this.rk || this.rk.modo !== 'x1' || this.state !== 'playing') return false;
    if (this.rkJogou < 60) this.rkAband.set(p.userId, { cedo: true });
    this.rkEncerrar(p.rkTime === 0 ? 'b' : 'a', 'desistiu');
    return true;
  }

  rkEncerrar(vencedor, motivo) {
    if (this.rkFim) return;
    const rk = this.rk, pts = this.rkPontos();
    const rel = {
      id: rk.id, fila: rk.fila, modo: rk.modo, formato: rk.modo === 'x1' ? '1x1' : rk.modo === 'tct' ? 'ffa' + pts.length : (pts.length / 2) + 'x' + (pts.length / 2),
      mapa: this.map, servidor: rk.servidor || 'local', vencedor: vencedor === 'tct' ? undefined : vencedor, duracaoS: Math.round(this.rkJogou), motivo,
      placar: rk.modo === 'time' ? { a: this.score[0], b: this.score[1] } : Object.fromEntries(pts.map(x => [x.uid, x.kills])),
      jogadores: pts.map(x => ({
        id: x.uid, time: x.time, pontos: x.kills, stats: { abates: x.kills, mortes: x.deaths, dano: Math.round(x.dano), assistencias: 0 },
        abandonou: this.rkAband.has(x.uid), abandonoCedo: !!(this.rkAband.get(x.uid) || {}).cedo, mesmoAdv: rk.mesmoAdv || 1,
        aparelho: rk.aparelho ? rk.aparelho.get(x.uid) : undefined,
      })),
    };
    this.rkFim = rel;
    if (this.state === 'playing' || this.state === 'countdown') this.setState('ended'); else { this.state = 'ended'; this.stateT = 0; }
    this.broadcast({ t: 'rk_fim', vencedor: rel.vencedor || null, motivo, placar: rel.placar, duracaoS: rel.duracaoS });
    rk.onEnd(rel);
  }

  enemies(a, b) { return this.rules.teams ? a.team !== b.team : a !== b; }

  damage(v, dmg, by, head) {
    if (!v.st.alive) return;
    if (this.state === 'playing') by.dano += Math.min(dmg, Math.max(0, v.hp));
    v.hp -= dmg;
    by.send(JSON.stringify({ t: 'hit', v: v.id, d: Math.round(dmg), hd: head ? 1 : 0 }));
    v.send(JSON.stringify({ t: 'hurt', by: by.id, d: Math.round(dmg), hp: Math.max(0, Math.round(v.hp)) }));
    if (v.hp <= 0) {
      v.hp = 0; v.st.alive = false; v.deadT = 0; v.deaths++;
      if (this.state === 'playing') { by.kills++; if (this.rules.teams) this.score[by.team]++; if (this.rk && this.rkProrrog > 0) this.rkProrrogAbate = by; }
      this.events.push({ k: 'kill', a: by.id, v: v.id, hd: head ? 1 : 0, w: weaponIndex(by.weapon) });
    }
  }

  /** anti-wallhack: decide quem cada jogador pode ver. Inimigo fora da vista nunca é enviado. */
  updateVisibility(phase = 0) {
    const graceT = Math.round(VIS_GRACE_S * this.tickRate);
    const list = [...this.players.values()];
    for (const a of list) {
      if (a.id % this.visEvery !== phase) continue;
      const eye = eyeOf(a.st);
      // olho um pouco para os lados: quem está prestes a aparecer numa quina já chega antes (menos "vantagem de quem espia")
      const rx = Math.cos(a.st.yaw) * .6, rz = -Math.sin(a.st.yaw) * .6;
      const eyes = [eye, { x: eye.x + rx, y: eye.y, z: eye.z + rz }, { x: eye.x - rx, y: eye.y, z: eye.z - rz }];
      for (const b of list) {
        if (a === b) continue;
        if (!this.enemies(a, b)) { a.visUntil.set(b.id, this.tick + graceT); continue; }
        const dx = b.st.x - a.st.x, dz = b.st.z - a.st.z;
        if (dx * dx + dz * dz > VIS_MAX_DIST * VIS_MAX_DIST) continue;
        let seen = false;
        outer: for (const e of eyes) for (const q of visPoints(b.st)) { this.stats.rays++; if (this.world.los(e, q)) { seen = true; break outer; } }
        if (seen) a.visUntil.set(b.id, this.tick + graceT);
      }
    }
    for (const a of list) {
      a.visible.clear();
      for (const [id, until] of a.visUntil) { if (until >= this.tick && this.players.has(id)) a.visible.add(id); else a.visUntil.delete(id); }
    }
  }

  flagsOf(p) {
    const s = p.st; let f = 0;
    if (s.alive) f |= EFLAG.ALIVE; if (s.stance === 1) f |= EFLAG.CROUCH; if (s.stance === 2) f |= EFLAG.PRONE;
    if (p.reloadT > 0) f |= EFLAG.RELOAD; if (this.rules.teams && p.team === 1) f |= EFLAG.TEAM_B; if (s.ground) f |= EFLAG.GROUND;
    if (p.fireCd > 0) f |= EFLAG.FIRING;
    return f;
  }

  /** foto do mundo para cada jogador: só quem ele vê, e só o que mudou desde a última foto que ele confirmou */
  sendSnapshots() {
    const qs = new Map();
    for (const p of this.players.values()) qs.set(p.id, quantize({ id: p.id, x: p.st.x, y: p.st.y, z: p.st.z, yaw: p.st.yaw, pitch: p.st.pitch, hp: p.hp, flags: this.flagsOf(p), weap: weaponIndex(p.weapon) }));
    for (const p of this.players.values()) {
      const base = p.ackTick ? p.baselines.get(p.ackTick) : null;
      const cur = new Map(), ents = [], gone = [];
      for (const id of p.visible) {
        const q = qs.get(id); if (!q) continue;
        cur.set(id, q);
        const mask = diffMask(base ? base.get(id) : null, q);
        if (mask) ents.push({ q, mask });
      }
      if (base) for (const id of base.keys()) if (!cur.has(id)) gone.push(id);
      const buf = encodeSnapshot({ tick: this.tick, baseTick: base ? p.ackTick : 0, lastSeq: p.doneSeq >= 0 ? p.doneSeq : 0xffff, you: { x: p.st.x, y: p.st.y, z: p.st.z, vy: p.st.vy, flags: this.flagsOf(p), hp: p.hp, ammo: p.mag }, ents, gone });
      p.baselines.set(this.tick, cur);
      for (const t of p.baselines.keys()) if (t < this.tick - 32) p.baselines.delete(t);
      p.send(buf);
    }
  }

  /** eventos: abates para todos; tiros só para quem vê o atirador (e um "barulho" aproximado para quem está perto) */
  flushEvents() {
    const all = [], shots = [];
    for (const e of this.events) (e.k === 'shot' ? shots : all).push(e);
    this.events.length = 0;
    if (all.length) this.broadcast({ t: 'ev', l: all });
    if (!shots.length) return;
    for (const p of this.players.values()) {
      const l = [];
      for (const s of shots) {
        if (s.a === p.id) continue;
        if (p.visible.has(s.a)) l.push(s);
        else { const a = this.players.get(s.a); if (!a) continue; const dx = a.st.x - p.st.x, dz = a.st.z - p.st.z; const hd = s.q ? HEAR_QUIET : HEAR_DIST; if (dx * dx + dz * dz < hd * hd) l.push({ k: 'snd', ...(s.q ? { q: 1 } : {}), dir: Math.round(Math.atan2(dx, dz) * 8 / Math.PI) }); }
      }
      if (l.length) p.send(JSON.stringify({ t: 'ev', l }));
    }
  }

  broadcast(m) { const s = JSON.stringify(m); for (const p of this.players.values()) p.send(s); }
}
