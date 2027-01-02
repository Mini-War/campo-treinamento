// @ts-check
// Onde a ranqueada guarda notas e elos. Dois jeitos, com a mesma cara:
//  - BancoSupabase: chama a Edge Function "relatar-partida" (supabase/functions), assinando cada pedido com
//    RANQUE_SEGREDO (HMAC). Endereço em RANQUE_URL. Nenhuma chave no código: tudo vem do .env do servidor.
//  - BancoMemoria: para testes e para o modo de teste local (?rktest=1). Faz as mesmas contas (shared/ranque.js) na memória.
import crypto from 'node:crypto';
import R from '../../../shared/ranque.js';

const semPrefixo = id => String(id).replace(/^u_/, '');

export class BancoMemoria {
  /** @param {{semente?:{pr:number}|null, now?:()=>number, minimoDueloS?:number}} o  semente = contas de teste já posicionadas */
  constructor(o = {}) {
    this.o = o; this.now = o.now || Date.now;
    /** @type {Map<string, any>} */
    this.contas = new Map();
    this.partidas = new Set();
    this.relatorios = [];
  }
  conta(uid) {
    let c = this.contas.get(uid);
    if (!c) {
      c = { nivel: 10, honra: 100, convidado: false, punicoes: [], mmr: {}, ranque: {} };
      if (this.o.semente) for (const f of R.FILAS) { c.mmr[f] = { r: this.o.semente.pr / 1.4 + 1000, rd: 80, sigma: 0.06, partidas: 20 }; c.ranque[f] = { ...R.ranqueNovo(), posRest: 0, pr: this.o.semente.pr, prMax: this.o.semente.pr }; }
      this.contas.set(uid, c);
    }
    return c;
  }
  async estado(uids) {
    const agora = this.now(), out = {};
    for (const u of uids) {
      const c = this.conta(u);
      const ativas = c.punicoes.filter(p => p.fim > agora);
      out[u] = {
        nivel: c.nivel, honra: c.honra, convidado: c.convidado, punido_ate: ativas.length ? Math.max(...ativas.map(p => p.fim)) : null,
        abandonos7d: c.punicoes.filter(p => p.tipo === 'abandono' && agora - p.inicio < 7 * 864e5).length,
        recusas24h: c.punicoes.filter(p => p.tipo === 'recusou' && agora - p.inicio < 864e5).length,
        mmr: { ...c.mmr }, ranque: { ...c.ranque },
      };
    }
    return out;
  }
  async recusa(uid, n) {
    const p = R.punicaoRecusa(n), c = this.conta(uid), agora = this.now();
    c.punicoes.push({ tipo: 'recusou', inicio: agora, fim: agora + p.minutos * 60e3 }); c.honra = R.honraDepois(c.honra, p.honra);
    return p;
  }
  async relatar(rel) {
    const erros = R.validarRelatorio(rel).filter(e => !(e === 'curta' && this.o.minimoDueloS === 0 && rel.fila === 'duelo'));
    if (erros.length) return { ok: false, erros };
    if (this.partidas.has(rel.id)) return { ok: true, repetida: true };
    this.partidas.add(rel.id); this.relatorios.push(rel);
    const est = await this.estado(rel.jogadores.map(j => j.id));
    const calc = R.calcularPartida({
      ...rel, jogadores: rel.jogadores.map(j => ({ ...j, mmr: est[j.id].mmr[rel.fila] || R.notaNova(), ranque: est[j.id].ranque[rel.fila] || R.ranqueNovo(), abandonos7d: est[j.id].abandonos7d + 1 })),
    });
    if (calc.anulada) return { ok: true, anulada: true, jogadores: calc.jogadores };
    const agora = this.now();
    for (const j of calc.jogadores) {
      const c = this.conta(j.id); c.mmr[rel.fila] = j.mmr; c.ranque[rel.fila] = j.ranque;
      if (j.punicao) { c.punicoes.push({ tipo: 'abandono', inicio: agora, fim: agora + j.punicao.minutos * 60e3 }); c.honra = R.honraDepois(c.honra, j.punicao.honra); }
      else c.honra = R.honraDepois(c.honra, R.CFG.honraPartida);
    }
    return { ok: true, jogadores: calc.jogadores.map(j => ({ id: j.id, resultado: j.resultado, delta: j.delta, bonus: j.bonus, prAntes: j.prAntes, prDepois: j.prDepois, eventos: j.eventos, posRest: j.ranque.posRest, escudos: j.ranque.escudos, colocacao: j.colocacao })) };
  }
}

export class BancoSupabase {
  /** @param {{url:string, segredo:string, fetch?:typeof fetch}} o */
  constructor(o) { this.o = o; this.f = o.fetch || fetch; }
  async chamar(corpo) {
    const txt = JSON.stringify(corpo), ts = String(Date.now());
    const sig = crypto.createHmac('sha256', this.o.segredo).update(ts + '.' + txt).digest('hex');
    let ultimo;
    for (let i = 0; i < 3; i++) {   // tenta 3 vezes (o id da partida garante que não conta duas vezes)
      try {
        const r = await this.f(this.o.url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mw-ts': ts, 'x-mw-assinatura': sig }, body: txt, signal: AbortSignal.timeout(8000) });
        const j = await r.json();
        if (r.status < 500) return j;
        ultimo = new Error('http ' + r.status);
      } catch (e) { ultimo = e; }
      await new Promise(res => setTimeout(res, 500 * (i + 1)));
    }
    throw ultimo;
  }
  async estado(uids) {
    const j = await this.chamar({ acao: 'estado', usuarios: uids.map(semPrefixo) });
    const out = {}; for (const u of uids) out[u] = j.estado[semPrefixo(u)];
    return out;
  }
  async recusa(uid, n) { return this.chamar({ acao: 'recusa', usuario: semPrefixo(uid), n }); }
  async relatar(rel) {
    const j = await this.chamar({ acao: 'relatar', partida: rel });
    if (j && j.jogadores) j.jogadores = j.jogadores.map(x => ({ ...x, id: 'u_' + x.id }));
    return j;
  }
}
