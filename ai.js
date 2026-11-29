/* Go AI engine for 小棋童闯关 · 人机对弈 (9x9, 13x13, 19x19)
 * Uses tactical heuristics, 3x3 local patterns, opening priors, and UCT+RAVE MCTS.
 * Also provides Chinese-rules scoring + Monte Carlo territory/dead-stone estimation.
 */
(function (root) {
  'use strict';
  var GC = root.GoCore;
  var EMPTY = GC.EMPTY, BLACK = GC.BLACK, WHITE = GC.WHITE;

  var LEVELS = [
    { id: 'k12', icon: '🐣', zh: '入门 · 15~10级', en: 'Beginner · 15–10 kyu', descZh: '温柔陪练，适合刚开始下整盘的小朋友', descEn: 'Gentle sparring for your first full games', playouts: 0, ms: 80, noise: 0.38, reward: 15 },
    { id: 'k8',  icon: '⭐', zh: '进阶 · 8~6级',   en: 'Intermediate · 8–6 kyu', descZh: '懂得吃子、逃跑和基本角部定形', descEn: 'Solid captures, escapes, and basic corner play', playouts: 140, ms: 200, noise: 0.14, reward: 25 },
    { id: 'k5',  icon: '🥋', zh: '提高 · 5级',     en: 'Strong Kyu · 5 kyu', descZh: '会计算局部手筋和攻防，适合冲刺 5 级', descEn: 'Tactical reading and solid fighting for 5 kyu', playouts: 420, ms: 420, noise: 0.04, reward: 40 },
    { id: 'd1',  icon: '🧙', zh: '高段 · 1段',     en: 'Dan · 1 dan', descZh: '深度搜索与大局判断，很有挑战性', descEn: 'Deeper search and strong local tactics', playouts: 1000, ms: 800, noise: 0.0, reward: 60 },
    { id: 'd2',  icon: '🐉', zh: '大师 · 2段',     en: 'Master · 2 dan', descZh: '最强模式：全力计算攻杀与官子', descEn: 'Strongest mode: full-strength calculation', playouts: 2200, ms: 1350, noise: 0.0, reward: 90 }
  ];

  function getLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[1];
  }

  /* ---------- geometry helpers (cached per board size) ---------- */
  var extraGeoms = {};
  function egeom(size) {
    if (extraGeoms[size]) return extraGeoms[size];
    var g = GC.geom(size), N = size * size;
    var diag = new Array(N), ring8 = new Array(N), distEdge = new Uint8Array(N), isCorner = new Uint8Array(N);
    for (var p = 0; p < N; p++) {
      var r = (p / size) | 0, c = p % size;
      var d = [], r8 = g.nb[p].slice();
      var drs = [-1, -1, 1, 1], dcs = [-1, 1, -1, 1];
      for (var k = 0; k < 4; k++) {
        var nr = r + drs[k], nc = c + dcs[k];
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          var q = nr * size + nc;
          d.push(q); r8.push(q);
        }
      }
      diag[p] = d; ring8[p] = r8;
      var er = Math.min(r, size - 1 - r), ec = Math.min(c, size - 1 - c);
      distEdge[p] = Math.min(er, ec);
      isCorner[p] = (er === 0 && ec === 0) ? 1 : 0;
    }
    var hoshi = {};
    var pts = size === 19 ? [3, 9, 15] : (size === 13 ? [3, 6, 9] : [2, 4, 6]);
    for (var i = 0; i < pts.length; i++) for (var j = 0; j < pts.length; j++) hoshi[pts[i] * size + pts[j]] = 1;
    var komoku = {};
    if (size >= 13) {
      var hi = size - 4, lo = 3, hi2 = size - 3, lo2 = 2;
      [[lo, lo2], [lo2, lo], [lo, hi2], [lo2, hi], [hi, lo2], [hi2, lo], [hi, hi2], [hi2, hi],
       [lo2, lo2], [lo2, hi2], [hi2, lo2], [hi2, hi2]].forEach(function (rc) { komoku[rc[0] * size + rc[1]] = 1; });
    } else {
      [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4], [2, 4], [4, 2], [4, 6], [6, 4]].forEach(function (rc) { komoku[rc[0] * size + rc[1]] = 1; });
    }
    extraGeoms[size] = { g: g, size: size, N: N, nb: g.nb, diag: diag, ring8: ring8, distEdge: distEdge, isCorner: isCorner, hoshi: hoshi, komoku: komoku };
    return extraGeoms[size];
  }

  /* ---------- eye & tactical checks ---------- */
  function isTrueEye(cells, eg, p, color) {
    if (cells[p] !== EMPTY) return false;
    var nb = eg.nb[p];
    for (var i = 0; i < nb.length; i++) if (cells[nb[i]] !== color) return false;
    var oc = 3 - color, diag = eg.diag[p], bad = 0;
    for (var j = 0; j < diag.length; j++) if (cells[diag[j]] === oc) bad++;
    if (nb.length < 4) return bad === 0;
    return bad <= 1;
  }

  // Fast check: how many liberties does group at p have (capped at 3)?
  function countLibsFast(cells, g, p) {
    var col = cells[p], st = ++g.stamp, stack = [p], libs = 0;
    g.mark[p] = st;
    for (var i = 0; i < stack.length; i++) {
      var ns = g.nb[stack[i]];
      for (var j = 0; j < ns.length; j++) {
        var n = ns[j], v = cells[n];
        if (v === EMPTY) {
          if (g.lmark[n] !== st) { g.lmark[n] = st; if (++libs >= 3) return 3; }
        } else if (v === col && g.mark[n] !== st) {
          g.mark[n] = st; stack.push(n);
        }
      }
    }
    return libs;
  }

  // Fast check if playing p is self-atari (leaves own group with 1 liberty and doesn't capture >=2 stones)
  function isSelfAtari(pos, eg, p, color) {
    var ch = GC.play(pos, p, color);
    if (!ch) return true;
    if (ch.captured.length >= 2) return false;
    var libs = countLibsFast(ch.cells, eg.g, p);
    if (libs >= 2) return false;
    // Allow 1-stone snapback/throw-in if it puts an adjacent >=2-stone enemy group into atari
    if (ch.captured.length === 1) return false;
    return true;
  }

  // Handicap starting position
  function startPosition(size, handicap) {
    var N = size * size, cells = new Uint8Array(N);
    var h = handicap || 0;
    if (h >= 2) {
      var lo = size === 9 ? 2 : 3, hi = size - 1 - lo, mid = (size - 1) >> 1;
      var pts = [[lo, hi], [hi, lo], [hi, hi], [lo, lo], [mid, mid], [mid, lo], [mid, hi], [lo, mid], [hi, mid]];
      var order = h === 2 ? [0, 1] : h === 3 ? [0, 1, 2] : h === 4 ? [0, 1, 2, 3]
        : h === 5 ? [0, 1, 2, 3, 4] : h === 6 ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
      order.forEach(function (idx) { cells[pts[idx][0] * size + pts[idx][1]] = BLACK; });
    }
    return { size: size, cells: cells, ko: -1, captured: [], move: -1, color: 0 };
  }

  /* ---------- heuristic move scoring (priors for MCTS & beginner levels) ---------- */
  function scoreMoves(pos, color, moveCount) {
    var size = pos.size, eg = egeom(size), cells = pos.cells, nb = eg.nb, g = eg.g;
    var oc = 3 - color, N = eg.N;
    var last = pos.move;
    var lastR = last >= 0 ? ((last / size) | 0) : -1, lastC = last >= 0 ? (last % size) : -1;

    // Pre-scan groups in atari (1 lib) and 2-lib groups
    var seen = new Uint8Array(N);
    var saveLib = new Float32Array(N);
    var capLib = new Float32Array(N);
    var atari2 = new Float32Array(N);
    for (var p = 0; p < N; p++) {
      var v = cells[p];
      if (!v || seen[p]) continue;
      var gi = GC.groupInfo(cells, g, p);
      for (var k = 0; k < gi.stones.length; k++) seen[gi.stones[k]] = 1;
      var ln = gi.libs.length, sz = gi.stones.length;
      if (ln === 1) {
        var l0 = gi.libs[0];
        if (v === oc) capLib[l0] += 26 + Math.min(sz, 8) * 7;
        else saveLib[l0] += 22 + Math.min(sz, 8) * 6;
      } else if (ln === 2) {
        var w2 = (v === oc ? 6 : 5) + Math.min(sz, 6) * 1.5;
        atari2[gi.libs[0]] += w2;
        atari2[gi.libs[1]] += w2;
      }
    }

    var opening = moveCount < (size === 9 ? 14 : (size === 13 ? 28 : 50));
    var out = [];
    for (var m = 0; m < N; m++) {
      if (cells[m] !== EMPTY || m === pos.ko) continue;
      if (isTrueEye(cells, eg, m, color)) continue;
      var ch = GC.play(pos, m, color);
      if (!ch) continue;
      var s = 1.0;

      // Captures & saves
      if (ch.captured.length) s += 30 + Math.min(ch.captured.length, 10) * 12;
      if (capLib[m]) s += capLib[m];
      if (saveLib[m]) {
        var newLibs = countLibsFast(ch.cells, g, m);
        if (newLibs >= 2) s += saveLib[m];
        else s -= 10; // futile extension into self-atari
      }
      if (atari2[m]) s += atari2[m];

      // Self-atari penalty
      var ownLibs = countLibsFast(ch.cells, g, m);
      if (ownLibs === 1 && !ch.captured.length) s -= 26;

      // Local contact & 3x3 shape features
      var myN = 0, opN = 0, myD = 0, opD = 0;
      var nbs = nb[m], dgs = eg.diag[m];
      for (var i = 0; i < nbs.length; i++) {
        if (cells[nbs[i]] === color) myN++;
        else if (cells[nbs[i]] === oc) opN++;
      }
      for (var j = 0; j < dgs.length; j++) {
        if (cells[dgs[j]] === color) myD++;
        else if (cells[dgs[j]] === oc) opD++;
      }
      // Cut or connect
      if (myN >= 2 && opD >= 1) s += 7; // solid connection
      if (opN >= 2 && myD >= 1) s += 8; // cut / wedge
      if (myN === 1 && opN >= 1) s += 5; // hane / block / extend in fight
      if (myN === 0 && myD >= 2 && opN >= 1) s += 6; // tiger's mouth / bamboo
      if (myN >= 3 && opN === 0 && opD === 0) s -= 10; // filling own territory / empty triangle clump

      // Proximity to opponent's last move (tenuki penalty during fights)
      if (last >= 0) {
        var r = (m / size) | 0, c = m % size;
        var dist = Math.abs(r - lastR) + Math.abs(c - lastC);
        if (dist === 1) s += 11;
        else if (dist === 2) s += 8;
        else if (dist === 3) s += 4;
      }

      // Opening / edge preferences
      var de = eg.distEdge[m];
      if (opening) {
        if (eg.hoshi[m]) s += 13;
        else if (eg.komoku[m]) s += 10;
        else if (de === 2 || de === 3) s += 4;
        if (de === 0 && !opN && !myN) s -= 14;
        else if (de === 1 && !opN && !myN) s -= 6;
        // Prefer open quadrants in opening
        if (!opN && !myN && !opD && !myD && de >= 2) {
          var r0 = (m / size) | 0, c0 = m % size, emptyNear = 0;
          for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
            var rr = r0 + dr, cc = c0 + dc;
            if (rr >= 0 && rr < size && cc >= 0 && cc < size && cells[rr * size + cc] === EMPTY) emptyNear++;
          }
          if (emptyNear >= 20) s += 5;
        }
      } else {
        if (de === 0 && !opN && !opD) s -= 6;
      }

      // Avoid pointless moves completely inside enemy territory with 0 friendly support
      if (opN === nbs.length && !ch.captured.length) s -= 30;

      out.push({ m: m, s: s, ch: ch });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out;
  }

  /* ---------- fast Chinese area scoring (for rollouts & end-of-game) ---------- */
  function scoreRaw(cells, eg, komi) {
    var N = eg.N, nb = eg.nb;
    var b = 0, w = komi || 0;
    var vis = new Uint8Array(N);
    var q = [];
    for (var p = 0; p < N; p++) {
      var v = cells[p];
      if (v === BLACK) { b++; continue; }
      if (v === WHITE) { w++; continue; }
      if (vis[p]) continue;
      vis[p] = 1; q.length = 0; q.push(p);
      var touchB = false, touchW = false;
      for (var i = 0; i < q.length; i++) {
        var ns = nb[q[i]];
        for (var j = 0; j < ns.length; j++) {
          var n = ns[j], nv = cells[n];
          if (nv === BLACK) touchB = true;
          else if (nv === WHITE) touchW = true;
          else if (!vis[n]) { vis[n] = 1; q.push(n); }
        }
      }
      if (touchB && !touchW) b += q.length;
      else if (touchW && !touchB) w += q.length;
    }
    return b - w; // > 0 means Black wins
  }

  /* ---------- fast tactical playout for MCTS ---------- */
  function playout(startPos, toMove, komi, amafB, amafW) {
    var size = startPos.size, eg = egeom(size), N = eg.N, nb = eg.nb;
    var pos = startPos, col = toMove, passes = 0;
    var maxSteps = size === 9 ? 95 : (size === 13 ? 170 : 240);
    var empty = [];
    for (var i = 0; i < N; i++) if (pos.cells[i] === EMPTY) empty.push(i);

    for (var step = 0; step < maxSteps && passes < 2; step++) {
      var chosen = -1, nextPos = null;
      var cells = pos.cells, oc = 3 - col;

      // 1. Tactical local check near last move (atari capture/save/3x3 response)
      if (pos.move >= 0) {
        var r8 = eg.ring8[pos.move];
        var bestS = -1, bestM = -1, bestCh = null;
        for (var k = 0; k < r8.length; k++) {
          var q = r8[k];
          if (cells[q] !== EMPTY || q === pos.ko) continue;
          if (isTrueEye(cells, eg, q, col)) continue;
          var ch = GC.play(pos, q, col);
          if (!ch) continue;
          var sc = 0;
          if (ch.captured.length) sc += 20 + ch.captured.length * 4;
          var libs = countLibsFast(ch.cells, eg.g, q);
          if (libs === 1 && !ch.captured.length) sc -= 12;
          else if (libs >= 2) {
            // check if q saved an adjacent friendly stone in atari or put enemy in atari
            var qn = nb[q];
            for (var t = 0; t < qn.length; t++) {
              var nn = qn[t];
              if (cells[nn] === col && countLibsFast(cells, eg.g, nn) === 1) sc += 14;
              else if (ch.cells[nn] === oc && countLibsFast(ch.cells, eg.g, nn) === 1) sc += 7;
            }
          }
          if (sc > 5) {
            sc += Math.random() * 4;
            if (sc > bestS) { bestS = sc; bestM = q; bestCh = ch; }
          }
        }
        if (bestM >= 0) { chosen = bestM; nextPos = bestCh; }
      }

      // 2. Otherwise random legal non-eye, preferably non-self-atari move
      if (chosen < 0) {
        var tries = Math.min(empty.length, 18);
        var fallback = -1, fbCh = null;
        for (var tr = 0; tr < tries; tr++) {
          var idx = (Math.random() * empty.length) | 0;
          var cand = empty[idx];
          if (cells[cand] !== EMPTY) {
            empty[idx] = empty[empty.length - 1]; empty.pop();
            if (!empty.length) break;
            continue;
          }
          if (cand === pos.ko || isTrueEye(cells, eg, cand, col)) continue;
          var cch = GC.play(pos, cand, col);
          if (!cch) continue;
          if (cch.captured.length || countLibsFast(cch.cells, eg.g, cand) >= 2) {
            chosen = cand; nextPos = cch; break;
          }
          if (fallback < 0) { fallback = cand; fbCh = cch; }
        }
        if (chosen < 0 && fallback >= 0 && Math.random() < 0.25) {
          chosen = fallback; nextPos = fbCh;
        }
      }

      if (chosen < 0) {
        passes++;
        pos = GC.passPos(pos);
      } else {
        passes = 0;
        pos = nextPos;
        if (col === BLACK) { if (amafB && !amafB[chosen]) amafB[chosen] = 1; }
        else { if (amafW && !amafW[chosen]) amafW[chosen] = 1; }
        if (pos.captured.length) {
          for (var c = 0; c < pos.captured.length; c++) empty.push(pos.captured[c]);
        }
      }
      col = oc;
    }
    return scoreRaw(pos.cells, eg, komi);
  }

  /* ---------- UCT + RAVE MCTS node ---------- */
  function Node(pos, toMove, move, prior) {
    this.pos = pos;
    this.toMove = toMove;
    this.move = move; // move that led to this node
    this.prior = prior || 0;
    this.n = 0;
    this.w = 0; // wins for the player who played `this.move` (i.e. 3 - this.toMove)
    this.an = 0; // AMAF visits
    this.aw = 0; // AMAF wins
    this.kids = null;
  }

  function expandNode(node, moveCount) {
    var scored = scoreMoves(node.pos, node.toMove, moveCount);
    var cap = node.pos.size === 9 ? 28 : (node.pos.size === 13 ? 26 : 24);
    var limit = Math.min(scored.length, cap);
    var kids = [];
    // Softmax prior probabilities from heuristic scores (PUCT-style)
    var maxS = limit ? scored[0].s : 0, sumE = 0, exps = new Float32Array(limit);
    for (var i = 0; i < limit; i++) {
      if (i >= 4 && scored[i].s < -14) { limit = i; break; }
      var e = Math.exp(Math.max(-6, Math.min(0, (scored[i].s - maxS) / 14)));
      exps[i] = e; sumE += e;
    }
    for (var j = 0; j < limit; j++) {
      var nd = new Node(scored[j].ch, 3 - node.toMove, scored[j].m, exps[j] / (sumE || 1));
      kids.push(nd);
    }
    node.kids = kids;
    return kids;
  }

  function selectChild(node) {
    var kids = node.kids, best = null, bestVal = -1e9;
    var sqrtN = Math.sqrt(node.n + 1);
    var raveBias = 260;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      var q = k.n > 0 ? (k.w / k.n) : 0.5;
      if (k.an > 0) {
        var aq = k.aw / k.an;
        var beta = k.an / (k.n + k.an + (k.n * k.an) / raveBias);
        q = (1 - beta) * q + beta * aq;
      }
      var u = q + 1.35 * k.prior * sqrtN / (1 + k.n);
      if (u > bestVal) { bestVal = u; best = k; }
    }
    return best;
  }

  /* ---------- async AI move choice (non-blocking for smooth UI) ---------- */
  function chooseMoveAsync(pos, color, levelId, moveCount, komi, opponentPassed, cb) {
    var lv = getLevel(levelId);
    var eg = egeom(pos.size);
    var scored = scoreMoves(pos, color, moveCount);

    // No legal non-eye moves -> pass
    if (!scored.length) { setTimeout(function () { cb(-1); }, 150); return function () {}; }

    // If opponent just passed and we're clearly ahead (or only negative-value moves remain), pass!
    if (opponentPassed) {
      var est = estimateBoard(pos, komi, 36);
      var myLead = color === BLACK ? est.diff : -est.diff;
      if (myLead > 1.5 || scored[0].s < 2) {
        setTimeout(function () { cb(-1); }, 250);
        return function () {};
      }
    }
    // Late game: all remaining moves are bad (self-atari or filling own territory)
    if (scored[0].s < -8) {
      setTimeout(function () { cb(-1); }, 220);
      return function () {};
    }

    // Beginner level: fast heuristic + soft randomness (no MCTS)
    if (lv.playouts <= 0) {
      var topN = Math.min(scored.length, 6);
      var pickIdx = 0;
      if (Math.random() < lv.noise) pickIdx = (Math.random() * topN) | 0;
      else if (Math.random() < lv.noise) pickIdx = Math.min(1, topN - 1);
      var m0 = scored[pickIdx].m;
      var tid = setTimeout(function () { cb(m0); }, 280);
      return function () { clearTimeout(tid); };
    }

    // MCTS with RAVE in non-blocking ~24ms chunks
    var rootNode = new Node(pos, color, -1, 0);
    expandNode(rootNode, moveCount);
    if (!rootNode.kids.length) { setTimeout(function () { cb(-1); }, 150); return function () {}; }
    if (rootNode.kids.length === 1) { setTimeout(function () { cb(rootNode.kids[0].move); }, 180); return function () {}; }

    var cancelled = false, timer = null;
    var done = 0, target = lv.playouts, tStart = Date.now(), maxMs = lv.ms;
    var N = eg.N, amafB = new Uint8Array(N), amafW = new Uint8Array(N);

    function step() {
      if (cancelled) return;
      var sliceEnd = Date.now() + 24;
      while (done < target && Date.now() < sliceEnd && (Date.now() - tStart) < maxMs) {
        amafB.fill(0); amafW.fill(0);
        var path = [rootNode], cur = rootNode, depth = 0;
        while (cur.kids && cur.kids.length) {
          cur = selectChild(cur);
          path.push(cur);
          depth++;
          if (cur.move >= 0) {
            if (cur.toMove === WHITE) amafB[cur.move] = 1; // Black played cur.move
            else amafW[cur.move] = 1;
          }
          if (cur.n <= 5) break;
        }
        if (!cur.kids && cur.n >= 6 && depth < 6) {
          expandNode(cur, moveCount + depth);
          if (cur.kids && cur.kids.length) {
            cur = selectChild(cur);
            path.push(cur);
            depth++;
          }
        }
        var diff = playout(cur.pos, cur.toMove, komi, amafB, amafW);
        var bWin = (diff > 0 ? 0.85 : 0.0) + 0.15 * (0.5 + 0.5 * Math.tanh(diff / 18));
        for (var i = 0; i < path.length; i++) {
          var nd = path[i];
          nd.n++;
          var moverIsBlack = nd.toMove === WHITE; // player who moved to reach nd
          nd.w += moverIsBlack ? bWin : (1 - bWin);
          if (nd.kids) {
            var arr = nd.toMove === BLACK ? amafB : amafW;
            var wVal = nd.toMove === BLACK ? bWin : (1 - bWin);
            for (var j = 0; j < nd.kids.length; j++) {
              var kd = nd.kids[j];
              if (arr[kd.move]) { kd.an++; kd.aw += wVal; }
            }
          }
        }
        done++;
      }
      if (done < target && (Date.now() - tStart) < maxMs) {
        timer = setTimeout(step, 4);
      } else {
        // Pick best child (with slight noise on 8-6 kyu / 5 kyu)
        var kids = rootNode.kids.slice().sort(function (a, b) {
          return (b.n - a.n) || ((b.w / b.n) - (a.w / a.n));
        });
        var chosen = kids[0];
        if (lv.noise > 0 && kids.length > 1 && Math.random() < lv.noise) {
          chosen = kids[Math.min(1 + ((Math.random() * 2) | 0), kids.length - 1)];
        }
        // Check if passing is better in very late game
        var bestWr = chosen.w / Math.max(1, chosen.n);
        if (moveCount > eg.N * 0.72 && scored[0].s < 3 && bestWr < 0.12) {
          cb(-1);
        } else {
          cb(chosen.move);
        }
      }
    }
    timer = setTimeout(step, 30);
    return function () { cancelled = true; if (timer) clearTimeout(timer); };
  }

  /* ---------- Territory & dead-stone estimation (Chinese rules) ---------- */
  function estimateBoard(pos, komi, samples) {
    var eg = egeom(pos.size), N = eg.N, cells = pos.cells;
    var n = samples || (pos.size === 9 ? 70 : (pos.size === 13 ? 55 : 42));
    var sum = new Float32Array(N);
    for (var s = 0; s < n; s++) {
      // Alternate who plays first so evaluation is unbiased
      var toMove = (s & 1) ? BLACK : WHITE;
      var p = pos, col = toMove, passes = 0;
      var maxSteps = pos.size === 9 ? 75 : (pos.size === 13 ? 130 : 180);
      var empty = [];
      for (var i = 0; i < N; i++) if (p.cells[i] === EMPTY) empty.push(i);
      for (var st = 0; st < maxSteps && passes < 2; st++) {
        var mv = -1, npos = null;
        var tries = Math.min(empty.length, 14);
        for (var tr = 0; tr < tries; tr++) {
          var idx = (Math.random() * empty.length) | 0;
          var cand = empty[idx];
          if (p.cells[cand] !== EMPTY) { empty[idx] = empty[empty.length - 1]; empty.pop(); if (!empty.length) break; continue; }
          if (cand === p.ko || isTrueEye(p.cells, eg, cand, col)) continue;
          var ch = GC.play(p, cand, col);
          if (!ch) continue;
          if (ch.captured.length || countLibsFast(ch.cells, eg.g, cand) >= 2) { mv = cand; npos = ch; break; }
        }
        if (mv < 0) { passes++; p = GC.passPos(p); }
        else {
          passes = 0; p = npos;
          for (var c = 0; c < p.captured.length; c++) empty.push(p.captured[c]);
        }
        col = 3 - col;
      }
      // Record cell ownership at end of rollout
      var endC = p.cells, vis = new Uint8Array(N), q = [];
      for (var k = 0; k < N; k++) {
        if (endC[k] === BLACK) sum[k] += 1;
        else if (endC[k] === WHITE) sum[k] -= 1;
        else if (!vis[k]) {
          vis[k] = 1; q.length = 0; q.push(k);
          var tb = false, tw = false;
          for (var qi = 0; qi < q.length; qi++) {
            var ns = eg.nb[q[qi]];
            for (var nj = 0; nj < ns.length; nj++) {
              var nn = ns[nj], nv = endC[nn];
              if (nv === BLACK) tb = true;
              else if (nv === WHITE) tw = true;
              else if (!vis[nn]) { vis[nn] = 1; q.push(nn); }
            }
          }
          var val = (tb && !tw) ? 1 : (tw && !tb) ? -1 : 0;
          if (val) for (var qi2 = 0; qi2 < q.length; qi2++) sum[q[qi2]] += val;
        }
      }
    }
    var owner = new Float32Array(N);
    var bScore = 0, wScore = komi || 0;
    for (var j = 0; j < N; j++) {
      var o = sum[j] / n;
      owner[j] = o;
      if (o > 0.25) bScore++;
      else if (o < -0.25) wScore++;
      else if (cells[j] === BLACK) bScore++;
      else if (cells[j] === WHITE) wScore++;
    }
    return { owner: owner, black: bScore, white: wScore, diff: bScore - wScore, komi: komi || 0 };
  }

  // Exact Chinese score given a dead-stone mask (used when player taps dead stones to adjust at end of game)
  function scoreWithDead(pos, deadMask, komi) {
    var eg = egeom(pos.size), N = eg.N, nb = eg.nb;
    var clean = pos.cells.slice();
    for (var i = 0; i < N; i++) if (deadMask && deadMask[i]) clean[i] = EMPTY;
    var owner = new Int8Array(N);
    var b = 0, w = komi || 0;
    var vis = new Uint8Array(N), q = [];
    for (var p = 0; p < N; p++) {
      if (clean[p] === BLACK) { owner[p] = 1; b++; continue; }
      if (clean[p] === WHITE) { owner[p] = -1; w++; continue; }
      if (vis[p]) continue;
      vis[p] = 1; q.length = 0; q.push(p);
      var tb = false, tw = false;
      for (var qi = 0; qi < q.length; qi++) {
        var ns = nb[q[qi]];
        for (var j = 0; j < ns.length; j++) {
          var nn = ns[j], nv = clean[nn];
          if (nv === BLACK) tb = true;
          else if (nv === WHITE) tw = true;
          else if (!vis[nn]) { vis[nn] = 1; q.push(nn); }
        }
      }
      var own = (tb && !tw) ? 1 : (tw && !tb) ? -1 : 0;
      for (var qi2 = 0; qi2 < q.length; qi2++) owner[q[qi2]] = own;
      if (own === 1) b += q.length;
      else if (own === -1) w += q.length;
    }
    return { owner: owner, black: b, white: w, diff: b - w, komi: komi || 0 };
  }

  // Initial dead-stone guess from MC ownership
  function guessDead(pos, komi) {
    var est = estimateBoard(pos, komi, pos.size === 9 ? 80 : 60);
    var dead = new Uint8Array(pos.size * pos.size);
    for (var p = 0; p < dead.length; p++) {
      if (pos.cells[p] === BLACK && est.owner[p] < -0.45) dead[p] = 1;
      else if (pos.cells[p] === WHITE && est.owner[p] > 0.45) dead[p] = 1;
    }
    return dead;
  }

  root.GoAI = {
    LEVELS: LEVELS,
    getLevel: getLevel,
    startPosition: startPosition,
    chooseMoveAsync: chooseMoveAsync,
    estimateBoard: estimateBoard,
    guessDead: guessDead,
    scoreWithDead: scoreWithDead
  };
})(typeof window !== 'undefined' ? window : this);
