// Random life & death generator: eye space -> surrounding group -> enclosing wall, then small mutations.
// usage: jsc prelude.js go.js gen-ld.js -- seed attempts goal(kill|live) corner(1|0)
var GC = window.GoCore;
var A = arguments;
var seed = +(A[0] || 1), N = +(A[1] || 2000), GOAL = A[2] || 'kill', CORNER = (A[3] || '1') === '1';
function rnd() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function ri(n) { return Math.floor(rnd() * n); }
var HMAX = 8, WMAX = 12;
var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], D8 = D4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
var me = GOAL === 'kill' ? 'O' : 'X', you = GOAL === 'kill' ? 'X' : 'O', keyCh = GOAL === 'kill' ? 'o' : 'x';
var seenShape = {}, out = 0;
function k(r, c) { return r + ',' + c; }
for (var a = 0; a < N; a++) {
  // 1. eye space
  var size = 4 + ri(6), E = {}, list = [];
  var c0 = CORNER ? 0 : 4;
  var maxRow = 1 + ri(3); // eye space depth
  E[k(0, c0)] = 1; list.push([0, c0]);
  var guard = 0;
  while (list.length < size && guard++ < 200) {
    var b = list[ri(list.length)], d = D4[ri(4)], r = b[0] + d[0], c = b[1] + d[1];
    if (r < 0 || r > maxRow || c < (CORNER ? 0 : 1) || c > 8 || E[k(r, c)]) continue;
    E[k(r, c)] = 1; list.push([r, c]);
  }
  // 2. group = 4-neighbours of eye space
  var Wg = {}, Bw = {};
  list.forEach(function (p) { D8.forEach(function (d) { var r = p[0] + d[0], c = p[1] + d[1]; if (r >= 0 && c >= 0 && !E[k(r, c)]) Wg[k(r, c)] = 1; }); });
  Object.keys(Wg).forEach(function (s) { var p = s.split(',').map(Number); D8.forEach(function (d) { var r = p[0] + d[0], c = p[1] + d[1]; if (r >= 0 && c >= 0 && !E[k(r, c)] && !Wg[k(r, c)]) Bw[k(r, c)] = 1; }); });
  var grid = [], H = 0, Wd = 0;
  function mark(s, ch) { var p = s.split(',').map(Number); if (p[0] >= HMAX || p[1] >= WMAX) return false; grid[p[0]][p[1]] = ch; H = Math.max(H, p[0] + 2); Wd = Math.max(Wd, p[1] + 2); return true; }
  for (var r = 0; r < HMAX; r++) { grid.push([]); for (var c = 0; c < WMAX; c++) grid[r].push('.'); }
  var okb = true;
  Object.keys(Wg).forEach(function (s) { okb = mark(s, me) && okb; });
  Object.keys(Bw).forEach(function (s) { okb = mark(s, you) && okb; });
  if (!okb) continue;
  // 3. mutations
  var wl = Object.keys(Wg), nm = 1 + ri(3);
  for (var m = 0; m < nm; m++) {
    var t = ri(4);
    if (t === 0) { var s = wl[ri(wl.length)].split(',').map(Number); grid[s[0]][s[1]] = '.'; }
    else if (t === 1 || t === 2) { var e = list[ri(list.length)]; grid[e[0]][e[1]] = you; }
    else { var e2 = list[ri(list.length)]; grid[e2[0]][e2[1]] = me; }
  }
  H = Math.min(H, HMAX); Wd = Math.min(Wd, WMAX);
  // key = group stone with most eye-space neighbours
  var best = null, bs = -1;
  for (r = 0; r < H; r++) for (c = 0; c < Wd; c++) if (grid[r][c] === me) {
    var sc = 0; D4.forEach(function (d) { if (E[k(r + d[0], c + d[1])]) sc++; });
    if (sc > bs) { bs = sc; best = [r, c]; }
  }
  if (!best) continue;
  grid[best[0]][best[1]] = keyCh;
  var off = CORNER ? [0, 0] : [0, 2];
  var rows = grid.slice(0, H).map(function (row) { return row.slice(0, Wd).join(''); });
  var prob = { id: 'g', goal: GOAL, board: rows, offset: off };
  try {
    var ctx = GC.parseProblem(prob);
    if (ctx.leak || ctx.region.length > 19) continue;
    // whole group must be one chain
    var gi = GC.groupInfo(ctx.start.cells, ctx.g, ctx.keys[0]);
    var cnt = 0; ctx.start.cells.forEach(function (v) { if (v === ctx.defender) cnt++; });
    var inside = 0; ctx.region.forEach(function (p) { if (ctx.start.cells[p] === ctx.defender) inside++; });
    if (gi.stones.length !== inside) continue;
    if (gi.libs.length < 2) continue;
    var s2 = new GC.Solver(ctx); s2.budget = 4e5;
    if (s2.kidMove(ctx.start, -1).correct) continue;
    var wins = s2.kidWinningMoves(ctx.start);
    if (wins.length !== 1) continue;
    var sol = s2.solutionLine(ctx.start);
    if (!sol.ok) continue;
    var shape = list.map(function (p) { return k(p[0], p[1]); }).sort().join('|');
    seenShape[shape] = (seenShape[shape] || 0) + 1;
    if (seenShape[shape] > 2) continue;
    var w = wins[0], wr = Math.floor(w / 19) - off[0], wc = w % 19 - off[1];
    var ch = GC.play(ctx.start, w, 1), selfAtari = GC.groupInfo(ch.cells, ctx.g, w).libs.length === 1;
    print(JSON.stringify({ goal: GOAL, len: sol.line.length, region: ctx.region.length, ans: [wr, wc], cap: ch.captured.length, sac: selfAtari, nodes: s2.nodes, offset: off, board: rows }));
    out++;
  } catch (err) { }
}
print('# done ' + out);
