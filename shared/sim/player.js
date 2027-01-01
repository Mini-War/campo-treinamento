// @ts-check
// Movimento e caixas de acerto do jogador, sem Three.js (versão simplificada do moveFighter/hitParts de js/game.js).
// O MESMO código roda no servidor (autoridade) e, depois da etapa 1, no cliente (previsão), para os dois chegarem
// no mesmo lugar com as mesmas entradas. Ainda não tem: deslize, escalar borda, gelo, água, veículos, mochila a jato.
import { BTN } from '../protocol.js';
import TIRO from './tiro.js';
import ARMAS from '../armas.js';

export const MOVE = Object.freeze({
  speed: 7, speedMelee: 8,
  stanceSpeed: ARMAS.STANCE_SPD,   // em pé, agachado, deitado (shared/armas.js)
  stanceEye: ARMAS.STANCE_EYE,     // altura do olho
  bodyH: [1.75, 1.2, .6],
  jumpV: 7.9, gravity: 24, radius: .42, footR: .28, snapDown: .55,
  adsMul: .65, scopeMul: .45,
});

export function newPlayerState(x = 0, y = 0, z = 0) {
  return { x, y, z, vy: 0, yaw: 0, pitch: 0, ground: true, stance: 0, alive: true, moveAmt: 0 };
}

/**
 * Um passo de movimento (dt segundos) a partir de uma entrada já validada.
 * @param {ReturnType<typeof newPlayerState>} p
 * @param {{mx:number,mz:number,yaw:number,pitch:number,buttons:number}} inp
 * @param {number} dt
 * @param {import('./world.js').World} w
 * @param {{scope?:boolean}} [weap]
 */
export function stepPlayer(p, inp, dt, w, weap) {
  p.yaw = inp.yaw; p.pitch = Math.max(-1.5, Math.min(1.5, inp.pitch));
  if (!p.alive) return;
  p.stance = inp.buttons & BTN.PRONE ? 2 : inp.buttons & BTN.CROUCH ? 1 : 0;
  let mx = inp.mx, my = inp.mz; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  let sp = MOVE.speed * MOVE.stanceSpeed[p.stance];
  if (inp.buttons & BTN.ADS) sp *= weap && weap.scope ? MOVE.scopeMul : MOVE.adsMul;
  const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
  const vx = (-sy * my + cy * mx) * sp, vz = (-cy * my - sy * mx) * sp;
  const py = p.y;
  p.x += vx * dt; p.z += vz * dt;
  w.pushOut(p, MOVE.radius, p.y, MOVE.bodyH[p.stance]);
  p.x = Math.max(-w.bounds.x, Math.min(w.bounds.x, p.x)); p.z = Math.max(-w.bounds.z, Math.min(w.bounds.z, p.z));
  p.vy -= MOVE.gravity * w.grav * dt;
  if (inp.buttons & BTN.JUMP && p.ground) { p.vy = MOVE.jumpV; p.ground = false; }
  const wasG = p.ground;
  p.y += p.vy * dt;
  const c = w.ceilAt(p.x, p.z, py, .3), BH = Math.min(1.8, MOVE.bodyH[p.stance] + .05);
  if (p.y + BH > c) { p.y = Math.max(py, c - BH); p.vy = Math.min(p.vy, 0); }
  const g = w.groundAt(p.x, p.z, Math.max(py, p.y), MOVE.footR);
  if (p.y <= g) { p.y = g; p.vy = 0; p.ground = true; }
  else if (wasG && p.vy <= 0 && p.y - g < MOVE.snapDown) { p.y = g; p.vy = 0; p.ground = true; }
  else p.ground = false;
  p.moveAmt = Math.min(1, Math.hypot(vx, vz) / 6);
  if (p.y < -8) { const s = w.spawns[0]; p.x = s.x; p.y = s.y; p.z = s.z; p.vy = 0; }
}

/** posição do olho (de onde sai o tiro) */
export function eyeOf(p) { return { x: p.x, y: p.y + MOVE.stanceEye[p.stance || 0], z: p.z }; }

/** direção da mira (igual ao fighterAim do jogo) */
export function aimDir(yaw, pitch) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), cp = Math.cos(pitch);
  return { x: -sy * cp, y: Math.sin(pitch), z: -cy * cp };
}

/**
 * Esferas de acerto [x,y,z,raio,éCabeça] por postura: a MESMA tabela do jogo (shared/sim/tiro.js: hitPartsPose).
 * O jogo usa o esqueleto animado quando tem (h.hb); o servidor usa estas posições fixas por postura.
 */
export function hitParts(p) { return TIRO.hitPartsPose(p, p.stance || 0, p.yaw, !!p.sliding, !!p.slideBack); }

/** pontos que o servidor testa para saber se A consegue ver B (cabeça, peito, pés, e as laterais do corpo) */
export function visPoints(p) {
  const st = p.stance || 0, h = MOVE.bodyH[st];
  const rx = Math.cos(p.yaw) * .35, rz = -Math.sin(p.yaw) * .35;
  return [
    { x: p.x, y: p.y + h - .15, z: p.z },
    { x: p.x, y: p.y + h * .5, z: p.z },
    { x: p.x + rx, y: p.y + h * .5, z: p.z + rz },
    { x: p.x - rx, y: p.y + h * .5, z: p.z - rz },
    { x: p.x, y: p.y + .15, z: p.z },
  ];
}
