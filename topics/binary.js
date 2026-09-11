// BINARY — flip light switches worth 8·4·2·1 to build a target number, then
// learn to read a bit pattern back as a number. Base-2 place value.
(function () {
  var FL = window.FunLab;

  FL.register("binary", {
    icon: "💡", color: "#4c6ef5",
    title: { en: "Binary Lights", zh: "二進位燈泡" },
    blurb: { en: "Count like a computer: with on/off.", zh: "像電腦一樣數數：開和關。" },

    tutorial: function (root, ctx) {
      FL.stepper(root, ctx, [
        { emoji: "💡", title: { en: "Computers only know ON and OFF", zh: "電腦只認識「開」和「關」" },
          body: { en: "Deep inside, a computer stores everything with tiny switches: <b>ON = 1, OFF = 0</b>. That's <b>binary</b>!", zh: "電腦的心臟裡全是小開關：<b>開 = 1，關 = 0</b>。這就是<b>二進位</b>！" } },
        { emoji: "🔢", title: { en: "Each light has a value", zh: "每顆燈泡都有自己的數值" },
          body: { en: "From the right: <b>1, 2, 4, 8, 16</b> — each light is worth <b>double</b> the one before. Turn lights on and <b>add up</b> their values.", zh: "從右邊數來是 <b>1、2、4、8、16</b> —— 每顆燈的數值都是前一顆的<b>兩倍</b>。把亮著的燈<b>加起來</b>就是答案。" } },
        { emoji: "🧮", title: { en: "Example: 5", zh: "例子：5" },
          body: { en: "5 = 4 + 1, so switch on the <b>4</b> light and the <b>1</b> light: <b>101</b>. Every number has exactly one recipe!", zh: "5 = 4 + 1，所以打開 <b>4</b> 和 <b>1</b> 這兩顆燈：<b>101</b>。每個數字都只有一種開法！" } }
      ]);
    },

    lab: function (root, ctx) {
      FL.stages(root, ctx, [
        function (r, done) { makeStage(r, ctx, 3, done); },
        function (r, done) { makeStage(r, ctx, 4, done); },
        function (r, done) { makeStage(r, ctx, 5, done); },
        function (r, done) { readStage(r, ctx, 4, done); }
      ]);
    }
  });

  // build the target number by switching lights on
  function makeStage(root, ctx, bits, done) {
    var target = 1 + ((Math.random() * (Math.pow(2, bits) - 1)) | 0);
    var on = []; for (var k = 0; k < bits; k++) on.push(false);
    var card = ctx.el("div", { class: "card center" });
    var row = ctx.el("div", { class: "bits" });
    var total = ctx.el("div", { class: "scorebig" });

    function sum() { var s = 0; for (var i = 0; i < bits; i++) if (on[i]) s += Math.pow(2, bits - 1 - i); return s; }
    function draw() {
      row.innerHTML = "";
      for (var i = 0; i < bits; i++) (function (i) {
        row.appendChild(ctx.el("button", { class: "bit" + (on[i] ? " on" : ""), onclick: function () { flip(i); } },
          ctx.el("span", { class: "bulb", text: on[i] ? "💡" : "⚫" }),
          ctx.el("span", { class: "bitval", text: Math.pow(2, bits - 1 - i) })
        ));
      })(i);
      total.textContent = "= " + sum();
    }
    function flip(i) {
      on[i] = !on[i];
      if (FL.sfx) FL.sfx.note(on[i] ? 660 : 330, 0.15);
      draw();
      // binary representations are unique, so total===target means the bits are right
      if (sum() === target) { ctx.good(); setTimeout(done, 500); }
    }

    draw();
    card.appendChild(ctx.el("div", { class: "bubble", html: ctx.pick({ en: "Light up the number <b>" + target + "</b>!", zh: "把燈泡開成數字 <b>" + target + "</b>！" }) }));
    card.appendChild(row);
    card.appendChild(total);
    card.appendChild(ctx.el("p", { class: "hint", text: ctx.pick({ en: "Tap a bulb to switch it on or off.", zh: "點燈泡來開燈或關燈。" }) }));
    root.appendChild(card);
  }

  // reverse: read a lit pattern as a number (multiple choice)
  function readStage(root, ctx, bits, done) {
    var value = 1 + ((Math.random() * (Math.pow(2, bits) - 1)) | 0);
    var card = ctx.el("div", { class: "card center" });
    var row = ctx.el("div", { class: "bits" });
    for (var i = 0; i < bits; i++) {
      var lit = !!(value & Math.pow(2, bits - 1 - i));
      row.appendChild(ctx.el("span", { class: "bit" + (lit ? " on" : "") },
        ctx.el("span", { class: "bulb", text: lit ? "💡" : "⚫" }),
        ctx.el("span", { class: "bitval", text: Math.pow(2, bits - 1 - i) })
      ));
    }
    // 4 choices: the value + 3 distinct neighbours
    var opts = [value];
    while (opts.length < 4) {
      var v = value + (((Math.random() * 7) | 0) - 3);
      if (v >= 0 && v < 16 && opts.indexOf(v) < 0) opts.push(v);
    }
    opts.sort(function (a, b) { return a - b; });

    card.appendChild(ctx.el("div", { class: "bubble", html: ctx.pick({ en: "What number is this?", zh: "這是哪個數字？" }) }));
    card.appendChild(row);
    card.appendChild(ctx.el("div", { class: "choices" },
      opts.map(function (v) {
        return ctx.el("button", { class: "choice", text: v, onclick: function () {
          if (v === value) { ctx.good(); setTimeout(done, 400); }
          else { ctx.bad(); FL.pulse(this, "anim-pop"); }
        } });
      })
    ));
    card.appendChild(ctx.el("p", { class: "hint", text: ctx.pick({ en: "Add up the values of the lit bulbs.", zh: "把亮著的燈泡數值加起來。" }) }));
    root.appendChild(card);
  }
})();
