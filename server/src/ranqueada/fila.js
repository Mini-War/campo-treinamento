// @ts-check
// Fila da RANQUEADA (matchmaking). Fica só na memória do servidor (muda a cada 2 s; não vai para o banco).
// Regras: docs/ranqueada/pesquisa_e_projeto.md 6.10–6.12. As contas (janela, grupo, divisão de times) vêm de shared/ranque.js.
//
// Bilhete = um jogador sozinho ou um grupo, em uma ou mais filas ao mesmo tempo (a primeira partida que fechar leva).
// A cada tick (2 s): para cada fila tenta fechar partidas; quem entra numa proposta sai de todas as filas e tem 15 s para aceitar.
// Se alguém não aceitar: quem não aceitou é punido (2/5/15 min) e os outros voltam para a fila NO MESMO LUGAR (mesmo tempo de espera).
import R from '../../../shared/ranque.js';
import crypto from 'node:crypto';

const FILAS_OK = R.FILAS;   // bomba, duelo1, duelo3, batalha (filas v2)

/**
 * @typedef {{uid:string, r:Record<string,number>, rd:Record<string,number>, idx:Record<string,number>, honra?:number, aparelho?:string}} Jog
 * @typedef {{id:string, filas:string[], modos:string[], jogadores:Jog[], entrouEm:number, casual?:boolean, avisado?:number}} Bilhete
 */

export class Fila {
  /**
   * @param {{now?:()=>number, aberta?:(fila:string, agora:number)=>boolean, filasAtivas?:string[], aceitarS?:number,
   *   onProposta?:(p:any)=>void, onPartida?:(p:any)=>void, onCancelada?:(p:any, motivo:string, voltaram:Bilhete[], culpados:string[])=>void,
   *   onCasual?:(b:Bilhete)=>void, onAtualiza?:(b:Bilhete, info:any)=>void}} o
   */
  constructor(o = {}) {
    this.o = o; this.now = o.now || Date.now;
    this.aberta = o.aberta || ((f, t) => R.horarioRanqueada(f, t).aberta);
    this.filasAtivas = o.filasAtivas || FILAS_OK;
    this.aceitarS = o.aceitarS ?? R.CFG.aceitarS;
    /** @type {Map<string, Bilhete>} */
    this.bilhetes = new Map();
    /** @type {Map<string, any>} */
    this.propostas = new Map();
    /** histórico de confrontos no Duelo: "a|b" -> [ms...] (anti "combinar resultado") */
    this.confrontos = new Map();
  }

  /** quantos segundos o bilhete está esperando */
  t(b, agora = this.now()) { return Math.max(0, (agora - b.entrouEm) / 1000); }

  /** nota do bilhete numa fila (grupo puxado para o mais forte) */
  rDe(b, fila) { return R.rGrupo(b.jogadores.map(j => j.r[fila] ?? R.CFG.novaR)); }

  /**
   * Entrar na fila. Devolve {ok:true} ou {ok:false, motivo}.
   * @param {{id?:string, filas:string[], modos?:string[], jogadores:Jog[]}} e
   */
  entrar(e) {
    const filas = [...new Set(e.filas)].filter(f => FILAS_OK.includes(f));
    if (!filas.length) return { ok: false, motivo: 'fila' };
    const inativas = filas.filter(f => !this.filasAtivas.includes(f));
    const validas = filas.filter(f => this.filasAtivas.includes(f));
    if (!validas.length) return { ok: false, motivo: 'em_breve', filas: inativas };
    const abertas = validas.filter(f => this.aberta(f, this.now()));
    if (!abertas.length) return { ok: false, motivo: 'fechada', filas: validas };
    for (const j of e.jogadores) if (this.naFila(j.uid)) return { ok: false, motivo: 'ja_na_fila' };
    for (const f of abertas) {
      const g = R.podeAgrupar(e.jogadores.map(j => ({ idx: j.idx[f] ?? 0, honra: j.honra })), f);
      if (!g.ok) return { ok: false, motivo: 'grupo_' + g.motivo, fila: f };
    }
    const modos = (e.modos && e.modos.length ? e.modos : ['x1']).filter(m => m === 'x1' || m === 'tct');
    const b = { id: e.id || crypto.randomUUID(), filas: abertas, modos: modos.length ? modos : ['x1'], jogadores: e.jogadores, entrouEm: this.now() };
    this.bilhetes.set(b.id, b);
    return { ok: true, id: b.id, filas: abertas, ignoradas: [...inativas, ...validas.filter(f => !abertas.includes(f))] };
  }

  naFila(uid) {
    for (const b of this.bilhetes.values()) if (b.jogadores.some(j => j.uid === uid)) return b;
    for (const p of this.propostas.values()) for (const b of p.bilhetes) if (b.jogadores.some(j => j.uid === uid)) return b;
    return null;
  }

  /** sair da fila (ou desistir de uma proposta, que conta como recusa) */
  sair(uid) {
    for (const [id, b] of this.bilhetes) if (b.jogadores.some(j => j.uid === uid)) { this.bilhetes.delete(id); return true; }
    for (const p of this.propostas.values()) if (p.bilhetes.some(b => b.jogadores.some(j => j.uid === uid))) { this.responder(p.id, uid, false); return true; }
    return false;
  }

  /** resposta à tela "Partida encontrada" */
  responder(pid, uid, ok) {
    const p = this.propostas.get(pid);
    if (!p || !p.uids.includes(uid)) return false;
    if (!ok) { this.cancelar(p, 'recusou', [uid]); return true; }
    p.aceitos.add(uid);
    if (p.aceitos.size === p.uids.length) {
      this.propostas.delete(pid);
      if (R.ehDuelo(p.fila) && p.modo === 'x1') this.anotarConfronto(p.uids[0], p.uids[1]);
      this.o.onPartida?.(p);
    }
    return true;
  }

  cancelar(p, motivo, culpados) {
    this.propostas.delete(p.id);
    const voltaram = [];
    for (const b of p.bilhetes) {
      if (b.jogadores.some(j => culpados.includes(j.uid))) continue;
      this.bilhetes.set(b.id, b); voltaram.push(b);     // volta com o mesmo entrouEm (mantém o lugar)
    }
    this.o.onCancelada?.(p, motivo, voltaram, culpados);
  }

  chave(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  anotarConfronto(a, b) {
    const k = this.chave(a, b), agora = this.now();
    const l = (this.confrontos.get(k) || []).filter(t => agora - t < 24 * 3600e3); l.push(agora); this.confrontos.set(k, l);
  }
  /** quantas vezes já se enfrentaram no X1 nas últimas 24 h */
  confrontos24h(a, b) { const agora = this.now(); return (this.confrontos.get(this.chave(a, b)) || []).filter(t => agora - t < 24 * 3600e3).length; }

  aparelhos(b) { return b.jogadores.map(j => j.aparelho).filter(Boolean); }
  mesmoAparelho(a, b) { const s = new Set(this.aparelhos(a)); return this.aparelhos(b).some(h => s.has(h)); }

  /** um passo do matchmaking (chame a cada 2 s) */
  tick() {
    const agora = this.now();
    // 1. propostas vencidas: quem não aceitou é o culpado
    for (const p of [...this.propostas.values()]) if (agora >= p.prazo) this.cancelar(p, 'tempo', p.uids.filter(u => !p.aceitos.has(u)));
    // 2. fechar partidas (Duelo primeiro: é o que mais fecha com pouca gente)
    const usados = new Set();
    for (const fila of ['duelo1', 'duelo3', 'batalha', 'bomba']) {
      if (!this.filasAtivas.includes(fila) || !this.aberta(fila, agora)) continue;
      if (R.ehDuelo(fila)) { this.fecharX1(fila, usados, agora); this.fecharTcT(fila, usados, agora); }
      else this.fecharTimes(fila, usados, agora);
    }
    // 3. avisos
    const n = {}; for (const f of FILAS_OK) n[f] = 0;
    for (const b of this.bilhetes.values()) for (const f of b.filas) n[f] += b.jogadores.length;
    for (const b of this.bilhetes.values()) {
      const t = this.t(b, agora);
      if (t >= R.CFG.casualDepoisS && !b.casual) { b.casual = true; this.o.onCasual?.(b); }
      this.o.onAtualiza?.(b, { s: Math.round(t), janela: Math.round(R.janela(t)), procurando: n, filas: b.filas });
    }
  }

  lista(fila, modo) {
    return [...this.bilhetes.values()].filter(b => b.filas.includes(fila) && (!modo || b.modos.includes(modo))).sort((a, b) => a.entrouEm - b.entrouEm);
  }

  fecharX1(fila, usados, agora) {
    const l = this.lista(fila, 'x1').filter(b => !usados.has(b.id));
    for (const a of l) {
      if (usados.has(a.id)) continue;
      const rA = this.rDe(a, fila), tA = this.t(a, agora);
      let best = null, bd = Infinity;
      for (const b of l) {
        if (b === a || usados.has(b.id) || this.mesmoAparelho(a, b)) continue;
        if (this.confrontos24h(a.jogadores[0].uid, b.jogadores[0].uid) >= 5) continue;
        const rB = this.rDe(b, fila);
        if (!R.combinam(rA, tA, rB, this.t(b, agora))) continue;
        if (Math.abs(rA - rB) < bd) { bd = Math.abs(rA - rB); best = b; }
      }
      if (best) {
        usados.add(a.id); usados.add(best.id);
        this.propor(fila, 'x1', '1x1', [a, best], { A: [a.id], B: [best.id], E: R.chanceVitoria(rA, this.rDe(best, fila)) });
      }
    }
  }

  fecharTcT(fila, usados, agora) {
    const l = this.lista(fila, 'tct').filter(b => !usados.has(b.id));
    for (const a of l) {
      if (usados.has(a.id)) continue;
      const rA = this.rDe(a, fila), tA = this.t(a, agora);
      const cand = l.filter(b => b !== a && !usados.has(b.id) && R.combinam(rA, tA, this.rDe(b, fila), this.t(b, agora)))
        .sort((x, y) => Math.abs(this.rDe(x, fila) - rA) - Math.abs(this.rDe(y, fila) - rA));
      const grupo = [a];
      for (const b of cand) { if (grupo.length >= R.CFG.tctMax) break; if (grupo.some(g => this.mesmoAparelho(g, b))) continue; grupo.push(b); }
      if (grupo.length >= R.tctMinimo(tA)) {
        for (const b of grupo) usados.add(b.id);
        this.propor(fila, 'tct', 'ffa' + grupo.length, grupo, null);
      }
    }
  }

  fecharTimes(fila, usados, agora) {
    const l = this.lista(fila).filter(b => !usados.has(b.id));
    for (const a of l) {
      if (usados.has(a.id)) continue;
      const tA = this.t(a, agora), tam = R.tamanhoTime(fila, tA), rA = this.rDe(a, fila);
      if (!tam || a.jogadores.length > tam) continue;
      const cand = l.filter(b => b !== a && !usados.has(b.id) && b.jogadores.length <= tam && R.combinam(rA, tA, this.rDe(b, fila), this.t(b, agora)))
        .sort((x, y) => Math.abs(this.rDe(x, fila) - rA) - Math.abs(this.rDe(y, fila) - rA));
      // junta bilhetes até 2 × tam sem quebrar grupos
      const sel = [a]; let n = a.jogadores.length;
      for (const b of cand) { if (n === 2 * tam) break; if (n + b.jogadores.length <= 2 * tam) { sel.push(b); n += b.jogadores.length; } }
      if (n !== 2 * tam) continue;
      const div = R.dividirTimes(sel.map(b => ({ id: b.id, rs: b.jogadores.map(j => j.r[fila] ?? R.CFG.novaR), aparelhos: this.aparelhos(b) })), tam);
      if (!div || !R.equilibrada(div.E, tA)) continue;
      for (const b of sel) usados.add(b.id);
      this.propor(fila, 'time', tam + 'x' + tam, sel, div);
    }
  }

  propor(fila, modo, formato, bilhetes, div) {
    for (const b of bilhetes) this.bilhetes.delete(b.id);
    const uids = bilhetes.flatMap(b => b.jogadores.map(j => j.uid));
    const time = {};
    if (div) { for (const id of div.A) for (const j of bilhetes.find(b => b.id === id).jogadores) time[j.uid] = 0; for (const id of div.B) for (const j of bilhetes.find(b => b.id === id).jogadores) time[j.uid] = 1; }
    const p = { id: crypto.randomUUID(), fila, modo, formato, bilhetes, uids, time, E: div ? div.E : null, aceitos: new Set(), prazo: this.now() + this.aceitarS * 1000,
      mesmoAdv: modo === 'x1' ? this.confrontos24h(uids[0], uids[1]) + 1 : 1 };
    this.propostas.set(p.id, p);
    this.o.onProposta?.(p);
    return p;
  }
}
