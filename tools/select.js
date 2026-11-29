// Builds problems2.js with ~650 verified original problems across 4 books (34 total levels with problems.js).
// usage: jsc prelude.js go.js problems.js select.js > problems2.js
var GC = window.GoCore;
function loadJsonl(f) {
  try {
    var txt = (typeof readFile === 'function') ? readFile(f) : read(f);
    return txt.split('\n').filter(function (l) { return l.charAt(0) === '{'; }).map(function (l) { return JSON.parse(l); });
  } catch (e) { return []; }
}
var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function adjCh(board, r, c, ch) {
  return D4.some(function (d) {
    var rr = r + d[0], cc = c + d[1];
    return rr >= 0 && rr < board.length && cc >= 0 && cc < board[0].length && board[rr][cc].toUpperCase() === ch;
  });
}

// Strict global deduplication (including all problems in problems.js)
var globalSeen = {};
(window.GO_LEVELS || []).forEach(function (lv) {
  lv.problems.forEach(function (p) { globalSeen[p.goal + ':' + p.board.join('/')] = 1; });
});

var LBL = {
  atari1: { zh: '叫吃提子', en: 'Atari!', tz: '白子只剩一口气，把它堵住！', te: 'White has one liberty left — capture it!' },
  hug2: { zh: '抱吃·关门吃', en: 'Hug & Door', tz: '叫吃的方向很重要，把白子赶进死胡同！', te: 'Mind the direction — drive White into a dead end!' },
  double: { zh: '双叫吃', en: 'Double Atari', tz: '一步棋同时叫吃两处白子！', te: 'Atari two white groups with one move!' },
  place: { zh: '点眼', en: 'Placement', tz: '白棋眼位里藏着一个要害，点进去！', te: 'White\'s eye space has a weak spot. Place a stone there!' },
  reduce: { zh: '缩小眼位', en: 'Reduce', tz: '先从外面把白棋的眼位缩小。', te: 'Shrink White\'s eye space from the outside first.' },
  capkill: { zh: '吃子破眼', en: 'Capture to kill', tz: '吃掉几颗白子，白棋的眼就做不成了。', te: 'Capture some stones so White can\'t make eyes.' },
  sackill: { zh: '扑杀', en: 'Throw-in kill', tz: '大胆送一颗子进去，让白棋做不出眼！', te: 'Boldly throw a stone in so White can\'t make an eye!' },
  eye: { zh: '做眼', en: 'Make eyes', tz: '找到能做出两只眼的要点。', te: 'Find the point that makes two eyes.' },
  block: { zh: '挡住扩眼', en: 'Block & live', tz: '别让白棋把你的眼位挤小！', te: 'Don\'t let White squeeze your eye space!' },
  caplive: { zh: '吃子做活', en: 'Capture to live', tz: '吃掉捣乱的白子，就能活。', te: 'Capture the troublemaker to live.' },
  chase: { zh: '追吃', en: 'Chase', tz: '连续叫吃，不给白子喘气的机会！', te: 'Keep giving atari — don\'t let White breathe!' },
  ladder: { zh: '征子', en: 'Ladder', tz: '像走楼梯一样一直叫吃。注意方向！', te: 'Atari like stairs all the way to the edge!' },
  net: { zh: '枷吃', en: 'Net', tz: '不一定要叫吃，轻轻罩住它就跑不掉！', te: 'No need to atari — cast a loose net!' },
  sac: { zh: '扑·倒扑', en: 'Throw-in', tz: '先送一颗子给白棋吃，再吃回来更多！', te: 'Sacrifice one stone first, then capture more!' },
  extend: { zh: '长出逃跑', en: 'Run out', tz: '往宽的地方长，气越多越安全。', te: 'Extend toward open space to gain liberties.' },
  counter: { zh: '吃子逃出', en: 'Capture escape', tz: '旁边的白子气也很紧，先吃掉它！', te: 'A nearby white stone is short of liberties — take it!' },
  clever: { zh: '巧妙逃出', en: 'Clever escape', tz: '直接长出去不行，想想别的妙手！', te: 'Simply extending fails. Find a smarter move!' },
  semeaiK: { zh: '对杀紧气', en: 'Race: kill', tz: '数清双方的气，先紧白棋的外气！', te: 'Count liberties carefully — take White\'s outside liberty!' },
  semeaiL: { zh: '对杀求生', en: 'Race: live', tz: '黑棋先手，抢先紧白棋外气就能活！', te: 'Black plays first — fill White\'s outside liberty to win the race!' }
};

function ldLabel(p) {
  var r = p.ans[0], c = p.ans[1], b = p.board;
  if (p.goal === 'kill') {
    if (p.cap) return 'capkill';
    if (p.sac) return 'sackill';
    return adjCh(b, r, c, 'X') ? 'reduce' : 'place';
  }
  if (p.cap) return 'caplive';
  return adjCh(b, r, c, 'O') ? 'block' : 'eye';
}

function tesLabel(p) {
  if (p.kind === 'atari1') return 'atari1';
  if (p.kind === 'hug2') return 'hug2';
  if (p.kind === 'double') return 'double';
  if (p.goal === 'escape') return p.kind === 'counter-capture' ? 'counter' : (p.kind === 'extend' ? 'extend' : 'clever');
  if (p.kind === 'sacrifice') return 'sac';
  if (p.kind === 'net') return 'net';
  return p.len >= 9 ? 'ladder' : 'chase';
}

function semLabel(p) { return p.goal === 'live' ? 'semeaiL' : 'semeaiK'; }

function take(list, n, labelFn, pred) {
  var buckets = {}, order = [];
  list.forEach(function (p) {
    if (pred && !pred(p)) return;
    if (p.nodes && p.nodes > 75000) return;
    var key = p.goal + ':' + p.board.join('/');
    if (globalSeen[key]) return;
    var l = labelFn(p);
    if (!buckets[l]) { buckets[l] = []; order.push(l); }
    buckets[l].push({ p: p, l: l });
  });
  var out = [];
  while (out.length < n && order.some(function (l) { return buckets[l].length; })) {
    order.forEach(function (l) {
      while (out.length < n && buckets[l].length) {
        var item = buckets[l].shift();
        var key = item.p.goal + ':' + item.p.board.join('/');
        if (globalSeen[key]) continue;
        // Fresh solver double-check so verify.sh is guaranteed 0 flags
        var chk = { id: 'c', goal: item.p.goal, board: item.p.board };
        if (item.p.size) chk.size = item.p.size;
        if (item.p.within) chk.within = item.p.within;
        if (item.p.area) chk.area = item.p.area;
        if (item.p.offset && (item.p.offset[0] || item.p.offset[1])) chk.offset = item.p.offset;
        var ctx = GC.parseProblem(chk), sv = new GC.Solver(ctx); sv.budget = 250000;
        if (ctx.leak) continue;
        var w = sv.kidWinningMoves(ctx.start, ctx.plies);
        if (w.length !== 1) continue;
        if (sv.kidMove(ctx.start, -1, ctx.plies).correct) continue;
        if (!sv.solutionLine(ctx.start, ctx.plies).ok) continue;
        globalSeen[key] = 1;
        item.p._label = item.l;
        out.push(item.p);
        break;
      }
    });
  }
  out.sort(function (a, b) { return (a.len || 0) - (b.len || 0) || (a.region || 0) - (b.region || 0); });
  return out;
}

var counters = {};
function toProb(p, prefix, i, cat) {
  if (p._raw) return p._raw;
  var L = LBL[p._label]; counters[p._label] = (counters[p._label] || 0) + 1;
  var o = {
    id: prefix + (i + 1), goal: p.goal, cat: cat,
    title: { zh: L.zh + ' ' + counters[p._label], en: L.en + ' ' + counters[p._label] },
    tip: { zh: L.tz, en: L.te }, board: p.board
  };
  if (p.size) o.size = p.size;
  if (p.within) o.within = p.within;
  if (p.area) o.area = p.area;
  if (p.offset && (p.offset[0] || p.offset[1])) o.offset = p.offset;
  return o;
}

// Load all candidate pools
var easyCap = loadJsonl('/tmp/gen_easy_cap.txt');
var capAll = loadJsonl('/tmp/gen_cap.txt');
var edgeAll = loadJsonl('/tmp/gen_edge.txt');
var sacAll = loadJsonl('/tmp/gen_sac.txt').concat(loadJsonl('/tmp/gen_sac2.txt'))
  .concat(loadJsonl('/tmp/gen_extra_tes.txt').filter(function (p) { return p.kind === 'sacrifice'; }))
  .concat(capAll.filter(function (p) { return p.kind === 'sacrifice'; }));
var netAll = loadJsonl('/tmp/gen_net.txt')
  .concat(loadJsonl('/tmp/gen_extra_tes.txt').filter(function (p) { return p.kind === 'net'; }))
  .concat(capAll.filter(function (p) { return p.kind === 'net'; }));
var escAll = loadJsonl('/tmp/gen_esc.txt').concat(loadJsonl('/tmp/gen_esc2.txt'));
var killC = loadJsonl('/tmp/gen_kill_c.txt').concat(loadJsonl('/tmp/gen_kill_c2.txt'));
var killS = loadJsonl('/tmp/gen_kill_s.txt').concat(loadJsonl('/tmp/gen_kill_s2.txt'));
var liveC = loadJsonl('/tmp/gen_live_c.txt').concat(loadJsonl('/tmp/gen_live_c2.txt'));
var liveS = loadJsonl('/tmp/gen_live_s.txt').concat(loadJsonl('/tmp/gen_live_s2.txt'));
var semGen = loadJsonl('/tmp/gen_sem2.txt').concat(loadJsonl('/tmp/gen_sem3.txt'));

// Curated verified semeai (对杀) problems (preserving existing ds1-1..ds1-10 IDs!)
var curatedSemeai = [
  { id: 'ds1-1', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '先紧外气', en: 'Outside liberty first' }, tip: { zh: '记住口诀：先紧白棋外面的气，公气最后紧！', en: 'Fill White\'s outside liberty first, shared liberties last!' }, board: ['...X.o.X', 'OOOXOOXX', 'OOOOXXX.', '........'] },
  { id: 'ds1-2', goal: 'live', cat: 'semeai', area: 'grid', title: { zh: '对杀求生', en: 'Race to live' }, tip: { zh: '两边气一样多时，谁先紧外气谁就赢！', en: 'Equal liberties: whoever fills the outside liberty first wins!' }, board: ['..O.x.O', 'XXOXXOO', 'XXXOOO.', '.......'] },
  { id: 'ds1-3', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '破眼紧气', en: 'Break the eye' }, tip: { zh: '不能让白棋做出一只眼，有眼杀无眼！', en: 'Don\'t let White make an eye — an eye wins the race!' }, board: ['.O.o.X.', 'O.OO.XX', 'XXXXXXX', '.......'] },
  { id: 'ds1-4', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '切断对杀', en: 'Cut in the race' }, tip: { zh: '白棋中间有个断点，切开它们！', en: 'There is a cutting point in White\'s shape. Cut!' }, board: ['..X.oXX', 'OO.OOXX', 'OOOXXX.', '.......'] },
  { id: 'ds1-5', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '底部叫吃', en: 'Underneath atari' }, tip: { zh: '从下面贴上去紧气，白棋接不上来！', en: 'Play underneath to take a liberty — White can\'t recover!' }, board: ['O.X.oXX', 'OOXOOXX', 'OOO.XX.', '.......'] },
  { id: 'ds1-6', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '连回紧气', en: 'Connect & tighten' }, tip: { zh: '把自己的黑子连起来，顺便紧白棋的气。', en: 'Connect your stones while taking White\'s liberty.' }, board: ['..X.oOX', 'OOXO.X.', 'OOOXXX.', '.......'] },
  { id: 'ds1-7', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '堵住缺口', en: 'Seal the gap' }, tip: { zh: '二路有个缺口，先占住它就能快一气！', en: 'Seal the gap on the second line to win by one liberty!' }, board: ['..X.oOX', 'OOXOO.X', 'OOOXXX.', '.......'] },
  { id: 'ds1-8', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '挖断！', en: 'Wedge cut!' }, tip: { zh: '往两颗白子中间挤进去，让白棋分家！', en: 'Wedge between the white stones to split them!' }, board: ['..X.o.X', 'XOO.OXX', 'OOOXXX.', '.......'] },
  { id: 'ds1-9', goal: 'kill', cat: 'semeai', area: 'grid', title: { zh: '边上外气', en: 'Edge outside liberty' }, tip: { zh: '仔细数清双方的气，先紧最外面的那口！', en: 'Count liberties carefully and take the outermost one first!' }, board: ['....Oo.X', 'OOXXOOXO', 'OOOOXXX.', '........'] },
  { id: 'ds1-10', goal: 'live', cat: 'semeai', area: 'grid', title: { zh: '长气大对杀', en: 'Big liberty race' }, tip: { zh: '黑棋先手，抢占白棋的外气就能逃出生天！', en: 'Black plays first: take White\'s outside liberty to survive!' }, board: ['...O.x.O', 'XXXOXXOO', 'XXXXOOO.', '........'] }
];
curatedSemeai.forEach(function (p) { globalSeen[p.goal + ':' + p.board.join('/')] = 1; });

function mkLevel(id, emoji, color, book, requires, rank, name, desc, probs) {
  return { id: id, emoji: emoji, color: color, book: book, requires: requires, rank: rank, name: name, desc: desc, problems: probs };
}

// === Book 1 additions: 阶梯闯关强化 (grade) ===
var g10x = take(easyCap, 10, tesLabel, function (p) { return p.kind !== 'atari1'; }).map(function (p, i) { return toProb(p, 'g10c-', i, 'capture'); })
  .concat(take(killC.concat(liveC), 10, ldLabel, function (p) { return p.len === 1; }).map(function (p, i) { return toProb(p, 'g10l-', i, 'life'); }));

var g8x = take(netAll.concat(sacAll), 8, tesLabel).map(function (p, i) { return toProb(p, 'g8t-', i, 'tesuji'); })
  .concat(take(killC.concat(killS).concat(liveC).concat(liveS), 12, ldLabel, function (p) { return p.len === 3; }).map(function (p, i) { return toProb(p, 'g8l-', i, 'life'); }));

var k5x = take(killC.concat(killS).concat(liveC).concat(liveS), 14, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'k5x-', i, 'life'); })
  .concat(take(netAll.concat(sacAll).concat(edgeAll), 6, tesLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'k5xt-', i, 'tesuji'); }));

// === Book 2: 手筋专项 · 入门到10级 (tesuji1) — 7 chapters × 20 = 140 ===
var tj1 = take(easyCap, 20, tesLabel).map(function (p, i) { return toProb(p, 't1-', i, 'capture'); });
var tj2 = take(capAll, 20, tesLabel, function (p) { return p.len <= 7; }).map(function (p, i) { return toProb(p, 't2-', i, 'tesuji'); });
var tj3 = take(netAll, 20, tesLabel, function (p) { return p.len <= 7; }).map(function (p, i) { return toProb(p, 't3-', i, 'tesuji'); });
var tj4 = take(sacAll, 20, tesLabel, function (p) { return p.len <= 5; }).map(function (p, i) { return toProb(p, 't4-', i, 'tesuji'); });
var tj5 = take(escAll, 20, tesLabel, function (p) { return p.len <= 5; }).map(function (p, i) { return toProb(p, 't5-', i, 'capture'); });
var tj6 = take(edgeAll, 20, tesLabel, function (p) { return p.len <= 7; }).map(function (p, i) { return toProb(p, 't6-', i, 'tesuji'); });
var tj7 = take(easyCap, 8, tesLabel).map(function (p, i) { return toProb(p, 't7a-', i, 'capture'); })
  .concat(take(capAll.concat(edgeAll), 7, tesLabel, function (p) { return p.len <= 7; }).map(function (p, i) { return toProb(p, 't7b-', i, 'tesuji'); }))
  .concat(take(escAll, 5, tesLabel, function (p) { return p.len <= 5; }).map(function (p, i) { return toProb(p, 't7c-', i, 'capture'); }));

// === Book 3: 手筋与对杀 · 10级到5级 (tesuji2) — 7 chapters × 20 = 140 ===
var ta1 = take(capAll, 20, tesLabel, function (p) { return p.len >= 7 && p.len <= 15; }).map(function (p, i) { return toProb(p, 'ta1-', i, 'tesuji'); });
var ta2 = take(sacAll, 20, tesLabel).map(function (p, i) { return toProb(p, 'ta2-', i, 'tesuji'); });
var ta3 = take(netAll, 20, tesLabel).map(function (p, i) { return toProb(p, 'ta3-', i, 'tesuji'); });
var ta4 = take(edgeAll, 20, tesLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'ta4-', i, 'tesuji'); });
var ta5 = take(escAll, 20, tesLabel).map(function (p, i) { return toProb(p, 'ta5-', i, 'capture'); });
var ds1Extra = take(semGen, 10, semLabel).map(function (p, i) { return toProb(p, 'ds1g-', i, 'semeai'); });
var ds1 = curatedSemeai.concat(ds1Extra);
var ds2Sem = take(semGen, 8, semLabel).map(function (p, i) { return toProb(p, 'ds2s-', i, 'semeai'); });
var ds2 = ds2Sem.concat(take(edgeAll.concat(capAll).concat(sacAll).concat(netAll), 20 - ds2Sem.length, tesLabel, function (p) { return p.len >= 5 && p.len <= 13; }).map(function (p, i) { return toProb(p, 'ds2t-', i, 'tesuji'); }));

// === Book 4: 死活专项 · 入门到5级 (life) — 10 chapters × 25 = 250 ===
var sh1 = take(killC, 25, ldLabel, function (p) { return p.len === 1; }).map(function (p, i) { return toProb(p, 'l1-', i, 'life'); });
var sh2 = take(killS, 25, ldLabel, function (p) { return p.len === 1; }).map(function (p, i) { return toProb(p, 'l2-', i, 'life'); });
var sh3 = take(liveC, 13, ldLabel, function (p) { return p.len === 1; }).map(function (p, i) { return toProb(p, 'l3c-', i, 'life'); })
  .concat(take(liveS, 12, ldLabel, function (p) { return p.len === 1; }).map(function (p, i) { return toProb(p, 'l3s-', i, 'life'); }));
var sh4 = take(killC, 25, ldLabel, function (p) { return p.len === 3; }).map(function (p, i) { return toProb(p, 'l4-', i, 'life'); });
var sh5 = take(killS, 25, ldLabel, function (p) { return p.len === 3; }).map(function (p, i) { return toProb(p, 'l5-', i, 'life'); });
var sh6 = take(liveC, 13, ldLabel, function (p) { return p.len === 3; }).map(function (p, i) { return toProb(p, 'l6c-', i, 'life'); })
  .concat(take(liveS, 12, ldLabel, function (p) { return p.len === 3; }).map(function (p, i) { return toProb(p, 'l6s-', i, 'life'); }));
var sh7 = take(killC.concat(killS), 15, ldLabel, function (p) { return p.sac; }).map(function (p, i) { return toProb(p, 'l7k-', i, 'life'); })
  .concat(take(liveC.concat(liveS), 10, ldLabel, function (p) { return p.cap > 0; }).map(function (p, i) { return toProb(p, 'l7l-', i, 'life'); }));
var sh8 = take(killC, 13, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l8c-', i, 'life'); })
  .concat(take(killS, 12, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l8s-', i, 'life'); }));
var sh9 = take(liveC, 13, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l9c-', i, 'life'); })
  .concat(take(liveS, 12, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l9s-', i, 'life'); }));
var sh10 = take(killC.concat(killS), 15, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l10k-', i, 'life'); })
  .concat(take(liveC.concat(liveS), 10, ldLabel, function (p) { return p.len >= 5; }).map(function (p, i) { return toProb(p, 'l10l-', i, 'life'); }));

var levels = [
  // Book 1 extra grade levels
  mkLevel('g10x', '🐣', ['#3b8beb', '#0984e3'], 'grade', 'k10', { zh: '10级强化', en: '10 kyu Drill' }, { zh: '吃子与基础眼形', en: 'Captures & Eyes' }, { zh: '双吃、抱吃、一步死活巩固', en: 'Double atari, hugs, 1-move life & death' }, g10x),
  mkLevel('g8x', '🥋', ['#2ecc71', '#16a085'], 'grade', 'k7', { zh: '8~7级强化', en: '8–7 kyu Drill' }, { zh: '手筋与三步死活', en: 'Tesuji & 3-Move L&D' }, { zh: '枷吃、扑、三步杀棋与做活', en: 'Nets, throw-ins, 3-move life & death' }, g8x),
  mkLevel('k5x', '🏆', ['#f857a6', '#ff5858'], 'grade', 'k5', { zh: '5级冲刺', en: '5 kyu Mastery' }, { zh: '综合实战考', en: 'Mastery Trial' }, { zh: '5步以上的死活与手筋混合挑战', en: '5+ move mixed life & death and tesuji' }, k5x),

  // Book 2: 手筋专项 · 入门到10级
  mkLevel('tj1', '🍪', ['#ff7e67', '#e84a5f'], 'tesuji1', null, { zh: '第一单元', en: 'Unit 1' }, { zh: '叫吃·抱吃·双吃', en: 'Atari, Hug & Double' }, { zh: '最常用的基础吃子方法', en: 'Essential beginner capturing moves' }, tj1),
  mkLevel('tj2', '🪜', ['#f7971e', '#e65c00'], 'tesuji1', 'tj1', { zh: '第二单元', en: 'Unit 2' }, { zh: '征子与追吃', en: 'Ladders & Chases' }, { zh: '像走楼梯一样把白子吃掉', en: 'Chase white stones step by step' }, tj2),
  mkLevel('tj3', '🕸️', ['#9b6bdf', '#6c3fb5'], 'tesuji1', 'tj1', { zh: '第三单元', en: 'Unit 3' }, { zh: '枷吃入门', en: 'Intro to Nets' }, { zh: '轻轻罩住，让白子无路可逃', en: 'Cast a loose net to trap White' }, tj3),
  mkLevel('tj4', '💥', ['#ff5f85', '#d6336c'], 'tesuji1', 'tj2', { zh: '第四单元', en: 'Unit 4' }, { zh: '扑与倒扑', en: 'Throw-in & Snapback' }, { zh: '先送一子再吃回更多的妙手', en: 'Sacrifice one stone to capture more' }, tj4),
  mkLevel('tj5', '🏃', ['#34b89a', '#185a9d'], 'tesuji1', 'tj2', { zh: '第五单元', en: 'Unit 5' }, { zh: '救子与逃出', en: 'Saving Stones' }, { zh: '长出逃跑、吃子救子', en: 'Extend or counter-capture to escape' }, tj5),
  mkLevel('tj6', '📐', ['#667eea', '#764ba2'], 'tesuji1', 'tj3', { zh: '第六单元', en: 'Unit 6' }, { zh: '边角吃子', en: 'Edge Captures' }, { zh: '利用一路、二路边线吃子', en: 'Use the first and second lines to capture' }, tj6),
  mkLevel('tj7', '🌟', ['#f09819', '#d35400'], 'tesuji1', 'tj4', { zh: '第七单元', en: 'Unit 7' }, { zh: '10级手筋综合', en: '10 kyu Tesuji Mix' }, { zh: '混合练习，检验入门~10级手筋', en: 'Mixed beginner to 10 kyu tesuji review' }, tj7),

  // Book 3: 手筋与对杀 · 10级到5级
  mkLevel('ta1', '⚡', ['#1fa2ff', '#1270d4'], 'tesuji2', null, { zh: '第一单元', en: 'Unit 1' }, { zh: '长征与连续追吃', en: 'Long Ladders' }, { zh: '7~15步连续计算的追吃手筋', en: '7–15 move tactical ladders & chases' }, ta1),
  mkLevel('ta2', '🎭', ['#b74de8', '#d9468f'], 'tesuji2', 'ta1', { zh: '第二单元', en: 'Unit 2' }, { zh: '弃子与倒扑进阶', en: 'Sacrifice Mastery' }, { zh: '更巧妙的扑、倒扑与弃子', en: 'Tricky throw-ins & sacrifices' }, ta2),
  mkLevel('ta3', '🕸️', ['#3b9ae1', '#5a67d8'], 'tesuji2', 'ta1', { zh: '第三单元', en: 'Unit 3' }, { zh: '枷吃进阶', en: 'Advanced Nets' }, { zh: '多子枷吃与封锁出路', en: 'Trapping stones with clever nets' }, ta3),
  mkLevel('ta4', '🗡️', ['#e85d9e', '#d63447'], 'tesuji2', 'ta2', { zh: '第四单元', en: 'Unit 4' }, { zh: '边角妙手进阶', en: 'Edge Tesuji II' }, { zh: '边上低位的多步吃子计算', en: 'Multi-step captures along the edge' }, ta4),
  mkLevel('ta5', '🛡️', ['#2bb3a3', '#1d6fa3'], 'tesuji2', 'ta2', { zh: '第五单元', en: 'Unit 5' }, { zh: '巧逃与反杀', en: 'Clever Escapes' }, { zh: '绝境求生与反击逃出', en: 'Escape tight spots and counter-attack' }, ta5),
  mkLevel('ds1', '⚔️', ['#ff5858', '#e66c19'], 'tesuji2', null, { zh: '第六单元', en: 'Unit 6' }, { zh: '对杀 · 紧气与破眼', en: 'Capture Races' }, { zh: '先紧外气、公气、破眼对杀', en: 'Outside liberties, shared liberties, eye breaks' }, ds1),
  mkLevel('ds2', '🏅', ['#8e2de2', '#4a00e0'], 'tesuji2', 'ds1', { zh: '第七单元', en: 'Unit 7' }, { zh: '5级实战综合', en: '5 kyu Battle Mix' }, { zh: '对杀与中级手筋混合挑战', en: 'Mixed capture races and 5 kyu tesuji' }, ds2),

  // Book 4: 死活专项 · 入门到5级
  mkLevel('sh1', '🎯', ['#ff6b81', '#d6336c'], 'life', null, { zh: '第一单元', en: 'Unit 1' }, { zh: '一步杀棋 · 角部', en: '1-Move Corner Kill' }, { zh: '一眼看穿角上白棋的要害', en: 'Spot the corner vital point in 1 move' }, sh1),
  mkLevel('sh2', '🏹', ['#8b72d9', '#5b42b8'], 'life', 'sh1', { zh: '第二单元', en: 'Unit 2' }, { zh: '一步杀棋 · 边上', en: '1-Move Side Kill' }, { zh: '边上眼形的点眼与破眼', en: 'Destroy side eyes in 1 move' }, sh2),
  mkLevel('sh3', '🌱', ['#39b980', '#1e845c'], 'life', null, { zh: '第三单元', en: 'Unit 3' }, { zh: '一步做活 · 角与边', en: '1-Move Living' }, { zh: '占住要点，一步做出两只眼', en: 'Make two eyes in 1 move' }, sh3),
  mkLevel('sh4', '🔥', ['#f8577b', '#e67e22'], 'life', 'sh1', { zh: '第四单元', en: 'Unit 4' }, { zh: '三步杀棋 · 角部', en: '3-Move Corner Kill' }, { zh: '先缩小眼位还是先点眼？', en: 'Reduce first or place first in the corner?' }, sh4),
  mkLevel('sh5', '⚡', ['#e8902a', '#d34817'], 'life', 'sh2', { zh: '第五单元', en: 'Unit 5' }, { zh: '三步杀棋 · 边上', en: '3-Move Side Kill' }, { zh: '边上二、三线的三步净杀', en: '3-move side kills on lines 2 & 3' }, sh5),
  mkLevel('sh6', '🛡️', ['#2fb49a', '#1b7a68'], 'life', 'sh3', { zh: '第六单元', en: 'Unit 6' }, { zh: '三步做活 · 角与边', en: '3-Move Living' }, { zh: '挡住扩眼、巧妙做活', en: 'Block, widen, and live in 3 moves' }, sh6),
  mkLevel('sh7', '💎', ['#9b6bdf', '#673ab7'], 'life', 'sh4', { zh: '第七单元', en: 'Unit 7' }, { zh: '扑杀与吃子做活', en: 'Throw-ins & Captures' }, { zh: '用扑杀破眼、吃子做活', en: 'Throw-in kills and capturing to live' }, sh7),
  mkLevel('sh8', '🧠', ['#5c73e6', '#673ab7'], 'life', 'sh5', { zh: '第八单元', en: 'Unit 8' }, { zh: '深度计算 · 五步杀', en: '5+ Move Killing' }, { zh: '需要连续计算5~9步的杀棋', en: 'Deep 5–9 move killing sequences' }, sh8),
  mkLevel('sh9', '🐉', ['#1e88e5', '#1565c0'], 'life', 'sh6', { zh: '第九单元', en: 'Unit 9' }, { zh: '深度计算 · 五步活', en: '5+ Move Living' }, { zh: '需要连续计算5~9步的做活', en: 'Deep 5–9 move living sequences' }, sh9),
  mkLevel('sh10', '👑', ['#e53978', '#c62828'], 'life', 'sh8', { zh: '第十单元', en: 'Unit 10' }, { zh: '5级死活总复习', en: '5 kyu L&D Mastery' }, { zh: '5级水平高难度死活总考验', en: 'Final 5 kyu life & death challenge' }, sh10)
];

print('/* 四册专项训练大题库 (generated by tools/select.js, verified by tools/verify.sh) */');
print('window.GO_LEVELS = window.GO_LEVELS.concat([');
levels.forEach(function (lv, li) {
  var hdr = { id: lv.id, emoji: lv.emoji, color: lv.color, book: lv.book, requires: lv.requires, rank: lv.rank, name: lv.name, desc: lv.desc };
  var s = JSON.stringify(hdr);
  print(s.slice(0, -1) + ',"problems":[');
  lv.problems.forEach(function (p, pi) { print(' ' + JSON.stringify(p) + (pi + 1 < lv.problems.length ? ',' : '')); });
  print(']}' + (li + 1 < levels.length ? ',' : ''));
});
print(']);');
