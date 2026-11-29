// Targeted generator for sacrifice/snapback/net tesuji and simple capture races (semeai).
// usage: jsc prelude.js go.js gen-extra.js -- mode(tesuji|semeai) seed attempts
var GC = window.GoCore;
var A = arguments;
var MODE = A[0] || 'tesuji', seed = +(A[1] || 77), N = +(A[2] || 40000);
function rnd() {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ri(n) { return Math.floor(rnd() * n); }
var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var seen = {}, out = 0;

if (MODE === 'tesuji') {
  // Compact corner/edge capture puzzles (6x8 or 9x9) biased toward snapbacks, throw-ins, nets.
  for (var a = 0; a < N; a++) {
    var on9 = rnd() < 0.5;
    var H = on9 ? 9 : 5, W = on9 ? 9 : 8;
    var g = []; for (var r = 0; r < H; r++) { g.push([]); for (var c = 0; c < W; c++) g[r].push('.'); }
    var tr = on9 ? (1 + ri(4)) : ri(2);
    var tc = on9 ? (1 + ri(5)) : (1 + ri(4));
    var T = [[tr, tc]]; g[tr][tc] = 'o';
    var tn = 1 + ri(3), guard = 0;
    while (T.length < tn && guard++ < 25) {
      var b = T[ri(T.length)], d = D4[ri(4)], nr = b[0] + d[0], nc = b[1] + d[1];
      if (nr < 0 || nr >= Math.min(H - 1, 5) || nc < 0 || nc >= W - 1 || g[nr][nc] !== '.') continue;
      g[nr][nc] = 'o'; T.push([nr, nc]);
    }
    function near(dist, ch, n) {
      var placed = 0, tries = 0;
      while (placed < n && tries++ < 60) {
        var t = T[ri(T.length)], rr = t[0] + ri(2 * dist + 1) - dist, cc = t[1] + ri(2 * dist + 1) - dist;
        if (rr < 0 || rr >= H - 1 || cc < 0 || cc >= W || g[rr][cc] !== '.') continue;
        g[rr][cc] = ch; placed++;
      }
    }
    near(1, 'X', 2 + ri(3));
    near(2, 'X', 2 + ri(3));
    near(2, 'O', 1 + ri(4));
    var rows = g.map(function (row) { return row.join(''); });
    var key = (on9 ? '9:' : '19:') + rows.join('/');
    if (seen[key]) continue; seen[key] = 1;
    var prob = on9 ? { id: 'g', goal: 'capture', size: 9, board: rows } : { id: 'g', goal: 'capture', board: rows };
    try {
      var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
      var tg = GC.groupInfo(cells, gg, ctx.keys[0]);
      if (tg.stones.length !== T.length || tg.libs.length < 2 || tg.libs.length > 3) continue;
      // check no isolated irrelevant stones and no stone in atari
      var bad = false, done = {};
      ctx.gridCells.forEach(function (p) {
        if (!cells[p] || done[p]) return;
        var gi = GC.groupInfo(cells, gg, p); gi.stones.forEach(function (s) { done[s] = 1; });
        if (gi.libs.length < 2) bad = true;
      });
      if (bad) continue;
      var s = new GC.Solver(ctx); s.budget = 150000;
      if (s.kidMove(ctx.start, -1).correct) continue;
      var wins = s.kidWinningMoves(ctx.start);
      if (wins.length !== 1) continue;
      var w = wins[0], ch = GC.play(ctx.start, w, 1);
      var sac = GC.groupInfo(ch.cells, gg, w).libs.length === 1;
      var isLib = tg.libs.indexOf(w) >= 0;
      var kind = sac ? 'sacrifice' : (!isLib ? 'net' : 'atari');
      if (kind === 'atari') continue; // only want sacrifice / net here
      var sol = s.solutionLine(ctx.start);
      if (!sol.ok || sol.line.length < 3 || sol.line.length > 13) continue;
      // trim useless distant stones? keep only if removing doesn't change solution
      var sz = ctx.size;
      print(JSON.stringify({ goal: 'capture', kind: kind, len: sol.line.length, ans: [Math.floor(w / sz), w % sz], stones: tg.stones.length, size: on9 ? 9 : undefined, board: rows }));
      out++;
      if (out >= 60) break;
    } catch (e) { }
  }
} else if (MODE === 'semeai') {
  // Corner/edge capture races where a black group and white group race for liberties inside a small area.
  var templates = [
    ['..X.o.X', 'OOXOOXX', 'OOOXXX.', '.......'],
    ['...X.o.X', 'OOOXOOXX', 'OOOOXXX.', '........'],
    ['..X..o.X', 'OOXXOOXX', 'OOOOXXX.', '........'],
    ['...X..o.X', 'OO.X.OOXX', 'OOOOXXXX.', '.........'],
    ['.X..o..X', 'OX.OO.XX', 'OXXXXOXX', 'OOOOXXX.', '........'],
    ['..X.o..X', '.OXOO.XX', 'OOXXXOXX', 'OOOOXXX.', '........'],
    ['..O.x..O', '.XOXX.OO', 'XXOOOXOO', 'XXXXOOO.', '........']
  ];
  function setCh(rows, r, c, ch) { var a = rows.slice(); a[r] = a[r].substring(0, c) + ch + a[r].substring(c + 1); return a; }
  for (var ti = 0; ti < templates.length; ti++) {
    var base = templates[ti];
    for (var a = 0; a < N; a++) {
      var rows = base.slice();
      var H = rows.length, W = rows[0].length;
      var nm = 1 + ri(3);
      for (var m = 0; m < nm; m++) {
        var rr = ri(H - 1), cc = ri(W);
        var cur = rows[rr][cc];
        if (cur === 'o' || cur === 'x') continue;
        var choices = cur === '.' ? ['X', 'O'] : ['.', cur === 'X' ? 'O' : 'X'];
        rows = setCh(rows, rr, cc, choices[ri(choices.length)]);
      }
      var key = rows.join('/');
      if (seen[key]) continue; seen[key] = 1;
      var goal = rows.join('').indexOf('o') >= 0 ? 'kill' : 'live';
      var prob = { id: 'g', goal: goal, area: 'grid', board: rows };
      try {
        var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
        if (!ctx.keys.length) continue;
        // ensure key group has >= 2 libs so it isn't trivial 1-move capture
        var kg = GC.groupInfo(cells, gg, ctx.keys[0]);
        if (kg.libs.length < 2) continue;
        var s = new GC.Solver(ctx); s.budget = 250000;
        if (s.kidMove(ctx.start, -1).correct) continue;
        var wins = s.kidWinningMoves(ctx.start);
        if (wins.length !== 1) continue;
        var sol = s.solutionLine(ctx.start);
        if (!sol.ok || sol.line.length < 3 || sol.line.length > 9) continue;
        // ensure worst-case reply isn't slow
        if (s.nodes > 120000) continue;
        var w = wins[0];
        print(JSON.stringify({ goal: goal, area: 'grid', len: sol.line.length, ans: [Math.floor(w / 19), w % 19], nodes: s.nodes, board: rows }));
        out++;
        if (out >= 40) break;
      } catch (e) { }
    }
  }
}
print('# done ' + out);
