# 小棋童闯关 · Go Kids Quest

A Go (围棋) problem game for kids, from beginner to 5 kyu. It follows the topic order of the 《阶梯围棋基础训练丛书》 series (吃子 → 手筋 → 死活 → 对杀). The problems are original, not copied from the books.

## How to play
Open `index.html` in a browser (Chrome / Safari / Edge). Everything runs locally and works offline.
If your browser blocks local files, run `ruby tools/serve.rb` and open http://127.0.0.1:8765

- Tap the board to play Black. The computer answers as White, and it responds correctly to **any** move,
  not just the textbook line, because a built-in solver works out each position.
- A wrong move shows White's refutation, then the "再试一次" button.
- 💡 Hint shows a glowing point (max 2 ⭐). 📖 Answer plays the whole solution (max 1 ⭐).
- Rewards: 1–3 stars per problem, coins, streak bonuses, a daily chest (5 problems a day),
  22 badges, rank titles (🌱 → 👑), and a shop with buddies (🐼🐯🦊🐲🦄…) and board skins.
- Parent settings (⚙️): language 中文/English, sound, auto-star mistakes, unlock all levels, Export/Import backup file & backup code, reset progress.
- Progress is saved automatically in `localStorage` (`goKidsQuest.v1`) and mirrored to `IndexedDB` (`goKidsQuestDB`).

## Save Compatibility Rules (for future updates)
To guarantee that future updates deployed to https://ella88.github.io/go-quest-game/ never lose player progress:
1. **Never rename** `SAVE_KEY` (`goKidsQuest.v1`) or the IndexedDB store (`goKidsQuestDB` / `kv` / `save`).
2. **Always default/migrate** any new save fields gracefully inside `normalizeSave()` in `app.js`.
3. **Never delete or rename** existing problem IDs in `problems.js` or `problems2.js` (locked in `tools/ids-lock.json` and checked by `./tools/verify.sh`). Always append new problems with fresh unique IDs (e.g. in a new `problems3.js` file).
4. **Bump the `?v=` query param** in `index.html` whenever `app.js` or `style.css` changes so browsers load the latest code cleanly.

## Books & Levels (649 problems, 34 chapters)

### 📘 第一册：阶梯闯关 · 入门到5级 (119 problems, 10 levels)
- Core levels: 入门 (10), 10级 (10), 9级 (10), 8级 (9), 7级 (8), 6级 (6), 5级 (6)
- Reinforcement drills: 10级强化 (20), 8~7级强化 (20), 5级冲刺综合 (20)

### 📗 第二册：手筋专项 · 入门到10级 (140 problems, 7 units)
- 叫吃·抱吃·双吃 (20), 征子与追吃 (20), 枷吃入门 (20), 扑与倒扑 (20), 救子与逃出 (20), 边角吃子 (20), 10级手筋综合 (20)

### 📙 第三册：手筋与对杀 · 10级到5级 (140 problems, 7 units)
- 长征与连续追吃 (20), 弃子与倒扑进阶 (20), 枷吃进阶 (20), 边角妙手进阶 (20), 巧逃与反杀 (20), 对杀·紧气与破眼 (20), 5级实战综合 (20)

### 📕 第四册：死活专项 · 入门到5级 (250 problems, 10 units)
- 一步杀棋·角部 (25), 一步杀棋·边上 (25), 一步做活·角与边 (25), 三步杀棋·角部 (25), 三步杀棋·边上 (25), 三步做活·角与边 (25), 扑杀与吃子做活 (25), 深度计算·五步杀 (25), 深度计算·五步活 (25), 5级死活总复习 (25)

## Adding your own problems
Edit `problems.js`. Each problem is a small ASCII diagram placed at the board's top-left corner
(use `offset: [row, col]` to move it, and `size: 9` for a full 9×9 board):

```js
{ id: 'my1', goal: 'kill', cat: 'life', title: { zh: '直三点眼', en: 'Straight three' },
  tip: { zh: '要点在中间', en: 'Middle point' },
  board: ['...OX..',
          'OoOOX..',      // o / x = key stone(s) that must be captured / saved
          'XXXXX..',
          '.......'] }
```
- `goal`: `capture` (capture the △ white stones), `escape` (save the △ black stones),
  `kill` (kill the white group), `live` (make the black group live). Black always plays first.
- `within: N`: capture within N black moves (for very simple problems).
- `area: 'grid'`: for capture races, lets both sides play anywhere in the diagram.
- Life-and-death groups must be completely enclosed by the opponent's wall inside the diagram.

Check every problem with the solver (uses macOS's built-in JavaScriptCore):
```
./tools/verify.sh          # all problems
./tools/verify.sh my1      # one problem
```
It prints each problem's correct first moves and flags errors such as no solution, already solved, or a leaking region.
