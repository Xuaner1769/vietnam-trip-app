// Vietnam Trip App — Express + Postgres backend
// 越南旅行 App 后端：用户名 + 密码注册登录（不用 email），注册的人自动成为成员，第一个注册的是管理员
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const seed = require('./seed');

const PORT = process.env.PORT || 3000;
const KINDS = ['itinerary', 'expense', 'place', 'checklist', 'payment'];
const DEV = !process.env.DATABASE_URL; // local testing: in-memory DB + quick login as test members
const DEV_USERS = DEV && !process.env.NO_TEST_USERS; // NO_TEST_USERS=1 → local test of the real sign-up flow (no test members, no auto-login)

// ---------- database ----------
let pool;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
  });
} else {
  // Local dev / tests: in-memory Postgres
  const { newDb } = require('pg-mem');
  const { Pool } = newDb().adapters.createPg();
  pool = new Pool();
  console.log('⚠️  No DATABASE_URL — using in-memory database');
}
const q = (text, params) => pool.query(text, params);

async function initDb() {
  await q(`CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    kind TEXT NOT NULL,
    data JSONB NOT NULL,
    updated_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`);
  await q(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL)`);
  await q(`CREATE TABLE IF NOT EXISTS meta (id INT PRIMARY KEY, rev INT NOT NULL)`);
  await q(`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    pass_hash TEXT NOT NULL,
    admin BOOLEAN NOT NULL DEFAULT FALSE,
    must_change BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`);
  await q(`CREATE TABLE IF NOT EXISTS photos (
    id SERIAL PRIMARY KEY,
    data TEXT NOT NULL,
    created_by INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`);
  await q(`CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`);
  const { rows } = await q('SELECT rev FROM meta WHERE id = 1');
  if (rows.length === 0) {
    await q('INSERT INTO meta (id, rev) VALUES (1, 1)');
    for (const [key, value] of Object.entries(seed.settings)) {
      await q('INSERT INTO settings (key, value) VALUES ($1, $2)', [key, JSON.stringify(value)]);
    }
    for (const item of seed.items) {
      await q('INSERT INTO items (kind, data, updated_by) VALUES ($1, $2, $3)', [item.kind, JSON.stringify(item.data), 'seed']);
    }
    console.log(`🌱 Seeded ${seed.items.length} items`);
    if (DEV_USERS) {
      // 本地测试：预设 5 个测试成员，不用每次注册（正式上线时不会有）
      const names = ['Xuan Er', '朋友A', '朋友B', '朋友C', '朋友D'];
      for (let i = 0; i < names.length; i++) {
        await q('INSERT INTO users (name, username, pass_hash, admin) VALUES ($1, $2, $3, $4)',
          [names[i], `test${i + 1}`, hashPassword('test123'), i === 0]);
      }
      console.log('🧪 Test members: test1..test5 / test123');
      await seedDevBills();
    }
  }
}
// 本地测试：几张带单据照片的测试账单（只在没有 DATABASE_URL 时）
async function seedDevBills() {
  const dir = path.join(__dirname, 'scripts', 'dev-receipts');
  const photo = async (f) => {
    try {
      const b64 = fs.readFileSync(path.join(dir, f)).toString('base64');
      return (await q('INSERT INTO photos (data, created_by) VALUES ($1, 1) RETURNING id', [`data:image/jpeg;base64,${b64}`])).rows[0].id;
    } catch { return null; }
  };
  const all = ['u1', 'u2', 'u3', 'u4', 'u5'];
  const c = (amount, expr) => ({ amount, expr: expr || String(amount) });
  const bills = [
    { kind: 'expense', data: { title: "Pizza 4P's 晚餐", amount: 952560, currency: 'VND', category: 'food', date: '2026-12-17', paidBy: 'u1', createdBy: 'u1',
      splitAmong: all, mode: 'claim', receipt: await photo('pizza.jpg'),
      claims: { u1: c(200000), u2: c(280000), u3: c(350000), u4: c(0) } } },
    { kind: 'expense', data: { title: 'Bánh mì 早餐', amount: 300000, currency: 'VND', category: 'food', date: '2026-12-18', paidBy: 'u1', createdBy: 'u1',
      splitAmong: ['u1', 'u2', 'u3'], mode: 'claim', claims: { u1: c(90000), u2: c(100000), u3: c(100000) } } },
    { kind: 'expense', data: { title: 'Grab 机场 → 酒店', amount: 200000, currency: 'VND', category: 'transport', date: '2026-12-17', paidBy: 'u2', createdBy: 'u2',
      splitAmong: all, mode: 'equal', receipt: await photo('grab.jpg') } },
    { kind: 'expense', data: { title: 'Vi NHA 68 海鲜火锅', amount: 1139400, currency: 'VND', category: 'food', date: '2026-12-19', paidBy: 'u3', createdBy: 'u3',
      splitAmong: all, mode: 'claim', receipt: await photo('hotpot.jpg'),
      claims: { u2: c(220000), u3: c(240000), u4: c(250000), u5: c(200000) } } },
    { kind: 'expense', data: { title: 'Sun World 缆车门票', amount: 3250000, currency: 'VND', category: 'ticket', date: '2026-12-21', paidBy: 'u1', createdBy: 'u1',
      splitAmong: all, mode: 'equal', receipt: await photo('cablecar.jpg') } },
    { kind: 'expense', data: { title: '按摩 Spa', amount: 800000, currency: 'VND', category: 'other', date: '2026-12-20', paidBy: 'u2', createdBy: 'u2',
      splitAmong: ['u2', 'u4'], mode: 'equal' } },
    { kind: 'expense', data: { title: '夜市 T-shirt', amount: 250000, currency: 'VND', category: 'shopping', date: '2026-12-18', paidBy: 'u1',
      splitAmong: ['u1'], mode: 'equal', private: true, owner: 'u1' } },
    { kind: 'payment', data: { from: 'u4', to: 'u1', amount: 192900, currency: 'VND', date: '2026-12-21', status: 'confirmed', createdBy: 'u1' } },
    { kind: 'payment', data: { from: 'u3', to: 'u1', amount: 321500, currency: 'VND', date: '2026-12-21', status: 'pending', createdBy: 'u3' } },
  ];
  for (const b of bills) await q('INSERT INTO items (kind, data, updated_by) VALUES ($1, $2, $3)', [b.kind, JSON.stringify(b.data), 'seed']);
  console.log(`🧾 Test bills: ${bills.length}`);
}
const bump = () => q('UPDATE meta SET rev = rev + 1 WHERE id = 1');
const getRev = async () => (await q('SELECT rev FROM meta WHERE id = 1')).rows[0].rev;
const getSetting = async (key, d) => {
  const r = (await q('SELECT value FROM settings WHERE key = $1', [key])).rows[0];
  return r ? r.value : d;
};

// ---------- passwords & sessions ----------
// scrypt (built into Node) — passwords are never stored in plain text
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function checkPassword(pw, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const real = Buffer.from(hash, 'hex');
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}
async function newSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await q('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [token, userId]);
  return token;
}
const tempPassword = () => `trip-${crypto.randomInt(100000, 999999)}`;
const memberId = (u) => `u${u.id}`;

// simple brute-force guard for login: 8 wrong tries per username → wait 10 minutes
const fails = new Map();
const isLocked = (key) => { const f = fails.get(key); return f && f.count >= 8 && Date.now() < f.until; };
const addFail = (key) => {
  const f = fails.get(key) || { count: 0, until: 0 };
  if (Date.now() > f.until) f.count = 0;
  f.count++; f.until = Date.now() + 10 * 60 * 1000;
  fails.set(key, f);
};

// ---------- app ----------
const app = express();
app.use(express.json({ limit: '3mb' }));

// Health check — Render uses this
app.get('/healthz', (_req, res) => res.send('ok'));

const clean = (s, max = 500) => String(s ?? '').trim().slice(0, max);
// username: 2–20 letters/numbers (中文 OK) or _ . -, case-insensitive (stored lowercase)
const normUser = (u) => clean(u, 40).toLowerCase();
const validUser = (u) => /^[\p{L}\p{N}_.-]{2,20}$/u.test(u);
function validate(kind, data) {
  if (!KINDS.includes(kind)) throw new Error('bad kind');
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('bad data');
  if (JSON.stringify(data).length > 20000) throw new Error('too large');
  return data;
}
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
  console.error(e);
  res.status(400).json({ error: e.message });
});
const fail = (res, status, error) => res.status(status).json({ error });

// 私人开销：只有自己看得到、改得到
const isPrivateOther = (data, me) => data && data.private && data.owner !== memberId(me);
// 核心规则：每个人只看得到跟自己还钱有关的部分
// 账单 + 单据：付钱的人、被 tag 的人、记账的人；还钱记录：还的人和收的人
function canSee(row, me) {
  const d = row.data || {}, mine = memberId(me);
  if (isPrivateOther(d, me)) return false;
  if (row.kind === 'expense' && !d.private) return d.paidBy === mine || d.createdBy === mine || (d.splitAmong || []).includes(mine);
  if (row.kind === 'payment') return d.from === mine || d.to === mine;
  return true;
}
const canEditBill = (d, me) => d.paidBy === memberId(me) || d.createdBy === memberId(me);
// 各自填：别人填了多少只有付钱的人看得到；其他人只知道谁填了
function billView(d, me) {
  if (d.private || d.mode !== 'claim') return d;
  const mine = memberId(me), claims = d.claims || {};
  const split = d.splitAmong || [];
  const filled = split.filter((id) => claims[id]);
  const out = { ...d, filled };
  // 差额「平分给大家」：大家都填好后，每人多付一份
  if (d.leftover === 'split' && filled.length === split.length && split.length) {
    const left = (Number(d.amount) || 0) - split.reduce((a, id) => a + (Number(claims[id].amount) || 0), 0);
    if (left > 0) out.extraEach = left / split.length;
  }
  if (!canEditBill(d, me)) out.claims = claims[mine] ? { [mine]: claims[mine] } : {};
  return out;
}
const visibleItems = (rows, me) => rows.filter((r) => canSee(r, me))
  .map((r) => (r.kind === 'expense' ? { ...r, data: billView(r.data, me) } : r));

// one write at a time for read-modify-write updates (claims / payments)
let lock = Promise.resolve();
const serial = (fn) => { const p = lock.then(fn, fn); lock = p.catch(() => {}); return p; };

// 还钱规则：收钱的人记录 = 直接确认；还钱的人记录 = 等收钱的人确认
function checkPayment(data, me, prev) {
  const mine = memberId(me);
  if (!(Number(data.amount) > 0) || !data.from || !data.to || data.from === data.to) throw new Error('bad payment');
  if (!prev) {
    if (mine !== data.from && mine !== data.to) throw new Error('not_your_payment');
    data.status = mine === data.to ? 'confirmed' : 'pending';
    data.createdBy = mine;
    return data;
  }
  // only the receiver can confirm; nobody can change amount/people after
  if (data.status !== prev.status && !(mine === prev.to && data.status === 'confirmed')) throw new Error('only_receiver_confirms');
  return { ...prev, status: data.status };
}

// ----- auth (no login needed) -----
app.post('/api/auth/register', wrap(async (req, res) => {
  const username = normUser(req.body.username);
  const name = clean(req.body.name, 40) || clean(req.body.username, 40); // display name, changeable in Settings
  const password = String(req.body.password || '');
  if (!validUser(username)) return fail(res, 400, 'bad_username');
  if (password.length < 6) return fail(res, 400, 'password_short');
  if ((await q('SELECT id FROM users WHERE username = $1', [username])).rows.length) return fail(res, 409, 'username_taken');
  const count = Number((await q('SELECT COUNT(*) AS n FROM users')).rows[0].n);
  const max = Number(await getSetting('maxMembers', 5));
  if (count >= max) return fail(res, 403, 'trip_full');
  const admin = count === 0; // first person to register = admin
  const { rows } = await q(
    'INSERT INTO users (name, username, pass_hash, admin) VALUES ($1, $2, $3, $4) RETURNING id',
    [name, username, hashPassword(password), admin]
  );
  await bump();
  res.json({ token: await newSession(rows[0].id) });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  const username = normUser(req.body.username);
  if (isLocked(username)) return fail(res, 429, 'too_many_tries');
  const u = (await q('SELECT * FROM users WHERE username = $1', [username])).rows[0];
  if (!u || !checkPassword(String(req.body.password || ''), u.pass_hash)) { addFail(username); return fail(res, 401, 'bad_login'); }
  fails.delete(username);
  res.json({ token: await newSession(u.id) });
}));

// ----- local testing only: switch between test members without a password -----
if (DEV_USERS) {
  app.get('/api/dev/users', wrap(async (_req, res) => {
    res.json({ users: (await q('SELECT id, name FROM users ORDER BY id')).rows.map((u) => ({ id: memberId(u), name: u.name })) });
  }));
  app.post('/api/dev/login', wrap(async (req, res) => {
    const id = Number(String(req.body.id || '').replace(/^u/, ''));
    const u = (await q('SELECT id FROM users WHERE id = $1', [id])).rows[0];
    if (!u) return fail(res, 404, 'not_found');
    res.json({ token: await newSession(u.id) });
  }));
}

// ----- everything below needs a session -----
app.use('/api', wrap(async (req, res, next) => {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const u = token && (await q(
    'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = $1', [token]
  )).rows[0];
  if (!u) return fail(res, 401, 'not_logged_in');
  req.me = u;
  req.token = token;
  next();
}));
const adminOnly = (req, res, next) => (req.me.admin ? next() : fail(res, 403, 'admin_only'));

app.post('/api/auth/logout', wrap(async (req, res) => {
  await q('DELETE FROM sessions WHERE token = $1', [req.token]);
  res.json({ ok: true });
}));

app.put('/api/me', wrap(async (req, res) => {
  const name = clean(req.body.name, 40);
  if (!name) return fail(res, 400, 'name_required');
  await q('UPDATE users SET name = $1 WHERE id = $2', [name, req.me.id]);
  await bump();
  res.json({ ok: true });
}));

app.put('/api/me/password', wrap(async (req, res) => {
  const pw = String(req.body.newPassword || '');
  if (pw.length < 6) return fail(res, 400, 'password_short');
  // after an admin reset (must_change) the old password isn't needed
  if (!req.me.must_change && !checkPassword(String(req.body.currentPassword || ''), req.me.pass_hash)) {
    return fail(res, 401, 'bad_password');
  }
  await q('UPDATE users SET pass_hash = $1, must_change = FALSE WHERE id = $2', [hashPassword(pw), req.me.id]);
  // log out other devices, keep this one
  await q('DELETE FROM sessions WHERE user_id = $1 AND token <> $2', [req.me.id, req.token]);
  res.json({ ok: true });
}));

// ----- admin: reset a password / remove someone -----
app.post('/api/admin/users/:id/reset', adminOnly, wrap(async (req, res) => {
  const id = Number(String(req.params.id).replace(/^u/, ''));
  const temp = tempPassword();
  const r = await q('UPDATE users SET pass_hash = $1, must_change = TRUE WHERE id = $2', [hashPassword(temp), id]);
  if (!r.rowCount) return fail(res, 404, 'not_found');
  await q('DELETE FROM sessions WHERE user_id = $1', [id]);
  res.json({ tempPassword: temp });
}));

app.delete('/api/admin/users/:id', adminOnly, wrap(async (req, res) => {
  const id = Number(String(req.params.id).replace(/^u/, ''));
  if (id === req.me.id) return fail(res, 400, 'cannot_delete_self');
  await q('DELETE FROM sessions WHERE user_id = $1', [id]);
  await q('DELETE FROM users WHERE id = $1', [id]);
  await bump();
  res.json({ ok: true });
}));

// ----- admin: export everything (backup before the free database expires) -----
app.get('/api/admin/export', adminOnly, wrap(async (_req, res) => {
  const items = (await q('SELECT id, kind, data, updated_by, created_at, updated_at FROM items ORDER BY id')).rows;
  const settings = {};
  for (const r of (await q('SELECT key, value FROM settings')).rows) settings[r.key] = r.value;
  const members = (await q('SELECT id, name, username, admin, created_at FROM users ORDER BY id')).rows
    .map((u) => ({ id: memberId(u), name: u.name, username: u.username, admin: u.admin, joined: u.created_at }));
  res.json({ exportedAt: new Date().toISOString(), settings, members, items: visibleItems(items, _req.me) });
}));

// ----- trip data -----
app.get('/api/rev', wrap(async (_req, res) => res.json({ rev: await getRev() })));

app.get('/api/state', wrap(async (req, res) => {
  const items = visibleItems((await q('SELECT id, kind, data, updated_by, updated_at FROM items ORDER BY id')).rows, req.me);
  const settings = {};
  for (const r of (await q('SELECT key, value FROM settings')).rows) settings[r.key] = r.value;
  const users = (await q('SELECT id, name, username, admin FROM users ORDER BY id')).rows;
  // everyone sees names; only the admin sees login usernames
  settings.members = users.map((u) => ({
    id: memberId(u), name: u.name, admin: u.admin, ...(req.me.admin ? { username: u.username } : {}),
  }));
  res.json({
    rev: await getRev(), items, settings,
    me: { id: memberId(req.me), name: req.me.name, username: req.me.username, admin: req.me.admin, mustChange: req.me.must_change },
    dev: DEV_USERS,
  });
}));

app.post('/api/items', wrap(async (req, res) => {
  let data = validate(req.body.kind, req.body.data);
  if (data.private) data.owner = memberId(req.me);
  if (req.body.kind === 'expense') {
    for (const k of ['claims', 'filled', 'extraEach', 'leftover', 'recheck', 'shared']) delete data[k];
    data.createdBy = memberId(req.me);
  }
  if (req.body.kind === 'payment') data = checkPayment(data, req.me, null);
  const { rows } = await q(
    'INSERT INTO items (kind, data, updated_by) VALUES ($1, $2, $3) RETURNING id',
    [req.body.kind, JSON.stringify(data), req.me.name]
  );
  await bump();
  res.json({ id: rows[0].id });
}));

app.put('/api/items/:id', wrap(async (req, res) => serial(async () => {
  const existing = (await q('SELECT kind, data FROM items WHERE id = $1', [Number(req.params.id)])).rows[0];
  if (!existing || !canSee(existing, req.me)) return fail(res, 404, 'not_found');
  if (existing.kind === 'expense' && !existing.data.private && !canEditBill(existing.data, req.me)) return fail(res, 403, 'only_payer_edits');
  let data = validate(existing.kind, req.body.data);
  if (existing.data.private || data.private) data = { ...data, private: !!data.private, owner: existing.data.owner || memberId(req.me) };
  if (existing.kind === 'payment') data = checkPayment(data, req.me, existing.data);
  if (existing.kind === 'expense') {
    // 填的金额、差额怎么处理，只能走自己的接口改
    for (const k of ['claims', 'filled', 'extraEach', 'leftover', 'recheck', 'shared']) delete data[k];
    for (const k of ['claims', 'leftover', 'recheck', 'createdBy']) if (existing.data[k] !== undefined) data[k] = existing.data[k];
    if (data.claims) data.claims = Object.fromEntries(Object.entries(data.claims).filter(([id]) => (data.splitAmong || []).includes(id)));
  }
  await q('UPDATE items SET data = $1, updated_by = $2, updated_at = NOW() WHERE id = $3',
    [JSON.stringify(data), req.me.name, Number(req.params.id)]);
  await bump();
  res.json({ ok: true });
})));

// 各自填：自己看单据，填自己的金额（只能改自己那一份）
app.post('/api/items/:id/claim', wrap(async (req, res) => serial(async () => {
  const id = Number(req.params.id);
  const row = (await q('SELECT kind, data FROM items WHERE id = $1', [id])).rows[0];
  if (!row || row.kind !== 'expense' || !canSee(row, req.me)) return fail(res, 404, 'not_found');
  const data = row.data;
  const mine = memberId(req.me);
  if (!(data.splitAmong || []).includes(mine)) return fail(res, 403, 'not_in_bill');
  data.claims = { ...(data.claims || {}) };
  if (req.body.remove) delete data.claims[mine];
  else {
    const amt = Number(req.body.amount);
    if (!(amt >= 0) || amt > 1e12) throw new Error('bad amount');
    data.claims[mine] = { amount: amt, expr: clean(req.body.expr, 200) };
    data.recheck = (data.recheck || []).filter((x) => x !== mine);
  }
  await q('UPDATE items SET data = $1, updated_by = $2, updated_at = NOW() WHERE id = $3', [JSON.stringify(data), req.me.name, id]);
  await bump();
  res.json({ ok: true });
})));

// 加起来跟总额对不上：只有付钱的人决定 —— 算我自己的 / 平分给大家 / 请大家重新算
app.post('/api/items/:id/leftover', wrap(async (req, res) => serial(async () => {
  const id = Number(req.params.id);
  const row = (await q('SELECT kind, data FROM items WHERE id = $1', [id])).rows[0];
  if (!row || row.kind !== 'expense' || !canSee(row, req.me)) return fail(res, 404, 'not_found');
  const data = row.data;
  if (data.paidBy !== memberId(req.me)) return fail(res, 403, 'only_payer');
  const action = req.body.action;
  if (action === 'mine' || action === 'split') data.leftover = action;
  else if (action === 'recheck') {
    const redo = (data.splitAmong || []).filter((x) => x !== data.paidBy);
    data.claims = Object.fromEntries(Object.entries(data.claims || {}).filter(([k]) => !redo.includes(k)));
    data.recheck = redo;
    delete data.leftover;
  } else throw new Error('bad action');
  await q('UPDATE items SET data = $1, updated_by = $2, updated_at = NOW() WHERE id = $3', [JSON.stringify(data), req.me.name, id]);
  await bump();
  res.json({ ok: true });
})));

// 单据照片：手机先压缩成 JPEG 再上传
app.post('/api/photos', wrap(async (req, res) => {
  const d = String(req.body.data || '');
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) || d.length > 2_500_000) return fail(res, 400, 'bad_photo');
  const { rows } = await q('INSERT INTO photos (data, created_by) VALUES ($1, $2) RETURNING id', [d, req.me.id]);
  res.json({ id: rows[0].id });
}));
app.get('/api/photos/:id', wrap(async (req, res) => {
  const pid = Number(req.params.id);
  const r = (await q('SELECT data, created_by FROM photos WHERE id = $1', [pid])).rows[0];
  if (!r) return fail(res, 404, 'not_found');
  // 单据照片也一样：只有看得到那张账单的人才看得到
  if (r.created_by !== req.me.id) {
    const bills = (await q("SELECT kind, data FROM items WHERE kind = 'expense'")).rows;
    if (!bills.some((b) => Number(b.data.receipt) === pid && canSee(b, req.me))) return fail(res, 404, 'not_found');
  }
  const m = r.data.match(/^data:(image\/\w+);base64,(.*)$/);
  res.set('Content-Type', m[1]).set('Cache-Control', 'private, max-age=31536000').send(Buffer.from(m[2], 'base64'));
}));

app.delete('/api/items/:id', wrap(async (req, res) => {
  const row = (await q('SELECT kind, data FROM items WHERE id = $1', [Number(req.params.id)])).rows[0];
  if (row && !canSee(row, req.me)) return fail(res, 404, 'not_found');
  // payer / creator can delete; the admin can also delete any shared bill they can see (e.g. a wrong bill someone else added)
  if (row && row.kind === 'expense' && !row.data.private && !canEditBill(row.data, req.me) && !req.me.admin) return fail(res, 403, 'only_payer_edits');
  // a confirmed payment can only be undone by the receiver
  if (row && row.kind === 'payment' && row.data.status === 'confirmed' && row.data.to !== memberId(req.me)) return fail(res, 403, 'only_receiver_confirms');
  await q('DELETE FROM items WHERE id = $1', [Number(req.params.id)]);
  await bump();
  res.json({ ok: true });
}));

app.put('/api/settings/:key', wrap(async (req, res) => {
  const key = req.params.key;
  if (!['rate', 'tripName', 'maxMembers'].includes(key)) throw new Error('bad key');
  if (key === 'maxMembers' && !req.me.admin) return fail(res, 403, 'admin_only');
  const value = req.body.value;
  if (JSON.stringify(value ?? null).length > 2000) throw new Error('too large');
  await q('DELETE FROM settings WHERE key = $1', [key]);
  await q('INSERT INTO settings (key, value) VALUES ($1, $2)', [key, JSON.stringify(value)]);
  await bump();
  res.json({ ok: true });
}));

// Static PWA files
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, file) => {
    if (file.endsWith('sw.js') || file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  },
}));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

initDb()
  .then(() => app.listen(PORT, () => console.log(`🇻🇳 Trip app on http://localhost:${PORT}`)))
  .catch((e) => { console.error('DB init failed', e); process.exit(1); });

module.exports = app;
