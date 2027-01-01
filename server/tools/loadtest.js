// Teste de carga: conecta N jogadores falsos em M salas e mede o servidor.
//   node tools/loadtest.js --url ws://localhost:8080/ws --rooms 30 --per 6 --secs 60 --mode tdm --map praia
// Cada robô anda, vira, mira no inimigo mais perto que o servidor deixou ele ver e atira.
// No fim mostra: CPU e memória do servidor (pelo /health), tempo do passo, bytes por jogador, fotos por segundo, ping.
import WebSocket from 'ws';
import { PROTOCOL_VERSION, BTN, encodeInput, decodeSnapshot, dequantize } from '../../shared/protocol.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const URL_ = arg('url', 'ws://localhost:8080/ws');
const ROOMS = +arg('rooms', 30), PER = +arg('per', 6), SECS = +arg('secs', 60), MODE = arg('mode', 'tdm');
const MAPS = arg('map', 'praia').split(',');
const HEALTH = URL_.replace(/^ws/, 'http').replace(/\/ws$/, '/health');

const bots = [];
const T0 = Date.now();
let decodeErr = 0, kills = 0, hits = 0, errors = {};

function mkBot(i, roomIdx, code) {
  return new Promise(res => {
    const b = { i, roomIdx, ws: new WebSocket(URL_), seq: 0, tick: 0, base: new Map(), you: null, ents: new Map(), bytes: 0, snaps: 0, rtt: [], code: '', id: 0,
      walk: { wx: 0, wz: 1, t: 0 }, yaw: Math.random() * 6.28, pitch: 0, fireHeld: false };
    b.ws.binaryType = 'arraybuffer';
    b.ws.on('open', () => b.ws.send(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, name: 'robo' + i })));
    b.ws.on('message', (data, isBin) => {
      const len = isBin ? data.byteLength : Buffer.byteLength(data.toString());
      b.bytes += len;
      if (isBin) {
        const baseEnts = b.base.get(new DataView(data).getUint32(5)) || null;
        const s = decodeSnapshot(data, baseEnts);
        if (!s || (s.baseTick && !baseEnts)) { decodeErr++; return; }
        b.snaps++; b.tick = s.tick; b.you = s.you; b.ents = s.ents;
        b.base.set(s.tick, s.ents); b.base.delete(s.tick - 64);
        return;
      }
      const m = JSON.parse(data.toString());
      if (m.t === 'welcome') b.ws.send(JSON.stringify(code ? { t: 'join', room: code } : { t: 'join', mode: MODE, map: MAPS[roomIdx % MAPS.length], priv: true }));
      else if (m.t === 'joined') { b.code = m.code; b.id = m.you; res(b); }
      else if (m.t === 'pong') b.rtt.push(Date.now() - m.ts);
      else if (m.t === 'hit') hits++;
      else if (m.t === 'ev') { for (const e of m.l) if (e.k === 'kill' && e.a === b.id) kills++; }
      else if (m.t === 'err') { errors[m.code] = (errors[m.code] || 0) + 1; res(b); }
    });
    b.ws.on('error', e => { errors[e.code || e.message] = (errors[e.code || e.message] || 0) + 1; res(b); });
  });
}

function botInput(b, dt) {
  if (b.ws.readyState !== 1) return;
  b.walk.t -= dt;
  if (b.walk.t <= 0) {
    // passeia puxando para o meio do mapa (onde os times se encontram)
    let wx = Math.random() * 2 - 1, wz = Math.random() * 2 - 1;
    if (b.you) { const L = Math.hypot(b.you.x, b.you.z) || 1; wx -= b.you.x / L * 1.2; wz -= b.you.z / L * 1.2; }
    const L = Math.hypot(wx, wz) || 1; b.walk = { wx: wx / L, wz: wz / L, t: 1 + Math.random() * 2 };
  }
  // direção no mundo -> analógico (o servidor gira pela mira)
  const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);
  const mz = b.walk.wx * -sy + b.walk.wz * -cy, mx = b.walk.wx * cy + b.walk.wz * -sy;
  let buttons = 0;
  // mira no inimigo mais perto que está na foto (o servidor só manda quem dá para ver)
  let best = null, bd = 1e9;
  if (b.you) for (const q of b.ents.values()) {
    const e = dequantize(q); if (!(e.flags & 1)) continue;
    const d = Math.hypot(e.x - b.you.x, e.z - b.you.z); if (d < bd) { bd = d; best = e; }
  }
  if (best && b.you) {
    const dx = best.x - b.you.x, dz = best.z - b.you.z, dy = best.y + 1 - (b.you.y + 1.6);
    const want = Math.atan2(-dx, -dz);
    let d = want - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    b.yaw += d * .25 + (Math.random() - .5) * .03;
    b.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    if (Math.abs(d) < .15) buttons |= BTN.FIRE;
  } else b.yaw += (Math.random() - .5) * .1;
  if (Math.random() < .01) buttons |= BTN.JUMP;
  if (b.you && b.you.ammo === 0) buttons |= BTN.RELOAD;
  b.ws.send(encodeInput({ seq: b.seq = (b.seq + 1) & 0xffff, ackTick: b.tick, viewTick: Math.max(0, b.tick - 3), buttons, mx, mz, yaw: b.yaw, pitch: b.pitch, weapon: 0 }));
}

const samples = [];
async function sample() { try { const h = await (await fetch(HEALTH)).json(); samples.push(h); return h; } catch { return null; } }

(async () => {
  console.log(`conectando ${ROOMS} salas × ${PER} jogadores = ${ROOMS * PER} em ${URL_} (modo ${MODE}, mapas ${MAPS.join(',')})`);
  for (let r = 0; r < ROOMS; r++) {
    const lead = await mkBot(bots.length, r, null); bots.push(lead);
    const rest = []; for (let k = 1; k < PER; k++) rest.push(mkBot(bots.length + k - 1, r, lead.code));
    bots.push(...await Promise.all(rest));
  }
  console.log('conectados em', Date.now() - T0, 'ms; erros', JSON.stringify(errors));
  let last = performance.now();
  const iv = setInterval(() => { const now = performance.now(), dt = (now - last) / 1000; last = now; for (const b of bots) botInput(b, dt); }, 1000 / 30);
  const pv = setInterval(() => { for (const b of bots) if (b.ws.readyState === 1) b.ws.send(JSON.stringify({ t: 'ping', ts: Date.now() })); }, 2000);
  const WARM = 5;
  await new Promise(r => setTimeout(r, WARM * 1000));
  for (const b of bots) { b.bytes = 0; b.snaps = 0; b.rtt = []; }
  await sample();
  const hv = setInterval(sample, 5000);
  const t1 = Date.now();
  await new Promise(r => setTimeout(r, SECS * 1000));
  const secs = (Date.now() - t1) / 1000;
  clearInterval(iv); clearInterval(pv); clearInterval(hv);
  const h = await sample();
  const live = bots.filter(b => b.ws.readyState === 1);
  const bytes = bots.reduce((a, b) => a + b.bytes, 0), snaps = bots.reduce((a, b) => a + b.snaps, 0);
  const rtts = bots.flatMap(b => b.rtt).sort((a, b) => a - b);
  const perSec = bytes / secs / Math.max(1, bots.length);
  const cpu = samples.slice(1).map(s => s.cpuPct).filter(x => x != null);
  const out = {
    jogadores: bots.length, conectados_no_fim: live.length, salas: ROOMS, por_sala: PER, segundos: +secs.toFixed(1),
    servidor_cpu_pct_media: cpu.length ? +(cpu.reduce((a, b) => a + b, 0) / cpu.length).toFixed(1) : null,
    servidor_cpu_pct_max: cpu.length ? Math.max(...cpu) : null,
    servidor_rss_mb: h && h.rssMB, servidor_heap_mb: h && h.heapMB,
    passo_ms_media: h && h.tick.avgMs, passo_ms_max: h && h.tick.maxMs, passos_atrasados: h && h.tick.late,
    fotos_por_s_por_jogador: +(snaps / secs / Math.max(1, bots.length)).toFixed(1),
    kbit_por_s_por_jogador_desce: +(perSec * 8 / 1000).toFixed(1),
    bytes_por_foto_media: +(bytes / Math.max(1, snaps)).toFixed(1),
    mbit_por_s_total_desce: +(perSec * bots.length * 8 / 1e6).toFixed(2),
    kbit_por_s_por_jogador_sobe: +(21 * 30 * 8 / 1000 + 0.1).toFixed(1),
    ping_ms_p50: rtts[Math.floor(rtts.length * .5)] ?? null, ping_ms_p99: rtts[Math.floor(rtts.length * .99)] ?? null,
    abates: kills, acertos: hits, erros_de_leitura: decodeErr, erros: errors,
  };
  console.log(JSON.stringify(out, null, 1));
  for (const b of bots) try { b.ws.close(); } catch { }
  setTimeout(() => process.exit(0), 300);
})();
