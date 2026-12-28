// SPOILERS: this file knows where every trap is.
// Plays level3.html's own rules with left/right/jump only, then stores the key tape in the page.
// node bot/level3-bot.js          check the tape already in level3.html
// node bot/level3-bot.js --write  play the level again and save a new tape
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'level3.html');
let html = fs.readFileSync(file, 'utf8');
const sim = html.match(/\/\*SIM-START\*\/([\s\S]*?)\/\*SIM-END\*\//)[1];
const { newSim, step } = new Function(sim + ';return{newSim,step}')();
const L = 1, R = 2, J = 4;

// n(px) adds an error to a position and tap() gives a tap length in ticks; defaults are the real bot.
function makeBot(n = () => 0, patch = {}, tap = () => 9) {
  let i = 0, d = {};
  const next = S => { i++; d = { t0: S.tick }; };
  const at = { a: 239 + n(), b: 532 + n(), c: 712 + n(), go: 715 + n(), d: 922 + n(), e: 1042 + n(), f: 1174 + n(), g: 985 + n(), h: 822 + n(), k: 968 + n(), z: 1108 + n(), ...patch };
  const run1 = (x, dir = R) => S => { if (dir === R ? S.p.x >= x : S.p.x <= x) { next(S); return steps[i](S); } return dir; };
  const landed = S => S.p.gr && S.tick > d.t0 + 5;
  const hop = () => { const len = Math.max(3, Math.round(tap())); return S => { if (landed(S)) { next(S); return R; } return S.tick < d.t0 + len ? R | J : R; }; };
  // full jump; optional lo/hi: steer so that the landing x stays inside a platform
  const full = (dir, lim) => S => { if (landed(S)) { next(S); return steps[i](S) & 3; } const past = lim !== undefined && (dir === R ? S.p.x > lim : S.p.x < lim); return J | (past ? 0 : dir); };
  const steps = [
    run1(at.a), full(R), run1(at.b), hop(),
    run1(at.c), S => { if (S.cloud.st >= 4 && S.cloud.y < at.go - 280) { next(S); return R; } return S.p.vx > 40 ? L : 0; },
    run1(at.d), hop(), run1(at.e), full(R, 1164),
    run1(at.f, L), full(L, 1016), run1(at.g, L), full(L, 836),
    S => { if (S.pl[3].st && S.p.vx >= 0) { next(S); return R; } return R; }, run1(at.h), full(R, 960), run1(at.k), full(R, at.z - 25),
    S => { if (S.last.t > .5) { next(S); return R | J; } return S.p.x > at.z - 5 ? L : 0; }, S => (S.p.x < 1186 ? R : 0) | (S.tick < d.t0 + 14 ? J : 0),
  ];
  return S => steps[i](S);
}
function run(ctrl, max = 120 * 60) {
  const S = newSim(), masks = [];
  while (!S.dead && !S.won && S.tick < max) { const k = ctrl(S); masks.push(k); step(S, k); }
  return { S, masks };
}
const pack = m => m.reduce((a, k) => { const l = a[a.length - 1]; if (l && l[0] === k) l[1]++; else a.push([k, 1]); return a; }, []);
function play(tape) { const m = tape.flatMap(([k, n]) => Array(n).fill(k)); let i = 0; return run(() => m[i++] || 0, m.length); }

module.exports = { makeBot, run, newSim, step };
if (require.main === module) {
  if (process.argv.includes('--write')) {
    const { S, masks } = run(makeBot());
    if (!S.won) { console.error('BOT LOST', S.dead, 'x', S.p.x, 't', S.t); process.exit(1); }
    html = html.replace(/\/\*TAPE\*\/[\s\S]*?\/\*TAPE-END\*\//, '/*TAPE*/' + JSON.stringify(pack(masks)) + '/*TAPE-END*/');
    fs.writeFileSync(file, html);
  }
  const tape = JSON.parse(html.match(/\/\*TAPE\*\/([\s\S]*?)\/\*TAPE-END\*\//)[1]);
  const a = play(tape), b = play(tape);
  console.log(a.S.won ? 'BOT WINS' : 'BOT LOSES ' + a.S.dead, 'in', a.S.t.toFixed(2) + 's', '| repeat run identical:', JSON.stringify(a.S) === JSON.stringify(b.S));
  process.exit(a.S.won ? 0 : 1);
}
