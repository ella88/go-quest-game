/* 定式专项题库 · Joseki Curriculum (Beginner 10k -> 3 Dan)
 * Canonical coordinates [r, c] are 0-indexed from the corner (e.g. [3,3]=4-4星位, [2,2]=3-3三三, [2,3]=3-4小目).
 * Default display puts [0,0] at top-right of 19x19 (br = r, bc = 18 - c), matching classic Chinese Go textbooks,
 * and supports rotating/mirroring into all 4 corners (8 symmetries)!
 *
 * Each entry:
 *   id, tier ('t1'|'t2'|'t3'|'t4'), group ('star'|'komoku'|'enclosure'|'other'),
 *   name: {zh, en}, desc: {zh, en},
 *   setup: number of initial stones placed before the first interactive move (usually 2: corner + approach),
 *   moves: [[r, c, color(1=B,2=W), zhTip, enTip], ...]
 */
(function (root) {
  'use strict';

  var TIERS = [
    { id: 't1', emoji: '🌱', color: ['#39b980', '#1e845c'], zh: '初级必会 · 10~6级', en: 'Beginner · 10–6 kyu', dzh: '星位、小目、三三最基础的 8 个核心定式', den: '8 must-know corner joseki for kyu players' },
    { id: 't2', emoji: '⭐', color: ['#3b8beb', '#0984e3'], zh: '中级核心 · 5~1级', en: 'Intermediate · 5–1 kyu', dzh: 'AI 点三三变招、一间夹击与小目攻防', den: 'Modern 3-3, pincers, and 3-4 fighting joseki' },
    { id: 't3', emoji: '🥋', color: ['#9b6bdf', '#673ab7'], zh: '段位必修 · 1~2段', en: 'Dan Core · 1–2 dan', dzh: '二间高夹、高挂连扳、守角侵分与目外', den: 'High pincers, enclosure invasions & 3-5 joseki' },
    { id: 't4', emoji: '🐉', color: ['#e53978', '#c62828'], zh: '高段进阶 · 2~3段', en: 'High Dan · 2–3 dan', dzh: 'AI 复杂变化、扳断征子、飞压与高目取势', den: 'Complex AI variations, cuts, and high-dan shapes' }
  ];

  // Shorthand builder for alternating B/W moves from step 0 (unless explicit color 1|2 provided)
  function alt(list) {
    return list.map(function (m, i) {
      if (m.length === 5) return m;
      return [m[0], m[1], (i % 2) + 1, m[2], m[3]];
    });
  }

  var JOSEKI = [
    /* ===================== Tier 1: 初级必会 (10~6级) ===================== */
    {
      id: 'j01', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位点三三 · 经典基本型', en: '4-4 · Classic 3-3 Invasion' },
      desc: { zh: '现代围棋出现率最高的定式：白棋取角，黑棋取外势。', en: 'The #1 most common joseki: White takes corner territory, Black builds outside influence.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes the 4-4 star point'],
        [2,2, '白点三三进角', 'White invades at the 3-3 point'],
        [2,3, '黑挡住一边，准备筑起外势', 'Black blocks on one side to build influence'],
        [3,2, '白冲出，扩大角上空间', 'White pushes out to secure corner space'],
        [4,2, '黑长，保持外势厚实', 'Black extends to keep the outside wall solid'],
        [4,1, '白二路扳，搜刮角地并做活', 'White hanes on the 2nd line for corner territory'],
        [5,1, '黑反扳，封锁白棋出路', 'Black counter-hanes to seal White in'],
        [3,1, '白粘上，角上已经净活', 'White connects solidly — the corner is alive'],
        [5,2, '黑虎补断点，外势非常厚实', 'Black makes a tiger\'s mouth to defend the cut'],
        [2,4, '白二路拆或补活，定式告一段落', 'White settles the corner side — joseki complete']
      ])
    },
    {
      id: 'j02', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 小飞应进三三', en: '4-4 · Knight Approach & 3-3' },
      desc: { zh: '星位最平稳的应对：黑小飞守角，白进三三活角。', en: 'Peaceful 4-4 response: knight\'s move defense followed by a 3-3 slide.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes the 4-4 star point'],
        [2,5, '白小飞挂角', 'White approaches with a knight\'s move'],
        [5,2, '黑小飞应，稳稳守住另一边', 'Black answers with a calm knight\'s move'],
        [2,2, '白点三三，趁机掏角', 'White slides into 3-3 to take the corner'],
        [2,3, '黑挡住，往外封锁', 'Black blocks from the outside'],
        [3,2, '白冲出', 'White pushes'],
        [4,2, '黑长，与外面的黑子呼应', 'Black extends, linking with the outer stone'],
        [4,1, '白扳', 'White hanes on the 2nd line'],
        [4,3, '黑直接长出，厚实不留断点', 'Black simply extends solidly without cuts'],
        [5,1, '白二路长，角部安定', 'White extends on the 2nd line to live'],
        [6,2, '黑补强外势，形成漂亮模样', 'Black reinforces the outside wall cleanly']
      ])
    },
    {
      id: 'j03', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 托退定式', en: '4-4 · Attach & Extend' },
      desc: { zh: '简明取角定式：黑棋稳拿角地，白棋走厚外边。', en: 'Simple territorial joseki: Black secures the corner, White builds outside thickness.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,4, '黑直接贴住（托），先守角地', 'Black attaches underneath to claim the corner'],
        [3,4, '白扳起，压迫黑棋', 'White hanes on top'],
        [2,3, '黑退一步，巩固角部', 'Black pulls back solidly'],
        [3,5, '白补断，外势变厚', 'White connects to fix the cut'],
        [1,5, '黑二路立下，搜刮边上目数', 'Black descends on the 2nd line'],
        [2,6, '白挡住，守住边上发展', 'White blocks along the side'],
        [4,2, '黑拆边补角，角地扎实', 'Black settles the corner with an extension']
      ])
    },
    {
      id: 'j04', tier: 't1', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 尖顶定式', en: '4-4 · Kick & Extend' },
      desc: { zh: '黑棋强硬尖顶把白棋赶向边上，自己保住角地。', en: 'Black kicks firmly to push White to the side while keeping the corner.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,5, '黑尖顶，直接打击白子', 'Black kicks directly at the approaching stone'],
        [3,6, '白立起，绝不示弱', 'White stands up firmly'],
        [4,6, '黑二路/四路压，限制白棋发展', 'Black pushes along the 4th line'],
        [2,6, '白退，守住边上根据地', 'White pulls back to secure a base'],
        [4,5, '黑虎补，棋形厚实', 'Black strengthens with a solid shape'],
        [2,2, '白点三三骚扰角部', 'White tests the corner at 3-3'],
        [2,3, '黑挡住，不让白棋连回', 'Black blocks to keep White separated'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长，角外兼得', 'Black extends cleanly']
      ])
    },
    {
      id: 'j05', tier: 't1', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 小飞应平和型', en: '3-4 · Calm Knight Response' },
      desc: { zh: '最温和的小目定式：双方各守一边，步调轻松。', en: 'The calmest 3-4 joseki: both sides settle peacefully.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes the 3-4 komoku point'],
        [4,2, '白小飞挂角', 'White approaches with a knight\'s move'],
        [2,5, '黑小飞守角，稳稳占住角地', 'Black defends with a knight\'s enclosure'],
        [6,2, '白二间拆边，建立根据地', 'White makes a two-space base on the side'],
        [3,2, '黑尖顶，趁机压缩白棋空间', 'Black probes/kicks at the 3rd line'],
        [4,3, '白虎起，棋形完整', 'White responds solidly in tiger\'s mouth shape'],
        [2,2, '黑三三补角，角地十拿九稳', 'Black secures the corner completely']
      ])
    },
    {
      id: 'j06', tier: 't1', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 一间跳托角', en: '3-4 · One-Space Jump & Attach' },
      desc: { zh: '黑棋一间跳兼顾角和边，白棋三三托角求安定。', en: 'Black jumps for balance; White attaches at 3-3 to settle.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [3,4, '黑一间跳应，方向灵活', 'Black answers with a flexible one-space jump'],
        [2,2, '白托三三，探黑棋应手', 'White attaches at 3-3 to settle'],
        [2,1, '黑二路扳，保住角地', 'Black hanes on the 2nd line'],
        [3,1, '白长，准备联络', 'White extends toward the side'],
        [5,2, '黑贴住，压低白棋', 'Black blocks on the side'],
        [2,5, '白转头拆边或黑补角，两分', 'White counters on the top side — even result']
      ])
    },
    {
      id: 'j07', tier: 't1', group: 'komoku', setup: 2,
      name: { zh: '小目一间高挂 · 托退定式', en: '3-4 · High Approach Attach & Extend' },
      desc: { zh: '围棋历史上最经典的小目高挂定式！一定要背熟。', en: 'One of the most famous joseki in Go history — memorize this one!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂，注重外势', 'White makes a one-space high approach'],
        [3,2, '黑三路托（贴），先拿角地', 'Black attaches underneath at the 3rd line'],
        [3,3, '白扳起，封锁黑棋外头', 'White hanes on top'],
        [2,2, '黑退回三三，角部稳如泰山', 'Black pulls back to 3-3 solidly'],
        [4,2, '白粘（退）补断点，避免被切断', 'White connects solidly to fix the cut'],
        [2,4, '黑长出一步，扩张上边', 'Black extends to expand the side'],
        [5,3, '白跳或拆边，外势舒展', 'White extends outside — textbook joseki'],
        [2,5, '黑继续巩固边角，双方两分', 'Black reinforces the side — even result']
      ])
    },
    {
      id: 'j08', tier: 't1', group: 'other', setup: 2,
      name: { zh: '三三肩冲定式', en: '3-3 · Shoulder Hit Joseki' },
      desc: { zh: '对方开局下三三时，用星位肩冲限制其发展。', en: 'When your opponent opens at 3-3, shoulder-hit at 4-4 to cap them.' },
      moves: alt([
        [2,2, '黑占三三，先捞角地', 'Black opens at 3-3 for quick territory'],
        [3,3, '白肩冲星位，压制黑棋', 'White shoulder-hits at 4-4'],
        [3,2, '黑爬，稳步扩充角地', 'Black crawls to expand the corner'],
        [4,2, '白长，继续向外压迫', 'White extends along the 3rd line'],
        [2,3, '黑转向另一边长出', 'Black turns to extend on the other side'],
        [4,3, '白补强外势，厚实有力', 'White thickens the outside wall'],
        [2,5, '黑拆边，角边安定', 'Black makes a base along the side'],
        [6,2, '白拆边，外势与实地平衡', 'White extends down the side — even']
      ])
    },

    /* ===================== Tier 2: 中级核心 (5~1级) ===================== */
    {
      id: 'j09', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位点三三 · 现代AI二路长', en: '4-4 · Modern AI 3-3 Variation' },
      desc: { zh: 'AlphaGo 以后最流行的点三三下法：黑棋直接长出，外势更厚。', en: 'Popularized by AI: Black extends cleanly instead of counter-haning, getting thick shape.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes on the 2nd line'],
        [4,3, '黑不反扳，直接长出，不留任何断点！', 'Modern AI move: extend cleanly with zero cuts!'],
        [5,1, '白二路长，扩大眼位', 'White extends along the 2nd line'],
        [6,1, '黑立下阻止白棋继续爬', 'Black blocks White from crawling further'],
        [2,4, '白补角，准备做活', 'White settles the other corner side'],
        [1,3, '黑扳，压缩角部目数', 'Black hanes to reduce White\'s corner eyespace']
      ])
    },
    {
      id: 'j10', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位点三三 · 立下变招', en: '4-4 · 3-3 Descent Variation' },
      desc: { zh: '白棋不急着二路扳，改先立下抢先手活角的下法。', en: 'White descends on the other side first to play lightly and seek sente.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [1,2, '白先在另一边二路立下，试探黑棋', 'White descends on the other side first'],
        [1,3, '黑挡住，守住边上目数', 'Black blocks to protect the side'],
        [4,1, '白再回来二路扳，角部活棋', 'White now hanes on the 2nd line'],
        [5,1, '黑反扳封锁', 'Black counter-hanes'],
        [3,1, '白粘上，角上安全活棋', 'White connects and lives cleanly'],
        [5,2, '黑补断，外势厚实', 'Black defends the cut cleanly']
      ])
    },
    {
      id: 'j11', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位一间低夹 · 反点三三', en: '4-4 · Low Pincer & 3-3 Counter' },
      desc: { zh: '黑棋主动夹击白挂角子，白棋果断反点三三转换成实地。', en: 'Black pincers aggressively; White switches to 3-3 to take the corner.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [2,7, '黑一间低夹，积极反击！', 'Black plays a sharp one-space low pincer!'],
        [2,2, '白果断反点三三，不恋战', 'White calmly invades 3-3'],
        [2,3, '黑挡在夹击子这一边', 'Black blocks on the pincer side'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘', 'White connects'],
        [6,2, '黑长出保厚，外势连接', 'Black extends to secure the outside'],
        [2,4, '白补角，白取角、黑得边势', 'White settles the corner — even trade']
      ])
    },
    {
      id: 'j12', tier: 't2', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 靠压定式', en: '4-4 · Shoulder Press Joseki' },
      desc: { zh: '黑棋主动靠压取外势，白棋顺势沿三路取实地。', en: 'Black presses from above for influence while White builds solid side territory.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,4, '黑从上面靠压，重视中央外势', 'Black presses on top for center influence'],
        [2,4, '白三路长，稳稳取地', 'White extends along the 3rd line'],
        [4,4, '黑再长，外墙越来越厚', 'Black extends again to build a strong wall'],
        [2,6, '白稳稳连接，实地很大', 'White reinforces solidly along the side'],
        [5,2, '黑守角，配合外势成大模样', 'Black secures the corner to match the wall'],
        [2,8, '白拆边，各自成势', 'White extends along the side — balanced']
      ])
    },
    {
      id: 'j13', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 尖顶定式', en: '3-4 · Kick & Solidify' },
      desc: { zh: '小目面对小飞挂时的强硬尖顶，防止白棋做根据地。', en: 'Black kicks the 3-4 approach firmly, keeping the corner and fighting outside.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [4,3, '黑尖顶，直接给白子压力', 'Black kicks to deny White an easy base'],
        [4,4, '白立起，绝不屈服', 'White stands up strongly'],
        [3,4, '黑长，同时瞄着角部与中腹', 'Black extends, keeping shape connected'],
        [5,2, '白退一步，确保边上根据地', 'White pulls back to secure side life'],
        [2,5, '黑拆边守角，阵形工整', 'Black finishes the corner enclosure'],
        [5,4, '白补强中腹，双方平稳', 'White reinforces toward the center']
      ])
    },
    {
      id: 'j14', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 一间低夹定式', en: '3-4 · Low Pincer & 3-3 Invasion' },
      desc: { zh: '黑一间低夹进攻白棋，白进三三简明转换。', en: 'Black attacks with a low pincer; White slides into 3-3 for a clean trade.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [6,2, '黑一间低夹，主动挑起战斗', 'Black plays a sharp one-space low pincer'],
        [2,2, '白进三三，巧妙转换', 'White invades 3-3 to settle lightly'],
        [3,2, '黑挡住，分割白棋两块', 'Black blocks to keep White split'],
        [2,1, '白二路爬，扩大角上眼位', 'White crawls on the 2nd line'],
        [3,3, '黑粘上，棋形厚实', 'Black connects solidly'],
        [1,3, '白补活角部', 'White settles inside the corner'],
        [2,5, '黑压住上边，外势漂亮', 'Black claims the top side smoothly'],
        [5,3, '白出头，摆脱夹击', 'White jumps out to escape the pincer']
      ])
    },
    {
      id: 'j15', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目一间高挂 · 尖顶扳长', en: '3-4 · High Approach Kick' },
      desc: { zh: '面对小目高挂，黑尖顶后顺势取角，下法简明有力。', en: 'A crisp way to answer the high approach: kick, take the corner, and extend.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White plays a high approach'],
        [3,3, '黑尖顶，直接反击', 'Black kicks immediately'],
        [3,4, '白长出，准备向上压迫', 'White extends upward'],
        [2,4, '黑扳，绝不让白棋轻松压低', 'Black hanes to keep initiative'],
        [4,4, '白补强，保持厚味', 'White reinforces solidly'],
        [2,5, '黑拆边守角，实地扎实', 'Black extends to secure corner and side'],
        [6,2, '白拆边，阵势舒展', 'White makes a nice base on the side']
      ])
    },
    {
      id: 'j16', tier: 't2', group: 'komoku', setup: 2,
      name: { zh: '小目大飞挂 · 顶长定式', en: '3-4 · Large Knight Approach' },
      desc: { zh: '白棋大飞挂时，黑棋三路靠顶限制白棋，稳拿角地。', en: 'Against the large-knight approach, Black attaches at the 3rd line to keep the corner.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [5,2, '白大飞挂角，速度很快', 'White plays a fast large-knight approach'],
        [3,2, '黑三路尖守，守住三三要点', 'Black plays solidly at the 3rd line'],
        [4,2, '白靠压，试探黑棋反应', 'White presses against the stone'],
        [3,3, '黑扳起，保持厚实', 'Black stands up firmly'],
        [5,3, '白虎补，防止被切断', 'White makes a tiger\'s mouth'],
        [2,5, '黑守住另一边，角地饱满', 'Black completes the corner'],
        [7,2, '白拆边，双方步调均衡', 'White extends down the side']
      ])
    },

    /* ===================== Tier 3: 段位必修 (1~2段) ===================== */
    {
      id: 'j17', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位点三三 · 双扳虎口定式', en: '4-4 · 3-3 Double-Hane Shape' },
      desc: { zh: '段位实战常见变招：黑外侧虎补，白棋抢占边上关键点。', en: 'Common dan-level variation: Black reinforces outside with a tiger\'s mouth while White jumps to the edge.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘', 'White connects'],
        [4,3, '黑虎口补强，比单虎更厚', 'Black reinforces at the tiger\'s mouth for thicker shape'],
        [1,4, '白二路夹/飞，顺势抢占边上大目', 'White plays lightly on the 2nd line to secure eyes and points'],
        [2,4, '黑冲出限制白棋', 'Black pushes to keep White low'],
        [1,3, '白挡住，角地干净利落', 'White blocks cleanly — corner settled']
      ])
    },
    {
      id: 'j18', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 二间高夹反点三三', en: '4-4 · Two-Space High Pincer' },
      desc: { zh: '现代段位最爱用的二间高夹：兼顾外势与攻击。', en: 'A favorite dan-level weapon: the two-space high pincer balances attack and influence.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,8, '黑二间高夹，局面开阔！', 'Black plays a flexible two-space high pincer!'],
        [2,2, '白进三三，先捞实地', 'White invades 3-3 for territory'],
        [2,3, '黑挡在配合高夹子的一边', 'Black blocks toward the pincer'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '黑直接长出，外势与高夹呼应', 'Black extends cleanly to link with the pincer'],
        [5,1, '白二路长活角', 'White extends on the 2nd line'],
        [6,2, '黑补厚外势', 'Black thickens the wall'],
        [2,4, '白补角，白实地黑大势', 'White settles the corner — classic trade']
      ])
    },
    {
      id: 'j19', tier: 't3', group: 'star', setup: 2,
      name: { zh: '星位一间高夹 · 托角腾挪', en: '4-4 · High Pincer & 3-4 Attach' },
      desc: { zh: '面对一间高夹，白棋不点三三，改用靠星位下方托角腾挪！', en: 'Against the high pincer, White attaches at 3-4 for active sabaki!' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [3,7, '黑一间高夹，强硬攻击', 'Black plays a tight one-space high pincer'],
        [2,3, '白三四托角，轻灵腾挪！', 'White attaches at 3-4 for agile sabaki!'],
        [2,4, '黑扳，不让白棋轻易联络', 'Black hanes to block the connection'],
        [3,4, '白反打/连扳，制造头绪', 'White pushes in to create counterplay'],
        [1,4, '黑二路扳，保住角部联络', 'Black drops to the 2nd line'],
        [4,3, '白长出，外头变厚', 'White extends outside'],
        [1,5, '黑粘上，稳固边角', 'Black connects underneath'],
        [2,6, '白粘回，成功腾挪成活', 'White connects back — smooth sabaki!']
      ])
    },
    {
      id: 'j20', tier: 't3', group: 'enclosure', setup: 3,
      name: { zh: '星位无忧角 · 三三侵入定式', en: '4-4 Enclosure · 3-3 Invasion' },
      desc: { zh: '黑棋已经小飞守角，白棋依然可以点三三掏角！双方必须精准应对。', en: 'Even after Black encloses 4-4, White can invade 3-3! Exact moves are critical.' },
      moves: [
        [3,3,1, '黑占星位', 'Black takes 4-4'],
        [5,2,1, '黑已小飞守角', 'Black already has a knight\'s enclosure'],
        [2,2,2, '白强行点三三掏角！', 'White invades 3-3 inside the enclosure!'],
        [2,3,1, '黑挡在外面，防止白棋做大', 'Black blocks on the open side'],
        [3,2,2, '白冲，瞄着黑守角子的空隙', 'White pushes toward the enclosure stone'],
        [4,2,1, '黑挡住，不让白棋冲出', 'Black blocks firmly'],
        [1,2,2, '白二路立下，寻找角部眼位', 'White descends on the 2nd line for eyes'],
        [1,3,1, '黑挡，全力缩小白棋眼位', 'Black blocks to shrink White\'s eye space'],
        [3,1,2, '白二路扳，做出角部空间', 'White hanes on the 2nd line'],
        [2,1,1, '黑断吃/反击要点，形成激战', 'Black resists at the vital 2-2 point!']
      ]
    },
    {
      id: 'j21', tier: 't3', group: 'komoku', setup: 2,
      name: { zh: '小目一间高挂 · 托退后二路扳', en: '3-4 · High Approach & 2nd-Line Hane' },
      desc: { zh: '托退定式后的进阶追击：利用角部味道压缩对方。', en: 'Advanced follow-up to the attach-extend joseki: using corner aji to press.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,2, '黑托', 'Black attaches underneath'],
        [3,3, '白扳', 'White hanes'],
        [2,2, '黑退', 'Black pulls back'],
        [4,2, '白粘补断', 'White connects solidly'],
        [2,4, '黑长，扩张上边', 'Black extends along the side'],
        [5,3, '白长，保持外势', 'White extends outside'],
        [2,5, '黑继续推进，压缩白棋', 'Black presses further'],
        [3,5, '白扳头，反击黑棋！', 'White hanes at the head of Black\'s stones!'],
        [1,5, '黑退守边上', 'Black defends along the 2nd line'],
        [4,5, '白补厚外势，双方势均力敌', 'White reinforces the outside — balanced']
      ])
    },
    {
      id: 'j22', tier: 't3', group: 'komoku', setup: 2,
      name: { zh: '小目二间高夹 · 进三三定式', en: '3-4 · Two-Space High Pincer' },
      desc: { zh: '小目最常用的二间高夹：黑取外势配合边子，白取角地。', en: 'Popular dan-level pincer against 3-4: White takes the corner, Black gets a strong wall.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [7,3, '黑二间高夹，大局宽广', 'Black plays a two-space high pincer'],
        [2,2, '白进三三，果断取角', 'White slides into 3-3'],
        [3,2, '黑挡，把白棋压在低位', 'Black blocks cleanly'],
        [2,1, '白二路爬', 'White crawls on the 2nd line'],
        [3,3, '黑粘，外墙厚实无缺', 'Black connects solidly'],
        [1,3, '白补活角部', 'White settles in the corner'],
        [2,5, '黑抢占上边大场', 'Black expands along the top side'],
        [4,4, '白飞出，避免被封锁', 'White jumps out into the center']
      ])
    },
    {
      id: 'j23', tier: 't3', group: 'enclosure', setup: 3,
      name: { zh: '无忧角 · 碰三三活角定式', en: '3-4 Enclosure · 3-3 Invasion' },
      desc: { zh: '小目无忧角看似铁壁，白棋点三三照样能巧妙做活！', en: 'Even against the solid 3-4 knight\'s enclosure, White can live cleverly via 3-3.' },
      moves: [
        [2,3,1, '黑占小目', 'Black takes 3-4'],
        [2,5,1, '黑已小飞守成无忧角', 'Black already has a knight\'s enclosure'],
        [2,2,2, '白点三三强行破角！', 'White invades directly at 3-3!'],
        [3,2,1, '黑挡在外面，全力封锁', 'Black blocks from the outside'],
        [2,1,2, '白二路扳，往角里扩张', 'White hanes on the 2nd line'],
        [3,1,1, '黑反扳阻渡', 'Black counter-hanes'],
        [1,2,2, '白二路立下，确保角内两眼空间', 'White descends to secure eyes inside'],
        [4,2,1, '黑长出补强外势', 'Black reinforces the outside wall'],
        [1,3,2, '白粘住，角里已活', 'White connects — alive in the corner!'],
        [1,4,1, '黑扳收官，外势如铁', 'Black blocks cleanly — solid trade']
      ]
    },
    {
      id: 'j24', tier: 't3', group: 'other', setup: 2,
      name: { zh: '目外小目挂 · 经典定式', en: '3-5 Mokuhazushi · Classic Joseki' },
      desc: { zh: '对方下目外时，用小目挂角后取角，双方迅速定形。', en: 'Against the 3-5 point, approach at 4-3 and settle the corner cleanly.' },
      moves: alt([
        [2,4, '黑占目外（三五）', 'Black opens at the 3-5 mokuhazushi'],
        [3,2, '白小目挂角', 'White approaches at 4-3'],
        [3,3, '黑靠压，准备取外势', 'Black attaches to build influence'],
        [2,2, '白退入三三，稳拿角地', 'White pulls back into 3-3'],
        [4,2, '黑扳，封锁白棋边路', 'Black hanes to seal the side'],
        [2,3, '白长，巩固角部', 'White extends solidly in the corner'],
        [4,3, '黑粘补断点，外势极厚', 'Black connects — thick outside wall'],
        [1,3, '白立下确保角部活棋', 'White descends to live cleanly'],
        [5,2, '黑长，把白棋压在低位', 'Black extends down the side'],
        [2,5, '白夹击/限制黑子，定形完毕', 'White checks the top stone — even']
      ])
    },

    /* ===================== Tier 4: 高段进阶 (2~3段) ===================== */
    {
      id: 'j25', tier: 't4', group: 'star', setup: 2,
      name: { zh: '星位点三三 · AI 压长征子型', en: '4-4 · AI 3-3 Wall Push' },
      desc: { zh: '2~3段高频AI变化：白棋反冲出来，黑棋一路压长筑起铜墙铁壁！', en: 'High-dan AI sequence: White pushes out while Black builds an awesome wall.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [5,1, '黑反扳', 'Black counter-hanes'],
        [3,1, '白粘', 'White connects'],
        [4,3, '黑虎口', 'Black makes a tiger\'s mouth'],
        [5,2, '白大胆冲出，不甘被封锁！', 'White breaks out boldly!'],
        [5,3, '黑长，紧贴压迫白棋', 'Black extends tightly to press White'],
        [6,2, '白继续长出', 'White extends further'],
        [6,3, '黑再压，中央外势雄伟！', 'Black presses again — huge center wall!'],
        [2,4, '白抢回角部要点，各得其所', 'White grabs the corner vital point']
      ])
    },
    {
      id: 'j26', tier: 't4', group: 'star', setup: 2,
      name: { zh: '星位小飞挂 · 守角后AI点三三', en: '4-4 · Approach + Modern AI 3-3' },
      desc: { zh: '黑小飞应后，白点三三走现代AI长出型，注意每一手的次序！', en: 'After the knight response, White invades 3-3 and plays the precise AI order.' },
      moves: alt([
        [3,3, '黑占星位', 'Black takes 4-4'],
        [2,5, '白小飞挂角', 'White approaches at 3-6'],
        [5,2, '黑小飞应', 'Black answers with a knight\'s move'],
        [2,2, '白点三三', 'White invades 3-3'],
        [2,3, '黑挡', 'Black blocks'],
        [3,2, '白冲', 'White pushes'],
        [4,2, '黑长', 'Black extends'],
        [4,1, '白扳', 'White hanes'],
        [4,3, '黑长出，厚实无比', 'Black extends solidly'],
        [5,1, '白二路长', 'White crawls on the 2nd line'],
        [6,1, '黑立下封锁边路', 'Black blocks on the 2nd line'],
        [2,4, '白补角，瞄着连回外子', 'White settles toward the approaching stone'],
        [1,3, '黑二路扳，精准收束角地', 'Black hanes precisely to limit the corner']
      ])
    },
    {
      id: 'j27', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目小飞挂 · 托退争先手', en: '3-4 · Attach-Extend Sente Fight' },
      desc: { zh: '小目贴下后双方在角边激烈争先，每一步都关乎气紧与断点！', en: 'Sharp fight after attaching underneath at 3-4 — every liberty counts!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [3,2, '黑直接贴住，挑起局部接触战', 'Black attaches directly to start a contact fight'],
        [3,3, '白扳起反击', 'White hanes on top'],
        [4,3, '黑反扳，强硬争势！', 'Black counter-hanes aggressively!'],
        [2,2, '白趁机进三三破角', 'White dives into 3-3'],
        [5,2, '黑打吃/压住外侧白子', 'Black presses outside'],
        [1,2, '白立下活角', 'White descends to live in the corner'],
        [5,3, '黑补厚外势，封锁有力', 'Black reinforces the outer wall'],
        [2,5, '白反夹上边，展开全局战斗', 'White switches to check the top side'],
        [6,2, '黑压低白子，掌握主动', 'Black keeps the initiative down the side']
      ])
    },
    {
      id: 'j28', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目高挂 · 靠压转角定式', en: '3-4 · High Approach Corner Switch' },
      desc: { zh: '高段常用转换：白棋靠压后顺势托角，灵活弃取。', en: 'Flexible high-dan trade: White presses outside then probes the corner.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,3, '白一间高挂', 'White high-approaches'],
        [3,3, '黑尖顶', 'Black kicks'],
        [3,4, '白长', 'White extends'],
        [2,4, '黑扳', 'Black hanes'],
        [4,4, '白虎补', 'White reinforces solidly'],
        [2,5, '黑拆边守角', 'Black expands along the side'],
        [3,2, '白突然碰三路，考验黑棋应对！', 'White suddenly probes the 3rd line!'],
        [2,2, '黑冷静挡住角地', 'Black calmly protects the corner'],
        [5,3, '白补强外势，借劲定形', 'White finishes outside shape smoothly']
      ])
    },
    {
      id: 'j29', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目一间低夹 · 飞压出头定式', en: '3-4 · Low Pincer Knight Escape' },
      desc: { zh: '面对小目一间低夹，白棋不进三三，改用小飞出头与黑棋展开中盘激战！', en: 'Instead of sliding to 3-3, White jumps out to fight in the center!' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [4,2, '白小飞挂角', 'White approaches at 5-3'],
        [6,2, '黑一间低夹', 'Black plays a one-space low pincer'],
        [4,4, '白一间跳出头，拒绝被动！', 'White jumps out cleanly into the center!'],
        [2,5, '黑顺势守角，先稳实地', 'Black secures the corner while ahead'],
        [6,4, '白跳压黑夹击子，反守为攻', 'White jumps to pressure the pincer stone'],
        [3,2, '黑三路尖，彻底吃净角地', 'Black solidifies the corner completely'],
        [5,2, '白贴出联络', 'White pushes to stay connected'],
        [5,3, '黑扳阻断', 'Black hanes to fight back'],
        [5,1, '白二路托渡，巧妙安定', 'White slides on the 2nd line to settle']
      ])
    },
    {
      id: 'j30', tier: 't4', group: 'komoku', setup: 2,
      name: { zh: '小目二间高挂 · 托角转换定式', en: '3-4 · Two-Space High Approach' },
      desc: { zh: '高段流行二间高挂：白棋靠角后流畅成形，双方各有千秋。', en: 'Trendy dan-level two-space high approach with clean shape development.' },
      moves: alt([
        [2,3, '黑占小目', 'Black takes 3-4'],
        [5,3, '白二间高挂，步调轻快', 'White plays a light two-space high approach'],
        [2,5, '黑小飞守角，以静制动', 'Black defends calmly with a knight\'s move'],
        [3,2, '白三路托角，试探黑棋', 'White attaches at the 3rd line'],
        [3,3, '黑扳起，保持角外厚实', 'Black hanes on top'],
        [4,2, '白长出，准备连回外子', 'White extends toward the high stone'],
        [4,3, '黑压，不让白棋轻松舒展', 'Black presses from above'],
        [5,2, '白退，边路安定', 'White settles along the side'],
        [2,2, '黑三三补角，实地满满', 'Black secures the entire corner'],
        [4,4, '白虎补外头，形状完美', 'White completes strong outside shape']
      ])
    },
    {
      id: 'j31', tier: 't4', group: 'other', setup: 2,
      name: { zh: '高目外挂 · 取势大定式', en: '4-5 Takamoku · Influence Joseki' },
      desc: { zh: '高目最经典的取势定式：黑棋弃角取势，筑起雄伟外墙！', en: 'Classic 4-5 joseki: Black sacrifices corner territory for towering outside influence!' },
      moves: alt([
        [3,4, '黑占高目（四五），志在外势', 'Black opens at 4-5 aiming for influence'],
        [2,2, '白点三三，实惠取角', 'White takes the 3-3 point'],
        [3,2, '黑外侧挡住，开始筑墙', 'Black blocks outside to start a wall'],
        [2,3, '白长，扩充角地', 'White extends along the 3rd line'],
        [3,3, '黑压，步步紧逼', 'Black pushes along the 4th line'],
        [2,4, '白再长，角地越来越大', 'White extends again for solid corner points'],
        [4,2, '黑虎/长巩固左边外势', 'Black strengthens the side wall'],
        [2,5, '白扳头，阻止黑棋继续压迫', 'White hanes at the head to finish'],
        [5,2, '黑拆边，左边外势连成一片', 'Black extends down the side'],
        [1,5, '白补强，角地稳固', 'White reinforces the corner cleanly']
      ])
    },
    {
      id: 'j32', tier: 't4', group: 'other', setup: 2,
      name: { zh: '三三小飞挂 · 挡爬定式', en: '3-3 · Knight Approach & Crawl' },
      desc: { zh: '针对三三的另一种高段下法：小飞挂后压低三三，争夺外势！', en: 'Alternative high-dan answer to 3-3: approach with a knight\'s move and squeeze.' },
      moves: alt([
        [2,2, '黑占三三', 'Black opens at 3-3'],
        [4,3, '白小飞挂，从高处俯瞰', 'White approaches high from the outside'],
        [2,4, '黑一间拆，先占边上要点', 'Black extends along the top side'],
        [4,2, '白打入边路，压迫黑角', 'White presses on the side'],
        [3,2, '黑挡，保住角部联络', 'Black blocks to keep connected'],
        [4,1, '白二路扳，搜刮实地', 'White hanes on the 2nd line'],
        [3,1, '黑反扳，寸土不让', 'Black counter-hanes firmly'],
        [5,2, '白补断，外势变厚', 'White fixes the cut cleanly'],
        [2,3, '黑补厚角部，实地扎实', 'Black thickens the corner'],
        [5,1, '白二路立，收束完毕', 'White settles the edge cleanly']
      ])
    }
  ];

  root.GO_JOSEKI_TIERS = TIERS;
  root.GO_JOSEKI = JOSEKI;
})(typeof window !== 'undefined' ? window : this);
