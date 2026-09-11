// SCALE — one coin is heavier than the rest. Use the balance scale a limited
// number of times, reason it out, then accuse the fake. Divide & conquer!
(function () {
  var FL = window.FunLab;
  // n coins, w weighings allowed (3 coins/1w, 6/2w, 9/2w — perfect ternary split)
  var LEVELS = [{ n: 3, w: 1 }, { n: 6, w: 2 }, { n: 9, w: 2 }];

  FL.register("scale", {
    icon: "⚖️", color: "#e64980",
    title: { en: "Balance Detective", zh: "天平偵探" },
    blurb: { en: "Find the heavy coin in few weighings.", zh: "用最少次數找出比較重的金幣。" },

    tutorial: function (root, ctx) {
      FL.stepper(root, ctx, [
        { emoji: "🪙", title: { en: "One coin is fake", zh: "有一枚是假的" },
          body: { en: "All coins look the same, but <b>one is heavier</b>. A balance scale ⚖️ tells you which side is heavier — that's all.", zh: "每枚金幣看起來都一樣，但<b>有一枚比較重</b>。天平 ⚖️ 只會告訴你哪一邊重。" } },
        { emoji: "✂️", title: { en: "Split into groups", zh: "分成幾堆" },
          body: { en: "Put the <b>same number</b> of coins on each side. If one side sinks, the fake is there. If it balances… the fake is in the coins you <b>left off</b>!", zh: "兩邊要放<b>一樣多</b>的金幣。哪邊下沉，假幣就在那邊。如果平衡……假幣就在<b>沒放上去</b>的那堆！" } },
        { emoji: "🧠", title: { en: "Think in thirds", zh: "用三分法思考" },
          body: { en: "One weighing splits the coins into <b>three</b> groups: left, right, off. With 9 coins and 2 weighings you can always find the fake — if you split 3·3·3!", zh: "一次秤重把金幣分成<b>三</b>組：左邊、右邊、沒放的。9 枚金幣只要秤 2 次就一定找得到 —— 秘訣是分成 3·3·3！" } }
      ]);
    },

    lab: function (root, ctx) {
      FL.stages(root, ctx, LEVELS.map(function (lv) {
        return function (r, done) { stage(r, ctx, lv, done); };
      }));
    }
  });

  function stage(root, ctx, lv, done) {
    var fake = (Math.random() * lv.n) | 0;
    var place = []; for (var k = 0; k < lv.n; k++) place.push(0); // 0=off 1=left 2=right
    var left = lv.w, guessing = false;

    var card = ctx.el("div", { class: "card center" });
    var msg = ctx.el("div", { class: "scoreline", text: ctx.pick({ en: "Tap coins to place them on the scale.", zh: "點金幣把它們放上天平。" }) });
    var box = ctx.el("div", {});

    function coin(i) {
      return ctx.el("button", { class: "coin", text: "🪙", dataset: { n: i + 1 }, onclick: function () { tap(i); } });
    }
    function draw() {
      box.innerHTML = "";
      var off = ctx.el("div", { class: "coinrow" }), L = ctx.el("div", { class: "pan" }), R2 = ctx.el("div", { class: "pan" });
      for (var i = 0; i < lv.n; i++) (place[i] === 0 ? off : place[i] === 1 ? L : R2).appendChild(coin(i));
      box.appendChild(off);
      box.appendChild(ctx.el("div", { class: "pans" },
        L, ctx.el("div", { class: "pivot", text: "⚖️" }), R2));
      box.appendChild(ctx.el("div", { class: "btnrow" },
        ctx.el("button", { class: "btn primary", text: ctx.pick({ en: "Weigh ⚖️ (" + left + " left)", zh: "秤重 ⚖️（剩 " + left + " 次）" }), disabled: left ? null : "disabled", onclick: weigh }),
        ctx.el("button", { class: "btn", text: ctx.pick({ en: "I know which! 💡", zh: "我知道是哪枚了！💡" }), onclick: startGuess })
      ));
    }

    function tap(i) {
      if (guessing) { accuse(i); return; }
      place[i] = (place[i] + 1) % 3;
      draw();
    }

    function weigh() {
      if (!left) return;
      var nL = 0, nR = 0, wL = 0, wR = 0;
      for (var i = 0; i < lv.n; i++) {
        var w = i === fake ? 2 : 1;
        if (place[i] === 1) { nL++; wL += w; }
        if (place[i] === 2) { nR++; wR += w; }
      }
      if (!nL || !nR || nL !== nR) { // meaningless weighing — coach, don't charge
        msg.textContent = ctx.pick({ en: "Put the SAME number of coins on each side!", zh: "兩邊要放一樣多的金幣！" });
        FL.pulse(msg, "anim-pop");
        return;
      }
      left--;
      msg.textContent = wL > wR ? ctx.pick({ en: "⬇️ LEFT side is heavier!", zh: "⬇️ 左邊比較重！" })
                      : wR > wL ? ctx.pick({ en: "RIGHT side is heavier! ⬇️", zh: "右邊比較重！⬇️" })
                                : ctx.pick({ en: "Perfectly balanced — the fake is NOT on the scale!", zh: "完全平衡 —— 假幣不在天平上！" });
      if (FL.sfx) FL.sfx.good();
      draw();
    }

    function startGuess() {
      guessing = true;
      for (var i = 0; i < lv.n; i++) place[i] = 0;
      msg.textContent = ctx.pick({ en: "Tap the heavy coin!", zh: "點出那枚比較重的金幣！" });
      draw();
    }
    function accuse(i) {
      if (i === fake) { ctx.good(); msg.textContent = "🎉"; setTimeout(done, 400); }
      else {
        ctx.bad(); guessing = false;
        msg.textContent = ctx.pick({ en: "Not that one! Back to the scale — reason it out.", zh: "不是這枚！回到天平，再推理一次。" });
        draw();
      }
    }

    draw();
    card.appendChild(ctx.el("div", { class: "bubble", html: ctx.pick({ en: lv.n + " coins · " + lv.w + " weighing" + (lv.w > 1 ? "s" : ""), zh: lv.n + " 枚金幣 · 可以秤 " + lv.w + " 次" }) }));
    card.appendChild(box);
    card.appendChild(msg);
    card.appendChild(ctx.el("p", { class: "hint", text: ctx.pick({ en: "Tap a coin: table → left pan → right pan.", zh: "點金幣：桌上 → 左盤 → 右盤。" }) }));
    root.appendChild(card);
  }
})();
