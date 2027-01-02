// @ts-check
// Configuração só por variáveis de ambiente (arquivo .env no PC, nunca no git).
const env = process.env;
const int = (k, d) => { const v = parseInt(env[k] ?? '', 10); return Number.isFinite(v) ? v : d; };
const list = (k, d) => (env[k] ?? d).split(',').map(s => s.trim()).filter(Boolean);

export const config = Object.freeze({
  port: int('PORT', 8080),
  host: env.HOST || '0.0.0.0',
  logLevel: env.LOG_LEVEL || 'info',
  // endereços do jogo que podem se conectar (o navegador manda o Origin). Vazio = qualquer um (só para testes).
  allowedOrigins: list('ALLOWED_ORIGINS', 'https://miniwar.com.br,https://jogar.miniwar.com.br,https://campo-treinamento.pages.dev,http://localhost:8080'),
  // atrás do Cloudflare Tunnel o IP real do jogador vem no cabeçalho CF-Connecting-IP
  trustProxy: env.TRUST_PROXY === '1',
  maxConnections: int('MAX_CONNECTIONS', 600),
  maxPerIp: int('MAX_PER_IP', 8),
  maxRooms: int('MAX_ROOMS', 80),
  tickRate: int('TICK_RATE', 30),
  snapshotEvery: int('SNAPSHOT_EVERY', 1), // 1 = foto a cada passo (30/s); 2 = 15/s
  snapRate: int('SNAP_RATE', 20),          // fotos por segundo (20 com 30 passos/s); 0 = usa SNAPSHOT_EVERY
  visEvery: int('VIS_EVERY', 3),           // recalcula quem vê quem a cada N passos
  helloTimeoutMs: int('HELLO_TIMEOUT_MS', 5000),
  idleTimeoutMs: int('IDLE_TIMEOUT_MS', 20000),
  emptyRoomTtlMs: int('EMPTY_ROOM_TTL_MS', 30000),
  matchSeconds: int('MATCH_SECONDS', 600),
  // login: guest (só visitante), optional (aceita token se vier), jwt (exige token)
  authMode: env.AUTH_MODE || 'guest',
  authJwtSecret: env.AUTH_JWT_SECRET || '',   // HS256 (ex.: segredo JWT antigo do Supabase) — só no .env
  authJwksUrl: env.AUTH_JWKS_URL || '',       // RS256/ES256 (ex.: .../auth/v1/.well-known/jwks.json)
  authIssuer: env.AUTH_ISSUER || '',
  authAudience: env.AUTH_AUDIENCE || '',
  mapsDir: env.MAPS_DIR || '',
  // ranqueada: RANQUE_URL = endereço da Edge Function relatar-partida; RANQUE_SEGREDO = segredo HMAC (só no .env, nunca no git)
  rankUrl: env.RANQUE_URL || '',
  rankSecret: env.RANQUE_SEGREDO || '',
  rankTest: env.RK_TESTE === '1',                   // modo de teste local: banco na memória, contas já posicionadas, aceita visitante
  rankQueues: list('RK_FILAS', 'duelo1,duelo3'),     // Bomba e Batalha entram quando as regras de rodada estiverem no servidor
  rankHours: env.RK_HORARIO || 'brasil',            // 'brasil' (Equipe/Bomba 19h-23h, fim de semana 14h-23h) ou 'sempre'
  rankTestMap: env.RK_MAPA_TESTE || '',             // ex.: 'arena' (campo plano sem paredes, só para teste)
  rankTestScore: int('RK_PLACAR_TESTE', 0),        // só com RK_TESTE=1: abates para vencer o X1 (ex.: 1, para ver o fim e a finalização rápido)
  rankTickMs: int('RK_TICK_MS', 2000),
  maps: list('MAPS', 'praia,predio,navio,neve,shopping,fazenda,lua,represa,metro,castelo,kepler,vespera,nacar,ruptura'),
});
