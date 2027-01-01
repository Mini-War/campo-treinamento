// @ts-check
// Balde de fichas: cada mensagem gasta 1 ficha; as fichas voltam "rate" por segundo até "burst".
export class TokenBucket {
  constructor(rate, burst, now = Date.now()) { this.rate = rate; this.burst = burst; this.tokens = burst; this.t = now; }
  take(n = 1, now = Date.now()) {
    this.tokens = Math.min(this.burst, this.tokens + (now - this.t) / 1000 * this.rate); this.t = now;
    if (this.tokens < n) return false;
    this.tokens -= n; return true;
  }
}
