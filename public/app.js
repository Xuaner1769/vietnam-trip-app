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
      billTotal: '总额', toFill: '待你填', myBills: '我付的单', leftShort: '大家填的加起来还差 {x}', overShort: '大家填的加起来多了 {x}', leftMine: '算我自己的', leftSplit: '平分给大家', leftRecheck: '请大家重新算', redo: '要重新算', redoNote: '{n} 说加起来对不上，请重新看单据算一下', myAmount: '我的金额（自己看单据算，含税）', didntHave: '没吃 / 没份', fillIn: '填入', badNumber: '金额不对', notFilled: '还没填', onlyYours: '你只看得到自己的部分',
      netSum: '合计', youPaidIt: '你付的', hePaidIt: '{n} 付的', heRepaid: '{n} 还了你', iRepaid: '你还了 {n}', saysPaidShort: '说已还你 {x}', givesYou: '要还你', youGive: '你要还', waitAllFilled: '有单还没填完，填好才能还', even: '清了', nBills: '{n} 张单', noBillsYet: '还没有一起的单', howCalc: '怎么算的', signHint: '+ 是 {n} 欠你的，− 是你欠 {n} 的，加起来就是上面的数。',
      paidBack: '已还', mtSettle: '结算', mtBills: '账单', mtMine: '我的花费', iOweTotal: '我要还', owedMeTotal: '我要收', confirmBanner: '有 {n} 笔等你确认收款',
      needConfirm: '等你确认', saysPaid: '{n} 说已经还你了', youPay: '我要还给', youGet: '别人要还我', nothingToPay: '不用还任何人 🎉', nothingToGet: '没有人欠你',
      hideOthers: '收起别人的', daySum: '当天', tempShort: '(暂定)', step1: '花了什么', step2: '谁付 · 跟谁', step3: '怎么分', withWho: '跟谁一起（要分钱的人）',
      changePhoto: '换一张', addPhoto: '拍照 / 选单据照片', back: '上一步', next: '下一步', equalHint: '{n} 人平分，每人 {x}', claimHint: '每个人自己看单据，填自己的金额（含税），填了才算',
      privateHint: '只有你自己看得到，不用分', needTitle: '请填标题', needAmount: '请填金额', needPeople: '至少选一个人', changeMine: '改我的部分',
      plan: '行程', money: '分账', places: '地点', list: '清单',
      day: '第{n}天', planCount: '{n} 个安排', today: '今天', add: '新增', edit: '编辑', save: '保存', cancel: '取消', del: '删除',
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
      loggedInAs: '目前登录：{n}（用户名 {e}）', myName: '我的名字', maxMembers: '人数上限',
      manageMembers: '成员管理', resetPw: '重设密码', remove: '移除', tempPw: '临时密码：',
      tempPwHint: '把这个临时密码发给他，他登录后会被要求设新密码。', adminHint: '只有管理员看得到大家的用户名，也只有管理员能重设密码和移除成员。',
      changePw: '修改密码', currentPw: '目前的密码', newPw: '新密码（至少 6 个字）', newPw2: '再输入一次新密码', pwMismatch: '两次输入的密码不一样',
      mustChange: '管理员帮你重设了密码，请先设一个新密码。',
      register: '注册', login: '登录', username: '用户名（登录用）', usernameHint: '2–20 个字，可用中文、英文、数字，不能有空格', password2: '再输入一次密码', password: '密码（至少 6 个字）',
      regHint: '第一次使用？注册后会自动记住，下次打开不用再登录。', loginHint: '已经注册过？用用户名和密码登录。',
      forgotHint: '忘记密码？请联系 Xuan Er 帮你重设。',
      name_required: '请填名字', bad_username: '用户名要 2–20 个字，只能用中文、英文、数字或 _ . -（不能有空格）', password_short: '密码至少要 6 个字', username_taken: '这个用户名已经有人用了，换一个，或直接登录',
      trip_full: '人数已满，请联系 Xuan Er', bad_login: '用户名或密码不对', too_many_tries: '错太多次了，请 10 分钟后再试',
      bad_password: '目前的密码不对', forgotCur: '忘记目前的密码？请联系 Xuan Er 帮你重设。',
      backup: '备份资料', backupHint: '把所有资料存到手机。免费数据库约 30 天后会过期，旅行结束后记得备份。',
      expAll: '全部资料 (JSON)', expCsv: '账单 (Excel CSV)', admin_only: '只有管理员可以这样做', cannot_delete_self: '不能移除自己',
      enterCode: '专属码，例如 vn-1234', codeHint: '输入 Xuan Er 发给你的专属码', go: '进入', badCode: '这个码不对',
      synced: '已同步 {t}', syncing: '同步中…', offline: '离线中，显示的是上次的资料',
      waking: '服务器唤醒中（约 1 分钟）…', saved: '已保存', failed: '保存失败，请检查网络',
      demo: '预览版：数据只存在这台手机上，不会同步', reset: '重置预览数据',
      newPlan: '新增行程', newExpense: '记一笔', newPlace: '新增地点', newItem: '新增清单项目',
      by: '{u} 改的',
      groupView: '大家', mineView: '我的花费', tonight: '今晚结算', received: '收到了', notReceived: '没收到', iPaid: '我还了',
      waitConfirm: '等{n}确认', waitFor: '等 {n} 填', claimBanner: '有 {n} 张单等你认领', myPart: '我的', claimed: '认领 {a}/{b}',
      payHistory: '已还记录', undo: '撤销', mySpent: '我总共花了', iPaidOut: '我先垫付了', privateSum: '私人', byDay: '每天',
      byCat: '类别', myPrivate: '我的私人开销（只有我看得到）', noPrivate: '还没有私人开销。点 + 选「🔒 私人」就能记',
      expTitleHint: '例如：A 餐厅晚餐 / Grab / 门票', scope: '这笔是', scopeGroup: '大家分', scopePrivate: '私人（只有我看得到）',
      splitMode: '怎么分', modeEqual: '平分', modeClaim: '各点各的（每人自己认领）', receipt: '单据照片', privateTag: '私人',
      whoPays: '每人要付', ate: '吃了', notYet: '还没填', sharedDish: '共享的菜', mineDish: '我吃的',
      factorHint: '服务费 / 税已按比例加进每个人（+{f}%）', tempHint: '有人还没填，金额是暂时的',
      claimMine: '填我的部分', nothingToClaim: '没有要认领的单 👍', noReceipt: '没有单据照片', claimTitle: '认领我吃的',
      didntEat: '我没吃', fillIn: '填入', sharedAdded: '已加入共享的菜', allClaimed: '全部认领完了 🎉', enterAmount: '请先输入金额',
      not_in_bill: '你不在这张单里', only_receiver_confirms: '只有收钱的人可以确认', not_your_payment: '只能记录跟自己有关的还钱', bad_photo: '照片格式不对',
      c_food: '吃', c_transport: '交通', c_hotel: '住宿', c_ticket: '门票', c_shopping: '购物', c_other: '其他',
      devMode: '🧪 测试模式（不用注册）· 我是',
      mineDish_g: '我的部分', sharedDish_g: '大家共用的', didntEat_g: '没有我的份', ate_g: '我的', claimTitle_g: '认领我的部分', sharedAdded_g: '已加入大家共用的', mineDish_ticket: '我的票', didntEat_ticket: '我没参加', didntEat_transport: '我没坐', didntEat_hotel: '我没住',
      nothingForMe: '你没有要还、也没有要收的钱 ✓', showOthers: '看其他人之间的（{n} 笔）', onlyMine: '只看跟我有关的', modeClaimShort: '各自填', nPeople: '{n} 人',
      notDoneYet: '还有单没填完，等大家填好才算得出谁欠谁', settleNote: '没填的人先暂时算剩下的钱，大家填好后金额会自动更新', youNotFilled: '你还没填你的部分', alsoWait: '还有 {n} 也没填', fillNow: '去填',
    },
    en: {
      billTotal: 'Total', toFill: 'To fill in', myBills: 'Bills I paid', leftShort: '{x} short of the total', overShort: '{x} over the total', leftMine: 'Count as mine', leftSplit: 'Split equally', leftRecheck: 'Ask everyone to redo', redo: 'redo', redoNote: '{n} says it doesn\'t add up, please check the receipt again', myAmount: 'My amount (incl. tax, from the receipt)', didntHave: 'Not mine', fillIn: 'Fill in', badNumber: 'Invalid amount', notFilled: 'not filled', onlyYours: 'You only see your own part',
      netSum: 'Net', youPaidIt: 'you paid', hePaidIt: '{n} paid', heRepaid: '{n} paid you back', iRepaid: 'you paid {n} back', saysPaidShort: 'says paid {x}', givesYou: 'owes you', youGive: 'you owe', waitAllFilled: 'a bill isn\'t filled in yet, settle after', even: 'even', nBills: '{n} bills', noBillsYet: 'no shared bills yet', howCalc: 'How it adds up', signHint: '+ is what {n} owes you, − is what you owe {n}; the sum is the number above.',
      paidBack: 'Paid', mtSettle: 'Settle', mtBills: 'Bills', mtMine: 'My spending', iOweTotal: 'I owe', owedMeTotal: 'Owed to me', confirmBanner: '{n} payment(s) to confirm',
      needConfirm: 'Confirm these', saysPaid: '{n} says they paid you', youPay: 'I pay', youGet: 'I get back', nothingToPay: 'You owe nobody 🎉', nothingToGet: 'Nobody owes you',
      hideOthers: 'Hide others', daySum: 'Day', tempShort: '(temp)', step1: 'What', step2: 'Who paid · with whom', step3: 'How to split', withWho: 'Split with',
      changePhoto: 'Change', addPhoto: 'Take / pick receipt photo', back: 'Back', next: 'Next', equalHint: '{n} people, {x} each', claimHint: 'Everyone checks the receipt and enters their own amount (incl. tax)',
      privateHint: 'Only you can see it, no split', needTitle: 'Title needed', needAmount: 'Amount needed', needPeople: 'Pick at least one person', changeMine: 'Change my part',
      plan: 'Plan', money: 'Money', places: 'Places', list: 'Checklist',
      day: 'Day {n}', planCount: '{n} stops', today: 'Today', add: 'Add', edit: 'Edit', save: 'Save', cancel: 'Cancel', del: 'Delete',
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
      loggedInAs: 'Logged in as {n} (username {e})', myName: 'My name', maxMembers: 'Max members',
      manageMembers: 'Members', resetPw: 'Reset password', remove: 'Remove', tempPw: 'Temporary password:',
      tempPwHint: 'Send them this temporary password. They will be asked to set a new one after logging in.', adminHint: 'Only the admin can see usernames, reset passwords and remove members.',
      changePw: 'Change password', currentPw: 'Current password', newPw: 'New password (6+ characters)', newPw2: 'New password again', pwMismatch: 'Passwords do not match',
      mustChange: 'The admin reset your password. Please set a new one first.',
      register: 'Sign up', login: 'Log in', username: 'Username (for logging in)', usernameHint: '2–20 characters: letters, numbers, 中文, no spaces', password2: 'Password again', password: 'Password (6+ characters)',
      regHint: 'First time? After signing up you stay logged in on this phone.', loginHint: 'Already signed up? Log in with your username and password.',
      forgotHint: 'Forgot your password? Ask Xuan Er to reset it.',
      name_required: 'Please enter your name', bad_username: 'Username needs 2–20 letters, numbers or _ . - (no spaces)', password_short: 'Password needs 6+ characters', username_taken: 'That username is taken — pick another or log in',
      trip_full: 'The trip is full — ask Xuan Er', bad_login: 'Wrong username or password', too_many_tries: 'Too many tries — wait 10 minutes',
      bad_password: 'Current password is wrong', forgotCur: 'Forgot your current password? Ask Xuan Er to reset it.',
      backup: 'Backup', backupHint: 'Save everything to your phone. The free database expires after ~30 days, so back up after the trip.',
      expAll: 'Everything (JSON)', expCsv: 'Expenses (Excel CSV)', admin_only: 'Only the admin can do this', cannot_delete_self: 'You cannot remove yourself',
      enterCode: 'Personal code, e.g. vn-1234', codeHint: 'Enter the personal code Xuan Er sent you', go: 'Enter', badCode: 'Wrong code',
      synced: 'Synced {t}', syncing: 'Syncing…', offline: 'Offline — showing last saved data',
      waking: 'Waking up server (~1 min)…', saved: 'Saved', failed: 'Save failed — check connection',
      demo: 'Preview: data stays on this phone only, no syncing', reset: 'Reset preview data',
      newPlan: 'New plan item', newExpense: 'Add expense', newPlace: 'New place', newItem: 'New checklist item',
      by: 'edited by {u}',
      groupView: 'Group', mineView: 'My spending', tonight: 'Settle tonight', received: 'Got it', notReceived: 'Not received', iPaid: 'I paid',
      waitConfirm: 'waiting for {n}', waitFor: 'waiting for {n}', claimBanner: '{n} bill(s) waiting for your part', myPart: 'mine', claimed: 'claimed {a}/{b}',
      payHistory: 'Paid back', undo: 'Undo', mySpent: 'I spent', iPaidOut: 'I paid upfront', privateSum: 'Private', byDay: 'By day',
      byCat: 'By category', myPrivate: 'My private expenses (only I can see)', noPrivate: 'No private expenses yet. Tap + and choose 🔒 Private',
      expTitleHint: 'e.g. Dinner at A / Grab / Tickets', scope: 'This is', scopeGroup: 'Shared with group', scopePrivate: 'Private (only me)',
      splitMode: 'Split', modeEqual: 'Equally', modeClaim: 'Each pays for what they had', receipt: 'Receipt photo', privateTag: 'Private',
      whoPays: 'Each person pays', ate: 'had', notYet: 'not filled yet', sharedDish: 'Shared dish', mineDish: 'What I had',
      factorHint: 'Service charge / tax spread in proportion (+{f}%)', tempHint: 'Someone hasn\'t filled in yet — amounts are temporary',
      claimMine: 'Fill in my part', nothingToClaim: 'Nothing to fill in 👍', noReceipt: 'No receipt photo', claimTitle: 'Fill in what I had',
      didntEat: 'I didn\'t eat', fillIn: 'Save', sharedAdded: 'Shared dish added', allClaimed: 'All done 🎉', enterAmount: 'Enter an amount first',
      not_in_bill: 'You are not on this bill', only_receiver_confirms: 'Only the person receiving can confirm', not_your_payment: 'You can only record your own payments', bad_photo: 'Bad photo',
      c_food: 'Food', c_transport: 'Transport', c_hotel: 'Hotel', c_ticket: 'Tickets', c_shopping: 'Shopping', c_other: 'Other',
      devMode: '🧪 Test mode (no sign-up) · I am',
      mineDish_g: 'My part', sharedDish_g: 'Shared by all', didntEat_g: 'Not mine', ate_g: 'mine', claimTitle_g: 'Fill in my part', sharedAdded_g: 'Shared item added', mineDish_ticket: 'My ticket', didntEat_ticket: 'I didn\'t go', didntEat_transport: 'I didn\'t ride', didntEat_hotel: 'I didn\'t stay',
      nothingForMe: 'Nothing for you to pay or receive ✓', showOthers: 'Show others ({n})', onlyMine: 'Only mine', modeClaimShort: 'Each own', nPeople: '{n} people',
      notDoneYet: 'Some bills are not filled in yet — settle up after everyone fills in', settleNote: 'Whoever hasn\'t filled in temporarily carries the rest; amounts update once everyone fills in', youNotFilled: 'you haven\'t entered your part', alsoWait: '{n} also pending', fillNow: 'Fill in',
    },
  };
  let lang = store.get('lang', 'zh');
  const t = (k, vars = {}) => (I18N[lang][k] ?? I18N.en[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');

  // ---------- utils ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<（）()，。；]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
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
      register: (username, password) => call('POST', '/api/auth/register', { username, password }),
      login: (username, password) => call('POST', '/api/auth/login', { username, password }),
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
      claim: (id, body) => call('POST', `/api/items/${id}/claim`, body),
      leftover: (id, action) => call('POST', `/api/items/${id}/leftover`, { action }),
      uploadPhoto: (data) => call('POST', '/api/photos', { data }),
      photo: async (id) => {
        const res = await fetch('/api/photos/' + id, { headers: { Authorization: 'Bearer ' + session.token } });
        if (!res.ok) throw apiError('http_' + res.status, res.status);
        return URL.createObjectURL(await res.blob());
      },
      devUsers: () => call('GET', '/api/dev/users'),
      devLogin: (id) => call('POST', '/api/dev/login', { id }),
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
      register: (name, password) => {
        name = name.trim(); const username = name.toLowerCase();
        if (!/^[\p{L}\p{N}_.-]{2,20}$/u.test(username)) return no('bad_username', 400);
        if (password.length < 6) return no('password_short', 400);
        if (db.users.some((u) => u.username === username)) return no('username_taken', 409);
        if (db.users.length >= Number(db.settings.maxMembers || 5)) return no('trip_full', 403);
        const u = { id: db.nextUser++, name, username, password, admin: db.users.length === 0, mustChange: false };
        db.users.push(u); commit();
        return ok({ token: newToken(u.id) });
      },
      login: (username, password) => {
        const u = db.users.find((x) => x.username === username.trim().toLowerCase());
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
        members: db.users.map((u) => ({ id: 'u' + u.id, name: u.name, username: u.username, admin: u.admin })), items: db.items })),
      state: authed(() => {
        const m = me();
        const settings = { ...db.settings, members: db.users.map((u) => ({ id: 'u' + u.id, name: u.name, admin: u.admin, ...(m.admin ? { username: u.username } : {}) })) };
        return ok({ rev: db.rev, items: db.items, settings, me: { id: 'u' + m.id, name: m.name, username: m.username, admin: m.admin, mustChange: m.mustChange } });
      }),
      rev: authed(() => ok({ rev: db.rev })),
      add: authed((kind, data) => {
        if (data.private) data.owner = 'u' + me().id;
        if (kind === 'payment') data.status = data.to === 'u' + me().id ? 'confirmed' : 'pending';
        const id = db.nextId++; db.items.push({ id, kind, data, updated_by: me().name }); commit(); return ok({ id }); }),
      update: authed((id, data) => { const it = db.items.find((x) => x.id === id); if (it) { it.data = data; it.updated_by = me().name; } commit(); return ok(); }),
      remove: authed((id) => { db.items = db.items.filter((x) => x.id !== id); commit(); return ok(); }),
      setSetting: authed((key, value) => { db.settings[key] = value; commit(); return ok(); }),
      claim: authed((id, b) => {
        const it = db.items.find((x) => x.id === id); const mine = 'u' + me().id;
        if (!it || !(it.data.splitAmong || []).includes(mine)) return no('not_in_bill', 403);
        if (b.remove) { it.data.claims = { ...(it.data.claims || {}) }; delete it.data.claims[mine]; }
        else it.data.claims = { ...(it.data.claims || {}), [mine]: { amount: b.amount, expr: b.expr } };
        commit(); return ok();
      }),
      leftover: authed((id, action) => {
        const it = db.items.find((x) => x.id === id);
        if (action === 'recheck') { const redo = it.data.splitAmong.filter((x) => x !== it.data.paidBy); it.data.claims = Object.fromEntries(Object.entries(it.data.claims || {}).filter(([k]) => !redo.includes(k))); it.data.recheck = redo; delete it.data.leftover; }
        else it.data.leftover = action;
        commit(); return ok();
      }),
      uploadPhoto: authed((data) => ok({ id: data })),
      photo: (id) => Promise.resolve(id),
      devUsers: () => no('not_found', 404),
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
      if (e.code === 401) { if (await devAutoLogin()) return load(); signOutLocal(); return; }
      setSync('offline');
    } finally { clearTimeout(slow); }
  }

  // 本地测试：自动用测试成员登入，不用注册（正式上线时服务器不会提供这个）
  async function devAutoLogin(id) {
    try {
      const { users } = await API.devUsers();
      const pick = id || store.get('devUser') || users[0].id;
      const { token } = await API.devLogin(users.some((u) => u.id === pick) ? pick : users[0].id);
      session.token = token; store.set('token', token);
      return true;
    } catch { return false; }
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
      } else if (f.type === 'photo') {
        input = `${v ? `<img class="thumb" data-photo="${esc(v)}" alt="" style="margin-bottom:6px">` : ''}<input name="${f.name}" type="file" accept="image/*">`;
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
        else if (f.type === 'photo') out[f.name] = (form.elements[f.name].files || [])[0] || null;
        else out[f.name] = form.elements[f.name].value.trim();
      }
      if (onSave(out) !== false) close();
    };
    document.body.appendChild(bg);
    hydratePhotos(bg);
    const first = bg.querySelector('input:not([type=checkbox]):not([type=file]), textarea');
    if (first && !values[fields[0].name]) setTimeout(() => first.focus(), 250);
  }

  const memberOpts = () => members().map((m) => ({ value: m.id, label: m.name }));
  const cityOpts = () => ['HCMC', 'Phu Quoc', 'Other'].map((c) => ({ value: c, label: c }));
  const catMeta = { food: '🍜', sight: '📍', trip: '🚌', shop: '🛍️', other: '⭐' };

  // ---------- views ----------
  // 行程：时间轴 timeline，一次看一天，顶部日期切换
  let planDay = store.get('planDay', null);
  const PLAN_TAG = /^(早餐|午餐|晚餐|宵夜|日落前|饭后|中午|傍晚)\s*[·:：]\s*/;
  const planKind = (d) => {
    const s = d.title + ' ' + (d.note || '');
    if (/✈️|^飞|飞胡志明|飞富国岛|打道回府/.test(d.title)) return 'flight';
    if (/airbnb|check ?in|check ?out|入住/i.test(d.title)) return 'home';
    if (/早餐|午餐|晚餐|宵夜|coffee|咖啡|phở|pho |米粉|豆花|冰沙|火锅|pizza|bánh|banh|bún|cuisine|螃蟹|法棍|restaurant/i.test(s) && !/教堂|church|market|市场/i.test(d.title)) return 'food';
    if (/洗头|barber/i.test(d.title)) return 'spa';
    if (/^(起床|休息)/.test(d.title)) return 'rest';
    if (/买|mart|shop|center|手信|伴手礼|garmentory|playground|souvenir|maison|lamay|select/i.test(d.title)) return 'shop';
    return 'sight';
  };
  const PLAN_ICO = { flight: '✈️', home: '🏠', food: '🍜', spa: '💆', rest: '😴', shop: '🛍️', sight: '📍' };
  const CITY_ZH = { HCMC: '胡志明', 'Phu Quoc': '富国岛', KL: '吉隆坡', JB: '新山' };
  const cityLabel = (c) => lang === 'zh' ? c.split(/\s*→\s*/).map((x) => CITY_ZH[x] ? `${CITY_ZH[x]}` : x).join(' → ') : c;

  function planDays() {
    const list = items('itinerary').slice().sort((a, b) =>
      (a.data.date + (a.data.time || a.data.sortTime || '00:00')).localeCompare(b.data.date + (b.data.time || b.data.sortTime || '00:00')) || a.id - b.id);
    const days = [];
    for (const it of list) {
      let d = days[days.length - 1];
      if (!d || d.date !== it.data.date) days.push(d = { date: it.data.date, items: [] });
      d.items.push(it);
    }
    return days;
  }
  function curPlanDay(days) {
    const ds = days.map((d) => d.date);
    if (planDay && ds.includes(planDay)) return planDay;
    return ds.includes(todayStr()) ? todayStr() : ds[0];
  }

  function viewPlan() {
    const days = planDays();
    if (!days.length) return `<div class="empty">✈️<br>${t('newPlan')}</div>`;
    const sel = curPlanDay(days);
    const today = todayStr();
    const first = new Date(days[0].date + 'T00:00:00');
    const idx = days.findIndex((d) => d.date === sel);
    const day = days[idx];
    const dt = new Date(sel + 'T00:00:00');
    const n = Math.round((dt - first) / 86400000) + 1;
    const wk = (s) => new Date(s + 'T00:00:00').toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'short' }).replace('周', '');
    const chips = days.map((d) => `<button class="pchip${d.date === sel ? ' on' : ''}${d.date === today ? ' today' : ''}" data-pday="${d.date}">
        <small>${esc(wk(d.date))}</small><b>${Number(d.date.slice(8))}</b></button>`).join('');
    const notes = day.items.filter((i) => /提醒/.test(i.data.title));
    const rows = day.items.filter((i) => !/提醒/.test(i.data.title));
    const cities = [...new Set(day.items.map((i) => i.data.city).filter(Boolean))];
    // where we sleep: latest check-in on or before this day
    const stay = items('itinerary').filter((i) => /check ?in|入住/i.test(i.data.title) && i.data.date <= sel)
      .sort((a, b) => (a.data.date + (a.data.time || '')).localeCompare(b.data.date + (b.data.time || ''))).pop();
    const stayTxt = stay && stay.data.note ? stay.data.note.split(/[,，（(]/)[0].trim() : '';
    const dateTxt = dt.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { month: 'long', day: 'numeric', weekday: 'short' });
    const now = new Date(); const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    let nowId = null;
    if (sel === today) for (const r of rows) if ((r.data.time || r.data.sortTime) && (r.data.time || r.data.sortTime) <= nowHM) nowId = r.id;
    return `<div class="plan">
      <div class="pchips">${chips}</div>
      <section class="phero">
        <div class="plbl">${esc(sel === today ? t('today') : t('day', { n }))} · ${esc([...new Set(cities.flatMap((c) => c.split(/\s*→\s*/)))].map(cityLabel).join(' → '))}</div>
        <h2>${esc(dateTxt)}</h2>
        <div class="pmeta">${stayTxt ? `🏠 ${esc(stayTxt)} · ` : ''}${t('planCount', { n: rows.length })}</div>
      </section>
      ${notes.map((i) => `<div class="pwarn tap" data-edit="${i.id}">⚠️ ${linkify(i.data.note || '')}</div>`).join('')}
      <ol class="ptl">${rows.map((it) => {
        const d = it.data; const k = planKind(d);
        const m = d.title.match(PLAN_TAG);
        const title = d.title.replace(PLAN_TAG, '').replace(/^(✈️|🎆|⚠️)\s*/, '');
        const grab = /坐\s*Grab\s*去/i.test(d.note || '');
        const note = (d.note || '').replace(/[；;，,]?\s*坐\s*Grab\s*去/i, '').replace(/^[；;，,\s]+/, '').trim();
        return `<li class="pk-${k}${it.id === nowId ? ' now' : ''}">
          <div class="pt">${esc(d.time || '')}</div>
          <div class="pdot">${PLAN_ICO[k]}</div>
          <div class="pc tap" data-edit="${it.id}">
            ${m ? `<span class="ptag">${esc(m[1])}</span>` : ''}
            <div class="pti">${esc(title)}</div>
            ${note ? `<div class="pn">${linkify(note)}</div>` : ''}
            ${grab ? `<span class="pgrab">🚕 Grab</span>` : ''}
          </div></li>`;
      }).join('')}</ol>
      <div class="pnav">
        ${idx > 0 ? `<button data-pday="${days[idx - 1].date}">‹ ${esc(fmtDate(days[idx - 1].date))}</button>` : '<span></span>'}
        ${idx < days.length - 1 ? `<button data-pday="${days[idx + 1].date}">${esc(fmtDate(days[idx + 1].date))} ›</button>` : '<span></span>'}
      </div>
    </div>`;
  }

  function editPlan(it) {
    const d = it ? it.data : {};
    openForm({
      title: it ? t('edit') : t('newPlan'),
      values: d,
      fields: [
        { name: 'title', label: t('title'), required: true },
        { name: 'date', label: t('date'), type: 'date', default: d.date || planDay || lastPlanDate() },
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
  // 账单分摊：平分 equal，或各点各的 claim（每人自己认领，服务费/税按比例放大）
  const EXP_CAT = { food: '🍜', transport: '🚕', hotel: '🏨', ticket: '🎟️', shopping: '🛍️', other: '⭐' };
  let moneyTab = store.get('moneyTab', 'settle');
  let showAllSettle = false;

  // 平分：系统直接算。各自填：每个人自己看单据填自己的金额，填了才算；系统不放大、不帮忙分
  function shareInfo(e) {
    const d = e.data;
    const T = Number(d.amount) || 0;
    if (d.private) return { shares: { [d.owner]: T }, pending: [], complete: true, left: 0 };
    const split = (d.splitAmong || []).filter((id) => members().some((m) => m.id === id));
    const shares = {};
    if (!split.length) return { shares, pending: [], complete: true, left: 0 };
    if (d.mode !== 'claim') { for (const id of split) shares[id] = T / split.length; return { shares, pending: [], complete: true, left: 0 }; }
    const claims = d.claims || {};
    const filled = d.filled || split.filter((id) => claims[id]);
    const pending = split.filter((id) => !filled.includes(id));
    for (const id of split) if (claims[id]) shares[id] = (Number(claims[id].amount) || 0) + (Number(d.extraEach) || 0);
    // 差额只有付钱的人算得出来（只有他看得到大家填的）
    let left = 0;
    if (d.paidBy === session.me && !pending.length) {
      left = T - split.reduce((a, id) => a + (Number((claims[id] || {}).amount) || 0), 0);
      if (Math.abs(left) < 1) left = 0;
    }
    return { shares, pending, complete: !pending.length, left };
  }

  // 吃饭用「我吃的 / 共享的菜」，其他类型（门票、交通…）用「我的部分 / 大家共用的」
  const tw = (key, e) => {
    const c = (e && e.data.category) || 'food';
    if (c === 'food') return t(key);
    const k = `${key}_${c}`;
    return I18N[lang][k] || I18N.en[k] ? t(k) : t(key + '_g');
  };
  const groupExpenses = () => items('expense').filter((e) => !e.data.private);
  const payments = () => items('payment');
  // 还钱记录用 ₫ 存（旧的是 RM），这样改汇率也不会出现零头
  const payMYR = (p) => toMYR(Number(p.data.amount) || 0, p.data.currency || 'MYR');
  const payVND = (p) => (p.data.currency === 'VND' ? Number(p.data.amount) || 0 : (Number(p.data.amount) || 0) * rate());
  const needsMyClaim = () => groupExpenses().filter((e) => e.data.mode === 'claim'
    && (e.data.splitAmong || []).includes(session.me) && !(e.data.claims || {})[session.me])
    .sort((a, b) => (a.data.date || '').localeCompare(b.data.date || ''));

  function balances() {
    const bal = Object.fromEntries(members().map((m) => [m.id, 0]));
    let total = 0;
    for (const e of groupExpenses()) {
      if (!(e.data.paidBy in bal)) continue;
      const { shares } = shareInfo(e);
      if (!Object.keys(shares).length) continue;
      const amt = toMYR(Number(e.data.amount) || 0, e.data.currency);
      total += amt;
      bal[e.data.paidBy] += amt;
      for (const [id, v] of Object.entries(shares)) if (id in bal) bal[id] -= toMYR(v, e.data.currency);
    }
    for (const p of payments()) {
      if (p.data.status !== 'confirmed' || !(p.data.from in bal) || !(p.data.to in bal)) continue;
      bal[p.data.from] += payMYR(p);
      bal[p.data.to] -= payMYR(p);
    }
    return { bal, total };
  }
  // 谁付的就还给谁：每笔账单里，没付钱的人欠付钱的人；同一对人互相欠的会抵消
  function settlements() {
    const ids = new Set(members().map((m) => m.id));
    const owe = {}; // owe[from|to] = MYR
    const parts = {}; // parts[from|to] = [{ title, v }]：是哪几张账单
    const add = (from, to, v, title, pay, id) => {
      if (from === to || !ids.has(from) || !ids.has(to)) return;
      const k = from + '|' + to;
      owe[k] = (owe[k] || 0) + v;
      if (v >= 0.005) (parts[k] = parts[k] || []).push({ title, v, pay, id });
    };
    for (const e of groupExpenses()) {
      if (!(Number(e.data.amount) > 0)) continue;
      for (const [id, v] of Object.entries(shareInfo(e).shares)) add(id, e.data.paidBy, toMYR(v, e.data.currency), (EXP_CAT[e.data.category] || '⭐') + ' ' + e.data.title, false, e.id);
    }
    for (const p of payments()) {
      if (p.data.status === 'confirmed') add(p.data.to, p.data.from, payMYR(p), fmtDate(p.data.date), true);
    }
    const out = [], seen = new Set();
    for (const key of Object.keys(owe)) {
      const [a, b] = key.split('|');
      const pair = [a, b].sort().join('|');
      if (seen.has(pair)) continue; seen.add(pair);
      const net = (owe[a + '|' + b] || 0) - (owe[b + '|' + a] || 0);
      const why = (f, t2) => [...(parts[f + '|' + t2] || []), ...(parts[t2 + '|' + f] || []).map((x) => ({ ...x, v: -x.v }))];
      if (net >= 0.01) out.push({ from: a, to: b, amt: net, parts: why(a, b) });
      else if (net <= -0.01) out.push({ from: b, to: a, amt: -net, parts: why(b, a) });
    }
    return out.sort((x, y) => y.amt - x.amt);
  }
  const both = (myr) => `${rm(myr)} <span class="sub">≈ ${vnd(myr * rate())}</span>`;

  // ================= 分账页（重做版）=================
  // 上面「我的状态」卡，下面 3 个小页：结算 / 账单 / 我的花费
  function viewMoney() {
    const pend = payments().filter((p) => p.data.status === 'pending');
    const nets = members().filter((m) => m.id !== session.me).map((m) => ledgerWith(m.id).net);
    const iOwe = Math.abs(nets.filter((v) => v < 0).reduce((a, v) => a + v, 0));
    const owedMe = nets.filter((v) => v > 0).reduce((a, v) => a + v, 0);
    const tabs = [['settle', '💸 ' + t('mtSettle')], ['bills', '🧾 ' + t('mtBills')], ['mine', '🙋 ' + t('mtMine')]];
    return `
      <div class="st-boxes">
        <div class="st-box pay${iOwe > 0.005 ? '' : ' zero'}"><div class="l">💸 ${t('iOweTotal')}</div><div class="v">${vnd(iOwe * rate())}</div><div class="s">≈ ${rm(iOwe)}</div></div>
        <div class="st-box get${owedMe > 0.005 ? '' : ' zero'}"><div class="l">💰 ${t('owedMeTotal')}</div><div class="v">${vnd(owedMe * rate())}</div><div class="s">≈ ${rm(owedMe)}</div></div>
      </div>
      <div class="seg">${tabs.map(([k, l]) => `<button data-mtab="${k}" class="${moneyTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${moneyTab === 'bills' ? viewBills() : moneyTab === 'mine' ? viewMine() : viewSettle()}`;
  }

  // 我跟某个人之间：每张单 + 已还的钱。正数 = 他欠我
  function ledgerWith(o) {
    const me = session.me, rows = [];
    let temp = false;
    for (const e of groupExpenses()) {
      if (!(Number(e.data.amount) > 0)) continue;
      const sh = shareInfo(e).shares;
      const icon = EXP_CAT[e.data.category] || '⭐';
      const tmp = '';
      if (e.data.paidBy === me && sh[o] > 0) rows.push({ id: e.id, label: `${icon} ${e.data.title}`, who: t('youPaidIt') + tmp, v: toMYR(sh[o], e.data.currency), date: e.data.date });
      if (e.data.paidBy === o && sh[me] > 0) rows.push({ id: e.id, label: `${icon} ${e.data.title}`, who: t('hePaidIt', { n: memberName(o) }) + tmp, v: -toMYR(sh[me], e.data.currency), date: e.data.date });
    }
    for (const p of payments()) {
      if (p.data.status !== 'confirmed') continue;
      if (p.data.from === o && p.data.to === me) rows.push({ pay: p, label: '✅ ' + t('heRepaid', { n: memberName(o) }), v: -payMYR(p), date: p.data.date });
      if (p.data.from === me && p.data.to === o) rows.push({ pay: p, label: '✅ ' + t('iRepaid', { n: memberName(o) }), v: payMYR(p), date: p.data.date });
    }
    rows.sort((x, y) => (!!x.pay - !!y.pay) || (x.date || '').localeCompare(y.date || ''));
    let net = rows.reduce((a2, r) => a2 + r.v, 0);
    if (Math.abs(net) < 0.01) net = 0;
    const pend = payments().find((p) => p.data.status === 'pending' && ((p.data.from === o && p.data.to === me) || (p.data.from === me && p.data.to === o)));
    return { rows, net, pend, temp };
  }

  // 一个人一格：他要给你（绿）/ 你要给他（红）/ 清了（灰）
  function personAction(o, L) {
    const me = session.me;
    if (L.pend && L.pend.data.to === me) return `<div class="tile-note">⏳ ${t('saysPaidShort', { x: vnd(payVND(L.pend)) })}</div>
      <div class="tile-btns"><button class="smallbtn primary" data-pay-ok="${L.pend.id}">✓ ${t('received')}</button><button class="smallbtn" data-pay-no="${L.pend.id}">${t('notReceived')}</button></div>`;
    if (L.pend) return `<div class="tile-note">⏳ ${t('waitConfirm', { n: esc(memberName(o)) })}</div>`;
    if (L.net > 0) return `<div class="tile-btns"><button class="smallbtn primary" data-pay="${o}|${me}|${Math.round(L.net * rate())}">✓ ${t('received')}</button></div>`;
    if (L.net < 0) return `<div class="tile-btns"><button class="smallbtn" data-pay="${me}|${o}|${Math.round(-L.net * rate())}">💸 ${t('iPaid')}</button></div>`;
    return '';
  }
  const tileLbl = (o, L) => (L.net > 0 ? t('givesYou') : L.net < 0 ? t('youGive')
    : L.rows.length ? '✅ ' + t('even') : t('noBillsYet'));
  const tileAmt = (L) => (L.net ? `<div class="tile-amt">${vnd(Math.abs(L.net) * rate())}${L.temp ? ` <span class="tmp">${t('tempShort')}</span>` : ''}</div><div class="sub">≈ ${rm(Math.abs(L.net))}</div>` : '');
  function viewSettle() {
    const toFill = needsMyClaim();
    const mineBills = groupExpenses().filter((e) => e.data.mode === 'claim' && e.data.paidBy === session.me);
    const alerts = [];
    for (const e of mineBills) {
      const info = shareInfo(e);
      const ttl = `<b>${EXP_CAT[e.data.category] || '⭐'} ${esc(e.data.title)}</b>`;
      if (info.pending.length) {
        const who = info.pending.filter((id) => id !== session.me);
        if (who.length) alerts.push(`<div class="lrow"><span class="grow">${ttl}<br><span class="sub">⏳ ${t('waitFor', { n: who.map(memberName).map(esc).join('、') })}</span></span></div>`);
      } else if (info.left > 0 && !e.data.leftover) {
        alerts.push(`<div class="lrow col">${ttl}<span class="sub">⚠️ ${t('leftShort', { x: fmtMoney(info.left, e.data.currency) })}</span>
          <div class="tile-btns"><button class="smallbtn" data-left="${e.id}|mine">🙋 ${t('leftMine')}</button><button class="smallbtn" data-left="${e.id}|split">➗ ${t('leftSplit')}</button><button class="smallbtn" data-left="${e.id}|recheck">🔁 ${t('leftRecheck')}</button></div></div>`);
      } else if (info.left < 0) {
        alerts.push(`<div class="lrow col">${ttl}<span class="sub">⚠️ ${t('overShort', { x: fmtMoney(-info.left, e.data.currency) })}</span>
          <div class="tile-btns"><button class="smallbtn" data-left="${e.id}|recheck">🔁 ${t('leftRecheck')}</button></div></div>`);
      }
    }
    const others = members().filter((m) => m.id !== session.me);
    return `
      ${toFill.length ? `<div class="section-h">✍️ ${t('toFill')}</div><div class="card">${toFill.map((e) => `<div class="lrow tap" data-fill="${e.id}">
          <span class="grow"><b>${EXP_CAT[e.data.category] || '⭐'} ${esc(e.data.title)}</b><br>
          <span class="sub">${e.data.paidBy === session.me ? t('youPaidIt') : t('hePaidIt', { n: esc(memberName(e.data.paidBy)) })} · ${fmtMoney(e.data.amount, e.data.currency)}${(e.data.recheck || []).includes(session.me) ? ' · 🔁 ' + t('redo') : ''}</span></span>
          <span class="chev">›</span></div>`).join('')}</div>` : ''}
      ${alerts.length ? `<div class="section-h">🧾 ${t('myBills')}</div><div class="card">${alerts.join('')}</div>` : ''}
      <div class="tiles" style="margin-top:12px">${others.map((m) => {
        const L = ledgerWith(m.id);
        const cls = L.net > 0 ? 'get' : L.net < 0 ? 'pay' : 'even';
        const bills = L.rows.filter((r) => !r.pay).length;
        return `<div class="tile ${cls}" data-person="${esc(m.id)}">
          <div class="tile-name">👤 ${esc(m.name)}</div>
          <div class="tile-lbl">${tileLbl(m.id, L)}</div>
          ${tileAmt(L)}
          ${bills ? `<div class="tile-more">${t('nBills', { n: bills })} ▸</div>` : ''}
          ${personAction(m.id, L)}
        </div>`;
      }).join('')}</div>`;
  }

  // 点格子：看跟这个人之间的每一张单
  function openPerson(o) {
    const L = ledgerWith(o);
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    const amt = (v) => `${v < 0 ? '−' : '+'}${vnd(Math.abs(v) * rate())}`;
    bg.innerHTML = `<div class="sheet">
      <div class="row"><h2 class="grow" style="margin:0">👤 ${esc(memberName(o))}</h2><button type="button" class="iconbtn dark" data-x="close">✕</button></div>
      <div class="tile big ${L.net > 0 ? 'get' : L.net < 0 ? 'pay' : 'even'}">
        <div class="tile-lbl">${tileLbl(o, L)}</div>
        ${tileAmt(L)}
        ${personAction(o, L)}
      </div>
      <div class="section-h">🧾 ${t('howCalc')}</div>
      <div class="card">${L.rows.length ? L.rows.map((r) => `<div class="lrow${r.id ? ' tap' : ''}"${r.id ? ` data-open="${r.id}"` : ''}>
          <span class="grow"><b>${esc(r.label)}</b><br><span class="sub">${esc(fmtDate(r.date))}${r.who ? ' · ' + esc(r.who) : ''}</span></span>
          <span class="amt ${r.v > 0 ? 'pos' : 'neg'}">${amt(r.v)}</span>
          ${r.pay && r.pay.data.to === session.me ? `<button type="button" class="smallbtn" data-undo="${r.pay.id}">${t('undo')}</button>` : ''}</div>`).join('')
        + `<div class="lrow total"><span class="grow"><b>${t('netSum')}</b></span><span class="amt"><b>${amt(L.net)}</b></span></div>`
        : `<div class="sub center">${t('noBillsYet')}</div>`}</div>
      <div class="sub" style="margin-top:6px">${t('signHint', { n: esc(memberName(o)) })}</div>
    </div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', (ev) => { if (ev.target === bg) close(); });
    bg.querySelector('[data-x=close]').onclick = close;
    bg.querySelectorAll('[data-open]').forEach((el) => el.onclick = () => { const e = S.items.find((i) => i.id === Number(el.dataset.open)); if (e) { close(); viewExpense(e); } });
    bg.querySelectorAll('[data-pay]').forEach((b) => b.onclick = () => { close(); const [f, to, a2] = b.dataset.pay.split('|'); recordPayment(f, to, a2); });
    bg.querySelectorAll('[data-pay-ok]').forEach((b) => b.onclick = () => { close(); const p = S.items.find((i) => i.id === Number(b.dataset.payOk)); mutate(() => API.update(p.id, { ...p.data, status: 'confirmed' })); });
    bg.querySelectorAll('[data-pay-no]').forEach((b) => b.onclick = () => { close(); mutate(() => API.remove(Number(b.dataset.payNo))); });
    bg.querySelectorAll('[data-undo]').forEach((b) => b.onclick = () => {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = t('confirmDel'); return; }
      close(); mutate(() => API.remove(Number(b.dataset.undo)));
    });
  }

  // 账单：按日期分组，新的在上面
  function viewBills() {
    const list = groupExpenses().slice().sort((a, b) => (b.data.date || '').localeCompare(a.data.date || '') || b.id - a.id);
    if (!list.length) return `<div class="empty">${t('noExpenses')}</div>`;
    const days = [];
    for (const e of list) {
      let d = days[days.length - 1];
      if (!d || d.date !== e.data.date) days.push(d = { date: e.data.date, items: [] });
      d.items.push(e);
    }
    return days.map((d) => {
      const sum = d.items.reduce((a, e) => a + toMYR(Number(e.data.amount) || 0, e.data.currency), 0);
      return `<div class="day-h"><span class="d">${esc(fmtDate(d.date))}</span><span class="c">${t('daySum')} ${rm(sum)}</span></div>${d.items.map(expenseCard).join('')}`;
    }).join('');
  }

  function expenseCard(e) {
    const info = shareInfo(e);
    const d = e.data;
    const n = (d.splitAmong || []).length || 1;
    const myShare = info.shares[session.me];
    const claimed = d.mode === 'claim' ? n - info.pending.length : 0;
    return `<div class="card tap bill" data-view="${e.id}">
      <div class="row">
        ${d.receipt ? `<img class="thumb" data-photo="${d.receipt}" alt="">` : `<div class="emoji">${EXP_CAT[d.category] || '⭐'}</div>`}
        <div class="grow"><div class="title">${esc(d.title)}</div>
          <div class="tags"><span class="tag">${EXP_CAT[d.category] || '⭐'} ${t('c_' + (d.category || 'other'))}</span>${d.private ? `<span class="tag">🔒 ${t('privateTag')}</span>`
            : `<span class="tag">${d.mode === 'claim' ? `🧾 ${t('modeClaimShort')} ${claimed}/${n}` : `➗ ${t('modeEqual')} · ${t('nPeople', { n })}`}</span>`}</div></div>
        <div class="amt"><div class="big">${fmtMoney(d.amount, d.currency)}</div>
          ${d.currency === 'VND' ? `<div class="sub">≈ ${rm(toMYR(d.amount, 'VND'))}</div>` : ''}</div>
      </div>
      <div class="bill-foot"><span>${d.private ? '' : `💳 ${esc(memberName(d.paidBy))} ${t('paid')}`}</span>
        ${!d.private && myShare != null ? `<span>${t('myPart')}：<b>${fmtMoney(myShare, d.currency)}</b></span>` : !d.private && (d.splitAmong || []).includes(session.me) ? `<span>✍️ ${t('notFilled')}</span>` : ''}</div>
    </div>`;
  }

  // 我的花费：我应付的部分（不是我垫付的），统一换成 MYR
  function viewMine() {
    const rows = [];
    let paidOut = 0;
    for (const e of items('expense')) {
      const s = shareInfo(e).shares[session.me];
      if (!e.data.private && e.data.paidBy === session.me) paidOut += toMYR(Number(e.data.amount) || 0, e.data.currency);
      if (s == null || (e.data.private && e.data.owner !== session.me)) continue;
      rows.push({ e, myr: toMYR(s, e.data.currency) });
    }
    const total = rows.reduce((s, r) => s + r.myr, 0);
    const priv = rows.filter((r) => r.e.data.private).reduce((s, r) => s + r.myr, 0);
    const byDay = {}, byCat = {};
    for (const r of rows) {
      byDay[r.e.data.date] = (byDay[r.e.data.date] || 0) + r.myr;
      const c = r.e.data.category || 'other';
      byCat[c] = (byCat[c] || 0) + r.myr;
    }
    const days = Object.keys(byDay).sort();
    const maxDay = Math.max(1, ...Object.values(byDay));
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const mineList = items('expense').filter((e) => e.data.private && e.data.owner === session.me)
      .sort((a, b) => (b.data.date || '').localeCompare(a.data.date || '') || b.id - a.id);
    return `
      <div class="summary">
        <div class="stat"><div class="l">${t('mySpent')}</div><div class="v">${rm(total)}</div><div class="l">≈ ${vnd(total * rate())}</div></div>
        <div class="stat"><div class="l">${t('iPaidOut')}</div><div class="v">${rm(paidOut)}</div><div class="l">${t('privateSum')} ${rm(priv)}</div></div>
      </div>
      ${rows.length ? `
      <div class="section-h">📅 ${t('byDay')}</div>
      <div class="card">${days.map((d) => `<div class="bar-row"><span class="bl">${esc(fmtDate(d))}</span>
        <span class="bar"><span style="width:${(byDay[d] / maxDay * 100).toFixed(1)}%"></span></span><span class="bv">${rm(byDay[d])}</span></div>`).join('')}</div>
      <div class="section-h">🏷️ ${t('byCat')}</div>
      <div class="card">${cats.map(([c, v]) => `<div class="bar-row"><span class="bl">${EXP_CAT[c] || '⭐'} ${t('c_' + c)}</span>
        <span class="bar"><span style="width:${(v / total * 100).toFixed(1)}%"></span></span><span class="bv">${rm(v)}</span></div>`).join('')}</div>` : ''}
      <div class="section-h">🔒 ${t('myPrivate')}</div>
      ${mineList.length ? mineList.map(expenseCard).join('') : `<div class="empty">${t('noPrivate')}</div>`}`;
  }

  // ---------- 记一笔：3 步 ----------
  function editExpense(e, preset = {}) {
    const src = e ? e.data : preset;
    const draft = {
      title: src.title || '', amount: Number(src.amount) > 0 ? src.amount : '', currency: src.currency || 'VND',
      category: src.category || 'food', paidBy: src.paidBy || session.me,
      splitAmong: src.splitAmong && src.splitAmong.length ? [...src.splitAmong] : members().map((m) => m.id),
      mode: src.private ? 'private' : (src.mode || 'claim'), date: src.date || todayStr(),
      receipt: src.receipt || null, file: null, modeTouched: !!e,
    };
    let step = 1;
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', (ev) => { if (ev.target === bg) close(); });
    const people = (name, sel, multi) => `<div class="pick">${members().map((m) => `<button type="button" class="pk${(multi ? sel.includes(m.id) : sel === m.id) ? ' on' : ''}" data-${name}="${esc(m.id)}">${esc(m.name)}${m.id === session.me ? `（${t('you')}）` : ''}</button>`).join('')}</div>`;
    const draw = () => {
      const steps = `<div class="steps">${[1, 2, 3].map((i) => `<span class="${i === step ? 'on' : i < step ? 'done' : ''}">${i}</span>`).join('')}</div>`;
      let body = '';
      if (step === 1) {
        body = `<h2>${e ? t('edit') : t('newExpense')} · ${t('step1')}</h2>
          <div class="field"><label>${t('title')}</label><input name="title" value="${esc(draft.title)}" placeholder="${t('expTitleHint')}"></div>
          <div class="field"><label>${t('amount')}</label><div class="row" style="gap:8px">
            <input name="amount" inputmode="decimal" value="${esc(draft.amount)}" placeholder="0" style="flex:1">
            <div class="seg small" style="margin:0;width:120px">${['VND', 'MYR'].map((c) => `<button type="button" data-cur="${c}" class="${draft.currency === c ? 'on' : ''}">${c === 'VND' ? '₫' : 'RM'}</button>`).join('')}</div></div></div>
          <div class="field"><label>${t('category')}</label><div class="cats">${Object.keys(EXP_CAT).map((k) => `<button type="button" data-cat="${k}" class="${draft.category === k ? 'on' : ''}"><span>${EXP_CAT[k]}</span>${t('c_' + k)}</button>`).join('')}</div></div>
          <div class="field"><label>📷 ${t('receipt')}</label>
            <label class="photo-pick">${draft.file ? '✓ ' + esc(draft.file.name) : draft.receipt ? `<img class="thumb" data-photo="${esc(draft.receipt)}" alt=""> ${t('changePhoto')}` : t('addPhoto')}<input type="file" name="file" accept="image/*" hidden></label></div>`;
      } else if (step === 2) {
        body = `<h2>${t('step2')}</h2>
          <div class="field"><label>💳 ${t('paidBy')}</label>${people('payer', draft.paidBy, false)}</div>
          <div class="field"><label>👥 ${t('withWho')}</label>${people('with', draft.splitAmong, true)}</div>
          <div class="field"><label>${t('date')}</label><input name="date" type="date" value="${esc(draft.date)}"></div>`;
      } else {
        const n = draft.splitAmong.length || 1;
        const each = Number(draft.amount) / n;
        body = `<h2>${t('step3')}</h2>
          <div class="modes">
            <button type="button" data-mode="equal" class="${draft.mode === 'equal' ? 'on' : ''}"><b>➗ ${t('modeEqual')}</b><span>${t('equalHint', { n, x: fmtMoney(each, draft.currency) })}</span></button>
            <button type="button" data-mode="claim" class="${draft.mode === 'claim' ? 'on' : ''}"><b>🧾 ${t('modeClaimShort')}</b><span>${t('claimHint')}</span></button>
            <button type="button" data-mode="private" class="${draft.mode === 'private' ? 'on' : ''}"><b>🔒 ${t('privateTag')}</b><span>${t('privateHint')}</span></button>
          </div>`;
      }
      bg.innerHTML = `<div class="sheet">${steps}${body}
        <div class="actions">
          ${step > 1 ? `<button type="button" class="btn ghost" data-nav="back">← ${t('back')}</button>` : `<button type="button" class="btn ghost" data-nav="cancel">${t('cancel')}</button>`}
          <button type="button" class="btn primary" data-nav="next">${step < 3 ? t('next') + ' →' : '✓ ' + t('save')}</button>
        </div></div>`;
      hydratePhotos(bg);
      const $b = (s) => bg.querySelector(s);
      const grab = () => {
        if ($b('[name=title]')) draft.title = $b('[name=title]').value.trim();
        if ($b('[name=amount]')) draft.amount = $b('[name=amount]').value.replace(/[,\s]/g, '');
        if ($b('[name=date]')) draft.date = $b('[name=date]').value || todayStr();
      };
      bg.querySelectorAll('[data-cur]').forEach((b) => b.onclick = () => { grab(); draft.currency = b.dataset.cur; draw(); });
      bg.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => {
        grab(); draft.category = b.dataset.cat;
        if (!draft.modeTouched) draft.mode = draft.category === 'food' ? 'claim' : 'equal'; // 吃饭建议各点各的，其他建议平分
        draw();
      });
      const fileIn = $b('[name=file]');
      if (fileIn) fileIn.onchange = () => { grab(); draft.file = fileIn.files[0] || null; draw(); };
      bg.querySelectorAll('[data-payer]').forEach((b) => b.onclick = () => { grab(); draft.paidBy = b.dataset.payer; draw(); });
      bg.querySelectorAll('[data-with]').forEach((b) => b.onclick = () => {
        grab(); const id = b.dataset.with;
        draft.splitAmong = draft.splitAmong.includes(id) ? draft.splitAmong.filter((x) => x !== id) : [...draft.splitAmong, id];
        draw();
      });
      bg.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { draft.mode = b.dataset.mode; draft.modeTouched = true; draw(); });
      $b('[data-nav=next]').onclick = () => {
        grab();
        if (step === 1) {
          if (!draft.title) return toast('⚠️ ' + t('needTitle'));
          if (!(Number(draft.amount) > 0)) return toast('⚠️ ' + t('needAmount'));
          step = 2; return draw();
        }
        if (step === 2) {
          if (!draft.splitAmong.length) return toast('⚠️ ' + t('needPeople'));
          step = 3; return draw();
        }
        save();
      };
      const back = $b('[data-nav=back]');
      if (back) back.onclick = () => { grab(); step--; draw(); };
      const cancel = $b('[data-nav=cancel]');
      if (cancel) cancel.onclick = close;
      const first = $b('[name=title]');
      if (first && !draft.title) setTimeout(() => first.focus(), 200);
    };
    const save = () => {
      const priv = draft.mode === 'private';
      const out = { ...(e ? e.data : {}), title: draft.title, amount: Number(draft.amount), currency: draft.currency, category: draft.category, date: draft.date };
      if (priv) Object.assign(out, { private: true, paidBy: session.me, splitAmong: [session.me], mode: 'equal' });
      else Object.assign(out, { private: false, paidBy: draft.paidBy, splitAmong: draft.splitAmong, mode: draft.mode });
      close();
      mutate(async () => {
        if (draft.file) out.receipt = await uploadReceipt(draft.file);
        return e ? API.update(e.id, out) : API.add('expense', out);
      });
    };
    draw();
  }

  // ---------- 账单详情：先看，再决定要不要编辑 ----------
  function viewExpense(e) {
    const info = shareInfo(e);
    const d = e.data;
    const cur = d.currency;
    const n = (d.splitAmong || []).length || 1;
    const canEdit = d.private || d.paidBy === session.me || d.createdBy === session.me;
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet">
      <div class="row"><h2 class="grow" style="margin:0">${esc(d.title)}</h2><button type="button" class="iconbtn dark" data-x="close">✕</button></div>
      <div class="detail-amt">${fmtMoney(d.amount, cur)} ${cur === 'VND' ? `<span class="sub">≈ ${rm(toMYR(d.amount, 'VND'))}</span>` : ''}</div>
      <div class="kv">
        <div><span>${t('category')}</span><b>${EXP_CAT[d.category] || '⭐'} ${t('c_' + (d.category || 'other'))}</b></div>
        <div><span>${t('splitMode')}</span><b>${d.private ? '🔒 ' + t('privateTag') : d.mode === 'claim' ? '🧾 ' + t('modeClaimShort') : '➗ ' + t('modeEqual') + ' · ' + t('nPeople', { n })}</b></div>
        ${d.private ? '' : `<div><span>${t('paidBy')}</span><b>💳 ${esc(memberName(d.paidBy))}</b></div>`}
        <div><span>${t('date')}</span><b>${esc(fmtDate(d.date))}</b></div>
      </div>
      ${d.receipt ? `<img class="receipt-big" data-photo="${d.receipt}" data-zoom="${d.receipt}" alt="">` : ''}
      ${d.private ? '' : `<div class="section-h">${t('whoPays')}</div><div class="card">
        ${(d.splitAmong || []).filter((id) => id in info.shares || d.paidBy === session.me || id === session.me).map((id) => `<div class="settle"><b>${esc(memberName(id))}${id === session.me ? `（${t('you')}）` : ''}</b>
            <span class="grow"></span><span class="amt">${id in info.shares ? fmtMoney(info.shares[id], cur) : '⏳ ' + t('notYet')}</span></div>`).join('')}
        ${d.mode === 'claim' && d.paidBy !== session.me ? `<div class="sub" style="margin-top:6px">🔒 ${t('onlyYours')}</div>` : ''}
        ${d.mode === 'claim' && d.paidBy === session.me && info.left ? `<div class="sub" style="margin-top:6px">⚠️ ${info.left > 0 ? t('leftShort', { x: fmtMoney(info.left, cur) }) : t('overShort', { x: fmtMoney(-info.left, cur) })}${d.leftover ? ' · ' + t(d.leftover === 'split' ? 'leftSplit' : 'leftMine') : ''}</div>` : ''}
      </div>`}
      <div class="actions" style="flex-wrap:wrap">
        ${!d.private && d.mode === 'claim' && (d.splitAmong || []).includes(session.me) ? `<button type="button" class="btn primary" style="flex-basis:100%" data-x="claim">✍️ ${(d.claims || {})[session.me] ? t('changeMine') : t('claimMine')}</button>` : ''}
        ${canEdit || (S.me && S.me.admin) ? `<button type="button" class="btn danger" data-x="del">🗑 ${t('del')}</button>` : ''}
        ${canEdit ? `<button type="button" class="btn ghost" data-x="edit">✏️ ${t('edit')}</button>` : ''}
      </div></div>`;
    document.body.appendChild(bg);
    hydratePhotos(bg);
    const close = () => bg.remove();
    const $b = (s) => bg.querySelector(s);
    bg.addEventListener('click', (ev) => { if (ev.target === bg) close(); });
    $b('[data-x=close]').onclick = close;
    const ed = $b('[data-x=edit]');
    if (ed) ed.onclick = () => { close(); editExpense(e); };
    const del = $b('[data-x=del]');
    if (del) del.onclick = () => {
      if (del.dataset.armed) { close(); mutate(() => API.remove(e.id)); return; }
      del.dataset.armed = '1'; del.textContent = t('confirmDel');
      setTimeout(() => { del.dataset.armed = ''; del.textContent = '🗑 ' + t('del'); }, 3000);
    };
    const cl = $b('[data-x=claim]');
    if (cl) cl.onclick = () => { close(); openClaim([e.id]); };
    bg.querySelectorAll('[data-zoom]').forEach((b) => b.onclick = () => openPhoto(b.dataset.zoom));
  }

  function recordPayment(from, to, amount) {
    mutate(() => API.add('payment', { from, to, amount: Math.round(Number(amount)), currency: 'VND', date: todayStr() }));
  }

  // ---------- receipts (photos) ----------
  // 手机上先压缩：最长边 1600px，JPEG 质量 0.72，大约 150–300KB
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }
  async function uploadReceipt(file) {
    const data = await compressImage(file);
    return (await API.uploadPhoto(data)).id;
  }
  const photoCache = new Map();
  function hydratePhotos(root = document) {
    root.querySelectorAll('img[data-photo]').forEach((img) => {
      const id = img.dataset.photo;
      if (photoCache.has(id)) { img.src = photoCache.get(id); return; }
      API.photo(id).then((src) => { photoCache.set(id, src); document.querySelectorAll(`img[data-photo="${CSS.escape(id)}"]`).forEach((x) => { x.src = src; }); }).catch(() => {});
    });
  }
  function openPhoto(id) {
    const bg = document.createElement('div');
    bg.className = 'photo-bg';
    bg.innerHTML = `<img data-photo="${esc(id)}" alt=""><button class="iconbtn close">✕</button>`;
    bg.onclick = () => bg.remove();
    document.body.appendChild(bg);
    hydratePhotos(bg);
  }

  // ---------- calculator（自己写的小解析器，只支持 + − × ÷ 和括号，不用 eval）----------
  function calc(src) {
    const s = String(src).replace(/\s+/g, '').replace(/[×*]/g, '*').replace(/[÷/]/g, '/').replace(/−/g, '-');
    let i = 0;
    const peek = () => s[i];
    function num() {
      const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i));
      if (!m) throw new Error('num');
      i += m[0].length; return parseFloat(m[0]);
    }
    function factor() {
      if (peek() === '-') { i++; return -factor(); }
      if (peek() === '(') { i++; const v = expr(); if (peek() === ')') i++; return v; }
      return num();
    }
    function term() {
      let v = factor();
      while (peek() === '*' || peek() === '/') { const op = s[i++]; const r = factor(); v = op === '*' ? v * r : v / r; }
      return v;
    }
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    try {
      const v = expr();
      return i === s.length && isFinite(v) ? v : NaN;
    } catch { return NaN; }
  }
  // 没打完的算式（例如 "120+"）也先显示目前的结果
  const calcLoose = (s) => { let x = s; while (x && isNaN(calc(x))) x = x.slice(0, -1); return x ? calc(x) : 0; };

  // ---------- 认领画面：上面单据左右滑，下面计算机 ----------
  // 填我的部分：上面看单据（左右滑看下一张），下面计算机。系统不加服务费、不分差额，只记你填的数
  function openClaim(ids, startId) {
    const list = (ids || needsMyClaim().map((e) => e.id)).map((id) => S.items.find((i) => i.id === id)).filter(Boolean);
    if (!list.length) { toast(t('nothingToClaim')); return; }
    let idx = Math.max(0, list.findIndex((e) => e.id === startId));
    const prev = (e) => { const c = (e.data.claims || {})[session.me]; return c ? String(c.expr || c.amount) : ''; };
    let expr = prev(list[idx]);
    const bg = document.createElement('div');
    bg.className = 'claim';
    const slide = (e) => `<div class="slide">
        ${e.data.receipt ? `<img data-photo="${e.data.receipt}" data-zoom="${e.data.receipt}" alt="">` : `<div class="noreceipt">${EXP_CAT[e.data.category] || '🧾'}<br><span class="sub">${t('noReceipt')}</span></div>`}
        <div class="cap"><b>${EXP_CAT[e.data.category] || '⭐'} ${esc(e.data.title)}</b> · ${t('billTotal')} ${fmtMoney(e.data.amount, e.data.currency)}<br>
          <span class="sub">${e.data.paidBy === session.me ? t('youPaidIt') : t('hePaidIt', { n: esc(memberName(e.data.paidBy)) })}${(e.data.recheck || []).includes(session.me) ? ' · 🔁 ' + t('redoNote', { n: esc(memberName(e.data.paidBy)) }) : ''}</span></div>
      </div>`;
    const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '000', '.', '+', '(', ')', '⌫', 'C'];
    bg.innerHTML = `
      <div class="claim-top">
        <div class="claim-bar"><button class="iconbtn" data-x="close">✕</button><span class="grow">✍️ ${t('claimMine')}</span><span data-x="count"></span></div>
        <div class="slides">${list.map(slide).join('')}</div>
        <div class="dots">${list.map((_, i) => `<span data-dot="${i}"></span>`).join('')}</div>
      </div>
      <div class="calc">
        <div class="disp"><div class="ex" data-x="ex">&nbsp;</div><div class="res" data-x="res">0</div></div>
        <div class="keys">${keys.map((k) => `<button data-k="${k}" class="${/[÷×−+]/.test(k) ? 'op' : ''}">${k}</button>`).join('')}</div>
        <div class="row" style="gap:8px">
          <button class="btn ghost" data-x="zero">${t('didntHave')}</button>
          <button class="btn primary" data-x="fill">✓ ${t('fillIn')}</button>
        </div>
      </div>`;
    document.body.appendChild(bg);
    hydratePhotos(bg);
    const slides = bg.querySelector('.slides');
    const cur = () => list[idx];
    const show = () => {
      bg.querySelector('[data-x=ex]').textContent = expr || ' ';
      bg.querySelector('[data-x=res]').textContent = '= ' + fmtMoney(calcLoose(expr), cur().data.currency);
      bg.querySelector('[data-x=count]').textContent = list.length > 1 ? `${idx + 1}/${list.length}` : '';
      bg.querySelectorAll('[data-dot]').forEach((d) => d.classList.toggle('on', Number(d.dataset.dot) === idx));
    };
    slides.addEventListener('scroll', () => {
      const i = Math.round(slides.scrollLeft / slides.clientWidth);
      if (i !== idx && list[i]) { idx = i; expr = prev(cur()); show(); }
    }, { passive: true });
    const goTo = (i, smooth = true) => { idx = i; expr = prev(cur()); slides.scrollTo({ left: i * slides.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); show(); };
    bg.querySelectorAll('[data-zoom]').forEach((b) => b.onclick = () => openPhoto(b.dataset.zoom));
    bg.querySelector('[data-x=close]').onclick = () => { bg.remove(); load({ quiet: true }); };
    bg.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'C') expr = '';
      else if (k === '⌫') expr = expr.slice(0, -1);
      else expr += k;
      show();
    });
    const submit = async (amount, ex) => {
      const e = cur();
      try {
        await API.claim(e.id, { amount, expr: ex });
        toast(t('saved'));
        list.splice(idx, 1);
        if (!list.length) { bg.remove(); load({ quiet: true }); return; }
        slides.children[idx].remove();
        bg.querySelector('.dots').lastElementChild.remove();
        goTo(Math.min(idx, list.length - 1), false);
      } catch (err) { toast('⚠️ ' + (err.reason ? t(err.reason) : t('failed'))); }
    };
    bg.querySelector('[data-x=fill]').onclick = () => {
      let v; try { v = calc(expr); } catch { v = NaN; }
      if (!expr || !Number.isFinite(v) || v < 0) { toast('⚠️ ' + t('badNumber')); return; }
      submit(Math.round(v * 100) / 100, expr);
    };
    bg.querySelector('[data-x=zero]').onclick = () => submit(0, '0');
    requestAnimationFrame(() => slides.scrollTo({ left: idx * slides.clientWidth }));
    show();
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
      <div class="sub" style="margin-bottom:10px">${t('loggedInAs', { n: esc(S.me.name), e: esc(S.me.username) })}${admin ? ' 👑' : ''}</div>
      ${admin ? `<div class="section-h" style="margin-top:4px">👑 ${t('manageMembers')} (${members().length}/${Number(S.settings.maxMembers || 5)})</div>
        ${members().map((m) => `<div class="card"><div class="row">
          <div class="grow"><div class="title">${esc(m.name)}${m.admin ? ' 👑' : ''}</div><div class="sub">${m.username ? '@' + esc(m.username) : ''}</div></div>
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
      for (const st of settlements()) rows.push([`${name(st.from)} → ${name(st.to)}`, '', '', '', st.amt.toFixed(2)]);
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
        <div class="field"><label>${t('username')}</label><input name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" required>${reg ? `<div class="sub" style="margin-top:4px">${t('usernameHint')}</div>` : ''}</div>
        <div class="field"><label>${t('password')}</label><input name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="6" required></div>
        ${reg ? `<div class="field"><label>${t('password2')}</label><input name="password2" type="password" autocomplete="new-password" minlength="6" required></div>` : ''}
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
      ${S.dev ? `<div class="devbar">${t('devMode')} <select data-devuser>${members().map((m) => `<option value="${esc(m.id)}"${m.id === session.me ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>` : ''}
      <main>${cur.view()}</main>
      <button class="fab" aria-label="${t('add')}">+</button>
      <nav class="tabs">${TABS.map((x) => `<button data-tab="${x.id}" class="${x.id === cur.id ? 'on' : ''}"><span class="ico">${x.ico}</span>${t(x.id)}</button>`).join('')}</nav>`;
    window.scrollTo(0, scrollY);
    bindMain(cur);
    hydratePhotos(app);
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
        if (authMode === 'register' && v('password') !== v('password2')) throw Object.assign(new Error('pw'), { reason: 'pwMismatch' });
        const { token } = authMode === 'register'
          ? await API.register(v('username'), v('password'))
          : await API.login(v('username'), v('password'));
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
    $('.fab').onclick = () => (cur.id === 'money' && moneyTab === 'mine' ? editExpense(null, { private: true }) : cur.add());
    const dv = $('[data-devuser]');
    if (dv) dv.onchange = async () => { store.set('devUser', dv.value); if (await devAutoLogin(dv.value)) load(); };
    app.querySelectorAll('[data-mtab]').forEach((b) => b.onclick = () => { moneyTab = b.dataset.mtab; store.set('moneyTab', moneyTab); render(); });
    app.querySelectorAll('[data-view]').forEach((el) => el.onclick = () => { const it = S.items.find((i) => i.id === Number(el.dataset.view)); if (it) viewExpense(it); });
    const sa = $('[data-allsettle]');
    if (sa) sa.onclick = () => { showAllSettle = !showAllSettle; render(); };
    const ca = $('[data-claim-all]');
    if (ca) ca.onclick = () => openClaim();
    app.querySelectorAll('[data-fill]').forEach((el) => el.onclick = () => openClaim(null, Number(el.dataset.fill)));
    app.querySelectorAll('[data-left]').forEach((b) => b.onclick = () => { const [id, act] = b.dataset.left.split('|'); mutate(() => API.leftover(Number(id), act)); });
    app.querySelectorAll('[data-person]').forEach((el) => el.onclick = (ev) => { if (ev.target.closest('button')) return; openPerson(el.dataset.person); });
    app.querySelectorAll('[data-pay]').forEach((b) => b.onclick = () => { const [f, to, a] = b.dataset.pay.split('|'); recordPayment(f, to, a); });
    app.querySelectorAll('[data-pay-ok]').forEach((b) => b.onclick = () => {
      const p = byId(b.dataset.payOk); mutate(() => API.update(p.id, { ...p.data, status: 'confirmed' }));
    });
    app.querySelectorAll('[data-pay-no]').forEach((b) => b.onclick = () => mutate(() => API.remove(Number(b.dataset.payNo))));
    app.querySelectorAll('[data-pay-undo]').forEach((b) => b.onclick = () => {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = t('confirmDel'); return; }
      mutate(() => API.remove(Number(b.dataset.payUndo)));
    });
    $('[data-settings]').onclick = async () => { await load({ quiet: true }); if (session.token && !$('.sheet-bg')) openSettings(); };
    $('[data-lang]').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); setSync(syncStatus.kind); render(); };
    const byId = (id) => S.items.find((i) => i.id === Number(id));
    const editors = { plan: editPlan, money: viewExpense, places: editPlace, list: editItem };
    app.querySelectorAll('[data-edit]').forEach((el) => el.onclick = (e) => { if (e.target.closest('a')) return; editors[cur.id](byId(el.dataset.edit)); });
    app.querySelectorAll('[data-pday]').forEach((b) => b.onclick = () => { planDay = b.dataset.pday; store.set('planDay', planDay); render(); window.scrollTo(0, 0); });
    const pl = $('.plan');
    if (pl) { // swipe left/right to change day
      let x0 = null, y0 = 0;
      pl.ontouchstart = (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
      pl.ontouchend = (e) => {
        if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
        const ds = planDays().map((d) => d.date); const i = ds.indexOf(curPlanDay(planDays())) + (dx < 0 ? 1 : -1);
        if (ds[i]) { planDay = ds[i]; store.set('planDay', planDay); render(); window.scrollTo(0, 0); }
      };
    }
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
  else if (!window.DEMO) devAutoLogin().then((ok) => ok && load());
  setInterval(poll, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
})();
