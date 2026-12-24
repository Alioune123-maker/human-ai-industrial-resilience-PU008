// Checks the simulation engine embedded in index.html.
// Run from the repository root: node tests/check_engine.cjs
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const code = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
const mod = { exports: {} };
new Function("module", code)(mod);
const PU = mod.exports;

const p = PU.lois(PU.copie(PU.DEFAUT));
let ok = true;
const check = (name, cond) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); ok = ok && cond; };

// 1. Deterministic scenario with the default (hypothetical) values
const T = PU.SS.map(s => PU.simuler(p, s, {}, false).T);
check('deterministic recovery times S1/S2/S3 = 13 / 3 / 1 days', T[0] === 13 && T[1] === 3 && T[2] === 1);

// 2. The event-driven engine matches the closed-form recovery time on 1,000 random draws
let maxDiff = 0;
for (const tir of PU.tirages(1000, 2026)) for (const s of PU.SS) {
  maxDiff = Math.max(maxDiff, Math.abs(PU.simuler(p, s, tir, false).T - PU.tFormule(p, s, tir)));
}
check('simulation = closed form (max diff ' + maxDiff.toExponential(1) + ')', maxDiff < 1e-9);

// 3. Same seed gives the same Monte Carlo result
const a = PU.stat(PU.monteCarlo(p, PU.tirages(200, 7)).S3.R).m;
const b = PU.stat(PU.monteCarlo(p, PU.tirages(200, 7)).S3.R).m;
check('Monte Carlo is reproducible with a fixed seed', a === b);

process.exit(ok ? 0 : 1);
