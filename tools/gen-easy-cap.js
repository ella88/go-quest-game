// Generates clean 1-3 move capture problems (入门到10级: 叫吃, 抱吃, 关门吃, 边角吃子, 双吃) on 9x9.
// usage: jsc prelude.js go.js gen-easy-cap.js -- seed attempts
var GC = window.GoCore;
var A = arguments;
var seed = +(A[0] || 301), N = +(A[1] || 20000);
function rnd() {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ri(n) { return Math.floor(rnd() * n); }
var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var seen = {}, out = 0;

for (var a = 0; a < N; a++) {
  var g = []; for (var r = 0; r < 9; r++) { g.push([]); for (var c = 0; c < 9; c++) g[r].push('.'); }
  var mode = ri(3); // 0: 1-move capture, 1: 2-move capture (len 3), 2: double-atari (2 white targets)
  var tr = ri(6), tc = ri(6);
  var T = [[tr, tc]]; g[tr][tc] = 'o';
  if (mode === 2) {
    // 2 separate white stones near each other
    var off2 = [[0, 2], [2, 0], [1, 1], [1, -1]][ri(4)];
    var r2 = tr + off2[0], c2 = tc + off2[1];
    if (r2 < 0 || r2 > 8 || c2 < 0 || c2 > 8) continue;
    g[r2][c2] = 'o'; T.push([r2, c2]);
  } else {
    var tn = 1 + ri(3), guard = 0;
    while (T.length < tn && guard++ < 20) {
      var b = T[ri(T.length)], d = D4[ri(4)], nr = b[0] + d[0], nc = b[1] + d[1];
      if (nr < 0 || nr > 7 || nc < 0 || nc > 7 || g[nr][nc] !== '.') continue;
      g[nr][nc] = 'o'; T.push([nr, nc]);
    }
  }
  function near(dist, ch, n) {
    var placed = 0, tries = 0;
    while (placed < n && tries++ < 50) {
      var t = T[ri(T.length)], rr = t[0] + ri(2 * dist + 1) - dist, cc = t[1] + ri(2 * dist + 1) - dist;
      if (rr < 0 || rr > 8 || cc < 0 || cc > 8 || g[rr][cc] !== '.') continue;
      g[rr][cc] = ch; placed++;
    }
  }
  if (mode === 0) {
    near(1, 'X', 3 + ri(3));
    near(2, 'O', ri(2));
  } else if (mode === 2) {
    near(1, 'X', 4 + ri(3));
    near(2, 'X', ri(2));
  } else {
    near(1, 'X', 2 + ri(3));
    near(2, 'X', 1 + ri(3));
    near(2, 'O', ri(2));
  }
  var rows = g.map(function (row) { return row.join(''); });
  var key = rows.join('/');
  if (seen[key]) continue; seen[key] = 1;
  var within = mode === 0 ? 1 : 2;
  var prob = { id: 'g', goal: 'capture', size: 9, within: within, board: rows };
  try {
    var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
    // verify all target stones alive
    var bad = false, done = {}, minTargetLib = 99;
    ctx.gridCells.forEach(function (p) {
      if (!cells[p] || done[p]) return;
      var gi = GC.groupInfo(cells, gg, p); gi.stones.forEach(function (s) { done[s] = 1; });
      if (gi.libs.length === 0) bad = true;
      if (mode !== 0 && gi.libs.length < 2) bad = true;
      if (mode === 0 && cells[p] === 1 && gi.libs.length < 2) bad = true;
    });
    if (bad) continue;
    var kgs = [];
    ctx.keys.forEach(function (kp) { var gi = GC.groupInfo(cells, gg, kp); minTargetLib = Math.min(minTargetLib, gi.libs.length); kgs.push(gi); });
    if (mode === 0 && minTargetLib !== 1) continue;
    if (mode !== 0 && minTargetLib !== 2) continue;
    if (mode === 2 && kgs.length < 2) continue;
    var s = new GC.Solver(ctx); s.budget = 80000;
    if (s.kidMove(ctx.start, -1, ctx.plies).correct) continue;
    var wins = s.kidWinningMoves(ctx.start, ctx.plies);
    if (wins.length !== 1) continue;
    var sol = s.solutionLine(ctx.start, ctx.plies);
    if (!sol.ok) continue;
    if (mode === 0 && sol.line.length !== 1) continue;
    if (mode !== 0 && sol.line.length !== 3) continue;
    var w = wins[0];
    // For mode 2 check that winning move actually touches BOTH white key groups (true double atari!)
    var kind = mode === 0 ? 'atari1' : 'hug2';
    if (mode === 2) {
      var ch = GC.play(ctx.start, w, 1);
      var ataris = 0;
      var seenK = {};
      ctx.keys.forEach(function (kp) {
        if (seenK[kp]) return;
        var gi = GC.groupInfo(ch.cells, gg, kp);
        gi.stones.forEach(function (x) { seenK[x] = 1; });
        if (gi.libs.length === 1) ataris++;
      });
      if (ataris < 2) continue;
      kind = 'double';
    }
    print(JSON.stringify({ goal: 'capture', kind: kind, within: within, len: sol.line.length, ans: [Math.floor(w / 9), w % 9], stones: T.length, size: 9, board: rows }));
    out++;
    if (out >= 180) break;
  } catch (e) { }
}
print('# done ' + out);
