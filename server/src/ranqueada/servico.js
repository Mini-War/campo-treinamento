// @ts-check
// Liga a fila da ranqueada (fila.js) ao servidor: mensagens rk_* dos jogadores, tela "Aceitar", criação da sala com a lista
// fechada, e o relatório do resultado no fim (o resultado vem SÓ da simulação do servidor; o cliente nunca manda placar).
import crypto from 'node:crypto';
import R from '../../../shared/ranque.js';
import { Fila } from './fila.js';

// regras das partidas ranqueadas (6.1). Bomba e Batalha ainda não têm as regras de rodada no servidor: ficam "em breve"
// (fora de RK_FILAS) até a etapa 3. Os dois Duelos (1ª e 3ª pessoa) usam as mesmas regras; só a câmera muda no jogo.
export const RK_REGRAS = {
  x1: { mode: 'x1', scoreLimit: 5, seconds: 300 },
  tct: { mode: 'ffa6', scoreLimit: 10, seconds: 300 },
  batalha: { mode: 'batalha', scoreLimit: 4, seconds: 900 },
  bomba: { mode: 'bomba', scoreLimit: 7, seconds: 1200 },
};
// mapas ranqueados por fila: recortes (setores) dos mapas do Plante a Bomba, os mesmos do jogo (js/game.js SUBMAPS), fechados
// com as barreiras azuis. Montagem igual em todo celular e no servidor (determinística). Só Nácar por enquanto: o Kepler fica
// de fora até as barreiras dele saírem sempre iguais, e Véspera/Ruptura até a colisão dos andares ser conferida no servidor.
export const RK_MAPAS = {
  x1: ['nacar1', 'nacar2', 'nacar3', 'nacar_norte', 'nacar_sul'],
  tct: ['nacar_ab', 'nacar_bc'],
  batalha: ['nacar_bat'],
  bomba: ['nacar', 'vespera', 'kepler', 'ruptura'],
};

export class Ranqueada {
  /**
   * @param {{rooms:any, banco:any, log:any, teste?:boolean, filasAtivas?:string[], horario?:string, tickMs?:number, aceitarS?:number,
   *   mapas?:Record<string,string[]>, regras?:Record<string,any>, graceS?:number, now?:()=>number, servidor?:string}} o
   */
  constructor(o) {
    this.o = o; this.rooms = o.rooms; this.banco = o.banco; this.log = o.log;
    this.regras = { ...RK_REGRAS, ...(o.regras || {}) };
    this.mapas = { ...RK_MAPAS, ...(o.mapas || {}) };
    /** @type {Map<string, any>} uid -> conexão */
    this.conns = new Map();
    this.ultimoMapa = new Map();
    /** @type {Map<string, {uid:string, room:any}>} bilhete de volta (reconectar em 90 s): só o próprio jogador recebe */
    this.bilhetes = new Map();
    const aberta = o.horario === 'sempre' ? () => true : (f, t) => R.horarioRanqueada(f, t).aberta;
    this.fila = new Fila({
      now: o.now, aberta, filasAtivas: o.filasAtivas || ['duelo1', 'duelo3'], aceitarS: o.aceitarS,
      onProposta: p => this.proposta(p), onPartida: p => this.partida(p), onCancelada: (p, m, v, c) => this.cancelada(p, m, v, c),
      onCasual: b => this.enviarBilhete(b, { t: 'rk_casual', s: R.CFG.casualDepoisS }),
      onAtualiza: (b, i) => this.enviarBilhete(b, { t: 'rk_fila', ...i }),
    });
    this.timer = setInterval(() => { try { this.fila.tick(); } catch (e) { this.log.error('rk_tick', { err: String(e) }); } }, o.tickMs ?? R.CFG.tickS * 1000);
    this.timer.unref?.();
  }
  parar() { clearInterval(this.timer); }

  send(uid, m) { const c = this.conns.get(uid); if (c) c.send(JSON.stringify(m)); }
  enviarBilhete(b, m) { for (const j of b.jogadores) this.send(j.uid, m); }

  /** mensagem rk_* de um jogador já identificado (c.userId) */
  async mensagem(c, m) {
    this.conns.set(c.userId, c);
    if (m.t === 'rk_estado') return this.enviarEstado(c);
    if (m.t === 'rk_sair') { this.fila.sair(c.userId); c.send(JSON.stringify({ t: 'rk_saiu' })); return; }
    if (m.t === 'rk_aceitar') { this.fila.responder(m.id, c.userId, !!m.ok); return; }
    if (m.t === 'rk_desistir') { if (c.room && c.room.rk) c.room.rkDesistir(c); return; }
    if (m.t === 'rk_voltar') return this.voltar(c, m);
    if (m.t === 'rk_fila') return this.entrar(c, m);
  }

  async enviarEstado(c) {
    let e;
    try { e = (await this.banco.estado([c.userId]))[c.userId]; } catch (err) { c.send(JSON.stringify({ t: 'rk_erro', code: 'banco' })); return; }
    const agora = this.fila.now(), horario = {};
    for (const f of R.FILAS) horario[f] = this.o.horario === 'sempre' ? { aberta: true } : R.horarioRanqueada(f, agora);
    const n = {}; for (const f of R.FILAS) n[f] = 0;
    for (const b of this.fila.bilhetes.values()) for (const f of b.filas) n[f] += b.jogadores.length;
    c.send(JSON.stringify({ t: 'rk_estado', filas: e ? e.ranque : {}, honra: e ? e.honra : 100, punidoAte: e ? e.punido_ate : null, horario, ativas: this.fila.filasAtivas, procurando: n }));
  }

  async entrar(c, m) {
    if (c.guest && !this.o.teste) { c.send(JSON.stringify({ t: 'rk_erro', code: 'login' })); return; }
    if (c.room) { c.send(JSON.stringify({ t: 'rk_erro', code: 'em_partida' })); return; }
    let e;
    try { e = (await this.banco.estado([c.userId]))[c.userId]; } catch (err) { c.send(JSON.stringify({ t: 'rk_erro', code: 'banco' })); return; }
    if (!e) { c.send(JSON.stringify({ t: 'rk_erro', code: 'conta' })); return; }
    const pode = R.podeRanqueada({ nivel: e.testador ? 99 : e.nivel, convidado: e.convidado && !this.o.teste, honra: e.honra, punidoAte: e.punido_ate ? new Date(e.punido_ate).getTime() : 0 }, this.fila.now());
    if (!pode.ok) { c.send(JSON.stringify({ t: 'rk_erro', code: pode.motivo, ate: pode.ate })); return; }
    const r = {}, rd = {}, idx = {};
    for (const f of R.FILAS) {
      const mm = (e.mmr && e.mmr[f]) || R.notaNova(e.mmr && e.mmr.casual), rq = e.ranque && e.ranque[f];
      r[f] = mm.r; rd[f] = mm.rd; idx[f] = rq && !rq.posRest ? R.divisao(rq.pr) : R.divisao(R.prAlvo(mm.r, mm.rd));
    }
    const filas = String(m.filas || 'duelo1').split(',').map(s => s.trim()), modos = String(m.modos || 'x1').split(',').map(s => s.trim());
    const res = this.fila.entrar({ filas, modos, jogadores: [{ uid: c.userId, r, rd, idx, honra: e.honra, aparelho: typeof m.aparelho === 'string' ? m.aparelho.slice(0, 64) : '' }] });
    if (!res.ok) { c.send(JSON.stringify({ t: 'rk_erro', code: res.motivo, filas: res.filas })); return; }
    c.send(JSON.stringify({ t: 'rk_fila', t0: 0, janela: R.janela(0), filas: res.filas, ignoradas: res.ignoradas }));
  }

  proposta(p) {
    for (const uid of p.uids) this.send(uid, { t: 'rk_achou', id: p.id, fila: p.fila, modo: p.modo, formato: p.formato, prazo: Math.round((p.prazo - this.fila.now()) / 1000), n: p.uids.length });
  }

  async cancelada(p, motivo, voltaram, culpados) {
    const volta = new Set(voltaram.flatMap(b => b.jogadores.map(j => j.uid)));
    for (const uid of p.uids) this.send(uid, { t: 'rk_cancelada', id: p.id, motivo, volta: volta.has(uid), voce: culpados.includes(uid) });
    for (const uid of culpados) {
      try {
        const e = (await this.banco.estado([uid]))[uid];
        const pun = await this.banco.recusa(uid, (e ? e.recusas24h : 0) + 1);
        this.send(uid, { t: 'rk_erro', code: 'recusou', minutos: pun.minutos });
      } catch (err) { this.log.warn('rk_recusa', { err: String(err) }); }
    }
  }

  /** todos aceitaram: cria a sala com a lista fechada e põe todo mundo dentro */
  partida(p) {
    const chave = R.ehDuelo(p.fila) ? p.modo : p.fila, rg = this.regras[chave];
    const ult = p.uids.map(u => this.ultimoMapa.get(u));
    let maps = this.mapas[chave]; if (maps.length > 1) maps = maps.filter(m => !ult.includes(m)); if (!maps.length) maps = this.mapas[chave];
    const map = maps[Math.floor(Math.random() * maps.length)];
    const time = new Map(), aparelho = new Map();
    p.uids.forEach((u, i) => time.set(u, p.modo === 'time' ? p.time[u] : p.modo === 'x1' ? i : i));
    for (const b of p.bilhetes) for (const j of b.jogadores) aparelho.set(j.uid, j.aparelho || '');
    const id = crypto.randomUUID();
    const room = this.rooms.create(rg.mode, map, {
      maps: [map], snapRate: 20,
      ranked: { fila: p.fila, modo: p.modo, id, time, scoreLimit: rg.scoreLimit, seconds: rg.seconds, graceS: this.o.graceS, servidor: this.o.servidor || 'local', mesmoAdv: p.mesmoAdv, aparelho,
        onEnd: rel => this.relatar(rel), onClose: r => this.fechar(r) },
    });
    if (!room) { for (const uid of p.uids) this.send(uid, { t: 'rk_erro', code: 'servidor_cheio' }); return; }
    this.log.info('rk_partida', { id, fila: p.fila, modo: p.modo, map, n: p.uids.length });
    for (const uid of p.uids) {
      this.ultimoMapa.set(uid, map);
      const c = this.conns.get(uid); if (!c) continue;
      if (c.room) this.rooms.leave(c);
      const tk = crypto.randomBytes(16).toString('hex'); this.bilhetes.set(tk, { uid, room });
      this.send(uid, { t: 'rk_partida', id, fila: p.fila, modo: p.modo, formato: p.formato, mapa: map, code: room.code, time: time.get(uid), tk, regras: { placar: rg.scoreLimit, tempo: rg.seconds, volta: this.o.graceS ?? 90 } });
      if (room.add(c)) c.state = 'room';
    }
  }

  async relatar(rel) {
    let res;
    try { res = await this.banco.relatar(rel); } catch (e) { this.log.error('rk_relatar', { id: rel.id, err: String(e) }); res = { ok: false, erros: ['banco'] }; }
    this.log.info('rk_resultado', { id: rel.id, ok: res && res.ok, erros: res && res.erros });
    const por = new Map(((res && res.jogadores) || []).map(j => [j.id, j]));
    for (const j of rel.jogadores) this.send(j.id, { t: 'rk_resultado', id: rel.id, fila: rel.fila, modo: rel.modo, vencedor: rel.vencedor || null, ok: !!(res && res.ok), erros: res && res.erros, anulada: !!(res && res.anulada), voce: por.get(j.id) || null, placar: rel.placar });
  }

  /** voltar para a partida depois que a conexão caiu (até 90 s): o bilhete prova quem é, mesmo para visitante no teste */
  voltar(c, m) {
    const v = this.bilhetes.get(m.tk), room = v && v.room;
    if (!v || !room || room.rkFim || room.state === 'closed' || room.state === 'ended') { c.send(JSON.stringify({ t: 'rk_erro', code: 'voltar' })); return; }
    if ((!c.guest && c.userId !== v.uid) || c.room) { c.send(JSON.stringify({ t: 'rk_erro', code: 'voltar' })); return; }
    const velho = [...room.players.values()].find(q => q.userId === v.uid);
    if (velho && velho !== c) { this.rooms.leave(velho); velho.state = 'lobby'; try { velho.ws && velho.ws.close(4004, 'replaced'); } catch { } }
    this.fila.sair(c.userId);
    if (this.conns.get(c.userId) === c) this.conns.delete(c.userId);
    c.userId = v.uid; this.conns.set(v.uid, c);
    if (!room.add(c)) { c.send(JSON.stringify({ t: 'rk_erro', code: 'voltar' })); return; }
    c.state = 'room';
    const rk = room.rk;
    c.send(JSON.stringify({ t: 'rk_voltou', id: rk.id, fila: rk.fila, modo: rk.modo, mapa: room.map, code: room.code, time: rk.time.get(v.uid), tk: m.tk, regras: { placar: rk.scoreLimit, tempo: rk.seconds, volta: rk.graceS ?? 90 } }));
    this.log.info('rk_voltou', { id: rk.id, uid: v.uid });
  }

  fechar(room) {
    for (const [tk, v] of this.bilhetes) if (v.room === room) this.bilhetes.delete(tk);
    for (const p of [...room.players.values()]) { this.rooms.leave(p); p.state = 'lobby'; p.send(JSON.stringify({ t: 'rk_sala_fechada' })); }
  }

  /** conexão caiu: sai da fila (se estava numa proposta, conta como recusa) */
  desconectou(c) { this.fila.sair(c.userId); if (this.conns.get(c.userId) === c) this.conns.delete(c.userId); }
}
