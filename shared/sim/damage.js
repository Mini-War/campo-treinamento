// @ts-check
// Regras de dano (cópia do hitDamage e do cálculo por parte do corpo do shoot() em js/game.js), sem Three.js.
// pt = 'head' | 'body' | 'leg'; ds = distância em metros; wb = a bala atravessou parede antes.

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/** dano bruto de um bago/bala antes de colete e capacete */
export function rawDamage(W, pt, dist, mul = 1) {
  let d = W.dmg * mul;
  if (W.fall) d *= clamp(1 - (dist - W.fall[0]) / (W.fall[1] - W.fall[0]), .15, 1);
  return d * (pt === 'head' ? W.head : pt === 'body' ? 1 : (W.limb || .8));
}

/**
 * Dano final no alvo v ({hp, armor, helmet}); muda v.armor como o jogo faz.
 * @param {{hp:number,armor?:number,helmet?:boolean}} v
 */
export function hitDamage(v, dmg, W, pt, ds = 0, wb = false) {
  if (W && W.oneShot && !W.proj) return wb && pt === 'leg' ? Math.max(1, v.hp - 5) : 999;
  if (W && W.chestKill && (pt === 'head' || pt === 'body' && !wb)) return 999;
  if (W && W.chestKill && pt === 'body' && wb) return 85;
  if (pt === 'head') {
    if (W && W.hsKill) { if (ds <= W.hsKill || !v.helmet) return Math.max(dmg, 999); return 100 - W.hsLeft; }
    if (v.helmet && !(W && W.helmPen)) dmg *= .5;
    return dmg;
  }
  if ((v.armor || 0) > 0 && pt !== 'leg') { const ab = Math.min(v.armor || 0, dmg * .5); v.armor = (v.armor || 0) - ab; dmg -= ab; }
  return dmg;
}

/** índice da esfera de hitParts -> parte do corpo */
export const PART_OF = ['head', 'body', 'leg'];
