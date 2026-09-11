// Fun Lab server — accounts + progress sync + static hosting.
// Zero npm dependencies: node:http, node:sqlite (Node 22.13+/24), node:crypto.
//   node server.js            → http://localhost:8000, data in ./data/
//   FUNLAB_DATA=/data PORT=80 → for the Docker image
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT || 8000);
const DATA = process.env.FUNLAB_DATA || path.join(__dirname, "data");
fs.mkdirSync(DATA, { recursive: true });

// --- secret for cookie signing: generated once, kept next to the db ---
const secretFile = path.join(DATA, "secret");
if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });
const SECRET = fs.readFileSync(secretFile, "utf8").trim();

// --- db ---
const db = new DatabaseSync(path.join(DATA, "funlab.db"));
db.exec(`CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY,
  name TEXT UNIQUE COLLATE NOCASE NOT NULL,
  salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  progress TEXT NOT NULL DEFAULT '{}',
  created TEXT NOT NULL DEFAULT (datetime('now'))
)`);

// --- auth helpers ---
const hashPin = (pin, salt) => crypto.scryptSync(pin, salt, 32).toString("hex");
const sign = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("hex");

function setSession(res, userId) {
  const exp = Date.now() + 180 * 24 * 3600 * 1000;
  const payload = userId + "." + exp;
  res.setHeader("Set-Cookie",
    `sid=${payload}.${sign(payload)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${180 * 24 * 3600}`);
}
function clearSession(res) {
  res.setHeader("Set-Cookie", "sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
}
function sessionUser(req) {
  const m = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || "");
  if (!m) return null;
  const [id, exp, sig] = m[1].split(".");
  if (!id || !exp || !sig || sign(id + "." + exp) !== sig || Number(exp) < Date.now()) return null;
  return db.prepare("SELECT id, name, progress FROM users WHERE id = ?").get(Number(id)) || null;
}

// --- tiny per-name login throttle (PINs are short — make guessing slow) ---
const fails = new Map(); // name -> {n, until}
function throttled(name) {
  const f = fails.get(name);
  return f && f.n >= 8 && Date.now() < f.until;
}
function recordFail(name) {
  const f = fails.get(name) || { n: 0, until: 0 };
  f.n++; f.until = Date.now() + 15 * 60 * 1000;
  fails.set(name, f);
}

// --- request helpers ---
function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => { size += c.length; if (size > limit) { reject(new Error("too big")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString() || "{}")); } catch (e) { reject(e); } });
    req.on("error", reject);
  });
}
const validName = (n) => typeof n === "string" && /^[\p{L}\p{N} _-]{2,20}$/u.test(n.trim());
const validPin = (p) => typeof p === "string" && /^\d{4,8}$/.test(p);

// --- api ---
async function api(req, res, route) {
  if (route === "POST /api/register") {
    const b = await readBody(req, 4096);
    if (!validName(b.name) || !validPin(b.pin)) return json(res, 400, { error: "bad input" });
    const name = b.name.trim();
    if (db.prepare("SELECT id FROM users WHERE name = ?").get(name)) return json(res, 409, { error: "name taken" });
    const salt = crypto.randomBytes(16).toString("hex");
    const r = db.prepare("INSERT INTO users(name, salt, pin_hash) VALUES(?,?,?)").run(name, salt, hashPin(b.pin, salt));
    setSession(res, r.lastInsertRowid);
    return json(res, 200, { name, progress: {} });
  }
  if (route === "POST /api/login") {
    const b = await readBody(req, 4096);
    if (!validName(b.name) || !validPin(b.pin)) return json(res, 400, { error: "bad input" });
    const name = b.name.trim().toLowerCase();
    if (throttled(name)) return json(res, 429, { error: "too many tries — wait 15 minutes" });
    const u = db.prepare("SELECT * FROM users WHERE name = ?").get(b.name.trim());
    if (!u || !crypto.timingSafeEqual(Buffer.from(u.pin_hash), Buffer.from(hashPin(b.pin, u.salt)))) {
      recordFail(name);
      return json(res, 401, { error: "wrong name or pin" });
    }
    fails.delete(name);
    setSession(res, u.id);
    return json(res, 200, { name: u.name, progress: JSON.parse(u.progress) });
  }
  if (route === "POST /api/logout") { clearSession(res); return json(res, 200, { ok: true }); }

  const user = sessionUser(req);
  if (!user) return json(res, 401, { error: "not signed in" });
  if (route === "GET /api/me") return json(res, 200, { name: user.name, progress: JSON.parse(user.progress) });
  if (route === "PUT /api/progress") {
    const b = await readBody(req, 100 * 1024);
    if (typeof b.progress !== "object" || b.progress === null) return json(res, 400, { error: "bad input" });
    db.prepare("UPDATE users SET progress = ? WHERE id = ?").run(JSON.stringify(b.progress), user.id);
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: "no such route" });
}

// --- static files ---
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".md": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/") p = "/index.html";
  const file = path.normalize(path.join(__dirname, p));
  const ext = path.extname(file);
  if (!file.startsWith(__dirname + path.sep) || !MIME[ext] || !fs.existsSync(file)) {
    res.writeHead(404); return res.end("not found");
  }
  res.writeHead(200, { "Content-Type": MIME[ext], "Cache-Control": "no-cache" });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer((req, res) => {
  const route = req.method + " " + new URL(req.url, "http://x").pathname;
  if (route.includes("/api/")) {
    api(req, res, route).catch(() => json(res, 400, { error: "bad request" }));
  } else if (req.method === "GET") {
    serveStatic(req, res);
  } else { res.writeHead(405); res.end(); }
});

if (require.main === module) {
  server.listen(PORT, () => console.log("Fun Lab on http://localhost:" + PORT + "  (data: " + DATA + ")"));
}
module.exports = server; // for server.test.js
