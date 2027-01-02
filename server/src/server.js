// @ts-check
// Servidor HTTP + WebSocket: /health (saúde), /metrics (números), /ws (o jogo).
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { PROTOCOL_VERSION, MAX_TEXT_BYTES, MAX_BINARY_BYTES, BIN, parseClientText, decodeInput } from '../../shared/protocol.js';
import { config as defaultConfig } from './config.js';
import { log } from './log.js';
import { TokenBucket } from './ratelimit.js';
import { authenticate } from './auth.js';
import { RoomManager } from './rooms.js';
import { getWorld, WEAP } from './data.js';
import { Ranqueada } from './ranqueada/servico.js';
import { BancoMemoria, BancoSupabase } from './ranqueada/banco.js';

export function createGameServer(cfg = defaultConfig) {
  const startedAt = Date.now();
  const rooms = new RoomManager({ getWorld, maxRooms: cfg.maxRooms, emptyTtlMs: cfg.emptyRoomTtlMs, allowedMaps: cfg.maps, roomOpts: { tickRate: cfg.tickRate, matchSeconds: cfg.matchSeconds, snapshotEvery: cfg.snapshotEvery, snapRate: cfg.snapRate, visEvery: cfg.visEvery } });
  // ranqueada: com RANQUE_URL grava no Supabase; com RK_TESTE=1 guarda na memória (teste local). Sem nenhum dos dois: desligada.
  const rkLigada = !!(cfg.rankTest || (cfg.rankUrl && cfg.rankSecret));
  const rk = rkLigada ? new Ranqueada({
    rooms, log, teste: cfg.rankTest, filasAtivas: cfg.rankQueues, horario: cfg.rankHours, tickMs: cfg.rankTickMs, servidor: cfg.host,
    banco: cfg.rankUrl && cfg.rankSecret ? new BancoSupabase({ url: cfg.rankUrl, segredo: cfg.rankSecret }) : new BancoMemoria({ semente: cfg.rankTest ? { pr: 990 } : null, minimoDueloS: cfg.rankTest ? 0 : undefined }),
    mapas: cfg.rankTestMap ? { x1: [cfg.rankTestMap], tct: [cfg.rankTestMap], batalha: [cfg.rankTestMap], bomba: [cfg.rankTestMap] } : undefined,
    regras: cfg.rankTest && cfg.rankTestScore > 0 ? { x1: { mode: 'x1', scoreLimit: cfg.rankTestScore, seconds: 300 }, tct: { mode: 'ffa6', scoreLimit: cfg.rankTestScore, seconds: 300 } } : undefined,
  }) : null;
  const perIp = new Map();
  const conns = new Set();
  const tickStats = { n: 0, sum: 0, max: 0, over: 0, last: 0 };
  let bytesOut = 0, bytesIn = 0, msgsIn = 0, rejected = 0, closing = false;
  let cpuPrev = process.cpuUsage(), cpuAt = Date.now(), cpuPct = 0;

  function health() {
    const now = Date.now();
    if (now - cpuAt > 1000) { const c = process.cpuUsage(cpuPrev); cpuPct = (c.user + c.system) / 1000 / (now - cpuAt) * 100; cpuPrev = process.cpuUsage(); cpuAt = now; }
    const m = process.memoryUsage();
    return {
      ok: !closing, version: PROTOCOL_VERSION, uptime: Math.round((now - startedAt) / 1000), connections: conns.size, ...rooms.stats(),
      tick: { rate: cfg.tickRate, avgMs: tickStats.n ? +(tickStats.sum / tickStats.n).toFixed(3) : 0, maxMs: +tickStats.max.toFixed(3), late: tickStats.over },
      cpuPct: +cpuPct.toFixed(1), rssMB: +(m.rss / 1048576).toFixed(1), heapMB: +(m.heapUsed / 1048576).toFixed(1),
      bytesOut, bytesIn, msgsIn, rejected,
    };
  }

  const httpServer = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0];
    if (url === '/health') {
      const h = health();
      res.writeHead(h.ok ? 200 : 503, { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' });
      res.end(JSON.stringify(h)); return;
    }
    if (url === '/metrics') {
      const h = health();
      res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4' });
      res.end([`miniwar_connections ${h.connections}`, `miniwar_rooms ${h.rooms}`, `miniwar_players ${h.players}`, `miniwar_tick_avg_ms ${h.tick.avgMs}`, `miniwar_tick_max_ms ${h.tick.maxMs}`, `miniwar_tick_late_total ${h.tick.late}`, `miniwar_cpu_percent ${h.cpuPct}`, `miniwar_rss_mb ${h.rssMB}`, `miniwar_bytes_out_total ${h.bytesOut}`, `miniwar_bytes_in_total ${h.bytesIn}`, `miniwar_rejected_total ${h.rejected}`].join('\n') + '\n');
      return;
    }
    if (url === '/') { res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Servidor do Mini War. Saúde em /health\n'); return; }
    res.writeHead(404); res.end();
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: Math.max(MAX_TEXT_BYTES, MAX_BINARY_BYTES) * 4, perMessageDeflate: false });

  function clientIp(req) {
    if (cfg.trustProxy) { const h = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for']; if (typeof h === 'string' && h) return h.split(',')[0].trim(); }
    return req.socket.remoteAddress || '?';
  }

  httpServer.on('upgrade', (req, socket, head) => {
    const url = (req.url || '').split('?')[0];
    const refuse = (code, why) => { rejected++; log.info('refused', { why }); socket.write(`HTTP/1.1 ${code} ${why}\r\nConnection: close\r\n\r\n`); socket.destroy(); };
    if (url !== '/ws') return refuse(404, 'Not Found');
    if (closing) return refuse(503, 'Shutting Down');
    const origin = req.headers.origin || '';
    if (cfg.allowedOrigins.length && origin && !cfg.allowedOrigins.includes(origin)) return refuse(403, 'Forbidden');
    if (conns.size >= cfg.maxConnections) return refuse(503, 'Full');
    const ip = clientIp(req);
    if ((perIp.get(ip) || 0) >= cfg.maxPerIp) return refuse(429, 'Too Many');
    wss.handleUpgrade(req, socket, head, ws => onConnection(ws, ip));
  });

  function onConnection(ws, ip) {
    perIp.set(ip, (perIp.get(ip) || 0) + 1);
    const c = {
      ws, ip, state: 'new', userId: '', name: 'Jogador', guest: true, room: null, lastMsg: Date.now(), strikes: 0,
      textBucket: new TokenBucket(10, 20), binBucket: new TokenBucket(90, 120),
      send(data) { if (ws.readyState !== 1) return; if (ws.bufferedAmount > 256 * 1024) return; /* cliente lento: pula esta foto */ bytesOut += typeof data === 'string' ? Buffer.byteLength(data) : data.byteLength; ws.send(data); },
    };
    conns.add(c);
    const helloTimer = setTimeout(() => { if (c.state === 'new') kick(c, 4001, 'hello_timeout'); }, cfg.helloTimeoutMs);
    const strike = why => { c.strikes++; rejected++; if (c.strikes === 1 || c.strikes % 10 === 0) log.info('bad_msg', { why, user: c.userId, strikes: c.strikes }); if (c.strikes >= 30) kick(c, 1008, 'abuse'); };

    ws.on('message', async (data, isBinary) => {
      c.lastMsg = Date.now(); msgsIn++;
      const len = /** @type {Buffer} */ (data).length; bytesIn += len;
      if (isBinary) {
        if (!c.binBucket.take()) return strike('rate_bin');
        if (len > MAX_BINARY_BYTES) return strike('size_bin');
        if (c.state !== 'room' || !c.room) return;
        const buf = /** @type {Buffer} */ (data);
        if (buf[0] !== BIN.INPUT) return strike('bin_type');
        const inp = decodeInput(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
        if (!inp) return strike('bad_input');
        c.room.queueInput(c, inp);
        return;
      }
      if (!c.textBucket.take()) return strike('rate_text');
      if (len > MAX_TEXT_BYTES) return strike('size_text');
      const r = parseClientText(data.toString('utf8'));
      if (!r.ok) return strike(r.err);
      const m = r.msg;
      if (m.t === 'ping') { c.send(JSON.stringify({ t: 'pong', ts: m.ts, st: Date.now() })); return; }
      if (c.state === 'new') {
        if (m.t !== 'hello') return strike('need_hello');
        if (m.v !== PROTOCOL_VERSION) { c.send(JSON.stringify({ t: 'err', code: 'version', need: PROTOCOL_VERSION })); return kick(c, 4002, 'version'); }
        c.state = 'auth';
        const a = await authenticate(m.token);
        if (!a.ok) { c.send(JSON.stringify({ t: 'err', code: a.err })); return kick(c, 4003, 'auth'); }
        c.userId = a.userId; c.guest = a.guest; c.name = (m.name || '').trim().slice(0, 20) || 'Jogador'; c.ch = typeof m.ch === 'string' && /^[a-z0-9_]{1,16}$/.test(m.ch) ? m.ch : '';
        c.state = 'lobby'; clearTimeout(helloTimer);
        c.send(JSON.stringify({ t: 'welcome', v: PROTOCOL_VERSION, user: c.userId, guest: c.guest, tickRate: cfg.tickRate, weapons: Object.keys(WEAP) }));
        return;
      }
      if (c.state === 'auth') return;
      if (m.t === 'join') {
        if (c.room) rooms.leave(c);
        const j = rooms.join(c, m);
        if ('err' in j) { c.send(JSON.stringify({ t: 'err', code: j.err })); c.state = 'lobby'; return; }
        c.state = 'room';
        log.info('join', { user: c.userId, room: j.room.id, mode: j.room.mode, map: j.room.map, n: j.room.count });
        return;
      }
      if (m.t === 'leave') { rooms.leave(c); c.state = 'lobby'; return; }
      if (m.t === 'weapon') { if (WEAP[m.w] && c.room && !c.st.alive) c.weapon = m.w; else if (WEAP[m.w] && !c.room) c.weapon = m.w; return; }
      if (m.t === 'chat') { if (c.room) c.room.broadcast({ t: 'chat', id: c.id, m: m.m }); return; }
      if (m.t === 'hello') return strike('hello_again');
      if (m.t.startsWith('rk_')) { if (!rk) { c.send(JSON.stringify({ t: 'rk_erro', code: 'em_breve' })); return; } await rk.mensagem(c, m); return; }
    });
    ws.on('close', () => {
      clearTimeout(helloTimer);
      if (rk) rk.desconectou(c);
      if (c.room) { const ac = c.ac ? c.ac.summary() : null; if (ac && ac.score > 0) log.warn('anticheat_summary', { user: c.userId, ...ac }); rooms.leave(c); }
      conns.delete(c); const n = (perIp.get(ip) || 1) - 1; if (n <= 0) perIp.delete(ip); else perIp.set(ip, n);
    });
    ws.on('error', () => { });
  }

  function kick(c, code, why) { log.info('kick', { user: c.userId, why }); try { c.ws.close(code, why); } catch { } setTimeout(() => { try { c.ws.terminate(); } catch { } }, 2000); }

  // ---- laço fixo de 30 passos/s para todas as salas ----
  const stepMs = 1000 / cfg.tickRate;
  let next = performance.now(), timer = null;
  function loop() {
    const t0 = performance.now();
    rooms.step();
    const dt = performance.now() - t0;
    tickStats.n++; tickStats.sum += dt; if (dt > tickStats.max) tickStats.max = dt; if (dt > stepMs) tickStats.over++;
    if (tickStats.n >= cfg.tickRate * 10) { tickStats.n = 0; tickStats.sum = 0; tickStats.max = 0; }   // média dos últimos ~10 s
    next += stepMs;
    const now = performance.now();
    if (now - next > stepMs * 5) next = now;   // ficou muito para trás (PC dormiu): não tenta compensar tudo
    timer = setTimeout(loop, Math.max(0, next - now));
  }
  // derruba quem parou de mandar mensagens
  const idleTimer = setInterval(() => { const now = Date.now(); for (const c of conns) if (now - c.lastMsg > cfg.idleTimeoutMs) kick(c, 4000, 'idle'); }, 5000);

  return {
    rooms, health, httpServer, rk,
    listen(port = cfg.port, host = cfg.host) {
      return new Promise(res => httpServer.listen(port, host, () => { next = performance.now(); loop(); res(/** @type {any} */(httpServer.address()).port); }));
    },
    /** desligamento educado: avisa os jogadores, fecha as conexões e para */
    async close(reason = 'shutdown') {
      if (closing) return; closing = true;
      log.info('shutting_down', { connections: conns.size, reason });
      for (const c of conns) { c.send(JSON.stringify({ t: 'err', code: 'restart' })); try { c.ws.close(1012, 'restart'); } catch { } }
      clearInterval(idleTimer); if (rk) rk.parar();
      await new Promise(r => setTimeout(r, conns.size ? 500 : 0));
      for (const c of conns) try { c.ws.terminate(); } catch { }
      clearTimeout(timer);
      await new Promise(r => { wss.close(() => r(0)); });
      await new Promise(r => httpServer.close(() => r(0)));
    },
  };
}
