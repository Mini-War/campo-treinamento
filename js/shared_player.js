// CÓPIA de shared/sim/player.js (o Cloudflare Pages não publica a pasta shared/). Não edite aqui: edite o original e rode tools/copiar_shared.sh
// @ts-check
// Movimento e caixas de acerto do jogador, sem Three.js (a parte do moveFighter de js/game.js que o servidor precisa).
// O MESMO código roda no servidor (autoridade) e no navegador (previsão do próprio movimento na partida pelo servidor):
// com as mesmas entradas os dois chegam no mesmo lugar, número por número.
//
// Navegador: cópia js/shared_player.js (tools/copiar_shared.sh), depois de shared_armas.js e shared_tiro.js -> window.MW_PLAYER.
// Node:      import PLAYER from '../../shared/sim/player.js'
//
// Ainda não tem: deslize, escalar borda, gelo, água, veículos, mochila a jato (na partida pelo servidor o jogo desliga esses).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tiro.js'), require('../armas.js'));
  else root.MW_PLAYER = factory(root.MW_TIRO, root.MW_ARMAS);
})(typeof self !== 'undefined' ? self : this, function (TIRO, ARMAS) {
  'use strict';
  // bits dos botões usados aqui (os mesmos de shared/protocol.js: BTN; o teste protocol.test.js confere)
  const BTN = Object.freeze({ JUMP: 1 << 1, CROUCH: 1 << 2, PRONE: 1 << 3, ADS: 1 << 5 });

  const MOVE = Object.freeze({
    speed: 7, speedMelee: 8,
    stanceSpeed: ARMAS.STANCE_SPD,   // em pé, agachado, deitado (shared/armas.js)
    stanceEye: ARMAS.STANCE_EYE,     // altura do olho
    bodyH: [1.75, 1.2, .6],
    jumpV: 7.9, gravity: 24, radius: .42, footR: .28, snapDown: .55,
    adsMul: .65, scopeMul: .45,
    bombJump: .92,                   // pulo um pouco mais baixo nos modos com o tiro do Plante a Bomba (X1, Todos contra todos)
  });

  function newPlayerState(x = 0, y = 0, z = 0) {
    return { x, y, z, vy: 0, yaw: 0, pitch: 0, ground: true, stance: 0, alive: true, moveAmt: 0 };
  }

  /**
   * Um passo de movimento (dt segundos) a partir de uma entrada já validada.
   * @param {ReturnType<typeof newPlayerState>} p
   * @param {{mx:number,mz:number,yaw:number,pitch:number,buttons:number}} inp
   * @param {number} dt
   * @param {{pushOut:Function,groundAt:Function,ceilAt:Function,bounds:{x:number,z:number},grav:number,spawns:{x:number,y:number,z:number}[]}} w
   * @param {{scope?:boolean}} [weap]
   * @param {{jumpMul?:number}} [opt]
   */
  function stepPlayer(p, inp, dt, w, weap, opt) {
    p.yaw = inp.yaw; p.pitch = Math.max(-1.5, Math.min(1.5, inp.pitch));
    if (!p.alive) return;
    let st = inp.buttons & BTN.PRONE ? 2 : inp.buttons & BTN.CROUCH ? 1 : 0;
    // teto baixo (duto): agacha sozinho (igual ao jogo)
    if (st === 0 && w.ceilAt(p.x, p.z, p.y, .3) - p.y < 1.8) st = 1;
    p.stance = st;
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
    if (inp.buttons & BTN.JUMP && p.ground) { p.vy = MOVE.jumpV * ((opt && opt.jumpMul) || 1); p.ground = false; }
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
  function eyeOf(p) { return { x: p.x, y: p.y + MOVE.stanceEye[p.stance || 0], z: p.z }; }

  /** direção da mira (igual ao fighterAim do jogo) */
  function aimDir(yaw, pitch) {
    const sy = Math.sin(yaw), cy = Math.cos(yaw), cp = Math.cos(pitch);
    return { x: -sy * cp, y: Math.sin(pitch), z: -cy * cp };
  }

  /**
   * Esferas de acerto [x,y,z,raio,éCabeça] por postura: a MESMA tabela do jogo (shared/sim/tiro.js: hitPartsPose).
   * O jogo usa o esqueleto animado quando tem (h.hb); o servidor usa estas posições fixas por postura.
   */
  function hitParts(p) { return TIRO.hitPartsPose(p, p.stance || 0, p.yaw, !!p.sliding, !!p.slideBack); }

  /** pontos que o servidor testa para saber se A consegue ver B (cabeça, peito, pés, e as laterais do corpo) */
  function visPoints(p) {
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

  return { BTN, MOVE, newPlayerState, stepPlayer, eyeOf, aimDir, hitParts, visPoints };
});
