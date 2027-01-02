// O site (Cloudflare Pages) não publica a pasta shared/: o jogo carrega cópias em js/ feitas por tools/copiar_shared.sh.
// Este teste falha se alguma cópia ficou diferente do original (rode: sh tools/copiar_shared.sh).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const COPIAS = { 'shared/sim/colisao.js': 'js/shared_colisao.js', 'shared/armas.js': 'js/shared_armas.js', 'shared/sim/tiro.js': 'js/shared_tiro.js', 'shared/sim/player.js': 'js/shared_player.js', 'shared/ranque.js': 'js/shared_ranque.js' };
// cópias que o index.html não carrega direto: a Edge Function (só publica supabase/functions/) e o protocolo (import() no ?rktest=1)
const OUTRAS = { 'shared/ranque.js': 'supabase/functions/_shared/ranque.js', 'shared/protocol.js': 'js/shared_protocol.js' };

test('cópias de shared/ em js/ estão iguais ao original', () => {
  for (const [orig, copia] of [...Object.entries(COPIAS), ...Object.entries(OUTRAS)]) {
    const a = fs.readFileSync(path.join(root, orig), 'utf8'), b = fs.readFileSync(path.join(root, copia), 'utf8');
    assert.equal(b.slice(b.indexOf('\n') + 1), a, copia + ' está diferente de ' + orig + ': rode sh tools/copiar_shared.sh');
  }
});

test('o jogo (index.html) não carrega nada de shared/ (o site não publica essa pasta)', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(!/src="\/?shared\//.test(html), 'index.html carrega arquivo de shared/');
  for (const copia of Object.values(COPIAS)) assert.ok(html.includes('src="' + copia), 'index.html não carrega ' + copia);
});
