// Test hand-crafted classic semeai (对杀) and tesuji shapes with the solver.
var GC = window.GoCore;
var cands = [
  // 1. Classic outside-liberty-first (紧外气, 3v3 with 1 shared liberty)
  { id: 'sem1', goal: 'kill', area: 'grid', board: ['...X.o.X', 'OOOXOOXX', 'OOOOXXX.', '........'] },
  // 2. Extend your own liberty (延气)
  { id: 'sem2', goal: 'kill', area: 'grid', board: ['.X..o.X', 'OX.OOXX', 'OOXXXX.', 'OOOXX..', '.......'] },
  // 3. Eye beats no-eye (有眼杀无眼)
  { id: 'sem3', goal: 'kill', area: 'grid', board: ['.X.X.o.X', '.XXXOOXX', 'OOOOXXX.', '........'] },
  // 4. Destroy white's eye in a race (破眼对杀)
  { id: 'sem4', goal: 'kill', area: 'grid', board: ['.o.O.X.', 'OOOO.XX', 'XXXXOXX', 'XXXX...', '.......'] },
  // 5. Throw-in to reduce liberties (扑紧气)
  { id: 'sem5', goal: 'kill', area: 'grid', board: ['.O.o.X.', 'O.OO.XX', 'XXXXXXX', '.......'] },
  // 6. Corner race: 2nd line clamp / hane (二路扳紧气)
  { id: 'sem6', goal: 'kill', area: 'grid', board: ['..X..o.X', 'OOXXOOXX', 'OOOOXXX.', '........'] },
  // 7. Big eye vs small eye (大眼杀小眼 - corner)
  { id: 'sem7', goal: 'kill', area: 'grid', board: ['...X.o.X', '.O.XOOXX', 'OOOXOXX.', 'OOOOXX..', '........'] },
  // 8. Save black in a race (黑先对杀求活)
  { id: 'sem8', goal: 'live', area: 'grid', board: ['..O.x.O', 'XXOXXOO', 'XXXOOO.', '.......'] },
  // 9. Semeai: cut & capture
  { id: 'sem9', goal: 'kill', area: 'grid', board: ['.X.o..X', 'OXOO.XX', 'OXXXX..', 'OOO....', '.......'] },
  // 10. Semeai: first-line hane to gain a liberty (一路扳延气)
  { id: 'sem10', goal: 'kill', area: 'grid', board: ['..o.X..', 'OOOX.X.', 'OO.XXX.', 'XXXX...', '.......'] },
  // 11. Semeai: corner throw-in
  { id: 'sem11', goal: 'kill', area: 'grid', board: ['..o.XX.', '.OO.X..', 'OOXXX..', 'XXXX...', '.......'] },
  // 12. Semeai: live by taking outside liberty
  { id: 'sem12', goal: 'live', area: 'grid', board: ['...O.x.O', 'XXXOXXOO', 'XXXXOOO.', '........'] }
];
cands.forEach(function (p) {
  try {
    var ctx = GC.parseProblem(p), s = new GC.Solver(ctx);
    s.budget = 400000;
    var passOk = s.kidMove(ctx.start, -1).correct;
    var wins = s.kidWinningMoves(ctx.start);
    var sol = s.solutionLine(ctx.start);
    var rc = function (q) { return 'r' + Math.floor(q / 19) + 'c' + (q % 19); };
    print(((!passOk && wins.length >= 1 && wins.length <= 2 && sol.ok) ? 'OK ' : '.. ') + p.id +
      ' pass=' + passOk + ' wins=' + wins.map(rc).join(',') +
      ' line=' + sol.line.map(function (m) { return (m.color === 1 ? 'B' : 'W') + rc(m.p); }).join(' ') +
      ' nodes=' + s.nodes);
  } catch (e) { print('ERR ' + p.id + ' ' + e); }
});
