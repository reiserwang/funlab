// CLEAR INSTRUCTIONS — prompting: the goal is a SCENE, not a sentence. Pick an
// instruction, the robot obeys it LITERALLY, and you see what it actually did.
// Vague instructions produce funny-wrong results — that's the lesson.
(function () {
  var FL = window.FunLab;

  var STAGES = [
    [ // fetching things
      { scene: { en: "On the shelf:  🔴 🔵 🟢", zh: "架子上有：🔴 🔵 🟢" },
        goal:  { en: "You want the robot holding 🔴", zh: "你要機器人拿到 🔴" },
        opt: [
          { t: { en: "Get a ball", zh: "拿一顆球" },
            out: { en: "🤖 grabbed 🟢 — the nearest one!", zh: "🤖 拿了 🟢 —— 離它最近的那顆！" }, ok: 0 },
          { t: { en: "Get the red ball", zh: "拿紅色的球" },
            out: { en: "🤖 got 🔴", zh: "🤖 拿到了 🔴" }, ok: 1 },
          { t: { en: "Get something", zh: "拿個東西" },
            out: { en: "🤖 grabbed the broom 🧹", zh: "🤖 拿了掃把 🧹" }, ok: 0 }
        ] },
      { scene: { en: "The jar is full of cookies 🍪", zh: "罐子裡裝滿餅乾 🍪" },
        goal:  { en: "You want exactly  🍪🍪", zh: "你要剛好 🍪🍪 兩塊" },
        opt: [
          { t: { en: "Give me cookies", zh: "給我餅乾" },
            out: { en: "🤖 handed over just one 🍪", zh: "🤖 只給了一塊 🍪" }, ok: 0 },
          { t: { en: "Give me exactly 2 cookies", zh: "給我剛好 2 塊餅乾" },
            out: { en: "🤖 gave 🍪🍪", zh: "🤖 給了 🍪🍪" }, ok: 1 },
          { t: { en: "Give me lots of cookies", zh: "給我很多餅乾" },
            out: { en: "🤖 dumped out 🍪×9 — cookies everywhere!", zh: "🤖 倒出 🍪×9 —— 撒滿地！" }, ok: 0 }
        ] }
    ],
    [ // painting circles
      { scene: { en: "Three circles:  ⚪ ⚪ ⚪", zh: "三個圓圈：⚪ ⚪ ⚪" },
        goal:  { en: "You want:  🔵 ⚪ ⚪", zh: "你要變成：🔵 ⚪ ⚪" },
        opt: [
          { t: { en: "Paint blue", zh: "塗藍色" },
            out: { en: "🤖 painted ⚪ ⚪ 🔵 — it guessed WHICH one!", zh: "🤖 塗成 ⚪ ⚪ 🔵 —— 塗哪個？它用猜的！" }, ok: 0 },
          { t: { en: "Paint the first circle blue", zh: "把第一個圓圈塗藍色" },
            out: { en: "🤖 painted 🔵 ⚪ ⚪", zh: "🤖 塗成 🔵 ⚪ ⚪" }, ok: 1 },
          { t: { en: "Paint them all blue", zh: "把全部塗藍色" },
            out: { en: "🤖 painted 🔵 🔵 🔵", zh: "🤖 塗成 🔵 🔵 🔵" }, ok: 0 }
        ] },
      { scene: { en: "Three circles:  ⚪ ⚪ ⚪", zh: "三個圓圈：⚪ ⚪ ⚪" },
        goal:  { en: "You want:  🔵 🔵 🔵", zh: "你要變成：🔵 🔵 🔵" },
        opt: [
          { t: { en: "Paint the circle blue", zh: "把圓圈塗藍色" },
            out: { en: "🤖 painted one and stopped:  🔵 ⚪ ⚪", zh: "🤖 塗了一個就停：🔵 ⚪ ⚪" }, ok: 0 },
          { t: { en: "Paint EVERY circle blue", zh: "把每一個圓圈都塗藍色" },
            out: { en: "🤖 painted 🔵 🔵 🔵", zh: "🤖 塗成 🔵 🔵 🔵" }, ok: 1 },
          { t: { en: "Make them nicer", zh: "把它們弄漂亮一點" },
            out: { en: "🤖 drew mustaches on them 🥸", zh: "🤖 幫它們畫上鬍子 🥸" }, ok: 0 }
        ] }
    ],
    [ // moving + two attributes
      { scene: { en: "The track:  🤖 · · ⭐ ·", zh: "跑道：🤖 · · ⭐ ·" },
        goal:  { en: "You want 🤖 standing ON the ⭐", zh: "你要 🤖 剛好停在 ⭐ 上" },
        opt: [
          { t: { en: "Walk right", zh: "往右走" },
            out: { en: "🤖 took ONE step:  · 🤖 · ⭐ ·", zh: "🤖 走一步就停：· 🤖 · ⭐ ·" }, ok: 0 },
          { t: { en: "Walk right 3 steps", zh: "往右走 3 步" },
            out: { en: "🤖 stopped right on ⭐", zh: "🤖 剛好停在 ⭐ 上" }, ok: 1 },
          { t: { en: "Keep walking right", zh: "一直往右走" },
            out: { en: "🤖 walked past ⭐ into the wall 💥", zh: "🤖 經過 ⭐ 一路撞牆 💥" }, ok: 0 }
        ] },
      { scene: { en: "On the shelf:  🔴 huge · 🔵 big · 🔵 small", zh: "架子上有：超大的 🔴、大的 🔵、小的 🔵" },
        goal:  { en: "You want the BIG blue ball", zh: "你要機器人拿「大的藍色球」" },
        opt: [
          { t: { en: "Get the blue ball", zh: "拿藍色的球" },
            out: { en: "There are TWO blue balls — 🤖 guessed the small one!", zh: "藍色的有兩顆 —— 🤖 猜了小的那顆！" }, ok: 0 },
          { t: { en: "Get the biggest ball", zh: "拿最大的球" },
            out: { en: "🤖 grabbed the huge 🔴", zh: "🤖 抱走了超大的 🔴" }, ok: 0 },
          { t: { en: "Get the big BLUE ball", zh: "拿大的「藍色」球" },
            out: { en: "🤖 got the big 🔵", zh: "🤖 拿到大的 🔵" }, ok: 1 }
        ] }
    ]
  ];

  FL.register("prompt", {
    icon: "💬", color: "#ae3ec9",
    title: { en: "Clear Instructions", zh: "清楚的指令" },
    blurb: { en: "Tell AI exactly what you mean.", zh: "把意思講清楚給 AI。" },

    tutorial: function (root, ctx) {
      FL.stepper(root, ctx, [
        { emoji: "💬", title: { en: "Say what you mean", zh: "把意思說清楚" },
          body: { en: "Computers and AI do <b>exactly</b> what you say — not what you're <b>thinking</b>. So your words have to be clear.", zh: "電腦和 AI 做的是你<b>說</b>的，不是你<b>想</b>的。所以你的話要很清楚。" } },
        { emoji: "🤖", title: { en: "The robot obeys LITERALLY", zh: "機器人完全照字面做" },
          body: { en: "Say \"get a ball\" and it may grab <b>any</b> ball. Say \"paint blue\" and it may paint the <b>wrong</b> circle. It's not naughty — your words allowed it!", zh: "說「拿一顆球」，它可能拿<b>任何一顆</b>。說「塗藍色」，它可能塗<b>錯的</b>圓圈。它不是調皮 —— 是你的話允許它這樣做！" } },
        { emoji: "🎯", title: { en: "Predict, then pick", zh: "先預測，再選擇" },
          body: { en: "You'll see what you <b>want</b>. Think about what each instruction would <b>really</b> make the robot do, and pick the one that gets <b>exactly</b> that. Giving AI clear instructions is called <b>prompting</b>!", zh: "你會看到你<b>想要的結果</b>。想想每個指令會讓機器人<b>真正</b>做出什麼，選出剛好達成目標的那個。給 AI 清楚的指令就叫 <b>prompting（下提示）</b>！" } }
      ]);
    },

    lab: function (root, ctx) {
      FL.stages(root, ctx, STAGES.map(function (rounds) {
        return function (r, done) { stage(r, ctx, rounds, done); };
      }));
    }
  });

  function stage(root, ctx, rounds, done) {
    var i = 0;
    var card = ctx.el("div", { class: "card center" });
    root.appendChild(card);

    function draw() {
      card.innerHTML = "";
      var rd = rounds[i];
      card.appendChild(ctx.el("div", { class: "bubble", style: { fontSize: "1.15rem" }, text: ctx.pick(rd.scene) }));
      card.appendChild(ctx.el("div", { class: "bubble", style: { fontSize: "1.25rem", marginTop: ".4rem" } },
        "🎯 ", ctx.el("b", { text: ctx.pick(rd.goal) })));
      card.appendChild(ctx.el("p", { class: "hint", text: ctx.pick({ en: "Which instruction gets EXACTLY that? (The robot obeys literally!)", zh: "哪個指令會剛好做到？（機器人完全照字面做喔！）" }) }));
      var box = ctx.el("div", { class: "choices", style: { flexDirection: "column", alignItems: "stretch" } });
      rd.opt.forEach(function (o) {
        var b = ctx.el("button", { class: "choice", style: { fontSize: "1.1rem" }, text: "“" + ctx.pick(o.t) + "”" });
        b.addEventListener("click", function () { pick(o, b); });
        box.appendChild(b);
      });
      card.appendChild(box);
      card.appendChild(ctx.el("p", { class: "hint", id: "fb", style: { fontSize: "1.05rem", minHeight: "1.5em" }, text: "" }));
      card.appendChild(ctx.el("div", { class: "scoreline", text: (i + 1) + " / " + rounds.length }));
    }

    // always show what the robot literally did — right or wrong
    function pick(o, b) {
      var fb = card.querySelector("#fb");
      if (!o.ok) {
        ctx.bad(); FL.pulse(b, "anim-shake");
        fb.textContent = ctx.pick(o.out) + "  " + ctx.pick({ en: "Not what you wanted!", zh: "跟你要的不一樣！" });
        return;
      }
      FL.sfx && FL.sfx.good(); FL.pulse(b, "anim-pop");
      fb.textContent = ctx.pick(o.out) + " ✓";
      i++;
      if (i >= rounds.length) { setTimeout(done, 700); return; }
      setTimeout(draw, 700);
    }
    draw();
  }
})();
