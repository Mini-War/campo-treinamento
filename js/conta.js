// Conta do jogador no Supabase: entrar com Google, jogar como convidado e guardar o progresso na nuvem.
// Fica fora do game.js de propósito. O jogo só avisa o que aconteceu (MWConta.ev) e expõe window.__mw (P, S, save, refresh).
//
// Como funciona:
//  * O jogo continua rodando tudo no aparelho, na hora (funciona sem internet).
//  * Cada partida, compra e missão vira um "evento" numa fila (localStorage mw_fila). Com internet, a fila é mandada
//    para as funções mw_* do banco, que conferem e calculam os valores. O que volta do servidor é o valor certo
//    e substitui o do aparelho (se alguém mexer no localStorage, a nuvem desfaz).
//  * Teclas, sensibilidade, mira etc. (tudo do S menos o progresso) vão para a tabela config.
//  * Na primeira vez que entra numa conta, o progresso que já estava no aparelho é levado para a nuvem (mw_importar, com teto).
'use strict';
(function () {
  const CFG = window.MW_SUPABASE || {};
  const ligado = !!(CFG.url && CFG.chave);
  const L = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  };
  const $ = id => document.getElementById(id);
  const VER = (/[?&]v=(\d+)/.exec((document.currentScript || {}).src || '') || [])[1] || '';
  const API = window.MWConta = {
    ligado, user: null, anonimo: false, estado: null, sb: null, pronto: false,
    ev, entrarGoogle, convidado, sair, apagarConta, sincronizar: () => sync(),
    // para o servidor de partidas (server/): manda este token no "hello" (AUTH_MODE=jwt)
    async token() { if (!API.sb) return null; const { data } = await API.sb.auth.getSession(); return data.session ? data.session.access_token : null },
    pendentes: () => fila().filter(e => !API.user || e.uid === API.user.id).length
  };
  if (!ligado) return;

  // ---------- fila de eventos (sobrevive a fechar o jogo e a ficar sem internet) ----------
  const fila = () => L.get('mw_fila', []);
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const iso = d => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d || ''); return m ? m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0') : null };
  function ev(t, d) {
    const uid = API.user ? API.user.id : L.get('mw_conta_uid', '');
    if (!uid) return;                               // nunca entrou numa conta: fica só no aparelho (vai na importação)
    const f = fila(); f.push({ uid, t, id: uuid(), d: d || {}, em: Date.now() }); if (f.length > 300) f.splice(0, f.length - 300);
    L.set('mw_fila', f); setTimeout(sync, 300);
  }

  // ---------- carrega o supabase-js (só quando o login está ligado) ----------
  function carregar() {
    return new Promise((ok, erro) => {
      if (window.supabase && window.supabase.createClient) return ok();
      const s = document.createElement('script');
      s.src = 'js/supabase.min.js' + (VER ? '?v=' + VER : ''); s.onload = ok; s.onerror = erro; document.head.appendChild(s);
    });
  }
  const espera = (p, ms) => Promise.race([p, new Promise((_, e) => setTimeout(() => e(new Error('tempo esgotado')), ms || 15000))]);
  async function rpc(nome, args) {
    const { data, error } = await espera(API.sb.rpc(nome, args || {}));
    if (error) { const e = new Error(error.message || 'erro'); e.servidor = /^[0-9A-Z]{5}$/.test(error.code || ''); e.code = error.code || ''; throw e }
    return data;
  }

  // ---------- volta do Google ----------
  const voltaUrl = () => location.origin + location.pathname;
  async function entrarGoogle() {
    await iniciar(); if (!API.sb) { iniciando = null; throw new Error('sem conexão') }
    sessionStorage.setItem('mw_login_pend', '1');
    const opts = { redirectTo: voltaUrl(), queryParams: { prompt: 'select_account' } };
    // convidado que entra com Google: mesma conta, progresso continua (precisa do "Manual linking" ligado no Supabase)
    if (API.user && API.anonimo) {
      const { error } = await API.sb.auth.linkIdentity({ provider: 'google', options: opts });
      if (!error) return new Promise(() => { });
    }
    const { error } = await API.sb.auth.signInWithOAuth({ provider: 'google', options: opts });
    if (error) throw error;
    return new Promise(() => { });                  // a página vai para o Google e volta
  }
  async function convidado() {
    await iniciar(); if (!API.sb || API.user) return API.user;
    const { data, error } = await espera(API.sb.auth.signInAnonymously(), 12000);
    if (error) { console.warn('[conta] convidado sem nuvem:', error.message); return null }
    return data.user;
  }
  async function sair() {
    if (!API.sb) return; await API.sb.auth.signOut({ scope: 'local' }); API.user = null; API.estado = null; desenharPerfil();
  }
  async function apagarConta() {
    await rpc('mw_apagar_conta'); await API.sb.auth.signOut({ scope: 'local' });
    L.set('mw_conta_uid', ''); L.set('mw_fila', fila().filter(e => e.uid !== (API.user && API.user.id)));
    API.user = null; API.estado = null; desenharPerfil();
  }

  // ---------- aplicar o que veio da nuvem no jogo ----------
  function aplicar(st) {
    const G = window.__mw; if (!G || !st || !st.perfil) return; const P = G.P, f = st.perfil;
    API.estado = st;
    P.lvl = f.nivel; P.xp = f.xp; P.gold = f.ouro; P.dia = f.diamante; P.games = f.partidas; P.wins = f.vitorias; P.kills = f.abates;
    const own = { chars: [], wing: [], hat: [], sword: ['ciano'], perks: {}, gsk: [], fin: [], anun: [], item: [] };   // item: itens da partida liberados (0010_itens_loja.sql)
    for (const i of st.inventario || []) { if (i.tipo === 'perks') own.perks[i.item] = i.nivel; else if (own[i.tipo] && !own[i.tipo].includes(i.item)) own[i.tipo].push(i.item) }
    P.own = own;
    if (f.equipado) P.eq = Object.assign({ wing: '', hat: '', sword: 'ciano', perks: ['', ''], gsk: {} }, f.equipado);
    if (f.avatar) P.av = f.avatar;
    if (f.nome && f.nome !== 'Jogador') G.S.name = f.nome;
    // boas-vindas (0008): conta que já recebeu o presente não vê o questionário de novo; prêmio do tutorial só uma vez
    if (f.boas_vindas_em) { if (!G.S.bv || typeof G.S.bv !== 'object') G.S.bv = {}; G.S.bv.ok = 1 }
    if (f.tutorial_em) { if (!G.S.tut || typeof G.S.tut !== 'object') G.S.tut = {}; G.S.tut.premio = 1 }
    if (P.daily) for (const m of st.missoes || []) if (m.dia === iso(P.daily.day)) {
      if (m.vaga === 9) P.daily.bonus = true; else if (P.daily.list[m.vaga]) P.daily.list[m.vaga].claimed = true;
    }
    G.save(); G.refresh(); base(); desenharPerfil();
  }
  // o que é "configuração" (vai para a tabela config): tudo do S menos progresso e o mapa do editor
  function cfgLocal() {
    const S = window.__mw.S, o = {};
    for (const k in S) if (k !== 'prof' && k !== 'custom' && k !== 'name') o[k] = S[k];
    if (S.prof && S.prof.daily) o.daily = S.prof.daily;
    return o;
  }
  function aplicarCfg(d) {
    const G = window.__mw, S = G.S;
    for (const k in d) { if (k === 'prof' || k === 'custom' || k === 'name' || k === '_t') continue; if (k === 'daily') { S.prof.daily = d.daily; continue } S[k] = d[k] }
    G.save(); G.refresh();
  }
  // "foto" do que o servidor já sabe, para perceber mudanças feitas no jogo que não são eventos (equipar, nome, foto, teclas)
  let ult = {};
  function base() { const P = window.__mw.P, S = window.__mw.S; ult.eq = JSON.stringify(P.eq); ult.nome = S.name; ult.av = P.av || '' }
  function exportar() {
    const P = window.__mw.P, it = [];
    for (const t of ['chars', 'wing', 'hat', 'sword', 'gsk', 'fin', 'anun', 'item']) for (const i of (P.own[t] || [])) if (!(t === 'sword' && i === 'ciano')) it.push({ tipo: t, item: i, nivel: 0 });
    for (const k in (P.own.perks || {})) it.push({ tipo: 'perks', item: k, nivel: P.own.perks[k] });
    return { lvl: P.lvl, xp: P.xp, gold: P.gold, dia: P.dia, games: P.games, wins: P.wins, kills: P.kills, itens: it, eq: P.eq };
  }

  const semFuncao = err => err.code === 'PGRST202' || err.code === '42883' || /could not find the function|schema cache|does not exist/i.test(err.message || '');
  // pacote da loja (coleção com desconto). Precisa do 0006_pacotes.sql no Supabase. Se ele ainda não foi colado,
  // compra item por item pelo preço normal (o servidor cobra o preço cheio e o saldo do jogo é corrigido pelo servidor).
  async function comprarPacote(d) {
    try { return await rpc('mw_comprar_pacote', { pacote: d.pacote }) }
    catch (err) {
      const falta = err.code === 'PGRST202' || err.code === '42883' || /could not find the function|schema cache|does not exist/i.test(err.message || '');
      if (!falta) throw err;
      console.warn('[conta] mw_comprar_pacote não existe ainda (cole o 0006_pacotes.sql): comprando item por item');
      let st = null;
      for (const [tipo, item] of (d.itens || [])) { try { st = await rpc('mw_comprar', { tipo, item, nivel: 0 }) } catch (e2) { if (!e2.servidor) throw e2; console.warn('[conta] item do pacote recusado:', item, e2.message) } }
      return st;
    }
  }

  // ---------- sincronizar ----------
  let rodando = false, deNovo = false, primeira = true;
  async function sync() {
    if (!API.sb || !API.user || !window.__mw) return;
    if (rodando) { deNovo = true; return } rodando = true; status('Salvando…');
    try {
      const uid = API.user.id; let st = null, corrigir = false;
      // mudanças feitas no aparelho desde a última vez (guardadas antes que a resposta do servidor sobrescreva)
      const P = window.__mw.P, S = window.__mw.S;
      const loc = primeira ? null : { eq: JSON.parse(JSON.stringify(P.eq)), nome: S.name, av: P.av || '' };
      const eqMudou = loc && JSON.stringify(loc.eq) !== ult.eq, nomeMudou = loc && (loc.nome !== ult.nome || loc.av !== ult.av);
      // 1. manda a fila, um por vez, na ordem
      const pular = new Set();                    // eventos que esperam uma migração nova (ficam na fila para a próxima vez)
      for (; ;) {
        const f = fila(), e = f.find(x => x.uid === uid && !pular.has(x.id)); if (!e) break;
        try {
          const d = e.d;
          if (e.t === 'partida') st = await rpc('mw_partida', { p: { id: e.id, vitoria: d.vitoria, abates: d.abates, extra: d.extra, modo: d.modo } });
          else if (e.t === 'compra') st = await rpc('mw_comprar', { tipo: d.tipo, item: d.item, nivel: d.nivel | 0 });
          else if (e.t === 'pacote') st = await comprarPacote(d);
          else if (e.t === 'missao') st = await rpc('mw_missao', { dia: iso(d.dia), vaga: d.vaga, xp: d.xp, ouro: d.ouro });
          else if (e.t === 'bonus') st = await rpc('mw_missao', { dia: iso(d.dia), vaga: 9 });
          // presente do questionário e prêmio do tutorial (precisam do 0008_boas_vindas.sql)
          else if (e.t === 'boasvindas') st = await rpc('mw_boas_vindas', { itens: d.itens || [], respostas: d.resp || {} });
          else if (e.t === 'tutorial') st = await rpc('mw_tutorial', { so_marcar: !!d.so_marcar });
        } catch (err) {
          if (semFuncao(err)) { pular.add(e.id); console.warn('[conta] falta colar a migração de', e.t, '(fica na fila)'); continue }
          if (!err.servidor) throw err; corrigir = true; console.warn('[conta] recusado:', e.t, err.message)
        }
        L.set('mw_fila', fila().filter(x => x.id !== e.id));
      }
      // 2. primeira vez nesta conta: leva o progresso do aparelho; depois, a nuvem manda
      if (primeira) {
        st = await rpc('mw_estado'); const antes = L.get('mw_conta_uid', '');
        if (!st.perfil.importado_em && (antes === '' || antes === uid)) {
          st = await rpc('mw_importar', { p: exportar() });
          // presente e prêmio do tutorial recebidos no aparelho: o servidor anota (uma vez por conta); itens já vieram na importação
          try {
            const S0 = window.__mw.S, bv = S0.bv, tu = S0.tut;
            if (bv && bv.ok && Array.isArray(bv.itens) && bv.itens.length && !st.perfil.boas_vindas_em) st = await rpc('mw_boas_vindas', { itens: bv.itens.map(x => ({ tipo: x[0], item: x[1] })), respostas: bv.r || {} });
            if (tu && tu.premio && !st.perfil.tutorial_em) st = await rpc('mw_tutorial', { so_marcar: true });
          } catch (e) { if (!semFuncao(e) && !e.servidor) throw e }
          const S = window.__mw.S; if (st.perfil.nome === 'Jogador' && S.name && S.name !== 'Jogador') try { st = await rpc('mw_nome', { nome: S.name, avatar: window.__mw.P.av || '' }) } catch (e) { }
        }
        L.set('mw_conta_uid', uid);
        const nuvem = st.config || {}, tLocal = L.get('mw_cfg_t', 0), doAparelho = L.get('mw_cfg_uid', '') === uid;
        if (nuvem._t && (!doAparelho || nuvem._t > tLocal)) { aplicarCfg(nuvem); ult.cfg = JSON.stringify(cfgLocal()) }
        else ult.cfg = '';                            // nuvem sem config, ou a do aparelho é mais nova: manda a do aparelho
        L.set('mw_cfg_uid', uid); primeira = false;
      }
      // 3. mudanças que não são eventos
      if (st) aplicar(st);
      else if (corrigir) aplicar(await rpc('mw_estado'));
      if (eqMudou) aplicar(await rpc('mw_equipar', { eq: loc.eq }));
      if (nomeMudou) {
        try { aplicar(await rpc('mw_nome', { nome: loc.nome, avatar: loc.av })) } catch (e) { if (!e.servidor) throw e; ult.nome = loc.nome; ult.av = loc.av }
      }
      const c = cfgLocal(), cj = JSON.stringify(c);
      if (cj !== ult.cfg) {
        const t = Date.now(); c._t = t;
        const { error } = await espera(API.sb.from('config').upsert({ usuario: uid, dados: c, atualizado_em: new Date(t).toISOString() }));
        if (error) throw error; ult.cfg = cj; L.set('mw_cfg_t', t);
      }
      status(''); API.pronto = true;
    } catch (err) {
      status(navigator.onLine === false ? 'Sem internet: salvo no aparelho, manda depois' : 'Não deu para salvar agora, tento de novo');
      console.warn('[conta] sync:', err && err.message);
    } finally { rodando = false; if (deNovo) { deNovo = false; setTimeout(sync, 500) } }
  }
  let stTxt = '';
  function status(t) { stTxt = t; const e = $('contaSt'); if (e) e.textContent = textoStatus() }
  const textoStatus = () => stTxt || (API.pendentes() ? API.pendentes() + ' mudança(s) esperando internet' : API.user ? 'Tudo salvo na nuvem' : '');

  // ---------- caixinha da conta no Perfil ----------
  function desenharPerfil() {
    const card = document.querySelector('#pProf .card'); if (!card) return;
    let box = $('contaBox');
    if (!box) { box = document.createElement('div'); box.id = 'contaBox'; box.className = 'contabox'; const row = card.querySelector('.profrow'); (row ? row.nextSibling : null) ? card.insertBefore(box, row.nextSibling) : card.appendChild(box) }
    const lv = card.querySelector('.lvtest'); if (lv) lv.remove();   // botões antigos de nível: ninguém usa mais (contas de teste no lugar)   // o botão de teste de nível não vale com a nuvem (ela desfaz)
    box.textContent = '';
    const p = document.createElement('p'); p.className = 'whint';
    const st = document.createElement('p'); st.className = 'whint'; st.id = 'contaSt';
    const acts = document.createElement('div'); acts.className = 'acts';
    const bt = (txt, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ' + (cls || ''); b.textContent = txt; b.addEventListener('click', fn); acts.appendChild(b); return b };
    const google = () => entrarGoogle().catch(() => { p.textContent = 'Não deu para entrar agora. Confira a internet e tente de novo.' });
    if (!API.user) { p.textContent = 'Seu progresso está salvo só neste aparelho. Entre com Google para guardar na nuvem e jogar em outro celular ou PC.'; bt('Entrar com Google', '', google) }
    else if (API.anonimo) { p.textContent = 'Você é convidado: o progresso já vai para a nuvem, mas só volta neste aparelho. Entre com Google para não perder ao trocar de aparelho.'; bt('Entrar com Google', '', google) }
    else {
      const m = API.user.user_metadata || {}; p.textContent = 'Conectado com Google' + (m.full_name || m.name ? ': ' + (m.full_name || m.name) : '') + '. Seu progresso fica salvo na nuvem.';
      bt('Sair', 'g', () => sair());
      bt('Apagar minha conta', 'g', async () => {
        if (!confirm('Apagar sua conta do Mini War? Nível, moedas, diamantes, itens e configurações salvos na nuvem serão apagados para sempre.')) return;
        if (!confirm('Tem certeza? Não dá para desfazer.')) return;
        try { await apagarConta(); p.textContent = 'Conta apagada. O progresso neste aparelho continua aqui.' } catch (e) { p.textContent = 'Não deu para apagar agora. Tente de novo com internet.' }
      });
    }
    // sem conta: dá para zerar o progresso do aparelho
    if (!API.user) bt('Zerar meu progresso', 'g', () => {
      if (!confirm('Zerar o seu progresso neste aparelho? Nível, XP, moedas, diamantes, itens e missões voltam ao começo. (Configurações e teclas continuam.)')) return;
      zerarLocal(); location.reload();
    });
    box.append(p, st, acts); st.textContent = textoStatus();
    // painel de teste: só aparece quando o SERVIDOR diz que esta conta é testadora (coluna testador, ligada só pelo painel do Supabase)
    if (API.user && API.estado && API.estado.perfil && API.estado.perfil.testador) box.appendChild(painelTeste());
  }

  // ---------- zerar e painel de teste ----------
  function zerarLocal() {
    const G = window.__mw; if (!G) return; const P = G.P;
    Object.assign(P, { lvl: 1, xp: 0, gold: 300, dia: 20, av: '', games: 0, wins: 0, kills: 0, daily: null,
      own: { chars: [], wing: [], hat: [], sword: ['ciano'], perks: {}, gsk: [], fin: [], anun: [], item: [] }, eq: { wing: '', hat: '', sword: 'ciano', perks: ['', ''], gsk: {} } });
    G.save();
  }
  function painelTeste() {
    const d = document.createElement('div'); d.className = 'testebox';
    const h = document.createElement('b'); h.textContent = 'Painel de teste (só contas de teste)'; d.appendChild(h);
    const msg = document.createElement('p'); msg.className = 'whint';
    const linha = document.createElement('div'); linha.className = 'acts';
    const exec = async (acao, valor, recarregar) => {
      msg.textContent = 'Fazendo…';
      try { aplicar(await rpc('mw_teste', { acao, valor: valor | 0 })); msg.textContent = 'Feito.'; if (recarregar) location.reload() }
      catch (e) { msg.textContent = 'Não deu: ' + e.message }
    };
    const bt = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm g'; b.textContent = txt; b.addEventListener('click', fn); linha.appendChild(b) };
    const P = () => window.__mw.P;
    bt('Nível −10', () => exec('nivel', P().lvl - 10)); bt('Nível −1', () => exec('nivel', P().lvl - 1));
    bt('Nível +1', () => exec('nivel', P().lvl + 1)); bt('Nível +10', () => exec('nivel', P().lvl + 10)); bt('Nível 100', () => exec('nivel', 100));
    bt('+10.000 ouro', () => exec('ouro', 10000)); bt('+500 diamantes', () => exec('diamante', 500));
    bt('Liberar tudo da loja', () => exec('liberar', 0));
    bt('Zerar progresso', () => { if (confirm('Zerar o progresso desta conta de teste (nível 1, moedas iniciais, sem itens)?')) exec('zerar', 0, true) });
    d.append(linha, msg); return d;
  }

  // ---------- tela de início ----------
  let tituloOk = false;
  function ligarTitulo() {
    const T = window.MWTitle; if (!T || tituloOk) return; tituloOk = true;
    T.providers.google = async () => {
      if (API.user && !API.anonimo) return { id: API.user.id, nome: (API.user.user_metadata || {}).full_name || '' };
      return entrarGoogle();
    };
    T.onStart.push(u => { if (!u && !API.user && T.loginEnabled) convidado() });   // convidado: cria uma conta anônima em segundo plano (se o Supabase permitir)
  }
  function tituloComConta() {
    const g = $('tGoogle'); if (!g || !g.isConnected || !API.user || API.anonimo) return;
    const m = API.user.user_metadata || {}, n = (m.full_name || m.name || '').split(' ')[0];
    const tx = [...g.childNodes].find(x => x.nodeType === 3); if (tx) tx.textContent = n ? 'Jogar como ' + n : 'Continuar com Google';
    const gu = $('tGuest'); if (gu) gu.hidden = true;
    if (sessionStorage.getItem('mw_login_pend')) { sessionStorage.removeItem('mw_login_pend'); const msg = $('tMsg'); if (msg) msg.textContent = 'Pronto, você entrou! Toque para jogar.' }
  }

  // ---------- começo ----------
  let iniciando = null;
  function iniciar() { return iniciando || (iniciando = iniciar2()) }
  async function iniciar2() {
    try { await carregar() } catch (e) { console.warn('[conta] sem supabase-js (sem internet?)'); return }
    API.sb = window.supabase.createClient(CFG.url, CFG.chave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'mw_auth' } });
    // voltou do Google com erro: conta Google já existe em outro usuário → entra nela (o convidado deste aparelho fica para trás)
    const q = new URLSearchParams(location.search + '&' + location.hash.slice(1));
    if (q.get('error_code') === 'identity_already_exists') { await API.sb.auth.signOut({ scope: 'local' }); API.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: voltaUrl() } }); return }
    if (q.get('error')) { const m = $('tMsg'); if (m) m.textContent = 'Não deu para entrar com Google. Tente de novo ou jogue como convidado.' }
    API.sb.auth.onAuthStateChange((evento, sess) => {
      const u = sess ? sess.user : null, mudou = (u && u.id) !== (API.user && API.user.id);
      API.user = u; API.anonimo = !!(u && u.is_anonymous);
      if (mudou) primeira = true;
      limparUrl();
      setTimeout(() => { tituloComConta(); desenharPerfil(); if (u && mudou) sync() }, 0);
    });
  }
  // tira da barra de endereço o ?code=... que o Google/Supabase deixam na volta
  function limparUrl() {
    const u = new URL(location.href); let m = false;
    for (const k of ['code', 'state', 'error', 'error_code', 'error_description']) if (u.searchParams.has(k)) { u.searchParams.delete(k); m = true }
    if (/access_token|error_description/.test(u.hash)) { u.hash = ''; m = true }
    if (m) history.replaceState(null, '', u.pathname + u.search + u.hash);
  }
  function esperarJogo() { if (window.__mw) { ligarTitulo(); desenharPerfil(); iniciar(); return } setTimeout(esperarJogo, 100) }
  ligarTitulo();
  esperarJogo();
  // perfil aberto: redesenha; de tempos em tempos: manda mudanças (teclas, equipar, nome) e o que ficou na fila
  { const pp = $('pProf'); if (pp) new MutationObserver(() => { if (pp.classList.contains('show')) desenharPerfil() }).observe(pp, { attributes: true, attributeFilter: ['class'] }) }
  setInterval(() => { if (API.user && !document.hidden) sync() }, 20000);
  addEventListener('online', () => setTimeout(sync, 1000));
  document.addEventListener('visibilitychange', () => { if (document.hidden && API.user) sync() });
})();
