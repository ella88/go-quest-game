var GC = window.GoCore;
var id = arguments[0];
window.GO_LEVELS.forEach(function (l) { l.problems.forEach(function (prob) {
  if (prob.id !== id) return;
  var ctx = GC.parseProblem(prob), s = new GC.Solver(ctx);
  s.budget = 2e5;
  var pos = ctx.start;
  s.kidCandidates(pos).forEach(function (p) {
    var t = Date.now(), n0 = s.nodes, r;
    try { r = s.kidMove(pos, p, ctx.plies); } catch (e) { r = { correct: 'BUDGET' }; s.nodes = 0; s.inprog.clear(); }
    var dt = Date.now() - t;
    if (dt > 50 || (r && r.correct === true)) print('move r' + Math.floor(p / ctx.size) + 'c' + (p % ctx.size) + ' -> ' + (r && r.correct) + ' nodes=' + (s.nodes - n0) + ' ms=' + dt);
  });
}); });
