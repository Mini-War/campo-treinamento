// @ts-check
// Logs em JSON, uma linha por evento (o Docker guarda; dá para ler com "docker compose logs").
import { config } from './config.js';
const LV = { debug: 10, info: 20, warn: 30, error: 40 };
const min = LV[config.logLevel] ?? 20;
function out(lvl, msg, extra) {
  if (LV[lvl] < min) return;
  const line = JSON.stringify({ ts: new Date().toISOString(), lvl, msg, ...extra });
  (lvl === 'error' || lvl === 'warn' ? process.stderr : process.stdout).write(line + '\n');
}
export const log = {
  debug: (m, e) => out('debug', m, e), info: (m, e) => out('info', m, e),
  warn: (m, e) => out('warn', m, e), error: (m, e) => out('error', m, e),
};
