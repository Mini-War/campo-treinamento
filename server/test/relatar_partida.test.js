// A Edge Function relatar-partida (supabase/functions) rodando no Node com um banco de mentira: assinatura, relatório
// repetido, partida curta, posicionamento e punição de recusa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

test('Edge Function relatar-partida: assinatura, idempotência, validação e gravação', () => {
  const txt = execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', path.join(here, '..', 'tools', 'teste_edge_relatar.mjs')], { encoding: 'utf8' });
  const o = JSON.parse(txt.trim().split('\n').pop());
  assert.equal(o.semAssinatura, 401);
  assert.equal(o.velho, 401);
  assert.ok(o.estado.ok && o.estado.estado['aaaaaaaa-0000-0000-0000-000000000001']);
  assert.equal(o.curta.ok, false); assert.ok(o.curta.erros.includes('curta'));
  assert.ok(o.p1.ok); assert.equal(o.p1.jogadores[0].resultado, 'v'); assert.ok(o.p1.jogadores[0].eventos.includes('posicionamento'));
  assert.deepEqual(o.repetida, { ok: true, repetida: true });
  assert.ok(o.p6.jogadores[0].eventos.includes('posicionado'), '5ª partida (p1, p3, p4, p5, p6) termina o posicionamento');
  assert.equal(o.banco.partidas, 5);
  assert.equal(o.banco.ranqueA.posRest, 0); assert.ok(o.banco.ranqueA.pr > o.banco.ranqueB.pr);
  assert.deepEqual(o.recusa, { ok: true, minutos: 5, honra: -2 });
});
