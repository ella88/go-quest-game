// Generates sacrifice / snapback / connect-and-die / net / edge tesuji problems (fast & unique answer).
// usage: jsc prelude.js go.js gen-tesuji2.js -- mode(sac|net|edge|esc) seed attempts
var GC = window.GoCore;
var A = arguments;
var MODE = A[0] || 'sac', seed = +(A[1] || 501), N = +(A[2] || 60000);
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
  var isEsc = MODE === 'esc';
  var on9 = isEsc ? true : (MODE === 'edge' ? false : rnd() < 0.55);
  var H = on9 ? 9 : 5, W = on9 ? 9 : (MODE === 'edge' ? 9 : 8);
  var g = []; for (var r = 0; r < H; r++) { g.push([]); for (var c = 0; c < W; c++) g[r].push('.'); }
  var TC = isEsc ? 'x' : 'o', ME = isEsc ? 'X' : 'O', YOU = isEsc ? 'O' : 'X';
  var tr = on9 ? (1 + ri(4)) : ri(2);
  var tc = on9 ? (1 + ri(5)) : (MODE === 'edge' ? (2 + ri(4)) : (1 + ri(4)));
  var T = [[tr, tc]]; g[tr][tc] = TC;
  var tn = 1 + ri(3), guard = 0;
  while (T.length < tn && guard++ < 25) {
    var b = T[ri(T.length)], d = D4[ri(4)], nr = b[0] + d[0], nc = b[1] + d[1];
    if (nr < 0 || nr >= Math.min(H - 1, 5) || nc < 0 || nc >= W - 1 || g[nr][nc] !== '.') continue;
    g[nr][nc] = TC; T.push([nr, nc]);
  }
  function near(dist, ch, n) {
    var placed = 0, tries = 0;
    while (placed < n && tries++ < 60) {
      var t = T[ri(T.length)], rr = t[0] + ri(2 * dist + 1) - dist, cc = t[1] + ri(2 * dist + 1) - dist;
      if (rr < 0 || rr >= (on9 ? H : H - 1) || cc < 0 || cc >= W || g[rr][cc] !== '.') continue;
      g[rr][cc] = ch; placed++;
    }
  }
  near(1, YOU, 2 + ri(3));
  near(2, YOU, (MODE === 'net' ? 2 : 1) + ri(3));
  near(2, ME, (MODE === 'sac' ? 2 : 1) + ri(4));
  var rows = g.map(function (row) { return row.join(''); });
  var off = (!on9 && MODE === 'edge') ? [0, 3] : [0, 0];
  var key = (on9 ? '9:' : '19:') + rows.join('/');
  if (seen[key]) continue; seen[key] = 1;
  var prob = on9 ? { id: 'g', goal: isEsc ? 'escape' : 'capture', size: 9, board: rows }
    : { id: 'g', goal: 'capture', offset: off, board: rows };
  try {
    var ctx = GC.parseProblem(prob), cells = ctx.start.cells, gg = ctx.g;
    var tg = GC.groupInfo(cells, gg, ctx.keys[0]);
    if (tg.stones.length !== T.length || tg.libs.length < 2 || tg.libs.length > 3) continue;
    var bad = false, done = {};
    ctx.gridCells.forEach(function (p) {
      if (!cells[p] || done[p]) return;
      var gi = GC.groupInfo(cells, gg, p); gi.stones.forEach(function (s) { done[s] = 1; });
      if (gi.libs.length < 2) bad = true;
    });
    if (bad) continue;
    var s = new GC.Solver(ctx); s.budget = 120000;
    if (s.kidMove(ctx.start, -1).correct) continue;
    var wins = s.kidWinningMoves(ctx.start);
    if (wins.length !== 1) continue;
    var w = wins[0], ch = GC.play(ctx.start, w, 1);
    var sac = GC.groupInfo(ch.cells, gg, w).libs.length === 1;
    var isLib = tg.libs.indexOf(w) >= 0;
    var capd = ch.captured.length;
    var kind = isEsc ? (capd ? 'counter-capture' : (isLib ? 'extend' : 'clever'))
      : (sac ? 'sacrifice' : (!isLib ? 'net' : 'atari'));
    if (MODE === 'sac' && kind !== 'sacrifice') continue;
    if (MODE === 'net' && kind !== 'net') continue;
    if (MODE === 'edge' && kind === 'atari' && s.nodes < 120) continue;
    var sol = s.solutionLine(ctx.start);
    if (!sol.ok || sol.line.length < 3 || sol.line.length > 15) continue;
    if (MODE === 'edge' && sol.line.length < 5 && kind === 'atari') continue;
    var sz = ctx.size;
    var rec = { goal: isEsc ? 'escape' : 'capture', kind: kind, len: sol.line.length, ans: [Math.floor(w / sz) - off[0], w % sz - off[1]], stones: tg.stones.length, board: rows };
    if (on9) rec.size = 9;
    if (off[0] || off[1]) rec.offset = off;
    print(JSON.stringify(rec));
    out++;
    if (out >= 140) break;
  } catch (e) { }
}
print('# done ' + out);
