// @ts-check
// Regras de dano para o servidor: a MESMA função do jogo (shared/armas.js: hitDamage), sem cópia.
import ARMAS from '../armas.js';
import TIRO from './tiro.js';

/** dano bruto de um bago/bala antes de colete e capacete (pt = head | body | arm | leg) */
export function rawDamage(W, pt, dist, mul = 1) {
  const d = TIRO.pelletDamage(W, 1, mul, dist);
  return d * (pt === 'head' ? W.head : pt === 'body' ? 1 : (W.limb || .8));
}

/**
 * Dano final no alvo v ({hp, armor, helmet}); muda v.armor como o jogo faz.
 * @param {{hp:number,armor?:number,helmet?:boolean}} v
 */
export function hitDamage(v, dmg, W, pt, ds = 0, wb = false) {
  return ARMAS.hitDamageW(v, dmg, pt === 'head', W, { pt, ds, wb });
}

/** índice da esfera de hitParts -> parte do corpo */
export const PART_OF = ['head', 'body', 'leg'];
