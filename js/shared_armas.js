// CÓPIA de shared/armas.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// Tabela ÚNICA das armas do Mini War (os números que mudam o jogo). O jogo (js/game.js) e o servidor leem daqui.
// Nomes, textos, preços da loja, modelos e sons continuam no js/game.js; tudo que decide tiro, dano e munição fica aqui.
//
// Campos: dmg = dano no corpo sem colete; head = vezes na cabeça; limb = vezes em braço/perna (padrão 0,8); rate = segundos
// entre tiros; mag = pente; res = reserva; reload = segundos para recarregar; shell = recarrega bala por bala (s por bala);
// spread = espalhamento base; zoomSpread = espalhamento com a luneta; pellets = bagos por tiro; range = alcance; fall = [começa,
// termina] a queda de dano (m); ads = tem mira; scope = luneta; x2/zl1/dot = tipo de mira; semi = um tiro por toque;
// burst/burstCd = rajada; proj = projétil (gren/rocket/arrow); blast = raio da explosão; spd/grav = projétil; flame = fogo;
// quiet = não aparece no radar; oneShot = mata em qualquer parte; chestKill = cabeça e peito matam; hsKill/hsLeft = até quantos
// metros a cabeça mata mesmo com capacete (depois deixa com hsLeft); helmPen = capacete não segura; moveM/stillM/hipM/sprayK/rcM =
// espalhamento andando/parado/sem mirar, abertura da rajada e recuo no modo bomba; cat = categoria (fuzil, sub, pist, snip, d12...).
// Lados (SIDE): a mesma arma muda um pouco no soldado (b) e no alienígena (r). Campos novos: bareKill = 1 tiro mata em qualquer
// parte só se o alvo estiver SEM colete e SEM capacete (cabeça mata sempre); vestAb = quanto do dano o colete segura (padrão 0,5);
// rec = tempo para a mira (rajada) voltar ao centro no modo bomba (padrão 0,12; maior = mais lento); rcRec = velocidade com que a
// câmera desce depois do recuo (padrão 1); zFov = campo de visão do zoom único (zl1). Use weapFor(arma, nome, lado).
//
// Navegador: cópia js/shared_armas.js (tools/copiar_shared.sh; o site não publica shared/) -> window.MW_ARMAS.  Node: import ARMAS from '../../shared/armas.js'
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.MW_ARMAS = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const A = {
    // armas de fogo (as que não estão na lista oficial ficam escondidas no jogo, mas continuam aqui)
    WEAP: {
    rifle: { dmg: 30, head: 4, rate: 0.1, mag: 30, res: 90, reload: 1.6, spread: 0.013, pellets: 1, range: 90, ads: true, cat: 'fuzil', dot: 1, hsKill: 20, hsLeft: 5, sprayK: 0.6 },
    smg: { dmg: 10, head: 1.8, rate: 0.065, mag: 35, res: 105, reload: 1.4, spread: 0.02, pellets: 1, range: 60, fall: [18, 45], ads: true, cat: 'sub' },
    pistol: { dmg: 12.5, head: 1.6, rate: 0.15, mag: 12, res: 48, reload: 1.1, spread: 0.01, pellets: 1, range: 70, ads: false, cat: 'pist', limb: 0.8, semi: 1 },
    revolver: { dmg: 55, head: 2, rate: 0.5, mag: 6, res: 24, reload: 2, spread: 0.007, pellets: 1, range: 90, ads: false, cat: 'pist', limb: 0.75, semi: 1, moveM: 3, hsKill: 20, hsLeft: 15 },
    revolver_s: { dmg: 32, head: 2, rate: 0.38, mag: 6, res: 30, reload: 1.6, spread: 0.013, pellets: 1, range: 60, ads: true, cat: 'pist' },
    shotgun: { dmg: 12, head: 1.5, rate: 0.85, mag: 6, res: 12, reload: 2, spread: 0.075, pellets: 9, range: 40, fall: [7, 20], cat: 'd12', shell: 0.5, semi: 1 },
    cannon: { dmg: 20, head: 1.3, rate: 0.7, mag: 2, res: 12, reload: 1.8, spread: 0.09, pellets: 7, range: 30, fall: [5, 14], cat: 'd12' },
    sniper: { dmg: 95, head: 99, rate: 1.25, mag: 5, res: 15, reload: 2.3, spread: 0.05, zoomSpread: 0.0015, pellets: 1, range: 160, scope: true, cat: 'snip' },
    dmr: { dmg: 70, head: 2, rate: 0.35, mag: 7, res: 21, reload: 2, spread: 0.035, zoomSpread: 0.001, pellets: 1, range: 140, scope: true, cat: 'snip', chestKill: 1, semi: 1 },
    glauncher: { proj: 'gren', dmg: 105, blast: 4.5, rate: 0.9, mag: 6, res: 18, reload: 2.4, spread: 0.01, pellets: 1, range: 60, cat: 'expl' },
    bow: { proj: 'arrow', spd: 46, grav: 9, dmg: 75, head: 2, rate: 0.75, mag: 1, res: 14, reload: 0.55, spread: 0.004, pellets: 1, range: 70, cat: 'esp' },
    crossbow: { proj: 'arrow', spd: 70, grav: 4, dmg: 90, head: 2, rate: 1.1, mag: 1, res: 12, reload: 1.3, spread: 0.003, pellets: 1, range: 110, ads: true, cat: 'esp' },
    flame: { flame: true, dmg: 6, head: 1, rate: 0.07, mag: 80, res: 160, reload: 2.2, spread: 0.09, pellets: 2, range: 9, cat: 'esp' },
    dual: { dmg: 19, head: 2, rate: 0.12, mag: 24, res: 96, reload: 1.8, spread: 0.022, pellets: 1, range: 55, cat: 'pist' },
    silenciosa: { dmg: 26, head: 4, rate: 0.2, mag: 15, res: 60, reload: 1.2, spread: 0.009, pellets: 1, range: 70, ads: false, quiet: true, cat: 'pist', limb: 0.75, semi: 1 },
    mini: { dmg: 17, head: 2, rate: 0.065, mag: 12, res: 48, reload: 1.3, spread: 0.028, pellets: 1, range: 40, fall: [12, 30], ads: false, cat: 'pist', burst: 3, burstCd: 0.3 },
    granadeira: { proj: 'gren', dmg: 85, blast: 3.6, rate: 1, mag: 1, res: 8, reload: 1.5, spread: 0.01, pellets: 1, range: 45, cat: 'pist' },
    auto12: { dmg: 9, head: 1.4, rate: 0.3, mag: 8, res: 24, reload: 2.2, spread: 0.085, pellets: 8, range: 35, fall: [6, 18], cat: 'd12' },
    uzi: { dmg: 12, head: 1.8, rate: 0.075, mag: 32, res: 96, reload: 1.6, spread: 0.022, pellets: 1, range: 50, fall: [16, 40], ads: true, cat: 'sub' },
    dualuzi: { dmg: 14, head: 1.8, rate: 0.05, mag: 50, res: 100, reload: 2.3, spread: 0.034, pellets: 1, range: 45, fall: [10, 28], cat: 'sub', ads: false, sprayK: 0.45 },
    p90: { dmg: 12, head: 1.9, rate: 0.07, mag: 25, res: 75, reload: 2, spread: 0.016, pellets: 1, range: 65, fall: [16, 40], ads: true, cat: 'sub', dot: 1, sprayK: 0.3 },
    semi: { dmg: 38, head: 3, rate: 0.25, mag: 15, res: 45, reload: 1.7, spread: 0.008, pellets: 1, range: 110, ads: true, cat: 'fuzil', semi: 1, dot: 1, hsKill: 40, hsLeft: 5, hipM: 3 },
    m4: { dmg: 26, head: 2.15, rate: 0.08, mag: 20, res: 60, reload: 1.5, spread: 0.011, pellets: 1, range: 95, ads: true, cat: 'fuzil', helmPen: 1, dot: 1, quiet: true, sprayK: 0.28, rcM: 0.5 },
    lmg: { dmg: 34, head: 4, rate: 0.11, mag: 30, res: 90, reload: 2.4, spread: 0.02, pellets: 1, range: 95, ads: true, cat: 'fuzil', helmPen: 1, x2: 1, sprayK: 0.42 },
    thompson: { dmg: 17, head: 1.8, rate: 0.08, mag: 80, res: 160, reload: 2.4, spread: 0.022, pellets: 1, range: 60, fall: [20, 48], ads: true, cat: 'esp', stillM: 1, sprayK: 0.5 },
    minigun: { dmg: 9, head: 1.5, rate: 0.045, mag: 150, res: 300, reload: 4, spread: 0.02, pellets: 1, range: 60, cat: 'esp', stillM: 0.18, sprayK: 0.1 },
    hunt: { dmg: 75, head: 2, rate: 1, mag: 5, res: 10, reload: 2.6, spread: 0.04, zoomSpread: 0.002, pellets: 1, range: 140, scope: true, cat: 'snip', helmPen: 1, limb: 0.7, shell: 0.55, zl1: 1 },
    awm: { dmg: 120, head: 99, rate: 1.5, mag: 5, res: 15, reload: 2.8, spread: 0.05, zoomSpread: 0.001, pellets: 1, range: 180, scope: true, cat: 'snip', oneShot: 1 },
    rocket: { proj: 'rocket', dmg: 140, blast: 5, rate: 1, mag: 1, res: 6, reload: 2.2, spread: 0.004, pellets: 1, range: 120, cat: 'expl' },
    curta: { dmg: 11, head: 1.5, rate: 0.32, mag: 2, res: 12, reload: 1.7, spread: 0.09, pellets: 8, range: 25, fall: [5, 14], semi: 1, ads: false, cat: 'pist' },
    burst: { dmg: 24, head: 2.5, rate: 0.075, burst: 3, burstCd: 0.33, mag: 24, res: 72, reload: 1.7, spread: 0.011, pellets: 1, range: 95, ads: true, dot: 1, sprayK: 0.5, cat: 'fuzil' },
    },
    // diferenças por lado: soldado (b) = silêncio, mira e precisão; alienígena (r) = força bruta, barulho e menos precisão.
    // O que não está aqui fica igual nos dois lados (tabela WEAP acima). Relatório: relatorios/armas_lados/relatorio.md
    SIDE: {
      b: {
        awm: { oneShot: 0, bareKill: 1, dmg: 95, vestAb: 0.25, quiet: true, rcM: 0.8 },   // 2 zooms (28/11 de campo de visão)
        revolver: { hsKill: 0, quiet: true, spread: 0.005, moveM: 2.2, rcM: 0.6, rec: 0.07, rcRec: 1.6 },
        hunt: { quiet: true, zoomSpread: 0.0012 },
        p90: { quiet: true, spread: 0.014, sprayK: 0.26 },
        semi: { spread: 0.007, rcM: 0.8 },
      },
      r: {
        awm: { zl1: 1, zFov: 17, zoomSpread: 0.0018 },                                  // oneShot continua: mata com ou sem armadura
        revolver: { hsKill: 999, rec: 0.2, rcRec: 0.6, rcM: 1.2 },
        hunt: { dmg: 85, zoomSpread: 0.0028 },
        p90: { dmg: 13.5, spread: 0.019 },
        semi: { dmg: 42, rcM: 1.2 },
      },
    },
    // corpo a corpo: dano, tempo entre golpes (s), alcance (m)
    MELEE: {
    sword: { dmg: 50, rate: 0.42, reach: 3 },
    knife1: { dmg: 40, rate: 0.3, reach: 2.4 },
    knife2: { dmg: 55, rate: 0.45, reach: 2.7 },
    claw: { dmg: 24, rate: 0.55, reach: 2.6 },
    shovel: { dmg: 70, rate: 0.7, reach: 3.2 },
    },
    // força de penetração (quantos "metros de parede" a bala atravessa)
    PEN: { pistol: 0.25, silenciosa: 0.22, mini: 0.18, revolver: 0.5, granadeira: 0, dual: 0.2, shotgun: 0.12, auto12: 0.12, uzi: 0.28, dualuzi: 0.15, p90: 0.32, thompson: 0.3, smg: 0.28, rifle: 0.7, semi: 0.85, m4: 0.55, lmg: 1.1, minigun: 0.4, sniper: 1.3, hunt: 1.2, dmr: 1.6, awm: 2.2, curta: 0.1, burst: 0.6 },
    // resistência de cada material (por metro)
    MATRES: { barreira: 1000000, vidro: 1000000, glass: 0.08, crate: 0.45, wall: 1, metal: 1.35, rock: 3 },
    // postura (em pé, agachado, deitado): velocidade, espalhamento, altura do olho
    STANCE_SPD: [1, .5, .25], STANCE_SPR: [1, .7, .5], STANCE_EYE: [1.6, 1.15, .55],
    // raios das esferas de acerto (cabeça, peito, pernas) em pé, agachado, deitado
    HB_R: [[.45, .5, .36], [.43, .48, .34], [.4, .42, .32]],
    // ordem das partes do corpo (a mais forte ganha quando vários bagos acertam)
    PT_RANK: { leg: 0, arm: 1, body: 2, head: 3 },
  };
  A.penOf = k => A.PEN[k] != null ? A.PEN[k] : .3;
  /** lado pelo personagem: alien1..alien5 = 'r' (alienígena); o resto = 'b' (soldado) */
  A.sideOfChar = ch => /^alien/.test(ch || '') ? 'r' : 'b';
  const _side = new WeakMap();
  /** a arma com as diferenças do lado. base = objeto da arma (WEAP[k] daqui ou a do jogo, com nome e modelo); devolve sempre o mesmo objeto */
  A.weapFor = function (base, k, side) {
    if (!base) return base; const o = A.SIDE[side === 'r' ? 'r' : 'b'][k]; if (!o) return base;
    let c = _side.get(base); if (!c) { c = {}; _side.set(base, c); }
    const sd = side === 'r' ? 'r' : 'b'; if (!c[sd]) c[sd] = Object.assign({}, base, o, { side: sd, baseW: base });
    return c[sd];
  };
  /** o mesmo, pelo nome da arma (tabela daqui) */
  A.weap = (k, side) => A.weapFor(A.WEAP[k], k, side);
  /** marcas que aparecem na tela da arma: silenciada, zooms, regras de 1 tiro etc. W_ = arma já com o lado */
  A.traits = function (W_) {
    const t = []; if (!W_ || W_.proj || W_.flame) return t;
    if (W_.quiet) t.push({ k: 'sil', n: 'Silenciada', d: 'Som baixo, só ouve quem está perto. Não aparece no mapa.' });
    else t.push({ k: 'alto', n: 'Barulhenta', d: 'Cada tiro aparece no mapa dos inimigos.' });
    if (W_.scope) t.push(W_.zl1 ? { k: 'z1', n: '1 zoom', d: 'Um só nível de zoom, médio.' } : { k: 'z2', n: '2 zooms', d: 'Toque na mira de novo para o zoom forte.' });
    if (W_.oneShot) t.push({ k: 'os', n: '1 tiro mata', d: 'Mata com um tiro em qualquer parte, com ou sem armadura.' });
    if (W_.bareKill) t.push({ k: 'bare', n: '1 tiro sem armadura', d: 'Sem colete e capacete: um tiro em qualquer parte. Com armadura: só na cabeça.' });
    if (W_.hsKill >= 999) t.push({ k: 'hsc', n: 'Cabeça fura capacete', d: 'Um tiro na cabeça mata mesmo com capacete.' });
    else if (W_.hsKill) t.push({ k: 'hsc', n: 'Cabeça fura capacete até ' + W_.hsKill + ' m', d: 'Perto, um tiro na cabeça mata mesmo com capacete.' });
    else if (!W_.oneShot && !W_.bareKill && !W_.chestKill && W_.pellets === 1 && W_.dmg * (W_.head || 1) >= 100) t.push({ k: 'hs', n: 'Cabeça sem capacete', d: 'Um tiro na cabeça mata quem está sem capacete.' });
    if (W_.baseW) {
      const B = W_.baseW;
      if ((W_.rcM || 1) < (B.rcM || 1) || W_.spread < B.spread || (W_.rec || .12) < (B.rec || .12)) t.push({ k: 'prec', n: 'Precisa', d: 'Menos recuo e a mira volta rápido para o centro.' });
      if ((W_.rec || .12) > (B.rec || .12) || (W_.rcM || 1) > (B.rcM || 1) || W_.spread > B.spread) t.push({ k: 'bruta', n: 'Coice forte', d: 'Mais recuo: a mira demora para voltar ao centro.' });
      if (W_.dmg > B.dmg) t.push({ k: 'dmg', n: 'Mais dano', d: 'Dano maior que a versão do outro lado.' });
    }
    return t;
  };
  /**
   * dano final de um acerto, com colete e capacete. v = {hp, armor, helmet} (muda v.armor como o jogo);
   * info.pt = head | body | arm | leg; info.ds = distância; info.wb = varou parede
   */
  A.hitDamage = (v, dmg, head, w, info) => A.hitDamageW(v, dmg, head, A.WEAP[w], info);
  /** o mesmo, recebendo a arma (objeto) em vez do nome */
  A.hitDamageW = function (v, dmg, head, W_, info) {
    const pt = (info && info.pt) || (head ? 'head' : 'body'), ds = (info && info.ds) || 0, wb = info && info.wb;
    if (W_ && W_.oneShot && !W_.proj) return wb && pt === 'leg' ? Math.max(1, v.hp - 5) : 999;
    if (W_ && W_.bareKill) {   // sem colete e sem capacete: 1 tiro em qualquer parte; com armadura: só a cabeça mata
      if (pt === 'head') return 999;
      if (!(v.armor > 0) && !v.helmet) return wb && pt === 'leg' ? Math.max(1, v.hp - 5) : 999;
    }
    if (W_ && W_.chestKill && (pt === 'head' || pt === 'body' && !wb)) return 999;
    if (W_ && W_.chestKill && pt === 'body' && wb) return 85;
    if (pt === 'head') {
      if (W_ && W_.hsKill) { if (ds <= W_.hsKill || !v.helmet) return Math.max(dmg, 999); return 100 - W_.hsLeft; }
      if (v.helmet && !(W_ && W_.helmPen)) dmg *= .5; return dmg;
    }
    if (v.armor > 0 && pt !== 'leg') { const ab = Math.min(v.armor, dmg * (W_ && W_.vestAb != null ? W_.vestAb : .5)); v.armor -= ab; dmg -= ab; } return dmg;
  };
  return A;
});
