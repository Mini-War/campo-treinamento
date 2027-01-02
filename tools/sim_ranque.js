// Simulação da ranqueada (usa shared/ranque.js). Uso: node tools/sim_ranque.js
// Tabela 1: quantas partidas para subir uma divisão com a nota "no lugar" (dif = 0), por elo e % de vitórias.
// Tabela 2: conta nova com força real X (nota Glicko), jogando contra gente do próprio PR: partidas até chegar ao lugar certo.
const R = require('../shared/ranque.js');
let seed = 12345; const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

function partidasParaSubir(elo, p, rep = 400) {
  let tot = 0, nao = 0;
  for (let k = 0; k < rep; k++) {
    let st = { pr: elo * 300 + 100, prMax: 0, escudos: 0, imunidade: 0 }; const alvo = st.pr + 100; let n = 0;
    while (st.pr < alvo && n < 400) {
      n++;
      const r = st.pr / 1.4 + 1000;   // nota sempre "no lugar" do PR (pior caso, sem convergência)
      const d = R.deltaPR({ pr: st.pr, r, rd: 80, resultado: rand() < p ? 'v' : 'd' });
      st = R.aplicarPR(st, d).estado;
    }
    if (n >= 400) nao++; tot += n;
  }
  return nao > rep * 0.3 ? 'não sobe' : '~' + Math.round(tot / rep);
}

function contaNova(rReal, rep = 200) {
  const alvoFinal = R.prAlvo(rReal, 80);
  let soma = 0, somaPR = 0, somaR = 0;
  for (let k = 0; k < rep; k++) {
    let me = { mmr: R.notaNova(), ranque: R.ranqueNovo() }, n = 0, chegou = 0;
    while (n < 300) {
      n++;
      const opR = me.ranque.posRest > 0 ? me.mmr.r : me.ranque.pr / 1.4 + 1000;
      const vence = rand() < R.chanceVitoria(rReal, opR);
      me = R.calcularPartida({ fila: 'duelo1', vencedor: vence ? 'a' : 'b', duracaoS: 200, jogadores: [{ id: 'me', time: 0, ...me }, { id: 'op', time: 1, mmr: { r: opR, rd: 80 }, ranque: { ...R.ranqueNovo(), posRest: 0, pr: 500 } }] }).jogadores[0];
      if (!chegou && me.ranque.posRest === 0 && me.ranque.pr >= Math.min(alvoFinal, 2100) - 100) chegou = n;
      if (n === 100) { somaPR += me.ranque.pr; somaR += me.mmr.r; }
    }
    soma += chegou || 300;
  }
  return { partidas: Math.round(soma / rep), pr100: Math.round(somaPR / rep), r100: Math.round(somaR / rep), alvo: Math.round(alvoFinal) };
}

const ps = [0.5, 0.55, 0.6, 0.7];
console.log('| Elo | ' + ps.map(p => Math.round(p * 100) + '% de vitórias').join(' | ') + ' |');
console.log('|---|' + ps.map(() => '---').join('|') + '|');
for (let e = 0; e < 7; e++) console.log('| ' + R.ELOS[e].nome + ' | ' + ps.map(p => partidasParaSubir(e, p)).join(' | ') + ' |');
console.log();
console.log('| Força real (nota) | Lugar certo | Partidas até chegar perto (−100 PR) | PR depois de 100 partidas | Nota depois de 100 |');
console.log('|---|---|---|---|---|');
for (const r of [1200, 1500, 1750, 2000, 2300]) {
  const c = contaNova(r);
  console.log(`| ${r} | ${R.nomeDivisao(c.alvo)} (${c.alvo}) | ~${c.partidas} | ${c.pr100} (${R.nomeDivisao(c.pr100)}) | ${c.r100} |`);
}
