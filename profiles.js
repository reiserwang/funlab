// Profiles — name + PIN accounts backed by server.js. Purely additive:
// without a server (double-clicked index.html) everything still works from
// localStorage and the profile button simply hides itself.
(function () {
  var FL = window.FunLab;
  var el = null; // FL.el, grabbed lazily (app.js loads first, but be safe)
  FL.user = null;
  var online = false;

  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });
  }

  // --- push local progress to the server, debounced (called by app.js on every save) ---
  var pushTimer = null;
  FL.pushProgress = function () {
    if (!FL.user) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      api("PUT", "/api/progress", { progress: FL.progress.all() }).catch(function () {});
    }, 800);
  };

  function signedIn(data) {
    FL.user = { name: data.name };
    FL.progress.merge(data.progress || {});
    FL.pushProgress(); // server gets the merged view
    closeModal();
    FL.render();
  }

  // --- modal ---
  function closeModal() {
    var m = document.getElementById("profmodal");
    if (m) m.remove();
  }
  function openModal() {
    closeModal();
    el = FL.el;
    var back = el("div", { class: "modal-back", id: "profmodal", onclick: function (e) { if (e.target === back) closeModal(); } });

    if (FL.user) {
      back.appendChild(el("div", { class: "modal" },
        el("div", { style: { fontSize: "3rem" }, text: "🧑‍🔬" }),
        el("h2", { text: FL.s("hello") + " " + FL.user.name + "!" }),
        el("p", { class: "hint", text: FL.s("synced") }),
        el("div", { class: "btnrow" },
          el("button", { class: "btn", text: FL.s("signOut"), onclick: function () {
            api("POST", "/api/logout").catch(function () {});
            FL.user = null; closeModal(); FL.render();
          } }),
          el("button", { class: "btn primary", text: "OK", onclick: closeModal })
        )
      ));
      document.body.appendChild(back);
      return;
    }

    var name = el("input", { placeholder: FL.s("yourName"), maxlength: "20", autocomplete: "username" });
    var pin = el("input", { type: "password", placeholder: FL.s("yourPin"), inputmode: "numeric", maxlength: "8", autocomplete: "current-password" });
    var err = el("div", { class: "err" });

    function submit(url, wrongMsg) {
      err.textContent = "";
      api("POST", url, { name: name.value.trim(), pin: pin.value })
        .then(function (r) {
          if (r.ok) return r.json().then(signedIn);
          err.textContent = FL.s(wrongMsg);
          if (FL.sfx) FL.sfx.bad();
        })
        .catch(function () { err.textContent = "?"; });
    }

    back.appendChild(el("div", { class: "modal" },
      el("div", { style: { fontSize: "3rem" }, text: "🧑‍🔬" }),
      el("h2", { text: FL.s("profile") }),
      name, pin, err,
      el("div", { class: "btnrow" },
        el("button", { class: "btn primary", text: FL.s("signIn"), onclick: function () { submit("/api/login", "loginBad"); } }),
        el("button", { class: "btn", text: FL.s("signUp"), onclick: function () { submit("/api/register", "nameTaken"); } })
      ),
      el("div", { class: "btnrow" },
        el("button", { class: "btn", text: FL.s("cancel"), onclick: closeModal }))
    ));
    document.body.appendChild(back);
    name.focus();
  }

  // --- topbar button, shown only when a server answers ---
  function updateBtn() {
    var b = document.getElementById("profilebtn");
    if (!b) return;
    b.style.display = online ? "" : "none";
    b.textContent = FL.user ? "🧑‍🔬 " + FL.user.name : "👤 " + FL.s("signIn");
  }
  var origRender = FL.render;
  FL.render = function () { origRender(); updateBtn(); };

  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("profilebtn");
    if (b) b.addEventListener("click", openModal);
  });

  if (location.protocol !== "file:") {
    fetch("/api/me").then(function (r) {
      online = true; // a server is there (401 just means not signed in)
      if (r.ok) return r.json().then(function (d) {
        FL.user = { name: d.name };
        FL.progress.merge(d.progress || {});
        FL.pushProgress();
      });
    }).catch(function () { online = false; })
      .then(function () { updateBtn(); if (FL.user) FL.render(); });
  }
})();
