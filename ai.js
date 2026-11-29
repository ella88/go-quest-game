/* Go AI engine for 小棋童闯关 · 人机对弈 (9x9, 13x13, 19x19)
 * Features:
 * - 8-symmetry Corner Joseki Book (星位点三三、星位挂角/夹击/托退、小目低挂/高挂/托退/守角、三三、目外、高目)
 * - 9x9 Opening Book
 * - Exact Ladder Reader (征子计算)
 * - Tactical heuristics: double-atari, snapback, cut/connect, hane-at-head-of-two, empty-triangle avoidance
 * - PUCT + RAVE MCTS with tactical 3x3 rollouts and score-margin evaluation
 * - Chinese-rules scoring + Monte Carlo territory/dead-stone estimation
 */
(function (root) {
  'use strict';
  var GC = root.GoCore;
  var EMPTY = GC.EMPTY, BLACK = GC.BLACK, WHITE = GC.WHITE;

  var LEVELS = [
    { id: 'k12', icon: '🐣', zh: '入门 · 15~10级', en: 'Beginner · 15–10 kyu', descZh: '会基本占角与吃子，适合入门练整盘', descEn: 'Basic openings & captures for beginners', playouts: 120, ms: 200, noise: 0.16, joseki: 0.35, reward: 15 },
    { id: 'k8',  icon: '⭐', zh: '进阶 · 8~6级',   en: 'Intermediate · 8–6 kyu', descZh: '熟悉常见定式、征子与基本攻防', descEn: 'Plays common joseki, ladders, and solid fights', playouts: 380, ms: 420, noise: 0.05, joseki: 0.80, reward: 25 },
    { id: 'k5',  icon: '🥋', zh: '提高 · 5级',     en: 'Strong Kyu · 5 kyu', descZh: '严格按定式应对，擅长中盘手筋与计算', descEn: 'Strict joseki play, sharp tactics & reading', playouts: 950, ms: 800, noise: 0.0, joseki: 1.0, reward: 40 },
    { id: 'd1',  icon: '🧙', zh: '高段 · 1段',     en: 'Dan · 1 dan', descZh: '完整定式应对 + 深度搜索与严密攻杀', descEn: 'Full joseki + deep search & sharp fighting', playouts: 1850, ms: 1350, noise: 0.0, joseki: 1.0, reward: 60 },
    { id: 'd2',  icon: '🐉', zh: '大师 · 2段',     en: 'Master · 2 dan', descZh: '最强模式：全力搜索、定式与官子精细计算', descEn: 'Strongest mode: full-strength search & endgame', playouts: 3600, ms: 2100, noise: 0.0, joseki: 1.0, reward: 90 }
  ];

  function getLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[2];
  }

  /* ---------- geometry helpers ---------- */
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
    var hoshi = {}, komoku = {};
    var pts = size === 19 ? [3, 9, 15] : (size === 13 ? [3, 6, 9] : [2, 4, 6]);
    for (var i = 0; i < pts.length; i++) for (var j = 0; j < pts.length; j++) hoshi[pts[i] * size + pts[j]] = 1;
    if (size >= 13) {
      var hi = size - 4, lo = 3, hi2 = size - 3, lo2 = 2;
      [[lo, lo2], [lo2, lo], [lo, hi2], [lo2, hi], [hi, lo2], [hi2, lo], [hi, hi2], [hi2, hi],
       [lo2, lo2], [lo2, hi2], [hi2, lo2], [hi2, hi2]].forEach(function (rc) { komoku[rc[0] * size + rc[1]] = 1; });
    } else {
      [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]].forEach(function (rc) { komoku[rc[0] * size + rc[1]] = 1; });
    }
    extraGeoms[size] = { g: g, size: size, N: N, nb: g.nb, diag: diag, ring8: ring8, distEdge: distEdge, isCorner: isCorner, hoshi: hoshi, komoku: komoku };
    return extraGeoms[size];
  }

  /* ---------- Corner Joseki Engine (8-fold symmetry for 13x13 & 19x19) ---------- */
  // Coordinates are 0-indexed from the top-left corner: [row, col]
  // e.g. [3,3] = 4-4 (星位), [2,2] = 3-3 (三三), [2,3] = 3-4 (小目), [2,5] = 3-6 (小飞挂星位)
  // Each sequence alternates: stone 0 = Owner (1), stone 1 = Invader (2), stone 2 = Owner (1), ...
  // Special prefix: sequences starting with same-color enclosure use explicit [r,c,who] where who=1|2.
  var JOSEKI_SEQS = [
    // --- 1. 星位点三三定式 (4-4 3-3 Invasion, classic & modern) ---
    { zh: '星位点三三定式', en: '4-4 3-3 invasion joseki', seq: [[3,3],[2,2],[2,3],[3,2],[4,2],[4,1],[5,1],[3,1],[5,2],[2,4]] },
    { zh: '星位点三三定式', en: '4-4 3-3 invasion joseki', seq: [[3,3],[2,2],[2,3],[3,2],[4,2],[4,1],[4,3],[5,1],[6,1],[2,4],[1,3]] },
    { zh: '星位点三三双扳', en: '4-4 3-3 double-hane joseki', seq: [[3,3],[2,2],[2,3],[3,2],[4,2],[4,1],[5,1],[3,1],[4,3],[1,4]] },
    { zh: '星位点三三立下', en: '4-4 3-3 descent joseki', seq: [[3,3],[2,2],[2,3],[3,2],[4,2],[1,2],[1,3],[4,1],[5,1],[2,1]] },

    // --- 2. 星位小飞挂定式 (4-4 Knight's Approach [2,5]) ---
    // 2a. 小飞应 -> 点三三进角
    { zh: '星位小飞挂定式', en: '4-4 knight approach joseki', seq: [[3,3],[2,5],[5,2],[2,2],[2,3],[3,2],[4,2],[4,1],[4,3],[5,1],[6,2]] },
    // 2b. 小飞应 -> 二间拆边
    { zh: '星位小飞应定式', en: '4-4 knight response joseki', seq: [[3,3],[2,5],[5,2],[2,8]] },
    // 2c. 一间低夹 -> 反点三三
    { zh: '星位一间低夹定式', en: '4-4 low pincer joseki', seq: [[3,3],[2,5],[2,7],[2,2],[2,3],[3,2],[4,2],[4,1],[5,1],[3,1],[6,2],[2,4]] },
    // 2d. 尖顶定式 (Kick)
    { zh: '星位尖顶定式', en: '4-4 kick joseki', seq: [[3,3],[2,5],[3,5],[3,6],[4,6],[2,6],[4,5],[2,2],[2,3],[3,2],[1,2]] },
    // 2e. 托退定式 (Attach & pull back)
    { zh: '星位托退定式', en: '4-4 attach & extend joseki', seq: [[3,3],[2,5],[2,4],[3,4],[2,3],[3,5],[1,5],[2,2],[1,2],[4,2]] },
    // 2f. 压长定式 (Press on top)
    { zh: '星位靠压定式', en: '4-4 shoulder press joseki', seq: [[3,3],[2,5],[3,4],[2,4],[4,4],[2,6],[5,2]] },
    // 2g. 大飞挂 [2,6] -> 小飞应或尖顶
    { zh: '星位大飞挂定式', en: '4-4 large knight approach', seq: [[3,3],[2,6],[5,2],[2,3],[3,2],[2,4],[4,3],[2,2]] },

    // --- 3. 星位守角后再侵分 (4-4 enclosure [3,3] + [5,2] -> 3-3 invasion) ---
    { zh: '星位守角应对', en: '4-4 enclosure defense', seq: [[3,3,1],[5,2,1],[2,2,2],[2,3,1],[3,2,2],[4,2,1],[1,2,2],[1,3,1],[3,1,2],[2,1,1]] },

    // --- 4. 小目小飞挂定式 (3-4 Knight's Approach: [2,3] -> [4,2]) ---
    // 4a. 小飞应 (平和定式)
    { zh: '小目小飞挂·小飞应', en: '3-4 knight approach & response', seq: [[2,3],[4,2],[2,5],[6,2]] },
    // 4b. 一间跳应 -> 托角
    { zh: '小目小飞挂·一间跳', en: '3-4 one-space jump joseki', seq: [[2,3],[4,2],[3,4],[2,2],[2,1],[3,1],[5,2]] },
    // 4c. 尖顶定式
    { zh: '小目尖顶定式', en: '3-4 kick joseki', seq: [[2,3],[4,2],[4,3],[4,4],[3,4],[5,2],[2,5]] },
    // 4d. 托退定式 (白托角或黑托)
    { zh: '小目托退定式', en: '3-4 attach & extend joseki', seq: [[2,3],[4,2],[3,2],[3,3],[4,3],[2,2],[5,2],[1,2],[2,5]] },
    // 4e. 一间低夹 -> 反进三三
    { zh: '小目一间低夹定式', en: '3-4 low pincer joseki', seq: [[2,3],[4,2],[6,2],[2,2],[3,2],[2,1],[3,3],[1,3],[2,5]] },
    // 4f. 二间高夹
    { zh: '小目二间高夹定式', en: '3-4 two-space pincer joseki', seq: [[2,3],[4,2],[7,3],[2,2],[3,2],[2,1],[3,3],[1,3],[2,5]] },

    // --- 5. 小目一间高挂定式 (3-4 High Approach: [2,3] -> [4,3]) ---
    // 5a. 托退定式 (最经典!)
    { zh: '小目高挂·托退定式', en: '3-4 high approach attach-extend', seq: [[2,3],[4,3],[3,2],[3,3],[2,2],[4,2],[2,4],[5,3],[2,5]] },
    // 5b. 尖顶定式
    { zh: '小目高挂·尖顶定式', en: '3-4 high approach kick', seq: [[2,3],[4,3],[3,3],[3,4],[2,4],[4,4],[2,5],[6,2]] },
    // 5c. 一间低夹
    { zh: '小目高挂·一间夹', en: '3-4 high approach pincer', seq: [[2,3],[4,3],[6,2],[2,2],[3,2],[2,1],[3,3],[1,3],[2,5]] },

    // --- 6. 小目大飞挂 ([2,3] -> [5,2]) & 两间高挂 ([2,3] -> [5,3]) ---
    { zh: '小目大飞挂定式', en: '3-4 large knight approach', seq: [[2,3],[5,2],[3,2],[4,2],[3,3],[5,3],[2,5]] },
    { zh: '小目二间高挂定式', en: '3-4 two-space high approach', seq: [[2,3],[5,3],[2,5],[3,2],[3,3],[4,2],[4,3],[5,2],[2,2]] },

    // --- 7. 小目无忧角守角应对 ([2,3] + [2,5]) ---
    { zh: '无忧角守角应对', en: '3-4 knight enclosure defense', seq: [[2,3,1],[2,5,1],[4,2,2],[3,2,1],[4,3,2],[2,2,1],[6,2,2]] },
    { zh: '无忧角碰角应对', en: '3-4 enclosure 3-3 attach', seq: [[2,3,1],[2,5,1],[2,2,2],[3,2,1],[2,1,2],[3,1,1],[1,2,2],[4,2,1]] },

    // --- 8. 三三定式 (3-3 [2,2]) ---
    { zh: '三三肩冲定式', en: '3-3 shoulder hit joseki', seq: [[2,2],[3,3],[3,2],[4,2],[2,3],[4,3],[2,5]] },
    { zh: '三三小飞挂定式', en: '3-3 approach joseki', seq: [[2,2],[4,3],[2,4],[4,2],[3,2],[4,1],[3,1],[5,2]] },

    // --- 9. 目外 (2-4 / [2,4]) & 高目 ([3,4]) ---
    { zh: '目外小目挂定式', en: '3-5 mokuhazushi joseki', seq: [[2,4],[3,2],[3,3],[2,2],[4,2],[2,3],[4,3],[1,3]] },
    { zh: '高目外挂定式', en: '4-5 takamoku joseki', seq: [[3,4],[2,2],[3,2],[2,3],[3,3],[2,4],[4,2],[2,5]] }
  ];

  // Build lookup table of canonical 8x8 corner patterns -> list of valid next moves
  // Key encodes the stones in the 8x8 corner normalized so "toMove" is 1 and opponent is 2
  var JOSEKI_MAP = {};
  (function buildJosekiMap() {
    function addPattern(stones, nextR, nextC, nameZh, nameEn) {
      // stones: array of [r, c, color(1=toMove, 2=opp)]
      var arr = stones.slice().sort(function (a, b) { return (a[0] * 10 + a[1]) - (b[0] * 10 + b[1]); });
      var key = arr.map(function (x) { return x[0] + ',' + x[1] + ':' + x[2]; }).join(';');
      if (!JOSEKI_MAP[key]) JOSEKI_MAP[key] = [];
      // avoid duplicate move
      for (var i = 0; i < JOSEKI_MAP[key].length; i++) {
        if (JOSEKI_MAP[key][i].r === nextR && JOSEKI_MAP[key][i].c === nextC) return;
      }
      JOSEKI_MAP[key].push({ r: nextR, c: nextC, zh: nameZh, en: nameEn });
    }

    JOSEKI_SEQS.forEach(function (j) {
      var seq = j.seq;
      var board = []; // [r, c, who(1 or 2)]
      for (var step = 0; step < seq.length; step++) {
        var item = seq[step];
        var r = item[0], c = item[1], who = item.length === 3 ? item[2] : ((step % 2) + 1);
        if (step >= 1) {
          // Record pattern right before `step`, normalized so `who` becomes 1 (toMove)
          var norm = board.map(function (st) {
            return [st[0], st[1], st[2] === who ? 1 : 2];
          });
          addPattern(norm, r, c, j.zh, j.en);
          // Also add diagonal mirror (r <-> c)
          var normM = norm.map(function (st) { return [st[1], st[0], st[2]]; });
          addPattern(normM, c, r, j.zh, j.en);
        }
        board.push([r, c, who]);
      }
    });
    // Also automatically ingest all pure corner joseki from window.GO_JOSEKI if loaded!
    if (root.GO_JOSEKI && root.GO_JOSEKI.length) {
      root.GO_JOSEKI.forEach(function (j) {
        if (j.context) return; // skip whole-board context-dependent joseki
        var board = [];
        for (var step = 0; step < j.moves.length; step++) {
          var item = j.moves[step];
          var r = item[0], c = item[1], who = item[2];
          if (step >= 1) {
            var norm = board.map(function (st) { return [st[0], st[1], st[2] === who ? 1 : 2]; });
            addPattern(norm, r, c, j.name.zh, j.name.en);
            var normM = norm.map(function (st) { return [st[1], st[0], st[2]]; });
            addPattern(normM, c, r, j.name.zh, j.name.en);
          }
          board.push([r, c, who]);
        }
      });
    }
  })();

  // Match any of the 4 corners of `pos` against JOSEKI_MAP
  function findJosekiMoves(pos, color) {
    var size = pos.size;
    if (size < 13) return [];
    var cells = pos.cells, oc = 3 - color, span = size === 13 ? 7 : 8;
    var last = pos.move;
    var hits = [];
    // 4 corners: [rFlip, cFlip]
    var corners = [[false, false], [false, true], [true, false], [true, true]];
    for (var ci = 0; ci < 4; ci++) {
      var rf = corners[ci][0], cf = corners[ci][1];
      var stones = [], count = 0, lastInCorner = false;
      for (var r = 0; r < span; r++) {
        var br = rf ? (size - 1 - r) : r;
        for (var c = 0; c < span; c++) {
          var bc = cf ? (size - 1 - c) : c;
          var p = br * size + bc, v = cells[p];
          if (v) {
            stones.push([r, c, v === color ? 1 : 2]);
            count++;
            if (p === last) lastInCorner = true;
          }
        }
      }
      if (count < 1 || count > 12) continue;
      stones.sort(function (a, b) { return (a[0] * 10 + a[1]) - (b[0] * 10 + b[1]); });
      var key = stones.map(function (x) { return x[0] + ',' + x[1] + ':' + x[2]; }).join(';');
      var matches = JOSEKI_MAP[key];
      if (!matches) continue;
      for (var mi = 0; mi < matches.length; mi++) {
        var m = matches[mi];
        if (m.r >= span || m.c >= span) continue;
        var mr = rf ? (size - 1 - m.r) : m.r;
        var mc = cf ? (size - 1 - m.c) : m.c;
        var mp = mr * size + mc;
        if (cells[mp] !== EMPTY || mp === pos.ko) continue;
        if (!GC.play(pos, mp, color)) continue;
        hits.push({ m: mp, urgent: lastInCorner && count >= 2, stones: count, zh: m.zh, en: m.en });
      }
    }
    return hits;
  }

  // Opening discipline for 13x13 / 19x19: occupy empty corners first, then approach/enclose!
  function findOpeningBookMove(pos, color, moveCount) {
    var size = pos.size, cells = pos.cells;
    if (size === 9) {
      // Strong 9x9 opening book (first 4 moves)
      if (moveCount === 0) {
        var c9 = [4 * 9 + 4, 2 * 9 + 6, 6 * 9 + 2, 2 * 9 + 2, 6 * 9 + 6];
        return { m: c9[(Math.random() * c9.length) | 0], zh: '九路开局', en: '9x9 opening' };
      }
      if (moveCount === 1) {
        if (cells[4 * 9 + 4]) { // opponent opened Tengen (E5) -> respond at 3-4 or 3-5 or 4-3
          var r9 = [2 * 9 + 3, 3 * 9 + 2, 6 * 9 + 5, 5 * 9 + 6, 2 * 9 + 6, 6 * 9 + 2];
          return { m: r9[(Math.random() * r9.length) | 0], zh: '九路开局应对', en: '9x9 opening response' };
        }
        if (cells[4 * 9 + 4] === EMPTY) return { m: 4 * 9 + 4, zh: '九路占天元', en: '9x9 center opening' };
      }
      return null;
    }

    // 13x13 / 19x19: check if any of the 4 corners is completely empty -> take 4-4 or 3-4!
    var span = size === 13 ? 5 : 6;
    var corners = [[false, false], [false, true], [true, false], [true, true]];
    var emptyCorners = [];
    for (var ci = 0; ci < 4; ci++) {
      var rf = corners[ci][0], cf = corners[ci][1], has = false;
      for (var r = 0; r < span && !has; r++) for (var c = 0; c < span && !has; c++) {
        var br = rf ? (size - 1 - r) : r, bc = cf ? (size - 1 - c) : c;
        if (cells[br * size + bc]) has = true;
      }
      if (!has) emptyCorners.push(corners[ci]);
    }
    if (emptyCorners.length && moveCount < 10) {
      // Only take an empty corner if opponent didn't just play an urgent joseki contact move
      var pickC = emptyCorners[(Math.random() * emptyCorners.length) | 0];
      var rf2 = pickC[0], cf2 = pickC[1];
      var opts = [[3, 3], [2, 3], [3, 2]];
      var ch = opts[(Math.random() * opts.length) | 0];
      var mr = rf2 ? (size - 1 - ch[0]) : ch[0], mc = cf2 ? (size - 1 - ch[1]) : ch[1];
      return { m: mr * size + mc, zh: '空角占角', en: 'Opening corner' };
    }
    return null;
  }

  /* ---------- eye, liberty & exact ladder reader ---------- */
  function isTrueEye(cells, eg, p, color) {
    if (cells[p] !== EMPTY) return false;
    var nb = eg.nb[p];
    for (var i = 0; i < nb.length; i++) if (cells[nb[i]] !== color) return false;
    var oc = 3 - color, diag = eg.diag[p], bad = 0;
    for (var j = 0; j < diag.length; j++) if (cells[diag[j]] === oc) bad++;
    if (nb.length < 4) return bad === 0;
    return bad <= 1;
  }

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

  // Exact Ladder Reader: returns true if the group at `targetP` (currently in 1-lib atari)
  // CANNOT escape even if defender moves first! (Used both to avoid running into working ladders
  // and to spot working ladders against the opponent.)
  function isCaughtInLadder(pos, targetP, depth) {
    if (depth > 36) return false;
    var g = GC.geom(pos.size), cells = pos.cells;
    var defCol = cells[targetP];
    if (!defCol) return true;
    var attCol = 3 - defCol;
    var gi = GC.groupInfo(cells, g, targetP);
    if (gi.libs.length === 0) return true;
    if (gi.libs.length >= 2) return false;
    var esc = gi.libs[0];

    // Can defender capture an adjacent attacker group in atari?
    var seenA = {};
    for (var i = 0; i < gi.stones.length; i++) {
      var ns = g.nb[gi.stones[i]];
      for (var j = 0; j < ns.length; j++) {
        var n = ns[j];
        if (cells[n] === attCol && !seenA[n]) {
          seenA[n] = 1;
          var ag = GC.groupInfo(cells, g, n);
          if (ag.libs.length === 1) {
            var capPos = GC.play(pos, ag.libs[0], defCol);
            if (capPos && countLibsFast(capPos.cells, g, targetP) >= 2) return false;
          }
        }
      }
    }

    // Defender extends at `esc`
    var afterEsc = GC.play(pos, esc, defCol);
    if (!afterEsc) return true;
    var gi2 = GC.groupInfo(afterEsc.cells, g, targetP);
    if (gi2.libs.length <= 1) return true;
    if (gi2.libs.length >= 3) return false; // escaped!

    // Attacker tries either of the 2 remaining liberties to keep defender in atari
    for (var k = 0; k < 2; k++) {
      var attPos = GC.play(afterEsc, gi2.libs[k], attCol);
      if (!attPos) continue;
      if (isCaughtInLadder(attPos, targetP, depth + 1)) return true;
    }
    return false;
  }

  // Check if playing `m` starts a working ladder against a 2-lib enemy group at `enemyP`
  function startsWorkingLadder(pos, m, attCol, enemyP) {
    var ch = GC.play(pos, m, attCol);
    if (!ch) return false;
    var g = GC.geom(pos.size);
    if (countLibsFast(ch.cells, g, m) === 1 && !ch.captured.length) return false;
    return isCaughtInLadder(ch, enemyP, 0);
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

  /* ---------- heuristic move scoring (priors for MCTS & tactical engine) ---------- */
  function scoreMoves(pos, color, moveCount, josekiMapForPos) {
    var size = pos.size, eg = egeom(size), cells = pos.cells, nb = eg.nb, g = eg.g;
    var oc = 3 - color, N = eg.N;
    var last = pos.move;
    var lastR = last >= 0 ? ((last / size) | 0) : -1, lastC = last >= 0 ? (last % size) : -1;

    // Pre-scan all groups for atari (1 lib), 2-lib groups, and ladder status
    var seen = new Uint8Array(N);
    var saveLib = new Float32Array(N);
    var capLib = new Float32Array(N);
    var atari2 = new Float32Array(N);
    var enemy2Rep = new Int16Array(N); enemy2Rep.fill(-1);
    var deadAtari = new Uint8Array(N); // my 1-lib groups caught in a working ladder

    for (var p = 0; p < N; p++) {
      var v = cells[p];
      if (!v || seen[p]) continue;
      var gi = GC.groupInfo(cells, g, p);
      for (var k = 0; k < gi.stones.length; k++) seen[gi.stones[k]] = 1;
      var ln = gi.libs.length, sz = gi.stones.length;
      if (ln === 1) {
        var l0 = gi.libs[0];
        if (v === oc) {
          capLib[l0] += 32 + Math.min(sz, 10) * 9;
        } else {
          // Only strongly save if NOT caught in a working ladder!
          if (isCaughtInLadder(pos, p, 0)) {
            deadAtari[l0] = 1;
          } else {
            saveLib[l0] += 28 + Math.min(sz, 10) * 8;
            // Also check counter-capture of adjacent enemy 1-lib groups!
            for (var si = 0; si < gi.stones.length; si++) {
              var sns = nb[gi.stones[si]];
              for (var sj = 0; sj < sns.length; sj++) {
                var an = sns[sj];
                if (cells[an] === oc) {
                  var ag = GC.groupInfo(cells, g, an);
                  if (ag.libs.length === 1) capLib[ag.libs[0]] += 36 + Math.min(sz + ag.stones.length, 10) * 8;
                }
              }
            }
          }
        }
      } else if (ln === 2) {
        var w2 = (v === oc ? 7 : 6) + Math.min(sz, 6) * 1.8;
        atari2[gi.libs[0]] += w2;
        atari2[gi.libs[1]] += w2;
        if (v === oc) { enemy2Rep[gi.libs[0]] = p; enemy2Rep[gi.libs[1]] = p; }
      }
    }

    var opening = moveCount < (size === 9 ? 14 : (size === 13 ? 30 : 56));
    var out = [];
    for (var m = 0; m < N; m++) {
      if (cells[m] !== EMPTY || m === pos.ko) continue;
      if (isTrueEye(cells, eg, m, color)) continue;
      var ch = GC.play(pos, m, color);
      if (!ch) continue;
      var s = 1.0;

      // Joseki bonus if matched
      if (josekiMapForPos && josekiMapForPos[m]) s += josekiMapForPos[m];

      // Captures & saves
      if (ch.captured.length) s += 34 + Math.min(ch.captured.length, 12) * 14;
      if (capLib[m]) s += capLib[m];
      if (saveLib[m]) {
        var newLibs = countLibsFast(ch.cells, g, m);
        if (newLibs >= 2) s += saveLib[m];
        else s -= 16;
      }
      if (deadAtari[m] && !ch.captured.length) s -= 28; // don't run a doomed ladder!

      if (atari2[m]) s += atari2[m];

      // Working ladder attack check (capturing a 2-lib enemy group by ladder!)
      if (enemy2Rep[m] >= 0 && startsWorkingLadder(pos, m, color, enemy2Rep[m])) {
        s += 26;
      }

      // Check how many distinct enemy groups this move puts into atari (Double Atari = huge!)
      var ownLibs = countLibsFast(ch.cells, g, m);
      var nbs = nb[m], dgs = eg.diag[m];
      var enemyAtaris = 0, snapback = false;
      var checkedE = {};
      for (var ei = 0; ei < nbs.length; ei++) {
        var en = nbs[ei];
        if (ch.cells[en] === oc && !checkedE[en]) {
          var egi = GC.groupInfo(ch.cells, g, en);
          for (var ek = 0; ek < egi.stones.length; ek++) checkedE[egi.stones[ek]] = 1;
          if (egi.libs.length === 1) {
            enemyAtaris++;
            if (ownLibs === 1 && egi.stones.length >= 2) snapback = true;
          }
        }
      }
      if (enemyAtaris >= 2 && ownLibs >= 2) s += 44; // Double Atari!
      if (ownLibs === 1 && !ch.captured.length) {
        if (snapback) s += 18; // Throw-in / snapback!
        else s -= 32; // Bad self-atari
      }

      // 3x3 Go shape patterns
      var myN = 0, opN = 0, myD = 0, opD = 0;
      for (var i = 0; i < nbs.length; i++) {
        if (cells[nbs[i]] === color) myN++;
        else if (cells[nbs[i]] === oc) opN++;
      }
      for (var j = 0; j < dgs.length; j++) {
        if (cells[dgs[j]] === color) myD++;
        else if (cells[dgs[j]] === oc) opD++;
      }

      // Cut, connect, tiger's mouth, hane
      if (myN >= 2 && opD >= 1) s += 9; // solid connection defending a cut
      if (opN >= 2 && myD >= 1 && ownLibs >= 2) s += 11; // sharp cut / wedge
      if (myN === 1 && opN >= 1 && ownLibs >= 2) s += 7; // hane / block / fight
      if (myN === 0 && myD >= 2 && opN >= 1) s += 8; // tiger's mouth (虎口)
      if (myN === 2 && myD >= 1 && opN === 0 && !ch.captured.length && !saveLib[m]) s -= 9; // empty triangle (空三角)
      if (myN >= 3 && opN === 0 && opD === 0) s -= 14; // filling own territory

      // Proximity to opponent's last move (keep fighting locally!)
      if (last >= 0) {
        var r = (m / size) | 0, c = m % size;
        var dist = Math.abs(r - lastR) + Math.abs(c - lastC);
        if (dist === 1) s += 13;
        else if (dist === 2) s += 9;
        else if (dist === 3) s += 4;
      }

      // Opening & edge discipline
      var de = eg.distEdge[m];
      if (opening) {
        if (eg.hoshi[m]) s += 14;
        else if (eg.komoku[m]) s += 12;
        else if (de === 2 || de === 3) s += 5;
        if (de === 0 && !opN && !myN) s -= 20;
        else if (de === 1 && !opN && !myN) s -= 10;
        // Prefer empty/open areas on 3rd & 4th line during opening
        if (!opN && !myN && !opD && !myD && (de === 2 || de === 3)) {
          var r0 = (m / size) | 0, c0 = m % size, emptyNear = 0;
          for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
            var rr = r0 + dr, cc = c0 + dc;
            if (rr >= 0 && rr < size && cc >= 0 && cc < size && cells[rr * size + cc] === EMPTY) emptyNear++;
          }
          if (emptyNear >= 20) s += 7;
        }
      } else {
        if (de === 0 && !opN && !opD) s -= 8;
      }

      if (opN === nbs.length && !ch.captured.length) s -= 34;

      out.push({ m: m, s: s, ch: ch });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out;
  }

  /* ---------- fast Chinese area scoring ---------- */
  function scoreRaw(cells, eg, komi) {
    var N = eg.N, nb = eg.nb;
    var b = 0, w = komi || 0;
    var vis = new Uint8Array(N), q = [];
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
    return b - w;
  }

  /* ---------- fast tactical playout (atari + 3x3 hane/cut/connect) ---------- */
  function playout(startPos, toMove, komi, amafB, amafW) {
    var size = startPos.size, eg = egeom(size), N = eg.N, nb = eg.nb;
    var pos = startPos, col = toMove, passes = 0;
    var maxSteps = size === 9 ? 95 : (size === 13 ? 175 : 240);
    var empty = [];
    for (var i = 0; i < N; i++) if (pos.cells[i] === EMPTY) empty.push(i);

    for (var step = 0; step < maxSteps && passes < 2; step++) {
      var chosen = -1, nextPos = null;
      var cells = pos.cells, oc = 3 - col;

      // 1. Tactical local response near opponent's last move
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
          if (ch.captured.length) sc += 24 + ch.captured.length * 5;
          var libs = countLibsFast(ch.cells, eg.g, q);
          if (libs === 1 && !ch.captured.length) sc -= 16;
          else if (libs >= 2) {
            var qn = nb[q], myN = 0, opN = 0;
            for (var t = 0; t < qn.length; t++) {
              var nn = qn[t];
              if (cells[nn] === col) {
                myN++;
                if (countLibsFast(cells, eg.g, nn) === 1) sc += 18; // save atari
              } else if (cells[nn] === oc) {
                opN++;
                if (ch.cells[nn] === oc && countLibsFast(ch.cells, eg.g, nn) === 1) sc += 9; // give atari
              }
            }
            // Local 3x3 hane / block / cut / connect pattern
            if (myN >= 2 && opN >= 1) sc += 6;
            else if (myN >= 1 && opN >= 1) sc += 5;
          }
          if (sc > 4) {
            sc += Math.random() * 4;
            if (sc > bestS) { bestS = sc; bestM = q; bestCh = ch; }
          }
        }
        if (bestM >= 0) { chosen = bestM; nextPos = bestCh; }
      }

      // 2. Otherwise semi-random legal non-eye, non-self-atari move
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
        if (chosen < 0 && fallback >= 0 && Math.random() < 0.2) {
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

  /* ---------- PUCT + RAVE MCTS ---------- */
  function Node(pos, toMove, move, prior) {
    this.pos = pos;
    this.toMove = toMove;
    this.move = move;
    this.prior = prior || 0;
    this.n = 0;
    this.w = 0;
    this.an = 0;
    this.aw = 0;
    this.kids = null;
  }

  function expandNode(node, moveCount, josekiMapForPos) {
    var scored = scoreMoves(node.pos, node.toMove, moveCount, josekiMapForPos);
    var cap = node.pos.size === 9 ? 28 : (node.pos.size === 13 ? 28 : 26);
    var limit = Math.min(scored.length, cap);
    var kids = [];
    var maxS = limit ? scored[0].s : 0, sumE = 0, exps = new Float32Array(limit);
    for (var i = 0; i < limit; i++) {
      if (i >= 4 && scored[i].s < -14) { limit = i; break; }
      var e = Math.exp(Math.max(-6, Math.min(0, (scored[i].s - maxS) / 13)));
      exps[i] = e; sumE += e;
    }
    for (var j = 0; j < limit; j++) {
      kids.push(new Node(scored[j].ch, 3 - node.toMove, scored[j].m, exps[j] / (sumE || 1)));
    }
    node.kids = kids;
    return kids;
  }

  function selectChild(node) {
    var kids = node.kids, best = null, bestVal = -1e9;
    var sqrtN = Math.sqrt(node.n + 1);
    var raveBias = 280;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      var q = k.n > 0 ? (k.w / k.n) : 0.5;
      if (k.an > 0) {
        var aq = k.aw / k.an;
        var beta = k.an / (k.n + k.an + (k.n * k.an) / raveBias);
        q = (1 - beta) * q + beta * aq;
      }
      var u = q + 1.38 * k.prior * sqrtN / (1 + k.n);
      if (u > bestVal) { bestVal = u; best = k; }
    }
    return best;
  }

  /* ---------- async AI move choice (returns move + optional joseki tag) ---------- */
  // cb(move, info) where info is null or { zh, en }
  function chooseMoveAsync(pos, color, levelId, moveCount, komi, opponentPassed, cb) {
    var lv = getLevel(levelId);
    var eg = egeom(pos.size);

    // 1. Check Corner Joseki Book & Opening Book!
    var josekiHits = findJosekiMoves(pos, color);
    var jBonus = null;
    if (josekiHits.length) {
      jBonus = {};
      josekiHits.forEach(function (h) { jBonus[h.m] = h.urgent ? 45 : 22; });
    }

    // Immediate Joseki execution on urgent corner response (when opponent just played in that corner!)
    if (!opponentPassed && josekiHits.length && Math.random() < lv.joseki) {
      var urgentHits = josekiHits.filter(function (h) { return h.urgent; });
      if (urgentHits.length) {
        // Make sure there isn't an urgent big capture elsewhere first
        var quickCheck = scoreMoves(pos, color, moveCount, null);
        var hugeElsewhere = quickCheck.length && quickCheck[0].s >= 65 && !jBonus[quickCheck[0].m];
        if (!hugeElsewhere) {
          var chosenJ = urgentHits[(Math.random() * urgentHits.length) | 0];
          var tj = setTimeout(function () { cb(chosenJ.m, { zh: chosenJ.zh, en: chosenJ.en }); }, 280);
          return function () { clearTimeout(tj); };
        }
      }
    }

    // Empty-corner opening book (take 4-4 / 3-4 before random side moves!)
    if (!opponentPassed && moveCount < 10 && Math.random() < Math.max(0.75, lv.joseki)) {
      var ob = findOpeningBookMove(pos, color, moveCount);
      if (ob && pos.cells[ob.m] === EMPTY && GC.play(pos, ob.m, color)) {
        var to = setTimeout(function () { cb(ob.m, { zh: ob.zh, en: ob.en }); }, 260);
        return function () { clearTimeout(to); };
      }
      // If all 4 corners are occupied and there's a non-urgent corner joseki (approach/enclosure), play it!
      if (josekiHits.length && moveCount < 16 && Math.random() < lv.joseki) {
        var chosenJ2 = josekiHits[(Math.random() * josekiHits.length) | 0];
        var tj2 = setTimeout(function () { cb(chosenJ2.m, { zh: chosenJ2.zh, en: chosenJ2.en }); }, 280);
        return function () { clearTimeout(tj2); };
      }
    }

    var scored = scoreMoves(pos, color, moveCount, jBonus);
    if (!scored.length) { setTimeout(function () { cb(-1, null); }, 150); return function () {}; }

    if (opponentPassed) {
      var est = estimateBoard(pos, komi, 40);
      var myLead = color === BLACK ? est.diff : -est.diff;
      if (myLead > 1.5 || scored[0].s < 2) {
        setTimeout(function () { cb(-1, null); }, 250);
        return function () {};
      }
    }
    if (scored[0].s < -8) {
      setTimeout(function () { cb(-1, null); }, 220);
      return function () {};
    }

    // MCTS with PUCT + RAVE in non-blocking ~24ms chunks
    var rootNode = new Node(pos, color, -1, 0);
    expandNode(rootNode, moveCount, jBonus);
    if (!rootNode.kids.length) { setTimeout(function () { cb(-1, null); }, 150); return function () {}; }
    if (rootNode.kids.length === 1) { setTimeout(function () { cb(rootNode.kids[0].move, null); }, 180); return function () {}; }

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
            if (cur.toMove === WHITE) amafB[cur.move] = 1;
            else amafW[cur.move] = 1;
          }
          if (cur.n <= 5) break;
        }
        if (!cur.kids && cur.n >= 6 && depth < 6) {
          expandNode(cur, moveCount + depth, null);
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
          var moverIsBlack = nd.toMove === WHITE;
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
        var kids = rootNode.kids.slice().sort(function (a, b) {
          return (b.n - a.n) || ((b.w / Math.max(1, b.n)) - (a.w / Math.max(1, a.n)));
        });
        var chosen = kids[0];
        if (lv.noise > 0 && kids.length > 1 && Math.random() < lv.noise) {
          chosen = kids[Math.min(1 + ((Math.random() * 2) | 0), kids.length - 1)];
        }
        var bestWr = chosen.w / Math.max(1, chosen.n);
        if (moveCount > eg.N * 0.72 && scored[0].s < 3 && bestWr < 0.12) {
          cb(-1, null);
        } else {
          // Attach joseki tag if chosen move happened to be in josekiHits
          var tag = null;
          for (var hi = 0; hi < josekiHits.length; hi++) {
            if (josekiHits[hi].m === chosen.move) { tag = { zh: josekiHits[hi].zh, en: josekiHits[hi].en }; break; }
          }
          cb(chosen.move, tag);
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
    findJosekiMoves: findJosekiMoves,
    isCaughtInLadder: isCaughtInLadder,
    estimateBoard: estimateBoard,
    guessDead: guessDead,
    scoreWithDead: scoreWithDead
  };
})(typeof window !== 'undefined' ? window : this);
