/* Go engine + tsumego solver for 小棋童闯关
 * - Board rules: captures, suicide forbidden, simple ko.
 * - Solver: proves whether the attacker can capture the key stone(s).
 *   mode 'local': moves restricted to the enclosed area (life & death, semeai)
 *   mode 'chase': moves restricted to liberties / 2nd-order liberties (ladders, nets, snapbacks...)
 */
(function (root) {
  'use strict';
  var EMPTY = 0, BLACK = 1, WHITE = 2;
  var geoms = {};

  function geom(size) {
    if (geoms[size]) return geoms[size];
    var N = size * size, nb = new Array(N);
    for (var p = 0; p < N; p++) {
      var r = (p / size) | 0, c = p % size, a = [];
      if (r > 0) a.push(p - size);
      if (r < size - 1) a.push(p + size);
      if (c > 0) a.push(p - 1);
      if (c < size - 1) a.push(p + 1);
      nb[p] = a;
    }
    geoms[size] = { size: size, N: N, nb: nb, mark: new Int32Array(N), lmark: new Int32Array(N), stamp: 0 };
    return geoms[size];
  }

  function groupInfo(cells, g, p) {
    var color = cells[p];
    var stamp = ++g.stamp;
    var stones = [p], libs = [];
    g.mark[p] = stamp;
    for (var i = 0; i < stones.length; i++) {
      var ns = g.nb[stones[i]];
      for (var j = 0; j < ns.length; j++) {
        var n = ns[j], v = cells[n];
        if (v === color) { if (g.mark[n] !== stamp) { g.mark[n] = stamp; stones.push(n); } }
        else if (v === EMPTY) { if (g.lmark[n] !== stamp) { g.lmark[n] = stamp; libs.push(n); } }
      }
    }
    return { stones: stones, libs: libs };
  }

  function play(pos, p, color) {
    var cells = pos.cells;
    if (p < 0 || cells[p] !== EMPTY || p === pos.ko) return null;
    var g = geom(pos.size);
    var nc = cells.slice();
    nc[p] = color;
    var oc = 3 - color, captured = [];
    var ns = g.nb[p];
    for (var i = 0; i < ns.length; i++) {
      var n = ns[i];
      if (nc[n] === oc) {
        var gi = groupInfo(nc, g, n);
        if (gi.libs.length === 0) {
          for (var k = 0; k < gi.stones.length; k++) { nc[gi.stones[k]] = EMPTY; captured.push(gi.stones[k]); }
        }
      }
    }
    var own = groupInfo(nc, g, p);
    if (own.libs.length === 0) return null; // suicide
    var ko = -1;
    if (captured.length === 1 && own.stones.length === 1 && own.libs.length === 1) ko = captured[0];
    return { size: pos.size, cells: nc, ko: ko, captured: captured, move: p, color: color };
  }

  function passPos(pos) {
    return { size: pos.size, cells: pos.cells, ko: -1, captured: [], move: -1, color: 0 };
  }

  /* ---------- problem parsing ---------- */
  function parseProblem(prob) {
    var size = prob.size || 19;
    var off = prob.offset || [0, 0];
    var rows = prob.board.map(function (s) { return s.replace(/\s+/g, ''); });
    var H = rows.length, W = rows[0].length;
    var g = geom(size), N = size * size;
    var cells = new Uint8Array(N), inGrid = new Uint8Array(N);
    var keys = [], gridCells = [];
    for (var r = 0; r < H; r++) {
      if (rows[r].length !== W) throw new Error('row length mismatch in ' + prob.id);
      for (var c = 0; c < W; c++) {
        var ch = rows[r][c];
        var p = (off[0] + r) * size + (off[1] + c);
        gridCells.push(p); inGrid[p] = 1;
        if (ch === 'X' || ch === 'x') cells[p] = BLACK;
        else if (ch === 'O' || ch === 'o') cells[p] = WHITE;
        if (ch === 'x' || ch === 'o') keys.push(p);
      }
    }
    var goal = prob.goal;
    var kidAttacks = (goal === 'capture' || goal === 'kill');
    var attacker = kidAttacks ? BLACK : WHITE, defender = 3 - attacker;
    var mode = prob.mode || ((goal === 'capture' || goal === 'escape') ? 'chase' : 'local');
    var region = [], leak = false, seen = new Uint8Array(N);
    if (mode === 'chase' || prob.area === 'grid') {
      region = gridCells.slice();
    } else {
      var q = keys.slice();
      keys.forEach(function (k) { seen[k] = 1; });
      while (q.length) {
        var x = q.pop(); region.push(x);
        g.nb[x].forEach(function (n) {
          if (!inGrid[n]) { if (cells[x] !== attacker) leak = true; return; }
          if (seen[n] || cells[n] === attacker) return;
          seen[n] = 1; q.push(n);
        });
      }
      // attacker stones fully enclosed by the area are part of it too
      region.slice().forEach(function (x) {
        g.nb[x].forEach(function (n) {
          if (cells[n] === attacker && !seen[n]) {
            var gi = groupInfo(cells, g, n);
            if (gi.libs.every(function (l) { return seen[l]; })) {
              gi.stones.forEach(function (s) { if (!seen[s]) { seen[s] = 1; region.push(s); } });
            }
          }
        });
      });
      (prob.extra || []).forEach(function (rc) {
        var e = (off[0] + rc[0]) * size + (off[1] + rc[1]);
        if (!seen[e]) { seen[e] = 1; region.push(e); }
      });
    }
    var regionSet = new Uint8Array(N);
    region.forEach(function (x) { regionSet[x] = 1; });
    var view = prob.view || {
      r0: Math.max(0, off[0] - 1), c0: Math.max(0, off[1] - 1),
      r1: Math.min(size - 1, off[0] + H), c1: Math.min(size - 1, off[1] + W)
    };
    return {
      prob: prob, size: size, g: g, keys: keys, gridCells: gridCells, inGrid: inGrid,
      attacker: attacker, defender: defender, mode: mode, kidAttacks: kidAttacks,
      region: region, regionSet: regionSet, T: prob.T || 3,
      plies: (kidAttacks && prob.within) ? prob.within * 2 - 1 : undefined,
      leak: leak, view: view,
      start: { size: size, cells: cells, ko: -1, captured: [], move: -1, color: 0 }
    };
  }

  /* ---------- solver ---------- */
  function Solver(ctx) {
    this.ctx = ctx;
    this.tt = new Map();
    this.inprog = new Set();
    this.nodes = 0;
    this.budget = Infinity;
  }
  var S = Solver.prototype;

  S.hash = function (pos, toMove, depth) {
    var gc = this.ctx.gridCells, cells = pos.cells, a = new Array(gc.length);
    for (var i = 0; i < gc.length; i++) a[i] = cells[gc[i]];
    return a.join('') + toMove + pos.ko + (depth === undefined ? '' : ':' + depth);
  };

  S.keyCaptured = function (pos) {
    var c = this.ctx;
    for (var i = 0; i < c.keys.length; i++) if (pos.cells[c.keys[i]] !== c.defender) return true;
    return false;
  };

  S.keyGroups = function (pos) {
    var c = this.ctx, seen = {}, out = [];
    for (var i = 0; i < c.keys.length; i++) {
      var k = c.keys[i];
      if (seen[k] || pos.cells[k] !== c.defender) continue;
      var gi = groupInfo(pos.cells, c.g, k);
      gi.stones.forEach(function (s) { seen[s] = 1; });
      out.push(gi);
    }
    return out;
  };

  // chase mode: target is safe with T liberties when attacker is to move (T+1 when defender is to move)
  S.escaped = function (pos, toMove) {
    var c = this.ctx;
    if (c.mode !== 'chase') return false;
    var need = c.T + (toMove === c.defender ? 1 : 0);
    var gs = this.keyGroups(pos);
    if (!gs.length) return false;
    for (var i = 0; i < gs.length; i++) if (gs[i].libs.length < need) return false;
    return true;
  };

  S.gen = function (pos, color) {
    var c = this.ctx, cells = pos.cells, rs = c.regionSet, nb = c.g.nb;
    var out = [], added = {};
    function add(p) { if (!added[p] && rs[p] && cells[p] === EMPTY) { added[p] = 1; out.push(p); } }
    var groups = this.keyGroups(pos);
    if (c.mode === 'chase' && color === c.defender) {
      // counter-captures first
      var seenA = {};
      groups.forEach(function (gi) {
        gi.stones.forEach(function (s) {
          nb[s].forEach(function (n) {
            if (cells[n] === c.attacker && !seenA[n]) {
              var ag = groupInfo(cells, c.g, n);
              ag.stones.forEach(function (x) { seenA[x] = 1; });
              if (ag.libs.length === 1) ag.libs.forEach(add);
            }
          });
        });
      });
    }
    if (c.mode === 'local') {
      groups.forEach(function (gi) { gi.libs.forEach(add); });
      c.region.forEach(add); return out;
    }
    var minLib = 99;
    groups.forEach(function (gi) { minLib = Math.min(minLib, gi.libs.length); });
    if (color === c.attacker) {
      // atari'd target: just capture it
      if (minLib === 1) { groups.forEach(function (gi) { if (gi.libs.length === 1) add(gi.libs[0]); }); return out; }
      groups.forEach(function (gi) { if (gi.libs.length <= 3) gi.libs.forEach(add); });
      // nets / geta only against 2-liberty targets
      groups.forEach(function (gi) { if (gi.libs.length === 2) gi.libs.forEach(function (l) { nb[l].forEach(add); }); });
      if (c.prob.wide) groups.forEach(function (gi) { gi.libs.forEach(function (l) { nb[l].forEach(add); }); });
    } else {
      groups.forEach(function (gi) { gi.libs.forEach(add); });
      var seenB = {};
      groups.forEach(function (gi) {
        gi.stones.forEach(function (s) {
          nb[s].forEach(function (n) {
            if (cells[n] === c.attacker && !seenB[n]) {
              var ag = groupInfo(cells, c.g, n);
              ag.stones.forEach(function (x) { seenB[x] = 1; });
              if (ag.libs.length <= 2) ag.libs.forEach(add);
            }
          });
        });
      });
    }
    return out;
  };

  // true if attacker can force capture of a key stone
  S.attackerWins = function (pos, toMove, depth) {
    var c = this.ctx;
    if (this.keyCaptured(pos)) return true;
    if (c.mode === 'chase' && this.escaped(pos, toMove)) return false;
    if (depth !== undefined && depth <= 0) return false;
    var h = this.hash(pos, toMove, depth);
    var t = this.tt.get(h);
    if (t !== undefined) return t;
    if (this.inprog.has(h)) return false;
    if (++this.nodes > this.budget) throw new Error('budget');
    this.inprog.add(h);
    var nd = depth === undefined ? undefined : depth - 1;
    var res, moves = this.gen(pos, toMove), i, ch;
    try {
      if (toMove === c.attacker) {
        res = false;
        for (i = 0; i < moves.length; i++) {
          ch = play(pos, moves[i], toMove);
          if (!ch) continue;
          if (this.keyCaptured(ch) || this.attackerWins(ch, c.defender, nd)) { res = true; break; }
        }
      } else {
        res = true;
        for (i = 0; i < moves.length; i++) {
          ch = play(pos, moves[i], toMove);
          if (!ch || this.keyCaptured(ch)) continue;
          if (!this.attackerWins(ch, c.attacker, nd)) { res = false; break; }
        }
        if (res && (c.mode === 'local' || !moves.length) && !this.attackerWins(passPos(pos), c.attacker, nd)) res = false;
      }
    } finally {
      this.inprog.delete(h);
    }
    this.tt.set(h, res);
    return res;
  };

  /* ---------- helpers for the game (kid is always Black) ---------- */
  // returns null if illegal, else {child, correct}
  S.kidMove = function (pos, p, depth) {
    var c = this.ctx;
    var child = p < 0 ? passPos(pos) : play(pos, p, BLACK);
    if (!child) return null;
    var nd = depth === undefined ? undefined : depth - 1;
    var ok;
    if (c.kidAttacks) ok = this.keyCaptured(child) || this.attackerWins(child, c.defender, nd);
    else ok = !this.keyCaptured(child) && !this.attackerWins(child, c.attacker, nd);
    return { child: child, correct: ok };
  };

  S.kidCandidates = function (pos) {
    var c = this.ctx;
    var first = this.gen(pos, BLACK), seen = {}, out = [];
    first.forEach(function (p) { seen[p] = 1; out.push(p); });
    c.region.forEach(function (p) { if (!seen[p] && pos.cells[p] === EMPTY) { seen[p] = 1; out.push(p); } });
    return out;
  };

  S.kidWinningMoves = function (pos, depth, limitToGen) {
    var self = this, out = [];
    var cands = limitToGen ? this.gen(pos, BLACK) : this.kidCandidates(pos);
    cands.forEach(function (p) {
      var r = self.kidMove(pos, p, depth);
      if (r && r.correct) out.push(p);
    });
    return out;
  };

  S.deadWithTempo = function (pos) {
    var c = this.ctx, moves = this.gen(pos, c.defender);
    for (var i = 0; i < moves.length; i++) {
      var ch = play(pos, moves[i], c.defender);
      if (!ch || this.keyCaptured(ch)) continue;
      ch.ko = -1;
      if (!this.attackerWins(ch, c.defender, undefined)) return false;
    }
    return true;
  };

  S.aliveWithTempo = function (pos) {
    var c = this.ctx, moves = this.gen(pos, c.attacker);
    for (var i = 0; i < moves.length; i++) {
      var ch = play(pos, moves[i], c.attacker);
      if (!ch) continue;
      if (this.keyCaptured(ch)) return false;
      ch.ko = -1;
      if (this.attackerWins(ch, c.attacker, undefined)) return false;
    }
    return true;
  };

  // after a correct kid move: is the problem finished?
  S.isSolved = function (pos, depth) {
    var c = this.ctx;
    if (c.kidAttacks) {
      if (this.keyCaptured(pos)) return true;
      if (c.mode === 'local' && depth === undefined) return this.deadWithTempo(pos);
      return false;
    }
    if (this.keyCaptured(pos)) return false;
    if (c.mode === 'chase') return this.escaped(pos, c.attacker);
    return this.aliveWithTempo(pos);
  };

  // opponent (White) reply. pos = after kid move, depth = plies left after kid move.
  // prefer: points the kid should have played (if kid erred), touching the key, capturing.
  S.chooseReply = function (pos, depth, preferSet) {
    var c = this.ctx, self = this;
    var nd = depth === undefined ? undefined : depth - 1;
    var oppAtt = !c.kidAttacks;
    var cands = this.gen(pos, WHITE).map(function (p) { return { p: p, ch: play(pos, p, WHITE) }; })
      .filter(function (o) { return o.ch && (oppAtt || !self.keyCaptured(o.ch)); });
    if (!oppAtt && (c.mode === 'local' || !cands.length)) cands.push({ p: -1, ch: passPos(pos) });
    if (!cands.length) return -1;
    var keyAdj = {};
    this.keyGroups(pos).forEach(function (gi) {
      gi.libs.forEach(function (l) { keyAdj[l] = 1; });
    });
    cands.forEach(function (o) {
      o.win = oppAtt ? (self.keyCaptured(o.ch) || self.attackerWins(o.ch, c.defender, nd))
        : !self.attackerWins(o.ch, c.attacker, nd);
      var s = 0;
      if (o.p < 0) s -= 1000;
      if (preferSet && preferSet[o.p]) s += 50;
      if (keyAdj[o.p]) s += 10;
      s += Math.min(o.ch.captured.length, 5) * 4;
      if (!oppAtt && c.mode === 'chase' && o.p >= 0) {
        self.keyGroups(o.ch).forEach(function (gi) { s += gi.libs.length; });
      }
      o.score = s;
    });
    var wins = cands.filter(function (o) { return o.win; });
    if (wins.length) {
      wins.sort(function (a, b) { return b.score - a.score; });
      return wins[0].p;
    }
    // all replies lose: resist so that the kid has to find the fewest good answers
    cands.forEach(function (o) {
      if (o.p < 0) { o.replies = 999; return; }
      if (oppAtt && self.keyCaptured(o.ch)) { o.replies = 999; return; }
      o.replies = self.kidWinningMoves(o.ch, nd, true).length || 50;
    });
    cands.sort(function (a, b) { return (a.replies - b.replies) || (b.score - a.score); });
    return cands[0].p;
  };

  // best hint for the kid
  S.hintMove = function (pos, depth) {
    var wins = this.kidWinningMoves(pos, depth);
    if (!wins.length) return -1;
    var nd = depth === undefined ? undefined : depth - 1;
    for (var i = 0; i < wins.length; i++) {
      var ch = play(pos, wins[i], BLACK);
      if (this.isSolved(ch, nd)) return wins[i];
    }
    return wins[0];
  };

  // full demo line from pos: [{p,color}]
  S.solutionLine = function (pos, depth, maxLen) {
    var line = [], cur = pos, d = depth;
    maxLen = maxLen || 40;
    while (line.length < maxLen) {
      var m = this.hintMove(cur, d);
      if (m < 0) break;
      cur = play(cur, m, BLACK);
      d = d === undefined ? undefined : d - 1;
      line.push({ p: m, color: BLACK });
      if (this.isSolved(cur, d)) return { line: line, ok: true };
      var r = this.chooseReply(cur, d);
      var nx = r < 0 ? passPos(cur) : play(cur, r, WHITE);
      line.push({ p: r, color: WHITE });
      cur = nx;
      d = d === undefined ? undefined : d - 1;
    }
    return { line: line, ok: false };
  };

  var api = {
    EMPTY: EMPTY, BLACK: BLACK, WHITE: WHITE,
    geom: geom, groupInfo: groupInfo, play: play, passPos: passPos,
    parseProblem: parseProblem, Solver: Solver
  };
  root.GoCore = api;
})(typeof window !== 'undefined' ? window : this);
