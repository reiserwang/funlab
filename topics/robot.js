// ROBOT — build a whole program of arrow blocks, then press RUN and watch
// the robot execute it. Teaches sequencing + planning ahead (and on the last
// stage, doing it within a block budget).
(function () {
  var FL = window.FunLab;
  // S=start G=goal #=wall .=open ; max = block budget (0 = unlimited)
  var LEVELS = [
    { rows: ["S..", "...", "..G"], max: 0 },
    { rows: ["S.#.", "..#.", "....", "#..G"], max: 0 },
    { rows: ["S..#.", ".#...", ".#.#.", ".#.#.", "...#G"], max: 0 },
    { rows: ["S....", ".###.", ".#G#.", ".#.#.", "....."], max: 8 }
  ];
  var DIRS = { "⬆️": [-1, 0], "⬇️": [1, 0], "⬅️": [0, -1], "➡️": [0, 1] };

  function find(rows, ch) {
    for (var r = 0; r < rows.length; r++) { var c = rows[r].indexOf(ch); if (c >= 0) return { r: r, c: c }; }
  }

  FL.register("robot", {
    icon: "🤖", color: "#20c997",
    title: { en: "Robot Programmer", zh: "機器人程式" },
    blurb: { en: "Write a whole program, then run it!", zh: "先寫好整個程式，再按執行！" },

    tutorial: function (root, ctx) {
      FL.stepper(root, ctx, [
        { emoji: "🤖", title: { en: "Robots follow programs", zh: "機器人聽程式的話" },
          body: { en: "A <b>program</b> is a list of commands. The robot does them <b>in order</b>, one by one — exactly what you wrote, nothing else.", zh: "<b>程式</b>就是一串指令。機器人會<b>照順序</b>一個一個做 —— 你寫什麼它就做什麼。" } },
        { emoji: "🧠", title: { en: "Plan first!", zh: "先想好！" },
          body: { en: "Unlike walking yourself, you must plan the <b>whole path in your head</b> before pressing RUN. That's how programmers think!", zh: "跟自己走路不一樣，你要在按「執行」前，<b>先在腦中想好整條路</b>。這就是程式設計師的思考方式！" } },
        { emoji: "▶️", title: { en: "Build, run, fix", zh: "寫程式、執行、修正" },
          body: { en: "Tap arrows to add commands, tap a command to delete it, then press <b>RUN</b>. If the robot crashes, fix your program and try again — that's called <b>debugging</b>!", zh: "點箭頭加入指令，點指令可以刪掉它，然後按<b>執行</b>。如果機器人撞牆了，就修改程式再試 —— 這叫做<b>除錯</b>！" } }
      ]);
    },

    lab: function (root, ctx) {
      FL.stages(root, ctx, LEVELS.map(function (lv) {
        return function (r, done) { stage(r, ctx, lv, done); };
      }));
    }
  });

  function stage(root, ctx, lv, done) {
    var rows = lv.rows, R = rows.length, C = rows[0].length;
    var start = find(rows, "S"), goal = find(rows, "G");
    var prog = [], bot = { r: start.r, c: start.c }, running = false;

    var card = ctx.el("div", { class: "card center" });
    var grid = ctx.el("div", { class: "maze", style: { gridTemplateColumns: "repeat(" + C + ", minmax(0,1fr))" } });
    var strip = ctx.el("div", { class: "prog" });
    var msg = ctx.el("div", { class: "scoreline" });

    function drawGrid() {
      grid.innerHTML = "";
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var wall = rows[r].charAt(c) === "#";
        var face = (r === bot.r && c === bot.c) ? "🤖" : (r === goal.r && c === goal.c ? "⭐" : (wall ? "🧱" : ""));
        grid.appendChild(ctx.el("div", { class: "cell" + (wall ? " wall" : "") + (r === bot.r && c === bot.c ? " cur" : ""), text: face }));
      }
    }
    function drawStrip(runIdx) {
      strip.innerHTML = "";
      if (!prog.length) strip.appendChild(ctx.el("span", { class: "hint", text: ctx.pick({ en: "(program is empty)", zh: "（程式是空的）" }) }));
      prog.forEach(function (cmd, i) {
        strip.appendChild(ctx.el("button", {
          class: "progblock" + (i === runIdx ? " running" : ""), text: cmd,
          onclick: function () { if (!running) { prog.splice(i, 1); drawStrip(); updateMsg(); } }
        }));
      });
    }
    function updateMsg() {
      msg.textContent = lv.max
        ? ctx.pick({ en: "Blocks: ", zh: "指令數：" }) + prog.length + " / " + lv.max
        : ctx.pick({ en: "Blocks: ", zh: "指令數：" }) + prog.length;
    }

    function fail(why) {
      ctx.bad();
      msg.textContent = why;
      FL.pulse(grid, "anim-pop");
      bot = { r: start.r, c: start.c };
      running = false;
      drawGrid(); drawStrip();
    }

    function run() {
      if (running || !prog.length) return;
      running = true;
      bot = { r: start.r, c: start.c };
      drawGrid();
      var i = 0;
      var tick = setInterval(function () {
        if (!grid.isConnected) { clearInterval(tick); return; } // view left mid-run
        if (i >= prog.length) {
          clearInterval(tick);
          if (bot.r === goal.r && bot.c === goal.c) { ctx.good(); running = false; setTimeout(done, 400); }
          else fail(ctx.pick({ en: "It stopped before the star — add more steps!", zh: "機器人在星星前就停了 —— 再加幾步！" }));
          return;
        }
        var d = DIRS[prog[i]];
        var nr = bot.r + d[0], nc = bot.c + d[1];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C || rows[nr].charAt(nc) === "#") {
          clearInterval(tick);
          fail(ctx.pick({ en: "CRASH! 💥 Fix the program and run again.", zh: "撞到了！💥 修改程式再執行一次。" }));
          return;
        }
        bot = { r: nr, c: nc };
        if (FL.sfx) FL.sfx.hop();
        drawGrid(); drawStrip(i);
        i++;
      }, 340);
    }

    var pad = ctx.el("div", { class: "btnrow" },
      Object.keys(DIRS).map(function (cmd) {
        return ctx.el("button", { class: "btn", text: cmd, onclick: function () {
          if (running) return;
          if (lv.max && prog.length >= lv.max) { ctx.bad(); msg.textContent = ctx.pick({ en: "No blocks left — make the path shorter!", zh: "指令用完了 —— 想一條更短的路！" }); return; }
          prog.push(cmd); drawStrip(); updateMsg();
        } });
      }),
      ctx.el("button", { class: "btn primary", text: "▶ RUN", onclick: run })
    );

    drawGrid(); drawStrip(); updateMsg();
    card.appendChild(ctx.el("div", { class: "bubble", html: "🤖 ➜ ⭐" }));
    card.appendChild(grid);
    card.appendChild(strip);
    card.appendChild(pad);
    card.appendChild(msg);
    card.appendChild(ctx.el("p", { class: "hint", text: ctx.pick(
      lv.max ? { en: "Careful — only " + lv.max + " blocks allowed this time!", zh: "小心 —— 這次最多只能用 " + lv.max + " 個指令！" }
             : { en: "Add arrow blocks, then press RUN.", zh: "加入箭頭指令，然後按執行。" }) }));
    root.appendChild(card);
  }
})();
