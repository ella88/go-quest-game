/* 小棋童闯关 · Go Kids Quest — game UI */
(function () {
  'use strict';
  var GC = window.GoCore, AI = window.GoAI, LEVELS = window.GO_LEVELS, JOSEKI = window.GO_JOSEKI || [], JTIERS = window.GO_JOSEKI_TIERS || [];
  var $ = function (s) { return document.querySelector(s); };
  var screen = $('#screen');

  /* ================= i18n ================= */
  var I18N = {
    zh: {
      appName: '小棋童闯关', start: '开始闯关', cont: '继续做题', rand: '随机刷题', map: '关卡地图', badges: '我的徽章', shop: '宝物商店', settings: '家长设置',
      hello: '你好呀！我是你的围棋小伙伴，我们一起来解题吧！',
      howto: ['点棋盘下黑棋，电脑会自动下白棋来应对你。', '找到好棋就能吃子、杀棋、做活！', '一次答对得 ⭐⭐⭐，用金币去商店换小伙伴和棋盘。', '每天完成 5 道题，打开今日宝箱！'],
      goal_capture: '黑先：吃掉带 △ 的白子', goal_escape: '黑先：救出带 △ 的黑子', goal_kill: '黑先：杀死白棋', goal_live: '黑先：让黑棋活下来',
      within: '（{n} 步之内）',
      cat_capture: '吃子', cat_tesuji: '手筋', cat_life: '死活', cat_semeai: '对杀',
      hint: '💡 提示', undo: '↩️ 撤回', reset: '🔄 重来', answer: '📖 看答案', retry: '🔄 再试一次', next: '下一题 ➡️', back: '⬅️ 返回', again: '🔁 再做一次', toMap: '🗺️ 关卡',
      farAway: '这一步离战场有点远哦，看看关键的地方吧！', illegal: '这里不能下哦（没有气了，是禁着点）。', occupied: '这里已经有棋子啦。',
      good: ['好棋！👍', '漂亮！继续！', '就是这样！', '厉害！白棋要想想了…', '你真棒！'],
      wrong_capture: '哎呀，白棋逃掉了！再想一想？', wrong_kill: '哎呀，白棋做活了！再想一想？', wrong_live: '哎呀，黑棋被杀了…再想一想？', wrong_escape: '哎呀，黑子被吃了…再想一想？',
      win: ['太棒了！🎉', '你是小天才！', '完美！', '好厉害呀！', '围棋小高手！'],
      whitePass: '白棋没有好办法，只好停一手。轮到你啦！',
      answerStart: '仔细看哦～', answerDone: '看明白了吗？现在你自己来试一次吧！（看过答案只能得 1 颗星）',
      hintSay: '试试闪光的地方！（用了提示最多 2 颗星）',
      stars: '星星', mistakes: '失误', maxStars: '可得',
      locked: '解出「{lv}」的 {n} 道题就能解锁', problems: '道题', allBooks: '📚 全部',
      daily: '今日任务', dailyText: '今天已解 {c} / {n} 题', chestReady: '宝箱已打开！', chestOpen: '🎁 今日宝箱打开啦！获得 {n} 金币！',
      streakBonus: '🔥 连续答对 {n} 题！奖励 {c} 金币', newBadge: '🏅 获得新徽章：', coinsGot: '🪙 +{n} 金币', firstTry: '一次就答对！',
      buy: '购买', owned: '已拥有', use: '使用', inUse: '使用中', notEnough: '金币不够哦，多做题赚金币吧！', bought: '买到啦！',
      mascots: '小伙伴', themes: '棋盘皮肤', yourCoins: '你有 {n} 金币',
      nextRank: '再得 {n} ⭐ 升级为「{name}」', maxRank: '你已经是最高称号啦！',
      lang: '语言 / Language', sound: '声音', on: '开', off: '关', unlockAll: '解锁全部关卡（家长）', resetAll: '清除全部进度', confirmReset: '确定要清除所有进度吗？星星和金币都会清零哦。', close: '关闭',
      parentNote: '题目按《阶梯围棋基础训练》的体系编排：吃子 → 手筋 → 死活 → 对杀，从入门到 5 级。每道题都由内置的死活/吃子计算器验证，孩子下任何一步，电脑都会给出正确应对。',
      levelDone: '本关完成！', badgeGot: '已获得', thinking: '白棋在想…',
      intro_capture: '白子有危险啦，想办法把带 △ 的白子吃掉！', intro_escape: '带 △ 的黑子有危险，快救救它！', intro_kill: '白棋想做两只眼，不要让它活！', intro_live: '黑棋要做出两只眼才能活哦！',
      wrongBook: '错题合集', starAdd: '☆ 加入错题集', starOn: '⭐ 已在错题集',
      autoStarred: '⭐ 已自动加入错题集', manualStarred: '⭐ 已收藏到错题集', unstarred: '已移出错题集',
      autoStarOpt: '做错/看答案自动加入错题集',
      practiceSeq: '🚀 顺序刷错题', practiceRand: '🎲 随机刷错题',
      wFilterAll: '全部', wFilterTodo: '待攻克', wFilterDone: '已独立答对',
      wCount: '共 {n} 题', wMistakes: '错 {n} 次', wManual: '⭐ 手动收藏', wClean: '✅ 独立答对 {n} 次',
      wEmpty: '太棒了！错题合集还是空的～\n做错的题、看过答案的题，或者点击「☆ 加入错题集」的题都会自动收集在这里，方便反复练习！',
      wGoMap: '🗺️ 去做题', wReviewTag: '📝 错题复习', wRoundDone: '🎉 这一轮错题刷完啦！',
      wCleanWin: '💪 错题独立答对第 {n} 次！', wRemoveBtn: '✅ 移出错题集', wRemoved: '✅ 已从错题集移出！',
      storageStatus: '自动保存状态', storageOk: '✅ 正常（本地 + IndexedDB 双重备份）', storageWarn: '⚠️ 浏览器禁止了本地存储（可能是无痕模式或拦截了 Cookie），刷新后进度会丢失！请改用普通 Safari/Chrome 窗口，或在设置里导出进度码。',
      storageBadShort: '⚠️ 存储受限（无痕模式 / Cookie 被禁）',
      backupRow: '备份 / 跨设备同步进度', exportFile: '📤 导出文件', importFile: '📥 导入文件', copyCode: '📋 复制进度码', pasteCode: '🔑 粘贴进度码',
      codeCopied: '✅ 进度码已复制！可以发到另一台设备粘贴恢复。',
      codeModalCopy: '复制下面的进度码保存，或发到 iPad/手机上恢复：',
      codeModalPaste: '粘贴之前备份的进度码（GOQUEST1:... 或 JSON）：',
      restoreBtn: '✅ 恢复进度', restoredOk: '🎉 进度已恢复！', restoreFail: '❌ 进度码格式不对，请检查有没有复制完整。',
      autoRestored: '♻️ 已从本地双重备份自动恢复进度！', gotIt: '知道了',
      vsAi: '人机对弈', vsSub: '和不同水平的电脑下完整一盘围棋！', vsPickLv: '1. 选择电脑水平', vsPickSz: '2. 选择棋盘大小', vsPickSide: '3. 选择执子与让子',
      sz9: '9×9 快速对局', sz13: '13×13 中盘实战', sz19: '19×19 标准大盘',
      playBlack: '⚫ 执黑先行', playWhite: '⚪ 执白后行', hcap0: '分先 (白贴6.5目)', hcapN: '让 {n} 子',
      vsStart: '⚔️ 开始对局', vsResume: '▶️ 继续刚才的对局', vsWins: '胜 {n} 局', vsReward: '胜 +{n} 🪙',
      vsYourTurn: '轮到你下棋啦！', vsAiThink: '🤖 电脑思考中…', vsJosekiTag: '📖 {name}！轮到你啦～', vsAiPass: '电脑停了一手（Pass），轮到你啦！如果你也觉得下完了，点「⏭️ 停一手」数子。',
      vsYouPass: '你停了一手（Pass）…', vsMoveN: '第 {n} 手', vsCap: '提子 {n}', vsYou: '你', vsComp: '电脑',
      vsHintBtn: '💡 支招', vsEstBtn: '📊 形势判断', vsPassBtn: '⏭️ 停一手', vsScoreBtn: '🏁 终局数子', vsResignBtn: '🏳️ 认输', vsUndoBtn: '↩️ 悔棋',
      vsHintSay: '试试闪光的地方！', vsHintPass: '现在棋盘差不多下满啦，可以停一手数子！',
      vsEstB: '📊 形势判断：黑棋领先约 {n} 目', vsEstW: '📊 形势判断：白棋领先约 {n} 目', vsEstEven: '📊 形势判断：双方势均力敌！',
      vsScoreHelp: '进入终局数子！淡色的是电脑判断的死子，点击任意棋子可以切换死/活。确认无误后点下面按钮结算。',
      vsConfirmScore: '✅ 确认数子结算', vsResumePlay: '↩️ 继续下棋',
      vsWinTitle: '🎉 恭喜你赢啦！', vsLoseTitle: '👏 下得真棒！继续加油！',
      vsScoreLine: '⚫ 黑 {b} 目  vs  ⚪ 白 {w} 目（含贴 {k} 目）',
      vsResignConfirm: '确定要认输吗？', vsResignLose: '你选择了认输，下一盘再战！',
      vsAgain: '🔁 再来一局', vsLobby: '🤖 换个难度', vsPlayCoins: '🪙 +{n} 完赛鼓励金币',
      josekiTitle: '定式专项训练', josekiBtn: '定式练习', josekiSub: '初级（10级）到 4 段必会 72 个核心定式与全局残局呼应：可看动画讲解，也可执黑/执白反复跟练！',
      jRand: '🎲 随机抽考', jMoves: '{n} 手', jWatch: '👀 动画讲解', jPractice: '🎯 实战跟练',
      jSideB: '⚫ 执黑练', jSideW: '⚪ 执白练', jRotate: '🔄 换个角', jStep: '第 {a} / {b} 手',
      jIntroB: '你是黑棋！请走出正确的定式下一手（不懂可点「👀 动画讲解」或「💡 提示」）。',
      jIntroW: '你是白棋！请走出正确的定式下一手（不懂可点「👀 动画讲解」或「💡 提示」）。',
      jWrong: '这手不是定式哦，再想想！', jDemoStart: '仔细看每一步的定式原理哦～',
      jDemoDone: '讲解看完啦！现在轮到你自己走一遍试试看！',
      jWinTitle: '📐 定式掌握啦！', jSwapSide: '🔁 换边再练', jNext: '下一个定式 ➡️',
      jg_star: '星位', jg_komoku: '小目', jg_enclosure: '守角', jg_other: '三三·目外·高目',
      sgTitle: '已保存棋局 · 复盘反思', sgSaveBtn: '💾 保存棋局', sgSaved: '💾 棋局已保存到棋谱！', sgAutoSaved: '💾 本局已自动保存到棋谱，随时可复盘',
      sgEmpty: '还没有保存的棋局哦～下完一盘棋会自动保存，也可以在对局中点「💾 保存棋局」。',
      sgReview: '🔍 复盘', sgContinue: '▶️ 继续下', sgSgf: '📥 SGF', sgDelConfirm: '确定删除这盘棋谱吗？',
      sgUnfinished: '⏸️ 未完', sgWonTag: '🏆 胜', sgLostTag: '💪 负',
      repTitle: '棋局复盘', repNums: '🔢 显示手数', repAiBest: '💡 电脑建议', repBranch: '⚔️ 从这手重下',
      repNoteLbl: '📝 复盘反思笔记（自动保存）', repNotePh: '写下这盘棋的收获或失误，比如：第23手忘记补断…',
      repStepInfo: '第 {a} / {b} 手', repStartMsg: '拖动进度条或点按钮一步步复盘，也可以点「💡 电脑建议」看更好的下法！',
      repBranched: '⚔️ 已从第 {n} 手重新开战！', repWinReview: '🔍 立刻复盘',
      homeResumeVs: '▶️ 继续对局 (第 {n} 手)', homeSavedBtn: '📜 我的棋谱 ({n})',
      ephemeralWarn: '⚠️ 检测到无痕模式或应用内浏览器，关闭页面后浏览器会清空进度！请改用普通 Chrome/Safari 打开，或在⚙️设置中导出备份。',
      storageDetail: '已存：{s} 题 · {j} 定式 · {g} 盘棋谱 · {f} 存疑',
      flagBook: '存疑题目', flagBtn: '🚩 存疑', flagOn: '🚩 已标记',
      flagModalTitle: '🚩 标记存疑题目', flagModalSub: '标记后可在顶部 🚩 存疑题目 集中研究，也可复制清单给我修正！',
      flagReasonLbl: '哪里有问题？（可选）',
      flagR_wrong_ans: '❌ 答案有误', flagR_multi_ans: '🔀 有其他正解', flagR_odd_reply: '🤖 白棋应对怪', flagR_confusing: '❓ 没看懂',
      flagNotePh: '写下你的疑问或试过的走法（可选），例如：黑下角上似乎也能活…',
      flagSave: '🚩 保存标记', flagRemove: '🗑️ 取消标记', flagSavedToast: '🚩 已加入存疑题目！', flagRemovedToast: '已取消存疑标记',
      flagEmpty: '还没有标记的存疑题目哦～\n做题或练定式时觉得答案有问题，点右上角「🚩 存疑」即可收藏到这里慢慢研究！',
      flagStudySeq: '🚀 逐题研究', flagCopyList: '📋 复制存疑清单', flagCopied: '✅ 已复制存疑清单！可直接保存或发给我修复。',
      flagOpen: '🔍 打开研究', flagEdit: '✏️ 笔记', flagReviewTag: '🚩 存疑研究', flagRoundDone: '✅ 存疑题目这一轮看完啦！'
    },
    en: {
      appName: 'Go Kids Quest', start: 'Start!', cont: 'Continue', rand: 'Random Drill', map: 'Level Map', badges: 'My Badges', shop: 'Treasure Shop', settings: 'Parent Settings',
      hello: 'Hi! I am your Go buddy. Let\'s solve some puzzles together!',
      howto: ['Tap the board to play Black. The computer answers with White.', 'Find the best move to capture, kill, or live!', 'Solve on the first try for ⭐⭐⭐. Spend coins in the shop.', 'Solve 5 puzzles a day to open the daily chest!'],
      goal_capture: 'Black to play: capture the △ white stones', goal_escape: 'Black to play: save the △ black stones', goal_kill: 'Black to play: kill the white group', goal_live: 'Black to play: make the black group live',
      within: ' (within {n} moves)',
      cat_capture: 'Capturing', cat_tesuji: 'Tesuji', cat_life: 'Life & Death', cat_semeai: 'Capture Race',
      hint: '💡 Hint', undo: '↩️ Undo', reset: '🔄 Restart', answer: '📖 Answer', retry: '🔄 Try again', next: 'Next ➡️', back: '⬅️ Back', again: '🔁 Again', toMap: '🗺️ Levels',
      farAway: 'That move is too far away. Look at the important area!', illegal: 'You can\'t play there (no liberties).', occupied: 'There is already a stone there.',
      good: ['Good move! 👍', 'Nice! Keep going!', 'That\'s it!', 'Great! White is in trouble…', 'Awesome!'],
      wrong_capture: 'Oops, White escaped! Think again?', wrong_kill: 'Oops, White made life! Think again?', wrong_live: 'Oops, Black got killed… Think again?', wrong_escape: 'Oops, the black stones were captured… Think again?',
      win: ['Fantastic! 🎉', 'You are a genius!', 'Perfect!', 'Amazing!', 'Go master!'],
      whitePass: 'White has nothing good to play and passes. Your turn!',
      answerStart: 'Watch carefully…', answerDone: 'Got it? Now try it yourself! (only 1 star after seeing the answer)',
      hintSay: 'Try the glowing point! (max 2 stars with a hint)',
      stars: 'Stars', mistakes: 'Mistakes', maxStars: 'Can earn',
      locked: 'Solve {n} puzzles in "{lv}" to unlock', problems: 'puzzles', allBooks: '📚 All',
      daily: 'Daily Quest', dailyText: 'Solved today: {c} / {n}', chestReady: 'Chest opened!', chestOpen: '🎁 Daily chest opened! +{n} coins!',
      streakBonus: '🔥 {n} in a row! Bonus {c} coins', newBadge: '🏅 New badge: ', coinsGot: '🪙 +{n} coins', firstTry: 'First try!',
      buy: 'Buy', owned: 'Owned', use: 'Use', inUse: 'In use', notEnough: 'Not enough coins. Solve more puzzles!', bought: 'Got it!',
      mascots: 'Buddies', themes: 'Board skins', yourCoins: 'You have {n} coins',
      nextRank: '{n} more ⭐ to become "{name}"', maxRank: 'You reached the top title!',
      lang: '语言 / Language', sound: 'Sound', on: 'On', off: 'Off', unlockAll: 'Unlock all levels (parent)', resetAll: 'Reset all progress', confirmReset: 'Really reset all progress? Stars and coins will be lost.', close: 'Close',
      parentNote: 'Puzzles follow the structure of the "Step-by-step Go Basic Training" series: capturing → tesuji → life & death → capture races, from beginner to 5 kyu. Every puzzle is verified by a built-in solver, so the computer answers correctly whatever your child plays.',
      levelDone: 'Level complete!', badgeGot: 'Earned', thinking: 'White is thinking…',
      intro_capture: 'The white stones are in danger. Capture the △ stones!', intro_escape: 'The △ black stones are in danger. Save them!', intro_kill: 'White wants two eyes. Don\'t let it live!', intro_live: 'Black needs two eyes to live!',
      wrongBook: 'Wrong Book', starAdd: '☆ Star to review', starOn: '⭐ In Wrong Book',
      autoStarred: '⭐ Auto-added to Wrong Book', manualStarred: '⭐ Added to Wrong Book', unstarred: 'Removed from Wrong Book',
      autoStarOpt: 'Auto-star mistakes & viewed answers',
      practiceSeq: '🚀 Practice in order', practiceRand: '🎲 Random review',
      wFilterAll: 'All', wFilterTodo: 'Needs work', wFilterDone: 'Solved cleanly',
      wCount: '{n} puzzles', wMistakes: 'Missed {n}x', wManual: '⭐ Starred', wClean: '✅ Clean {n}x',
      wEmpty: 'Awesome! Your Wrong Book is empty.\nMissed puzzles, viewed answers, or any puzzle you star will show up here for repeat practice!',
      wGoMap: '🗺️ Go to Levels', wReviewTag: '📝 Wrong Book', wRoundDone: '🎉 Finished this review round!',
      wCleanWin: '💪 Solved cleanly {n}x!', wRemoveBtn: '✅ Remove from book', wRemoved: '✅ Removed from Wrong Book!',
      storageStatus: 'Auto-save status', storageOk: '✅ Working (localStorage + IndexedDB backup)', storageWarn: '⚠️ Your browser is blocking local storage (Private/Incognito mode or cookies disabled). Progress won\'t survive refresh! Open in normal Safari/Chrome or export a backup code in Settings.',
      storageBadShort: '⚠️ Blocked (Private mode / cookies off)',
      backupRow: 'Backup / Transfer progress', exportFile: '📤 Export file', importFile: '📥 Import file', copyCode: '📋 Copy code', pasteCode: '🔑 Paste code',
      codeCopied: '✅ Backup code copied! Paste it on any device to restore.',
      codeModalCopy: 'Copy this backup code to save or transfer to another device:',
      codeModalPaste: 'Paste your backup code (GOQUEST1:... or JSON):',
      restoreBtn: '✅ Restore', restoredOk: '🎉 Progress restored!', restoreFail: '❌ Invalid backup code or file. Please check you copied all of it.',
      autoRestored: '♻️ Progress auto-restored from IndexedDB backup!', gotIt: 'Got it',
      vsAi: 'Play vs AI', vsSub: 'Play a full game of Go against different computer levels!', vsPickLv: '1. Choose computer level', vsPickSz: '2. Choose board size', vsPickSide: '3. Color & handicap',
      sz9: '9×9 Quick', sz13: '13×13 Medium', sz19: '19×19 Full Board',
      playBlack: '⚫ Play Black', playWhite: '⚪ Play White', hcap0: 'Even (6.5 komi)', hcapN: '{n} stones',
      vsStart: '⚔️ Start Game', vsResume: '▶️ Resume game', vsWins: '{n} wins', vsReward: 'Win +{n} 🪙',
      vsYourTurn: 'Your turn!', vsAiThink: '🤖 Computer is thinking…', vsJosekiTag: '📖 {name}! Your turn.', vsAiPass: 'Computer passed! Your turn — tap "⏭️ Pass" too if the game is finished.',
      vsYouPass: 'You passed…', vsMoveN: 'Move {n}', vsCap: 'Captures: {n}', vsYou: 'You', vsComp: 'AI',
      vsHintBtn: '💡 Hint', vsEstBtn: '📊 Estimate', vsPassBtn: '⏭️ Pass', vsScoreBtn: '🏁 Score', vsResignBtn: '🏳️ Resign', vsUndoBtn: '↩️ Undo',
      vsHintSay: 'Try the glowing point!', vsHintPass: 'The board looks finished — you can Pass to score!',
      vsEstB: '📊 Estimate: Black ahead by ~{n} pts', vsEstW: '📊 Estimate: White ahead by ~{n} pts', vsEstEven: '📊 Estimate: Very close game!',
      vsScoreHelp: 'Scoring mode! Faded stones are marked dead — tap any group to toggle dead/alive, then confirm.',
      vsConfirmScore: '✅ Confirm Score', vsResumePlay: '↩️ Keep Playing',
      vsWinTitle: '🎉 You Won!', vsLoseTitle: '👏 Great Game!',
      vsScoreLine: '⚫ Black {b}  vs  ⚪ White {w} (incl. {k} komi)',
      vsResignConfirm: 'Really resign this game?', vsResignLose: 'You resigned — let\'s try another game!',
      vsAgain: '🔁 Play Again', vsLobby: '🤖 Change Level', vsPlayCoins: '🪙 +{n} game coins',
      josekiTitle: 'Joseki Dojo', josekiBtn: 'Joseki Dojo', josekiSub: '72 essential joseki from Beginner (10 kyu) to 4 Dan whole-board coordination: watch animated explanations and practice as Black or White!',
      jRand: '🎲 Random Quiz', jMoves: '{n} moves', jWatch: '👀 Watch Demo', jPractice: '🎯 Practice',
      jSideB: '⚫ As Black', jSideW: '⚪ As White', jRotate: '🔄 Switch Corner', jStep: 'Move {a} / {b}',
      jIntroB: 'You play Black! Find the next joseki move (or tap "👀 Watch Demo" / "💡 Hint").',
      jIntroW: 'You play White! Find the next joseki move (or tap "👀 Watch Demo" / "💡 Hint").',
      jWrong: 'Not the joseki move — try again!', jDemoStart: 'Watch each move carefully…',
      jDemoDone: 'Demo finished! Now try playing it yourself!',
      jWinTitle: '📐 Joseki Mastered!', jSwapSide: '🔁 Swap Sides', jNext: 'Next Joseki ➡️',
      jg_star: '4-4 Star', jg_komoku: '3-4 Komoku', jg_enclosure: 'Enclosure', jg_other: '3-3 / 3-5 / 4-5',
      sgTitle: 'Saved Games · Review', sgSaveBtn: '💾 Save Game', sgSaved: '💾 Game saved for review!', sgAutoSaved: '💾 Saved automatically to your game library',
      sgEmpty: 'No saved games yet! Finished games save automatically, or tap "💾 Save Game" anytime.',
      sgReview: '🔍 Review', sgContinue: '▶️ Resume', sgSgf: '📥 SGF', sgDelConfirm: 'Delete this saved game?',
      sgUnfinished: '⏸️ In progress', sgWonTag: '🏆 Won', sgLostTag: '💪 Lost',
      repTitle: 'Game Review', repNums: '🔢 Move #s', repAiBest: '💡 AI Suggest', repBranch: '⚔️ Play From Here',
      repNoteLbl: '📝 Reflection Note (auto-saved)', repNotePh: 'Write what you learned or missed in this game…',
      repStepInfo: 'Move {a} / {b}', repStartMsg: 'Step through moves to review, or tap "💡 AI Suggest" to see a stronger move!',
      repBranched: '⚔️ Playing on from move {n}!', repWinReview: '🔍 Review Game',
      homeResumeVs: '▶️ Resume Game (Move {n})', homeSavedBtn: '📜 Saved Games ({n})',
      ephemeralWarn: '⚠️ Private/Incognito or In-App browser detected — closing this window will clear saved data! Open in a regular Chrome/Safari window, or export a backup in Settings.',
      storageDetail: 'Saved: {s} puzzles · {j} joseki · {g} games · {f} flagged',
      flagBook: 'Flagged', flagBtn: '🚩 Flag', flagOn: '🚩 Flagged',
      flagModalTitle: '🚩 Flag Questionable Problem', flagModalSub: 'Flagged items appear under 🚩 Flagged so you can study them later (or copy the list to fix them).',
      flagReasonLbl: 'What seems wrong? (optional)',
      flagR_wrong_ans: '❌ Wrong answer', flagR_multi_ans: '🔀 Another solution works', flagR_odd_reply: '🤖 Odd computer reply', flagR_confusing: '❓ Confusing',
      flagNotePh: 'Add a quick note (optional), e.g., Black at B2 also seems to live…',
      flagSave: '🚩 Save Flag', flagRemove: '🗑️ Unflag', flagSavedToast: '🚩 Added to Flagged list!', flagRemovedToast: 'Removed flag',
      flagEmpty: 'No flagged questions yet.\nIf any puzzle or joseki answer looks questionable, tap "🚩 Flag" at the top right to save it here for later study!',
      flagStudySeq: '🚀 Study in order', flagCopyList: '📋 Copy Flagged List', flagCopied: '✅ Flagged list copied to clipboard!',
      flagOpen: '🔍 Open', flagEdit: '✏️ Note', flagReviewTag: '🚩 Flagged Study', flagRoundDone: '✅ Finished reviewing flagged questions!'
    }
  };
  function t(k, v) {
    var d = I18N[save.lang] || I18N.zh, s = d[k] !== undefined ? d[k] : (I18N.zh[k] !== undefined ? I18N.zh[k] : k);
    if (typeof s === 'string' && v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  function L(o) { return !o ? '' : (typeof o === 'string' ? o : (o[save.lang] || o.zh || o.en)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ================= save ================= */
  var SAVE_KEY = 'goKidsQuest.v1';
  var DEFAULT = { lang: 'zh', sound: true, stars: {}, josekiStars: {}, coins: 0, coinsEarned: 0, streak: 0, bestStreak: 0, badges: {},
    owned: { mascot: ['panda'], theme: ['wood'] }, mascot: 'panda', theme: 'wood', daily: { date: '', count: 0, claimed: false }, dailyDone: 0, unlockAll: false, bought: 0,
    wrongBook: {}, autoStar: true, wrongConquered: 0, vsStats: { played: 0, won: 0, byLevel: {} }, savedGames: [], flagged: {}, updatedAt: 0 };
  function normalizeSave(s) {
    var d = JSON.parse(JSON.stringify(DEFAULT));
    if (s && typeof s === 'object') Object.keys(s).forEach(function (k) { if (s[k] !== undefined) d[k] = s[k]; });
    if (!d.stars || typeof d.stars !== 'object') d.stars = {};
    if (!d.josekiStars || typeof d.josekiStars !== 'object') d.josekiStars = {};
    if (!d.badges || typeof d.badges !== 'object') d.badges = {};
    if (!d.owned || typeof d.owned !== 'object') d.owned = { mascot: ['panda'], theme: ['wood'] };
    if (!Array.isArray(d.owned.mascot) || !d.owned.mascot.length) d.owned.mascot = ['panda'];
    if (!Array.isArray(d.owned.theme) || !d.owned.theme.length) d.owned.theme = ['wood'];
    if (!d.daily || typeof d.daily !== 'object') d.daily = { date: '', count: 0, claimed: false };
    if (!d.wrongBook || typeof d.wrongBook !== 'object') d.wrongBook = {};
    if (d.autoStar === undefined) d.autoStar = true;
    if (!d.wrongConquered) d.wrongConquered = 0;
    if (!d.vsStats || typeof d.vsStats !== 'object') d.vsStats = { played: 0, won: 0, byLevel: {} };
    if (!d.vsStats.byLevel || typeof d.vsStats.byLevel !== 'object') d.vsStats.byLevel = {};
    if (!Array.isArray(d.savedGames)) d.savedGames = [];
    if (!d.flagged || typeof d.flagged !== 'object') d.flagged = {};
    return d;
  }
  function hasProgress(s) {
    if (!s) return false;
    return (s.coinsEarned > 0) || (s.stars && Object.keys(s.stars).length > 0) || (s.josekiStars && Object.keys(s.josekiStars).length > 0) ||
      (s.wrongBook && Object.keys(s.wrongBook).length > 0) || (Array.isArray(s.savedGames) && s.savedGames.length > 0) ||
      (s.flagged && Object.keys(s.flagged).length > 0);
  }
  var lsOk = (function () {
    try {
      var k = 'goKidsQuest.probe';
      localStorage.setItem(k, '1');
      var ok = localStorage.getItem(k) === '1';
      localStorage.removeItem(k);
      return ok;
    } catch (e) { return false; }
  })();
  var hadLocalSave = false;
  var save = (function () {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) { hadLocalSave = true; return normalizeSave(JSON.parse(raw)); }
    } catch (e) { lsOk = false; }
    return normalizeSave(null);
  })();
  var idbOk = false, idbChecked = false, pendingIdbFlush = false;
  var ephemeralSuspect = (function () {
    try {
      var ua = (navigator && navigator.userAgent) || '';
      return /MicroMessenger|FBAN|FBAV|Instagram|Line\/|QQ\//i.test(ua);
    } catch (e) { return false; }
  })();
  try {
    if (navigator && navigator.storage) {
      if (navigator.storage.persist) navigator.storage.persist().catch(function () { });
      if (navigator.storage.estimate && /Chrome\//i.test((navigator.userAgent || '')) && !/Edg\//i.test(navigator.userAgent || '')) {
        navigator.storage.estimate().then(function (est) {
          if (est && est.quota && est.quota < 150 * 1024 * 1024) {
            ephemeralSuspect = true;
            updateStorageWarn();
          }
        }).catch(function () { });
      }
    }
  } catch (e) { }
  function idbOpen(cb) {
    try {
      if (!window.indexedDB) { idbChecked = true; return; }
      var req = indexedDB.open('goKidsQuestDB', 1);
      req.onupgradeneeded = function () { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv'); };
      req.onsuccess = function () { idbOk = true; cb(req.result); };
      req.onerror = function () { idbOk = false; idbChecked = true; };
    } catch (e) { idbOk = false; idbChecked = true; }
  }
  function idbWrite(data) {
    idbOpen(function (db) {
      try { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(data, 'save'); } catch (e) { }
    });
  }
  function idbRead(cb) {
    idbOpen(function (db) {
      try {
        var tx = db.transaction('kv', 'readonly'), r = tx.objectStore('kv').get('save');
        r.onsuccess = function () { cb(r.result || null); };
        r.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  }
  var warnDismissed = false;
  function updateStorageWarn() {
    var el = $('#storageWarn'); if (!el) return;
    if ((lsOk && !ephemeralSuspect) || warnDismissed) { el.classList.add('hidden'); return; }
    el.innerHTML = '<span>' + (lsOk ? t('ephemeralWarn') : t('storageWarn')) + '</span><button id="dismissWarn">' + t('gotIt') + '</button>';
    el.classList.remove('hidden');
    var b = $('#dismissWarn'); if (b) b.onclick = function () { warnDismissed = true; el.classList.add('hidden'); };
  }
  function persist(forceIdb) {
    save.updatedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      lsOk = true;
    } catch (e) {
      lsOk = false;
      updateStorageWarn();
    }
    if (idbChecked || forceIdb) idbWrite(JSON.parse(JSON.stringify(save)));
    else pendingIdbFlush = true;
  }
  function encodeBackup(obj) {
    return 'GOQUEST1:' + btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
  }
  function decodeBackup(text) {
    var str = (text || '').trim();
    if (!str) return null;
    if (str.indexOf('GOQUEST1:') === 0) str = decodeURIComponent(escape(atob(str.slice(9).trim())));
    var obj = JSON.parse(str);
    if (!obj || typeof obj !== 'object' || (!obj.stars && !obj.wrongBook && obj.coins === undefined)) return null;
    return normalizeSave(obj);
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function daily() { if (save.daily.date !== today()) save.daily = { date: today(), count: 0, claimed: false }; return save.daily; }
  var DAILY_GOAL = 5;

  /* ================= data helpers ================= */
  var BOOKS = [
    { id: 'grade', emoji: '📘', zh: '阶梯闯关 · 入门到5级', en: 'Starter to 5 kyu · Ladder', dzh: '入门 → 10级 → 5级 综合闯关与强化', den: 'Step-by-step progression from beginner to 5 kyu' },
    { id: 'tesuji1', emoji: '📗', zh: '手筋专项 · 入门到10级', en: 'Tesuji · Beginner to 10 kyu', dzh: '叫吃、双吃、征子、枷吃、倒扑、救子、边角吃子', den: 'Atari, double atari, ladders, nets, snapbacks, escapes' },
    { id: 'tesuji2', emoji: '📙', zh: '手筋与对杀 · 10级到5级', en: 'Tesuji & Races · 10–5 kyu', dzh: '长征、弃子妙手、枷吃进阶、边角妙手、对杀紧气', den: 'Long ladders, sacrifices, nets, edge tesuji, capture races' },
    { id: 'life', emoji: '📕', zh: '死活专项 · 入门到5级', en: 'Life & Death · 10–5 kyu', dzh: '角部/边上一步、三步、扑杀与五步以上深度计算', den: 'Corner & side killing, living, throw-ins, 5+ move reading' }
  ];
  function bookOf(lv) { return lv.book || 'grade'; }
  var ALL = [], BY_ID = {}, JOSEKI_BY_ID = {};
  LEVELS.forEach(function (lv, li) { lv.problems.forEach(function (p, pi) { var it = { li: li, pi: pi, p: p }; ALL.push(it); BY_ID[p.id] = it; }); });
  JOSEKI.forEach(function (j, ji) { JOSEKI_BY_ID[j.id] = { ji: ji, j: j }; });
  function flagKey(kind, id) { return kind === 'joseki' ? ('joseki:' + id) : id; }
  function getFlag(kind, id) { return (save.flagged && save.flagged[flagKey(kind, id)]) || null; }
  function isFlagged(kind, id) { return !!getFlag(kind, id); }
  function setFlag(kind, id, reason, note) {
    if (!save.flagged || typeof save.flagged !== 'object') save.flagged = {};
    var k = flagKey(kind, id), prev = save.flagged[k];
    save.flagged[k] = {
      kind: kind, id: id, reason: reason || '', note: (note || '').trim(),
      at: Date.now(), date: prev && prev.date ? prev.date : nowStamp()
    };
    persist(); updateTop();
  }
  function removeFlag(key) {
    if (!save.flagged || !save.flagged[key]) return;
    delete save.flagged[key];
    persist(); updateTop();
  }
  function flaggedItems() {
    var map = save.flagged || {}, out = [];
    Object.keys(map).forEach(function (k) {
      var info = map[k]; if (!info) return;
      if (info.kind === 'joseki') {
        var jr = JOSEKI_BY_ID[info.id];
        if (jr) out.push({ key: k, kind: 'joseki', id: info.id, info: info, jref: jr });
      } else {
        var pr = BY_ID[info.id || k];
        if (pr) out.push({ key: k, kind: 'prob', id: info.id || k, info: info, ref: pr });
      }
    });
    out.sort(function (a, b) { return (b.info.at || 0) - (a.info.at || 0); });
    return out;
  }
  function flagCount() { return flaggedItems().length; }
  function openFlagModal(kind, id, label, onChanged) {
    var cur = getFlag(kind, id);
    var selReason = cur ? (cur.reason || '') : '';
    var reasons = ['wrong_ans', 'multi_ans', 'odd_reply', 'confusing'];
    modal('<h2>' + t('flagModalTitle') + '</h2>' +
      '<div style="margin:6px 0"><span class="flag-id">' + id + '</span> <span style="font-size:14px;font-weight:800">' + label.replace(/</g, '&lt;') + '</span></div>' +
      '<p style="font-size:13px;color:#6b5a52;margin:6px 0">' + t('flagModalSub') + '</p>' +
      '<div style="font-size:13px;font-weight:800;margin-top:8px">' + t('flagReasonLbl') + '</div>' +
      '<div class="flag-reasons">' + reasons.map(function (r) {
        return '<button type="button" class="flag-rpill ' + (selReason === r ? 'on' : '') + '" data-fr="' + r + '">' + t('flagR_' + r) + '</button>';
      }).join('') + '</div>' +
      '<textarea id="flagNoteIn" class="note-box" placeholder="' + t('flagNotePh') + '"></textarea>' +
      '<div class="modal-actions">' +
        (cur ? '<button class="btn gray" id="mFlagRem">' + t('flagRemove') + '</button>' : '') +
        '<button class="btn gray" id="mFlagCancel">' + t('close') + '</button>' +
        '<button class="btn mint" id="mFlagSave">' + t('flagSave') + '</button>' +
      '</div>');
    var ni = $('#flagNoteIn'); ni.value = cur ? (cur.note || '') : '';
    Array.prototype.forEach.call(document.querySelectorAll('[data-fr]'), function (el) {
      el.onclick = function () {
        var r = el.getAttribute('data-fr');
        selReason = (selReason === r) ? '' : r;
        Array.prototype.forEach.call(document.querySelectorAll('[data-fr]'), function (b) {
          b.classList.toggle('on', b.getAttribute('data-fr') === selReason);
        });
      };
    });
    $('#mFlagCancel').onclick = closeModal;
    var rm = $('#mFlagRem');
    if (rm) rm.onclick = function () {
      sfx('tap'); removeFlag(flagKey(kind, id)); closeModal(); toast(t('flagRemovedToast'));
      if (onChanged) onChanged();
    };
    $('#mFlagSave').onclick = function () {
      sfx('good'); setFlag(kind, id, selReason, ni.value); closeModal(); toast(t('flagSavedToast'));
      if (onChanged) onChanged();
    };
  }
  function formatFlaggedReport() {
    var items = flaggedItems();
    return items.map(function (it, i) {
      var title, loc;
      if (it.kind === 'joseki') {
        var tr = JTIERS.filter(function (x) { return x.id === it.jref.j.tier; })[0];
        loc = (tr ? L(tr) : 'Joseki');
        title = L(it.jref.j.name);
      } else {
        var lv = LEVELS[it.ref.li];
        loc = L(lv.rank) + ' ' + L(lv.name) + ' #' + (it.ref.pi + 1);
        title = L(it.ref.p.title);
      }
      var rTxt = it.info.reason ? (' [' + t('flagR_' + it.info.reason) + ']') : '';
      var nTxt = it.info.note ? (' — ' + it.info.note) : '';
      return (i + 1) + '. [' + it.id + '] ' + loc + ' · ' + title + rTxt + nTxt;
    }).join('\n');
  }
  function isStarred(id) { return !!save.wrongBook[id]; }
  function wrongItems(filter) {
    var ids = Object.keys(save.wrongBook).filter(function (id) { return !!BY_ID[id]; });
    ids.sort(function (a, b) { return (save.wrongBook[b].at || 0) - (save.wrongBook[a].at || 0); });
    if (filter === 'todo') ids = ids.filter(function (id) { return !(save.wrongBook[id].clean > 0); });
    else if (filter === 'done') ids = ids.filter(function (id) { return save.wrongBook[id].clean > 0; });
    return ids.map(function (id) { return { id: id, info: save.wrongBook[id], ref: BY_ID[id] }; });
  }
  function wrongCount() { return Object.keys(save.wrongBook).filter(function (id) { return !!BY_ID[id]; }).length; }
  function addWrong(id, isMistake) {
    var existed = !!save.wrongBook[id];
    var e = save.wrongBook[id] || { wrong: 0, clean: 0, at: 0 };
    if (isMistake) { e.wrong = (e.wrong || 0) + 1; e.clean = 0; }
    e.at = Date.now();
    save.wrongBook[id] = e;
    persist(); updateTop();
    return !existed;
  }
  function removeWrong(id) {
    if (!save.wrongBook[id]) return;
    delete save.wrongBook[id];
    persist(); updateTop();
  }
  function toggleStar(id) {
    if (isStarred(id)) { removeWrong(id); toast(t('unstarred')); return false; }
    addWrong(id, false); toast(t('manualStarred')); return true;
  }
  function totalStars() {
    var s = 0;
    Object.keys(save.stars).forEach(function (k) { s += save.stars[k]; });
    Object.keys(save.josekiStars || {}).forEach(function (k) { s += save.josekiStars[k]; });
    return s;
  }
  function josekiSolvedCount() { return JOSEKI.filter(function (j) { return (save.josekiStars[j.id] || 0) > 0; }).length; }
  function solvedCount(filter) { return ALL.filter(function (x) { return save.stars[x.p.id] > 0 && (!filter || filter(x.p)); }).length; }
  function levelSolved(li) { return LEVELS[li].problems.filter(function (p) { return save.stars[p.id] > 0; }).length; }
  function levelStars(li) { return LEVELS[li].problems.reduce(function (a, p) { return a + (save.stars[p.id] || 0); }, 0); }
  function reqIndex(li) {
    var lv = LEVELS[li];
    if (lv.requires === null) return -1;
    if (typeof lv.requires === 'string') {
      for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === lv.requires) return i;
      return -1;
    }
    return li > 0 ? li - 1 : -1;
  }
  function unlockNeed(li) { var r = reqIndex(li); return r < 0 ? 0 : Math.ceil(LEVELS[r].problems.length * 0.6); }
  function lockedText(li) {
    var r = reqIndex(li);
    return t('locked', { n: unlockNeed(li), lv: r >= 0 ? L(LEVELS[r].name) : '' });
  }
  function levelUnlocked(li) { var r = reqIndex(li); return r < 0 || save.unlockAll || levelSolved(r) >= unlockNeed(li); }

  var RANKS = [
    { min: 0, icon: '🌱', zh: '围棋小豆苗', en: 'Go Sprout' },
    { min: 10, icon: '🐣', zh: '小小棋手', en: 'Little Player' },
    { min: 30, icon: '⭐', zh: '棋坛新星', en: 'Rising Star' },
    { min: 55, icon: '🥋', zh: '吃子高手', en: 'Capture Pro' },
    { min: 85, icon: '🧙', zh: '死活大师', en: 'Life & Death Wizard' },
    { min: 130, icon: '👑', zh: '小棋王', en: 'Little Go King' },
    { min: 220, icon: '🐉', zh: '围棋大侠', en: 'Go Hero' },
    { min: 350, icon: '🌟', zh: '弈林宗师', en: 'Go Grandmaster' }
  ];
  function rankOf(s) { var r = RANKS[0]; RANKS.forEach(function (x) { if (s >= x.min) r = x; }); return r; }
  function nextRank(s) { for (var i = 0; i < RANKS.length; i++) if (RANKS[i].min > s) return RANKS[i]; return null; }

  var MASCOTS = [
    { id: 'panda', e: '🐼', price: 0, zh: '熊猫宝宝', en: 'Panda' },
    { id: 'cat', e: '🐱', price: 40, zh: '小猫咪', en: 'Kitty' },
    { id: 'tiger', e: '🐯', price: 60, zh: '小老虎', en: 'Tiger' },
    { id: 'fox', e: '🦊', price: 80, zh: '小狐狸', en: 'Fox' },
    { id: 'robot', e: '🤖', price: 120, zh: '机器人', en: 'Robot' },
    { id: 'penguin', e: '🐧', price: 150, zh: '企鹅', en: 'Penguin' },
    { id: 'dragon', e: '🐲', price: 220, zh: '小飞龙', en: 'Dragon' },
    { id: 'unicorn', e: '🦄', price: 300, zh: '独角兽', en: 'Unicorn' },
    { id: 'owl', e: '🦉', price: 400, zh: '猫头鹰博士', en: 'Wise Owl' },
    { id: 'alien', e: '👾', price: 500, zh: '星空棋手', en: 'Star Invader' }
  ];
  var THEMES = [
    { id: 'wood', price: 0, c: '#e9b96e', l: '#4b3218', zh: '经典木纹', en: 'Classic wood' },
    { id: 'mint', price: 60, c: '#bfead9', l: '#24574a', zh: '薄荷清凉', en: 'Mint' },
    { id: 'ocean', price: 90, c: '#b8dcf7', l: '#1d4870', zh: '蓝色海洋', en: 'Ocean' },
    { id: 'candy', price: 120, c: '#ffd1e3', l: '#7a2950', zh: '草莓糖果', en: 'Candy' },
    { id: 'night', price: 180, c: '#2d3561', l: '#c9d3ff', zh: '星空夜晚', en: 'Starry night' },
    { id: 'bamboo', price: 240, c: '#d8e6b8', l: '#325229', zh: '竹林清风', en: 'Bamboo Grove' }
  ];
  function mascotE() { var m = MASCOTS.filter(function (x) { return x.id === save.mascot; })[0]; return m ? m.e : '🐼'; }

  var CAT_ICON = { capture: '🍪', tesuji: '✨', life: '👀', semeai: '⚔️' };
  var BADGES = [
    { id: 'first', ic: '🎉', zh: '第一步', en: 'First Step', dzh: '解出第一道题', den: 'Solve your first puzzle', ok: function () { return solvedCount() >= 1; } },
    { id: 'ten', ic: '🔟', zh: '十全十美', en: 'Perfect Ten', dzh: '解出 10 道题', den: 'Solve 10 puzzles', ok: function () { return solvedCount() >= 10; } },
    { id: 'thirty', ic: '🎯', zh: '百发百中', en: 'Sharpshooter', dzh: '解出 30 道题', den: 'Solve 30 puzzles', ok: function () { return solvedCount() >= 30; } },
    { id: 'fifty', ic: '🏅', zh: '半百达人', en: 'Half Century', dzh: '解出 50 道题', den: 'Solve 50 puzzles', ok: function () { return solvedCount() >= 50; } },
    { id: 'hundred', ic: '💯', zh: '百题王者', en: 'Centurion', dzh: '解出 100 道题', den: 'Solve 100 puzzles', ok: function () { return solvedCount() >= 100; } },
    { id: 'all', ic: '🏯', zh: '全部通关', en: 'Champion', dzh: '解出所有题目', den: 'Solve every puzzle', ok: function () { return solvedCount() >= ALL.length; } },
    { id: 'streak3', ic: '🔥', zh: '小火苗', en: 'On Fire', dzh: '连续 3 题一次答对', den: '3 first-try solves in a row', ok: function () { return save.bestStreak >= 3; } },
    { id: 'streak5', ic: '⚡', zh: '闪电侠', en: 'Lightning', dzh: '连续 5 题一次答对', den: '5 first-try solves in a row', ok: function () { return save.bestStreak >= 5; } },
    { id: 'streak10', ic: '🌋', zh: '火山爆发', en: 'Volcano', dzh: '连续 10 题一次答对', den: '10 first-try solves in a row', ok: function () { return save.bestStreak >= 10; } },
    { id: 'perfect10', ic: '💎', zh: '钻石棋手', en: 'Diamond', dzh: '10 道题得到 3 颗星', den: '3 stars on 10 puzzles', ok: function () { return ALL.filter(function (x) { return save.stars[x.p.id] === 3; }).length >= 10; } },
    { id: 'capture', ic: '🍪', zh: '吃子小能手', en: 'Capture Kid', dzh: '解出 12 道吃子题', den: 'Solve 12 capturing puzzles', ok: function () { return solvedCount(function (p) { return p.cat === 'capture'; }) >= 12; } },
    { id: 'tesuji', ic: '✨', zh: '手筋魔法师', en: 'Tesuji Magician', dzh: '解出 15 道手筋题', den: 'Solve 15 tesuji puzzles', ok: function () { return solvedCount(function (p) { return p.cat === 'tesuji'; }) >= 15; } },
    { id: 'life', ic: '👀', zh: '火眼金睛', en: 'Eagle Eye', dzh: '解出 20 道死活题', den: 'Solve 20 life & death puzzles', ok: function () { return solvedCount(function (p) { return p.cat === 'life'; }) >= 20; } },
    { id: 'semeai', ic: '⚔️', zh: '对杀小将军', en: 'Race General', dzh: '解出 8 道对杀题', den: 'Solve 8 capture-race puzzles', ok: function () { return solvedCount(function (p) { return p.cat === 'semeai'; }) >= 8; } },
    { id: 'daily1', ic: '📅', zh: '每日打卡', en: 'Daily Hero', dzh: '完成一次今日任务', den: 'Finish a daily quest', ok: function () { return save.dailyDone >= 1; } },
    { id: 'daily7', ic: '🗓️', zh: '坚持一周', en: 'One Week', dzh: '完成 7 次今日任务', den: 'Finish 7 daily quests', ok: function () { return save.dailyDone >= 7; } },
    { id: 'rich', ic: '💰', zh: '小富翁', en: 'Rich Kid', dzh: '累计赚到 300 金币', den: 'Earn 300 coins in total', ok: function () { return save.coinsEarned >= 300; } },
    { id: 'shopper', ic: '🛍️', zh: '购物达人', en: 'Shopper', dzh: '在商店买一件宝物', den: 'Buy something in the shop', ok: function () { return save.bought >= 1; } },
    { id: 'wrong5', ic: '📝', zh: '错题克星', en: 'Mistake Buster', dzh: '独立攻克 5 次错题集里的题', den: 'Solve 5 Wrong Book puzzles cleanly', ok: function () { return save.wrongConquered >= 5; } },
    { id: 'aiFirst', ic: '🤖', zh: '初次对弈', en: 'First Match', dzh: '和电脑下完第一盘完整对局', den: 'Finish your first full game vs AI', ok: function () { return save.vsStats.played >= 1; } },
    { id: 'aiWin', ic: '🏅', zh: '战胜电脑', en: 'AI Challenger', dzh: '在人机对弈中赢一盘', den: 'Win a full game against the AI', ok: function () { return save.vsStats.won >= 1; } },
    { id: 'aiDan', ic: '🐉', zh: '高段棋士', en: 'Dan Victor', dzh: '在 1 段或 2 段对局中战胜电脑', den: 'Beat the 1-dan or 2-dan AI', ok: function () { return ((save.vsStats.byLevel.d1 || 0) + (save.vsStats.byLevel.d2 || 0)) >= 1; } },
    { id: 'jos5', ic: '📐', zh: '定式入门', en: 'Joseki Novice', dzh: '掌握 5 个基础定式', den: 'Master 5 joseki', ok: function () { return josekiSolvedCount() >= 5; } },
    { id: 'jos15', ic: '📚', zh: '定式达人', en: 'Joseki Scholar', dzh: '掌握 20 个定式', den: 'Master 20 joseki', ok: function () { return josekiSolvedCount() >= 20; } },
    { id: 'josWhole', ic: '👑', zh: '大局观大师', en: 'Whole-Board Pro', dzh: '掌握 8 个 3~4段全局配合定式', den: 'Master 8 whole-board 3–4 dan joseki', ok: function () { return JOSEKI.filter(function (j) { return j.tier === 't5' && (save.josekiStars[j.id] || 0) > 0; }).length >= 8; } },
    { id: 'josAll', ic: '🎓', zh: '定式宗师', en: 'Joseki Master', dzh: '掌握全部定式（初级到4段）', den: 'Master all joseki (10k–4d)', ok: function () { return JOSEKI.length > 0 && josekiSolvedCount() >= JOSEKI.length; } }
  ];
  LEVELS.forEach(function (lv, li) {
    BADGES.push({ id: 'lv_' + lv.id, ic: lv.emoji, zh: lv.name.zh + ' 毕业', en: lv.name.en + ' graduate',
      dzh: '解出「' + lv.name.zh + '」全部题目', den: 'Solve all of ' + lv.name.en, ok: function () { return levelSolved(li) === lv.problems.length; } });
  });
  function checkBadges() {
    var got = [];
    BADGES.forEach(function (b) { if (!save.badges[b.id] && b.ok()) { save.badges[b.id] = today(); got.push(b); } });
    return got;
  }

  /* ================= sound ================= */
  var AC = null;
  function ac() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } return AC; }
  function tone(f, dur, type, vol, when, f2) {
    var a = ac(); if (!a) return;
    var t0 = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol || .2, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  function click() {
    var a = ac(); if (!a) return;
    var len = Math.floor(a.sampleRate * .05), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 1.2; g.gain.value = .9;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  }
  function sfx(n) {
    if (!save.sound) return;
    try {
      if (n === 'stone') click();
      else if (n === 'good') { tone(880, .12, 'sine', .15); tone(1320, .18, 'sine', .15, .09); }
      else if (n === 'wrong') { tone(330, .22, 'triangle', .22, 0, 260); tone(250, .32, 'triangle', .22, .16, 180); }
      else if (n === 'capture') { [0, .06, .12].forEach(function (w, i) { tone(700 + i * 200, .08, 'square', .06, w); }); }
      else if (n === 'win') { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, .3, 'triangle', .2, i * .11); }); }
      else if (n === 'coin') { tone(1250, .08, 'square', .06); tone(1660, .16, 'square', .06, .08); }
      else if (n === 'tap') tone(520, .06, 'sine', .08);
    } catch (e) { }
  }

  /* ================= confetti ================= */
  var cv = $('#confetti'), cx = cv.getContext('2d'), parts = [], confRunning = false;
  function confetti() {
    cv.width = innerWidth; cv.height = innerHeight;
    var cols = ['#ff7a59', '#ffc93c', '#3cc6a8', '#5aa9ff', '#c77dff', '#ff5d8f'];
    for (var i = 0; i < 160; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 4, s: 6 + Math.random() * 7, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 0 });
    if (!confRunning) { confRunning = true; requestAnimationFrame(stepConf); }
  }
  function stepConf() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(function (p) { return p.life < 160 && p.y < cv.height + 30; });
    parts.forEach(function (p) {
      p.life++; p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore();
    });
    if (parts.length) requestAnimationFrame(stepConf); else { confRunning = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ================= toast / modal ================= */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2400);
  }
  function modal(html) { $('#modalCard').innerHTML = html; $('#modal').classList.remove('hidden'); }
  function closeModal() { $('#modal').classList.add('hidden'); }

  /* ================= top bar ================= */
  function updateTop() {
    var s = totalStars(), r = rankOf(s);
    $('#statStars').textContent = s;
    $('#statCoins').textContent = save.coins;
    $('#statStreak').textContent = save.streak;
    $('#statRank').textContent = r.icon + ' ' + L(r);
    $('#appName').textContent = t('appName');
    $('#langBtn').textContent = save.lang === 'zh' ? 'EN' : '中';
    var wb = $('#wrongBadge');
    if (wb) {
      var wc = wrongCount();
      wb.textContent = wc;
      wb.classList.toggle('hidden', wc === 0);
    }
    var fb = $('#flagBadge');
    if (fb) {
      var fc = flagCount();
      fb.textContent = fc;
      fb.classList.toggle('hidden', fc === 0);
    }
    document.body.setAttribute('data-theme', save.theme);
    document.documentElement.lang = save.lang === 'zh' ? 'zh' : 'en';
    updateStorageWarn();
  }

  /* ================= screens ================= */
  var current = 'home';
  function go(name, arg) {
    if (G && G.timer) { clearTimeout(G.timer); }
    if (name !== 'play') G = null;
    if (J && J.timer) { clearTimeout(J.timer); J.timer = null; }
    if (name !== 'jplay') J = null;
    if (V && name !== 'vsgame') {
      if (V.cancel) { V.cancel(); V.cancel = null; }
      if (V.moves && V.moves.length && V.state !== 'done') saveCurrentVsGame('', undefined, true);
    }
    if (R && name !== 'vsreplay') { if (R.timer) { clearInterval(R.timer); R.timer = null; } if (R.cancel) { R.cancel(); R.cancel = null; } }
    current = name;
    updateTop();
    if (name === 'home') renderHome();
    else if (name === 'map') renderMap();
    else if (name === 'joseki') renderJosekiLobby();
    else if (name === 'jplay') renderJosekiPlay();
    else if (name === 'vsai') renderVsLobby();
    else if (name === 'vsgame') renderVsGame();
    else if (name === 'vsreplay') renderVsReplay();
    else if (name === 'wrong') renderWrong();
    else if (name === 'flagged') renderFlagged();
    else if (name === 'level') renderLevel(arg);
    else if (name === 'badges') renderBadges();
    else if (name === 'shop') renderShop();
    else if (name === 'settings') renderSettings();
    window.scrollTo(0, 0);
  }

  function firstUnsolved() {
    for (var i = 0; i < ALL.length; i++) { var x = ALL[i]; if (levelUnlocked(x.li) && !save.stars[x.p.id]) return x; }
    return null;
  }

  function latestUnfinishedGame() {
    var list = save.savedGames || [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (g && g.won === null && !g.result && g.moves && g.moves.length > 0) return g;
    }
    return null;
  }

  function renderHome() {
    var s = totalStars(), r = rankOf(s), nr = nextRank(s), dl = daily();
    var pct = nr ? Math.round((s - r.min) / (nr.min - r.min) * 100) : 100;
    var unf = latestUnfinishedGame(), sgCnt = (save.savedGames || []).length, flCnt = flagCount();
    screen.innerHTML =
      '<div class="home">' +
      '<div class="card hero"><div class="mascot-big">' + mascotE() + '</div><h1>' + t('appName') + '</h1><p>' + t('hello') + '</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:8px">' +
      '<button class="btn big" id="bStart">🚀 ' + t('start') + '</button>' +
      (firstUnsolved() && solvedCount() ? '<button class="btn big mint" id="bCont">▶️ ' + t('cont') + '</button>' : '') +
      '<button class="btn big sky" id="bJoseki">📐 ' + t('josekiBtn') + '</button>' +
      '<button class="btn big mint" id="bVsAi">🤖 ' + t('vsAi') + '</button>' +
      (unf ? '<button class="btn big sun" id="bResumeVs">' + t('homeResumeVs', { n: unf.moves.length }) + '</button>' : '') +
      (sgCnt ? '<button class="btn big gray" id="bSavedGames">' + t('homeSavedBtn', { n: sgCnt }) + '</button>' : '') +
      '<button class="btn big sky" id="bRand">🎲 ' + t('rand') + '</button>' +
      '<button class="btn big sun" id="bWrong">📝 ' + t('wrongBook') + (wrongCount() ? ' (' + wrongCount() + ')' : '') + '</button>' +
      (flCnt ? '<button class="btn big gray" id="bFlagged">🚩 ' + t('flagBook') + ' (' + flCnt + ')</button>' : '') + '</div></div>' +
      '<div class="side-cards">' +
      '<div class="card rank-card"><div class="rank-row"><div class="rank-icon">' + r.icon + '</div><div style="flex:1"><h3>' + L(r) + '</h3>' +
      '<div>' + (nr ? t('nextRank', { n: nr.min - s, name: L(nr) }) : t('maxRank')) + '</div><div class="progress"><div style="width:' + pct + '%"></div></div></div></div></div>' +
      '<div class="card daily"><div class="row"><div class="chest">' + (dl.claimed ? '🎁' : '🧰') + '</div><div style="flex:1"><h3>' + t('daily') + '</h3>' +
      '<div>' + (dl.claimed ? t('chestReady') : t('dailyText', { c: Math.min(dl.count, DAILY_GOAL), n: DAILY_GOAL })) + '</div>' +
      '<div class="progress"><div style="width:' + Math.min(100, dl.count / DAILY_GOAL * 100) + '%"></div></div></div></div></div>' +
      '<div class="card howto"><ul style="margin:0;padding-left:20px">' + t('howto').map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ul></div>' +
      '</div></div>';
    $('#bStart').onclick = function () { sfx('tap'); go('map'); };
    var bc = $('#bCont'); if (bc) bc.onclick = function () { var x = firstUnsolved(); if (x) startProblem(x.li, x.pi); };
    $('#bJoseki').onclick = function () { sfx('tap'); go('joseki'); };
    $('#bVsAi').onclick = function () { sfx('tap'); go('vsai'); };
    var brv = $('#bResumeVs'); if (brv && unf) brv.onclick = function () { sfx('tap'); resumeSavedGame(unf, unf.moves.length); };
    var bsg = $('#bSavedGames'); if (bsg) bsg.onclick = function () { sfx('tap'); go('vsai'); };
    $('#bRand').onclick = function () { sfx('tap'); startRandom(null); };
    $('#bWrong').onclick = function () { sfx('tap'); go('wrong'); };
    var bfl = $('#bFlagged'); if (bfl) bfl.onclick = function () { sfx('tap'); go('flagged'); };
  }

  function startRandom(bookId) {
    var pool = ALL.filter(function (x) {
      return levelUnlocked(x.li) && (!bookId || bookOf(LEVELS[x.li]) === bookId);
    });
    var fresh = pool.filter(function (x) { return !save.stars[x.p.id]; });
    var pickFrom = fresh.length ? fresh : pool;
    if (!pickFrom.length) return;
    var x = pick(pickFrom);
    startProblem(x.li, x.pi);
  }

  var mapBook = 'all';
  function renderMap() {
    var tabs = '<div class="book-tabs">' +
      '<button class="book-tab ' + (mapBook === 'all' ? 'on' : '') + '" data-book="all">' + t('allBooks') + ' (' + ALL.length + ')</button>' +
      BOOKS.map(function (b) {
        var cnt = LEVELS.reduce(function (a, lv) { return a + (bookOf(lv) === b.id ? lv.problems.length : 0); }, 0);
        return '<button class="book-tab ' + (mapBook === b.id ? 'on' : '') + '" data-book="' + b.id + '">' + b.emoji + ' ' + L(b) + ' (' + cnt + ')</button>';
      }).join('') + '</div>';
    var showBooks = mapBook === 'all' ? BOOKS : BOOKS.filter(function (b) { return b.id === mapBook; });
    var sections = showBooks.map(function (b) {
      var cards = [];
      var bSolved = 0, bTotal = 0;
      LEVELS.forEach(function (lv, li) {
        if (bookOf(lv) !== b.id) return;
        var un = levelUnlocked(li), sol = levelSolved(li), n = lv.problems.length;
        bSolved += sol; bTotal += n;
        cards.push('<div class="level-card ' + (un ? '' : 'locked') + '" data-li="' + li + '" style="background:linear-gradient(135deg,' + lv.color[0] + ',' + lv.color[1] + ')">' +
          '<div class="emoji">' + lv.emoji + '</div><div class="lv-rank">' + L(lv.rank) + '</div><div class="lv-name">' + L(lv.name) + '</div>' +
          '<div class="lv-desc">' + L(lv.desc) + '</div>' +
          '<div class="lv-prog"><span>✅ ' + sol + ' / ' + n + '</span><span>⭐ ' + levelStars(li) + ' / ' + n * 3 + '</span></div>' +
          '<div class="progress"><div style="width:' + (sol / n * 100) + '%;background:#fff"></div></div>' +
          (un ? '' : '<div class="lock"><span>🔒</span>' + lockedText(li) + '</div>') + '</div>');
      });
      return '<section class="book-sec"><div class="book-hdr"><div><h3>' + b.emoji + ' ' + L(b) + '</h3><div class="book-sub">' + (save.lang === 'zh' ? b.dzh : b.den) + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="pill">✅ ' + bSolved + ' / ' + bTotal + '</span>' +
        '<button class="btn small sky" data-rand="' + b.id + '">🎲 ' + t('rand') + '</button></div></div><div class="map">' + cards.join('') + '</div></section>';
    }).join('');
    screen.innerHTML = '<div class="header-row"><h2>🗺️ ' + t('map') + '</h2><span class="pill">✅ ' + solvedCount() + ' / ' + ALL.length + '</span></div>' + tabs + sections;
    Array.prototype.forEach.call(screen.querySelectorAll('.book-tab'), function (el) {
      el.onclick = function () { mapBook = el.getAttribute('data-book'); sfx('tap'); renderMap(); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-rand]'), function (el) {
      el.onclick = function () { sfx('tap'); startRandom(el.getAttribute('data-rand')); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('.level-card'), function (el) {
      el.onclick = function () { var li = +el.getAttribute('data-li'); if (levelUnlocked(li)) { sfx('tap'); go('level', li); } else { sfx('wrong'); toast('🔒 ' + lockedText(li)); } };
    });
  }

  function starStr(n, max) { var s = ''; for (var i = 0; i < (max || 3); i++) s += i < n ? '<span class="s-on">⭐</span>' : '<span class="s-off">⭐</span>'; return s; }

  function renderLevel(li) {
    var lv = LEVELS[li];
    screen.innerHTML = '<div class="header-row"><button class="btn small gray" id="bBack">' + t('back') + '</button><h2>' + lv.emoji + ' ' + L(lv.rank) + ' · ' + L(lv.name) + '</h2>' +
      '<span class="pill">⭐ ' + levelStars(li) + ' / ' + lv.problems.length * 3 + '</span></div>' +
      '<div class="tiles">' + lv.problems.map(function (p, pi) {
        var st = save.stars[p.id] || 0;
        return '<div class="tile ' + (st ? 'done' : '') + '" data-pi="' + pi + '">' +
          (isFlagged('prob', p.id) ? '<span class="pin-l" title="Flagged">🚩</span>' : '') +
          (isStarred(p.id) ? '<span class="pin" title="Wrong Book">⭐</span>' : '') +
          '<div class="num">' + (pi + 1) + '</div><div class="cat">' + CAT_ICON[p.cat] + ' ' + t('cat_' + p.cat) + '</div>' +
          '<div class="ttl">' + L(p.title) + '</div><div class="st">' + starStr(st) + '</div></div>';
      }).join('') + '</div>';
    $('#bBack').onclick = function () { go('map'); };
    Array.prototype.forEach.call(screen.querySelectorAll('.tile'), function (el) {
      el.onclick = function () { sfx('tap'); startProblem(li, +el.getAttribute('data-pi')); };
    });
  }

  var wrongFilter = 'all';
  function startWrongReview(ids, idx, from) {
    if (!ids.length) return;
    var ref = BY_ID[ids[idx]];
    if (!ref) return;
    startProblem(ref.li, ref.pi, { list: ids.slice(), idx: idx, from: from || 'wrong' });
  }

  function renderWrong() {
    var allW = wrongItems('all'), todoW = wrongItems('todo'), doneW = wrongItems('done');
    var list = wrongFilter === 'todo' ? todoW : (wrongFilter === 'done' ? doneW : allW);
    var head = '<div class="header-row"><h2>📝 ' + t('wrongBook') + '</h2><span class="pill">' + t('wCount', { n: allW.length }) + '</span></div>';
    if (!allW.length) {
      screen.innerHTML = head + '<div class="card empty-box"><div class="ic">' + mascotE() + '</div><p>' + t('wEmpty').replace(/\n/g, '<br>') + '</p><button class="btn big mint" id="wGoMap">' + t('wGoMap') + '</button></div>';
      $('#wGoMap').onclick = function () { sfx('tap'); go('map'); };
      return;
    }
    var tabs = '<div class="book-tabs">' +
      '<button class="book-tab ' + (wrongFilter === 'all' ? 'on' : '') + '" data-wf="all">' + t('wFilterAll') + ' (' + allW.length + ')</button>' +
      '<button class="book-tab ' + (wrongFilter === 'todo' ? 'on' : '') + '" data-wf="todo">' + t('wFilterTodo') + ' (' + todoW.length + ')</button>' +
      '<button class="book-tab ' + (wrongFilter === 'done' ? 'on' : '') + '" data-wf="done">' + t('wFilterDone') + ' (' + doneW.length + ')</button></div>';
    var bar = '<div class="wrong-bar">' +
      '<button class="btn mint" id="wSeq"' + (list.length ? '' : ' disabled') + '>' + t('practiceSeq') + '</button>' +
      '<button class="btn sky" id="wRand"' + (list.length ? '' : ' disabled') + '>' + t('practiceRand') + '</button></div>';
    var cards = '<div class="wrong-grid">' + list.map(function (it, idx) {
      var lv = LEVELS[it.ref.li], p = it.ref.p, info = it.info, st = save.stars[p.id] || 0;
      return '<div class="wrong-card" data-wi="' + idx + '">' +
        '<button class="wc-del" data-del="' + p.id + '" title="' + t('wRemoveBtn') + '">✕</button>' +
        '<div class="wc-top"><span>' + lv.emoji + ' ' + L(lv.rank) + ' · ' + L(lv.name) + '</span></div>' +
        '<div class="wc-title">' + CAT_ICON[p.cat] + ' ' + L(p.title) + '</div>' +
        '<div class="wc-meta">' +
        (info.wrong > 0 ? '<span class="pill red">' + t('wMistakes', { n: info.wrong }) + '</span>' : '<span class="pill">' + t('wManual') + '</span>') +
        (info.clean > 0 ? '<span class="pill green">' + t('wClean', { n: info.clean }) + '</span>' : '') +
        (st ? '<span class="pill blue">' + starStr(st) + '</span>' : '') + '</div></div>';
    }).join('') + '</div>';
    screen.innerHTML = head + tabs + bar + (list.length ? cards : '<div class="card empty-box"><div class="ic">✨</div><p>' + t('wFilterAll') + ': ' + allW.length + '</p></div>');
    Array.prototype.forEach.call(screen.querySelectorAll('[data-wf]'), function (el) {
      el.onclick = function () { wrongFilter = el.getAttribute('data-wf'); sfx('tap'); renderWrong(); };
    });
    var ids = list.map(function (it) { return it.id; });
    $('#wSeq').onclick = function () { sfx('tap'); startWrongReview(ids, 0); };
    $('#wRand').onclick = function () {
      sfx('tap');
      var sh = ids.slice();
      for (var i = sh.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = sh[i]; sh[i] = sh[j]; sh[j] = tmp; }
      startWrongReview(sh, 0);
    };
    Array.prototype.forEach.call(screen.querySelectorAll('.wrong-card'), function (el) {
      el.onclick = function () { sfx('tap'); startWrongReview(ids, +el.getAttribute('data-wi')); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-del]'), function (el) {
      el.onclick = function (e) { e.stopPropagation(); sfx('tap'); removeWrong(el.getAttribute('data-del')); toast(t('unstarred')); renderWrong(); };
    });
  }

  function renderFlagged() {
    var items = flaggedItems();
    var head = '<div class="header-row"><h2>🚩 ' + t('flagBook') + '</h2><span class="pill red">' + t('wCount', { n: items.length }) + '</span></div>';
    if (!items.length) {
      screen.innerHTML = head + '<div class="card empty-box"><div class="ic">🚩</div><p>' + t('flagEmpty').replace(/\n/g, '<br>') + '</p><button class="btn big mint" id="fGoMap">' + t('wGoMap') + '</button></div>';
      $('#fGoMap').onclick = function () { sfx('tap'); go('map'); };
      return;
    }
    var probIds = items.filter(function (it) { return it.kind === 'prob'; }).map(function (it) { return it.id; });
    var bar = '<div class="wrong-bar">' +
      (probIds.length ? '<button class="btn mint" id="fStudySeq">' + t('flagStudySeq') + ' (' + probIds.length + ')</button>' : '') +
      '<button class="btn sky" id="fCopyRep">' + t('flagCopyList') + '</button></div>';
    var cards = '<div class="sg-list">' + items.map(function (it, idx) {
      var loc, ttl;
      if (it.kind === 'joseki') {
        var tr = JTIERS.filter(function (x) { return x.id === it.jref.j.tier; })[0];
        loc = '📐 ' + (tr ? (tr.emoji + ' ' + L(tr)) : t('josekiBtn'));
        ttl = L(it.jref.j.name);
      } else {
        var lv = LEVELS[it.ref.li];
        loc = lv.emoji + ' ' + L(lv.rank) + ' · ' + L(lv.name) + ' #' + (it.ref.pi + 1);
        ttl = CAT_ICON[it.ref.p.cat] + ' ' + L(it.ref.p.title);
      }
      return '<div class="sg-card">' +
        '<button class="wc-del" data-fdel="' + it.key + '" title="' + t('flagRemove') + '">✕</button>' +
        '<div class="sg-top"><span class="flag-id">' + it.id + '</span><span>' + (it.info.date || '') + '</span></div>' +
        '<div style="font-size:13px;color:#7a665d;font-weight:700">' + loc + '</div>' +
        '<div class="sg-nm">' + ttl + '</div>' +
        (it.info.reason ? '<div class="wc-meta"><span class="pill red">' + t('flagR_' + it.info.reason) + '</span></div>' : '') +
        (it.info.note ? '<div class="flag-note">📝 ' + it.info.note.replace(/</g, '&lt;') + '</div>' : '') +
        '<div class="sg-acts">' +
          '<button class="btn small sky" data-fopen="' + idx + '">' + t('flagOpen') + '</button>' +
          '<button class="btn small gray" data-fedit="' + idx + '">' + t('flagEdit') + '</button>' +
        '</div></div>';
    }).join('') + '</div>';
    screen.innerHTML = head + bar + cards;
    var fss = $('#fStudySeq');
    if (fss) fss.onclick = function () { sfx('tap'); startWrongReview(probIds, 0, 'flagged'); };
    $('#fCopyRep').onclick = function () {
      sfx('tap');
      var txt = formatFlaggedReport();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast(t('flagCopied')); }, function () { showCopyModal(txt, t('flagCopyList'), t('flagModalSub')); });
      } else showCopyModal(txt, t('flagCopyList'), t('flagModalSub'));
    };
    Array.prototype.forEach.call(screen.querySelectorAll('[data-fopen]'), function (el) {
      el.onclick = function () {
        var it = items[+el.getAttribute('data-fopen')];
        if (!it) return;
        sfx('tap');
        if (it.kind === 'joseki') startJoseki(it.jref.ji, 1, 0, false);
        else {
          var pIdx = probIds.indexOf(it.id);
          startWrongReview(probIds, pIdx >= 0 ? pIdx : 0, 'flagged');
        }
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-fedit]'), function (el) {
      el.onclick = function () {
        var it = items[+el.getAttribute('data-fedit')];
        if (!it) return;
        sfx('tap');
        var lbl = it.kind === 'joseki' ? L(it.jref.j.name) : (L(LEVELS[it.ref.li].name) + ' · ' + L(it.ref.p.title));
        openFlagModal(it.kind, it.id, lbl, renderFlagged);
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-fdel]'), function (el) {
      el.onclick = function () {
        sfx('tap'); removeFlag(el.getAttribute('data-fdel')); toast(t('flagRemovedToast')); renderFlagged();
      };
    });
  }

  function renderBadges() {
    var n = BADGES.filter(function (b) { return save.badges[b.id]; }).length;
    screen.innerHTML = '<div class="header-row"><h2>🏆 ' + t('badges') + '</h2><span class="pill">' + n + ' / ' + BADGES.length + '</span></div><div class="grid">' +
      BADGES.map(function (b) {
        var on = !!save.badges[b.id];
        return '<div class="badge ' + (on ? '' : 'off') + '"><div class="ic">' + b.ic + '</div><div class="nm">' + (save.lang === 'zh' ? b.zh : b.en) + '</div><div class="ds">' + (save.lang === 'zh' ? b.dzh : b.den) + '</div></div>';
      }).join('') + '</div>';
  }

  function renderShop() {
    function itemHtml(kind, it) {
      var owned = save.owned[kind].indexOf(it.id) >= 0, using = save[kind] === it.id;
      var vis = kind === 'mascot' ? '<div class="ic">' + it.e + '</div>' : '<div class="swatch" style="background:' + it.c + ';--l:' + it.l + '"></div>';
      var btn = using ? '<button class="btn small mint" disabled>' + t('inUse') + '</button>' :
        owned ? '<button class="btn small sky" data-use="' + kind + ':' + it.id + '">' + t('use') + '</button>' :
          '<button class="btn small sun" data-buy="' + kind + ':' + it.id + '">🪙 ' + it.price + ' ' + t('buy') + '</button>';
      return '<div class="item ' + (using ? 'using' : '') + '">' + vis + '<div class="nm">' + L(it) + '</div>' + btn + '</div>';
    }
    screen.innerHTML = '<div class="header-row"><h2>🛒 ' + t('shop') + '</h2><span class="pill">' + t('yourCoins', { n: save.coins }) + '</span></div>' +
      '<h3>' + t('mascots') + '</h3><div class="grid">' + MASCOTS.map(function (m) { return itemHtml('mascot', m); }).join('') + '</div>' +
      '<h3 style="margin-top:22px">' + t('themes') + '</h3><div class="grid">' + THEMES.map(function (m) { return itemHtml('theme', m); }).join('') + '</div>';
    Array.prototype.forEach.call(screen.querySelectorAll('[data-buy]'), function (el) {
      el.onclick = function () {
        var a = el.getAttribute('data-buy').split(':'), list = a[0] === 'mascot' ? MASCOTS : THEMES;
        var it = list.filter(function (x) { return x.id === a[1]; })[0];
        if (save.coins < it.price) { sfx('wrong'); toast(t('notEnough')); return; }
        save.coins -= it.price; save.owned[a[0]].push(it.id); save[a[0]] = it.id; save.bought++;
        var nb = checkBadges(); persist(); sfx('coin'); confetti();
        toast(t('bought') + (nb.length ? '  ' + t('newBadge') + nb.map(function (b) { return b.ic; }).join(' ') : ''));
        go('shop');
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-use]'), function (el) {
      el.onclick = function () { var a = el.getAttribute('data-use').split(':'); save[a[0]] = a[1]; persist(); sfx('tap'); go('shop'); };
    });
  }

  function renderSettings() {
    var stBadge = !lsOk ? ('<span class="pill red">' + t('storageBadShort') + '</span>')
      : (ephemeralSuspect ? '<span class="pill red">' + t('storageBadShort') + '</span>' : '<span class="pill green">' + t('storageOk') + '</span>');
    var stInfo = t('storageDetail', { s: solvedCount(), j: josekiSolvedCount(), g: (save.savedGames || []).length, f: flagCount() });
    screen.innerHTML = '<div class="card" style="max-width:640px;margin:0 auto"><h2>⚙️ ' + t('settings') + '</h2>' +
      '<div class="settings-row settings-stack"><span>' + t('storageStatus') + '</span><div>' + stBadge + '<div style="font-size:12px;color:#8a776e;margin-top:4px">' + stInfo + '</div></div></div>' +
      '<div class="settings-row"><span>' + t('lang') + '</span><span><button class="btn small sky" data-lang="zh">中文</button> <button class="btn small sky" data-lang="en">English</button></span></div>' +
      '<div class="settings-row"><span>' + t('sound') + '</span><button class="btn small ' + (save.sound ? 'mint' : 'gray') + '" id="sSound">' + (save.sound ? t('on') : t('off')) + '</button></div>' +
      '<div class="settings-row"><span>' + t('autoStarOpt') + '</span><button class="btn small ' + (save.autoStar ? 'mint' : 'gray') + '" id="sAutoStar">' + (save.autoStar ? t('on') : t('off')) + '</button></div>' +
      '<div class="settings-row"><span>' + t('unlockAll') + '</span><button class="btn small ' + (save.unlockAll ? 'mint' : 'gray') + '" id="sUnlock">' + (save.unlockAll ? t('on') : t('off')) + '</button></div>' +
      '<div class="settings-row settings-stack"><span>' + t('backupRow') + '</span><span class="settings-btns">' +
        '<button class="btn small mint" id="sExpFile">' + t('exportFile') + '</button>' +
        '<button class="btn small sky" id="sImpFile">' + t('importFile') + '</button>' +
        '<button class="btn small sun" id="sCopyCode">' + t('copyCode') + '</button>' +
        '<button class="btn small gray" id="sPasteCode">' + t('pasteCode') + '</button>' +
        '<input type="file" id="sFileIn" accept=".json,application/json,text/plain" class="hidden">' +
      '</span></div>' +
      '<div class="settings-row"><span>' + t('resetAll') + '</span><button class="btn small" id="sReset">🗑️</button></div>' +
      '<p style="line-height:1.7;font-size:15px;color:#6b5a52">' + t('parentNote') + '</p></div>';
    Array.prototype.forEach.call(screen.querySelectorAll('[data-lang]'), function (el) { el.onclick = function () { save.lang = el.getAttribute('data-lang'); persist(); go('settings'); }; });
    $('#sSound').onclick = function () { save.sound = !save.sound; persist(); go('settings'); };
    $('#sAutoStar').onclick = function () { save.autoStar = !save.autoStar; persist(); go('settings'); };
    $('#sUnlock').onclick = function () { save.unlockAll = !save.unlockAll; persist(); go('settings'); };
    $('#sExpFile').onclick = function () {
      sfx('tap');
      var blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'go-quest-backup-' + today() + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    };
    $('#sImpFile').onclick = function () { sfx('tap'); $('#sFileIn').click(); };
    $('#sFileIn').onchange = function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { applyBackupText(String(rd.result || '')); };
      rd.readAsText(f);
      e.target.value = '';
    };
    $('#sCopyCode').onclick = function () {
      sfx('tap');
      var code = encodeBackup(save);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { toast(t('codeCopied')); }, function () { showCopyModal(code); });
      } else showCopyModal(code);
    };
    $('#sPasteCode').onclick = function () {
      sfx('tap');
      modal('<h2>' + t('pasteCode') + '</h2><p style="font-size:15px;color:#6b5a52">' + t('codeModalPaste') + '</p>' +
        '<textarea id="pasteBox" class="backup-area" placeholder="GOQUEST1:..."></textarea>' +
        '<div class="modal-actions"><button class="btn gray" id="mCancel">' + t('close') + '</button><button class="btn mint" id="mRestore">' + t('restoreBtn') + '</button></div>');
      $('#mCancel').onclick = closeModal;
      $('#mRestore').onclick = function () { if (applyBackupText($('#pasteBox').value)) closeModal(); };
    };
    $('#sReset').onclick = function () {
      if (confirm(t('confirmReset'))) { var lang = save.lang; save = normalizeSave(null); save.lang = lang; persist(true); go('home'); }
    };
  }

  function showCopyModal(code, title, sub) {
    modal('<h2>' + (title || t('copyCode')) + '</h2><p style="font-size:15px;color:#6b5a52">' + (sub || t('codeModalCopy')) + '</p>' +
      '<textarea id="copyBox" class="backup-area" readonly></textarea>' +
      '<div class="modal-actions"><button class="btn mint" id="mCloseCopy">' + t('close') + '</button></div>');
    var bx = $('#copyBox'); bx.value = code; bx.focus(); bx.select();
    $('#mCloseCopy').onclick = closeModal;
  }

  function applyBackupText(text) {
    try {
      var parsed = decodeBackup(text);
      if (!parsed) { sfx('wrong'); toast(t('restoreFail')); return false; }
      save = parsed;
      persist();
      sfx('win');
      toast(t('restoredOk'));
      go('settings');
      return true;
    } catch (e) {
      sfx('wrong'); toast(t('restoreFail')); return false;
    }
  }

  /* ================= play ================= */
  var G = null;
  var U = 10, PAD = 7;

  function startProblem(li, pi, review) {
    var prob = LEVELS[li].problems[pi];
    var ctx = GC.parseProblem(prob);
    G = { li: li, pi: pi, prob: prob, ctx: ctx, solver: new GC.Solver(ctx), pos: ctx.start, depth: ctx.plies, hist: [],
      mistakes: 0, hint: false, saw: false, autoMarked: false, review: review || null, state: 'play', last: -1, hintP: -1, fresh: -1, gone: [], mood: '', msg: t('intro_' + prob.goal) };
    current = 'play';
    updateTop();
    renderPlay();
    window.scrollTo(0, 0);
  }

  function updateStarBtn() {
    var b = $('#bStar');
    if (!b || !G) return;
    var on = isStarred(G.prob.id);
    b.className = 'star-btn' + (on ? ' on' : '');
    b.textContent = on ? t('starOn') : t('starAdd');
  }
  function updateFlagBtn() {
    var b = $('#bFlag');
    if (!b || !G) return;
    var on = isFlagged('prob', G.prob.id);
    b.className = 'flag-btn' + (on ? ' on' : '');
    b.textContent = on ? t('flagOn') : t('flagBtn');
  }

  function autoMarkWrong() {
    if (!G || !save.autoStar || G.autoMarked) return;
    G.autoMarked = true;
    var added = addWrong(G.prob.id, true);
    updateStarBtn();
    if (added) toast(t('autoStarred'));
  }

  function maxStarsNow() {
    if (G.saw) return 1;
    var s = 3 - Math.min(2, G.mistakes);
    if (G.hint) s = Math.min(s, 2);
    return s;
  }

  function goalText(p) { return t('goal_' + p.goal) + (p.within ? t('within', { n: p.within }) : ''); }

  function renderPlay() {
    var p = G.prob, lv = LEVELS[G.li];
    var fromFlagged = G.review && G.review.from === 'flagged';
    var hdrTitle = G.review
      ? ((fromFlagged ? t('flagReviewTag') : t('wReviewTag')) + ' ' + (G.review.idx + 1) + ' / ' + G.review.list.length + ' · ' + L(p.title))
      : (lv.emoji + ' ' + L(lv.rank) + ' · ' + (G.pi + 1) + ' / ' + lv.problems.length + '  ' + L(p.title));
    screen.innerHTML =
      '<div class="header-row"><button class="btn small gray" id="bBack">' + t('back') + '</button>' +
      '<h2>' + hdrTitle + '</h2>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="star-btn" id="bStar"></button><button class="flag-btn" id="bFlag"></button></div></div>' +
      '<div class="play"><div class="board-wrap" id="boardWrap"></div>' +
      '<div class="panel">' +
      '<div class="card goal-card"><div class="goal">' + goalText(p) + '</div><div class="meta">' +
      '<span class="pill">' + CAT_ICON[p.cat] + ' ' + t('cat_' + p.cat) + '</span>' +
      '<span class="pill blue">' + t('maxStars') + ' <span id="maxSt">' + starStr(maxStarsNow()) + '</span></span>' +
      '<span class="pill red" id="mistakePill">' + t('mistakes') + ' ' + G.mistakes + '</span>' +
      (save.stars[p.id] ? '<span class="pill green">' + starStr(save.stars[p.id]) + '</span>' : '') + '</div></div>' +
      '<div class="mascot-row"><div class="mascot" id="mascot">' + mascotE() + '</div><div class="bubble" id="bubble"></div></div>' +
      '<div class="controls" id="controls"></div>' +
      '<div class="nav-row"><button class="btn small gray" id="bPrev">⬅️</button><button class="btn small gray" id="bMap">' + (G.review ? (fromFlagged ? '🚩 ' + t('flagBook') : '📝 ' + t('wrongBook')) : t('toMap')) + '</button><button class="btn small gray" id="bNext">➡️</button></div>' +
      '</div></div>';
    $('#bBack').onclick = function () { if (G.review) go(fromFlagged ? 'flagged' : 'wrong'); else go('level', G.li); };
    $('#bMap').onclick = function () { if (G.review) go(fromFlagged ? 'flagged' : 'wrong'); else go('map'); };
    $('#bPrev').onclick = function () { navProblem(-1); };
    $('#bNext').onclick = function () { navProblem(1); };
    $('#bStar').onclick = function () { sfx('tap'); toggleStar(G.prob.id); updateStarBtn(); };
    $('#bFlag').onclick = function () { sfx('tap'); openFlagModal('prob', G.prob.id, L(lv.rank) + ' ' + L(lv.name) + ' #' + (G.pi + 1) + ' · ' + L(p.title), updateFlagBtn); };
    updateStarBtn();
    updateFlagBtn();
    drawBoard();
    say(G.msg, '');
    drawControls();
  }

  function navProblem(d) {
    if (G.review) {
      var ni = G.review.idx + d, from = G.review.from || 'wrong';
      if (ni >= 0 && ni < G.review.list.length) startWrongReview(G.review.list, ni, from);
      else if (d > 0) { toast(from === 'flagged' ? t('flagRoundDone') : t('wRoundDone')); go(from); }
      return;
    }
    var idx = -1;
    ALL.forEach(function (x, i) { if (x.li === G.li && x.pi === G.pi) idx = i; });
    var n = ALL[idx + d];
    if (!n) return;
    if (!levelUnlocked(n.li)) { toast('🔒 ' + lockedText(n.li)); return; }
    startProblem(n.li, n.pi);
  }

  function say(msg, mood) {
    G.msg = msg;
    var b = $('#bubble'), m = $('#mascot');
    if (!b) return;
    b.textContent = msg;
    m.className = 'mascot';
    if (mood) { void m.offsetWidth; m.className = 'mascot ' + mood; }
  }

  function drawControls() {
    var c = $('#controls'); if (!c) return;
    var busy = G.state === 'busy' || G.state === 'demo';
    if (G.state === 'wrong') {
      c.innerHTML = '<button class="btn mint" id="cRetry" style="grid-column:span 2;font-size:22px">' + t('retry') + '</button>' +
        '<button class="btn sun" id="cHint">' + t('hint') + '</button><button class="btn sky" id="cAns">' + t('answer') + '</button>';
    } else {
      c.innerHTML = '<button class="btn sun" id="cHint">' + t('hint') + '</button><button class="btn sky" id="cAns">' + t('answer') + '</button>' +
        '<button class="btn gray" id="cUndo">' + t('undo') + '</button><button class="btn gray" id="cReset">' + t('reset') + '</button>';
    }
    Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) { b.disabled = busy || G.state === 'solved'; });
    var r = $('#cRetry'); if (r) r.onclick = retry;
    $('#cHint').onclick = doHint;
    $('#cAns').onclick = showAnswer;
    var u = $('#cUndo'); if (u) { u.onclick = undo; u.disabled = u.disabled || !G.hist.length; }
    var rs = $('#cReset'); if (rs) rs.onclick = resetBoard;
    var ms = $('#maxSt'); if (ms) ms.innerHTML = starStr(maxStarsNow());
    var mp = $('#mistakePill'); if (mp) mp.textContent = t('mistakes') + ' ' + G.mistakes;
  }

  function hoshiList(size) {
    if (size === 19) { var a = [3, 9, 15], o = []; a.forEach(function (r) { a.forEach(function (c) { o.push([r, c]); }); }); return o; }
    if (size === 13) return [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    if (size === 9) return [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    return [];
  }

  function drawBoard() {
    var wrap = $('#boardWrap'); if (!wrap) return;
    var ctx = G.ctx, v = ctx.view, size = ctx.size, cells = G.pos.cells;
    var cols = v.c1 - v.c0 + 1, rows = v.r1 - v.r0 + 1;
    var W = (cols - 1) * U + PAD * 2, H = (rows - 1) * U + PAD * 2;
    var X = function (c) { return PAD + (c - v.c0) * U; }, Y = function (r) { return PAD + (r - v.r0) * U; };
    var s = '<svg id="board" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="gB" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".45" stop-color="#2a2a2a"/><stop offset="1" stop-color="#050505"/></radialGradient>' +
      '<radialGradient id="gW" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f0f0ea"/><stop offset="1" stop-color="#c9c6bd"/></radialGradient>' +
      '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".5" dy=".7" stdDeviation=".5" flood-opacity=".45"/></filter></defs>' +
      '<rect class="bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="3"/>';
    var r, c;
    for (r = v.r0; r <= v.r1; r++) {
      var x1 = v.c0 === 0 ? X(0) : 0, x2 = v.c1 === size - 1 ? X(size - 1) : W;
      s += '<line class="ln" x1="' + x1 + '" y1="' + Y(r) + '" x2="' + x2 + '" y2="' + Y(r) + '" stroke-width="' + (r === 0 || r === size - 1 ? .6 : .28) + '"/>';
    }
    for (c = v.c0; c <= v.c1; c++) {
      var y1 = v.r0 === 0 ? Y(0) : 0, y2 = v.r1 === size - 1 ? Y(size - 1) : H;
      s += '<line class="ln" x1="' + X(c) + '" y1="' + y1 + '" x2="' + X(c) + '" y2="' + y2 + '" stroke-width="' + (c === 0 || c === size - 1 ? .6 : .28) + '"/>';
    }
    hoshiList(size).forEach(function (h) { if (h[0] >= v.r0 && h[0] <= v.r1 && h[1] >= v.c0 && h[1] <= v.c1) s += '<circle class="hoshi" cx="' + X(h[1]) + '" cy="' + Y(h[0]) + '" r=".9"/>'; });
    var markKeys = (G.prob.goal === 'capture' || G.prob.goal === 'escape');
    var keySet = {}; ctx.keys.forEach(function (k) { keySet[k] = 1; });
    for (r = v.r0; r <= v.r1; r++) for (c = v.c0; c <= v.c1; c++) {
      var p = r * size + c, col = cells[p];
      if (!col) continue;
      s += '<circle class="stone' + (p === G.fresh ? ' pop' : '') + '" cx="' + X(c) + '" cy="' + Y(r) + '" r="' + (U * .47) + '" fill="url(#g' + (col === 1 ? 'B' : 'W') + ')" filter="url(#sh)"/>';
      if (markKeys && keySet[p] && col === ctx.defender) {
        var cxp = X(c), cyp = Y(r), k = 2.2;
        s += '<polygon points="' + cxp + ',' + (cyp - k) + ' ' + (cxp - k * .9) + ',' + (cyp + k * .6) + ' ' + (cxp + k * .9) + ',' + (cyp + k * .6) + '" fill="none" stroke="' + (col === 1 ? '#ff8a80' : '#e53935') + '" stroke-width=".6"/>';
      } else if (p === G.last) {
        s += '<circle cx="' + X(c) + '" cy="' + Y(r) + '" r="1.6" fill="none" stroke="' + (col === 1 ? '#fff' : '#333') + '" stroke-width=".55"/>';
      }
    }
    G.gone.forEach(function (g) {
      var gr = Math.floor(g.p / size), gc = g.p % size;
      if (gr < v.r0 || gr > v.r1 || gc < v.c0 || gc > v.c1) return;
      s += '<circle class="stone fade" cx="' + X(gc) + '" cy="' + Y(gr) + '" r="' + (U * .47) + '" fill="url(#g' + (g.c === 1 ? 'B' : 'W') + ')"/>';
    });
    if (G.hintP >= 0) {
      var hr = Math.floor(G.hintP / size), hc = G.hintP % size;
      s += '<circle cx="' + X(hc) + '" cy="' + Y(hr) + '" r="4" fill="rgba(255,201,60,.35)" stroke="#ff9800" stroke-width=".7"><animate attributeName="r" values="3;5;3" dur="1.1s" repeatCount="indefinite"/></circle>';
    }
    s += '<circle id="ghost" class="ghost" r="' + (U * .47) + '" cx="-50" cy="-50" fill="url(#gB)"/></svg>';
    wrap.innerHTML = s;
    G.gone = []; G.fresh = -1;
    var svg = $('#board');
    function pointAt(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      var cc = Math.round((loc.x - PAD) / U) + v.c0, rr = Math.round((loc.y - PAD) / U) + v.r0;
      if (rr < v.r0 || rr > v.r1 || cc < v.c0 || cc > v.c1) return -1;
      if (Math.abs(loc.x - X(cc)) > U * .5 || Math.abs(loc.y - Y(rr)) > U * .5) return -1;
      return rr * size + cc;
    }
    svg.addEventListener('click', function (e) { var p = pointAt(e); if (p >= 0) onPoint(p); });
    svg.addEventListener('mousemove', function (e) {
      var p = pointAt(e), gh = $('#ghost');
      if (p < 0 || G.state !== 'play' || G.pos.cells[p]) { gh.setAttribute('cx', -50); return; }
      gh.setAttribute('cx', X(p % size)); gh.setAttribute('cy', Y(Math.floor(p / size)));
    });
    svg.addEventListener('mouseleave', function () { var gh = $('#ghost'); if (gh) gh.setAttribute('cx', -50); });
  }

  function applyPos(child, p, color) {
    var prev = G.pos;
    G.pos = child;
    G.depth = G.depth === undefined ? undefined : G.depth - 1;
    G.last = p;
    G.fresh = p;
    G.gone = (child.captured || []).map(function (q) { return { p: q, c: prev.cells[q] }; });
    if (p >= 0) sfx('stone');
    if (G.gone.length) setTimeout(function () { sfx('capture'); }, 120);
  }

  function onPoint(p) {
    if (!G || G.state !== 'play') return;
    var ctx = G.ctx, solver = G.solver;
    if (G.pos.cells[p]) { say(t('occupied'), 'think'); return; }
    if (!ctx.regionSet[p]) { sfx('tap'); say(t('farAway'), 'think'); return; }
    var quick = GC.play(G.pos, p, 1);
    if (!quick) { sfx('tap'); say(t('illegal'), 'think'); return; }
    var before = { pos: G.pos, depth: G.depth, last: G.last };
    G.hist.push(before);
    G.hintP = -1;
    applyPos(quick, p, 1);
    G.state = 'busy';
    drawBoard(); drawControls();
    G.timer = setTimeout(function () { evaluateKid(before, p); }, 30);
  }

  function evaluateKid(before, p) {
    var solver = G.solver;
    var res = solver.kidMove(before.pos, p, before.depth);
    if (res.correct) {
      if (solver.isSolved(G.pos, G.depth)) { G.state = 'play'; return win(); }
      sfx('good');
      say(pick(t('good')), 'happy');
      G.timer = setTimeout(function () { whiteReply(null); G.state = 'play'; drawBoard(); drawControls(); }, 500);
    } else {
      G.mistakes++;
      save.streak = 0; persist(); updateTop();
      autoMarkWrong();
      drawControls();
      var prefer = {};
      solver.kidWinningMoves(before.pos, before.depth, true).forEach(function (q) { prefer[q] = 1; });
      G.timer = setTimeout(function () {
        whiteReply(prefer);
        sfx('wrong');
        G.state = 'wrong';
        say(t('wrong_' + G.prob.goal), 'sad');
        drawBoard(); drawControls();
      }, 500);
    }
  }

  function whiteReply(prefer) {
    var m = G.solver.chooseReply(G.pos, G.depth, prefer);
    if (m < 0) {
      G.pos = GC.passPos(G.pos); G.depth = G.depth === undefined ? undefined : G.depth - 1; G.last = -1;
      say(t('whitePass'), 'happy');
      return;
    }
    applyPos(GC.play(G.pos, m, 2), m, 2);
  }

  function restore(h) { G.pos = h.pos; G.depth = h.depth; G.last = h.last; G.hintP = -1; }
  function retry() { if (!G.hist.length) return; restore(G.hist.pop()); G.state = 'play'; sfx('tap'); say(t('intro_' + G.prob.goal), ''); drawBoard(); drawControls(); }
  function undo() { if (G.state !== 'play' || !G.hist.length) return; restore(G.hist.pop()); sfx('tap'); drawBoard(); drawControls(); }
  function resetBoard() { if (G.state !== 'play') return; G.hist = []; restore({ pos: G.ctx.start, depth: G.ctx.plies, last: -1 }); sfx('tap'); say(t('intro_' + G.prob.goal), ''); drawBoard(); drawControls(); }

  function doHint() {
    if (G.state === 'wrong') { restore(G.hist.pop()); G.state = 'play'; }
    if (G.state !== 'play') return;
    var h = G.solver.hintMove(G.pos, G.depth);
    if (h < 0) { resetBoard(); h = G.solver.hintMove(G.pos, G.depth); }
    G.hint = true; G.hintP = h;
    say((L(G.prob.tip) ? L(G.prob.tip) + ' ' : '') + t('hintSay'), 'think');
    drawBoard(); drawControls();
  }

  function showAnswer() {
    if (G.state === 'busy' || G.state === 'demo' || G.state === 'solved') return;
    G.saw = true;
    autoMarkWrong();
    G.hist = [];
    restore({ pos: G.ctx.start, depth: G.ctx.plies, last: -1 });
    var sol = G.solver.solutionLine(G.ctx.start, G.ctx.plies);
    G.state = 'demo';
    say(t('answerStart') + (L(G.prob.tip) ? ' ' + L(G.prob.tip) : ''), 'think');
    drawBoard(); drawControls();
    var i = 0;
    function step() {
      if (!G || G.state !== 'demo') return;
      if (i >= sol.line.length) {
        G.timer = setTimeout(function () {
          if (!G) return;
          restore({ pos: G.ctx.start, depth: G.ctx.plies, last: -1 });
          G.state = 'play'; say(t('answerDone'), 'happy'); drawBoard(); drawControls();
        }, 1500);
        return;
      }
      var m = sol.line[i++];
      if (m.p < 0) { G.pos = GC.passPos(G.pos); G.last = -1; }
      else applyPos(GC.play(G.pos, m.p, m.color), m.p, m.color);
      drawBoard();
      G.timer = setTimeout(step, 900);
    }
    G.timer = setTimeout(step, 700);
  }

  function win() {
    G.state = 'solved';
    var p = G.prob, stars = maxStarsNow(), prev = save.stars[p.id] || 0, coins = 0, lines = [];
    if (stars > prev) { coins += (stars - prev) * 5 + (prev === 0 ? 5 : 0); save.stars[p.id] = stars; } else coins += 1;
    var firstTry = G.mistakes === 0 && !G.hint && !G.saw;
    if (firstTry) {
      save.streak++; save.bestStreak = Math.max(save.bestStreak, save.streak);
      if (save.streak % 5 === 0) { coins += 10; lines.push(t('streakBonus', { n: save.streak, c: 10 })); }
      else if (save.streak === 3) { coins += 5; lines.push(t('streakBonus', { n: 3, c: 5 })); }
    } else save.streak = 0;
    var dl = daily(); dl.count++;
    if (dl.count >= DAILY_GOAL && !dl.claimed) { dl.claimed = true; save.dailyDone++; coins += 20; lines.push(t('chestOpen', { n: 20 })); }
    var inWrong = isStarred(p.id);
    if (inWrong && firstTry) {
      save.wrongBook[p.id].clean = (save.wrongBook[p.id].clean || 0) + 1;
      save.wrongConquered = (save.wrongConquered || 0) + 1;
      lines.push(t('wCleanWin', { n: save.wrongBook[p.id].clean }));
    }
    save.coins += coins; save.coinsEarned += coins;
    var nb = checkBadges();
    persist(); updateTop();
    sfx('win'); confetti();
    setTimeout(function () { sfx('coin'); }, 700);
    say(pick(t('win')), 'happy');
    drawControls();
    var lv = LEVELS[G.li], levelDone = levelSolved(G.li) === lv.problems.length && prev === 0;
    modal('<div style="font-size:64px">' + mascotE() + '</div><h2>' + pick(t('win')) + '</h2>' +
      '<div class="win-stars">' +
      [0, 1, 2].map(function (i) { return '<span class="' + (i < stars ? 's-on' : 's-off') + '">⭐</span>'; }).join('') + '</div>' +
      (firstTry ? '<div class="reward-line">🎯 ' + t('firstTry') + '</div>' : '') +
      '<div class="reward-line">' + t('coinsGot', { n: coins }) + '</div>' +
      lines.map(function (l) { return '<div class="reward-line">' + l + '</div>'; }).join('') +
      (levelDone ? '<div class="reward-line">🏁 ' + L(lv.name) + ' ' + t('levelDone') + '</div>' : '') +
      nb.map(function (b) { return '<div class="reward-line">' + t('newBadge') + b.ic + ' ' + (save.lang === 'zh' ? b.zh : b.en) + '</div>'; }).join('') +
      '<div class="modal-actions"><button class="btn gray" id="mAgain">' + t('again') + '</button>' +
      (inWrong && firstTry ? '<button class="btn sun" id="mRemWrong">' + t('wRemoveBtn') + '</button>' : '') +
      '<button class="btn mint big" id="mNext">' + t('next') + '</button></div>');
    $('#mAgain').onclick = function () { closeModal(); startProblem(G.li, G.pi, G.review); };
    var mrw = $('#mRemWrong');
    if (mrw) mrw.onclick = function () { sfx('tap'); removeWrong(p.id); updateStarBtn(); mrw.disabled = true; mrw.textContent = t('wRemoved'); toast(t('wRemoved')); };
    $('#mNext').onclick = function () {
      closeModal();
      if (G.review) {
        var rFrom = G.review.from || 'wrong';
        if (G.review.idx + 1 < G.review.list.length) startWrongReview(G.review.list, G.review.idx + 1, rFrom);
        else { toast(rFrom === 'flagged' ? t('flagRoundDone') : t('wRoundDone')); go(rFrom); }
        return;
      }
      var idx = -1; ALL.forEach(function (x, i) { if (x.li === G.li && x.pi === G.pi) idx = i; });
      var n = ALL[idx + 1];
      if (n && levelUnlocked(n.li)) startProblem(n.li, n.pi); else go('map');
    };
  }

  /* ================= vs AI full game ================= */
  var V = null;
  var vsCfg = { level: 'k8', size: 9, color: 1, handicap: 0 };

  function renderVsLobby() {
    var lvHtml = AI.LEVELS.map(function (lv) {
      var wins = (save.vsStats && save.vsStats.byLevel && save.vsStats.byLevel[lv.id]) || 0;
      return '<div class="ai-card ' + (vsCfg.level === lv.id ? 'on' : '') + '" data-alv="' + lv.id + '">' +
        '<div class="ai-ic">' + lv.icon + '</div>' +
        '<div class="ai-nm">' + L(lv) + '</div>' +
        '<div class="ai-ds">' + (save.lang === 'zh' ? lv.descZh : lv.descEn) + '</div>' +
        '<div class="ai-ft"><span>🏆 ' + t('vsWins', { n: wins }) + '</span><span>' + t('vsReward', { n: lv.reward }) + '</span></div></div>';
    }).join('');
    var szOpts = [[9, t('sz9')], [13, t('sz13')], [19, t('sz19')]].map(function (o) {
      return '<button class="opt-pill ' + (vsCfg.size === o[0] ? 'on' : '') + '" data-asz="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
    var colOpts = [[1, t('playBlack')], [2, t('playWhite')]].map(function (o) {
      return '<button class="opt-pill ' + (vsCfg.color === o[0] ? 'on' : '') + '" data-acol="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
    var hOpts = vsCfg.color === 1 ? [0, 2, 3, 4].map(function (h) {
      return '<button class="opt-pill ' + (vsCfg.handicap === h ? 'on' : '') + '" data-ah="' + h + '">' + (h ? t('hcapN', { n: h }) : t('hcap0')) + '</button>';
    }).join('') : '<span class="pill blue">' + t('hcap0') + '</span>';

    var savedList = (save.savedGames || []);
    var sgHtml = !savedList.length
      ? '<p style="color:#8a776e;font-size:14px;margin:8px 0 0">' + t('sgEmpty') + '</p>'
      : '<div class="sg-list">' + savedList.map(function (rec) {
          var rlv = AI.getLevel(rec.level);
          var badge = rec.won === true ? '<span class="pill green">' + t('sgWonTag') + '</span>'
            : (rec.won === false ? '<span class="pill red">' + t('sgLostTag') + '</span>' : '<span class="pill">' + t('sgUnfinished') + '</span>');
          return '<div class="sg-card">' +
            '<button class="wc-del" data-sgdel="' + rec.id + '" title="Delete">✕</button>' +
            '<div class="sg-top"><span>' + rec.date + '</span><span>' + rec.size + '×' + rec.size + '</span><span>' + (rec.human === 1 ? '⚫' : '⚪') + '</span></div>' +
            '<div class="sg-nm">' + rlv.icon + ' ' + L(rlv) + ' · ' + t('jMoves', { n: (rec.moves || []).length }) + '</div>' +
            '<div class="wc-meta">' + badge + (rec.result ? '<span class="pill blue">' + rec.result + '</span>' : '') + '</div>' +
            (rec.note ? '<div class="sg-note">📝 ' + rec.note.replace(/</g, '&lt;') + '</div>' : '') +
            '<div class="sg-acts">' +
              '<button class="btn small sky" data-sgrev="' + rec.id + '">' + t('sgReview') + '</button>' +
              '<button class="btn small mint" data-sgres="' + rec.id + '">' + t('sgContinue') + '</button>' +
              '<button class="btn small gray" data-sgsgf="' + rec.id + '">' + t('sgSgf') + '</button>' +
            '</div></div>';
        }).join('') + '</div>';

    var unf = latestUnfinishedGame();
    var canResume = (V && V.state !== 'done' && V.moves && V.moves.length > 0) || !!unf;
    var sgCard = '<div class="card" style="' + (savedList.length ? 'margin-bottom:18px' : 'margin-top:18px') + '"><div class="header-row" style="margin-bottom:6px"><h3>📜 ' + t('sgTitle') + '</h3><span class="pill">' + savedList.length + '</span></div>' + sgHtml + '</div>';
    var setupCard = '<div class="card">' +
      '<p style="margin:0 0 12px;color:#6b5a52;font-size:15px">' + t('vsSub') + '</p>' +
      '<h3>' + t('vsPickLv') + '</h3><div class="ai-grid">' + lvHtml + '</div>' +
      '<h3>' + t('vsPickSz') + '</h3><div class="opt-row">' + szOpts + '</div>' +
      '<h3>' + t('vsPickSide') + '</h3><div class="opt-row">' + colOpts + '</div>' +
      '<div class="opt-row">' + hOpts + '</div>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px">' +
      '<button class="btn big mint" id="vStart">' + t('vsStart') + '</button>' +
      (canResume ? '<button class="btn big sky" id="vResume">' + t('vsResume') + '</button>' : '') +
      '</div></div>';

    screen.innerHTML =
      '<div class="header-row"><h2>🤖 ' + t('vsAi') + '</h2><span class="pill">🏆 ' + t('vsWins', { n: save.vsStats.won || 0 }) + ' / ' + (save.vsStats.played || 0) + '</span></div>' +
      (savedList.length ? (sgCard + setupCard) : (setupCard + sgCard));

    Array.prototype.forEach.call(screen.querySelectorAll('[data-alv]'), function (el) {
      el.onclick = function () { sfx('tap'); vsCfg.level = el.getAttribute('data-alv'); renderVsLobby(); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-asz]'), function (el) {
      el.onclick = function () { sfx('tap'); vsCfg.size = +el.getAttribute('data-asz'); renderVsLobby(); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-acol]'), function (el) {
      el.onclick = function () {
        sfx('tap'); vsCfg.color = +el.getAttribute('data-acol');
        if (vsCfg.color === 2) vsCfg.handicap = 0;
        renderVsLobby();
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-ah]'), function (el) {
      el.onclick = function () { sfx('tap'); vsCfg.handicap = +el.getAttribute('data-ah'); renderVsLobby(); };
    });
    $('#vStart').onclick = function () { sfx('tap'); startVsGame(); };
    var vr = $('#vResume');
    if (vr) vr.onclick = function () {
      sfx('tap');
      if (V && V.state !== 'done' && V.moves && V.moves.length > 0) {
        go('vsgame');
        if (V.state === 'ai' || (V.state === 'play' && V.turn !== V.human)) aiTurn();
      } else if (unf) {
        resumeSavedGame(unf, unf.moves.length);
      }
    };
    Array.prototype.forEach.call(screen.querySelectorAll('[data-sgrev]'), function (el) {
      el.onclick = function () { sfx('tap'); openReplay(el.getAttribute('data-sgrev')); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-sgres]'), function (el) {
      el.onclick = function () {
        var rec = findSavedGame(el.getAttribute('data-sgres'));
        if (rec) { sfx('tap'); resumeSavedGame(rec, rec.moves.length); }
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-sgsgf]'), function (el) {
      el.onclick = function () {
        var rec = findSavedGame(el.getAttribute('data-sgsgf'));
        if (rec) { sfx('tap'); exportGameSgf(rec); }
      };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('[data-sgdel]'), function (el) {
      el.onclick = function () {
        if (!confirm(t('sgDelConfirm'))) return;
        var id = el.getAttribute('data-sgdel');
        save.savedGames = (save.savedGames || []).filter(function (g) { return g.id !== id; });
        persist(); sfx('tap'); renderVsLobby();
      };
    });
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function nowStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function findSavedGame(id) {
    var list = save.savedGames || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function saveCurrentVsGame(resultStr, wonFlag, silent) {
    if (!V || !V.moves.length) return null;
    if (!V.savedId) V.savedId = 'g_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    var existing = findSavedGame(V.savedId);
    var rec = {
      id: V.savedId, at: Date.now(), date: existing ? existing.date : nowStamp(),
      size: V.size, level: V.level, human: V.human, handicap: V.handicap, komi: V.komi,
      result: resultStr || (existing && existing.result) || '',
      won: wonFlag !== undefined ? wonFlag : (existing ? existing.won : null),
      moves: V.moves.slice(),
      note: existing ? (existing.note || '') : ''
    };
    save.savedGames = [rec].concat((save.savedGames || []).filter(function (g) { return g.id !== rec.id; })).slice(0, 50);
    persist();
    if (!silent) toast(t('sgSaved'));
    return rec;
  }

  function exportGameSgf(rec) {
    var sz = rec.size, abc = 'abcdefghijklmnopqrstuvwxyz';
    var lv = AI.getLevel(rec.level);
    var escSgf = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\]/g, '\\]'); };
    var hdr = '(;GM[1]FF[4]CA[UTF-8]AP[GoKidsQuest]SZ[' + sz + ']KM[' + rec.komi + ']' +
      (rec.handicap >= 2 ? 'HA[' + rec.handicap + ']' : '') +
      'PB[' + escSgf(rec.human === 1 ? 'Player' : ('AI-' + lv.en)) + ']' +
      'PW[' + escSgf(rec.human === 2 ? 'Player' : ('AI-' + lv.en)) + ']' +
      'DT[' + escSgf((rec.date || '').slice(0, 10)) + ']' +
      (rec.result ? 'RE[' + escSgf(rec.result) + ']' : '') +
      (rec.note ? 'GC[' + escSgf(rec.note) + ']' : '');
    if (rec.handicap >= 2) {
      var sp = AI.startPosition(sz, rec.handicap), ab = [];
      for (var p = 0; p < sp.cells.length; p++) if (sp.cells[p] === 1) ab.push('[' + abc[p % sz] + abc[(p / sz) | 0] + ']');
      if (ab.length) hdr += 'AB' + ab.join('');
    }
    var body = (rec.moves || []).map(function (m) {
      var tag = m[1] === 1 ? ';B' : ';W';
      if (m[0] < 0) return tag + '[]';
      return tag + '[' + abc[m[0] % sz] + abc[(m[0] / sz) | 0] + ']';
    }).join('');
    var sgf = hdr + body + ')';
    var blob = new Blob([sgf], { type: 'application/x-go-sgf' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'go-quest-' + sz + 'x' + sz + '-' + (rec.date || 'game').replace(/[^0-9]/g, '').slice(0, 12) + '.sgf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function replayBuildAt(rec, step) {
    var pos = AI.startPosition(rec.size, rec.handicap || 0);
    var caps = { 1: 0, 2: 0 }, nums = {}, last = -1, passes = 0;
    var limit = Math.min(step, (rec.moves || []).length);
    for (var i = 0; i < limit; i++) {
      var m = rec.moves[i], p = m[0], col = m[1];
      if (p < 0) { pos = GC.passPos(pos); passes++; last = -1; }
      else {
        var ch = GC.play(pos, p, col);
        if (ch) {
          if (ch.captured.length) {
            caps[col] += ch.captured.length;
            for (var ci = 0; ci < ch.captured.length; ci++) delete nums[ch.captured[ci]];
          }
          pos = ch; nums[p] = i + 1; last = p; passes = 0;
        }
      }
    }
    var turn = limit === 0 ? ((rec.handicap || 0) >= 2 ? 2 : 1) : (3 - rec.moves[limit - 1][1]);
    return { pos: pos, caps: caps, nums: nums, last: last, passes: passes, turn: turn };
  }

  function resumeSavedGame(rec, upToStep) {
    if (V && V.cancel) { V.cancel(); V.cancel = null; }
    var step = Math.min(upToStep, (rec.moves || []).length);
    var st = replayBuildAt(rec, step);
    vsCfg = { level: rec.level, size: rec.size, color: rec.human, handicap: rec.handicap || 0 };
    V = {
      savedId: (step === rec.moves.length && !rec.result && rec.won === null) ? rec.id : null,
      level: rec.level, size: rec.size, human: rec.human, ai: 3 - rec.human, handicap: rec.handicap || 0, komi: rec.komi,
      pos: st.pos, turn: st.turn, hist: [], moves: rec.moves.slice(0, step), caps: st.caps, moveNum: step, passes: st.passes,
      last: st.last, fresh: -1, gone: [], hintP: -1, est: null, dead: null, scoreObj: null,
      state: 'play', cancel: null, msg: ''
    };
    V.msg = V.turn === V.human ? t('vsYourTurn') : t('vsAiThink');
    go('vsgame');
    if (V.turn === V.ai) aiTurn();
  }

  function startVsGame() {
    if (V && V.cancel) { V.cancel(); V.cancel = null; }
    var h = vsCfg.color === 1 ? vsCfg.handicap : 0;
    var komi = h >= 2 ? 0.5 : 6.5;
    var pos = AI.startPosition(vsCfg.size, h);
    V = {
      savedId: null,
      level: vsCfg.level, size: vsCfg.size, human: vsCfg.color, ai: 3 - vsCfg.color, handicap: h, komi: komi,
      pos: pos, turn: h >= 2 ? 2 : 1, hist: [], moves: [], caps: { 1: 0, 2: 0 }, moveNum: 0, passes: 0,
      last: -1, fresh: -1, gone: [], hintP: -1, est: null, dead: null, scoreObj: null,
      state: 'play', cancel: null, msg: ''
    };
    V.msg = V.turn === V.human ? t('vsYourTurn') : t('vsAiThink');
    go('vsgame');
    if (V.turn === V.ai) aiTurn();
  }

  function sayVs(msg, mood) {
    if (!V) return;
    V.msg = msg;
    var b = $('#vBubble'), m = $('#vMascot');
    if (!b) return;
    b.textContent = msg;
    if (m) { m.className = 'mascot'; if (mood) { void m.offsetWidth; m.className = 'mascot ' + mood; } }
  }

  function renderVsGame() {
    if (!V) { go('vsai'); return; }
    var lv = AI.getLevel(V.level);
    var bWho = V.human === 1 ? t('vsYou') : t('vsComp');
    var wWho = V.human === 2 ? t('vsYou') : t('vsComp');
    screen.innerHTML =
      '<div class="header-row"><button class="btn small gray" id="vBack">' + t('back') + '</button>' +
      '<h2>' + lv.icon + ' ' + L(lv) + ' · ' + V.size + '×' + V.size + '</h2>' +
      '<span class="pill blue" id="vMovePill">' + t('vsMoveN', { n: V.moveNum }) + '</span>' +
      '<button class="btn small sun" id="vSaveBtn">' + t('sgSaveBtn') + '</button></div>' +
      '<div class="play"><div class="board-wrap" id="vBoardWrap"></div>' +
      '<div class="panel">' +
      '<div class="card goal-card"><div class="vs-players">' +
        '<div class="vs-p ' + (V.turn === 1 && V.state !== 'done' ? 'turn' : '') + '" id="vp1"><div class="vp-name">⚫ ' + bWho + '</div><div class="vp-cap" id="vc1">' + t('vsCap', { n: V.caps[1] }) + '</div></div>' +
        '<div class="vs-p ' + (V.turn === 2 && V.state !== 'done' ? 'turn' : '') + '" id="vp2"><div class="vp-name">⚪ ' + wWho + '</div><div class="vp-cap" id="vc2">' + t('vsCap', { n: V.caps[2] }) + '</div></div>' +
      '</div><div class="meta" style="margin-top:8px"><span class="pill">' + (V.handicap >= 2 ? t('hcapN', { n: V.handicap }) : t('hcap0')) + '</span></div></div>' +
      '<div id="vScoreBox" class="score-banner hidden"></div>' +
      '<div class="mascot-row"><div class="mascot" id="vMascot">' + mascotE() + '</div><div class="bubble" id="vBubble"></div></div>' +
      '<div class="controls" id="vControls"></div>' +
      '</div></div>';
    $('#vBack').onclick = function () { sfx('tap'); go('vsai'); };
    $('#vSaveBtn').onclick = function () { sfx('tap'); if (V.moves.length) saveCurrentVsGame('', undefined, false); else toast(t('vsYourTurn')); };
    drawVsBoard();
    sayVs(V.msg, '');
    drawVsControls();
  }

  function updateVsHeader() {
    if (!V) return;
    var mp = $('#vMovePill'); if (mp) mp.textContent = t('vsMoveN', { n: V.moveNum });
    var c1 = $('#vc1'); if (c1) c1.textContent = t('vsCap', { n: V.caps[1] });
    var c2 = $('#vc2'); if (c2) c2.textContent = t('vsCap', { n: V.caps[2] });
    var p1 = $('#vp1'); if (p1) p1.className = 'vs-p' + (V.turn === 1 && V.state !== 'done' ? ' turn' : '');
    var p2 = $('#vp2'); if (p2) p2.className = 'vs-p' + (V.turn === 2 && V.state !== 'done' ? ' turn' : '');
  }

  function drawVsControls() {
    var c = $('#vControls'), sb = $('#vScoreBox');
    if (!c || !V) return;
    updateVsHeader();
    if (V.state === 'score' && V.scoreObj) {
      sb.classList.remove('hidden');
      sb.innerHTML = '<div><b>' + t('vsScoreLine', { b: V.scoreObj.black, w: V.scoreObj.white, k: V.komi }) + '</b></div>' +
        '<div style="font-size:13px;margin-top:4px">' + t('vsScoreHelp') + '</div>';
      c.innerHTML = '<button class="btn mint" id="vConfirm" style="grid-column:span 2">' + t('vsConfirmScore') + '</button>' +
        '<button class="btn gray" id="vKeepPlay" style="grid-column:span 2">' + t('vsResumePlay') + '</button>';
      $('#vConfirm').onclick = function () { sfx('tap'); finishVsGame(0); };
      $('#vKeepPlay').onclick = function () { sfx('tap'); V.state = 'play'; V.dead = null; V.scoreObj = null; V.passes = 0; sayVs(t('vsYourTurn'), ''); drawVsBoard(); drawVsControls(); };
      return;
    }
    if (sb) sb.classList.add('hidden');
    var busy = V.state === 'ai' || V.state === 'done';
    c.innerHTML =
      '<button class="btn sun" id="vHint">' + t('vsHintBtn') + '</button>' +
      '<button class="btn sky" id="vEst">' + t('vsEstBtn') + '</button>' +
      '<button class="btn gray" id="vUndo">' + t('vsUndoBtn') + '</button>' +
      '<button class="btn gray" id="vPass">' + t('vsPassBtn') + '</button>' +
      '<button class="btn mint" id="vScore">' + t('vsScoreBtn') + '</button>' +
      '<button class="btn" id="vResign">' + t('vsResignBtn') + '</button>';
    Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) { b.disabled = busy; });
    $('#vUndo').disabled = busy || !V.hist.length;
    $('#vHint').onclick = vsHint;
    $('#vEst').onclick = vsEstimate;
    $('#vUndo').onclick = vsUndo;
    $('#vPass').onclick = vsPass;
    $('#vScore').onclick = function () { sfx('tap'); enterScoring(); };
    $('#vResign').onclick = function () { if (confirm(t('vsResignConfirm'))) finishVsGame(V.human); };
  }

  function drawVsBoard() {
    var wrap = $('#vBoardWrap'); if (!wrap || !V) return;
    var size = V.size, cells = V.pos.cells;
    var pad = size === 19 ? 11 : 10, u = 10;
    var W = (size - 1) * u + pad * 2, H = W;
    var X = function (c) { return pad + c * u; }, Y = function (r) { return pad + r * u; };
    var letters = 'ABCDEFGHJKLMNOPQRST';
    var fs = size === 19 ? 4.3 : (size === 13 ? 4.0 : 3.6);
    var s = '<svg id="board" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="gB" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".45" stop-color="#2a2a2a"/><stop offset="1" stop-color="#050505"/></radialGradient>' +
      '<radialGradient id="gW" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f0f0ea"/><stop offset="1" stop-color="#c9c6bd"/></radialGradient>' +
      '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".4" dy=".6" stdDeviation=".4" flood-opacity=".42"/></filter></defs>' +
      '<rect class="bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="3"/>';
    var r, c;
    for (r = 0; r < size; r++) {
      s += '<line class="ln" x1="' + X(0) + '" y1="' + Y(r) + '" x2="' + X(size - 1) + '" y2="' + Y(r) + '" stroke-width="' + (r === 0 || r === size - 1 ? .55 : .28) + '"/>';
      s += '<text class="coord" x="' + (pad * 0.42) + '" y="' + (Y(r) + fs * 0.35) + '" font-size="' + fs + '" text-anchor="middle">' + (size - r) + '</text>';
    }
    for (c = 0; c < size; c++) {
      s += '<line class="ln" x1="' + X(c) + '" y1="' + Y(0) + '" x2="' + X(c) + '" y2="' + Y(size - 1) + '" stroke-width="' + (c === 0 || c === size - 1 ? .55 : .28) + '"/>';
      s += '<text class="coord" x="' + X(c) + '" y="' + (H - pad * 0.25) + '" font-size="' + fs + '" text-anchor="middle">' + letters[c] + '</text>';
    }
    hoshiList(size).forEach(function (h) { s += '<circle class="hoshi" cx="' + X(h[1]) + '" cy="' + Y(h[0]) + '" r="' + (size === 19 ? 1.05 : 0.9) + '"/>'; });

    // Territory markers (scoring mode or live estimate)
    var terr = (V.state === 'score' && V.scoreObj) ? V.scoreObj.owner : (V.est ? V.est.owner : null);
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) {
      var p = r * size + c, col = cells[p];
      if (col) {
        var isDead = V.state === 'score' && V.dead && V.dead[p];
        s += '<circle class="stone' + (p === V.fresh ? ' pop' : '') + (isDead ? ' dead-stone' : '') + '" cx="' + X(c) + '" cy="' + Y(r) + '" r="' + (u * .46) + '" fill="url(#g' + (col === 1 ? 'B' : 'W') + ')" filter="url(#sh)"/>';
        if (isDead) {
          s += '<line x1="' + (X(c) - 2) + '" y1="' + (Y(r) - 2) + '" x2="' + (X(c) + 2) + '" y2="' + (Y(r) + 2) + '" stroke="#e53935" stroke-width=".9"/>' +
            '<line x1="' + (X(c) + 2) + '" y1="' + (Y(r) - 2) + '" x2="' + (X(c) - 2) + '" y2="' + (Y(r) + 2) + '" stroke="#e53935" stroke-width=".9"/>';
        } else if (p === V.last) {
          s += '<circle cx="' + X(c) + '" cy="' + Y(r) + '" r="1.6" fill="none" stroke="' + (col === 1 ? '#fff' : '#333') + '" stroke-width=".6"/>';
        }
      }
      if (terr) {
        var tv = terr[p];
        if (!col || (V.state === 'score' && V.dead && V.dead[p])) {
          if (tv > 0.35) s += '<rect x="' + (X(c) - 1.6) + '" y="' + (Y(r) - 1.6) + '" width="3.2" height="3.2" rx=".6" fill="#111" opacity="' + (V.state === 'score' ? '.85' : '.6') + '"/>';
          else if (tv < -0.35) s += '<rect x="' + (X(c) - 1.6) + '" y="' + (Y(r) - 1.6) + '" width="3.2" height="3.2" rx=".6" fill="#fff" stroke="#333" stroke-width=".35" opacity="' + (V.state === 'score' ? '.9' : '.7') + '"/>';
        }
      }
    }
    V.gone.forEach(function (g) {
      var gr = Math.floor(g.p / size), gc = g.p % size;
      s += '<circle class="stone fade" cx="' + X(gc) + '" cy="' + Y(gr) + '" r="' + (u * .46) + '" fill="url(#g' + (g.c === 1 ? 'B' : 'W') + ')"/>';
    });
    if (V.hintP >= 0) {
      var hr = Math.floor(V.hintP / size), hc = V.hintP % size;
      s += '<circle cx="' + X(hc) + '" cy="' + Y(hr) + '" r="4.2" fill="rgba(255,201,60,.38)" stroke="#ff9800" stroke-width=".8"><animate attributeName="r" values="3;5.2;3" dur="1.1s" repeatCount="indefinite"/></circle>';
    }
    s += '<circle id="vGhost" class="ghost" r="' + (u * .46) + '" cx="-50" cy="-50" fill="url(#g' + (V.human === 1 ? 'B' : 'W') + ')"/></svg>';
    wrap.innerHTML = s;
    V.gone = []; V.fresh = -1;
    var svg = $('#board');
    function pointAt(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      var cc = Math.round((loc.x - pad) / u), rr = Math.round((loc.y - pad) / u);
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) return -1;
      if (Math.abs(loc.x - X(cc)) > u * .5 || Math.abs(loc.y - Y(rr)) > u * .5) return -1;
      return rr * size + cc;
    }
    svg.addEventListener('click', function (e) { var p = pointAt(e); if (p >= 0) onVsPoint(p); });
    svg.addEventListener('mousemove', function (e) {
      var p = pointAt(e), gh = $('#vGhost');
      if (!gh || p < 0 || V.state !== 'play' || V.turn !== V.human || V.pos.cells[p]) { if (gh) gh.setAttribute('cx', -50); return; }
      gh.setAttribute('cx', X(p % size)); gh.setAttribute('cy', Y(Math.floor(p / size)));
    });
    svg.addEventListener('mouseleave', function () { var gh = $('#vGhost'); if (gh) gh.setAttribute('cx', -50); });
  }

  function vsSnapshot() {
    return { pos: V.pos, turn: V.turn, caps: { 1: V.caps[1], 2: V.caps[2] }, moveNum: V.moveNum, movesLen: V.moves.length, passes: V.passes, last: V.last };
  }

  function applyVsMove(p, color) {
    var prev = V.pos;
    if (p < 0) {
      V.pos = GC.passPos(prev);
      V.passes++;
      V.last = -1;
      V.fresh = -1;
      V.gone = [];
    } else {
      var ch = GC.play(prev, p, color);
      if (!ch) return false;
      V.pos = ch;
      V.passes = 0;
      V.last = p;
      V.fresh = p;
      V.gone = (ch.captured || []).map(function (q) { return { p: q, c: prev.cells[q] }; });
      if (ch.captured.length) {
        V.caps[color] += ch.captured.length;
        setTimeout(function () { sfx('capture'); }, 110);
      }
      sfx('stone');
    }
    V.moves.push([p, color]);
    V.moveNum++;
    V.turn = 3 - color;
    V.hintP = -1;
    V.est = null;
    saveCurrentVsGame('', undefined, true);
    return true;
  }

  function onVsPoint(p) {
    if (!V) return;
    if (V.state === 'score') {
      if (!V.pos.cells[p]) return;
      var gi = GC.groupInfo(V.pos.cells, GC.geom(V.size), p);
      var nv = V.dead[p] ? 0 : 1;
      gi.stones.forEach(function (st) { V.dead[st] = nv; });
      V.scoreObj = AI.scoreWithDead(V.pos, V.dead, V.komi);
      sfx('tap');
      drawVsBoard(); drawVsControls();
      return;
    }
    if (V.state !== 'play' || V.turn !== V.human) return;
    if (V.pos.cells[p]) { sayVs(t('occupied'), 'think'); return; }
    var snap = vsSnapshot();
    if (!applyVsMove(p, V.human)) { sfx('tap'); sayVs(t('illegal'), 'think'); return; }
    V.hist.push(snap);
    drawVsBoard();
    aiTurn();
  }

  function aiTurn() {
    if (!V || V.state === 'done' || V.state === 'score') return;
    V.state = 'ai';
    sayVs(t('vsAiThink'), 'think');
    drawVsControls();
    var humanPassed = V.passes > 0;
    V.cancel = AI.chooseMoveAsync(V.pos, V.ai, V.level, V.moveNum, V.komi, humanPassed, function (m, info) {
      if (!V || V.state !== 'ai') return;
      V.cancel = null;
      applyVsMove(m, V.ai);
      if (V.passes >= 2) { drawVsBoard(); enterScoring(); return; }
      V.state = 'play';
      drawVsBoard();
      var msg = m < 0 ? t('vsAiPass') : (info ? t('vsJosekiTag', { name: L(info) }) : t('vsYourTurn'));
      sayVs(msg, m < 0 ? 'think' : '');
      drawVsControls();
    });
  }

  function vsPass() {
    if (!V || V.state !== 'play' || V.turn !== V.human) return;
    V.hist.push(vsSnapshot());
    applyVsMove(-1, V.human);
    sfx('tap');
    if (V.passes >= 2) { drawVsBoard(); enterScoring(); return; }
    sayVs(t('vsYouPass'), 'think');
    drawVsBoard();
    aiTurn();
  }

  function vsUndo() {
    if (!V || V.state === 'ai' || !V.hist.length) return;
    var h = V.hist.pop();
    V.pos = h.pos; V.turn = h.turn; V.caps = h.caps; V.moveNum = h.moveNum; V.passes = h.passes; V.last = h.last;
    if (h.movesLen !== undefined) V.moves.length = h.movesLen;
    V.hintP = -1; V.est = null; V.state = 'play';
    if (V.moves.length > 0) saveCurrentVsGame('', undefined, true);
    sfx('tap');
    sayVs(t('vsYourTurn'), '');
    drawVsBoard(); drawVsControls();
  }

  function vsHint() {
    if (!V || V.state !== 'play' || V.turn !== V.human) return;
    V.state = 'ai';
    drawVsControls();
    V.cancel = AI.chooseMoveAsync(V.pos, V.human, 'd1', V.moveNum, V.komi, false, function (m, info) {
      if (!V) return;
      V.cancel = null; V.state = 'play';
      if (m < 0) { V.hintP = -1; sayVs(t('vsHintPass'), 'happy'); }
      else { V.hintP = m; sayVs((info ? '📖 ' + L(info) + ' · ' : '') + t('vsHintSay'), 'happy'); }
      drawVsBoard(); drawVsControls();
    });
  }

  function vsEstimate() {
    if (!V || V.state !== 'play') return;
    sfx('tap');
    if (V.est) { V.est = null; sayVs(t('vsYourTurn'), ''); drawVsBoard(); return; }
    V.est = AI.estimateBoard(V.pos, V.komi);
    var d = Math.round(Math.abs(V.est.diff) * 2) / 2;
    if (d < 1) sayVs(t('vsEstEven'), 'think');
    else sayVs(V.est.diff > 0 ? t('vsEstB', { n: d }) : t('vsEstW', { n: d }), 'think');
    drawVsBoard();
  }

  function enterScoring() {
    if (!V) return;
    if (V.cancel) { V.cancel(); V.cancel = null; }
    V.state = 'score';
    V.est = null; V.hintP = -1;
    V.dead = AI.guessDead(V.pos, V.komi);
    V.scoreObj = AI.scoreWithDead(V.pos, V.dead, V.komi);
    sayVs(t('vsScoreHelp'), 'think');
    drawVsBoard(); drawVsControls();
  }

  function finishVsGame(resignedBy) {
    if (!V) return;
    if (V.cancel) { V.cancel(); V.cancel = null; }
    V.state = 'done';
    var lv = AI.getLevel(V.level);
    var humanWon = false, scoreLine = '', resultCode = '';
    if (resignedBy) {
      humanWon = resignedBy !== V.human;
      scoreLine = t('vsResignLose');
      resultCode = (resignedBy === 1 ? 'W' : 'B') + '+R';
    } else {
      var sc = V.scoreObj || AI.scoreWithDead(V.pos, V.dead, V.komi);
      humanWon = V.human === 1 ? sc.diff > 0 : sc.diff < 0;
      scoreLine = t('vsScoreLine', { b: sc.black, w: sc.white, k: V.komi });
      resultCode = (sc.diff > 0 ? 'B+' : 'W+') + Math.abs(sc.diff);
    }
    var realGame = V.moveNum >= 10;
    var coins = 0;
    if (realGame) {
      save.vsStats.played = (save.vsStats.played || 0) + 1;
      if (humanWon) {
        save.vsStats.won = (save.vsStats.won || 0) + 1;
        save.vsStats.byLevel[V.level] = (save.vsStats.byLevel[V.level] || 0) + 1;
        coins = lv.reward;
      } else if (V.moveNum >= 12) {
        coins = 5;
      }
      save.coins += coins; save.coinsEarned += coins;
    }
    var savedRec = V.moves.length >= 1 ? saveCurrentVsGame(resultCode, humanWon, true) : null;
    var nb = checkBadges();
    persist(); updateTop(); drawVsControls();
    if (humanWon) { sfx('win'); confetti(); } else sfx('good');
    modal('<div style="font-size:64px">' + (humanWon ? '🏆' : mascotE()) + '</div>' +
      '<h2>' + (humanWon ? t('vsWinTitle') : t('vsLoseTitle')) + '</h2>' +
      '<div class="reward-line">' + scoreLine + '</div>' +
      (coins ? '<div class="reward-line">' + (humanWon ? t('coinsGot', { n: coins }) : t('vsPlayCoins', { n: coins })) + '</div>' : '') +
      (savedRec ? '<div style="font-size:13px;color:#6b5a52;margin-top:4px">' + t('sgAutoSaved') + '</div>' : '') +
      nb.map(function (b) { return '<div class="reward-line">' + t('newBadge') + b.ic + ' ' + (save.lang === 'zh' ? b.zh : b.en) + '</div>'; }).join('') +
      '<div class="modal-actions">' +
        (savedRec ? '<button class="btn sky" id="mVsRev">' + t('repWinReview') + '</button>' : '') +
        '<button class="btn gray" id="mVsLobby">' + t('vsLobby') + '</button>' +
        '<button class="btn mint big" id="mVsAgain">' + t('vsAgain') + '</button></div>');
    $('#mVsAgain').onclick = function () { closeModal(); startVsGame(); };
    $('#mVsLobby').onclick = function () { closeModal(); go('vsai'); };
    var mrv = $('#mVsRev');
    if (mrv && savedRec) mrv.onclick = function () { closeModal(); openReplay(savedRec.id); };
  }

  /* ================= Saved Game Replay & Review (复盘反思) ================= */
  var R = null;
  function openReplay(id) {
    var rec = findSavedGame(id);
    if (!rec) { go('vsai'); return; }
    R = { id: id, rec: rec, step: (rec.moves || []).length, showNums: true, est: null, hintP: -1, timer: null, cancel: null, msg: t('repStartMsg') };
    go('vsreplay');
  }

  function renderVsReplay() {
    if (!R) { go('vsai'); return; }
    var rec = findSavedGame(R.id);
    if (!rec) { go('vsai'); return; }
    R.rec = rec;
    var lv = AI.getLevel(rec.level), total = (rec.moves || []).length;
    var st = replayBuildAt(rec, R.step);
    R.st = st;
    screen.innerHTML =
      '<div class="header-row"><button class="btn small gray" id="rBack">' + t('back') + '</button>' +
      '<h2>🔍 ' + t('repTitle') + ' · ' + lv.icon + ' ' + L(lv) + ' (' + rec.size + '×' + rec.size + ')</h2>' +
      '<span class="pill blue" id="rStepPill">' + t('repStepInfo', { a: R.step, b: total }) + '</span></div>' +
      '<div class="play"><div class="board-wrap" id="rBoardWrap"></div>' +
      '<div class="panel">' +
      '<div class="card goal-card">' +
        '<div class="meta" style="margin-top:0">' +
          '<span class="pill">' + rec.date + '</span>' +
          '<span class="pill">' + (rec.human === 1 ? t('playBlack') : t('playWhite')) + '</span>' +
          (rec.result ? '<span class="pill green">' + rec.result + '</span>' : '<span class="pill">' + t('sgUnfinished') + '</span>') +
          '<span class="pill blue" id="rCapPill">⚫ ' + t('vsCap', { n: st.caps[1] }) + ' / ⚪ ' + t('vsCap', { n: st.caps[2] }) + '</span>' +
        '</div>' +
        '<input type="range" class="rep-slider" id="rSlider" min="0" max="' + total + '" value="' + R.step + '">' +
        '<div class="rep-nav">' +
          '<button class="btn gray" id="rFirst" title="Start">⏮️</button>' +
          '<button class="btn gray" id="rPrev" title="Prev">⬅️</button>' +
          '<button class="btn mint" id="rPlay">' + (R.timer ? '⏸️' : '▶️') + '</button>' +
          '<button class="btn gray" id="rNext" title="Next">➡️</button>' +
          '<button class="btn gray" id="rLast" title="End">⏭️</button>' +
        '</div>' +
      '</div>' +
      '<div class="mascot-row"><div class="mascot" id="rMascot">' + mascotE() + '</div><div class="bubble" id="rBubble"></div></div>' +
      '<div class="controls">' +
        '<button class="btn sun" id="rHint">' + t('repAiBest') + '</button>' +
        '<button class="btn sky" id="rEst">' + t('vsEstBtn') + '</button>' +
        '<button class="btn mint" id="rBranch">' + t('repBranch') + '</button>' +
        '<button class="btn gray" id="rNums">' + t('repNums') + ': ' + (R.showNums ? t('on') : t('off')) + '</button>' +
        '<button class="btn gray" id="rSgf" style="grid-column:span 2">' + t('sgSgf') + ' (Standard .sgf)</button>' +
      '</div>' +
      '<div class="card"><div style="font-weight:800;font-size:14px;margin-bottom:6px">' + t('repNoteLbl') + '</div>' +
        '<textarea id="rNote" class="note-box" placeholder="' + t('repNotePh') + '"></textarea></div>' +
      '</div></div>';

    var nb = $('#rNote');
    nb.value = rec.note || '';
    nb.oninput = function () { rec.note = nb.value; persist(); };

    function setStep(ns) {
      if (R.cancel) { R.cancel(); R.cancel = null; }
      R.step = Math.max(0, Math.min(total, ns));
      R.est = null; R.hintP = -1;
      R.st = replayBuildAt(rec, R.step);
      $('#rSlider').value = R.step;
      $('#rStepPill').textContent = t('repStepInfo', { a: R.step, b: total });
      var cp = $('#rCapPill');
      if (cp) cp.textContent = '⚫ ' + t('vsCap', { n: R.st.caps[1] }) + ' / ⚪ ' + t('vsCap', { n: R.st.caps[2] });
      drawReplayBoard();
    }
    function stopAuto() { if (R.timer) { clearInterval(R.timer); R.timer = null; var b = $('#rPlay'); if (b) b.textContent = '▶️'; } }

    $('#rBack').onclick = function () { stopAuto(); sfx('tap'); go('vsai'); };
    $('#rFirst').onclick = function () { stopAuto(); sfx('tap'); setStep(0); };
    $('#rPrev').onclick = function () { stopAuto(); sfx('tap'); setStep(R.step - 1); };
    $('#rNext').onclick = function () { stopAuto(); sfx('tap'); setStep(R.step + 1); };
    $('#rLast').onclick = function () { stopAuto(); sfx('tap'); setStep(total); };
    $('#rSlider').oninput = function (e) { stopAuto(); setStep(+e.target.value); };
    $('#rPlay').onclick = function () {
      if (R.timer) { stopAuto(); return; }
      if (R.step >= total) setStep(0);
      $('#rPlay').textContent = '⏸️';
      R.timer = setInterval(function () {
        if (!R || R.step >= total) { stopAuto(); return; }
        sfx('stone');
        setStep(R.step + 1);
      }, 650);
    };
    $('#rNums').onclick = function () { sfx('tap'); R.showNums = !R.showNums; $('#rNums').textContent = t('repNums') + ': ' + (R.showNums ? t('on') : t('off')); drawReplayBoard(); };
    $('#rEst').onclick = function () {
      stopAuto(); sfx('tap');
      if (R.est) { R.est = null; $('#rBubble').textContent = t('repStartMsg'); drawReplayBoard(); return; }
      R.est = AI.estimateBoard(R.st.pos, rec.komi);
      var d = Math.round(Math.abs(R.est.diff) * 2) / 2;
      $('#rBubble').textContent = d < 1 ? t('vsEstEven') : (R.est.diff > 0 ? t('vsEstB', { n: d }) : t('vsEstW', { n: d }));
      drawReplayBoard();
    };
    $('#rHint').onclick = function () {
      stopAuto(); sfx('tap');
      if (R.cancel) { R.cancel(); R.cancel = null; }
      $('#rBubble').textContent = t('vsAiThink');
      R.cancel = AI.chooseMoveAsync(R.st.pos, R.st.turn, 'd1', R.step, rec.komi, false, function (m, info) {
        if (!R) return;
        R.cancel = null;
        if (m < 0) { R.hintP = -1; $('#rBubble').textContent = t('vsHintPass'); }
        else { R.hintP = m; $('#rBubble').textContent = (R.st.turn === 1 ? '⚫ ' : '⚪ ') + (info ? '📖 ' + L(info) + ' · ' : '') + t('vsHintSay'); }
        drawReplayBoard();
      });
    };
    $('#rBranch').onclick = function () {
      stopAuto(); sfx('tap');
      toast(t('repBranched', { n: R.step }));
      resumeSavedGame(rec, R.step);
    };
    $('#rSgf').onclick = function () { sfx('tap'); exportGameSgf(rec); };

    $('#rBubble').textContent = R.msg;
    drawReplayBoard();
  }

  function drawReplayBoard() {
    var wrap = $('#rBoardWrap'); if (!wrap || !R || !R.st) return;
    var size = R.rec.size, cells = R.st.pos.cells, nums = R.st.nums, last = R.st.last;
    var pad = size === 19 ? 11 : 10, u = 10;
    var W = (size - 1) * u + pad * 2, H = W;
    var X = function (c) { return pad + c * u; }, Y = function (r) { return pad + r * u; };
    var letters = 'ABCDEFGHJKLMNOPQRST';
    var fs = size === 19 ? 4.3 : (size === 13 ? 4.0 : 3.6);
    var s = '<svg id="board" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="gB" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".45" stop-color="#2a2a2a"/><stop offset="1" stop-color="#050505"/></radialGradient>' +
      '<radialGradient id="gW" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f0f0ea"/><stop offset="1" stop-color="#c9c6bd"/></radialGradient>' +
      '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".4" dy=".6" stdDeviation=".4" flood-opacity=".42"/></filter></defs>' +
      '<rect class="bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="3"/>';
    var r, c;
    for (r = 0; r < size; r++) {
      s += '<line class="ln" x1="' + X(0) + '" y1="' + Y(r) + '" x2="' + X(size - 1) + '" y2="' + Y(r) + '" stroke-width="' + (r === 0 || r === size - 1 ? .55 : .28) + '"/>';
      s += '<text class="coord" x="' + (pad * 0.42) + '" y="' + (Y(r) + fs * 0.35) + '" font-size="' + fs + '" text-anchor="middle">' + (size - r) + '</text>';
    }
    for (c = 0; c < size; c++) {
      s += '<line class="ln" x1="' + X(c) + '" y1="' + Y(0) + '" x2="' + X(c) + '" y2="' + Y(size - 1) + '" stroke-width="' + (c === 0 || c === size - 1 ? .55 : .28) + '"/>';
      s += '<text class="coord" x="' + X(c) + '" y="' + (H - pad * 0.25) + '" font-size="' + fs + '" text-anchor="middle">' + letters[c] + '</text>';
    }
    hoshiList(size).forEach(function (h) { s += '<circle class="hoshi" cx="' + X(h[1]) + '" cy="' + Y(h[0]) + '" r="' + (size === 19 ? 1.05 : 0.9) + '"/>'; });
    var terr = R.est ? R.est.owner : null;
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) {
      var p = r * size + c, col = cells[p];
      if (col) {
        s += '<circle class="stone" cx="' + X(c) + '" cy="' + Y(r) + '" r="' + (u * .46) + '" fill="url(#g' + (col === 1 ? 'B' : 'W') + ')" filter="url(#sh)"/>';
        if (R.showNums && nums[p]) {
          var n = nums[p];
          var nfs = n >= 100 ? 3.1 : (n >= 10 ? 3.8 : 4.3);
          s += '<text class="mnum" x="' + X(c) + '" y="' + Y(r) + '" font-size="' + nfs + '" fill="' + (p === last ? '#ff7a59' : (col === 1 ? '#fff' : '#222')) + '">' + n + '</text>';
        } else if (p === last) {
          s += '<circle cx="' + X(c) + '" cy="' + Y(r) + '" r="1.7" fill="none" stroke="' + (col === 1 ? '#fff' : '#333') + '" stroke-width=".6"/>';
        }
      } else if (terr) {
        var tv = terr[p];
        if (tv > 0.35) s += '<rect x="' + (X(c) - 1.6) + '" y="' + (Y(r) - 1.6) + '" width="3.2" height="3.2" rx=".6" fill="#111" opacity=".6"/>';
        else if (tv < -0.35) s += '<rect x="' + (X(c) - 1.6) + '" y="' + (Y(r) - 1.6) + '" width="3.2" height="3.2" rx=".6" fill="#fff" stroke="#333" stroke-width=".35" opacity=".7"/>';
      }
    }
    if (R.hintP >= 0) {
      var hr = Math.floor(R.hintP / size), hc = R.hintP % size;
      s += '<circle cx="' + X(hc) + '" cy="' + Y(hr) + '" r="4.2" fill="rgba(255,201,60,.38)" stroke="#ff9800" stroke-width=".8"><animate attributeName="r" values="3;5.2;3" dur="1.1s" repeatCount="indefinite"/></circle>';
    }
    s += '</svg>';
    wrap.innerHTML = s;
  }

  /* ================= Joseki Dojo (定式专项训练) ================= */
  var J = null, jTierFilter = 'all';

  function jTransform(r, c, corner, mirror) {
    var rr = mirror ? c : r, cc = mirror ? r : c;
    // corner: 0=top-right (classic textbook), 1=top-left, 2=bottom-right, 3=bottom-left
    var br = (corner === 2 || corner === 3) ? (18 - rr) : rr;
    var bc = (corner === 0 || corner === 2) ? (18 - cc) : cc;
    return br * 19 + bc;
  }

  function jView(corner, item) {
    if (item && item.context && item.context.length) return { r0: 0, r1: 18, c0: 0, c1: 18 };
    var top = (corner === 0 || corner === 1), left = (corner === 1 || corner === 3);
    return { r0: top ? 0 : 9, r1: top ? 9 : 18, c0: left ? 0 : 9, c1: left ? 9 : 18 };
  }

  function renderJosekiLobby() {
    var tabs = '<div class="book-tabs">' +
      '<button class="book-tab ' + (jTierFilter === 'all' ? 'on' : '') + '" data-jt="all">' + t('allBooks') + ' (' + JOSEKI.length + ')</button>' +
      JTIERS.map(function (tr) {
        var cnt = JOSEKI.filter(function (j) { return j.tier === tr.id; }).length;
        return '<button class="book-tab ' + (jTierFilter === tr.id ? 'on' : '') + '" data-jt="' + tr.id + '">' + tr.emoji + ' ' + L(tr) + ' (' + cnt + ')</button>';
      }).join('') + '</div>';
    var showTiers = jTierFilter === 'all' ? JTIERS : JTIERS.filter(function (tr) { return tr.id === jTierFilter; });
    var secs = showTiers.map(function (tr) {
      var list = JOSEKI.filter(function (j) { return j.tier === tr.id; });
      var done = list.filter(function (j) { return (save.josekiStars[j.id] || 0) > 0; }).length;
      var cards = list.map(function (j) {
        var idx = JOSEKI.indexOf(j);
        var st = save.josekiStars[j.id] || 0;
        return '<div class="jos-card" data-ji="' + idx + '" style="border-top-color:' + tr.color[0] + '">' +
          '<div class="jc-top"><span>' + (isFlagged('joseki', j.id) ? '🚩 ' : '') + t('jg_' + j.group) + '</span><span>' + t('jMoves', { n: j.moves.length }) + '</span></div>' +
          '<div class="jc-nm">' + L(j.name) + '</div>' +
          '<div class="jc-ds">' + L(j.desc) + '</div>' +
          '<div class="jc-ft"><span>' + starStr(st) + '</span><span class="pill blue">' + t('jPractice') + '</span></div></div>';
      }).join('');
      return '<section class="book-sec"><div class="book-hdr"><div><h3>' + tr.emoji + ' ' + L(tr) + '</h3><div class="book-sub">' + (save.lang === 'zh' ? tr.dzh : tr.den) + '</div></div>' +
        '<span class="pill">✅ ' + done + ' / ' + list.length + '</span></div><div class="jos-grid">' + cards + '</div></section>';
    }).join('');
    screen.innerHTML =
      '<div class="header-row"><h2>📐 ' + t('josekiTitle') + '</h2>' +
      '<span class="pill">✅ ' + josekiSolvedCount() + ' / ' + JOSEKI.length + '</span>' +
      '<button class="btn small sky" id="jRandBtn">' + t('jRand') + '</button></div>' +
      '<p style="margin:0 0 12px;color:#6b5a52;font-size:15px">' + t('josekiSub') + '</p>' + tabs + secs;
    Array.prototype.forEach.call(screen.querySelectorAll('[data-jt]'), function (el) {
      el.onclick = function () { jTierFilter = el.getAttribute('data-jt'); sfx('tap'); renderJosekiLobby(); };
    });
    Array.prototype.forEach.call(screen.querySelectorAll('.jos-card'), function (el) {
      el.onclick = function () { sfx('tap'); startJoseki(+el.getAttribute('data-ji'), 1, 0, false); };
    });
    $('#jRandBtn').onclick = function () {
      sfx('tap');
      var pool = jTierFilter === 'all' ? JOSEKI : JOSEKI.filter(function (j) { return j.tier === jTierFilter; });
      var pickJ = pick(pool);
      startJoseki(JOSEKI.indexOf(pickJ), 1, Math.floor(Math.random() * 4), Math.random() < 0.5);
    };
  }

  function jBuildPos(item, upToStep, corner, mirror) {
    var pos = { size: 19, cells: new Uint8Array(19 * 19), ko: -1, captured: [], move: -1, color: 0 };
    var nums = {};
    if (item.context && item.context.length) {
      for (var k = 0; k < item.context.length; k++) {
        var cx = item.context[k];
        var cp = jTransform(cx[0], cx[1], corner, mirror);
        pos.cells[cp] = cx[2];
      }
    }
    for (var i = 0; i < upToStep && i < item.moves.length; i++) {
      var m = item.moves[i];
      var p = jTransform(m[0], m[1], corner, mirror);
      var ch = GC.play(pos, p, m[2]);
      if (ch) { pos = ch; nums[p] = i + 1; }
    }
    return { pos: pos, nums: nums };
  }

  function startJoseki(idx, side, corner, mirror) {
    if (J && J.timer) { clearTimeout(J.timer); }
    var item = JOSEKI[idx];
    if (!item) { go('joseki'); return; }
    var built = jBuildPos(item, item.setup, corner, mirror);
    J = {
      idx: idx, item: item, side: side || 1, corner: corner || 0, mirror: !!mirror,
      step: item.setup, pos: built.pos, nums: built.nums,
      mistakes: 0, hint: false, sawDemo: false, state: 'play',
      fresh: -1, wrongP: -1, hintP: -1, timer: null,
      msg: (side === 2 ? t('jIntroW') : t('jIntroB'))
    };
    current = 'jplay';
    updateTop();
    renderJosekiPlay();
    window.scrollTo(0, 0);
    jCheckAutoReply();
  }

  function jMaxStars() {
    if (J.sawDemo) return 2;
    var s = 3 - Math.min(2, J.mistakes);
    if (J.hint) s = Math.min(s, 2);
    return s;
  }

  function jTipOf(m) { return save.lang === 'zh' ? m[3] : m[4]; }

  function sayJ(msg, mood) {
    if (!J) return;
    J.msg = msg;
    var b = $('#jBubble'), m = $('#jMascot');
    if (!b) return;
    b.textContent = msg;
    if (m) { m.className = 'mascot'; if (mood) { void m.offsetWidth; m.className = 'mascot ' + mood; } }
  }

  function renderJosekiPlay() {
    if (!J) { go('joseki'); return; }
    var it = J.item, tr = JTIERS.filter(function (x) { return x.id === it.tier; })[0];
    screen.innerHTML =
      '<div class="header-row"><button class="btn small gray" id="jBack">' + t('back') + '</button>' +
      '<h2>' + (tr ? tr.emoji + ' ' : '') + L(it.name) + '</h2>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill blue" id="jStepPill">' + t('jStep', { a: J.step, b: it.moves.length }) + '</span><button class="flag-btn" id="jFlag"></button></div></div>' +
      '<div class="play"><div class="board-wrap" id="jBoardWrap"></div>' +
      '<div class="panel">' +
      '<div class="card goal-card"><div class="goal">' + L(it.desc) + '</div>' +
      '<div class="meta">' +
        '<span class="pill">' + (tr ? L(tr) : '') + '</span>' +
        '<span class="pill blue">' + t('maxStars') + ' <span id="jMaxSt">' + starStr(jMaxStars()) + '</span></span>' +
        '<span class="pill red" id="jMisPill">' + t('mistakes') + ' ' + J.mistakes + '</span>' +
        (save.josekiStars[it.id] ? '<span class="pill green">' + starStr(save.josekiStars[it.id]) + '</span>' : '') +
      '</div>' +
      '<div class="jos-opts" style="margin-top:10px">' +
        '<button class="opt-pill ' + (J.side === 1 ? 'on' : '') + '" id="jSideB">' + t('jSideB') + '</button>' +
        '<button class="opt-pill ' + (J.side === 2 ? 'on' : '') + '" id="jSideW">' + t('jSideW') + '</button>' +
        '<button class="opt-pill" id="jRot">' + t('jRotate') + '</button>' +
      '</div></div>' +
      '<div class="mascot-row"><div class="mascot" id="jMascot">' + mascotE() + '</div><div class="bubble" id="jBubble"></div></div>' +
      '<div class="controls" id="jControls"></div>' +
      '<div class="nav-row"><button class="btn small gray" id="jPrev">⬅️</button><button class="btn small gray" id="jList">📐 ' + t('josekiBtn') + '</button><button class="btn small gray" id="jNext">➡️</button></div>' +
      '</div></div>';
    $('#jBack').onclick = function () { sfx('tap'); go('joseki'); };
    function updateJFlag() {
      var b = $('#jFlag'); if (!b || !J) return;
      var on = isFlagged('joseki', J.item.id);
      b.className = 'flag-btn' + (on ? ' on' : '');
      b.textContent = on ? t('flagOn') : t('flagBtn');
    }
    $('#jFlag').onclick = function () { sfx('tap'); openFlagModal('joseki', it.id, (tr ? L(tr) + ' · ' : '') + L(it.name), updateJFlag); };
    updateJFlag();
    $('#jList').onclick = function () { sfx('tap'); go('joseki'); };
    $('#jPrev').onclick = function () { sfx('tap'); startJoseki((J.idx - 1 + JOSEKI.length) % JOSEKI.length, J.side, J.corner, J.mirror); };
    $('#jNext').onclick = function () { sfx('tap'); startJoseki((J.idx + 1) % JOSEKI.length, J.side, J.corner, J.mirror); };
    $('#jSideB').onclick = function () { sfx('tap'); startJoseki(J.idx, 1, J.corner, J.mirror); };
    $('#jSideW').onclick = function () { sfx('tap'); startJoseki(J.idx, 2, J.corner, J.mirror); };
    $('#jRot').onclick = function () {
      sfx('tap');
      var nc = (J.corner + 1) % 4, nm = nc === 0 ? !J.mirror : J.mirror;
      startJoseki(J.idx, J.side, nc, nm);
    };
    drawJosekiBoard();
    sayJ(J.msg, '');
    drawJosekiControls();
  }

  function drawJosekiControls() {
    var c = $('#jControls'); if (!c || !J) return;
    var sp = $('#jStepPill'); if (sp) sp.textContent = t('jStep', { a: J.step, b: J.item.moves.length });
    var ms = $('#jMaxSt'); if (ms) ms.innerHTML = starStr(jMaxStars());
    var mp = $('#jMisPill'); if (mp) mp.textContent = t('mistakes') + ' ' + J.mistakes;
    var busy = J.state === 'busy' || J.state === 'demo';
    c.innerHTML =
      '<button class="btn sky" id="jcDemo">' + t('jWatch') + '</button>' +
      '<button class="btn sun" id="jcHint">' + t('hint') + '</button>' +
      '<button class="btn gray" id="jcUndo">' + t('undo') + '</button>' +
      '<button class="btn gray" id="jcReset">' + t('reset') + '</button>';
    Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) { b.disabled = busy || J.state === 'solved'; });
    $('#jcUndo').disabled = busy || J.state === 'solved' || J.step <= J.item.setup;
    $('#jcDemo').onclick = runJosekiDemo;
    $('#jcHint').onclick = doJosekiHint;
    $('#jcUndo').onclick = undoJoseki;
    $('#jcReset').onclick = function () { sfx('tap'); startJoseki(J.idx, J.side, J.corner, J.mirror); };
  }

  function drawJosekiBoard() {
    var wrap = $('#jBoardWrap'); if (!wrap || !J) return;
    var v = jView(J.corner, J.item), size = 19, cells = J.pos.cells;
    var isFull = (v.r1 - v.r0 === 18);
    var cols = v.c1 - v.c0 + 1, rows = v.r1 - v.r0 + 1;
    var u = 10, pad = isFull ? 11 : 9;
    var W = (cols - 1) * u + pad * 2, H = (rows - 1) * u + pad * 2;
    var X = function (c) { return pad + (c - v.c0) * u; }, Y = function (r) { return pad + (r - v.r0) * u; };
    var letters = 'ABCDEFGHJKLMNOPQRST';
    var fs = isFull ? 4.3 : 3.5;
    var s = '<svg id="board" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="gB" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".45" stop-color="#2a2a2a"/><stop offset="1" stop-color="#050505"/></radialGradient>' +
      '<radialGradient id="gW" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f0f0ea"/><stop offset="1" stop-color="#c9c6bd"/></radialGradient>' +
      '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".4" dy=".6" stdDeviation=".4" flood-opacity=".45"/></filter></defs>' +
      '<rect class="bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="3"/>';
    var r, c;
    for (r = v.r0; r <= v.r1; r++) {
      var x1 = v.c0 === 0 ? X(0) : 0, x2 = v.c1 === 18 ? X(18) : W;
      s += '<line class="ln" x1="' + x1 + '" y1="' + Y(r) + '" x2="' + x2 + '" y2="' + Y(r) + '" stroke-width="' + (r === 0 || r === 18 ? .6 : .28) + '"/>';
      var cxLabel = isFull ? (pad * 0.42) : (v.c0 === 0 ? (pad * 0.42) : (W - pad * 0.42));
      s += '<text class="coord" x="' + cxLabel + '" y="' + (Y(r) + fs * 0.35) + '" font-size="' + fs + '" text-anchor="middle">' + (19 - r) + '</text>';
    }
    for (c = v.c0; c <= v.c1; c++) {
      var y1 = v.r0 === 0 ? Y(0) : 0, y2 = v.r1 === 18 ? Y(18) : H;
      s += '<line class="ln" x1="' + X(c) + '" y1="' + y1 + '" x2="' + X(c) + '" y2="' + y2 + '" stroke-width="' + (c === 0 || c === 18 ? .6 : .28) + '"/>';
      var cyLabel = isFull ? (H - pad * 0.25) : (v.r0 === 0 ? (pad * 0.45) : (H - pad * 0.25));
      s += '<text class="coord" x="' + X(c) + '" y="' + cyLabel + '" font-size="' + fs + '" text-anchor="middle">' + letters[c] + '</text>';
    }
    hoshiList(19).forEach(function (h) {
      if (h[0] >= v.r0 && h[0] <= v.r1 && h[1] >= v.c0 && h[1] <= v.c1)
        s += '<circle class="hoshi" cx="' + X(h[1]) + '" cy="' + Y(h[0]) + '" r=".95"/>';
    });
    for (r = v.r0; r <= v.r1; r++) for (c = v.c0; c <= v.c1; c++) {
      var p = r * size + c, col = cells[p];
      if (!col) continue;
      s += '<circle class="stone' + (p === J.fresh ? ' pop' : '') + '" cx="' + X(c) + '" cy="' + Y(r) + '" r="' + (u * .46) + '" fill="url(#g' + (col === 1 ? 'B' : 'W') + ')" filter="url(#sh)"/>';
      var num = J.nums[p];
      if (num) {
        s += '<text class="mnum" x="' + X(c) + '" y="' + Y(r) + '" font-size="' + (num >= 10 ? 3.8 : 4.3) + '" fill="' + (col === 1 ? '#fff' : '#222') + '">' + num + '</text>';
      }
    }
    if (J.wrongP >= 0) {
      var wr = Math.floor(J.wrongP / 19), wc = J.wrongP % 19;
      s += '<circle cx="' + X(wc) + '" cy="' + Y(wr) + '" r="3.6" fill="rgba(229,57,53,.28)" stroke="#e53935" stroke-width=".9"/>';
    }
    if (J.hintP >= 0) {
      var hr = Math.floor(J.hintP / 19), hc = J.hintP % 19;
      s += '<circle cx="' + X(hc) + '" cy="' + Y(hr) + '" r="4.2" fill="rgba(255,201,60,.38)" stroke="#ff9800" stroke-width=".8"><animate attributeName="r" values="3;5.2;3" dur="1.1s" repeatCount="indefinite"/></circle>';
    }
    s += '<circle id="jGhost" class="ghost" r="' + (u * .46) + '" cx="-50" cy="-50" fill="url(#g' + (J.side === 1 ? 'B' : 'W') + ')"/></svg>';
    wrap.innerHTML = s;
    J.fresh = -1;
    var svg = $('#board');
    function pointAt(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      var cc = Math.round((loc.x - pad) / u) + v.c0, rr = Math.round((loc.y - pad) / u) + v.r0;
      if (rr < v.r0 || rr > v.r1 || cc < v.c0 || cc > v.c1) return -1;
      if (Math.abs(loc.x - X(cc)) > u * .5 || Math.abs(loc.y - Y(rr)) > u * .5) return -1;
      return rr * 19 + cc;
    }
    svg.addEventListener('click', function (e) { var p = pointAt(e); if (p >= 0) onJosekiPoint(p); });
    svg.addEventListener('mousemove', function (e) {
      var p = pointAt(e), gh = $('#jGhost');
      if (!gh || p < 0 || J.state !== 'play' || J.pos.cells[p]) { if (gh) gh.setAttribute('cx', -50); return; }
      gh.setAttribute('cx', X(p % 19)); gh.setAttribute('cy', Y(Math.floor(p / 19)));
    });
    svg.addEventListener('mouseleave', function () { var gh = $('#jGhost'); if (gh) gh.setAttribute('cx', -50); });
  }

  function jApplyStep() {
    var m = J.item.moves[J.step];
    var p = jTransform(m[0], m[1], J.corner, J.mirror);
    J.pos = GC.play(J.pos, p, m[2]);
    J.nums[p] = J.step + 1;
    J.fresh = p; J.hintP = -1; J.wrongP = -1;
    J.step++;
    sfx('stone');
    return m;
  }

  function jCheckAutoReply() {
    if (!J || J.state !== 'play') return;
    if (J.step >= J.item.moves.length) { finishJoseki(); return; }
    var nextM = J.item.moves[J.step];
    if (nextM[2] !== J.side) {
      J.state = 'busy';
      drawJosekiControls();
      J.timer = setTimeout(function () {
        if (!J || J.state !== 'busy') return;
        var m = jApplyStep();
        J.state = 'play';
        drawJosekiBoard();
        sayJ('#' + J.step + ' ' + jTipOf(m), '');
        drawJosekiControls();
        if (J.step >= J.item.moves.length) finishJoseki();
        else jCheckAutoReply();
      }, 520);
    }
  }

  function onJosekiPoint(p) {
    if (!J || J.state !== 'play') return;
    if (J.pos.cells[p]) { sayJ(t('occupied'), 'think'); return; }
    var target = J.item.moves[J.step];
    var wantP = jTransform(target[0], target[1], J.corner, J.mirror);
    if (p === wantP) {
      var m = jApplyStep();
      sfx('good');
      drawJosekiBoard();
      sayJ('👍 #' + J.step + ' ' + jTipOf(m), 'happy');
      drawJosekiControls();
      if (J.step >= J.item.moves.length) finishJoseki();
      else jCheckAutoReply();
    } else {
      J.mistakes++;
      J.wrongP = p;
      sfx('wrong');
      sayJ(t('jWrong') + ' 💡 ' + jTipOf(target), 'sad');
      drawJosekiBoard(); drawJosekiControls();
      if (J.timer) clearTimeout(J.timer);
      J.timer = setTimeout(function () { if (J && J.wrongP === p) { J.wrongP = -1; drawJosekiBoard(); } }, 750);
    }
  }

  function doJosekiHint() {
    if (!J || J.state !== 'play' || J.step >= J.item.moves.length) return;
    var target = J.item.moves[J.step];
    J.hint = true;
    J.hintP = jTransform(target[0], target[1], J.corner, J.mirror);
    sfx('tap');
    sayJ('💡 ' + jTipOf(target), 'think');
    drawJosekiBoard(); drawJosekiControls();
  }

  function undoJoseki() {
    if (!J || J.state !== 'play' || J.step <= J.item.setup) return;
    // Step back to player's previous move
    var s = J.step - 1;
    while (s > J.item.setup && J.item.moves[s][2] !== J.side) s--;
    J.step = Math.max(J.item.setup, s);
    var built = jBuildPos(J.item, J.step, J.corner, J.mirror);
    J.pos = built.pos; J.nums = built.nums; J.hintP = -1; J.wrongP = -1;
    sfx('tap');
    drawJosekiBoard(); drawJosekiControls();
  }

  function runJosekiDemo() {
    if (!J || J.state === 'demo' || J.state === 'busy') return;
    if (J.timer) clearTimeout(J.timer);
    J.sawDemo = true;
    J.state = 'demo';
    J.step = 0;
    var built = jBuildPos(J.item, 0, J.corner, J.mirror);
    J.pos = built.pos; J.nums = built.nums; J.hintP = -1; J.wrongP = -1;
    sayJ(t('jDemoStart'), 'think');
    drawJosekiBoard(); drawJosekiControls();
    function tick() {
      if (!J || J.state !== 'demo') return;
      if (J.step >= J.item.moves.length) {
        J.timer = setTimeout(function () {
          if (!J) return;
          var b2 = jBuildPos(J.item, J.item.setup, J.corner, J.mirror);
          J.step = J.item.setup; J.pos = b2.pos; J.nums = b2.nums; J.state = 'play';
          sayJ(t('jDemoDone'), 'happy');
          drawJosekiBoard(); drawJosekiControls();
          jCheckAutoReply();
        }, 1600);
        return;
      }
      var m = jApplyStep();
      drawJosekiBoard();
      sayJ('#' + J.step + ' ' + jTipOf(m), '');
      drawJosekiControls();
      J.timer = setTimeout(tick, 1050);
    }
    J.timer = setTimeout(tick, 600);
  }

  function finishJoseki() {
    if (!J) return;
    J.state = 'solved';
    var it = J.item, stars = jMaxStars(), prev = save.josekiStars[it.id] || 0, coins = 0;
    if (stars > prev) { coins = (stars - prev) * 5 + (prev === 0 ? 10 : 0); save.josekiStars[it.id] = stars; } else coins = 2;
    save.coins += coins; save.coinsEarned += coins;
    var nb = checkBadges();
    persist(); updateTop();
    sfx('win'); confetti();
    drawJosekiControls();
    modal('<div style="font-size:64px">📐</div><h2>' + t('jWinTitle') + '</h2>' +
      '<div class="win-stars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < stars ? 's-on' : 's-off') + '">⭐</span>'; }).join('') + '</div>' +
      '<div class="reward-line">' + L(it.name) + '</div>' +
      '<div class="reward-line">' + t('coinsGot', { n: coins }) + '</div>' +
      nb.map(function (b) { return '<div class="reward-line">' + t('newBadge') + b.ic + ' ' + (save.lang === 'zh' ? b.zh : b.en) + '</div>'; }).join('') +
      '<div class="modal-actions">' +
        '<button class="btn sky" id="jmSwap">' + t('jSwapSide') + '</button>' +
        '<button class="btn sun" id="jmRot">' + t('jRotate') + '</button>' +
        '<button class="btn mint big" id="jmNext">' + t('jNext') + '</button>' +
      '</div>');
    $('#jmSwap').onclick = function () { closeModal(); startJoseki(J.idx, 3 - J.side, J.corner, J.mirror); };
    $('#jmRot').onclick = function () { closeModal(); var nc = (J.corner + 1) % 4; startJoseki(J.idx, J.side, nc, nc === 0 ? !J.mirror : J.mirror); };
    $('#jmNext').onclick = function () { closeModal(); startJoseki((J.idx + 1) % JOSEKI.length, J.side, J.corner, J.mirror); };
  }

  /* ================= wiring ================= */
  Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) {
    b.onclick = function () { sfx('tap'); go(b.getAttribute('data-go')); };
  });
  $('#langBtn').onclick = function () {
    save.lang = save.lang === 'zh' ? 'en' : 'zh'; persist();
    if (current === 'play' && G) { G.msg = t('intro_' + G.prob.goal); updateTop(); renderPlay(); }
    else if (current === 'jplay' && J) { updateTop(); renderJosekiPlay(); }
    else if (current === 'vsgame' && V) { updateTop(); renderVsGame(); }
    else if (current === 'vsreplay' && R) { updateTop(); renderVsReplay(); }
    else go(current === 'level' ? 'map' : current);
  };
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  window.GoKids = { start: startProblem, go: go, save: function () { return save; }, exportCode: function () { return encodeBackup(save); }, importCode: applyBackupText };
  function flushActiveGame() {
    if (V && V.moves && V.moves.length && V.state !== 'done') saveCurrentVsGame('', undefined, true);
  }
  if (window.addEventListener) {
    window.addEventListener('pagehide', flushActiveGame);
    window.addEventListener('beforeunload', flushActiveGame);
  }
  if (document.addEventListener) {
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushActiveGame(); });
  }
  go('home');
  // Auto-restore from IndexedDB backup if localStorage was empty/cleared or older
  idbRead(function (bk) {
    idbChecked = true;
    var bkHas = !!(bk && hasProgress(bk));
    var localHas = hasProgress(save);
    if (bkHas && (!localHas || (bk.updatedAt || 0) > (save.updatedAt || 0))) {
      save = normalizeSave(bk);
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); lsOk = true; } catch (e) { }
      if (current !== 'play' && current !== 'vsgame' && current !== 'jplay') go(current); else updateTop();
      toast(t('autoRestored'));
    } else if (pendingIdbFlush || localHas) {
      pendingIdbFlush = false;
      idbWrite(JSON.parse(JSON.stringify(save)));
    }
  });
})();
