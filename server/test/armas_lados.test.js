// Armas por lado (shared/armas.js SIDE): soldado = silêncio e precisão; alienígena = força bruta.
// Confere as regras de dano com e sem colete/capacete, cabeça/corpo/perna, e que o jogo e o servidor usam a mesma tabela.
import test from 'node:test';
import assert from 'node:assert/strict';
import ARMAS from '../../shared/armas.js';
import { hitDamage } from '../../shared/sim/damage.js';

const alvo = (armor, helmet) => ({ hp: 100, armor: armor ? 100 : 0, helmet: !!helmet });
const dano = (k, side, pt, armor, helmet, ds = 10, wb = false) => {
  const W = ARMAS.weap(k, side), v = alvo(armor, helmet);
  const base = W.dmg * (pt === 'head' ? W.head : pt === 'body' ? 1 : (W.limb || .8));
  return ARMAS.hitDamageW(v, base, pt === 'head', W, { pt, ds, wb });
};
const mata = d => d >= 100;

test('lado pelo personagem', () => {
  assert.equal(ARMAS.sideOfChar('alien3'), 'r');
  assert.equal(ARMAS.sideOfChar('sold2'), 'b');
  assert.equal(ARMAS.sideOfChar(''), 'b');
  assert.equal(ARMAS.sideOfChar(undefined), 'b');
});

test('weapFor: mesmo objeto sempre, base intacta, arma sem diferença volta a própria', () => {
  assert.equal(ARMAS.weap('awm', 'b'), ARMAS.weap('awm', 'b'));
  assert.notEqual(ARMAS.weap('awm', 'b'), ARMAS.weap('awm', 'r'));
  assert.equal(ARMAS.WEAP.awm.oneShot, 1);
  assert.equal(ARMAS.WEAP.awm.dmg, 120);
  assert.equal(ARMAS.weap('rifle', 'b'), ARMAS.WEAP.rifle);
  assert.equal(ARMAS.weap('awm', 'b').name, undefined);
  const jogo = Object.assign({ name: 'Ceifadora' }, ARMAS.WEAP.awm);   // o jogo tem o próprio objeto (com nome e modelo)
  assert.equal(ARMAS.weapFor(jogo, 'awm', 'b').name, 'Ceifadora');
  assert.equal(ARMAS.weapFor(jogo, 'awm', 'b').bareKill, 1);
});

test('Ceifadora do SOLDADO: 1 tiro em qualquer parte só sem armadura; com armadura só a cabeça', () => {
  for (const pt of ['head', 'body', 'arm', 'leg']) assert.ok(mata(dano('awm', 'b', pt, false, false)), 'sem armadura ' + pt);
  // com colete e capacete
  assert.ok(mata(dano('awm', 'b', 'head', true, true)), 'cabeça com capacete mata');
  for (const pt of ['body', 'arm', 'leg']) assert.ok(!mata(dano('awm', 'b', pt, true, true)), 'com armadura ' + pt + ' não mata');
  assert.equal(Math.round(dano('awm', 'b', 'body', true, true)), 71);   // 95 - 25% no colete
  // só capacete, sem colete: o corpo leva 95 (não mata), cabeça mata
  assert.ok(!mata(dano('awm', 'b', 'body', false, true)));
  assert.ok(mata(dano('awm', 'b', 'head', false, true)));
  // só colete: cabeça mata, corpo não
  assert.ok(mata(dano('awm', 'b', 'head', true, false)));
  assert.ok(!mata(dano('awm', 'b', 'body', true, false)));
  // varada de parede no pé sem armadura: deixa com 5 (como a Ceifadora antiga)
  assert.equal(dano('awm', 'b', 'leg', false, false, 10, true), 95);
  const W = ARMAS.weap('awm', 'b'); assert.ok(W.quiet && !W.zl1, 'silenciada e com 2 zooms');
});

test('Ceifadora do ALIEN: 1 tiro mata com ou sem armadura, 1 zoom médio, barulhenta', () => {
  for (const a of [false, true]) for (const h of [false, true]) for (const pt of ['head', 'body', 'arm', 'leg']) assert.ok(mata(dano('awm', 'r', pt, a, h)), `${pt} colete=${a} capacete=${h}`);
  const W = ARMAS.weap('awm', 'r'); assert.ok(!W.quiet && W.zl1 && W.zFov > 11 && W.zFov < 28);
});

test('Trovão do SOLDADO: cabeça mata só sem capacete; silencioso, menos recuo e volta mais rápido', () => {
  assert.ok(mata(dano('revolver', 'b', 'head', false, false)));
  assert.ok(mata(dano('revolver', 'b', 'head', true, false)));
  assert.ok(!mata(dano('revolver', 'b', 'head', false, true, 5)), 'com capacete não mata nem de perto');
  assert.ok(!mata(dano('revolver', 'b', 'body', false, false)));
  const B = ARMAS.WEAP.revolver, W = ARMAS.weap('revolver', 'b');
  assert.ok(W.quiet && W.spread < B.spread && W.rcM < 1 && W.rec < .12 && W.rcRec > 1);
});

test('Trovão do ALIEN: cabeça mata mesmo com capacete (qualquer distância); mira volta devagar', () => {
  for (const ds of [5, 30, 80]) assert.ok(mata(dano('revolver', 'r', 'head', true, true, ds)), 'cabeça com capacete a ' + ds + ' m');
  assert.ok(!mata(dano('revolver', 'r', 'body', false, false)));
  const W = ARMAS.weap('revolver', 'r'); assert.ok(!W.quiet && W.rec > .12 && W.rcRec < 1);
  // a base (sem lado) continua a antiga: mata com capacete só até 20 m
  assert.ok(mata(ARMAS.hitDamage(alvo(true, true), 110, true, 'revolver', { pt: 'head', ds: 15 })));
  assert.ok(!mata(ARMAS.hitDamage(alvo(true, true), 110, true, 'revolver', { pt: 'head', ds: 30 })));
});

test('outras armas: soldado silenciado/preciso, alien com mais dano', () => {
  for (const k of ['hunt', 'p90']) assert.ok(ARMAS.weap(k, 'b').quiet, k + ' soldado silenciada');
  for (const k of ['hunt', 'p90', 'semi']) assert.ok(ARMAS.weap(k, 'r').dmg > ARMAS.WEAP[k].dmg, k + ' alien mais dano');
  assert.ok(ARMAS.weap('semi', 'b').rcM < 1 && ARMAS.weap('semi', 'r').rcM > 1);
  // nenhuma arma de alien é silenciada pelo lado
  for (const k in ARMAS.SIDE.r) assert.ok(!ARMAS.SIDE.r[k].quiet, k);
});

test('servidor: shared/sim/damage.js dá o mesmo que o jogo com a arma do lado', () => {
  for (const side of ['b', 'r']) for (const pt of ['head', 'body', 'leg']) for (const a of [0, 1]) for (const h of [0, 1]) {
    const W = ARMAS.weap('awm', side), v1 = alvo(a, h), v2 = alvo(a, h);
    assert.equal(hitDamage(v1, 95, W, pt, 12), ARMAS.hitDamageW(v2, 95, pt === 'head', W, { pt, ds: 12 }));
    assert.equal(v1.armor, v2.armor);
  }
});

test('marcas da tela da arma', () => {
  const n = (k, s) => ARMAS.traits(ARMAS.weap(k, s)).map(t => t.k);
  assert.deepEqual(n('awm', 'b').slice(0, 3), ['sil', 'z2', 'bare']);
  assert.deepEqual(n('awm', 'r').slice(0, 3), ['alto', 'z1', 'os']);
  assert.ok(n('revolver', 'b').includes('hs') && n('revolver', 'b').includes('prec'));
  assert.ok(n('revolver', 'r').includes('hsc') && n('revolver', 'r').includes('bruta'));
  assert.deepEqual(ARMAS.traits(ARMAS.WEAP.rocket), []);
});
