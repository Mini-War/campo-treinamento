// CÓPIA de shared/protocol.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// @ts-check
// Protocolo do servidor dedicado do Mini War (compartilhado entre o servidor Node e o jogo no navegador).
//
// Dois tipos de mensagem pelo mesmo WebSocket:
//  - TEXTO (JSON) para controle, raro: hello, join, leave, ping, chat, eventos (abates etc.).
//  - BINÁRIO para o que é frequente: entrada do jogador (30-60/s) e fotos do mundo (snapshots, 30/s).
//
// Versão: PROTOCOL_VERSION sobe quando o formato muda de um jeito que o lado antigo não entende.
// O servidor recusa um cliente de outra versão com {t:'err',code:'version'} e o jogo pede para recarregar.
//
// Este arquivo não usa nada do navegador nem do Node: só DataView/TextDecoder.

export const PROTOCOL_VERSION = 1;
export const TICK_RATE = 30;                // passos de simulação por segundo no servidor
export const SNAPSHOT_RATE = 30;            // fotos do mundo por segundo (pode ser 20 em salas cheias)
export const MAX_TEXT_BYTES = 2048;         // maior mensagem de texto aceita do cliente
export const MAX_BINARY_BYTES = 64;         // maior mensagem binária aceita do cliente
export const MAX_NAME = 20;

// ---- tipos das mensagens binárias (1º byte) ----
export const BIN = Object.freeze({
  INPUT: 0x01,       // cliente -> servidor
  SNAPSHOT: 0x10,    // servidor -> cliente
});

// ---- botões (bits) dentro de INPUT ----
export const BTN = Object.freeze({
  FIRE: 1 << 0,
  JUMP: 1 << 1,
  CROUCH: 1 << 2,
  PRONE: 1 << 3,
  RELOAD: 1 << 4,
  ADS: 1 << 5,       // mirando
  USE: 1 << 6,       // plantar/desarmar/interagir
  FLY: 1 << 7,
  SLIDE: 1 << 8,
  MELEE: 1 << 9,
  NADE: 1 << 10,
});

// ---- mensagens de texto aceitas do cliente (tudo mais é recusado) ----
// Cada campo: [tipo, obrigatório, limite]
const C2S_TEXT = {
  hello: { v: ['int', true, [1, 1000]], name: ['str', false, MAX_NAME], token: ['str', false, 4096], ch: ['str', false, 16] },   // ch = personagem (só desenho)
  join: { mode: ['enum', false, ['tdm', 'dm', 'bomba', 'mmb', 'x1', 'ffa6']], map: ['str', false, 24], room: ['str', false, 12], priv: ['bool', false, 0] },
  leave: {},
  ping: { ts: ['num', true, [0, 1e13]] },
  chat: { m: ['str', true, 120] },
  weapon: { w: ['str', true, 20] },
  // ranqueada: o cliente só pede para entrar/sair da fila e aceita a partida. NUNCA manda resultado, placar ou abate.
  rk_estado: {},
  rk_fila: { filas: ['str', true, 40], modos: ['str', false, 12], aparelho: ['str', false, 64] },
  rk_sair: {},
  rk_aceitar: { id: ['str', true, 40], ok: ['bool', true, 0] },
  rk_desistir: {},
  rk_voltar: { tk: ['str', true, 64] },   // voltar para a partida ranqueada (bilhete recebido em rk_partida)
};

/**
 * Lê e confere uma mensagem de texto do cliente. Nunca lança erro.
 * @param {string} raw
 * @returns {{ok:true,msg:any}|{ok:false,err:string}}
 */
export function parseClientText(raw) {
  if (typeof raw !== 'string') return { ok: false, err: 'type' };
  if (raw.length > MAX_TEXT_BYTES) return { ok: false, err: 'size' };
  let m;
  try { m = JSON.parse(raw); } catch { return { ok: false, err: 'json' }; }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return { ok: false, err: 'shape' };
  const spec = typeof m.t === 'string' && Object.prototype.hasOwnProperty.call(C2S_TEXT, m.t) ? C2S_TEXT[/** @type {keyof typeof C2S_TEXT} */(m.t)] : null;
  if (!spec) return { ok: false, err: 'unknown' };
  const out = { t: m.t };
  for (const k of Object.keys(m)) if (k !== 't' && !(k in spec)) return { ok: false, err: 'field:' + k };
  for (const [k, [type, req, lim]] of Object.entries(spec)) {
    const v = m[k];
    if (v === undefined || v === null) { if (req) return { ok: false, err: 'missing:' + k }; continue; }
    if (type === 'int' || type === 'num') {
      if (typeof v !== 'number' || !Number.isFinite(v)) return { ok: false, err: 'num:' + k };
      if (type === 'int' && !Number.isInteger(v)) return { ok: false, err: 'int:' + k };
      const [a, b] = /** @type {number[]} */(lim);
      if (v < a || v > b) return { ok: false, err: 'range:' + k };
    } else if (type === 'str') {
      if (typeof v !== 'string' || v.length > /** @type {number} */(lim)) return { ok: false, err: 'str:' + k };
      // sem caracteres de controle
      if (/[\u0000-\u001f\u007f]/.test(v)) return { ok: false, err: 'ctrl:' + k };
    } else if (type === 'bool') {
      if (typeof v !== 'boolean') return { ok: false, err: 'bool:' + k };
    } else if (type === 'enum') {
      if (!/** @type {string[]} */(lim).includes(v)) return { ok: false, err: 'enum:' + k };
    }
    out[k] = v;
  }
  return { ok: true, msg: out };
}

// ================= INPUT (cliente -> servidor), 20 bytes =================
// u8 tipo | u16 seq | u32 ackTick | u32 viewTick | u16 botões | i8 mx | i8 mz | u16 yaw | i16 pitch | u8 arma
// mx/mz: -127..127 = direção do analógico/teclado (local, antes de girar pelo yaw)
// ackTick: última foto recebida (para o servidor mandar só a diferença)
// viewTick: tick que o jogador está VENDO dos outros (para o servidor voltar no tempo e conferir o tiro)
export const INPUT_BYTES = 20;
const TAU = Math.PI * 2;

/** @param {{seq:number,ackTick:number,viewTick:number,buttons:number,mx:number,mz:number,yaw:number,pitch:number,weapon:number}} i */
export function encodeInput(i) {
  const b = new ArrayBuffer(INPUT_BYTES), v = new DataView(b);
  v.setUint8(0, BIN.INPUT);
  v.setUint16(1, i.seq & 0xffff);
  v.setUint32(3, i.ackTick >>> 0);
  v.setUint32(7, i.viewTick >>> 0);
  v.setUint16(11, i.buttons & 0xffff);
  v.setInt8(13, clampI(Math.round(i.mx * 127), -127, 127));
  v.setInt8(14, clampI(Math.round(i.mz * 127), -127, 127));
  const y = ((i.yaw % TAU) + TAU) % TAU;
  v.setUint16(15, Math.round(y / TAU * 65535));
  v.setInt16(17, clampI(Math.round(i.pitch / (Math.PI / 2) * 32767), -32767, 32767));
  v.setUint8(19, i.weapon & 0xff);
  return b;
}

/**
 * Lê uma entrada binária. Devolve null se estiver malformada (tamanho errado, número fora do limite).
 * @param {ArrayBuffer|Uint8Array} buf
 */
export function decodeInput(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (u8.byteLength !== INPUT_BYTES || u8[0] !== BIN.INPUT) return null;
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const mx = v.getInt8(13), mz = v.getInt8(14), pr = v.getInt16(17);
  if (mx < -127 || mz < -127 || pr < -32767) return null;
  const buttons = v.getUint16(11);
  if (buttons >= 1 << 11) return null;   // bits desconhecidos
  return {
    seq: v.getUint16(1),
    ackTick: v.getUint32(3),
    viewTick: v.getUint32(7),
    buttons,
    mx: mx / 127,
    mz: mz / 127,
    yaw: v.getUint16(15) / 65535 * TAU,
    pitch: pr / 32767 * (Math.PI / 2),
    weapon: v.getUint8(19),
  };
}

// ================= SNAPSHOT (servidor -> cliente) =================
// Cabeçalho: u8 tipo | u32 tick | u32 baseTick (0 = completa) | u16 lastSeq | bloco "você" | u8 n | n entidades
// Bloco "você" (sempre completo, para a previsão do cliente corrigir): f32 x,y,z,vy | u8 flags | u8 hp | u8 ammo
// Entidade: u8 id | u8 máscara | campos presentes na máscara
//   F.POS  -> 3× i16 (1/32 m: alcança ±1024 m)
//   F.ANG  -> u16 yaw, i8 pitch
//   F.HP   -> u8
//   F.FLAGS-> u8 (vivo, agachado, deitado, voando, recarregando, time B...)
//   F.WEAP -> u8
//   F.GONE -> saiu da visão ou da sala (sem outros campos)
// Só vão as entidades que este jogador PODE ver (o servidor esconde quem está atrás de parede).
// Só vão os campos que mudaram desde a foto que o cliente confirmou (ackTick).
export const F = Object.freeze({ POS: 1, ANG: 2, HP: 4, FLAGS: 8, WEAP: 16, GONE: 128 });
export const EFLAG = Object.freeze({ ALIVE: 1, CROUCH: 2, PRONE: 4, FLY: 8, RELOAD: 16, TEAM_B: 32, GROUND: 64, FIRING: 128 });
const POS_Q = 32;

/** estado de uma entidade já quantizado (o que o cliente vai ver) */
export function quantize(e) {
  return {
    id: e.id,
    x: clampI(Math.round(e.x * POS_Q), -32767, 32767),
    y: clampI(Math.round(e.y * POS_Q), -32767, 32767),
    z: clampI(Math.round(e.z * POS_Q), -32767, 32767),
    yaw: Math.round((((e.yaw % TAU) + TAU) % TAU) / TAU * 65535),
    pitch: clampI(Math.round(e.pitch / (Math.PI / 2) * 127), -127, 127),
    hp: clampI(Math.round(e.hp), 0, 255),
    flags: e.flags & 0xff,
    weap: e.weap & 0xff,
  };
}

/** máscara de campos que mudaram entre a base (ou null) e o estado atual */
export function diffMask(base, q) {
  if (!base) return F.POS | F.ANG | F.HP | F.FLAGS | F.WEAP;
  let m = 0;
  if (base.x !== q.x || base.y !== q.y || base.z !== q.z) m |= F.POS;
  if (base.yaw !== q.yaw || base.pitch !== q.pitch) m |= F.ANG;
  if (base.hp !== q.hp) m |= F.HP;
  if (base.flags !== q.flags) m |= F.FLAGS;
  if (base.weap !== q.weap) m |= F.WEAP;
  return m;
}

const FIELD_BYTES = { [F.POS]: 6, [F.ANG]: 3, [F.HP]: 1, [F.FLAGS]: 1, [F.WEAP]: 1 };
function entBytes(m) { let n = 2; for (const k in FIELD_BYTES) if (m & +k) n += FIELD_BYTES[k]; return n; }

/**
 * Monta uma foto binária.
 * @param {{tick:number,baseTick:number,lastSeq:number,you:{x:number,y:number,z:number,vy:number,flags:number,hp:number,ammo:number},ents:{q:any,mask:number}[],gone:number[]}} s
 */
export function encodeSnapshot(s) {
  let n = 1 + 4 + 4 + 2 + 19 + 1;
  for (const e of s.ents) n += entBytes(e.mask);
  n += s.gone.length * 2;
  const b = new ArrayBuffer(n), v = new DataView(b);
  let o = 0;
  v.setUint8(o, BIN.SNAPSHOT); o += 1;
  v.setUint32(o, s.tick >>> 0); o += 4;
  v.setUint32(o, s.baseTick >>> 0); o += 4;
  v.setUint16(o, s.lastSeq & 0xffff); o += 2;
  v.setFloat32(o, s.you.x); v.setFloat32(o + 4, s.you.y); v.setFloat32(o + 8, s.you.z); v.setFloat32(o + 12, s.you.vy); o += 16;
  v.setUint8(o++, s.you.flags & 0xff); v.setUint8(o++, clampI(Math.round(s.you.hp), 0, 255)); v.setUint8(o++, clampI(s.you.ammo, 0, 255));
  const count = s.ents.length + s.gone.length;
  if (count > 255) throw new Error('muitas entidades');
  v.setUint8(o++, count);
  for (const { q, mask } of s.ents) {
    v.setUint8(o++, q.id); v.setUint8(o++, mask);
    if (mask & F.POS) { v.setInt16(o, q.x); v.setInt16(o + 2, q.y); v.setInt16(o + 4, q.z); o += 6; }
    if (mask & F.ANG) { v.setUint16(o, q.yaw); v.setInt8(o + 2, q.pitch); o += 3; }
    if (mask & F.HP) v.setUint8(o++, q.hp);
    if (mask & F.FLAGS) v.setUint8(o++, q.flags);
    if (mask & F.WEAP) v.setUint8(o++, q.weap);
  }
  for (const id of s.gone) { v.setUint8(o++, id); v.setUint8(o++, F.GONE); }
  return b;
}

/**
 * Lê uma foto e aplica sobre a base que o cliente guardou (Map id -> estado quantizado).
 * Devolve {tick, baseTick, lastSeq, you, ents: Map} ou null se malformada.
 * @param {ArrayBuffer|Uint8Array} buf
 * @param {Map<number,any>|null} base
 */
export function decodeSnapshot(buf, base) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (u8.byteLength < 31 || u8[0] !== BIN.SNAPSHOT) return null;
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let o = 1;
  const tick = v.getUint32(o); o += 4;
  const baseTick = v.getUint32(o); o += 4;
  const lastSeq = v.getUint16(o); o += 2;
  const you = { x: v.getFloat32(o), y: v.getFloat32(o + 4), z: v.getFloat32(o + 8), vy: v.getFloat32(o + 12), flags: v.getUint8(o + 16), hp: v.getUint8(o + 17), ammo: v.getUint8(o + 18) }; o += 19;
  const n = v.getUint8(o++);
  const ents = new Map();
  if (baseTick && base) for (const [id, q] of base) ents.set(id, { ...q });
  for (let i = 0; i < n; i++) {
    if (o + 2 > u8.byteLength) return null;
    const id = v.getUint8(o++), mask = v.getUint8(o++);
    if (mask & F.GONE) { ents.delete(id); continue; }
    if (o + entBytes(mask) - 2 > u8.byteLength) return null;
    const q = ents.get(id) || { id, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, hp: 0, flags: 0, weap: 0 };
    if (mask & F.POS) { q.x = v.getInt16(o); q.y = v.getInt16(o + 2); q.z = v.getInt16(o + 4); o += 6; }
    if (mask & F.ANG) { q.yaw = v.getUint16(o); q.pitch = v.getInt8(o + 2); o += 3; }
    if (mask & F.HP) q.hp = v.getUint8(o++);
    if (mask & F.FLAGS) q.flags = v.getUint8(o++);
    if (mask & F.WEAP) q.weap = v.getUint8(o++);
    ents.set(id, q);
  }
  return { tick, baseTick, lastSeq, you, ents };
}

/** converte o estado quantizado de volta para metros/radianos (para desenhar) */
export function dequantize(q) {
  return { id: q.id, x: q.x / POS_Q, y: q.y / POS_Q, z: q.z / POS_Q, yaw: q.yaw / 65535 * TAU, pitch: q.pitch / 127 * (Math.PI / 2), hp: q.hp, flags: q.flags, weap: q.weap };
}

function clampI(v, a, b) { return v < a ? a : v > b ? b : v; }
