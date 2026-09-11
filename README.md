# 🧪 Fun Lab

A playful, colorful app that teaches **logic, programming & algorithm fundamentals**
to kids aged **7–15**. Bilingual: **English (en-us)** and **繁體中文 (zh-tw)**.

## Run it

Three ways, from laziest to most complete:

1. **Double-click `index.html`** — opens in any browser, fully offline, progress
   saved in `localStorage`. (Tap **中文 / English** top-right to switch language.)
2. **`node server.js`** — same app at `http://localhost:8000`, plus **profiles**:
   kids sign up with a name + 4-digit PIN and their scores follow them to any
   device. Zero npm dependencies (needs Node 22.13+; data lands in `./data/`).
3. **Docker** — for hosting it somewhere:

   ```bash
   docker build -t funlab .
   docker run -d -p 8000:8000 -v funlab-data:/data --name funlab funlab
   ```

   Accounts live in SQLite on the `funlab-data` volume.

## What's inside

Twenty **Experiments**, each with a **Tutorial** (learn it) and a **Lab** (play it).
Every Lab has **3–4 stages** of rising difficulty. Each stage is worth **100 points
minus 10 per mistake** — clear every stage to earn the ⭐ specimen, then replay to
beat your 🏆 best score. Leave mid-lab and it offers to resume where you stopped.

| | Experiment | Lab |
|---|---|---|
| 📊 | **Sorting** / 排序 | Swap bars to sort short→tall (bubble sort) — 4, 5, 6 bars |
| 🚦 | **If / Else** / 條件判斷 | Pick the right action — IF → IF/ELSE → comparisons |
| 🔁 | **Loops** / 迴圈 | Set a `repeat N times` count to make exactly enough |
| 🐢 | **Functions** / 函式 | Build `hop()`, call it to land on the apple — targets 4, 6, 9 |
| 🪆 | **Recursion** / 遞迴 | Recurse or stop? Only the base case is the right place to stop |
| 🔍 | **Search** / 搜尋 | Higher/lower guessing (binary search) — 1–10, 1–50, 1–100 |
| 🥞 | **Stacks & Queues** / 堆疊與佇列 | Who comes out first? LIFO → FIFO → mixed |
| 🌳 | **Trees** / 樹狀圖 | Walk a number tree to the treasure — mini → full → inner node |
| 🕸️ | **Graphs** / 圖與網路 | Reach a friend within the shortest-path hop budget |
| 🗺️ | **Paths** / 找路 | Steer through a maze to the flag — 3 mazes |
| 🤖 | **Robot Programmer** / 機器人程式 | Plan a whole arrow-block program, press RUN, debug crashes — final stage has a block budget |
| ⚖️ | **Balance Detective** / 天平偵探 | Find the heavy coin in limited weighings — 3·3·3 divide & conquer up to 9 coins |
| 💡 | **Binary Lights** / 二進位燈泡 | Flip 8·4·2·1 switches to build a number, then read bits back |
| 💡 | **Logic Gates** / 邏輯閘 | Make the light obey AND, OR, NOT, XOR |
| 🌲 | **Code Trees** / 程式樹 | Evaluate an expression tree bottom-up (AST) |
| 🎨 | **Hard Puzzles** / 困難謎題 | 3-color the map with no clashes (NP-complete) |
| 🔮 | **Predict the Next** / 預測下一個 | Spot the pattern — how generative AI guesses |
| 🧠 | **Teach the Machine** / 教機器學習 | Learn a rule from examples, sort new things |
| ✅ | **Check the Robot** / 檢查機器人 | AI answers confidently — catch its mistakes |
| 💬 | **Clear Instructions** / 清楚的指令 | Pick the clearest prompt so the robot does the right thing |

Scores, stage records, chosen language, and sound on/off are saved in the browser
(`localStorage`) — and synced to your profile when signed in.

## Profiles & the server

- **Sign up / sign in** with a name + short PIN (top-right 👤 button — it only
  appears when a server is running; the `file://` version hides it).
- Progress merges across devices: the further stage and higher best score win.
- `server.js` is ~150 lines of Node **stdlib only**: `node:http`, `node:sqlite`,
  `node:crypto` (scrypt-hashed PINs, HMAC-signed cookies, login throttling).
- Check it works: `node --test server.test.js`.

## Sound & input

- **Sound effects** — synthesized live with the Web Audio API (tap, wrong-buzz, stage chime, win fanfare). No audio files.
- **Dubbing (en-us + zh-tw)** — tutorial steps are read aloud with the browser's built-in Web Speech voices; tap 🔊 on any step to replay. Narration follows the current language.
- **🔊 / 🔇** in the top bar mutes/unmutes everything.
- **Mouse + touch** — every control is tap/click driven with big targets; grids scale to fit phones. Works on desktop and tablets/phones alike.

(Voices come from the operating system — macOS, Windows, iOS and Android all ship en-US and zh-TW voices.)

## How it's built

Plain HTML + CSS + vanilla JS. No framework, no dependencies, no bundler — so it
runs straight from `file://`. Each topic is one self-registering script in `topics/`;
emoji are used for all graphics (no image assets). To add a topic, copy any file in
`topics/`, call `FunLab.register(...)`, and add one `<script>` tag in `index.html`.
