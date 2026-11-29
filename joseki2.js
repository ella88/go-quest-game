/* 定式专项拓展题库 · 40 additional Joseki (Beginner -> 3-4 Dan Contextual Whole-Board Joseki)
 * Appends to window.GO_JOSEKI & window.GO_JOSEKI_TIERS (loaded after joseki.js).
 * Preserves all j01..j32 IDs for save compatibility.
 *
 * Contextual joseki (tier 't5', 3-4 Dan) include `context: [[r, c, color], ...]` (pre-placed
 * surrounding stones in canonical corner coordinates [0..18, 0..18], rendered without move numbers)
 * so players practice choosing the RIGHT joseki & direction to coordinate with the whole board!
 */
(function (root) {
  'use strict';
  if (!root.GO_JOSEKI || !root.GO_JOSEKI_TIERS) return;

  root.GO_JOSEKI_TIERS.push({
    id: 't5', emoji: '👑', color: ['#f59e0b', '#b45309'],
    zh: '全局配合 · 3~4段', en: 'Whole-Board · 3–4 dan',
    dzh: '结合外围厚势、引征与半盘残局，选对定式方向与呼应！',
    den: 'Choose the right joseki & direction to coordinate with the whole board!'
  });

  function alt(list) {
    return list.map(function (m, i) {
      if (m.length === 5) return m;
      return [m[0], m[1], (i % 2) + 1, m[2], m[3]];
    });
  }

  var MORE = [
    /* ================= Tier 1 (+6 -> 14 total) ================= */
    {
      id: 'j33', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 单关应', en: '4-4 · One-Space Jump Response' },
      desc: { zh: '面对小飞挂，黑棋一间跳守角，棋形厚实，不给白棋轻松点三三的机会。', en: 'Black answers the 4-4 approach with a solid one-space jump to stay thick.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [5,3, '黑一间跳应，兼顾角与中腹', 'Black plays a solid one-space jump'],
        [2,7, '白二间拆边，稳妥做活', 'White makes a two-space base on the side'],
        [2,2, '黑三三补角或脱先，角地安全', 'Black secures the corner cleanly'],
        [4,5, '白跳出，防止被黑棋压低', 'White jumps out to keep active']
      ])
    },
    {
      id: 'j34', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 大飞应', en: '4-4 · Large Knight Response' },
      desc: { zh: '黑大飞守角速度最快，白点三三后双方简明定形。', en: 'Fast large-knight defense on 4-4, followed by a clean 3-3 settlement.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [6,2, '黑大飞应，迅速扩张边上阵地', 'Black answers with a fast large-knight move'],
        [2,2, '白点三三，检验大飞的空隙', 'White invades 3-3'],
        [2,3, '黑挡在挂角子一侧', 'Black blocks on the approach side'],
        [3,2, '白冲出', 'White pushes'],
        [4,2, '黑长，连接大飞子', 'Black extends toward the large-knight stone'],
        [4,1, '白二路扳活角', 'White hanes on the 2nd line'],
        [4,3, '黑长出保厚，外势漂亮', 'Black extends solidly outside'],
        [5,1, '白二路长，角上净活', 'White extends to live cleanly']
      ])
    },
    {
      id: 'j35', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位二间低夹 · 简明型', en: '4-4 · Two-Space Low Pincer (Simple)' },
      desc: { zh: '比一间夹更宽的二间低夹：白棋跳出，双方和平发展。', en: 'A calmer two-space low pincer: White jumps out and both sides settle.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,8, '黑二间低夹，位置舒展', 'Black plays a two-space low pincer'],
        [4,5, '白一间跳出头，绝不被动', 'White jumps out cleanly'],
        [5,2, '黑小飞守角，稳住角地', 'Black secures the corner with a knight\'s move'],
        [4,7, '白飞压，顺势扩张中腹', 'White develops smoothly into the center']
      ])
    },
    {
      id: 'j36', tier: 't1', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 小尖应', en: '3-4 · Diagonal (Kosumi) Response' },
      desc: { zh: '最坚固的小目应手：小尖几乎没有破绽，初学者最容易掌握！', en: 'The sturdiest 3-4 response: a diagonal move with almost no weaknesses.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [3,4, '黑小尖/一间稳固角部', 'Black defends solidly'],
        [6,2, '白二间拆边，建立根据地', 'White extends two spaces for a base'],
        [2,5, '黑顺势拆边，角边兼收', 'Black completes a nice corner & side'],
        [4,4, '白补强中腹，双方平稳', 'White reinforces toward the center']
      ])
    },
    {
      id: 'j37', tier: 't1', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 大飞应', en: '3-4 · Large Knight Response' },
      desc: { zh: '黑棋大飞守角兼顾拆边，步调轻快。', en: 'A fast large-knight response to the 3-4 approach.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [2,6, '黑大飞守角，迅速占领边路', 'Black answers with a wide large-knight move'],
        [6,2, '白拆边做根据地', 'White makes a side base'],
        [3,2, '黑尖顶，巩固三三角地', 'Black secures the 3-3 corner area'],
        [4,3, '白虎补，形状工整', 'White forms a solid tiger\'s mouth'],
        [2,2, '黑补角，实地满满', 'Black locks in the corner territory']
      ])
    },
    {
      id: 'j38', tier: 't1', group: 'other', setup: 2,
      name: { zh: '三三一间挂 · 平和定式', en: '3-3 · Peaceful Approach' },
      desc: { zh: '白棋高位逼住三三，黑棋沿边拆出，简明易懂。', en: 'White caps 3-3 gently while Black settles along the side.' },
      moves: alt([
        [2,2, '黑占三三', 'Black opens at 3-3'],
        [4,3, '白高位挂角', 'White approaches high'],
        [2,5, '黑二间拆，迅速扩大边角', 'Black extends two spaces along the side'],
        [4,1, '白二路逼住另一边', 'White presses the other side low'],
        [3,2, '黑长起，连接稳固', 'Black stands up solidly'],
        [5,2, '白退一步，守住边路', 'White pulls back cleanly']
      ])
    },

    /* ================= Tier 2 (+6 -> 14 total) ================= */
    {
      id: 'j39', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 托连扳', en: '4-4 · Attach & Double Hane' },
      desc: { zh: '托退定式的积极变化：黑棋托后反扳，考验双方对断点的计算！', en: 'Active attach-and-hane fighting around the 4-4 corner.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,4, '黑托，贴住白子', 'Black attaches underneath'],
        [3,4, '白扳起', 'White hanes on top'],
        [2,3, '黑退', 'Black pulls back'],
        [3,5, '白粘补断', 'White connects solidly'],
        [1,5, '黑二路立下，准备搜刮', 'Black descends on the 2nd line'],
        [1,6, '白挡住，不让黑棋爬过', 'White blocks along the 2nd line'],
        [1,4, '黑连接角部，角地极大', 'Black connects underneath for huge corner territory'],
        [2,6, '白补厚边路，外势完整', 'White reinforces the outside cleanly']
      ])
    },
    {
      id: 'j40', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位一间高夹 · 进三三定式', en: '4-4 · One-Space High Pincer & 3-3' },
      desc: { zh: '面对星位一间高夹，白棋直接点三三取角是最稳健的选择。', en: 'Against a tight one-space high pincer, sliding into 3-3 is the cleanest answer.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,7, '黑一间高夹', 'Black plays a one-space high pincer'],
        [2,2, '白直接点三三', 'White invades 3-3 immediately'],
        [2,3, '黑挡在配合高夹的一侧', 'Black blocks toward the pincer'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘活角', 'White connects to live'],
        [5,2, '黑虎补，形成壮观外势', 'Black makes a tiger\'s mouth for huge influence']
      ])
    },
    {
      id: 'j41', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目高挂 · 一间低夹进三三', en: '3-4 High Approach · Low Pincer' },
      desc: { zh: '面对小目高挂，黑棋一间低夹反击，白棋进三三取角。', en: 'Black pincers the high approach low; White takes the 3-3 corner.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [6,2, '黑一间低夹，积极进攻', 'Black plays a one-space low pincer'],
        [2,2, '白点三三转换', 'White dives into 3-3'],
        [3,2, '黑挡，把白棋压在角里', 'Black blocks on the outside'],
        [2,1, '白二路扳', 'White hanes on the 2nd line'],
        [3,3, '黑粘上，棋形厚实', 'Black connects solidly'],
        [1,3, '白二路立活角', 'White descends to live in the corner'],
        [2,5, '黑拆边，上边阵地开阔', 'Black extends nicely along the top']
      ])
    },
    {
      id: 'j42', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目高挂 · 二间高夹', en: '3-4 High Approach · Two-Space High Pincer' },
      desc: { zh: '二间高夹速度轻快，白棋三三进角，黑棋外势连片。', en: 'Two-space high pincer against the 3-4 high approach.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [7,3, '黑二间高夹，局面宽广', 'Black plays a two-space high pincer'],
        [2,2, '白进三三，实惠取角', 'White takes the 3-3 corner'],
        [3,2, '黑挡', 'Black blocks'],
        [2,1, '白二路爬', 'White crawls on the 2nd line'],
        [3,3, '黑粘补强', 'Black connects firmly'],
        [1,3, '白补活角部', 'White lives cleanly in the corner'],
        [2,5, '黑占据上边要点', 'Black takes the key top-side extension'],
        [5,4, '白飞出中腹，防止被封锁', 'White jumps into the center']
      ])
    },
    {
      id: 'j43', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 一间高夹', en: '3-4 · One-Space High Pincer' },
      desc: { zh: '一间高夹比低夹更重视中腹外势，白棋进三三活角。', en: 'One-space high pincer emphasizes center influence over the side.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [6,3, '黑一间高夹，意在中腹！', 'Black plays a one-space high pincer!'],
        [2,2, '白点三三取角', 'White invades 3-3'],
        [3,2, '黑挡', 'Black blocks'],
        [2,1, '白爬', 'White crawls'],
        [3,3, '黑粘，厚势与高夹子遥相呼应', 'Black connects, linking with the high pincer'],
        [1,3, '白活角', 'White settles the corner'],
        [2,5, '黑压住上边，外势壮观', 'Black claims the top side']
      ])
    },
    {
      id: 'j44', tier: 't2', group: 'other', setup: 2,
      name: { zh: '目外高挂 · 简明定式', en: '3-5 · High Approach Joseki' },
      desc: { zh: '面对目外，白棋高挂星位附近，黑棋稳健取角。', en: 'Against 3-5, White approaches high and Black takes the corner solidly.' },
      moves: alt([
        [2,4, '黑占目外', 'Black opens at 3-5'],
        [4,3, '白高挂，限制黑棋向边发展', 'White approaches high'],
        [2,2, '黑守三三，先稳角地', 'Black takes 3-3 to secure the corner'],
        [4,5, '白拆边成势', 'White extends toward the center/side'],
        [3,2, '黑长，扩张左边角地', 'Black extends to enlarge the corner'],
        [5,2, '白逼住左边，两分', 'White blocks along the side — even']
      ])
    },

    /* ================= Tier 3 (+6 -> 14 total) ================= */
    {
      id: 'j45', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位三间低夹 · 进三三定式', en: '4-4 · Three-Space Low Pincer' },
      desc: { zh: '段位常用的宽夹（三间低夹）：边上效率极高！', en: 'Wide three-space low pincer for maximum side efficiency.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,9, '黑三间低夹，大局观极佳', 'Black plays a wide three-space low pincer'],
        [2,2, '白点三三取角', 'White invades 3-3'],
        [2,3, '黑挡在配合三间夹的一边', 'Black blocks toward the pincer'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '黑长出保厚，外势连接大场', 'Black extends cleanly'],
        [5,1, '白二路长活角', 'White extends to live'],
        [6,2, '黑压低外势，布局开阔', 'Black reinforces the outside wall']
      ])
    },
    {
      id: 'j46', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位点三三 · 外侧拐长型', en: '4-4 · 3-3 Turn & Clamp' },
      desc: { zh: '黑棋二路挡爬后外侧拐住，严厉封锁白棋角部。', en: 'Black turns on the outside after the 3-3 invasion to keep White completely sealed.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘', 'White connects'],
        [5,2, '黑虎补', 'Black makes a tiger\'s mouth'],
        [1,3, '白二路立下收角', 'White descends on the 2nd line'],
        [1,4, '黑挡住，先手压缩角地', 'Black blocks to squeeze White\'s corner'],
        [2,4, '白顶一下防断', 'White reinforces the cut'],
        [2,5, '黑扳封锁，外势铁桶一般！', 'Black seals White in completely!']
      ])
    },
    {
      id: 'j47', tier: 't3', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 反夹战斗定式', en: '3-4 · Counter-Pincer Fight' },
      desc: { zh: '黑棋一间低夹后，白棋不进角而选择反夹黑子，双方对攻！', en: 'White counter-pincers Black\'s low pincer for an immediate tactical fight!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [6,2, '黑一间低夹', 'Black plays a one-space low pincer'],
        [8,2, '白反夹黑子，以攻代守！', 'White counter-pincers boldly!'],
        [4,4, '黑跳出，同时压迫两块白棋', 'Black jumps out to pressure both stones'],
        [2,2, '白趁机点三三活角', 'White dives into 3-3'],
        [3,2, '黑挡住外侧', 'Black blocks outside'],
        [2,1, '白二路爬', 'White crawls'],
        [3,3, '黑粘厚，准备攻击边上白子', 'Black connects thickly for the fight'],
        [1,3, '白角部先活', 'White settles the corner']
      ])
    },
    {
      id: 'j48', tier: 't3', group: 'enclosure', setup: 3,
      name: { zh: '大飞守角 · 三三侵入定式', en: '3-4 Large Enclosure · 3-3 Invasion' },
      desc: { zh: '小目大飞守角空间大但角上有隙，白棋点三三考较应对！', en: 'A large-knight enclosure leaves aji at 3-3 — learn the exact defense!' },
      moves: [
        [2,3,1, '黑占小目', 'Black takes 3-4'],
        [2,6,1, '黑已大飞守角', 'Black already has a large-knight enclosure'],
        [2,2,2, '白点三三，瞄着角上空隙！', 'White invades 3-3!'],
        [3,2,1, '黑挡在外面', 'Black blocks outside'],
        [2,1,2, '白二路扳', 'White hanes on the 2nd line'],
        [3,1,1, '黑反扳', 'Black counter-hanes'],
        [1,2,2, '白立下扩大角部眼位', 'White descends to make eyes'],
        [4,2,1, '黑长出补强外势', 'Black extends to stay thick'],
        [1,4,2, '白二路飞出，利用大飞缺口联络！', 'White slides under the large-knight gap!'],
        [2,4,1, '黑顶住阻止白棋做大', 'Black blocks on top'],
        [1,3,2, '白粘回，角部活棋', 'White connects back and lives']
      ]
    },
    {
      id: 'j49', tier: 't3', group: 'other', setup: 2,
      name: { zh: '高目小目挂 · 内托定式', en: '4-5 Takamoku · 3-4 Approach' },
      desc: { zh: '对方下高目时，挂在小目位置试探，双方自然展开中盘战斗。', en: 'Approaching the 4-5 stone at 3-4 for active territorial play.' },
      moves: alt([
        [3,4, '黑占高目', 'Black opens at 4-5'],
        [2,3, '白小目挂角', 'White approaches at 3-4'],
        [3,3, '黑靠压，防止白棋轻松占角', 'Black attaches on top'],
        [2,2, '白退入三三，确保角地', 'White pulls back into 3-3'],
        [3,2, '黑扳，顺势封锁', 'Black hanes'],
        [2,4, '白反扳/贴出争势', 'White pushes along the 3rd line'],
        [4,2, '黑长出加固外势', 'Black extends outside'],
        [1,3, '白补活角部', 'White settles the corner cleanly']
      ])
    },
    {
      id: 'j50', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位二间低夹 · 反点三三', en: '4-4 · Two-Space Low Pincer & 3-3' },
      desc: { zh: '面对星位二间低夹，白棋反点三三转换成实地，黑棋外势与边子完美配合。', en: 'White slides to 3-3 against the two-space low pincer; Black builds a huge wall.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,8, '黑二间低夹', 'Black plays a two-space low pincer'],
        [2,2, '白点三三取角', 'White invades 3-3'],
        [2,3, '黑挡在夹击方向', 'Black blocks toward the pincer'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '黑现代AI长出，不留断点', 'Black extends cleanly (modern AI style)'],
        [5,1, '白二路长活角', 'White extends to live'],
        [6,2, '黑补厚外势，局面大好', 'Black completes a thick outside wall']
      ])
    },

    /* ================= Tier 4 (+6 -> 14 total) ================= */
    {
      id: 'j51', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目高挂 · 外靠雪崩前奏', en: '3-4 High Approach · Outside Attach' },
      desc: { zh: '高段名局常客：白高挂后黑外靠压迫，进入复杂的扭断变化前奏！', en: 'Gateway to the famous Avalanche (Nadaare): Black attaches outside!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,3, '黑靠外侧，主动挑起激战！', 'Black attaches outside to start a sharp fight!'],
        [3,4, '白扳，寸土不让', 'White hanes aggressively'],
        [4,2, '黑三路尖，反夹白挂角子！', 'Black pushes underneath at the 3rd line!'],
        [4,4, '白长出，保持外头联络', 'White extends outside'],
        [2,4, '黑扳头，强力反击！', 'Black hanes at the head!'],
        [3,5, '白长出，准备战斗', 'White extends into the center'],
        [2,5, '黑再长，保住角与上边', 'Black extends along the 3rd line'],
        [5,2, '白退守边路，局面激烈两分', 'White defends the side — sharp balance']
      ])
    },
    {
      id: 'j52', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小雪崩简明定式', en: 'Small Avalanche (Simplified)' },
      desc: { zh: '鼎鼎大名的小雪崩定式简明型：高段棋手必背的经典战斗形！', en: 'The famous Small Avalanche joseki (clean dan-level continuation)!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,3, '黑外靠', 'Black attaches outside'],
        [3,4, '白扳', 'White hanes'],
        [4,2, '黑三路尖（雪崩起手！）', 'Black wedges underneath (Avalanche start!)'],
        [2,4, '白强硬反扳角部！', 'White counter-hanes sharply!'],
        [3,2, '黑长，紧住白棋气数', 'Black extends to tighten White\'s liberties'],
        [4,4, '白粘补外侧断点', 'White connects outside'],
        [2,5, '黑扳起反攻', 'Black hanes to fight back'],
        [5,2, '白贴出逃生，展开大对攻！', 'White pushes out on the side — intense fight!']
      ])
    },
    {
      id: 'j53', tier: 't4', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · AI 尖冲转换', en: '4-4 · AI Shoulder/Push Variation' },
      desc: { zh: '高段AI流行下法：白棋在星位小飞挂后抢占边路要点，黑棋强势取势。', en: 'Modern high-dan AI variation after the 4-4 knight approach.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,5, '黑尖顶', 'Black kicks'],
        [3,6, '白立起', 'White stands up'],
        [2,6, '黑二路/三路反扳，强硬求战！', 'Black hanes aggressively on the side!'],
        [4,6, '白外侧挡，准备切断黑子', 'White blocks outside'],
        [2,7, '黑长，继续压缩白棋', 'Black extends along the 3rd line'],
        [4,5, '白反扳，外势雄厚', 'White counter-hanes to build a wall'],
        [3,7, '黑粘补断点', 'Black connects solidly'],
        [2,3, '白趁机碰角，展现高段手筋！', 'White probes the corner — dan-level timing!']
      ])
    },
    {
      id: 'j54', tier: 't4', group: 'enclosure', setup: 3,
      name: { zh: '无忧角 · 一间夹攻破阵', en: '3-4 Enclosure · Pincer Pressure' },
      desc: { zh: '面对稳固的小目无忧角，高段常用外侧逼迫+肩冲压缩黑阵。', en: 'Pressuring the solid 3-4 knight\'s enclosure from the outside.' },
      moves: [
        [2,3,1, '黑占小目', 'Black takes 3-4'],
        [2,5,1, '黑已小飞守成无忧角', 'Black already has a knight\'s enclosure'],
        [4,2,2, '白小飞逼近无忧角', 'White approaches the enclosure'],
        [3,2,1, '黑顶住，不让白棋轻松进角', 'Black blocks firmly on the 3rd line'],
        [4,3,2, '白长起，压迫黑角', 'White stands up strongly'],
        [3,3,1, '黑扳，反击白子！', 'Black hanes to resist!'],
        [4,4,2, '白长出，保持厚实', 'White extends outside'],
        [2,2,1, '黑补角，实地极为稳固', 'Black locks in the corner'],
        [6,2,2, '白拆边，双方互有收获', 'White makes a clean side base']
      ]
    },
    {
      id: 'j55', tier: 't4', group: 'other', setup: 2,
      name: { zh: '目外大飞挂 · 复杂攻防', en: '3-5 · Large Knight Approach' },
      desc: { zh: '针对目外的大飞挂：白棋灵动取角，黑棋外势压迫。', en: 'Fast large-knight approach against 3-5 with sharp corner fighting.' },
      moves: alt([
        [2,4, '黑占目外', 'Black opens at 3-5'],
        [4,2, '白大飞挂角', 'White plays a large-knight approach'],
        [2,2, '黑先占三三，守住角地要害', 'Black takes 3-3 first'],
        [4,4, '白飞压，构建中腹厚势', 'White caps toward the center'],
        [3,2, '黑长，扩大左边根据地', 'Black extends to build a strong base'],
        [5,2, '白挡住，限制黑棋下边发展', 'White blocks along the side'],
        [2,6, '黑拆边，角边连成一片', 'Black extends smoothly along the top'],
        [6,3, '白补强，外势厚实', 'White reinforces the outside wall']
      ])
    },
    {
      id: 'j56', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目大飞挂 · 夹击反攻定式', en: '3-4 Large Approach · Pincer Fight' },
      desc: { zh: '白大飞挂角速度虽快，但留有弱点，黑棋果断靠夹反击！', en: 'Punishing the fast large-knight approach with an immediate pincer.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [5,2, '白大飞挂角', 'White plays a large-knight approach'],
        [7,2, '黑一间低夹，主动攻击！', 'Black plays an aggressive one-space pincer!'],
        [2,2, '白进三三求活', 'White dives into 3-3'],
        [3,2, '黑挡在外面', 'Black blocks outside'],
        [2,1, '白二路爬', 'White crawls on the 2nd line'],
        [3,3, '黑粘补强', 'Black connects solidly'],
        [1,3, '白补活角部', 'White lives in the corner'],
        [5,3, '黑飞镇外子，展开全局进攻！', 'Black caps the side stone to launch an attack!'],
        [5,4, '白跳出逃生', 'White jumps out to escape']
      ])
    },

    /* ================= Tier 5 (NEW!): 全局配合与残局定式 · 3~4段 (16 exercises!) ================= */
    {
      id: 'j57', tier: 't5', group: 'star', setup: 2,
      context: [[3,15,1], [5,16,1], [3,9,1]],
      name: { zh: '全局呼应① · 点三三挡大模样方向', en: 'Whole-Board ① · Block Toward Your Moyo' },
      desc: { zh: '【3~4段关键】上边已有己方星位与守角形成大模样，白点三三时必须挡在上边方向，让外势连成一片！', en: 'Black already has a top-side moyo! When White invades 3-3, block on the TOP side to connect your wall!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [3,2, '黑必须挡在左边/下边，把外势面向己方上边大模样！', 'Block so your outside wall faces your top-side stones!'],
        [2,3, '白冲出', 'White pushes'],
        [2,4, '黑长，外势与上边黑阵完美呼应！', 'Black extends — linking smoothly with the top-side moyo!'],
        [1,4, '白二路扳', 'White hanes on the 2nd line'],
        [1,5, '黑反扳封锁', 'Black counter-hanes to seal White in'],
        [1,3, '白粘活角', 'White connects to live'],
        [2,5, '黑虎补，上边形成滔天大模样！', 'Black forms a tiger\'s mouth — giant connected moyo!']
      ])
    },
    {
      id: 'j58', tier: 't5', group: 'star', setup: 2,
      context: [[15,3,1], [13,2,1], [9,3,1]],
      name: { zh: '全局呼应② · 侧翼厚势配合挡方向', en: 'Whole-Board ② · Side Wall Coordination' },
      desc: { zh: '【3~4段关键】右侧边线已有己方阵势（三连星呼应），白点三三时挡在右侧方向，构建超级边模样！', en: 'Your stones already control the side! Block to connect your new wall with the side formation.' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡在上方，把外势顺势朝向右侧己方阵地！', 'Block on top so the outside wall builds toward your side stones!'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长，与右侧黑子遥相呼应！', 'Black extends toward your friendly side formation!'],
        [4,1, '白二路扳', 'White hanes'],
        [4,3, '黑现代AI长出，绝不给白棋反击借口', 'Black extends cleanly with zero weak cuts'],
        [5,1, '白二路长活角', 'White extends to live'],
        [6,2, '黑立稳外势，右侧边阵连成一片！', 'Black completes a towering side moyo!']
      ])
    },
    {
      id: 'j59', tier: 't5', group: 'star', setup: 2,
      context: [[3,11,1], [4,12,1], [3,15,2]],
      name: { zh: '全局呼应③ · 已有接应子果断夹击', en: 'Whole-Board ③ · Pincer With Friendly Support' },
      desc: { zh: '【残局呼应】上边远处已有己方两颗厚子接应，白小飞挂角时果断一间低夹，把白子夹在中间猛攻！', en: 'You already have strong support nearby on the top side — pincer immediately to trap White!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,5, '白小飞挂角，正好撞进黑棋火力网', 'White approaches right toward Black\'s support'],
        [2,7, '黑果断一间低夹！借上边黑子接应左右夹攻', 'Sharp one-space pincer, backed up by your top stones!'],
        [2,2, '白见势不妙，赶紧点三三取角转身', 'White sees the danger and switches to 3-3'],
        [2,3, '黑挡在夹击子方向，彻底吞掉上边挂角子', 'Black blocks toward the pincer to swallow the lone white stone'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘活角', 'White lives in the corner'],
        [6,2, '黑补厚，上边白子被孤立成大肥肉！', 'Black secures outside shape — White\'s lone stone is stranded!']
      ])
    },
    {
      id: 'j60', tier: 't5', group: 'star', setup: 2,
      context: [[3,10,2], [4,10,2], [5,10,2]],
      name: { zh: '全局呼应④ · 对方厚势前简明取角', en: 'Whole-Board ④ · Avoid Fighting Near Enemy Wall' },
      desc: { zh: '【3~4段大局】上边已经有白棋三子铁壁！这时绝不能夹击，用「托退定式」简明拿角地、不给白厚势发威！', en: 'White already has a solid wall on top! Don\'t pincer — use Attach & Extend to take safe corner territory!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,5, '白小飞挂角，企图借助厚势扩张', 'White approaches to connect with the wall'],
        [2,4, '黑冷静托在下面！对方厚势前绝不恋战，先拿实地', 'Attach calmly underneath — take safe territory near an enemy wall!'],
        [3,4, '白扳起', 'White hanes'],
        [2,3, '黑退，简明安定角地', 'Black pulls back cleanly'],
        [3,5, '白粘补，虽然外势厚但已与原厚势重复！', 'White connects — overconcentrated with the existing wall!'],
        [1,5, '黑二路立下收官', 'Black descends for extra points'],
        [2,6, '白挡', 'White blocks'],
        [4,2, '黑守角完毕，白棋厚势完全落空！', 'Black settles the corner — White\'s wall has no target!']
      ])
    },
    {
      id: 'j61', tier: 't5', group: 'komoku', setup: 2,
      context: [[10,2,1], [12,3,1], [15,3,1]],
      name: { zh: '全局呼应⑤ · 中国流配置的小目夹击', en: 'Whole-Board ⑤ · Chinese Fuseki Low Pincer' },
      desc: { zh: '【中国流残局】右侧已摆好中国流阵势！白小飞挂小目时，黑棋一间低夹把整条边连成大空！', en: 'With a Chinese-style formation down the side, pincer low to turn the entire side into territory!' },
      moves: alt([
        [2,3, '黑小目', 'Black 3-4'],
        [4,2, '白小飞挂角，试图破坏中国流', 'White approaches to break up the Chinese formation'],
        [6,2, '黑一间低夹！配合中国流高子形成严密包围', 'One-space low pincer linking directly with your Chinese formation!'],
        [2,2, '白只好进三三活角', 'White slides into 3-3'],
        [3,2, '黑挡，继续压缩白棋', 'Black blocks'],
        [2,1, '白二路爬', 'White crawls'],
        [3,3, '黑粘厚，外面全部成为黑棋势力圈', 'Black connects solidly'],
        [1,3, '白补活角部', 'White lives in the corner'],
        [2,5, '黑占上边，全局步调完美！', 'Black expands on top — ideal coordination!']
      ])
    },
    {
      id: 'j62', tier: 't5', group: 'komoku', setup: 2,
      context: [[10,3,2], [11,3,2], [15,3,2]],
      name: { zh: '全局呼应⑥ · 面对敌阵的稳健守角', en: 'Whole-Board ⑥ · Calm Defense vs Enemy Side' },
      desc: { zh: '【残局判断】右侧全是白棋厚子！白小飞挂小目时，黑棋绝不能夹击，用「小飞应」稳稳守住角地！', en: 'White already dominates the side! Never pincer into enemy strength — defend calmly with a knight\'s move.' },
      moves: alt([
        [2,3, '黑小目', 'Black 3-4'],
        [4,2, '白小飞挂角，背靠己方强援', 'White approaches backed by strong side stones'],
        [2,5, '黑冷静小飞守角！避开白棋强势区，稳占上边大空', 'Calm knight\'s enclosure — stay away from White\'s strength!'],
        [6,2, '白拆边连成一片', 'White links up on the side'],
        [3,2, '黑尖顶压缩，保持先手味道', 'Black probes cleanly'],
        [4,3, '白虎补', 'White responds solidly'],
        [2,2, '黑补角，实地牢不可破！', 'Black locks in a rock-solid corner!']
      ])
    },
    {
      id: 'j63', tier: 't5', group: 'star', setup: 2,
      context: [[15,15,1], [14,14,1]],
      name: { zh: '全局呼应⑦ · 征子有利时的强硬反击', en: 'Whole-Board ⑦ · Favorable Ladder Attack' },
      desc: { zh: '【引征判断】对角线上有己方引征子！星位点三三走双扳后，借有利征子大胆外侧虎口压制！', en: 'Your stones on the opposite diagonal make the ladder favorable — play boldly with the tiger\'s mouth!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘', 'White connects'],
        [4,3, '黑虎口压制！因为对角征子有利，白棋不敢乱冲断', 'Tiger\'s mouth! With a favorable ladder on the diagonal, White can\'t cut freely!'],
        [5,2, '白强行冲出测试黑棋', 'White tests by pushing out'],
        [5,3, '黑果断长出压迫！外势直通对角黑子', 'Black extends firmly — connecting influence across the board!'],
        [6,2, '白再长', 'White extends'],
        [6,3, '黑继续压长，气势如虹！', 'Black presses again — commanding whole-board wall!']
      ])
    },
    {
      id: 'j64', tier: 't5', group: 'star', setup: 2,
      context: [[15,15,2], [13,13,2]],
      name: { zh: '全局呼应⑧ · 征子不利改走二路长', en: 'Whole-Board ⑧ · Unfavorable Ladder -> Clean Extension' },
      desc: { zh: '【引征判断】对角线上全是白棋引征子！点三三时绝不能留征子断点，必须改走现代AI「直接长出」！', en: 'White owns the opposite diagonal (ladder breaker)! Avoid cuts — play the solid modern AI extension!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '关键！因对角有白引征子，黑直接长出，消除所有征子隐患！', 'Crucial! With White\'s ladder-breaker on the diagonal, extend cleanly with zero cuts!'],
        [5,1, '白二路长', 'White extends on the 2nd line'],
        [6,1, '黑立下封锁', 'Black blocks cleanly'],
        [2,4, '白补角', 'White settles'],
        [1,3, '黑二路扳收束，全局无懈可击！', 'Black squeezes cleanly — zero weaknesses!']
      ])
    },
    {
      id: 'j65', tier: 't5', group: 'komoku', setup: 2,
      context: [[3,12,1], [3,15,1], [5,16,1]],
      name: { zh: '全局呼应⑨ · 高挂托退配合上边模样', en: 'Whole-Board ⑨ · Attach-Extend Into Top Moyo' },
      desc: { zh: '【半盘布局】上边已有黑棋小飞守角与拆边，面对白一间高挂，黑走托退定式把上边连成巨空！', en: 'Your top-side enclosure awaits! Play Attach & Extend against the high approach to unify the entire top!' },
      moves: alt([
        [2,3, '黑小目', 'Black 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,2, '黑三路托，准备顺势连回上边', 'Black attaches underneath'],
        [3,3, '白扳', 'White hanes'],
        [2,2, '黑退', 'Black pulls back solidly'],
        [4,2, '白粘补', 'White connects'],
        [2,4, '黑长，直指上边黑阵！', 'Black extends right toward your top-side stones!'],
        [5,3, '白长出取外势', 'White extends outside'],
        [2,5, '黑继续推进，上边连成巨大实地！', 'Black pushes on — huge connected top territory!']
      ])
    },
    {
      id: 'j66', tier: 't5', group: 'komoku', setup: 2,
      context: [[9,6,1], [11,4,1], [14,3,1]],
      name: { zh: '全局呼应⑩ · 配合中腹厚势的高挂外靠', en: 'Whole-Board ⑩ · Outside Attach With Center Power' },
      desc: { zh: '【残局激战】中腹和右侧已有黑棋强大接应！白高挂小目时，黑果断「外靠」挑起雪崩式战斗！', en: 'You dominate the center and side! Attach outside to launch a powerful contact fight!' },
      moves: alt([
        [2,3, '黑小目', 'Black 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,3, '黑靠外侧！有中腹强援在，绝不手软', 'Outside attach! With center backup, fight immediately!'],
        [3,4, '白扳', 'White hanes'],
        [4,2, '黑三路尖，把白子往黑阵里赶！', 'Black wedges underneath, driving White toward your power!'],
        [4,4, '白长出逃生', 'White extends out'],
        [2,4, '黑扳头封锁', 'Black hanes at the head'],
        [3,5, '白长', 'White extends'],
        [2,5, '黑长，角地与战斗双丰收！', 'Black extends — winning both corner and fight!']
      ])
    },
    {
      id: 'j67', tier: 't5', group: 'star', setup: 2,
      context: [[7,6,1], [9,4,1], [12,3,1]],
      name: { zh: '全局呼应⑪ · 靠压构筑中央大模样', en: 'Whole-Board ⑪ · Press to Build Center Moyo' },
      desc: { zh: '【模样经营】中腹与右边已有黑棋外势呼应，白小飞挂星位时，黑用「靠压定式」把中央围成大宇宙流！', en: 'Your stones already control the right and center — press on top to build a cosmic moyo!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,4, '黑从上面靠压！把白子压在三路，黑棋外势朝向中腹大模样', 'Press from above! Keep White low while expanding your huge center moyo!'],
        [2,4, '白三路长取地', 'White extends on the 3rd line'],
        [4,4, '黑再长，中央势力连成一片！', 'Black extends again — linking smoothly with the center!'],
        [2,6, '白连接边路', 'White connects solidly'],
        [5,2, '黑守角，外势与边角浑然一体！', 'Black finishes the corner — seamless cosmic moyo!']
      ])
    },
    {
      id: 'j68', tier: 't5', group: 'enclosure', setup: 3,
      context: [[2,9,2], [4,8,2], [8,2,2]],
      name: { zh: '全局呼应⑫ · 借外援破无忧角', en: 'Whole-Board ⑫ · Invade Enclosure With Outside Help' },
      desc: { zh: '【中盘残局】白棋外围已有夹攻接应，大胆点入黑无忧角三三，考验 3~4 段精细角部活棋定式！', en: 'With White stones already surrounding the area, dive into Black\'s 3-4 enclosure at 3-3!' },
      moves: [
        [2,3,1, '黑小目', 'Black 3-4'],
        [2,5,1, '黑无忧角', 'Black knight\'s enclosure'],
        [2,2,2, '白借外围呼应，果断点三三破角！', 'With outside backup, White invades 3-3!'],
        [3,2,1, '黑挡', 'Black blocks'],
        [2,1,2, '白二路扳', 'White hanes on the 2nd line'],
        [3,1,1, '黑反扳', 'Black counter-hanes'],
        [1,2,2, '白立下确保活角', 'White descends to secure corner life'],
        [4,2,1, '黑长出补强，防止被外围白子包夹', 'Black extends to avoid getting surrounded'],
        [1,3,2, '白粘活！成功破掉黑棋大角！', 'White connects — alive inside Black\'s enclosure!'],
        [1,4,1, '黑扳收官，外围白子威力大增', 'Black blocks — White\'s outside stones shine!']
      ]
    },
    {
      id: 'j69', tier: 't5', group: 'star', setup: 2,
      context: [[3,12,2], [3,15,2], [5,16,2]],
      name: { zh: '全局呼应⑬ · 托角腾挪破白大模样', en: 'Whole-Board ⑬ · 3-4 Sabaki Inside White Moyo' },
      desc: { zh: '【侵分残局】上边白棋有大阵势！黑星位一间高夹后，白棋用「三四托角」轻灵腾挪，不被黑棋吃掉！', en: 'In a tense whole-board fight, White uses the 3-4 attachment for agile sabaki!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,7, '黑一间高夹，阻止白棋连回上边大阵！', 'One-space high pincer to cut White off from the top moyo!'],
        [2,3, '白三四托角，轻灵腾挪！', 'White attaches at 3-4 for agile sabaki!'],
        [2,4, '黑扳', 'Black hanes'],
        [3,4, '白反压制造味道', 'White pushes back for counterplay'],
        [1,4, '黑二路扳保角', 'Black defends on the 2nd line'],
        [4,3, '白长出，保持外头活动', 'White extends outside'],
        [1,5, '黑粘', 'Black connects'],
        [2,6, '白粘回，成功联络上边大阵！', 'White connects back toward the top formation!']
      ])
    },
    {
      id: 'j70', tier: 't5', group: 'komoku', setup: 2,
      context: [[11,2,2], [11,4,2], [15,3,2]],
      name: { zh: '全局呼应⑭ · 一间低夹后飞压出头', en: 'Whole-Board ⑭ · Jump Out to Link With Side Stones' },
      desc: { zh: '【中盘呼应】右侧下方已有白棋大阵，面对黑一间低夹，白棋绝不屈服进角，果断「一间跳出头」反攻黑夹击子！', en: 'White has strong support down the side — don\'t crawl into 3-3! Jump out to counter-attack Black\'s pincer!' },
      moves: alt([
        [2,3, '黑小目', 'Black 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [6,2, '黑一间低夹', 'Black plays a one-space low pincer'],
        [4,4, '白一间跳出头！借下方白阵反攻黑夹击子', 'Jump out cleanly — now Black\'s pincer stone is under fire!'],
        [2,5, '黑先守角', 'Black secures the corner'],
        [6,4, '白跳压黑夹击子，配合下方白阵形成包夹！', 'Cap the pincer stone, linking with your side support!'],
        [3,2, '黑稳固角部', 'Black reinforces the corner'],
        [5,2, '白贴出分断', 'White pushes through'],
        [5,3, '黑扳', 'Black hanes'],
        [5,1, '白二路托渡，黑夹击子陷入苦战！', 'White slides smoothly underneath!']
      ])
    },
    {
      id: 'j71', tier: 't5', group: 'other', setup: 2,
      context: [[10,2,1], [15,3,1], [15,6,1]],
      name: { zh: '全局呼应⑮ · 高目取势连成超级大边', en: 'Whole-Board ⑮ · 4-5 Wall Into Giant Side' },
      desc: { zh: '【大模样全局】右侧和右下角全是黑棋势力！右上角下高目，白点三三时外侧筑墙，把整条右边围成超级大模样！', en: 'With Black owning the entire right side, build a wall from 4-5 to create an unstoppable moyo!' },
      moves: alt([
        [3,4, '黑高目，配合右侧大模样', 'Black 4-5 coordinating with the right side'],
        [2,2, '白点三三取角', 'White takes 3-3'],
        [3,2, '黑外侧挡！让外墙直接面朝右侧黑阵', 'Block outside so your wall faces your right-side formation!'],
        [2,3, '白长', 'White extends'],
        [3,3, '黑压，步步厚实', 'Black pushes'],
        [2,4, '白长', 'White extends'],
        [4,2, '黑长固守右边', 'Black extends down the side'],
        [2,5, '白扳头', 'White hanes'],
        [5,2, '黑拆边，与右侧黑阵连成超级大模样！', 'Black links seamlessly with the entire right side!']
      ])
    },
    {
      id: 'j72', tier: 't5', group: 'star', setup: 2,
      context: [[3,15,1], [2,13,2], [4,11,1], [15,3,1]],
      name: { zh: '全局呼应⑯ · 全盘星位二间高夹总复习', en: 'Whole-Board ⑯ · 4-Dan Whole-Board Mastery' },
      desc: { zh: '【3~4段毕业考】全盘已有激战布局！综合判断大局方向，用二间高夹与现代AI定式把控全局主动权！', en: 'Final 3–4 Dan test! Read the whole board and use the two-space high pincer + modern AI 3-3 to dominate!' },
      moves: alt([
        [3,3, '黑星位', 'Black 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,8, '黑二间高夹！与上边黑子形成绝佳配合，限制白子发展', 'Two-space high pincer — ideal coordination with your top stone!'],
        [2,2, '白点三三取角', 'White invades 3-3'],
        [2,3, '黑挡在配合高夹的一侧', 'Black blocks toward the pincer'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '黑现代AI长出，中腹厚实无比！', 'Modern AI extension — huge center influence!'],
        [5,1, '白二路长活角', 'White extends to live'],
        [6,2, '黑补厚外势，兼顾右侧黑星位！', 'Black links with the lower-right star point too!'],
        [2,4, '白补角，黑棋全局大优！', 'White settles — Black commands the whole board!']
      ])
    }
  ];

  root.GO_JOSEKI = root.GO_JOSEKI.concat(MORE);
})(typeof window !== 'undefined' ? window : this);
