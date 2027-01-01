// @ts-check
// Sinais de trapaça. O servidor já impede muita coisa por construção (ele decide posição, munição e acerto);
// aqui ficam as ESTATÍSTICAS que indicam mira automática e outras suspeitas. Não bane sozinho: registra e soma pontos.
import { log } from './log.js';

const SNAP_RAD = 50 * Math.PI / 180;   // virada de mais de 50° em um passo (1/30 s)...
const SNAP_WINDOW = 3;                 // ...seguida de acerto na cabeça em até 3 passos

export class AntiCheat {
  constructor(player) {
    this.p = player; this.score = 0; this.flags = {};
    this.shots = 0; this.hits = 0; this.heads = 0;
    this.lastYaw = null; this.lastPitch = null; this.snapTick = -99;
  }
  flag(kind, pts, extra) {
    this.flags[kind] = (this.flags[kind] || 0) + 1; this.score += pts;
    if (this.flags[kind] === 1 || this.flags[kind] % 20 === 0) log.warn('anticheat', { user: this.p.userId, room: this.p.room?.id, kind, n: this.flags[kind], score: +this.score.toFixed(1), ...extra });
  }
  /** chamado a cada entrada: mede a velocidade da mira */
  onAim(tick, yaw, pitch) {
    if (this.lastYaw !== null) {
      let dy = yaw - this.lastYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const d = Math.hypot(dy, pitch - this.lastPitch);
      if (d > SNAP_RAD) this.snapTick = tick;
    }
    this.lastYaw = yaw; this.lastPitch = pitch;
  }
  onShot() { this.shots++; }
  onHit(tick, head) {
    this.hits++; if (head) this.heads++;
    if (head && tick - this.snapTick <= SNAP_WINDOW) this.flag('snap_head', 2);
    // cabeça demais depois de muitos acertos (jogador humano bom fica em ~25-40%)
    if (this.hits >= 40 && this.hits % 10 === 0 && this.heads / this.hits > .75) this.flag('head_ratio', 5, { ratio: +(this.heads / this.hits).toFixed(2) });
    if (this.shots >= 60 && this.shots % 20 === 0 && this.hits / this.shots > .9) this.flag('accuracy', 3, { acc: +(this.hits / this.shots).toFixed(2) });
  }
  summary() { return { score: +this.score.toFixed(1), flags: this.flags, shots: this.shots, hits: this.hits, heads: this.heads }; }
}
