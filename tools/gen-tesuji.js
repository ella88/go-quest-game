// Random tesuji / capture generator (chase mode) near the top edge.
// usage: jsc prelude.js go.js gen-tesuji.js -- seed attempts corner(1|0)
var GC = window.GoCore;
var A = arguments;
var seed = +(A[0] || 1), N = +(A[1] || 2000), GOAL = A[2] || "capture";
function rnd() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function ri(n) { return Math.floor(rnd() * n); }
var H = 9, W = 9, TC = GOAL === "capture" ? "o" : "x", ME = GOAL === "capture" ? "O" : "X", YOU = GOAL === "capture" ? "X" : "O";
var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var out = 0, seen = {};
for (var a = 0; a < N; a++) {
  var g = []; for (var r = 0; r < H; r++) { g.push([]); for (var c = 0; c < W; c++) g[r].push('.'); }
  // target chain of 1-3 white stones on rows 0-2
  var tr = ri(4), tc = ri(5);
  var T = [[tr, tc]]; g[tr][tc] = TC;
  var tn = 1 + ri(3), guard = 0;
  while (T.length < tn && guard++ < 30) {
    var b = T[ri(T.length)], d = D4[ri(4)], nr = b[0] + d[0], nc = b[1] + d[1];
    if (nr < 0 || nr > 4 || nc < 0 || nc >= W || g[nr][nc] !== '.') continue;
    g[nr][nc] = TC; T.push([nr, nc]);
  }
  function near(dist, ch, n) {
    var placed = 0, tries = 0;
    while (placed < n && tries++ < 80) {
      var t = T[ri(T.length)], rr = t[0] + ri(2 * dist + 1) - dist, cc = t[1] + ri(2 * dist + 1) - dist;
      if (rr < 0 || rr >= H || cc < 0 || cc >= W || g[rr][cc] !== '.') continue;
      g[rr][cc] = ch; placed++;
    }
  }
  near(1, YOU, 2 + ri(3));
  near(2, YOU, 1 + ri(3));
  near(2, ME, ri(4));
  var rows = g.map(function (row) { return row.join(''); });
  var key = rows.join('/');
  if (seen[key]) continue; seen[key] = 1;
  var off = [0, 0];
  var prob = { id: "g", goal: GOAL, size: 9, board: rows };
  try {
    var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
    var tg = GC.groupInfo(cells, gg, ctx.keys[0]);
    if (tg.stones.length !== T.length || tg.libs.length < 2 || tg.libs.length > 3) continue;
    // no stone of either colour already in atari; black stones not too weak
    var bad = false, done = {};
    ctx.gridCells.forEach(function (p) {
      if (!cells[p] || done[p]) return;
      var gi = GC.groupInfo(cells, gg, p); gi.stones.forEach(function (s) { done[s] = 1; });
      if (gi.libs.length < 2) bad = true;
    });
    if (bad) continue;
    var s = new GC.Solver(ctx); s.budget = 2e5;
    if (s.kidMove(ctx.start, -1).correct) continue;
    var wins = s.kidWinningMoves(ctx.start);
    if (wins.length !== 1) continue;
    var sol = s.solutionLine(ctx.start);
    if (!sol.ok || sol.line.length < 3) continue;
    var w = wins[0], ch = GC.play(ctx.start, w, 1);
    var sac = GC.groupInfo(ch.cells, gg, w).libs.length === 1;
    var isLib = tg.libs.indexOf(w) >= 0, capd = ch.captured.length;
    var kind = GOAL === "escape" ? (capd ? "counter-capture" : (isLib ? "extend" : "other")) : (sac ? "sacrifice" : (!isLib ? "net" : "atari"));
    if (GOAL === "capture" && kind === "atari" && sol.line.length < 5) continue;
    if (GOAL === "escape" && kind === "extend" && sol.line.length < 3) continue;
    print(JSON.stringify({ goal: GOAL, kind: kind, len: sol.line.length, ans: [Math.floor(w / 19) - off[0], w % 19 - off[1]], stones: tg.stones.length, size: 9, board: rows }));
    out++;
  } catch (err) { }
}
print('# done ' + out);
