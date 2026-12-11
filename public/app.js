/* Vietnam Trip PWA — 越南旅行 App
 * Vanilla JS, no build step. Talks to /api (server.js).
 * window.DEMO = true → runs fully in the browser with local data (preview mode).
 */
(() => {
  'use strict';

  // ---------- storage helpers (never throw) ----------
  const store = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // ---------- i18n ----------
  const I18N = {
    zh: {
      plan: '行程', money: '分账', places: '地点', list: '清单',
      day: '第{n}天', today: '今天', add: '新增', edit: '编辑', save: '保存', cancel: '取消', del: '删除',
      confirmDel: '确定删除？', title: '标题', date: '日期', time: '时间', city: '城市', note: '备注',
      amount: '金额', currency: '币种', paidBy: '谁付的', splitAmong: '谁要分', total: '总花费',
      myBalance: '我的结余', settleUp: '谁要给谁钱', allSettled: '大家都清了 🎉', expenses: '账单记录',
      noExpenses: '还没有账单，点 + 记第一笔', paid: '付了', split: '{n} 人分', perPerson: '每人',
      getBack: '你要收回', owe: '你欠别人', name: '名称', category: '类型', mapQuery: '地图搜索词 / 链接',
      all: '全部', map: '地图', visited: '去过', suggested: '推荐',
      food: '美食', sight: '景点', trip: '一日游', shop: '购物', other: '其他',
      item: '项目', owner: '负责人', everyone: '每个人', link: '链接（如 Google Drive）', open: '打开',
      doneCount: '{a}/{b} 人完成', packed: '完成度',
      settings: '设置', tripName: '旅行名称', members: '成员名字', rate: '汇率：1 MYR = ? VND',
      language: '语言', logout: '退出登录', you: '你',
      loggedInAs: '目前登录：{n}（{e}）', myName: '我的名字', maxMembers: '人数上限',
      manageMembers: '成员管理', resetPw: '重设密码', remove: '移除', tempPw: '临时密码：',
      tempPwHint: '把这个临时密码发给他，他登录后会被要求设新密码。', adminHint: '只有管理员看得到大家的 email，也只有管理员能重设密码和移除成员。',
      changePw: '修改密码', currentPw: '目前的密码', newPw: '新密码（至少 6 个字）', newPw2: '再输入一次新密码', pwMismatch: '两次输入的密码不一样',
      mustChange: '管理员帮你重设了密码，请先设一个新密码。',
      register: '注册', login: '登录', yourName: '你的名字（大家会看到）', password: '密码（至少 6 个字）',
      regHint: '第一次使用？注册后会自动记住，下次打开不用再登录。', loginHint: '已经注册过？用 email 和密码登录。',
      forgotHint: '忘记密码？请联系 Xuan Er 帮你重设。',
      name_required: '请填名字', bad_email: 'Email 格式不对', password_short: '密码至少要 6 个字', email_taken: '这个 email 已经注册过了，请直接登录',
      trip_full: '人数已满，请联系 Xuan Er', bad_login: 'Email 或密码不对', too_many_tries: '错太多次了，请 10 分钟后再试',
      bad_password: '目前的密码不对', forgotCur: '忘记目前的密码？请联系 Xuan Er 帮你重设。',
      backup: '备份资料', backupHint: '把所有资料存到手机。免费数据库约 30 天后会过期，旅行结束后记得备份。',
      expAll: '全部资料 (JSON)', expCsv: '账单 (Excel CSV)', admin_only: '只有管理员可以这样做', cannot_delete_self: '不能移除自己',
      enterCode: '专属码，例如 vn-1234', codeHint: '输入 Xuan Er 发给你的专属码', go: '进入', badCode: '这个码不对',
      synced: '已同步 {t}', syncing: '同步中…', offline: '离线中，显示的是上次的资料',
      waking: '服务器唤醒中（约 1 分钟）…', saved: '已保存', failed: '保存失败，请检查网络',
      demo: '预览版：数据只存在这台手机上，不会同步', reset: '重置预览数据',
      newPlan: '新增行程', newExpense: '记一笔', newPlace: '新增地点', newItem: '新增清单项目',
      by: '{u} 改的',
    },
    en: {
      plan: 'Plan', money: 'Money', places: 'Places', list: 'Checklist',
      day: 'Day {n}', today: 'Today', add: 'Add', edit: 'Edit', save: 'Save', cancel: 'Cancel', del: 'Delete',
      confirmDel: 'Delete this?', title: 'Title', date: 'Date', time: 'Time', city: 'City', note: 'Notes',
      amount: 'Amount', currency: 'Currency', paidBy: 'Paid by', splitAmong: 'Split between', total: 'Total spent',
      myBalance: 'My balance', settleUp: 'Settle up', allSettled: 'All settled 🎉', expenses: 'Expenses',
      noExpenses: 'No expenses yet — tap + to add one', paid: 'paid', split: 'split {n} ways', perPerson: 'each',
      getBack: 'you get back', owe: 'you owe', name: 'Name', category: 'Type', mapQuery: 'Map search / link',
      all: 'All', map: 'Map', visited: 'Been', suggested: 'Suggested',
      food: 'Food', sight: 'Sights', trip: 'Day trip', shop: 'Shopping', other: 'Other',
      item: 'Item', owner: 'Who', everyone: 'Everyone', link: 'Link (e.g. Google Drive)', open: 'Open',
      doneCount: '{a}/{b} done', packed: 'Progress',
      settings: 'Settings', tripName: 'Trip name', members: 'Members', rate: 'Rate: 1 MYR = ? VND',
      language: 'Language', logout: 'Log out', you: 'you',
      loggedInAs: 'Logged in as {n} ({e})', myName: 'My name', maxMembers: 'Max members',
      manageMembers: 'Members', resetPw: 'Reset password', remove: 'Remove', tempPw: 'Temporary password:',
      tempPwHint: 'Send them this temporary password. They will be asked to set a new one after logging in.', adminHint: 'Only the admin can see emails, reset passwords and remove members.',
      changePw: 'Change password', currentPw: 'Current password', newPw: 'New password (6+ characters)', newPw2: 'New password again', pwMismatch: 'Passwords do not match',
      mustChange: 'The admin reset your password. Please set a new one first.',
      register: 'Sign up', login: 'Log in', yourName: 'Your name (everyone sees this)', password: 'Password (6+ characters)',
      regHint: 'First time? After signing up you stay logged in on this phone.', loginHint: 'Already signed up? Log in with email and password.',
      forgotHint: 'Forgot your password? Ask Xuan Er to reset it.',
      name_required: 'Please enter your name', bad_email: 'That email looks wrong', password_short: 'Password needs 6+ characters', email_taken: 'This email is already registered — please log in',
      trip_full: 'The trip is full — ask Xuan Er', bad_login: 'Wrong email or password', too_many_tries: 'Too many tries — wait 10 minutes',
      bad_password: 'Current password is wrong', forgotCur: 'Forgot your current password? Ask Xuan Er to reset it.',
      backup: 'Backup', backupHint: 'Save everything to your phone. The free database expires after ~30 days, so back up after the trip.',
      expAll: 'Everything (JSON)', expCsv: 'Expenses (Excel CSV)', admin_only: 'Only the admin can do this', cannot_delete_self: 'You cannot remove yourself',
      enterCode: 'Personal code, e.g. vn-1234', codeHint: 'Enter the personal code Xuan Er sent you', go: 'Enter', badCode: 'Wrong code',
      synced: 'Synced {t}', syncing: 'Syncing…', offline: 'Offline — showing last saved data',
      waking: 'Waking up server (~1 min)…', saved: 'Saved', failed: 'Save failed — check connection',
      demo: 'Preview: data stays on this phone only, no syncing', reset: 'Reset preview data',
      newPlan: 'New plan item', newExpense: 'Add expense', newPlace: 'New place', newItem: 'New checklist item',
      by: 'edited by {u}',
    },
  };
  let lang = store.get('lang', 'zh');
  const t = (k, vars = {}) => (I18N[lang][k] ?? I18N.en[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');

  // ---------- utils ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const $ = (sel, el = document) => el.querySelector(sel);
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fmtDate = (s) => {
    const d = new Date(s + 'T00:00:00');
    if (isNaN(d)) return s;
    return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  const rm = (n) => 'RM ' + (Math.round(n * 100) / 100).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const vnd = (n) => Math.round(n).toLocaleString('en-US') + ' ₫';
  const fmtMoney = (amt, cur) => (cur === 'VND' ? vnd(amt) : rm(amt));
  let toastTimer;
  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 1800);
  }

  // ---------- API ----------
  // You stay logged in: the session token is kept on this phone until you log out.
  // 登录一次就会记住：token 存在手机上，直到你按「退出」。
  const session = { token: store.get('token', ''), get me() { return (S.me || {}).id || ''; } };
  const apiError = (code, status) => { const e = new Error(code); e.code = status; e.reason = code; return e; };

  function realApi() {
    const call = async (method, url, body) => {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.token },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw apiError(json.error || 'http_' + res.status, res.status);
      return json;
    };
    return {
      register: (name, email, password) => call('POST', '/api/auth/register', { name, email, password }),
      login: (email, password) => call('POST', '/api/auth/login', { email, password }),
      logout: () => call('POST', '/api/auth/logout'),
      setName: (name) => call('PUT', '/api/me', { name }),
      changePassword: (currentPassword, newPassword) => call('PUT', '/api/me/password', { currentPassword, newPassword }),
      resetUser: (id) => call('POST', `/api/admin/users/${id}/reset`),
      deleteUser: (id) => call('DELETE', `/api/admin/users/${id}`),
      exportAll: () => call('GET', '/api/admin/export'),
      state: () => call('GET', '/api/state'),
      rev: () => call('GET', '/api/rev'),
      add: (kind, data) => call('POST', '/api/items', { kind, data }),
      update: (id, data) => call('PUT', '/api/items/' + id, { data }),
      remove: (id) => call('DELETE', '/api/items/' + id),
      setSetting: (key, value) => call('PUT', '/api/settings/' + key, { value }),
    };
  }

  // Preview mode: same behaviour as the server, but everything lives in this browser.
  function demoApi() {
    const KEY = 'demo_state_v3';
    const fresh = () => {
      const seed = window.DEMO_SEED;
      return { rev: 1, nextId: seed.items.length + 1, nextUser: 1, users: [], sessions: {},
        settings: JSON.parse(JSON.stringify(seed.settings)),
        items: seed.items.map((it, i) => ({ id: i + 1, kind: it.kind, data: JSON.parse(JSON.stringify(it.data)), updated_by: 'seed' })) };
    };
    let db = store.get(KEY) || fresh();
    const save = () => store.set(KEY, db);
    const commit = () => { db.rev++; save(); };
    const ok = (v) => Promise.resolve(JSON.parse(JSON.stringify(v ?? {})));
    const no = (code, status) => Promise.reject(apiError(code, status));
    const me = () => db.users.find((u) => u.id === db.sessions[session.token]);
    const newToken = (uid) => { const tk = 'demo-' + Math.random().toString(36).slice(2); db.sessions[tk] = uid; save(); return tk; };
    const uidOf = (id) => Number(String(id).replace(/^u/, ''));
    const authed = (fn) => (...a) => (me() ? fn(...a) : no('not_logged_in', 401));
    const adminOnly = (fn) => authed((...a) => (me().admin ? fn(...a) : no('admin_only', 403)));
    return {
      register: (name, email, password) => {
        email = email.trim().toLowerCase(); name = name.trim();
        if (!name) return no('name_required', 400);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no('bad_email', 400);
        if (password.length < 6) return no('password_short', 400);
        if (db.users.some((u) => u.email === email)) return no('email_taken', 409);
        if (db.users.length >= Number(db.settings.maxMembers || 5)) return no('trip_full', 403);
        const u = { id: db.nextUser++, name, email, password, admin: db.users.length === 0, mustChange: false };
        db.users.push(u); commit();
        return ok({ token: newToken(u.id) });
      },
      login: (email, password) => {
        const u = db.users.find((x) => x.email === email.trim().toLowerCase());
        return u && u.password === password ? ok({ token: newToken(u.id) }) : no('bad_login', 401);
      },
      logout: () => { delete db.sessions[session.token]; save(); return ok(); },
      setName: authed((name) => { me().name = name.trim(); commit(); return ok(); }),
      changePassword: authed((cur, pw) => {
        const u = me();
        if (pw.length < 6) return no('password_short', 400);
        if (!u.mustChange && cur !== u.password) return no('bad_password', 401);
        u.password = pw; u.mustChange = false; save(); return ok();
      }),
      resetUser: adminOnly((id) => {
        const u = db.users.find((x) => x.id === uidOf(id));
        if (!u) return no('not_found', 404);
        u.password = 'trip-' + Math.floor(100000 + Math.random() * 900000); u.mustChange = true;
        for (const [tk, uid] of Object.entries(db.sessions)) if (uid === u.id) delete db.sessions[tk];
        save(); return ok({ tempPassword: u.password });
      }),
      deleteUser: adminOnly((id) => {
        if (uidOf(id) === me().id) return no('cannot_delete_self', 400);
        db.users = db.users.filter((x) => x.id !== uidOf(id)); commit(); return ok();
      }),
      exportAll: adminOnly(() => ok({ exportedAt: new Date().toISOString(), settings: db.settings,
        members: db.users.map((u) => ({ id: 'u' + u.id, name: u.name, email: u.email, admin: u.admin })), items: db.items })),
      state: authed(() => {
        const m = me();
        const settings = { ...db.settings, members: db.users.map((u) => ({ id: 'u' + u.id, name: u.name, admin: u.admin, ...(m.admin ? { email: u.email } : {}) })) };
        return ok({ rev: db.rev, items: db.items, settings, me: { id: 'u' + m.id, name: m.name, email: m.email, admin: m.admin, mustChange: m.mustChange } });
      }),
      rev: authed(() => ok({ rev: db.rev })),
      add: authed((kind, data) => { const id = db.nextId++; db.items.push({ id, kind, data, updated_by: me().name }); commit(); return ok({ id }); }),
      update: authed((id, data) => { const it = db.items.find((x) => x.id === id); if (it) { it.data = data; it.updated_by = me().name; } commit(); return ok(); }),
      remove: authed((id) => { db.items = db.items.filter((x) => x.id !== id); commit(); return ok(); }),
      setSetting: authed((key, value) => { db.settings[key] = value; commit(); return ok(); }),
      reset: () => { db = fresh(); save(); },
    };
  }

  const API = window.DEMO ? demoApi() : realApi();

  // ---------- state ----------
  let S = store.get('cache', { rev: 0, items: [], settings: {} });
  let tab = store.get('tab', 'plan');
  let placeFilter = 'all';
  let syncStatus = { kind: 'ok', text: '' };

  const members = () => S.settings.members || [];
  const memberName = (id) => (members().find((m) => m.id === id) || {}).name || '';
  const items = (kind) => S.items.filter((i) => i.kind === kind);
  const rate = () => Number(S.settings.rate) || 6430;
  const toMYR = (amt, cur) => (cur === 'VND' ? amt / rate() : amt);

  async function load({ quiet = false } = {}) {
    if (!quiet) setSync('syncing');
    const slow = setTimeout(() => setSync('waking'), 4000); // Render free tier cold start
    try {
      S = await API.state();
      store.set('cache', S);
      setSync('ok');
      render();
    } catch (e) {
      if (e.code === 401) { signOutLocal(); return; }
      setSync('offline');
    } finally { clearTimeout(slow); }
  }

  async function poll() {
    if (document.hidden || !session.token) return;
    try {
      const { rev } = await API.rev();
      if (rev !== S.rev) await load({ quiet: true });
      else setSync('ok');
    } catch { setSync('offline'); }
  }

  function setSync(kind) {
    const now = new Date().toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    syncStatus = { kind, text: kind === 'ok' ? t('synced', { t: now }) : t(kind) };
    const el = $('.sync');
    if (el) { el.textContent = syncStatus.text; el.className = 'sync' + (kind === 'offline' || kind === 'waking' ? ' warn' : ''); }
  }

  function signOutLocal() {
    session.token = ''; store.del('token'); store.del('cache');
    S = { rev: 0, items: [], settings: {} };
    const bg = $('.sheet-bg'); if (bg) bg.remove();
    render();
  }

  async function mutate(fn) {
    try { await fn(); toast(t('saved')); await load({ quiet: true }); }
    catch (e) { console.error(e); toast(t('failed')); }
  }

  // ---------- modal form ----------
  function openForm({ title, fields, values = {}, onSave, onDelete }) {
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    const fieldHtml = (f) => {
      const v = values[f.name] ?? f.default ?? '';
      let input;
      if (f.type === 'select') {
        input = `<select name="${f.name}">${f.options.map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(v) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
      } else if (f.type === 'textarea') {
        input = `<textarea name="${f.name}" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
      } else if (f.type === 'checks') {
        const sel = new Set(v || []);
        input = `<div class="checks">${f.options.map((o) => `<label><input type="checkbox" name="${f.name}" value="${esc(o.value)}"${sel.has(o.value) ? ' checked' : ''}> ${esc(o.label)}</label>`).join('')}</div>`;
      } else {
        input = `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}"${f.type === 'number' ? ' inputmode="decimal" step="any"' : ''}${f.required ? ' required' : ''}>`;
      }
      return `<div class="field"><label>${esc(f.label)}</label>${input}</div>`;
    };
    bg.innerHTML = `<form class="sheet">
      <h2>${esc(title)}</h2>
      ${fields.map(fieldHtml).join('')}
      <div class="actions">
        ${onDelete ? `<button type="button" class="btn danger" data-act="del">${t('del')}</button>` : ''}
        <button type="button" class="btn ghost" data-act="cancel">${t('cancel')}</button>
        <button type="submit" class="btn primary">${t('save')}</button>
      </div></form>`;
    const close = () => bg.remove();
    bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    bg.querySelector('[data-act=cancel]').onclick = close;
    // two-tap delete (no browser confirm(): blocked in some webviews)
    if (onDelete) {
      const delBtn = bg.querySelector('[data-act=del]');
      delBtn.onclick = () => {
        if (delBtn.dataset.armed) { close(); onDelete(); return; }
        delBtn.dataset.armed = '1'; delBtn.textContent = t('confirmDel');
        setTimeout(() => { delBtn.dataset.armed = ''; delBtn.textContent = t('del'); }, 3000);
      };
    }
    bg.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const form = e.target;
      const out = {};
      for (const f of fields) {
        if (f.type === 'checks') out[f.name] = [...form.querySelectorAll(`input[name="${f.name}"]:checked`)].map((x) => x.value);
        else if (f.type === 'number') out[f.name] = parseFloat(form.elements[f.name].value) || 0;
        else out[f.name] = form.elements[f.name].value.trim();
      }
      if (onSave(out) !== false) close();
    };
    document.body.appendChild(bg);
    const first = bg.querySelector('input:not([type=checkbox]), textarea');
    if (first && !values[fields[0].name]) setTimeout(() => first.focus(), 250);
  }

  const memberOpts = () => members().map((m) => ({ value: m.id, label: m.name }));
  const cityOpts = () => ['HCMC', 'Phu Quoc', 'Other'].map((c) => ({ value: c, label: c }));
  const catMeta = { food: '🍜', sight: '📍', trip: '🚌', shop: '🛍️', other: '⭐' };

  // ---------- views ----------
  function viewPlan() {
    const list = items('itinerary').slice().sort((a, b) =>
      (a.data.date + (a.data.time || a.data.sortTime || '00:00')).localeCompare(b.data.date + (b.data.time || b.data.sortTime || '00:00')) || a.id - b.id);
    if (!list.length) return `<div class="empty">✈️<br>${t('newPlan')}</div>`;
    const days = [];
    for (const it of list) {
      let d = days[days.length - 1];
      if (!d || d.date !== it.data.date) days.push(d = { date: it.data.date, items: [] });
      d.items.push(it);
    }
    const first = new Date(days[0].date + 'T00:00:00');
    const today = todayStr();
    return days.map((d) => {
      const n = Math.round((new Date(d.date + 'T00:00:00') - first) / 86400000) + 1;
      const cities = [...new Set(d.items.map((i) => i.data.city).filter(Boolean))].join(' · ');
      return `<div class="day${d.date === today ? ' today' : ''}" ${d.date === today ? 'id="today"' : ''}>
        <div class="day-h"><span class="n">${d.date === today ? t('today') : t('day', { n })}</span>
          <span class="d">${esc(fmtDate(d.date))}</span><span class="c">${esc(cities)}</span></div>
        ${d.items.map((it) => `<div class="card tap" data-edit="${it.id}">
          <div class="row">
            ${it.data.time ? `<div class="time">${esc(it.data.time)}</div>` : ''}
            <div class="grow"><div class="title">${esc(it.data.title)}</div>
              ${it.data.note ? `<div class="note">${linkify(it.data.note)}</div>` : ''}</div>
          </div></div>`).join('')}
      </div>`;
    }).join('');
  }

  function editPlan(it) {
    const d = it ? it.data : {};
    openForm({
      title: it ? t('edit') : t('newPlan'),
      values: d,
      fields: [
        { name: 'title', label: t('title'), required: true },
        { name: 'date', label: t('date'), type: 'date', default: d.date || lastPlanDate() },
        { name: 'time', label: t('time'), type: 'time' },
        { name: 'city', label: t('city'), placeholder: 'HCMC / Phu Quoc' },
        { name: 'note', label: t('note'), type: 'textarea', placeholder: 'Flight VJ123, booking no., address…' },
      ],
      onSave: (v) => { if (!v.title || !v.date) return false; mutate(() => (it ? API.update(it.id, { ...d, ...v }) : API.add('itinerary', v))); },
      onDelete: it && (() => mutate(() => API.remove(it.id))),
    });
  }
  const lastPlanDate = () => { const today = todayStr(); const ds = items('itinerary').map((i) => i.data.date).sort(); return ds.includes(today) ? today : (ds[0] || today); };

  // --- money ---
  function balances() {
    const bal = Object.fromEntries(members().map((m) => [m.id, 0]));
    let total = 0;
    for (const e of items('expense')) {
      const amt = toMYR(Number(e.data.amount) || 0, e.data.currency);
      const split = (e.data.splitAmong || []).filter((id) => id in bal);
      if (!split.length || !(e.data.paidBy in bal)) continue;
      total += amt;
      bal[e.data.paidBy] += amt;
      for (const id of split) bal[id] -= amt / split.length;
    }
    return { bal, total };
  }
  function settlements(bal) {
    const cred = [], debt = [];
    for (const [id, v] of Object.entries(bal)) {
      if (v > 0.005) cred.push({ id, v }); else if (v < -0.005) debt.push({ id, v: -v });
    }
    cred.sort((a, b) => b.v - a.v); debt.sort((a, b) => b.v - a.v);
    const out = [];
    let i = 0, j = 0;
    while (i < debt.length && j < cred.length) {
      const x = Math.min(debt[i].v, cred[j].v);
      if (x >= 0.01) out.push({ from: debt[i].id, to: cred[j].id, amt: x });
      debt[i].v -= x; cred[j].v -= x;
      if (debt[i].v < 0.005) i++;
      if (cred[j].v < 0.005) j++;
    }
    return out;
  }

  function viewMoney() {
    const { bal, total } = balances();
    const mine = bal[session.me] || 0;
    const st = settlements(bal);
    const list = items('expense').slice().sort((a, b) => (b.data.date || '').localeCompare(a.data.date || '') || b.id - a.id);
    return `
      <div class="summary">
        <div class="stat"><div class="l">${t('total')}</div><div class="v">${rm(total)}</div><div class="l">≈ ${vnd(total * rate())}</div></div>
        <div class="stat"><div class="l">${t('myBalance')}</div>
          <div class="v ${mine >= 0 ? 'pos' : 'neg'}">${mine >= 0 ? '+' : '−'}${rm(Math.abs(mine))}</div>
          <div class="l">${Math.abs(mine) < 0.01 ? '✓' : mine > 0 ? t('getBack') : t('owe')}</div></div>
      </div>
      <div class="section-h">${t('settleUp')}</div>
      <div class="card">${st.length ? st.map((s) => `<div class="settle">
          <b${s.from === session.me ? ' class="neg"' : ''}>${esc(memberName(s.from))}</b><span class="arrow">→</span>
          <b${s.to === session.me ? ' class="pos"' : ''}>${esc(memberName(s.to))}</b>
          <span class="grow amt big">${rm(s.amt)}</span></div>`).join('') : `<div class="sub">${t('allSettled')}</div>`}</div>
      <div class="section-h">${t('expenses')}</div>
      ${list.length ? list.map((e) => {
        const n = (e.data.splitAmong || []).length || 1;
        return `<div class="card tap" data-edit="${e.id}"><div class="row">
          <div class="grow"><div class="title">${esc(e.data.title)}</div>
            <div class="sub">${esc(memberName(e.data.paidBy))} ${t('paid')} · ${t('split', { n })} · ${esc(fmtDate(e.data.date))}</div></div>
          <div class="amt"><div class="big">${fmtMoney(e.data.amount, e.data.currency)}</div>
            ${e.data.currency === 'VND' ? `<div class="sub">≈ ${rm(toMYR(e.data.amount, 'VND'))}</div>` : ''}
            <div class="sub">${t('perPerson')} ${rm(toMYR(e.data.amount, e.data.currency) / n)}</div></div>
        </div></div>`;
      }).join('') : `<div class="empty">${t('noExpenses')}</div>`}
      <div class="sub" style="text-align:center;margin-top:10px">1 MYR = ${rate().toLocaleString()} VND</div>`;
  }

  function editExpense(e) {
    const d = e ? e.data : {};
    openForm({
      title: e ? t('edit') : t('newExpense'),
      values: d,
      fields: [
        { name: 'title', label: t('title'), required: true, placeholder: 'Pho dinner / Grab / Hotel' },
        { name: 'amount', label: t('amount'), type: 'number', required: true },
        { name: 'currency', label: t('currency'), type: 'select', default: 'VND', options: [{ value: 'VND', label: 'VND ₫' }, { value: 'MYR', label: 'MYR RM' }] },
        { name: 'paidBy', label: t('paidBy'), type: 'select', default: session.me, options: memberOpts() },
        { name: 'splitAmong', label: t('splitAmong'), type: 'checks', default: members().map((m) => m.id), options: memberOpts() },
        { name: 'date', label: t('date'), type: 'date', default: todayStr() },
      ],
      onSave: (v) => {
        if (!v.title || !(v.amount > 0) || !v.splitAmong.length) { toast('⚠️ ' + t('amount') + ' / ' + t('splitAmong')); return false; }
        mutate(() => (e ? API.update(e.id, v) : API.add('expense', v)));
      },
      onDelete: e && (() => mutate(() => API.remove(e.id))),
    });
  }

  // --- places ---
  function viewPlaces() {
    const all = items('place');
    const cities = ['all', ...new Set(all.map((p) => p.data.city).filter(Boolean))];
    const list = all.filter((p) => placeFilter === 'all' || p.data.city === placeFilter)
      .sort((a, b) => Number(a.data.visited) - Number(b.data.visited) || a.data.city.localeCompare(b.data.city) || a.id - b.id);
    return `<div class="chips">${cities.map((c) => `<button class="chip${placeFilter === c ? ' on' : ''}" data-filter="${esc(c)}">${c === 'all' ? t('all') : esc(c)}</button>`).join('')}</div>
      ${list.map((p) => {
        const q = p.data.query || p.data.name;
        const href = /^https?:\/\//.test(q) ? q : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
        return `<div class="card${p.data.visited ? ' done' : ''}"><div class="row">
          <div class="emoji">${catMeta[p.data.category] || '⭐'}</div>
          <div class="grow tap" data-edit="${p.id}"><div class="title">${esc(p.data.name)}</div>
            <div class="sub">${esc(p.data.city)} · ${t(p.data.category || 'other')}</div>
            ${p.data.note ? `<div class="note">${linkify(p.data.note)}</div>` : ''}</div>
          <div style="display:flex;flex-direction:column;gap:6px">
            <a class="smallbtn primary" href="${esc(href)}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">${t('map')} ↗</a>
            <button class="smallbtn" data-visit="${p.id}">${p.data.visited ? '✅ ' : '☐ '}${t('visited')}</button>
          </div></div></div>`;
      }).join('') || `<div class="empty">📍</div>`}`;
  }

  function editPlace(p) {
    const d = p ? p.data : {};
    openForm({
      title: p ? t('edit') : t('newPlace'),
      values: d,
      fields: [
        { name: 'name', label: t('name'), required: true },
        { name: 'city', label: t('city'), type: 'select', default: placeFilter !== 'all' ? placeFilter : 'HCMC', options: cityOpts() },
        { name: 'category', label: t('category'), type: 'select', default: 'food', options: Object.keys(catMeta).map((k) => ({ value: k, label: catMeta[k] + ' ' + t(k) })) },
        { name: 'note', label: t('note'), type: 'textarea' },
        { name: 'query', label: t('mapQuery'), placeholder: 'e.g. Banh Mi Huynh Hoa Ho Chi Minh' },
      ],
      onSave: (v) => { if (!v.name) return false; mutate(() => (p ? API.update(p.id, { ...d, ...v }) : API.add('place', { ...v, visited: false }))); },
      onDelete: p && (() => mutate(() => API.remove(p.id))),
    });
  }

  // --- checklist ---
  function isDone(c) {
    const done = c.data.doneBy || [];
    return c.data.owner === 'everyone' ? done.includes(session.me) : done.includes(c.data.owner);
  }
  function viewList() {
    const list = items('checklist').slice().sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || a.id - b.id);
    const n = list.length, d = list.filter(isDone).length;
    const pct = n ? Math.round((d / n) * 100) : 0;
    return `<div class="card"><div class="row"><div class="grow title">${t('packed')} · ${esc(memberName(session.me))}</div><b>${d}/${n}</b></div>
        <div class="progress"><div style="width:${pct}%"></div></div></div>
      ${list.map((c) => {
        const everyone = c.data.owner === 'everyone';
        const done = isDone(c);
        const doneBy = (c.data.doneBy || []).filter((id) => memberName(id));
        return `<div class="card${done ? ' done' : ''}"><div class="row">
          <button class="check${done ? ' on' : ''}" data-tick="${c.id}" aria-label="done">${done ? '✓' : ''}</button>
          <div class="grow tap" data-edit="${c.id}"><div class="title">${esc(c.data.text)}</div>
            <div class="who">${everyone ? `👥 ${t('doneCount', { a: doneBy.length, b: members().length })}${doneBy.length ? ' · ' + doneBy.map((id) => esc(memberName(id))).join(', ') : ''}` : `👤 ${esc(memberName(c.data.owner))}`}</div></div>
          ${c.data.link ? `<a class="smallbtn" href="${esc(c.data.link)}" target="_blank" rel="noopener" style="text-decoration:none">${t('open')} ↗</a>` : ''}
        </div></div>`;
      }).join('')}`;
  }

  function editItem(c) {
    const d = c ? c.data : {};
    openForm({
      title: c ? t('edit') : t('newItem'),
      values: d,
      fields: [
        { name: 'text', label: t('item'), required: true },
        { name: 'owner', label: t('owner'), type: 'select', default: 'everyone', options: [{ value: 'everyone', label: '👥 ' + t('everyone') }, ...memberOpts()] },
        { name: 'link', label: t('link'), type: 'url', placeholder: 'https://' },
      ],
      onSave: (v) => { if (!v.text) return false; mutate(() => (c ? API.update(c.id, { ...d, ...v }) : API.add('checklist', { ...v, doneBy: [] }))); },
      onDelete: c && (() => mutate(() => API.remove(c.id))),
    });
  }

  // --- settings ---
  function openSettings() {
    const admin = !!(S.me && S.me.admin);
    const fields = [
      { name: 'myName', label: t('myName') },
      { name: 'tripName', label: t('tripName') },
      { name: 'rate', label: t('rate'), type: 'number' },
      ...(admin ? [{ name: 'maxMembers', label: t('maxMembers'), type: 'number' }] : []),
      { name: 'lang', label: t('language'), type: 'select', options: [{ value: 'zh', label: '中文' }, { value: 'en', label: 'English' }] },
    ];
    const values = { myName: S.me.name, tripName: S.settings.tripName, rate: rate(), maxMembers: Number(S.settings.maxMembers || 5), lang };
    openForm({
      title: '⚙️ ' + t('settings'),
      fields, values,
      onSave: (v) => {
        lang = v.lang; store.set('lang', v.lang);
        mutate(async () => {
          if (v.myName && v.myName !== S.me.name) await API.setName(v.myName);
          if (v.tripName !== S.settings.tripName) await API.setSetting('tripName', v.tripName);
          if (v.rate > 0 && v.rate !== rate()) await API.setSetting('rate', v.rate);
          if (admin && v.maxMembers >= members().length && v.maxMembers !== Number(S.settings.maxMembers || 5)) await API.setSetting('maxMembers', Math.round(v.maxMembers));
        });
        render();
      },
    });
    const sheet = $('.sheet');
    const extra = document.createElement('div');
    extra.style.marginTop = '18px';
    extra.innerHTML = `
      <div class="sub" style="margin-bottom:10px">${t('loggedInAs', { n: esc(S.me.name), e: esc(S.me.email) })}${admin ? ' 👑' : ''}</div>
      ${admin ? `<div class="section-h" style="margin-top:4px">👑 ${t('manageMembers')} (${members().length}/${Number(S.settings.maxMembers || 5)})</div>
        ${members().map((m) => `<div class="card"><div class="row">
          <div class="grow"><div class="title">${esc(m.name)}${m.admin ? ' 👑' : ''}</div><div class="sub">${esc(m.email || '')}</div></div>
          ${m.id === session.me ? '' : `<button type="button" class="smallbtn" data-reset="${esc(m.id)}">${t('resetPw')}</button>
            <button type="button" class="smallbtn" data-remove="${esc(m.id)}" style="color:var(--red)">${t('remove')}</button>`}
        </div><div class="note" data-temp="${esc(m.id)}" hidden></div></div>`).join('')}
        <div class="sub" style="margin-bottom:12px">${t('adminHint')}</div>
        <div class="section-h">📦 ${t('backup')}</div>
        <div class="sub" style="margin-bottom:8px">${t('backupHint')}</div>
        <div class="row" style="margin-bottom:16px">
          <button type="button" class="btn ghost" data-x="exp-json">${t('expAll')}</button>
          <button type="button" class="btn ghost" data-x="exp-csv">${t('expCsv')}</button>
        </div>` : ''}
      <button type="button" class="btn ghost" data-x="pw" style="width:100%">🔒 ${t('changePw')}</button>
      <button type="button" class="btn ghost" data-x="logout" style="width:100%;margin-top:8px">${t('logout')}</button>
      ${window.DEMO ? `<button type="button" class="btn ghost" data-x="reset" style="width:100%;margin-top:8px">${t('reset')}</button>` : ''}`;
    const ej = extra.querySelector('[data-x=exp-json]');
    if (ej) ej.onclick = () => exportData('json');
    const ec = extra.querySelector('[data-x=exp-csv]');
    if (ec) ec.onclick = () => exportData('csv');
    extra.querySelector('[data-x=pw]').onclick = () => { $('.sheet-bg').remove(); openChangePassword(false); };
    extra.querySelector('[data-x=logout]').onclick = async () => { try { await API.logout(); } catch {} signOutLocal(); };
    const r = extra.querySelector('[data-x=reset]');
    if (r) r.onclick = () => { API.reset(); signOutLocal(); };
    extra.querySelectorAll('[data-reset]').forEach((b) => b.onclick = async () => {
      const id = b.dataset.reset;
      try {
        const { tempPassword } = await API.resetUser(id);
        const box = extra.querySelector(`[data-temp="${id}"]`);
        box.hidden = false;
        box.innerHTML = `${t('tempPw')} <b style="font-size:17px;user-select:all">${esc(tempPassword)}</b><br><span class="sub">${t('tempPwHint')}</span>`;
      } catch { toast(t('failed')); }
    });
    extra.querySelectorAll('[data-remove]').forEach((b) => b.onclick = () => {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = t('confirmDel'); return; }
      $('.sheet-bg').remove();
      mutate(() => API.deleteUser(b.dataset.remove));
    });
    sheet.appendChild(extra);
  }

  // ---------- backup / export ----------
  function download(filename, text, type) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function exportData(kind) {
    try {
      const data = await API.exportAll();
      const day = todayStr();
      if (kind === 'json') return download(`vietnam-trip-backup-${day}.json`, JSON.stringify(data, null, 2), 'application/json');
      // expenses as CSV (opens in Excel / Numbers / Google Sheets)
      const name = (id) => (data.members.find((m) => m.id === id) || {}).name || id;
      const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [['Date 日期', 'Title 标题', 'Amount 金额', 'Currency 币种', 'MYR', 'Paid by 谁付', 'Split between 谁分', 'Each 每人 (MYR)']];
      const exp = data.items.filter((i) => i.kind === 'expense').sort((a, b) => (a.data.date || '').localeCompare(b.data.date || ''));
      for (const e of exp) {
        const myr = toMYR(Number(e.data.amount) || 0, e.data.currency);
        const n = (e.data.splitAmong || []).length || 1;
        rows.push([e.data.date, e.data.title, e.data.amount, e.data.currency, myr.toFixed(2), name(e.data.paidBy),
          (e.data.splitAmong || []).map(name).join(', '), (myr / n).toFixed(2)]);
      }
      rows.push([], ['Settle up 结算', '', '', '', 'MYR']);
      for (const st of settlements(balances().bal)) rows.push([`${name(st.from)} → ${name(st.to)}`, '', '', '', st.amt.toFixed(2)]);
      rows.push([], [`Rate 汇率: 1 MYR = ${rate()} VND`]);
      download(`vietnam-trip-expenses-${day}.csv`, '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n'), 'text/csv');
    } catch { toast(t('failed')); }
  }

  // forced = true after the admin reset your password (must set a new one before continuing)
  function openChangePassword(forced) {
    openForm({
      title: '🔒 ' + t('changePw'),
      fields: [
        ...(forced ? [] : [{ name: 'cur', label: t('currentPw'), type: 'password' }]),
        { name: 'pw', label: t('newPw'), type: 'password' },
        { name: 'pw2', label: t('newPw2'), type: 'password' },
      ],
      onSave: (v) => {
        if (v.pw.length < 6) { toast('⚠️ ' + t('password_short')); return false; }
        if (v.pw !== v.pw2) { toast('⚠️ ' + t('pwMismatch')); return false; }
        API.changePassword(v.cur || '', v.pw)
          .then(() => { toast(t('saved')); load({ quiet: true }); })
          .catch((e) => { toast('⚠️ ' + t(e.reason) ); if (forced) setTimeout(() => openChangePassword(true), 400); });
      },
    });
    if (forced) { // can't dismiss: hide cancel, ignore background taps
      const bg = $('.sheet-bg');
      bg.querySelector('[data-act=cancel]').remove();
      bg.addEventListener('click', (e) => { if (e.target === bg) e.stopImmediatePropagation(); }, true);
      bg.querySelector('h2').insertAdjacentHTML('afterend', `<p class="sub">${t('mustChange')}</p>`);
    } else {
      $('.sheet-bg h2').insertAdjacentHTML('afterend', `<p class="sub">${t('forgotCur')}</p>`);
    }
  }

  // ---------- login / register ----------
  let authMode = 'register';
  function viewAuth() {
    const reg = authMode === 'register';
    return `<div class="login"><div class="flag">🇻🇳</div><h1>Vietnam Trip</h1>
      <p>${reg ? t('regHint') : t('loginHint')}</p>
      <div class="chips" style="justify-content:center">
        <button type="button" class="chip${reg ? ' on' : ''}" data-mode="register">${t('register')}</button>
        <button type="button" class="chip${reg ? '' : ' on'}" data-mode="login">${t('login')}</button>
      </div>
      <form id="authForm">
        ${reg ? `<div class="field"><label>${t('yourName')}</label><input name="name" autocomplete="nickname" required></div>` : ''}
        <div class="field"><label>Email</label><input name="email" type="email" autocomplete="email" autocapitalize="none" required></div>
        <div class="field"><label>${t('password')}</label><input name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="6" required></div>
        <button class="btn primary" style="width:100%">${reg ? t('register') : t('login')}</button>
        <div class="err"></div>
      </form>
      ${reg ? '' : `<p class="sub" style="margin-top:12px">${t('forgotHint')}</p>`}
      <div style="text-align:center;margin-top:12px"><button class="smallbtn" data-lang>中文 / EN</button></div></div>`;
  }

  // ---------- render ----------
  const TABS = [
    { id: 'plan', ico: '🗓️', view: viewPlan, add: () => editPlan() },
    { id: 'money', ico: '💰', view: viewMoney, add: () => editExpense() },
    { id: 'places', ico: '📍', view: viewPlaces, add: () => editPlace() },
    { id: 'list', ico: '✅', view: viewList, add: () => editItem() },
  ];

  function render() {
    const app = $('#app');
    document.documentElement.lang = lang === 'zh' ? 'zh' : 'en';
    if (!session.token) { app.innerHTML = viewAuth(); return bindAuth(); }
    if (!session.me) { app.innerHTML = `<div class="login"><div class="flag">⏳</div><p>${t('waking')}</p></div>`; return; }
    const cur = TABS.find((x) => x.id === tab) || TABS[0];
    const scrollY = window.scrollY;
    app.innerHTML = `
      <header class="top"><h1>${esc(S.settings.tripName || 'Vietnam Trip')}</h1>
        <span class="me">${esc(memberName(session.me))}</span>
        <button class="iconbtn" data-lang>${lang === 'zh' ? 'EN' : '中'}</button>
        <button class="iconbtn" data-settings aria-label="settings">⚙️</button></header>
      ${window.DEMO ? `<div class="demo-banner">${t('demo')}</div>` : ''}
      <div ${window.DEMO ? 'hidden ' : ''}class="sync${syncStatus.kind === 'offline' || syncStatus.kind === 'waking' ? ' warn' : ''}">${esc(syncStatus.text)}</div>
      <main>${cur.view()}</main>
      <button class="fab" aria-label="${t('add')}">+</button>
      <nav class="tabs">${TABS.map((x) => `<button data-tab="${x.id}" class="${x.id === cur.id ? 'on' : ''}"><span class="ico">${x.ico}</span>${t(x.id)}</button>`).join('')}</nav>`;
    window.scrollTo(0, scrollY);
    bindMain(cur);
    if (S.me && S.me.mustChange && !$('.sheet-bg')) openChangePassword(true);
  }

  function bindAuth() {
    const app = $('#app');
    app.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); render(); });
    app.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { authMode = b.dataset.mode; render(); });
    const f = $('#authForm');
    f.onsubmit = async (e) => {
      e.preventDefault();
      const btn = f.querySelector('button.primary');
      btn.disabled = true;
      const slow = setTimeout(() => { $('.err').textContent = t('waking'); }, 3000);
      try {
        const v = (n) => (f.elements[n] ? f.elements[n].value : '');
        const { token } = authMode === 'register'
          ? await API.register(v('name'), v('email'), v('password'))
          : await API.login(v('email'), v('password'));
        session.token = token; store.set('token', token);
        tab = 'plan'; store.set('tab', tab);
        await load();
      } catch (err) {
        $('.err').textContent = err.reason ? t(err.reason) : t('offline');
        btn.disabled = false;
      } finally { clearTimeout(slow); }
    };
  }

  function bindMain(cur) {
    const app = $('#app');
    app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => {
      tab = b.dataset.tab; store.set('tab', tab); render(); window.scrollTo(0, 0);
      if (tab === 'plan') { const el = $('#today'); if (el) el.scrollIntoView({ block: 'start' }); }
    });
    $('.fab').onclick = cur.add;
    $('[data-settings]').onclick = async () => { await load({ quiet: true }); if (session.token && !$('.sheet-bg')) openSettings(); };
    $('[data-lang]').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); setSync(syncStatus.kind); render(); };
    const byId = (id) => S.items.find((i) => i.id === Number(id));
    const editors = { plan: editPlan, money: editExpense, places: editPlace, list: editItem };
    app.querySelectorAll('[data-edit]').forEach((el) => el.onclick = (e) => { if (e.target.closest('a')) return; editors[cur.id](byId(el.dataset.edit)); });
    app.querySelectorAll('[data-filter]').forEach((b) => b.onclick = () => { placeFilter = b.dataset.filter; render(); });
    app.querySelectorAll('[data-visit]').forEach((b) => b.onclick = () => {
      const p = byId(b.dataset.visit);
      p.data.visited = !p.data.visited; render(); // instant feedback
      mutate(() => API.update(p.id, p.data));
    });
    app.querySelectorAll('[data-tick]').forEach((b) => b.onclick = () => {
      const c = byId(b.dataset.tick);
      const who = c.data.owner === 'everyone' ? session.me : c.data.owner;
      const set = new Set(c.data.doneBy || []);
      set.has(who) ? set.delete(who) : set.add(who);
      c.data.doneBy = [...set]; render();
      mutate(() => API.update(c.id, c.data));
    });
  }

  // ---------- boot ----------
  render();
  if (session.token) load();
  setInterval(poll, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
})();
