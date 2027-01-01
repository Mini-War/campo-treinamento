// @ts-check
// Ponto de partida: "node src/index.js" (ou "npm start").
import { createGameServer } from './server.js';
import { config } from './config.js';
import { log } from './log.js';

const srv = createGameServer(config);
const port = await srv.listen();
log.info('listening', { port, tickRate: config.tickRate, auth: config.authMode, origins: config.allowedOrigins.length });

let stopping = false;
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => {
  if (stopping) process.exit(1);
  stopping = true;
  const t = setTimeout(() => process.exit(1), 8000); t.unref();
  await srv.close(sig);
  log.info('bye');
  process.exit(0);
});
process.on('uncaughtException', e => { log.error('uncaught', { err: String(e && e.stack || e) }); process.exit(1); }); // o Docker reinicia sozinho
process.on('unhandledRejection', e => { log.error('unhandled', { err: String(e) }); });
