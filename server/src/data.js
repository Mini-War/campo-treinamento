// @ts-check
// Carrega os mapas exportados do jogo (shared/maps) e a tabela de armas (shared/armas.js). Cada mapa é lido uma vez e dividido entre as salas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { World } from '../../shared/sim/world.js';
import ARMAS from '../../shared/armas.js';
import { config } from './config.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const sharedDir = path.resolve(here, '..', '..', 'shared');
const mapsDir = config.mapsDir || path.join(sharedDir, 'maps');

const worlds = new Map();
/** @returns {World} */
export function getWorld(name) {
  let w = worlds.get(name);
  if (!w && name === 'arena') { w = arenaWorld(); worlds.set(name, w); }
  if (!w) {
    const f = path.join(mapsDir, name.replace(/[^a-z0-9_]/g, '') + '.json');
    w = fs.existsSync(f) ? new World(JSON.parse(fs.readFileSync(f, 'utf8'))) : flatWorld(name);
    worlds.set(name, w);
  }
  return w;
}
/** mapa plano de 60×60 m com algumas paredes (para testes e quando o arquivo não existe) */
export function flatWorld(name = 'teste') {
  const boxes = [{ minX: -31, maxX: 31, minY: -1, maxY: 0, minZ: -31, maxZ: 31 }];
  for (const [x, z, w, d] of [[-8, -8, 2.4, 2.4], [8, -8, 2.4, 2.4], [-8, 8, 2.4, 2.4], [8, 8, 2.4, 2.4], [0, 0, 8, 1]])
    boxes.push({ minX: x - w / 2, maxX: x + w / 2, minY: 0, maxY: 3, minZ: z - d / 2, maxZ: z + d / 2 });
  return new World({ map: name, boxes, spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }], tspawns: [[{ x: -20, y: 0, z: 0 }], [{ x: 20, y: 0, z: 0 }]] });
}

/** campo plano sem paredes, dois jogadores frente a frente a 16 m (só para o teste local da ranqueada) */
export function arenaWorld() {
  return new World({ map: 'arena', boxes: [{ minX: -31, maxX: 31, minY: -1, maxY: 0, minZ: -31, maxZ: 31 }], spawns: [{ x: 0, y: 0, z: -8 }, { x: 0, y: 0, z: 8 }], tspawns: [[{ x: 0, y: 0, z: -8 }], [{ x: 0, y: 0, z: 8 }]] });
}

// tabela única das armas (a mesma que o jogo usa)
export const WEAP = ARMAS.WEAP;
export const penOf = ARMAS.penOf;
/** número (u8) <-> nome da arma; a ordem é a de shared/armas.js e não muda dentro de uma versão do protocolo */
export const WEAPON_IDS = Object.keys(WEAP);
export const weaponIndex = k => Math.max(0, WEAPON_IDS.indexOf(k));
