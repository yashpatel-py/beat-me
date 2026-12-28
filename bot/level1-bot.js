// SPOILERS: this file knows where every trap is.
// Plays level1.html's own rules with left/right/jump only, then stores the key tape in the page.
// node bot/level1-bot.js          check the tape already in level1.html
// node bot/level1-bot.js --write  play the level again and save a new tape
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'level1.html');
let html = fs.readFileSync(file, 'utf8');
const sim = html.match(/\/\*SIM-START\*\/([\s\S]*?)\/\*SIM-END\*\//)[1];
const { newSim, step } = new Function(sim + ';return{newSim,step}')();
const L = 1, R = 2, J = 4;

// n(px) adds an error to a position; 0 for the real bot, random for the fairness test.
function makeBot(n = () => 0, patch = {}) {
  let i = 0, d = {};
  const next = () => { i++; d = {}; };
  const jump = (S, dir, done) => { // full jump
    if (!d.go) { d.go = 1; return dir | J; }
    if (S.p.gr && S.tick > d.t0 + 5) { next(); return done || 0; }
    return dir | J;
  };
  const at = {
    a: 247 + n(1), hop: 500 + n(2), pit: 787 + n(3), back: 984 + n(4), wait: 760 + n(5), pit2: 787 + n(6), end: 1084 + n(7),
    ...patch,
  };
  const steps = [
    S => { if (S.p.x >= at.a) { next(); d.t0 = S.tick; return jump(S, R); } return R; },
    S => jump(S, R, R),
    S => { if (S.p.x >= at.hop) { next(); d.t0 = S.tick; return R | J; } return R; },
    S => { if (S.p.gr && S.tick > d.t0 + 5) next(); return S.tick < d.t0 + 3 ? R | J : R; },
    S => { if (S.cloud.st) { next(); return L; } return R; },
    S => { if (S.cloud.st === 4 && S.cloud.y < 485) { next(); return R; } return S.p.x > 625 ? L : 0; },
    S => { if (S.p.x >= at.pit) { next(); d.t0 = S.tick; return jump(S, R); } return R; },
    S => jump(S, R, R),
    S => { if (S.door.ph === 1) { next(); return L; } return R; },
    S => { if (S.p.x <= at.back) { next(); d.t0 = S.tick; return jump(S, L); } return L; },
    S => jump(S, L, 0),
    S => { if (S.cloud.st) { next(); return R; } return S.p.vx < -120 ? 0 : L; },
    S => { if (S.cloud.st === 4 && S.cloud.y < 485) { next(); return L; } return S.p.x < 772 ? R : 0; },
    S => { if (S.door.ph === 3) { next(); return R; } return L; },
    S => { if (S.ballN === 2 && S.balls[1] < S.p.x - 40) { next(); return R; } return S.p.x < at.wait ? R : 0; },
    S => { if (S.p.x >= at.pit2) { next(); d.t0 = S.tick; return jump(S, R); } return R; },
    S => jump(S, R, R),
    S => { if (S.top.st) { next(); return L; } return R; },
    S => { if (S.top.st === 2) { next(); return R; } return S.p.x > 1066 ? L : 0; },
    S => { if (S.p.x >= at.end) { next(); d.t0 = S.tick; return R | J; } return R; },
    S => { const x = S.p.x + 15; return (x < 1190 ? R : x > 1220 ? L : 0) | (S.p.vy < 0 ? J : 0); },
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
