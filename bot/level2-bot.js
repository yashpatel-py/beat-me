// SPOILERS: this file knows where every trap is.
// Plays level2.html's own rules with left/right/jump only, then stores the key tape in the page.
// node bot/level2-bot.js          check the tape already in level2.html
// node bot/level2-bot.js --write  play the level again and save a new tape
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'level2.html');
let html = fs.readFileSync(file, 'utf8');
const sim = html.match(/\/\*SIM-START\*\/([\s\S]*?)\/\*SIM-END\*\//)[1];
const { newSim, step } = new Function(sim + ';return{newSim,step}')();
const L = 1, R = 2, J = 4;

// n(px) adds an error to a position and tap() gives a tap length in ticks; defaults are the real bot.
function makeBot(n = () => 0, patch = {}, tap = () => 9) {
  let i = 0, d = {};
  const next = S => { i++; d = { t0: S.tick }; };
  const at = { a: 262 + n(), b: 436 + n(), c: 566 + n(), d: 733 + n(), e: 990 + n(), f: 1046 + n(), g: 1002 + n(), h: 1050, z: 1084 + n(), ...patch };
  const run1 = x => S => { if (S.p.x >= x) { next(S); return steps[i](S); } return R; };
  const landed = S => S.p.gr && S.tick > d.t0 + 5;
  const hop = () => { const len = Math.max(3, Math.round(tap())); return S => { if (landed(S)) { next(S); return R; } return S.tick < d.t0 + len ? R | J : R; }; };
  const full = dir => S => { if (landed(S)) { next(S); return dir; } return dir | J; };
  const steps = [
    run1(at.a), hop(), run1(at.b), hop(), run1(at.c), hop(), run1(at.d), full(R),
    S => { if (S.door.ph) { next(S); return L; } return R; },
    S => { if (S.p.x <= at.e + 14) { next(S); return 0; } return L; },
    S => { if (S.p1 && S.ledge && S.p2.st && S.p.vx === 0) { next(S); return J; } return 0; },
    S => { if (landed(S)) { next(S); return 0; } return J | (S.p.y + 38 < 482 ? (S.p.x < at.f - 8 ? R : 0) : 0); },
    S => { if (S.p.vx === 0) { if (S.p.x > at.f + 12) return L; if (S.p.x < 1016) return R; next(S); return J; } return 0; },
    S => { if (landed(S)) { next(S); return R; } return J | (S.p.y + 38 < 387 ? (S.p.x > at.g ? L : 0) : S.p.x < 1012 ? R : 0); },
    full(R),
    S => { if (S.p.x < at.h) { next(S); return 0; } return L; },
    S => { if (S.p.gr && S.door.ph === 4) { next(S); return R; } return 0; },
    run1(at.z), S => (S.tick < d.t0 + 10 ? R | J : S.p.x < 1185 ? R : 0),
  ];
  // step 14 starts airborne on the same tick the platform is touched
  return S => { if (i === 14 && S.p.gr && !d.j) { d.j = 1; d.t0 = S.tick; return S.p.held ? R : R | J; } return steps[i](S); };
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
