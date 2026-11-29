// Diverse semeai (对杀) generator across 14 templates, capped per template so every problem is fresh.
// usage: jsc prelude.js go.js gen-semeai2.js -- seed
var GC = window.GoCore;
var seed = +(arguments[0] || 707);
function rnd() {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ri(n) { return Math.floor(rnd() * n); }
var templates = [
  ['..X.o.X', 'OOXOOXX', 'OOOXXX.', '.......'],
  ['...X.o.X', 'OOOXOOXX', 'OOOOXXX.', '........'],
  ['..O.x.O', 'XXOXXOO', 'XXXOOO.', '.......'],
  ['...O.x.O', 'XXXOXXOO', 'XXXXOOO.', '........'],
  ['.O.o.X.', 'O.OO.XX', 'XXXXXXX', '.......'],
  ['.X.x.O.', 'X.XX.OO', 'OOOOOOO', '.......'],
  ['..X.oXX', 'OO.OOXX', 'OOOXXX.', '.......'],
  ['..O.xOO', 'XX.XXOO', 'XXXOOO.', '.......'],
  ['..X..o.X', 'OOXXOOXX', 'OOOOXXX.', '........'],
  ['..O..x.O', 'XXOOXXOO', 'XXXXOOO.', '........'],
  ['.o.O.X.', 'OO.O.XX', 'XXXXOXX', 'XXXX...', '.......'],
  ['.x.X.O.', 'XX.X.OO', 'OOOOXOO', 'OOOO...', '.......'],
  ['..X.o.X.', 'OOXOOXX.', 'OOO.XXX.', '........'],
  ['..O.x.O.', 'XXOXXOO.', 'XXX.OOO.', '........']
];
function setCh(rows, r, c, ch) { var a = rows.slice(); a[r] = a[r].substring(0, c) + ch + a[r].substring(c + 1); return a; }
var seen = {}, total = 0;

templates.forEach(function (base, ti) {
  var got = 0, usedAns = {};
  for (var a = 0; a < 500 && got < 5; a++) {
    var rows = base.slice();
    var H = rows.length, W = rows[0].length;
    if (a > 0) {
      var nm = 1 + ri(3);
      for (var m = 0; m < nm; m++) {
        var rr = ri(H - 1), cc = ri(W);
        var cur = rows[rr][cc];
        if (cur === 'o' || cur === 'x') continue;
        var choices = cur === '.' ? ['X', 'O'] : ['.', cur === 'X' ? 'O' : 'X'];
        rows = setCh(rows, rr, cc, choices[ri(choices.length)]);
      }
    }
    var key = rows.join('/');
    if (seen[key]) continue; seen[key] = 1;
    var goal = rows.join('').indexOf('o') >= 0 ? 'kill' : 'live';
    var prob = { id: 'g', goal: goal, area: 'grid', board: rows };
    try {
      var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
      if (!ctx.keys.length || ctx.region.length > 36) continue;
      var kg = GC.groupInfo(cells, gg, ctx.keys[0]);
      if (kg.libs.length < 2) continue;
      // ensure no zero-lib stone
      var bad = false;
      ctx.gridCells.forEach(function (p) { if (cells[p] && GC.groupInfo(cells, gg, p).libs.length === 0) bad = true; });
      if (bad) continue;
      var s = new GC.Solver(ctx); s.budget = 100000;
      if (s.kidMove(ctx.start, -1).correct) continue;
      var wins = s.kidWinningMoves(ctx.start);
      if (wins.length !== 1) continue;
      var w = wins[0], ak = Math.floor(w / 19) + ',' + (w % 19);
      if (usedAns[ak] >= 2) continue;
      var sol = s.solutionLine(ctx.start);
      if (!sol.ok || sol.line.length < 3 || sol.line.length > 9) continue;
      if (s.nodes > 75000) continue;
      usedAns[ak] = (usedAns[ak] || 0) + 1;
      print(JSON.stringify({ goal: goal, area: 'grid', len: sol.line.length, ans: [Math.floor(w / 19), w % 19], nodes: s.nodes, ti: ti, board: rows }));
      got++; total++;
    } catch (e) { }
  }
});
print('# done ' + total);
