// Run: node --test server.test.js   (uses a throwaway data dir + random port)
"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

process.env.FUNLAB_DATA = fs.mkdtempSync(path.join(os.tmpdir(), "funlab-test-"));
const server = require("./server.js");

let base, cookie = "";
const call = async (method, url, body, useCookie = true) => {
  const res = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", ...(useCookie && cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const setC = res.headers.get("set-cookie");
  if (setC) cookie = setC.split(";")[0];
  return res;
};

before(() => new Promise((ok) => server.listen(0, () => { base = "http://localhost:" + server.address().port; ok(); })));
after(() => { server.close(); fs.rmSync(process.env.FUNLAB_DATA, { recursive: true, force: true }); });

test("register → me → progress roundtrip", async () => {
  let r = await call("POST", "/api/register", { name: "Mei", pin: "1234" });
  assert.equal(r.status, 200);

  r = await call("GET", "/api/me");
  assert.equal((await r.json()).name, "Mei");

  r = await call("PUT", "/api/progress", { progress: { sorting: { done: true, best: 280 } } });
  assert.equal(r.status, 200);

  r = await call("GET", "/api/me");
  assert.equal((await r.json()).progress.sorting.best, 280);
});

test("login: wrong pin rejected, right pin returns saved progress", async () => {
  cookie = "";
  let r = await call("POST", "/api/login", { name: "Mei", pin: "9999" });
  assert.equal(r.status, 401);
  r = await call("POST", "/api/login", { name: "Mei", pin: "1234" });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).progress.sorting.best, 280);
});

test("duplicate name (case-insensitive) rejected; bad input rejected", async () => {
  cookie = "";
  let r = await call("POST", "/api/register", { name: "mei", pin: "5678" });
  assert.equal(r.status, 409);
  r = await call("POST", "/api/register", { name: "x", pin: "12" });
  assert.equal(r.status, 400);
});

test("no cookie → 401; forged cookie → 401", async () => {
  cookie = "";
  let r = await call("GET", "/api/me");
  assert.equal(r.status, 401);
  cookie = "sid=1.9999999999999.deadbeef";
  r = await call("GET", "/api/me");
  assert.equal(r.status, 401);
});

test("static: serves index.html, blocks traversal", async () => {
  let r = await fetch(base + "/");
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Fun Lab/);
  r = await fetch(base + "/../../etc/passwd");
  assert.notEqual(r.status, 200);
});
