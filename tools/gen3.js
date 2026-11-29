// Search one-stone variations of templates for unique-answer problems.
var GC = window.GoCore;
var templates = [
  { goal: 'kill', board: ['......X', '.OOoOOX', '.O.XXXX', '.OX....', 'XXX....', '.......'] },
  { goal: 'kill', board: ['......X.', '..OOoOX.', '.O..XXX.', '.OXX....', '.OX.....', 'XXX.....', '........'] },
  { goal: 'kill', board: ['.....X.', '..OoOX.', '.O.XXX.', '.O.X...', '.OX....', 'XXX....', '.......'] },
  { goal: 'live', board: ['......O', '..XxXXO', '.X.OOOO', '.XO....', 'OOO....', '.......'] },
  { goal: 'live', board: ['.......O', '.XXxXX.O', '.XOOOOOO', 'OOO.....', '........'] },
  { goal: 'live', board: ['......O.', '..XXxXO.', '.X..OOO.', '.XOO....', '.XO.....', 'OOO.....', '........'] }
];
function setCh(rows, r, c, ch) { var a = rows.slice(); a[r] = a[r].substring(0, c) + ch + a[r].substring(c + 1); return a; }
var seen = {};
function test(goal, rows, tag) {
  var k = goal + rows.join('/');
  if (seen[k]) return; seen[k] = 1;
  var prob = { id: 'g', goal: goal, board: rows };
  try {
    var ctx = GC.parseProblem(prob);
    if (ctx.leak || ctx.region.length > 20) return;
    var s = new GC.Solver(ctx); s.budget = 3e5;
    if (s.kidMove(ctx.start, -1).correct) return;
    var wins = s.kidWinningMoves(ctx.start);
    if (wins.length !== 1) return;
    var sol = s.solutionLine(ctx.start);
    if (!sol.ok || sol.line.length < 5) return;
    var off = function (p) { return 'r' + Math.floor(p / 19) + 'c' + (p % 19); };
    print(tag + ' ' + goal + ' len=' + sol.line.length + ' ans=' + off(wins[0]) + ' line=' + sol.line.map(function (m) { return (m.color === 1 ? 'B' : 'W') + off(m.p); }).join(' ') + '\n   ' + JSON.stringify(rows));
  } catch (e) { }
}
templates.forEach(function (t, ti) {
  var rows = t.board;
  test(t.goal, rows, 'T' + ti);
  for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[0].length; c++) {
    var ch = rows[r][c];
    if (ch === '.') { test(t.goal, setCh(rows, r, c, 'X'), 'T' + ti + '+X' + r + c); test(t.goal, setCh(rows, r, c, 'O'), 'T' + ti + '+O' + r + c); }
    else if (ch === 'O' || ch === 'X') test(t.goal, setCh(rows, r, c, '.'), 'T' + ti + '-' + r + c);
  }
});
print('done');
