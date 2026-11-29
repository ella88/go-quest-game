// Verifies every problem with the solver. Run: tools/verify.sh [problemId]
var GC = window.GoCore;
var only = (typeof arguments !== 'undefined' && arguments.length) ? arguments[0] : null;
var verbose = !!only;
function rc(ctx, p) {
  if (p < 0) return 'pass';
  var off = ctx.prob.offset || [0, 0];
  return 'r' + (Math.floor(p / ctx.size) - off[0]) + 'c' + (p % ctx.size - off[1]);
}
var total = 0, bad = 0;
window.GO_LEVELS.forEach(function (level) {
  level.problems.forEach(function (prob) {
    if (only && prob.id !== only) return;
    total++;
    var t0 = Date.now(), flags = [];
    try {
      var ctx = GC.parseProblem(prob);
      var s = new GC.Solver(ctx);
      s.budget = 4e6;
      var pos = ctx.start, d = ctx.plies;
      if (!ctx.keys.length) flags.push('NOKEY');
      if (ctx.leak) flags.push('LEAK');
      if (ctx.mode === 'local' && ctx.region.length > (prob.area === 'grid' ? 36 : 30)) flags.push('BIGREGION' + ctx.region.length);
      var wins = s.kidWinningMoves(pos, d);
      var passOk = s.kidMove(pos, -1, d).correct;
      if (!wins.length) flags.push('NOSOLUTION');
      if (passOk) flags.push('PASS-WINS');
      if (prob.answer) {
        var want = prob.answer.map(function (a) { return 'r' + a[0] + 'c' + a[1]; }).sort().join(',');
        var got = wins.map(function (p) { return rc(ctx, p); }).sort().join(',');
        if (want !== got) flags.push('ANSWER-MISMATCH want ' + want);
      }
      var sol = s.solutionLine(pos, d);
      if (!sol.ok) flags.push('LINE-NOT-FINISHED');
      // robustness: every first move -> reply
      var worst = 0;
      s.kidCandidates(pos).forEach(function (p) {
        var t1 = Date.now();
        var r = s.kidMove(pos, p, d);
        if (r && !r.correct) s.chooseReply(r.child, d === undefined ? undefined : d - 1, null);
        if (r && r.correct) s.isSolved(r.child, d === undefined ? undefined : d - 1);
        worst = Math.max(worst, Date.now() - t1);
      });
      var ms = Date.now() - t0;
      if (ms > 1500) flags.push('SLOW');
      if (flags.length) bad++;
      print((flags.length ? '!! ' : 'ok ') + level.id + '/' + prob.id + ' [' + prob.goal + '] region=' + ctx.region.length +
        ' wins=' + wins.map(function (p) { return rc(ctx, p); }).join(',') +
        ' line=' + sol.line.map(function (m) { return (m.color === 1 ? 'B' : 'W') + rc(ctx, m.p); }).join(' ') +
        ' nodes=' + s.nodes + ' ms=' + ms + ' worst=' + worst + (flags.length ? '  FLAGS: ' + flags.join(' ') : ''));
    } catch (e) {
      bad++;
      print('!! ' + prob.id + ' ERROR ' + e + ' ' + (e.stack || ''));
    }
  });
});
print('checked ' + total + ', problems with flags: ' + bad);
if (!only) {
  var seenIds = {}, dupes = [], missing = [], appSrc = '', locked = [];
  window.GO_LEVELS.forEach(function (lv) {
    lv.problems.forEach(function (p) { if (seenIds[p.id]) dupes.push(p.id); seenIds[p.id] = 1; });
  });
  try { locked = JSON.parse(readFile('tools/ids-lock.json')); } catch (e) { }
  locked.forEach(function (id) { if (!seenIds[id]) missing.push(id); });
  try { appSrc = readFile('app.js'); } catch (e) { }
  var saveOk = appSrc.indexOf("SAVE_KEY = 'goKidsQuest.v1'") >= 0 && appSrc.indexOf("'goKidsQuestDB'") >= 0;
  if (dupes.length) { bad++; print('!! SAVE-COMPAT: duplicate problem IDs: ' + dupes.join(',')); }
  if (missing.length) { bad++; print('!! SAVE-COMPAT: removed/renamed locked IDs: ' + missing.slice(0, 10).join(',')); }
  if (!saveOk) { bad++; print('!! SAVE-COMPAT: SAVE_KEY or IndexedDB name changed in app.js'); }
  if (!dupes.length && !missing.length && saveOk) print('ok SAVE-COMPAT: SAVE_KEY, IndexedDB, and all ' + locked.length + ' locked IDs intact');
}
