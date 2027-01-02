// Mapas da ranqueada v2 (server/src/ranqueada/servico.js RK_MAPAS): recortes (setores) dos mapas do Plante a Bomba, exportados
// do jogo (shared/maps/<recorte>.json por server/tools/exportar_mapas.cjs), fechados com as barreiras azuis e com nascimentos dentro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { World } from '../../shared/sim/world.js';
import { RK_MAPAS, RK_REGRAS } from '../src/ranqueada/servico.js';
import { config } from '../src/config.js';
import R from '../../shared/ranque.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const arq = n => path.join(here, '..', '..', 'shared', 'maps', n + '.json');

test('filas v2: só Duelo 1ª e 3ª pessoa ligadas no servidor; Bomba e Batalha em breve', () => {
  assert.deepEqual(config.rankQueues, ['duelo1', 'duelo3']);
  for (const f of config.rankQueues) assert.ok(R.FILAS.includes(f));
  assert.ok(RK_REGRAS.x1 && RK_REGRAS.tct && RK_REGRAS.batalha && RK_REGRAS.bomba);
  assert.ok(!('equipe' in RK_MAPAS), 'Equipe virou casual');
});

test('mapas da ranqueada: X1, Todos contra todos e Batalha são recortes do Nácar exportados, fechados e com nascimentos dentro', () => {
  for (const chave of ['x1', 'tct', 'batalha']) {
    assert.ok(RK_MAPAS[chave].length >= 1, chave);
    for (const m of RK_MAPAS[chave]) {
      assert.ok(/^nacar/.test(m), m + ': só Nácar por enquanto (Kepler tem barreiras que variam)');
      assert.ok(fs.existsSync(arq(m)), m + '.json exportado');
      const d = JSON.parse(fs.readFileSync(arq(m), 'utf8'));
      assert.equal(d.base, 'nacar', m);
      assert.ok(d.area && d.area.r && d.area.r.length, m + ': tem a área do recorte');
      assert.ok(d.boxes.some(b => b.m === 'barreira'), m + ': tem barreiras azuis');
      assert.ok(d.spawns.length >= 4, m + ': nascimentos');
      const dentro = s => d.area.r.some(r => s.x >= r[0] && s.x <= r[2] && s.z >= r[1] && s.z <= r[3]);
      assert.ok(d.spawns.every(dentro), m + ': todos os nascimentos dentro do recorte');
      const w = new World(d);
      for (const s of d.spawns.slice(0, 4)) assert.ok(Math.abs(w.groundAt(s.x, s.z, s.y + 0.5, 0.3) - s.y) < 0.2, m + ': nascimento em cima do chão');
    }
  }
  // X1 pequeno (se acham rápido) e Todos contra todos maior
  const tam = m => { const d = JSON.parse(fs.readFileSync(arq(m), 'utf8')); let a = 0; for (const r of d.area.r) a += (r[2] - r[0]) * (r[3] - r[1]); return a; };
  for (const m of RK_MAPAS.x1) assert.ok(tam(m) < 2600, m + ' pequeno: ' + tam(m) + ' m²');
  for (const m of RK_MAPAS.tct) assert.ok(tam(m) > 3000, m + ' maior que o X1: ' + tam(m) + ' m²');
});
